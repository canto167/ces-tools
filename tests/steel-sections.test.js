import { test, describe } from 'node:test';
import assert from 'node:assert';
import { expectClose } from './test-helpers.js';
import { STEEL_CATALOG, computeSectionGeometry, calculateSteelMember } from '../calculators/steel-sections/engine.js';

describe('C13 Steel Section Tables & EC3 Member Check Test Suite', () => {
  test('First-principles geometry matches BS 4-1 / EN 10365 tables (< 0.8% tolerance)', () => {
    const cases = [
      { id: 'UB-203x133x25', A: 32.0, Iy: 2340, Wply: 258 },
      { id: 'UB-254x146x31', A: 39.7, Iy: 4410, Wply: 393 },
      { id: 'UB-305x165x40', A: 51.3, Iy: 8500, Wply: 623 },
      { id: 'UB-406x178x60', A: 76.5, Iy: 21600, Wply: 1200 },
      { id: 'UB-610x229x125', A: 159.0, Iy: 98600, Wply: 3680 }
    ];
    for (const c of cases) {
      const item = STEEL_CATALOG.find(s => s.id === c.id);
      const g = computeSectionGeometry(item);
      expectClose(g.A_cm2, c.A, 0.8, `${c.id} A`);
      expectClose(g.Iy_cm4, c.Iy, 0.8, `${c.id} Iy`);
      expectClose(g.Wpl_y_cm3, c.Wply, 0.8, `${c.id} Wpl,y`);
    }
  });

  test('Blog worked example (6 m floor beam, S355): 203x133x25 fails deflection, 254x146x31 passes', () => {
    // Span 6m, M_Ed = 90 kNm, V_Ed = 60 kN, w_ser = 8 kN/m, L/360 = 16.67 mm
    const small = calculateSteelMember({
      sectionId: 'UB-203x133x25', grade: 'S355', M_Ed: 90, V_Ed: 60, L_m: 6, w_ser: 8, deflLimitRatio: 360
    });
    assert.strictEqual(small.ok, true);
    assert.strictEqual(small.sectionClassBending, 1);
    assert(small.results.M_c_Rd >= 90, '203x133x25 bending should pass (>=90 kNm)');
    assert(small.results.delta_mm > 16.67, '203x133x25 deflection ~27.5 mm should exceed L/360');
    assert.strictEqual(small.overallPass, false);

    const passBeam = calculateSteelMember({
      sectionId: 'UB-254x146x31', grade: 'S355', M_Ed: 90, V_Ed: 60, L_m: 6, w_ser: 8, deflLimitRatio: 360
    });
    assert.strictEqual(passBeam.ok, true);
    assert.strictEqual(passBeam.overallPass, true);
    expectClose(passBeam.results.delta_mm, 14.6, 1.5, '254x146x31 deflection ~14.6 mm');
    assert.strictEqual(small.results.lightestPass.id, 'UB-305x102x25');
  });

  test('EN 1993-1-1 UB 406x178x60 S355 Class 1, Mc,Rd ~426 kNm and Vpl,Rd ~709 kN', () => {
    const r = calculateSteelMember({
      sectionId: 'UB-406x178x60', grade: 'S355', M_Ed: 350, V_Ed: 150, L_m: 8, w_ser: 10
    });
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.sectionClassBending, 1);
    expectClose(r.results.M_c_Rd, 425.6, 1.0, 'Mc,Rd');
    // Av = A - 2*b*tf + (tw + 2r)*tf = 7650 - 2*177.9*12.8 + (7.9+20.4)*12.8 = 3458 mm2 -> Vpl,Rd = 3458*(355/sqrt(3))/1000 = 708.7 kN
    expectClose(r.results.V_pl_Rd, 708.7, 1.5, 'Vpl,Rd');
  });

  test('UC 203x203x52 column buckling (4.0m pinned-pinned, S355)', () => {
    const r = calculateSteelMember({
      sectionId: 'UC-203x203x52', grade: 'S355', M_Ed: 0, V_Ed: 0, N_Ed: 1200, L_m: 4, w_ser: 0, L_cr_y: 4, L_cr_z: 4
    });
    assert.strictEqual(r.ok, true);
    assert(r.results.chiZ < r.results.chiY, 'Minor axis buckling factor chiZ < chiY');
    assert(r.results.N_b_Rd > 1200 && r.results.N_b_Rd < r.results.N_c_Rd);
  });

  test('Combined M_Ed and N_Ed blocks overallPass with WARN (Cl. 6.3.2 / 6.3.3 excluded)', () => {
    const r = calculateSteelMember({
      sectionId: 'UC-203x203x52', grade: 'S355', M_Ed: 80, V_Ed: 40, N_Ed: 600, L_m: 4, w_ser: 2, L_cr_y: 4, L_cr_z: 4
    });
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.overallPass, false);
    assert.strictEqual(r.results.lightestPass, null);
    assert(r.checks.some(c => c.status === 'WARN' && c.clause.includes('6.3.3')));
  });

  test('Guards reject invalid custom dimensions or negative loads', () => {
    assert.strictEqual(calculateSteelMember({ customDims: { h: 20, b: 100, tw: 6, tf: 12 } }).ok, false);
    assert.strictEqual(calculateSteelMember({ sectionId: 'UB-254x146x31', M_Ed: -10 }).ok, false);
    assert.strictEqual(calculateSteelMember({ sectionId: 'UB-254x146x31', L_m: 0 }).ok, false);
  });
});
