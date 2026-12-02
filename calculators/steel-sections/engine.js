/**
 * C13 — UK/EU Structural Steel Section Catalog & Eurocode 3 (EN 1993-1-1) Member Check
 * Geometric properties (A, Iy, Iz, Wel, Wpl, iy, iz, Av) are computed mathematically
 * from standard EN 10365 / BS 4-1 nominal dimensions (h, b, tw, tf, r) including root fillets.
 */

// Standard EN 10365 / BS 4-1 geometric dimensions: { id, family, name, h, b, tw, tf, r } (all in mm)
export const STEEL_CATALOG = [
  // UK Universal Beams (UB)
  { id: 'UB-152x89x16', family: 'UB', name: 'UB 152 x 89 x 16', h: 152.4, b: 88.7, tw: 4.5, tf: 7.7, r: 7.6 },
  { id: 'UB-178x102x19', family: 'UB', name: 'UB 178 x 102 x 19', h: 177.8, b: 101.2, tw: 4.8, tf: 7.9, r: 7.6 },
  { id: 'UB-203x133x25', family: 'UB', name: 'UB 203 x 133 x 25', h: 203.2, b: 133.2, tw: 5.7, tf: 7.8, r: 7.6 },
  { id: 'UB-254x146x31', family: 'UB', name: 'UB 254 x 146 x 31', h: 251.4, b: 146.1, tw: 6.0, tf: 8.6, r: 7.6 },
  { id: 'UB-305x102x25', family: 'UB', name: 'UB 305 x 102 x 25', h: 305.1, b: 101.6, tw: 5.8, tf: 7.0, r: 7.6 },
  { id: 'UB-305x165x40', family: 'UB', name: 'UB 305 x 165 x 40', h: 303.4, b: 165.0, tw: 6.0, tf: 10.2, r: 8.9 },
  { id: 'UB-305x165x54', family: 'UB', name: 'UB 305 x 165 x 54', h: 310.4, b: 166.9, tw: 7.9, tf: 13.7, r: 8.9 },
  { id: 'UB-356x171x51', family: 'UB', name: 'UB 356 x 171 x 51', h: 355.0, b: 171.5, tw: 7.4, tf: 11.5, r: 10.2 },
  { id: 'UB-406x178x60', family: 'UB', name: 'UB 406 x 178 x 60', h: 406.4, b: 177.9, tw: 7.9, tf: 12.8, r: 10.2 },
  { id: 'UB-406x178x74', family: 'UB', name: 'UB 406 x 178 x 74', h: 412.8, b: 179.5, tw: 9.5, tf: 16.0, r: 10.2 },
  { id: 'UB-457x191x74', family: 'UB', name: 'UB 457 x 191 x 74', h: 457.0, b: 190.4, tw: 9.0, tf: 14.5, r: 10.2 },
  { id: 'UB-533x210x92', family: 'UB', name: 'UB 533 x 210 x 92', h: 533.1, b: 209.3, tw: 10.1, tf: 15.6, r: 12.7 },
  { id: 'UB-610x229x125', family: 'UB', name: 'UB 610 x 229 x 125', h: 612.2, b: 229.0, tw: 11.9, tf: 19.6, r: 12.7 },

  // UK Universal Columns (UC)
  { id: 'UC-152x152x23', family: 'UC', name: 'UC 152 x 152 x 23', h: 152.4, b: 152.2, tw: 5.8, tf: 6.8, r: 7.6 },
  { id: 'UC-152x152x30', family: 'UC', name: 'UC 152 x 152 x 30', h: 157.6, b: 152.9, tw: 6.5, tf: 9.4, r: 7.6 },
  { id: 'UC-203x203x46', family: 'UC', name: 'UC 203 x 203 x 46', h: 203.2, b: 203.6, tw: 7.2, tf: 11.0, r: 10.2 },
  { id: 'UC-203x203x52', family: 'UC', name: 'UC 203 x 203 x 52', h: 206.2, b: 204.3, tw: 7.9, tf: 12.5, r: 10.2 },
  { id: 'UC-254x254x73', family: 'UC', name: 'UC 254 x 254 x 73', h: 254.1, b: 254.6, tw: 8.6, tf: 14.2, r: 12.7 },
  { id: 'UC-254x254x89', family: 'UC', name: 'UC 254 x 254 x 89', h: 260.3, b: 256.3, tw: 10.3, tf: 17.3, r: 12.7 },
  { id: 'UC-305x305x97', family: 'UC', name: 'UC 305 x 305 x 97', h: 307.9, b: 305.3, tw: 9.9, tf: 15.4, r: 15.2 },

  // European IPE & HE Sections
  { id: 'IPE-200', family: 'IPE', name: 'IPE 200', h: 200, b: 100, tw: 5.6, tf: 8.5, r: 12 },
  { id: 'IPE-300', family: 'IPE', name: 'IPE 300', h: 300, b: 150, tw: 7.1, tf: 10.7, r: 15 },
  { id: 'IPE-400', family: 'IPE', name: 'IPE 400', h: 400, b: 180, tw: 8.6, tf: 13.5, r: 21 },
  { id: 'HEA-200', family: 'HE', name: 'HEA 200', h: 190, b: 200, tw: 6.5, tf: 10.0, r: 18 },
  { id: 'HEA-300', family: 'HE', name: 'HEA 300', h: 290, b: 300, tw: 8.5, tf: 14.0, r: 27 },
  { id: 'HEB-300', family: 'HE', name: 'HEB 300', h: 300, b: 300, tw: 11.0, tf: 19.0, r: 27 }
];

// Yield strengths (MPa) per EN 1993-1-1 Table 3.1 / EN 10025-2 for t <= 16 mm and 16 < t <= 40 mm
const FY_TABLE = {
  S235: { le16: 235, le40: 225, fu: 360 },
  S275: { le16: 275, le40: 265, fu: 410 },
  S355: { le16: 355, le40: 345, fu: 490 },
  S460: { le16: 460, le40: 440, fu: 540 }
};

const ALPHA_CURVES = { a0: 0.13, a: 0.21, b: 0.34, c: 0.49, d: 0.76 };

/**
 * Compute exact rolled I/H section geometric properties from nominal h, b, tw, tf, r (mm).
 * Root fillet area per corner: A_f = r^2 * (1 - pi/4).
 */
export function computeSectionGeometry({ h, b, tw, tf, r = 0 }) {
  if (!(h > 0 && b > 0 && tw > 0 && tf > 0) || h <= 2 * tf || b <= tw || r < 0) {
    return null;
  }
  const hw = h - 2 * tf;
  const maxR = Math.min(hw / 2, (b - tw) / 2);
  const rc = Math.min(r, maxR);

  // Base rectangles
  const A_flanges = 2 * b * tf;
  const A_web = tw * hw;
  // 4 root fillets: each fillet = r^2 * (1 - pi/4)
  const A_fillet1 = rc * rc * (1 - Math.PI / 4);
  const A_fillets = 4 * A_fillet1;
  const A = A_flanges + A_web + A_fillets; // mm^2

  // Centroidal distance from neutral axis y-y (major bending) to fillet corner square
  const y_edge = hw / 2; // inner flange face distance from x-axis
  // For square [0, r] minus quarter circle centered at (r, r) of radius r:
  // Integrate y from 0 to r (measured from inner flange face inward toward neutral axis):
  // Square area r^2 has moment about y_edge: r^2 * (r/2)
  // Quarter circle area (pi/4)r^2 centered at (r, r) has centroid from inner flange face = r - (4r)/(3*pi)
  const M1_sq = rc * rc * (rc / 2);
  const M1_qc = (Math.PI / 4) * rc * rc * (rc - (4 * rc) / (3 * Math.PI));
  const M1_fillet = M1_sq - M1_qc; // first moment about inner flange face
  const y_bar_from_flange = A_fillet1 > 0 ? M1_fillet / A_fillet1 : 0;
  const y_fillet_c = y_edge - y_bar_from_flange;

  // Second moment about x-axis (fillet): parallel axis with 64-pt midpoint numerical approximation
  // For x in [0, r], strip height y_max(x) = r - sqrt(r^2 - (r-x)^2) measured inward from y_edge.
  let Iy_fillet1 = 0;
  let Iz_fillet1 = 0;
  let Wpl_fillet1 = 0;
  const N = 64;
  const dx = rc / N;
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) * dx; // distance from web face toward flange tip
    const t = rc - Math.sqrt(Math.max(0, rc * rc - (rc - u) * (rc - u))); // height from inner flange face inward
    if (t <= 0) continue;
    const y_top = y_edge;
    const y_bot = y_edge - t;
    const yc = 0.5 * (y_top + y_bot);
    const zc = tw / 2 + u;
    const dA = t * dx;
    Iy_fillet1 += dA * (yc * yc + (t * t) / 12);
    Iz_fillet1 += dA * (zc * zc + (dx * dx) / 12);
    Wpl_fillet1 += dA * yc;
  }

  // Major axis (y-y in EC3 notation, x-x in US): Iy
  const Iy_rect = (b * Math.pow(h, 3) - (b - tw) * Math.pow(hw, 3)) / 12;
  const Iy = Iy_rect + 4 * Iy_fillet1; // mm^4

  // Minor axis (z-z in EC3 notation): Iz
  const Iz_rect = (2 * tf * Math.pow(b, 3) + hw * Math.pow(tw, 3)) / 12;
  const Iz = Iz_rect + 4 * Iz_fillet1; // mm^4

  // Elastic moduli
  const Wel_y = Iy / (h / 2); // mm^3
  const Wel_z = Iz / (b / 2); // mm^3

  // Plastic moduli (about centroidal symmetry axes)
  const Wpl_y = b * tf * (h - tf) + (tw * hw * hw) / 4 + 4 * Wpl_fillet1; // mm^3
  // Plastic modulus minor axis z-z:
  let Wpl_z_fillet = 0;
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) * dx;
    const t = rc - Math.sqrt(Math.max(0, rc * rc - (rc - u) * (rc - u)));
    Wpl_z_fillet += (t * dx) * (tw / 2 + u);
  }
  const Wpl_z = (2 * tf * (b * b) / 4) + (hw * (tw * tw) / 4) + 4 * Wpl_z_fillet; // mm^3

  const iy = Math.sqrt(Iy / A);
  const iz = Math.sqrt(Iz / A);

  // Shear area Avz per EN 1993-1-1 Cl. 6.2.6(3)(a)
  const eta = 1.0;
  const Av = Math.max(A - 2 * b * tf + (tw + 2 * rc) * tf, eta * hw * tw);
  const massPerM = (A * 7850) / 1e6; // kg/m

  return {
    h, b, tw, tf, r: rc, hw,
    A_cm2: A / 100,
    mass_kg_m: massPerM,
    Iy_cm4: Iy / 1e4,
    Iz_cm4: Iz / 1e4,
    Wel_y_cm3: Wel_y / 1e3,
    Wel_z_cm3: Wel_z / 1e3,
    Wpl_y_cm3: Wpl_y / 1e3,
    Wpl_z_cm3: Wpl_z / 1e3,
    iy_cm: iy / 10,
    iz_cm: iz / 10,
    Av_cm2: Av / 100,
    _raw: { A, Iy, Iz, Wel_y, Wel_z, Wpl_y, Wpl_z, iy, iz, Av }
  };
}

/**
 * Eurocode 3 buckling reduction factor chi (Cl. 6.3.1.2)
 */
function calcChi(lambdaBar, curve) {
  if (lambdaBar <= 0.2) return 1.0;
  const alpha = ALPHA_CURVES[curve] ?? 0.34;
  const phi = 0.5 * (1 + alpha * (lambdaBar - 0.2) + lambdaBar * lambdaBar);
  const chi = 1 / (phi + Math.sqrt(Math.max(0, phi * phi - lambdaBar * lambdaBar)));
  return Math.min(1.0, chi);
}

/**
 * Main calculation entry point for C13 Steel Section & EC3 Check.
 */
export function calculateSteelMember(rawInput = {}) {
  const catalogMatch = rawInput.sectionId ? STEEL_CATALOG.find(s => s.id === rawInput.sectionId) : null;
  const customDims = rawInput.customDims || {};

  const dims = catalogMatch
    ? { h: catalogMatch.h, b: catalogMatch.b, tw: catalogMatch.tw, tf: catalogMatch.tf, r: catalogMatch.r }
    : {
        h: Number(customDims.h ?? 251.4),
        b: Number(customDims.b ?? 146.1),
        tw: Number(customDims.tw ?? 6.0),
        tf: Number(customDims.tf ?? 8.6),
        r: Number(customDims.r ?? 7.6)
      };

  const geo = computeSectionGeometry(dims);
  if (!geo) {
    return {
      ok: false,
      error: 'Invalid section dimensions: ensure h > 2*tf, b > tw, and all thicknesses > 0.',
      checks: [],
      steps: []
    };
  }

  const gradeKey = FY_TABLE[rawInput.grade] ? rawInput.grade : 'S355';
  const gradeRow = FY_TABLE[gradeKey];
  const maxT = Math.max(dims.tf, dims.tw);
  if (maxT > 40) {
    return { ok: false, error: 'Flange/web thickness > 40 mm is outside this EN 10025-2 thickness table.', checks: [], steps: [] };
  }
  const fy = maxT <= 16 ? gradeRow.le16 : gradeRow.le40;
  const E = 210000; // N/mm2
  const gammaM0 = 1.0;
  const gammaM1 = 1.0;

  const M_Ed = Number(rawInput.M_Ed ?? 90); // kNm
  const V_Ed = Number(rawInput.V_Ed ?? 60); // kN
  const N_Ed = Number(rawInput.N_Ed ?? 0);  // kN (positive = compression)
  const L_m = Number(rawInput.L_m ?? 6.0);  // span m
  const w_ser = Number(rawInput.w_ser ?? 8.0); // unfactored service UDL kN/m
  const deflLimitRatio = Number(rawInput.deflLimitRatio ?? 360); // L / 360
  const L_cr_y = Number(rawInput.L_cr_y ?? L_m); // m
  const L_cr_z = Number(rawInput.L_cr_z ?? L_m); // m

  if ([M_Ed, V_Ed, N_Ed].some(v => Number.isNaN(v) || v < 0) || !(L_m > 0) || !(deflLimitRatio > 0) || w_ser < 0 || L_cr_y <= 0 || L_cr_z <= 0) {
    return { ok: false, error: 'Inputs must be finite non-negative numbers (span and limit ratio > 0).', checks: [], steps: [] };
  }

  // 1. Cross-Section Classification (EN 1993-1-1 Table 5.2)
  const eps = Math.sqrt(235 / fy);
  const c_f = (dims.b - dims.tw - 2 * dims.r) / 2;
  const cf_tf = c_f / dims.tf;
  let flangeClass = 4;
  if (cf_tf <= 9 * eps) flangeClass = 1;
  else if (cf_tf <= 10 * eps) flangeClass = 2;
  else if (cf_tf <= 14 * eps) flangeClass = 3;

  const c_w = dims.h - 2 * dims.tf - 2 * dims.r;
  const cw_tw = c_w / dims.tw;
  // Pure bending web limits vs pure compression web limits
  let webClassBending = 4;
  if (cw_tw <= 72 * eps) webClassBending = 1;
  else if (cw_tw <= 83 * eps) webClassBending = 2;
  else if (cw_tw <= 124 * eps) webClassBending = 3;

  let webClassAxial = 4;
  if (cw_tw <= 33 * eps) webClassAxial = 1;
  else if (cw_tw <= 38 * eps) webClassAxial = 2;
  else if (cw_tw <= 42 * eps) webClassAxial = 3;

  const sectionClassBending = Math.max(flangeClass, webClassBending);
  const sectionClassCompression = Math.max(flangeClass, webClassAxial);

  // 2. Shear Resistance (Cl. 6.2.6)
  const V_pl_Rd = (geo._raw.Av * (fy / Math.sqrt(3))) / gammaM0 / 1000; // kN
  const shearRatio = V_pl_Rd > 0 ? V_Ed / V_pl_Rd : 99;
  const highShear = V_Ed > 0.5 * V_pl_Rd;
  const rhoShear = highShear ? Math.pow((2 * V_Ed / V_pl_Rd) - 1, 2) : 0;

  // 3. Bending Resistance (Cl. 6.2.5 & 6.2.8)
  let W_eff_y = sectionClassBending <= 2 ? geo._raw.Wpl_y : geo._raw.Wel_y; // mm^3
  let M_c_Rd = (W_eff_y * fy) / gammaM0 / 1e6; // kNm
  if (highShear && sectionClassBending <= 2) {
    // Cl. 6.2.8(3) reduced yield strength in shear area Aw = hw * tw
    const Aw = geo.hw * dims.tw;
    const Wpl_red = geo._raw.Wpl_y - (rhoShear * Aw * Aw) / (4 * dims.tw);
    M_c_Rd = Math.max(0, (Wpl_red * fy) / gammaM0 / 1e6);
  }
  const bendRatio = M_c_Rd > 0 ? M_Ed / M_c_Rd : 99;

  // 4. Deflection Check (SLS UDL)
  const L_mm = L_m * 1000;
  const delta_mm = (5 * w_ser * Math.pow(L_mm, 4)) / (384 * E * geo._raw.Iy); // w_ser in kN/m = N/mm
  const delta_allow_mm = L_mm / deflLimitRatio;
  const deflRatio = delta_allow_mm > 0 ? delta_mm / delta_allow_mm : 99;

  // 5. Axial Compression & Flexural Buckling (Cl. 6.2.4 & 6.3.1.1)
  const N_c_Rd = (geo._raw.A * fy) / gammaM0 / 1000; // kN
  const hb = dims.h / dims.b;
  let curveY, curveZ;
  if (hb > 1.2) {
    curveY = dims.tf <= 40 ? 'a' : 'b';
    curveZ = dims.tf <= 40 ? 'b' : 'c';
  } else {
    curveY = 'b';
    curveZ = 'c';
  }
  const lambda1 = 93.9 * eps;
  const lambdaBarY = (L_cr_y * 1000 / geo._raw.iy) / lambda1;
  const lambdaBarZ = (L_cr_z * 1000 / geo._raw.iz) / lambda1;
  const chiY = calcChi(lambdaBarY, curveY);
  const chiZ = calcChi(lambdaBarZ, curveZ);
  const N_b_Rd = (Math.min(chiY, chiZ) * geo._raw.A * fy) / gammaM1 / 1000; // kN
  const axialRatio = N_b_Rd > 0 ? N_Ed / N_b_Rd : 0;

  const checks = [
    {
      name: `Cross-Section Bending (Restrained, Class ${sectionClassBending})`,
      demand: M_Ed,
      capacity: M_c_Rd,
      unit: 'kNm',
      ratio: bendRatio,
      status: sectionClassBending === 4 ? 'WARN' : (bendRatio <= 1.0 ? 'PASS' : 'FAIL'),
      clause: highShear ? 'EN 1993-1-1 Cl. 6.2.5 & 6.2.8 (High Shear)' : 'EN 1993-1-1 Cl. 6.2.5',
      message: sectionClassBending === 4
        ? 'Class 4 slender section requires EN 1993-1-5 effective width reduction.'
        : (highShear
          ? 'Reduced for high shear (> 0.5 Vpl,Rd). Assumes full lateral restraint (LTB Cl. 6.3.2 excluded).'
          : (M_Ed > 0 ? 'Assumes full lateral restraint; unrestrained members require separate LTB check (Cl. 6.3.2).' : ''))
    },
    {
      name: 'Shear Resistance (Major Axis)',
      demand: V_Ed,
      capacity: V_pl_Rd,
      unit: 'kN',
      ratio: shearRatio,
      status: shearRatio <= 1.0 ? 'PASS' : 'FAIL',
      clause: 'EN 1993-1-1 Cl. 6.2.6'
    },
    {
      name: `Serviceability Deflection (L/${deflLimitRatio})`,
      demand: delta_mm,
      capacity: delta_allow_mm,
      unit: 'mm',
      ratio: deflRatio,
      status: deflRatio <= 1.0 ? 'PASS' : 'FAIL',
      clause: 'EN 1993-1-1 Cl. 7.2.1 (δ = 5wL⁴/384EI)'
    }
  ];

  if (N_Ed > 0) {
    checks.push({
      name: `Axial Flexural Buckling Only (Curves ${curveY}/${curveZ})`,
      demand: N_Ed,
      capacity: N_b_Rd,
      unit: 'kN',
      ratio: axialRatio,
      status: sectionClassCompression === 4 ? 'WARN' : (axialRatio <= 1.0 ? 'PASS' : 'FAIL'),
      clause: 'EN 1993-1-1 Cl. 6.3.1.1',
      message: `λ̄y=${lambdaBarY.toFixed(2)} (χy=${chiY.toFixed(3)}), λ̄z=${lambdaBarZ.toFixed(2)} (χz=${chiZ.toFixed(3)}). Pure axial buckling only.`
    });
    if (M_Ed > 0) {
      checks.push({
        name: 'Combined M–N Interaction & LTB Check',
        demand: M_Ed,
        capacity: M_c_Rd,
        unit: 'kNm',
        ratio: 0,
        status: 'WARN',
        clause: 'EN 1993-1-1 Cl. 6.3.2 & 6.3.3',
        message: 'Combined axial compression and bending requires separate EN 1993-1-1 Cl. 6.3.3 interaction and Cl. 6.3.2 LTB verification; preliminary screen cannot return overall PASS.'
      });
    }
  }

  // Lightest passing section suggestion within family (pure bending/shear/deflection screen only)
  const familyName = catalogMatch ? catalogMatch.family : (rawInput.familyFilter || 'UB');
  const familyCandidates = STEEL_CATALOG.filter(s => familyName === 'ALL' || s.family === familyName);
  let lightestPass = null;
  if (N_Ed === 0) {
    for (const cand of familyCandidates) {
      const cg = computeSectionGeometry(cand);
      const c_fy = Math.max(cand.tf, cand.tw) <= 16 ? gradeRow.le16 : gradeRow.le40;
      const c_Vrd = (cg._raw.Av * (c_fy / Math.sqrt(3))) / gammaM0 / 1000;
      const c_Mrd = (cg._raw.Wpl_y * c_fy) / gammaM0 / 1e6;
      const c_delta = (5 * w_ser * Math.pow(L_mm, 4)) / (384 * E * cg._raw.Iy);
      if (M_Ed <= c_Mrd && V_Ed <= c_Vrd && c_delta <= delta_allow_mm) {
        if (!lightestPass || cg.mass_kg_m < lightestPass.mass_kg_m) {
          lightestPass = { id: cand.id, name: cand.name, mass_kg_m: cg.mass_kg_m, delta_mm: c_delta };
        }
      }
    }
  }

  return {
    ok: true,
    sectionName: catalogMatch ? catalogMatch.name : 'Custom Steel I/H',
    grade: gradeKey,
    fy,
    eps,
    flangeClass,
    webClassBending,
    sectionClassBending,
    geometry: geo,
    results: {
      M_c_Rd, V_pl_Rd, N_c_Rd, N_b_Rd,
      delta_mm, delta_allow_mm,
      bendRatio, shearRatio, deflRatio, axialRatio,
      cf_tf, cw_tw, chiY, chiZ, lambdaBarY, lambdaBarZ,
      lightestPass
    },
    checks,
    overallPass: checks.every(c => c.status === 'PASS')
  };
}
