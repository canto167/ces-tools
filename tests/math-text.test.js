import { test, describe } from 'node:test';
import assert from 'node:assert';
import { mathToHtml } from '../shared/js/core/math-text.js';
import { calculateBeam } from '../calculators/beam-formulas/engine.js';

describe('mathToHtml', () => {
  const cases = [
    ['\\sum F_y = 0, \\sum M = 0', '∑ F<sub>y</sub> = 0, ∑ M = 0'],
    ['V_{max} = 30.00 kN', 'V<sub>max</sub> = 30.00 kN'],
    ['EI \\frac{d^2 y}{dx^2} = M(x), EI = 19971 \\text{ kNm}²', 'EI (d<sup>2</sup> y)/dx<sup>2</sup> = M(x), EI = 19971  kNm²'],
    ['l_{b,rqd} = (\\phi / 4)(\\sigma_{sd} / f_{bd})', 'l<sub>b,rqd</sub> = (φ / 4)(σ<sub>sd</sub> / f<sub>bd</sub>)'],
    ["\\phi' = 30^\\circ \\rightarrow K_a = 0.3333", "φ' = 30° → K<sub>a</sub> = 0.3333"],
    ['0.4\\% A_{c,gross} \\le A_{sc}', '0.4% A<sub>c,gross</sub> ≤ A<sub>sc</sub>'],
    ['f_{bu} = \\beta \\sqrt{f_{cu}}', 'f<sub>bu</sub> = β √(f<sub>cu</sub>)'],
    ['l_e / h < 15', 'l<sub>e</sub> / h &lt; 15'],
    ['', '']
  ];
  for (const [input, expected] of cases) {
    test(input || '(empty)', () => assert.strictEqual(mathToHtml(input), expected));
  }

  test('beam summary leaves no raw LaTeX', () => {
    const res = calculateBeam({ supportType: 'simply_supported', L: 6, E: 210000, I: 95.1e6,
      pointLoads: [], distributedLoads: [{ w: 10, x1: 0, x2: 6 }] });
    assert.ok(res.report.steps.length > 0);
    for (const st of res.report.steps) {
      assert.doesNotMatch(mathToHtml(st.equation) + mathToHtml(st.substituted), /[\\{}_^]/);
    }
  });
});
