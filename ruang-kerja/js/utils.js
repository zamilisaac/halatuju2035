/* Halatuju 2035 · utilities: formatting, periods, statistics, CSV, SVG charts */
window.PULSE = window.PULSE || {};
(function (P) {
  const U = {};

  /* ---------- formatting ---------- */
  U.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.uid = (p = 'id') => p + '-' + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 6);
  U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  U.fmt = (n, d = 1) => (n == null || isNaN(n)) ? '–' : Number(n).toLocaleString('en-MY', { maximumFractionDigits: d });
  U.rm = n => {
    if (n == null || isNaN(n)) return '–';
    const a = Math.abs(n);
    return 'RM ' + (a >= 1e9 ? U.fmt(n / 1e9, 2) + 'b' : a >= 1e6 ? U.fmt(n / 1e6, 1) + 'm' : U.fmt(n, 0));
  };
  U.pct = (n, d = 0) => (n == null || isNaN(n)) ? '–' : U.fmt(n, d) + '%';
  U.iso = d => { const x = new Date(d); return new Date(x.getTime() - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  // Tarikh dalam Bahasa Melayu (cth. 30 Okt 2026). 'en-GB' sebelum ini memaparkan "Oct".
  const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
  const p2 = n => String(n).padStart(2, '0');
  const okD = d => { if (!d) return null; const x = new Date(d); return isNaN(x) ? null : x; };
  U.dt = d => { const x = okD(d); return x ? `${p2(x.getDate())} ${BULAN[x.getMonth()]} ${x.getFullYear()}` : '–'; };
  U.dtt = d => { const x = okD(d); return x ? `${p2(x.getDate())} ${BULAN[x.getMonth()]} ${String(x.getFullYear()).slice(2)}, ${p2(x.getHours())}:${p2(x.getMinutes())}` : '–'; };
  U.addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  U.days = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
  U.today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  U.norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

  /* ---------- quarters ("2026-Q3") ---------- */
  U.pParse = p => String(p).split('-Q').map(Number);
  U.periodOf = d => { d = new Date(d); return d.getFullYear() + '-Q' + (Math.floor(d.getMonth() / 3) + 1); };
  U.pStart = p => { const [y, q] = U.pParse(p); return new Date(y, (q - 1) * 3, 1); };
  U.pEnd = p => { const [y, q] = U.pParse(p); return new Date(y, q * 3, 0); };
  U.pNext = p => { let [y, q] = U.pParse(p); q++; if (q > 4) { q = 1; y++; } return y + '-Q' + q; };
  U.pPrev = p => { let [y, q] = U.pParse(p); q--; if (q < 1) { q = 4; y--; } return y + '-Q' + q; };
  U.pDiff = (a, b) => { const [y1, q1] = U.pParse(a), [y2, q2] = U.pParse(b); return (y2 - y1) * 4 + (q2 - q1); };
  U.pRange = (a, b) => { const o = []; let p = a; const n = U.pDiff(a, b); for (let i = 0; i <= n; i++) { o.push(p); p = U.pNext(p); } return o; };

  /* ---------- statistics ---------- */
  U.rng = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  U.sum = a => a.reduce((s, v) => s + (+v || 0), 0);
  U.mean = a => { const b = a.filter(v => v != null && !isNaN(v)); return b.length ? U.sum(b) / b.length : null; };
  U.wmean = (vals, ws) => { let s = 0, w = 0; vals.forEach((v, i) => { if (v != null && !isNaN(v)) { s += v * ws[i]; w += ws[i]; } }); return w ? s / w : null; };
  U.sigmoid = z => 1 / (1 + Math.exp(-z));
  U.linreg = (xs, ys) => {
    const n = xs.length; if (n < 2) return null;
    const mx = U.mean(xs), my = U.mean(ys);
    let sxx = 0, sxy = 0; xs.forEach((x, i) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (ys[i] - my); });
    const slope = sxx ? sxy / sxx : 0; return { slope, intercept: my - slope * mx, predict: x => my + slope * (x - mx) };
  };
  U.inv = M => {
    const n = M.length, A = M.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c]; if (Math.abs(d) < 1e-12) return null;
      for (let j = 0; j < 2 * n; j++) A[c][j] /= d;
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[c][j]; }
    }
    return A.map(r => r.slice(n));
  };
  // OLS with HC1 robust standard errors
  U.ols = (X, y) => {
    const n = X.length, k = X[0].length;
    const XtX = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => U.sum(X.map(r => r[i] * r[j]))));
    const Xty = Array.from({ length: k }, (_, i) => U.sum(X.map((r, t) => r[i] * y[t])));
    const Ai = U.inv(XtX); if (!Ai) return null;
    const beta = Ai.map(r => U.sum(r.map((v, j) => v * Xty[j])));
    const e = X.map((r, t) => y[t] - U.sum(r.map((v, j) => v * beta[j])));
    const meat = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => U.sum(X.map((r, t) => r[i] * r[j] * e[t] * e[t]))));
    const mul = (A, B) => A.map(r => B[0].map((_, j) => U.sum(r.map((v, m) => v * B[m][j]))));
    const V = mul(mul(Ai, meat), Ai).map(r => r.map(v => v * n / (n - k)));
    const my = U.mean(y), sst = U.sum(y.map(v => (v - my) ** 2)), sse = U.sum(e.map(v => v * v));
    return { beta, se: V.map((r, i) => Math.sqrt(Math.max(r[i], 0))), r2: sst ? 1 - sse / sst : 0, n };
  };
  U.normCdf = x => {
    const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
    const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2);
    return x >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
  };
  U.pval = t => 2 * (1 - U.normCdf(Math.abs(t)));

  /* ---------- CSV / files ---------- */
  U.toCSV = rows => rows.map(r => r.map(v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n');
  U.parseCSV = text => {
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(r => r.some(v => String(v).trim() !== ''));
  };
  U.csvObjects = text => { const r = U.parseCSV(text); if (!r.length) return []; const h = r[0].map(x => x.trim()); return r.slice(1).map(v => Object.fromEntries(h.map((k, i) => [k, (v[i] ?? '').trim()]))); };
  U.inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  let dlNS; const dlP = (window.claude && window.claude.use) ? window.claude.use('downloads').then(x => (dlNS = x)).catch(() => null) : Promise.resolve(null);
  U.download = async (name, content, type = 'text/plain') => {
    const ns = dlNS || (U.inFrame ? await Promise.race([dlP, new Promise(r => setTimeout(() => r(null), 1500))]) : null);
    if (ns) { try { await ns.save({ filename: name, data: content instanceof ArrayBuffer || content instanceof Blob ? content : String(content) }); P.H && P.H.toast('Fail disimpan: ' + name); } catch (e) { if (e && e.code !== 'declined') P.H && P.H.toast('Muat turun tidak tersedia (' + (e.code || 'ralat') + ')', 'err'); } return; }
    if (U.inFrame && P.H && typeof content === 'string') {   // embedded (e.g. claude.ai artifact): downloads are blocked → copy instead
      P.H.modal('Eksport · ' + U.esc(name), `<p class="small muted">Muat turun fail disekat dalam paparan terbenam ini. Salin kandungan dan simpan sebagai <b>${U.esc(name)}</b> (atau jalankan sistem dari pelayan web sendiri untuk muat turun terus).</p><textarea rows="14" readonly class="mono">${U.esc(content)}</textarea>`,
        [{ label: 'Salin ke papan klip', cls: 'primary', on: async () => { try { await navigator.clipboard.writeText(content); P.H.toast('Disalin'); } catch (e) { P.H.toast('Salin disekat – pilih teks dan tekan Ctrl+C', 'err'); } } }], true);
      return;
    }
    if (U.inFrame && P.H) { P.H.toast('Muat turun tidak tersedia dalam paparan ini', 'err'); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  const loaded = {};
  U.loadScript = src => loaded[src] || (loaded[src] = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; no(new Error('Could not load ' + src)); }; document.head.appendChild(s);
  }));

  /* ---------- SVG / HTML charts ---------- */
  U.lineChart = ({ labels, series, h = 230, yFmt = v => U.fmt(v, 0), yMin, marker }) => {
    const W = 680, H = h, L = 46, R = 14, T = 12, B = 26;
    const all = series.flatMap(s => s.values).filter(v => v != null && !isNaN(v));
    if (!all.length) return '<div class="empty">Tiada data lagi</div>';
    let mn = yMin ?? Math.min(...all), mx = Math.max(...all);
    if (mn === mx) { mx += 1; mn -= 1; }
    const pad = (mx - mn) * 0.08; mx += pad; if (yMin == null) mn -= pad;
    const x = i => L + (labels.length < 2 ? (W - L - R) / 2 : i * (W - L - R) / (labels.length - 1));
    const y = v => T + (H - T - B) * (1 - (v - mn) / (mx - mn));
    let g = '';
    for (let i = 0; i <= 4; i++) { const v = mn + (mx - mn) * i / 4; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" class="ax" text-anchor="end">${yFmt(v)}</text>`; }
    const step = Math.ceil(labels.length / 8);
    labels.forEach((l, i) => { if (i % step === 0 || i === labels.length - 1) g += `<text x="${x(i)}" y="${H - 6}" class="ax" text-anchor="${i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}">${U.esc(l)}</text>`; });
    if (marker != null) g += `<line x1="${x(marker)}" x2="${x(marker)}" y1="${T}" y2="${H - B}" class="marker"/>`;
    series.forEach(s => {
      let d = '', pen = false;
      s.values.forEach((v, i) => { if (v == null || isNaN(v)) { pen = false; return; } d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; });
      g += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.2}" ${s.dash ? 'stroke-dasharray="5 4"' : ''} stroke-linejoin="round"/>`;
      if (!s.dash) s.values.forEach((v, i) => { if (v != null && !isNaN(v)) g += `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${s.color}"><title>${U.esc(s.name)} · ${U.esc(labels[i])}: ${yFmt(v)}</title></circle>`; });
    });
    const legend = series.length > 1 ? `<div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${U.esc(s.name)}</span>`).join('')}</div>` : '';
    return `<svg viewBox="0 0 ${W} ${H}" class="chart">${g}</svg>${legend}`;
  };
  U.hbars = (items, { max, fmt = v => U.fmt(v, 0) } = {}) => {
    const m = max ?? Math.max(1, ...items.map(i => i.value || 0));
    return `<div class="hbars">${items.map(i => `<div class="hbar"><span class="lbl" title="${U.esc(i.label)}">${U.esc(i.label)}</span><div class="track"><div class="fill" style="width:${U.clamp((i.value || 0) / m * 100, 0, 100)}%;background:${i.color || 'var(--brand)'}"></div></div><span class="val">${fmt(i.value)}</span></div>`).join('')}</div>`;
  };
  U.spark = (vals, color = 'var(--brand)') => {
    const v = vals.filter(x => x != null); if (v.length < 2) return '';
    const mn = Math.min(...v), mx = Math.max(...v) || 1, W = 110, H = 30;
    const pts = vals.map((x, i) => x == null ? null : [i * W / (vals.length - 1), H - 3 - (H - 6) * (x - mn) / ((mx - mn) || 1)]).filter(Boolean);
    return `<svg viewBox="0 0 ${W} ${H}" class="spark"><polyline points="${pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2"/></svg>`;
  };
  U.ring = (val, color, size = 74) => {
    const r = 30, c = 2 * Math.PI * r, v = val == null ? 0 : U.clamp(val, 0, 100);
    return `<svg viewBox="0 0 74 74" width="${size}" height="${size}" class="ring"><circle cx="37" cy="37" r="${r}" class="ring-bg"/><circle cx="37" cy="37" r="${r}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c * v / 100} ${c}" transform="rotate(-90 37 37)"/><text x="37" y="42" text-anchor="middle" class="ring-t">${val == null ? '–' : Math.round(val)}</text></svg>`;
  };
  U.heat = v => { // 0..100 → green→amber→red
    const t = U.clamp(v / 100, 0, 1), h = 140 - 140 * t; return `hsl(${h},70%,${88 - t * 30}%)`;
  };

  P.U = U;
})(window.PULSE);
