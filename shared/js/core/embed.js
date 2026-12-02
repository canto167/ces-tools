/**
 * Responsive iframe embed helper & standalone reciprocal guide bar
 * Sends the height of the page CONTENT to the parent page via postMessage when embedded.
 * When opened standalone (top-level), mounts a non-intrusive reciprocal link bar
 * back to Civil Engineer Society worked-example guides with UTM tracking.
 */

const BLOG_BASE = 'https://structure-structural-software.blogspot.com';
const GA4_ID = 'G-FGH82NMJ8Y';

function ensureGtag(isStandalone) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  if (typeof window.gtag !== 'function') {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
  }
  if (!window.__cesGtagConfigured) {
    window.__cesGtagConfigured = true;
    // Send page_view only on standalone tool visits; never double-count inside Blogger iframes.
    window.gtag('config', GA4_ID, { send_page_view: Boolean(isStandalone) });
  }

  if (document.querySelector && !document.querySelector(`script[src*="${GA4_ID}"]`)) {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
    (document.head || document.body || document.documentElement).appendChild(s);
  }
  return window.gtag;
}

export function trackToolEvent(eventName, params = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return false;
  window.gtag('event', eventName, params);
  return true;
}

function getSessionFlag(key) {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function setSessionFlag(key) {
  try {
    if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(key, '1');
  } catch {
    // Ignore restricted/sandboxed storage errors
  }
}

function attachToolTelemetry(slug, isStandalone) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  ensureGtag(isStandalone);
  if (window.__cesTelemetryBound) return;
  window.__cesTelemetryBound = true;

  const startKey = `ces_ev_${slug}_start`;
  const completeKey = `ces_ev_${slug}_complete`;
  let started = getSessionFlag(startKey);
  let completed = getSessionFlag(completeKey);

  const markStarted = () => {
    if (!started && !getSessionFlag(startKey)) {
      started = true;
      setSessionFlag(startKey);
      trackToolEvent('calculator_start', { calculator_slug: slug, mode: isStandalone ? 'standalone' : 'embed' });
    }
  };
  const markCompleted = (trigger) => {
    if (!started) started = getSessionFlag(startKey);
    if (!started || completed || getSessionFlag(completeKey)) return;
    completed = true;
    setSessionFlag(completeKey);
    trackToolEvent('calculator_complete', { calculator_slug: slug, trigger, mode: isStandalone ? 'standalone' : 'embed' });
  };

  document.addEventListener('input', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) {
      markStarted();
      setTimeout(() => markCompleted('input_recalc'), 800);
    }
  });
  document.addEventListener('click', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('button, a') : null;
    if (!el) return;
    const id = el.id || '';
    if (el.tagName === 'BUTTON') {
      markStarted();
      if (id === 'btnPrintPDF' || id === 'btnCopyLink') {
        markCompleted(id);
      }
    } else if (el.tagName === 'A' && el.href && el.href.includes('blogspot.com')) {
      const ev = el.href.includes('free-design-spreadsheet') ? 'spreadsheet_click' : 'guide_click';
      trackToolEvent(ev, { calculator_slug: slug, target_path: el.pathname || el.href });
    }
  });
}

export const GUIDE_LINKS = {
  'rc-beam': { label: 'RC Beam Worked Examples (EC2 & BS 8110)', path: '/2026/11/rc-beam-design-eurocode-2.html' },
  'one-way-slab': { label: 'One-Way Slab Design Example', path: '/2026/11/one-way-slab-design-example.html' },
  'two-way-slab': { label: 'Two-Way Slab Design Example (BS 8110)', path: '/2026/11/two-way-slab-design-example.html' },
  'punching-shear': { label: 'Punching Shear Design Guide (EC2)', path: '/2026/11/punching-shear-eurocode-2.html' },
  'pad-footing': { label: 'Square Pad Footing Worked Example', path: '/2026/11/pad-footing-design-example.html' },
  'short-column': { label: 'Short Braced Column Design (BS 8110)', path: '/2026/12/short-column-design-bs-8110.html' },
  'anchorage-lap': { label: 'Development & Lap Length of Rebar Guide', path: '/2026/11/development-length-of-rebar.html' },
  'beam-formulas': { label: 'Beam Deflection Formulas & Diagrams', path: '/2026/11/beam-deflection-formulas.html' },
  'rebar-weight': { label: 'Unit Weight of Steel Bars & BBS Guide', path: '/2026/11/unit-weight-of-steel-bars.html' },
  'retaining-wall': { label: 'Cantilever Retaining Wall Design Guide', path: '/2026/11/cantilever-retaining-wall-design.html' },
  'unit-converter': { label: 'Free Structural Calculators Hub', path: '/p/free-structural-calculators.html' },
  'section-properties': { label: 'Area Moment of Inertia & Section Modulus', path: '/2026/11/area-moment-of-inertia.html' },
  'steel-sections': { label: 'UK & Eurocode Steel Beam Sizes Guide', path: '/2026/11/steel-beam-sizes.html' }
};

export function buildGuideUrl(slug, path, campaign) {
  const cleanPath = path || '/';
  const utmCampaign = campaign || slug || 'guide';
  return `${BLOG_BASE}${cleanPath}?utm_source=ces_tools&utm_medium=standalone_calc&utm_campaign=${encodeURIComponent(utmCampaign)}`;
}

function mountStandaloneGuideBar(slug) {
  if (typeof document === 'undefined' || document.getElementById('cesGuideBar')) return;
  const container = document.querySelector('.ces-container');
  if (!container) return;
  const info = GUIDE_LINKS[slug];
  const bar = document.createElement('div');
  bar.id = 'cesGuideBar';
  bar.className = 'no-print';
  bar.style.cssText = 'margin-top: 20px; padding: 12px 16px; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc; font-size: 13px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between;';

  const links = [];
  if (info) {
    links.push(`<a href="${buildGuideUrl(slug, info.path, slug)}" target="_blank" rel="noopener" style="color:#1d4ed8;font-weight:600;">Read ${info.label} →</a>`);
  }
  links.push(`<a href="${buildGuideUrl(slug, '/2016/12/free-design-spreadsheet-for-concrete-design-bs8110-1997.html', 'bs8110_excel')}" target="_blank" rel="noopener" style="color:#334155;font-weight:500;">Free BS 8110 Excel Sheets</a>`);
  links.push(`<a href="${buildGuideUrl(slug, '/p/free-structural-calculators.html', 'calculators_hub')}" target="_blank" rel="noopener" style="color:#334155;font-weight:500;">All 13 Calculators on CES</a>`);

  bar.innerHTML = `<span style="color:#475569;font-weight:600;">Civil Engineer Society Reference:</span><span style="display:flex;flex-wrap:wrap;gap:14px;">${links.join('')}</span>`;
  container.appendChild(bar);
}

export const Embed = {
  init(slug) {
    if (typeof window === 'undefined') return;
    const isStandalone = window.self === window.top;
    if (isStandalone) {
      // Standalone page: surface reciprocal blog guide links with GA4 UTMs + telemetry
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          mountStandaloneGuideBar(slug);
          attachToolTelemetry(slug, true);
        });
      } else {
        mountStandaloneGuideBar(slug);
        attachToolTelemetry(slug, true);
      }
      return;
    }

    attachToolTelemetry(slug, false);

    let lastSent = 0;
    let pending = false;

    const measure = () => Math.ceil(document.body.getBoundingClientRect().height);

    const sendHeight = () => {
      pending = false;
      const height = measure();
      if (!height || Math.abs(height - lastSent) <= 2) return;
      lastSent = height;
      window.parent.postMessage({ type: 'ces-tool-resize', slug, height }, '*');
    };

    const schedule = () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(sendHeight);
    };

    window.addEventListener('load', schedule);

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(schedule).observe(document.body);
    } else {
      window.addEventListener('resize', schedule);
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    }

    schedule();
  }
};
