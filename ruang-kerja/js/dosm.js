/* Halatuju 2035 · Data DOSM automatik
   data/dosm.json dikemas kini oleh tugas berjadual Claude (hari bekerja pertama setiap bulan, 9 pagi)
   daripada API OpenDOSM. Fail ini memuatkannya dan menggantikan angka produktiviti dalam sistem. */
(function (P) {
  const C = P.CONFIG;
  C.DOSM_STATE_YEAR = 2024; C.NATIONAL_CAGR_LONG = 1.9; C.DOSM_LONG_FROM = 2015;
  P.DOSM = null;
  const cagr = (a, b, n) => (a && b && n > 0) ? (Math.pow(b / a, 1 / n) - 1) * 100 : null;
  P.applyDOSM = d => {
    if (!d || !d.national_annual || !d.national_annual.length) return false;
    P.DOSM = d;
    const na = d.national_annual.slice().sort((a, b) => a.y - b.y), last = na.at(-1), find = y => na.find(r => r.y === y);
    // national growth: 4-year CAGR to the latest year (constant 2015 prices)
    const y0 = last.y - 4, b0 = find(y0), g4 = b0 ? cagr(b0.lp, last.lp, last.y - y0) : last.g;
    const rel = (d.meta && d.meta.released) || {}, relDate = rel.productivity_state || rel.productivity_annual_priority || '';
    C.FRAMEWORK.growth = { ...C.FRAMEWORK.growth, actual: +g4.toFixed(2), period: `${y0}–${last.y}`, basis: 'harga malar 2015 (DOSM)', src: `DOSM – OpenDOSM, produktiviti ikut negeri & sektor${relDate ? ' (dikemas kini ' + relDate + ')' : ''}` };
    const first = na[0]; C.NATIONAL_CAGR_LONG = +cagr(first.lp, last.lp, last.y - first.y).toFixed(1); C.DOSM_LONG_FROM = first.y;
    // trajectory: replace actual values with DOSM; add the latest year if it is new
    const tj = C.FRAMEWORK.trajectory;
    tj.years.forEach((y, i) => { const r = find(y); if (r && tj.actual[i] != null) tj.actual[i] = r.lp; });
    if (!tj.years.includes(last.y)) { let i = tj.years.findIndex(y => y > last.y); if (i < 0) i = tj.years.length; tj.years.splice(i, 0, last.y); tj.actual.splice(i, 0, last.lp); ['target', 'bau', 'stress'].forEach(k => tj[k].splice(i, 0, null)); }
    const i25 = tj.years.indexOf(2025); if (i25 >= 0 && find(2025)) ['target', 'bau', 'stress'].forEach(k => { if (tj[k][i25] != null) tj[k][i25] = find(2025).lp; });
    // states
    const sa = d.state_annual || {}; let sy = null;
    Object.entries(sa).forEach(([code, r]) => { const p = C.STATE_PROFILE[code]; if (!p) return; p.lp = r.lp; sy = r.y; if (r.lp2015) p.cagr = +cagr(r.lp2015, r.lp, r.y - 2015).toFixed(1); if (['PJY', 'LBN', 'KUL', 'SBH'].includes(code) && /bersama|termasuk/.test(p.note || '')) delete p.note; });
    const nat = find(sy) || last; C.NATIONAL_LP_2024 = nat.lp; C.DOSM_STATE_YEAR = sy || last.y;
    return true;
  };
  // write DOSM growth into each Nexus IMPAK KPI (annual value placed in that year's Q4)
  P.applyDOSMKpis = () => {
    const d = P.DOSM, S = P.S; if (!d || !S.state) return;
    Object.entries(d.nexus_annual || {}).forEach(([nid, rows]) => {
      const k = S.state.kpis.find(x => x.sectorId === nid && !x.initiativeId && x.type === 'Impact'); if (!k || !rows.length) return;
      const rs = rows.slice().sort((a, b) => a.y - b.y);
      k.actuals = rs.map(r => ({ period: `${r.y}-Q4`, value: r.g, narrative: `DOSM: RM${Math.round(r.lp).toLocaleString('en-US')} setiap pekerja (harga malar 2015), ${r.g >= 0 ? '+' : ''}${r.g}% berbanding tahun sebelumnya`, approvedAt: (d.meta && d.meta.fetchedAt) || new Date().toISOString(), source: 'DOSM (OpenDOSM)' }));
      k.startPeriod = `${rs[0].y}-Q4`; k.source = 'DOSM (OpenDOSM)'; k.unit = '% y-o-y';
    });
  };
  P.loadDOSM = () => fetch('data/dosm.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(d => P.applyDOSM(d)).catch(() => false);
})(window.PULSE);
