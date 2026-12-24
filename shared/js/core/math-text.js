/**
 * Turn the small LaTeX subset used in calculation steps into plain HTML
 * (Greek letters, sub/superscripts, fractions, roots). No library needed.
 */

const SYMBOLS = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', eta: 'η', phi: 'φ', pi: 'π', sigma: 'σ',
  sum: '∑', times: '×', cdot: '·', approx: '≈', ge: '≥', le: '≤', rightarrow: '→', circ: '°',
  max: 'max', min: 'min', sin: 'sin ', quad: ' ', left: '', right: ''
};

const escapeHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function mathToHtml(source) {
  const s = String(source ?? '');
  let i = 0;

  // One argument: a {group}, a \command or a single character
  function arg() {
    while (s[i] === ' ') i++;
    if (s[i] === '{') { i++; return run('}'); }
    if (s[i] === '\\') return command();
    return i < s.length ? escapeHtml(s[i++]) : '';
  }

  function command() {
    i++; // backslash
    const name = /^[a-zA-Z]+/.exec(s.slice(i))?.[0];
    if (!name) { // \% \; \,
      const c = s[i++] ?? '';
      return ';,: '.includes(c) ? ' ' : escapeHtml(c);
    }
    i += name.length;
    if (name === 'text') return arg();
    if (name === 'sqrt') return `√(${arg()})`;
    if (name === 'frac') {
      const wrap = t => (/[\s+\-−×·/]/.test(t.replace(/<[^>]*>/g, '').trim()) ? `(${t})` : t);
      const top = wrap(arg());
      return `${top}/${wrap(arg())}`;
    }
    return SYMBOLS[name] ?? name;
  }

  function run(end) {
    let out = '';
    while (i < s.length) {
      const c = s[i];
      if (c === end) { i++; break; }
      if (c === '\\') out += command();
      else if (c === '_') { i++; out += `<sub>${arg()}</sub>`; }
      else if (c === '^') {
        i++;
        const a = arg();
        out += a === '°' ? a : `<sup>${a}</sup>`;
      }
      else if (c === '{') { i++; out += run('}'); }
      else { out += escapeHtml(c); i++; }
    }
    return out;
  }

  return run(null);
}
