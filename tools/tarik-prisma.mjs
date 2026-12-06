// Tarik data kerangka daripada PRISMA (js/config.js) ke data/kerangka.json
// Guna: node tools/tarik-prisma.mjs ../SPPE-PRISMA/js/config.js
import fs from 'node:fs'; import vm from 'node:vm';
const src = process.argv[2] || '../SPPE-PRISMA/js/config.js';
const ctx = { window: {} }; ctx.PULSE = ctx.window.PULSE = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(src, 'utf8') + '\n;window.PULSE=PULSE;', ctx);
const C = ctx.window.PULSE.CONFIG, F = C.FRAMEWORK;
const negeri = Object.fromEntries(C.STATES.map(([k, n]) => [k, n]));
const out = {
  sumber: 'PRISMA js/config.js · Laporan Interim JK Pemandu, 16 Okt 2026', ditarik: new Date().toISOString().slice(0, 10),
  aspirasi: F.aspiration, matlamat: F.outcomes,
  teras: F.pemacu.map(p => ({ id: p.id, nama: p.name, agenda: p.agenda.map(([k, n]) => ({ kod: k, nama: n,
    output: (C.KPI_LIB.out[k] || []).map(r => ({ kpi: r[0], unit: r[1], sasaran: r[2] })),
    hasil: (r => r ? { kpi: r[0], unit: r[1], garisDasar: r[2], sasaran: r[3], sumber: r[5] } : null)(C.KPI_LIB.hasil && C.KPI_LIB.hasil[k]) })) })),
  langkah: F.steps.map(([t, s, h]) => ({ tajuk: t, soalan: s, hasil: h })),
  tadbirUrus: F.governance.map(([p, f, s, t]) => ({ peringkat: p, fokus: f, pihak: s, tanggungjawab: t })),
  fasa: F.phases.map(([t, n, d]) => ({ tempoh: t, nama: n, butiran: d })),
  risiko: F.risks.map(([r, m]) => ({ risiko: r, mitigasi: m })),
  penandaAras: F.benchmarks.map(([n, t, c, p]) => ({ no: n, amalan: t, negara: c, keutamaan: p })),
  trajektori: F.trajectory, pertumbuhan: F.growth, kpiImpak: F.impactKpi, jurangNexus: F.nexusGap,
  kluster: Object.fromEntries(Object.entries(C.CLUSTERS).map(([k, [n, c, d]]) => [k, { nama: n, warna: c, arah: d }])),
  negeri: Object.entries(C.STATE_PROFILE).filter(([k]) => !['PJY', 'LBN'].includes(k)).map(([k, v]) => ({ kod: k, nama: negeri[k], kluster: v.c, epi: v.epi, dmi: v.dmi, lp: v.lp, cagr: v.cagr, nota: v.note || null, fokus: v.focus || null })),
  purataNasional: C.NATIONAL_LP_2024,
  nexus: C.SECTORS.map(s => ({ kod: s.id, nama: s.name, peneraju: (C.NEXUS_LEAD[s.id] || []) })),
  sektorLuas: C.BROAD_SECTORS,
  program: { tajuk: C.PROG.title, sumber: C.PROG.sources.map(([n, t, d]) => ({ no: n, tajuk: t, butiran: d })), kriteria: C.PROG.criteria.map(([k, t, w, d]) => ({ kod: k, tajuk: t, wajaran: w, butiran: d })) },
  projekMPC: C.MPC_RMK13
};
fs.writeFileSync(new URL('../data/kerangka.json', import.meta.url), JSON.stringify(out, null, 1));
console.log('OK', out.teras.length, 'teras,', out.negeri.length, 'negeri,', out.teras.flatMap(t => t.agenda).reduce((a, g) => a + g.output.length + (g.hasil ? 1 : 0), 0), 'KPI');
