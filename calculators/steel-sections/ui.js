/**
 * C13 — Steel Sections & EC3 Member Check UI
 */
import { STEEL_CATALOG, calculateSteelMember } from './engine.js';
import { UIKit } from '../../shared/js/core/ui-kit.js';
import { Share } from '../../shared/js/core/share.js';
import { Store } from '../../shared/js/core/store.js';
import { Embed } from '../../shared/js/core/embed.js';

const SLUG = 'steel-sections';
const STORE_KEY = `ces_tool_${SLUG}`;

const DEFAULTS = {
  family: 'UB',
  sectionId: 'UB-254x146x31',
  grade: 'S355',
  M_Ed: 90,
  V_Ed: 60,
  N_Ed: 0,
  L_m: 6.0,
  w_ser: 8.0,
  deflLimitRatio: 360,
  L_cr_y: 6.0,
  L_cr_z: 6.0,
  customDims: { h: 251.4, b: 146.1, tw: 6.0, tf: 8.6, r: 7.6 }
};

let state = JSON.parse(JSON.stringify(DEFAULTS));

export function initSteelSectionsUI() {
  Embed.init(SLUG);
  const fullBtn = document.getElementById('btnFullScreen');
  if (fullBtn && window.self !== window.top) fullBtn.style.display = 'inline-block';

  const p = Share.deserialize();
  const saved = Store.get(STORE_KEY);
  if (p && (p.sectionId || p.family)) {
    state = { ...JSON.parse(JSON.stringify(DEFAULTS)), ...p };
    ['M_Ed', 'V_Ed', 'N_Ed', 'L_m', 'w_ser', 'deflLimitRatio', 'L_cr_y', 'L_cr_z'].forEach(k => {
      if (p[k] !== undefined) state[k] = Number(p[k]);
    });
  } else if (saved && saved.sectionId) {
    state = { ...JSON.parse(JSON.stringify(DEFAULTS)), ...saved };
  }

  renderControls();
  bindInputs();
  recalc();
}

function renderControls() {
  const fg = document.getElementById('familyGroup');
  fg.innerHTML = '';
  fg.appendChild(UIKit.createSegmentedGroup(
    'family',
    [
      { value: 'UB', label: 'UK UB' },
      { value: 'UC', label: 'UK UC' },
      { value: 'IPE', label: 'IPE' },
      { value: 'HE', label: 'HEA/HEB' },
      { value: 'CUSTOM', label: 'Custom' }
    ],
    state.family,
    (val) => {
      state.family = val;
      if (val !== 'CUSTOM') {
        const first = STEEL_CATALOG.find(s => s.family === val);
        if (first) state.sectionId = first.id;
      }
      populateSections();
      recalc();
    }
  ));

  const gg = document.getElementById('gradeGroup');
  gg.innerHTML = '';
  gg.appendChild(UIKit.createSegmentedGroup(
    'grade',
    ['S235', 'S275', 'S355', 'S460'],
    state.grade,
    (val) => { state.grade = val; recalc(); }
  ));

  populateSections();
  ['M_Ed', 'V_Ed', 'N_Ed', 'L_m', 'w_ser', 'deflLimitRatio', 'L_cr_y', 'L_cr_z'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = state[id];
  });
  ['h', 'b', 'tw', 'tf', 'r'].forEach(k => {
    const el = document.getElementById(`dim_${k}`);
    if (el && state.customDims) el.value = state.customDims[k];
  });
}

function populateSections() {
  const isCustom = state.family === 'CUSTOM';
  document.getElementById('sectionSelectWrap').style.display = isCustom ? 'none' : 'block';
  document.getElementById('customDimsWrap').style.display = isCustom ? 'block' : 'none';
  if (isCustom) return;

  const sel = document.getElementById('sectionId');
  const list = STEEL_CATALOG.filter(s => s.family === state.family);
  sel.innerHTML = list.map(s => `<option value="${s.id}">${s.name} (${s.h}×${s.b} mm)</option>`).join('');
  if (list.some(s => s.id === state.sectionId)) {
    sel.value = state.sectionId;
  } else if (list.length) {
    state.sectionId = list[0].id;
    sel.value = state.sectionId;
  }
}

function bindInputs() {
  document.getElementById('sectionId').addEventListener('change', (e) => {
    state.sectionId = e.target.value;
    recalc();
  });

  ['M_Ed', 'V_Ed', 'N_Ed', 'L_m', 'w_ser', 'deflLimitRatio', 'L_cr_y', 'L_cr_z'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      state[id] = Number(el.value);
      if (id === 'N_Ed') {
        document.getElementById('bucklingLenWrap').style.display = state.N_Ed > 0 ? 'grid' : 'none';
      }
      recalc();
    });
    el.addEventListener('change', () => { state[id] = Number(el.value); recalc(); });
  });

  ['h', 'b', 'tw', 'tf', 'r'].forEach(k => {
    const el = document.getElementById(`dim_${k}`);
    if (!el) return;
    el.addEventListener('input', () => {
      state.customDims[k] = Number(el.value);
      recalc();
    });
  });

  document.getElementById('btnLoadExample').addEventListener('click', () => {
    state = JSON.parse(JSON.stringify(DEFAULTS));
    renderControls();
    recalc();
  });

  document.getElementById('btnCopyLink').addEventListener('click', () => {
    const link = window.location.origin + window.location.pathname + '?' + Share.serialize({
      family: state.family,
      sectionId: state.sectionId,
      grade: state.grade,
      M_Ed: state.M_Ed,
      V_Ed: state.V_Ed,
      N_Ed: state.N_Ed,
      L_m: state.L_m,
      w_ser: state.w_ser,
      deflLimitRatio: state.deflLimitRatio
    });
    const btn = document.getElementById('btnCopyLink');
    (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => {
      const o = btn.textContent; btn.textContent = 'Copied!'; setTimeout(() => { btn.textContent = o; }, 2000);
    }).catch(() => window.prompt('Copy this link:', link));
  });

  document.getElementById('btnPrintPDF').addEventListener('click', () => window.print());
}

function drawSteelSVG(geo, sectionName, fy) {
  const { h, b, tw, tf } = geo;
  const W = 280, H = 200, pad = 28;
  const scale = Math.min((W - 2 * pad) / b, (H - 2 * pad) / h);
  const sw = b * scale;
  const sh = h * scale;
  const stf = tf * scale;
  const stw = Math.max(2, tw * scale);
  const ox = (W - sw) / 2;
  const oy = (H - sh) / 2;

  return `
  <svg viewBox="0 0 ${W} ${H}" width="100%" style="max-height:210px;" aria-label="${sectionName}">
    <rect x="${ox}" y="${oy}" width="${sw}" height="${stf}" fill="#1e3a8a" opacity="0.88"/>
    <rect x="${ox}" y="${oy + sh - stf}" width="${sw}" height="${stf}" fill="#1e3a8a" opacity="0.88"/>
    <rect x="${(W - stw) / 2}" y="${oy + stf}" width="${stw}" height="${sh - 2 * stf}" fill="#1e3a8a" opacity="0.88"/>
    <line x1="12" y1="${H / 2}" x2="${W - 12}" y2="${H / 2}" stroke="#2563eb" stroke-dasharray="4 3" stroke-width="1"/>
    <text x="${W / 2}" y="${oy - 8}" text-anchor="middle" font-size="11" fill="#334155">b = ${b.toFixed(1)} mm</text>
    <text x="${ox - 8}" y="${H / 2}" text-anchor="end" font-size="11" fill="#334155">h = ${h.toFixed(1)}</text>
    <text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e3a8a">${sectionName} (${fy} MPa)</text>
  </svg>`;
}

function recalc() {
  document.getElementById('bucklingLenWrap').style.display = state.N_Ed > 0 ? 'grid' : 'none';
  const payload = {
    sectionId: state.family === 'CUSTOM' ? null : state.sectionId,
    customDims: state.customDims,
    familyFilter: state.family === 'CUSTOM' ? 'UB' : state.family,
    grade: state.grade,
    M_Ed: state.M_Ed,
    V_Ed: state.V_Ed,
    N_Ed: state.N_Ed,
    L_m: state.L_m,
    w_ser: state.w_ser,
    deflLimitRatio: state.deflLimitRatio,
    L_cr_y: state.L_cr_y,
    L_cr_z: state.L_cr_z
  };

  const res = calculateSteelMember(payload);
  const msgBox = document.getElementById('msgBox');
  if (!res.ok) {
    msgBox.innerHTML = `<div class="ss-warn">${res.error}</div>`;
    return;
  }
  msgBox.innerHTML = '';
  Store.set(STORE_KEY, state);

  document.getElementById('printSection').textContent = `${res.sectionName} (${res.grade})`;
  document.getElementById('printDate').textContent = new Date().toISOString().slice(0, 10);

  document.getElementById('svgBox').innerHTML = drawSteelSVG(res.geometry, res.sectionName, res.fy);
  document.getElementById('classSummary').innerHTML =
    `<strong>EN 1993-1-1 Class (Bending): Class ${res.sectionClassBending}</strong> · ` +
    `ε = ${res.eps.toFixed(3)} · Flange c/t<sub>f</sub> = ${res.results.cf_tf.toFixed(1)} (Class ${res.flangeClass}) · ` +
    `Web c/t<sub>w</sub> = ${res.results.cw_tw.toFixed(1)} (Class ${res.webClassBending})`;

  document.getElementById('checksBox').innerHTML = res.checks.map(c => UIKit.renderStatusCard(c)).join('');

  const lp = res.results.lightestPass;
  const suggestBox = document.getElementById('suggestBox');
  if (state.N_Ed > 0) {
    suggestBox.innerHTML = `<div class="ss-warn">Lightest-beam screening suggestion disabled when axial load N<sub>Ed</sub> &gt; 0 (verify combined M–N Cl. 6.3.3 &amp; LTB Cl. 6.3.2 separately).</div>`;
  } else if (lp) {
    suggestBox.innerHTML = `<div class="ss-suggest"><strong>Lightest laterally-restrained ${state.family === 'CUSTOM' ? 'UB' : state.family} section (bending/shear/deflection):</strong> <b>${lp.name}</b> (${lp.mass_kg_m.toFixed(1)} kg/m, service deflection ${lp.delta_mm.toFixed(1)} mm; verify LTB separately if unrestrained)</div>`;
  } else {
    suggestBox.innerHTML = `<div class="ss-warn">No standard section in this family satisfies all checks for the entered loads/span. Try a deeper UB or higher grade.</div>`;
  }

  const g = res.geometry;
  const r = res.results;
  const rows = [
    ['Section Depth × Width (h × b)', `${g.h.toFixed(1)} × ${g.b.toFixed(1)}`, 'mm'],
    ['Web / Flange Thickness (t<sub>w</sub> / t<sub>f</sub>)', `${g.tw.toFixed(1)} / ${g.tf.toFixed(1)}`, 'mm'],
    ['Cross-Section Area (A)', g.A_cm2.toFixed(2), 'cm²'],
    ['Mass per Metre', g.mass_kg_m.toFixed(1), 'kg/m'],
    ['Major Second Moment (I<sub>y</sub>)', g.Iy_cm4.toFixed(0), 'cm⁴'],
    ['Minor Second Moment (I<sub>z</sub>)', g.Iz_cm4.toFixed(0), 'cm⁴'],
    ['Elastic Section Modulus (W<sub>el,y</sub>)', g.Wel_y_cm3.toFixed(0), 'cm³'],
    ['Plastic Section Modulus (W<sub>pl,y</sub>)', g.Wpl_y_cm3.toFixed(0), 'cm³'],
    ['Radius of Gyration (i<sub>y</sub> / i<sub>z</sub>)', `${g.iy_cm.toFixed(2)} / ${g.iz_cm.toFixed(2)}`, 'cm'],
    ['Shear Area (A<sub>v,z</sub>)', g.Av_cm2.toFixed(2), 'cm²'],
    ['Moment Resistance (M<sub>c,Rd</sub>)', r.M_c_Rd.toFixed(1), 'kNm'],
    ['Shear Resistance (V<sub>pl,Rd</sub>)', r.V_pl_Rd.toFixed(1), 'kN']
  ];
  document.getElementById('propsBody').innerHTML = rows.map(row =>
    `<tr><td>${row[0]}</td><td class="num"><strong>${row[1]}</strong></td><td>${row[2]}</td></tr>`
  ).join('');
}
