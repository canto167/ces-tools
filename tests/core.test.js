import { test, describe } from 'node:test';
import assert from 'node:assert';
import { expectClose } from './test-helpers.js';
import { Units } from '../shared/js/core/units.js';
import { Bars, STANDARD_BAR_DIAS } from '../shared/js/core/bars.js';
import { Validate } from '../shared/js/core/validate.js';
import { CalculationReport } from '../shared/js/core/report.js';
import { Share } from '../shared/js/core/share.js';
import { Store } from '../shared/js/core/store.js';
import { GUIDE_LINKS, buildGuideUrl, Embed } from '../shared/js/core/embed.js';

describe('Core Helper Test Suite', () => {
  test('expectClose helper works within tolerance and catches deviations', () => {
    const res = expectClose(100.2, 100.0, 0.5, 'Test close value');
    assert.strictEqual(res.pass, true);
    assert.throws(() => {
      expectClose(101.0, 100.0, 0.5, 'Should fail tolerance');
    });
  });

  test('Units format and conversions', () => {
    assert.strictEqual(Units.format(1234.567, 2), '1,234.57');
    assert.strictEqual(Units.formatStress(25.4), '25.4 N/mm²');
    assert.strictEqual(Units.formatForce(150.8), '150.8 kN');
    assert.strictEqual(Units.formatMoment(75.321), '75.32 kNm');
  });

  test('Bars geometry, areas and weights', () => {
    // Area of H16: π * 16² / 4 = 201.0619 mm²
    expectClose(Bars.area(16), 201.0619, 0.01, 'Area H16');
    // Area of 4H20: 4 * π * 20² / 4 = 1256.637 mm²
    expectClose(Bars.totalArea(4, 20), 1256.637, 0.01, 'Area 4H20');
    // Unit weight H16: (π * 16² / 4) * 7850 * 10^-6 = 1.5783 kg/m
    expectClose(Bars.weightPerMetreExact(16), 1.5783, 0.05, 'Weight exact H16');
    // Rule of thumb H16: 16² / 162 = 1.5802 kg/m
    expectClose(Bars.weightPerMetreRule(16), 1.5802, 0.05, 'Weight rule H16');
    // Spacing check EC2
    assert.strictEqual(Bars.minClearSpacing(25, 20, 'EC2'), 25);
    assert.strictEqual(Bars.minClearSpacing(12, 20, 'EC2'), 25); // max(12, 20+5, 20) = 25
  });

  test('Validate checks rules correctly', () => {
    assert.strictEqual(Validate.isNumber(42), true);
    assert.strictEqual(Validate.isNumber(NaN), false);
    assert.strictEqual(Validate.isPositive(10), true);
    assert.strictEqual(Validate.isPositive(0), false);
    
    const schema = [
      { field: 'b', label: 'Width', positive: true },
      { field: 'fck', label: 'Concrete strength', min: 20, max: 50 }
    ];
    
    const validRes = Validate.check({ b: 300, fck: 30 }, schema);
    assert.strictEqual(validRes.valid, true);
    
    const invalidRes = Validate.check({ b: -50, fck: 60 }, schema);
    assert.strictEqual(invalidRes.valid, false);
    assert.strictEqual(invalidRes.errors.length, 2);
  });

  test('CalculationReport tracks steps and checks', () => {
    const report = new CalculationReport();
    report.addStep({
      label: 'Effective Depth',
      equation: 'd = h - cover - φ_link - φ/2',
      substituted: 'd = 500 - 30 - 10 - 20/2',
      value: 450,
      unit: 'mm',
      clause: 'EN 1992-1-1 Cl 5.3'
    });

    report.addCheck({
      name: 'Flexural Steel Capacity',
      demand: 1075.5,
      capacity: 1256.6,
      clause: 'Cl 6.1',
      unit: 'mm²'
    });

    assert.strictEqual(report.getSteps().length, 1);
    assert.strictEqual(report.getChecks().length, 1);
    assert.strictEqual(report.allPass(), true);
    expectClose(report.getChecks()[0].ratio, 1075.5 / 1256.6, 0.01, 'Check ratio');
  });

  test('CalculationReport adapter maps legacy and standard schema properties seamlessly', () => {
    const report = new CalculationReport();
    report.addStep({
      ref: 'BS 8110 Cl 3.11',
      description: 'Legacy Step Description',
      formula: 'x = y + z',
      values: '10 = 4 + 6'
    });

    report.addCheck({
      title: 'Legacy Check Title',
      actual: 120,
      allowable: 150,
      pass: true,
      ref: 'BS 8110 Cl 3.11.2.1'
    });

    const step = report.getSteps()[0];
    assert.strictEqual(step.label, 'Legacy Step Description');
    assert.strictEqual(step.equation, 'x = y + z');
    assert.strictEqual(step.substituted, '10 = 4 + 6');
    assert.strictEqual(step.clause, 'BS 8110 Cl 3.11');

    const check = report.getChecks()[0];
    assert.strictEqual(check.name, 'Legacy Check Title');
    assert.strictEqual(check.demand, 120);
    assert.strictEqual(check.capacity, 150);
    assert.strictEqual(check.status, 'PASS');
    assert.strictEqual(check.clause, 'BS 8110 Cl 3.11.2.1');
  });

  test('Share serializes and deserializes parameters', () => {
    const input = { code: 'EC2', b: 300, h: 500, active: true };
    const query = Share.serialize(input);
    assert.strictEqual(query, 'code=EC2&b=300&h=500&active=true');

    const parsed = Share.deserialize(`?${query}`);
    assert.strictEqual(parsed.code, 'EC2');
    assert.strictEqual(parsed.b, 300);
    assert.strictEqual(parsed.h, 500);
    assert.strictEqual(parsed.active, true);
  });

  test('Embed GUIDE_LINKS maps all 13 calculators and builds UTM referral URLs', () => {
    const slugs = [
      'rc-beam', 'one-way-slab', 'two-way-slab', 'punching-shear',
      'pad-footing', 'short-column', 'anchorage-lap', 'beam-formulas',
      'rebar-weight', 'retaining-wall', 'unit-converter', 'section-properties',
      'steel-sections'
    ];
    for (const s of slugs) {
      assert(GUIDE_LINKS[s] && GUIDE_LINKS[s].path.startsWith('/'), `Missing guide link for ${s}`);
      const url = buildGuideUrl(s, GUIDE_LINKS[s].path, s);
      assert(url.includes('utm_source=ces_tools') && url.includes(`utm_campaign=${s}`));
    }
  });

  test('Embed.init mounts reciprocal bar standalone once and skips inside iframe', () => {
    const origWindow = globalThis.window;
    const origDocument = globalThis.document;
    const origSessionStorage = globalThis.sessionStorage;
    const origMutationObserver = globalThis.MutationObserver;
    const origRAF = globalThis.requestAnimationFrame;
    try {
      const storeMap = new Map();
      globalThis.sessionStorage = {
        getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
        setItem: (k, v) => { storeMap.set(k, String(v)); }
      };
      globalThis.MutationObserver = class { observe() {} };
      globalThis.requestAnimationFrame = (fn) => fn();
      const topObj = {};
      const containerChildren = [];
      const docListeners = {};
      let mountedBar = null;
      globalThis.document = {
        readyState: 'complete',
        head: { appendChild: () => {} },
        querySelector: (sel) => (sel === '.ces-container' ? { appendChild: (el) => { mountedBar = el; containerChildren.push(el); } } : null),
        getElementById: (id) => (id === 'cesGuideBar' ? mountedBar : null),
        createElement: () => ({ id: '', className: '', style: { cssText: '' }, innerHTML: '' }),
        addEventListener: (ev, fn) => { docListeners[ev] = fn; }
      };

      // Case 1: Standalone (window.self === window.top) -> mounts once with 3 links, enables page_view + session deduped telemetry
      globalThis.window = { self: topObj, top: topObj };
      Embed.init('rc-beam');
      Embed.init('rc-beam');
      assert.strictEqual(containerChildren.length, 1);
      assert.strictEqual(mountedBar.className, 'no-print');
      assert(mountedBar.innerHTML.includes('utm_campaign=rc-beam'));
      assert(mountedBar.innerHTML.includes('utm_campaign=bs8110_excel'));
      assert(mountedBar.innerHTML.includes('utm_campaign=calculators_hub'));
      assert(globalThis.window.dataLayer.some(args => args[0] === 'config' && args[2].send_page_view === true));
      docListeners.click({ target: { closest: () => ({ id: 'btnPrintPDF', tagName: 'BUTTON' }) } });
      // Simulate page reload in same browser session -> start/complete do NOT fire again
      globalThis.window = { self: topObj, top: topObj };
      Embed.init('rc-beam');
      docListeners.click({ target: { closest: () => ({ id: 'btnPrintPDF', tagName: 'BUTTON' }) } });
      assert.strictEqual(globalThis.window.dataLayer.filter(args => args[0] === 'event' && args[1] === 'calculator_start').length, 0);
      assert.strictEqual(globalThis.window.dataLayer.filter(args => args[0] === 'event' && args[1] === 'calculator_complete').length, 0);
      docListeners.click({ target: { closest: () => ({ tagName: 'A', href: 'https://structure-structural-software.blogspot.com/2016/12/free-design-spreadsheet-for-concrete-design-bs8110-1997.html', pathname: '/2016/12/free-design-spreadsheet-for-concrete-design-bs8110-1997.html' }) } });
      assert(globalThis.window.dataLayer.some(args => args[0] === 'event' && args[1] === 'spreadsheet_click'));

      // Case 2: Embedded iframe with pre-existing window.gtag -> still enforces send_page_view=false, skips guide bar, posts resize
      mountedBar = null;
      containerChildren.length = 0;
      const listeners = [];
      const posted = [];
      const gtagCalls = [];
      globalThis.window = {
        self: {},
        top: topObj,
        gtag: (...args) => gtagCalls.push(args),
        parent: { postMessage: (msg) => posted.push(msg) },
        addEventListener: (ev) => listeners.push(ev)
      };
      globalThis.document.body = { getBoundingClientRect: () => ({ height: 600 }) };
      Embed.init('rc-beam');
      assert.strictEqual(containerChildren.length, 0);
      assert(listeners.includes('load'));
      assert.deepStrictEqual(posted[0], { type: 'ces-tool-resize', slug: 'rc-beam', height: 600 });
      assert(gtagCalls.some(args => args[0] === 'config' && args[2].send_page_view === false));
    } finally {
      globalThis.window = origWindow;
      globalThis.document = origDocument;
      globalThis.sessionStorage = origSessionStorage;
      globalThis.MutationObserver = origMutationObserver;
      globalThis.requestAnimationFrame = origRAF;
    }
  });
});
