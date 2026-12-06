/* Halatuju 2035 · Notifications & escalation, Report automation, Performance management (UAE), Admin */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, AI = P.AI, C = P.CONFIG;
  const st = () => S.state;
  const V = P.V, A = P.A;

  /* ======================= NOTIFICATIONS & ESCALATION ======================= */
  V.notifications = {
    title: 'Notifikasi',
    render() {
      const q = P.app.q, s = st().settings;
      if (q.mine === undefined) q.mine = true;
      const mineAll = E.notifs().filter(n => E.forMe(n));
      let ns = q.mine ? mineAll : E.notifs();
      if (q.type) ns = ns.filter(n => n.type === q.type);
      if (q.sev) ns = ns.filter(n => n.severity === q.sev);
      if (q.unread) ns = ns.filter(n => !n.read);
      const types = [...new Set(st().notifications.map(n => n.type))];
      return `<div class="page-h"><div><h1>Notifikasi Pintar & Eskalasi</h1><p class="muted">Kitaran automasi terakhir dijalankan ${U.dtt(st().lastAutomation)}. Berjalan automatik setiap hari apabila dibuka (atau dijadualkan secara automatik di pelayan) – peringatan, tangga eskalasi tertunggak, perubahan status, amaran awal risiko, pertanyaan data dan pencetus Pemecut.</p></div>
        <div class="row">${E.can('admin') ? '<button class="btn primary" data-a="auto-run">⚡ Jalankan kitaran automasi</button>' : ''}<button class="btn" data-a="digest">📨 Ringkasan mingguan saya</button><button class="btn ghost" data-a="notif-allread">Tanda semua dibaca</button></div></div>
      <div class="grid g-2-1">
        <div><div class="ngroups">${Object.entries(ns.reduce((o, n) => (o[n.type] = (o[n.type] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([t, c]) => `<button class="chip ${q.type === t ? 'on' : ''}" data-a="ntype" data-v="${U.esc(t)}">${U.esc(t)} <b>${c}</b></button>`).join('')}${q.type ? '<button class="chip" data-a="ntype" data-v="">✕ semua jenis</button>' : ''}</div>
        ${H.card(`${q.mine ? 'Notifikasi untuk saya' : 'Semua notifikasi'} (${ns.length}) · ${U.esc(H.statusBM(S.user().role))}`, `<div class="row mb"><select data-q="type"><option value="">Semua jenis</option>${H.opts(types, q.type)}</select><select data-q="sev"><option value="">Semua tahap</option>${H.opts([['critical', 'Kritikal'], ['high', 'Tinggi'], ['medium', 'Sederhana'], ['info', 'Maklumat']], q.sev)}</select><label class="chk"><input type="checkbox" data-q="unread" ${q.unread ? 'checked' : ''}> Belum dibaca sahaja</label><div class="seg" role="group" aria-label="Paparan notifikasi"><button class="${q.mine ? 'on' : ''}" data-a="nmine" data-v="1">Untuk saya (${mineAll.filter(n => !n.read).length} baharu)</button><button class="${q.mine ? '' : 'on'}" data-a="nmine" data-v="">Semua (${st().notifications.length})</button></div></div>
          ${ns.length ? `<ul class="nlist">${ns.slice(0, 200).map(n => `<li class="${n.read ? 'read' : ''}"><div class="n-top">${H.sev(n.severity)} <span class="tag">${U.esc(n.type)}</span> <b>${U.esc(n.subject)}</b></div>
            <div class="small">${U.esc(n.body || '')}</div><div class="n-meta muted small">Kepada: ${U.esc(n.to)} · ${(n.channels || []).map(H.statusBM).join(' / ')} · ${U.dtt(n.createdAt)}${n.dispatched ? ' · ✓ dihantar' : ''}</div>
            <div class="n-act">${n.ref ? `<a class="btn xs" href="${n.ref}" data-a="notif-read" data-id="${n.id}">Buka</a>` : ''}${E.can('admin') ? `<button class="btn xs" data-a="notif-send" data-id="${n.id}">Hantar</button>` : ''}${!n.read ? `<button class="btn xs ghost" data-a="notif-read" data-id="${n.id}">Tanda dibaca</button>` : ''}</div></li>`).join('')}</ul>` : H.empty('Tiada notifikasi')}`)}</div>
        <div>${H.card('Tangga eskalasi', (() => {
            const due = E.dueDate(), today = U.today(), rem = [...s.reminderDays].map(Number).filter(n => n > 0).sort((x, y) => y - x);
            const ord = ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima'];
            const steps = [
              ...rem.map((d, n) => ({ off: -d, ph: 'pre', t: n === rem.length - 1 && rem.length > 1 ? 'Peringatan akhir' : `Peringatan ${ord[n] || n + 1}`, who: n === 0 ? 'Pemilik KPI – laporan suku dibuka' : d <= 7 ? 'Pemilik KPI + pegawai penghubung agensi' : 'Pemilik KPI' })),
              { off: 0, ph: 'due', t: 'Tarikh akhir laporan', who: `${s.dueDaysAfterQuarter} hari selepas akhir suku` },
              { off: 1, ph: 'post', t: 'Notis tertunggak', who: 'Pemilik KPI' },
              { off: +s.escalateDirectorDays, ph: 'post', t: 'Eskalasi tahap 1', who: 'Pengarah agensi peneraju' },
              { off: +s.escalateTopDays, ph: 'post', t: 'Eskalasi tahap 2', who: 'KSU / KP + Pemilik Sektor (e-mel + Teams)' }];
            const lbl = o => o === 0 ? 'Hari H' : o < 0 ? `H−${-o}` : `H+${o}`;
            const nextI = steps.findIndex(x => U.addDays(due, x.off) >= today);
            const row = (x, i) => `<li class="el-${x.ph} ${i < nextI || nextI < 0 ? 'past' : ''} ${i === nextI ? 'next' : ''}"><span class="el-d">${lbl(x.off)}</span><div><b>${x.t}</b><small>${x.who}</small></div><span class="el-dt">${U.dt(U.addDays(due, x.off))}</span></li>`;
            return `<p class="small muted" style="margin-top:0">Kitaran ${E.reportingPeriod()} · H = tarikh akhir <b>${U.dt(due)}</b></p>
              <div class="el-ph">Sebelum tarikh akhir · peringatan</div><ol class="esc2">${steps.map((x, i) => x.ph === 'pre' ? row(x, i) : '').join('')}</ol>
              <ol class="esc2">${steps.map((x, i) => x.ph === 'due' ? row(x, i) : '').join('')}</ol>
              <div class="el-ph post">Selepas tarikh akhir · eskalasi</div><ol class="esc2">${steps.map((x, i) => x.ph === 'post' ? row(x, i) : '').join('')}</ol>
              ${nextI < 0 ? `<p class="small" style="margin:8px 0 0">Semua peringkat bagi kitaran ini telah berlalu${E.missing().length ? ` – <b class="c-red">${E.missing().length} laporan KPI masih tertunggak</b>` : ""}.</p>` : ""}<p class="small muted">Hari boleh diubah di Pentadbiran › Tetapan.</p>`;
          })())}
          ${H.card('Peraturan amaran', `<ul class="small"><li>Status KPI merosot (hijau→kuning→merah)</li><li>Risiko program ≥ ${s.riskAlert}</li><li>Tahap risiko sektor ≥ ${s.sectorRiskAlert} → Pemecut 100 hari</li><li>Anomali semakan automatik → pertanyaan data kepada pemilik</li><li>Penghantaran dikembalikan → pemilik</li><li>Isu dieskalasi → peringkat Sektoral / Nasional (MPN)</li></ul>`)}
          ${H.card('Saluran', `<p class="small">Dalam aplikasi (aktif). E-mel, Microsoft Teams & WhatsApp dihantar melalui pelayan notifikasi (${s.notifyEndpoint ? '<span class="c-green">telah dikonfigurasi</span>' : '<span class="c-amber">belum dikonfigurasi – “Hantar” membuka klien e-mel anda</span>'}).</p>`)}</div>
      </div>`;
    }
  };
  A.nmine = d => { P.app.q.mine = !!d.v; P.app.render(); };
  A.ntype = d => { P.app.q.type = d.v; P.app.render(); };
  A['auto-run'] = () => { const n = AI.runAutomation(); H.toast(`Kitaran automasi selesai – ${n} notifikasi baharu`); P.app.render(); };
  A['notif-read'] = d => { const n = st().notifications.find(x => x.id === d.id); if (n) { n.read = true; S.save(); } if (!d.href) P.app.render(); };
  A['notif-allread'] = () => { st().notifications.forEach(n => n.read = true); S.save(); P.app.render(); };
  A['notif-send'] = async d => {
    const n = st().notifications.find(x => x.id === d.id), ep = st().settings.notifyEndpoint;
    if (ep) {
      try { const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ channels: n.channels, to: n.toEmail || n.to, subject: n.subject, body: n.body }) }); if (!r.ok) throw new Error(r.status); n.dispatched = true; S.log('Notifikasi dihantar', n.subject); S.save(); H.toast('Dihantar'); P.app.render(); return; }
      catch (e) { H.toast('Penghantaran pelayan gagal – membuka klien e-mel', 'err'); }
    }
    location.href = `mailto:${encodeURIComponent(n.toEmail || '')}?subject=${encodeURIComponent('[Halatuju 2035] ' + n.subject)}&body=${encodeURIComponent((n.body || '') + '\n\nBuka: ' + location.href.split('#')[0] + (n.ref || ''))}`;
  };
  A.digest = () => {
    const txt = AI.digest(S.user());
    H.modal('Ringkasan mingguan', `<pre class="digest">${U.esc(txt)}</pre>`, [{ label: 'Hantar e-mel', cls: 'primary', on: () => { location.href = `mailto:${encodeURIComponent(S.user().email || '')}?subject=${encodeURIComponent('Ringkasan mingguan Halatuju 2035')}&body=${encodeURIComponent(txt)}`; } }, { label: 'Salin', on: () => { navigator.clipboard?.writeText(txt); H.toast('Disalin'); } }]);
  };

  /* ======================= REPORT AUTOMATION (BM / EN) ======================= */
  const L = {
    EN: { qr: 'Quarterly Progress Report', sc: 'Sector Scorecard', ir: 'Initiative Status Report', bp: 'Performance Review Briefing Pack', pub: 'Public Scorecard', exec: 'Executive summary', sectors: 'Sector performance', inits: 'Sectoral initiatives', risks: 'Key risks (Early Warning)', issues: 'Recurring issues (GenAI)', recs: 'Recommendations', kpis: 'KPI performance', score: 'Delivery score', risk: 'Risk', budget: 'Budget', status: 'Status', period: 'Tempoh laporan', prepared: 'Prepared automatically by Halatuju 2035 for SPPE, MPC', agenda: 'Agenda', decisions: 'Pending decisions' },
    BM: { qr: 'Laporan Kemajuan Suku Tahunan', sc: 'Kad Skor Sektor', ir: 'Laporan Status Inisiatif', bp: 'Pek Taklimat Semakan Prestasi', pub: 'Kad Skor Awam', exec: 'Ringkasan eksekutif', sectors: 'Prestasi sektor', inits: 'Inisiatif sektoral', risks: 'Risiko utama (Amaran Awal)', issues: 'Isu berulang (GenAI)', recs: 'Cadangan', kpis: 'Prestasi KPI', score: 'Kemajuan vs sasaran', risk: 'Risiko', budget: 'Bajet', status: 'Status', period: 'Tempoh laporan', prepared: 'Disediakan secara automatik oleh Halatuju 2035 untuk SPPE, MPC', agenda: 'Agenda', decisions: 'Keputusan tertangguh' }
  };
  const t = k => L[st().settings.reportLang || 'BM'][k];
  const repHead = (title, sub = '') => `<div class="rep-head"><img class="rep-logo" src="${location.href.split('#')[0].replace(/[^/]*$/, '')}img/mpc-logo.png" alt="MPC"><div class="rep-org">${C.org}</div><h1>${title}</h1><div class="muted">${sub}${t('period')}: <b>${E.reportingPeriod()}</b> · ${U.dt(new Date())}</div></div>`;
  const repFoot = () => `<div class="rep-foot muted small">${t('prepared')} · ${st().demo ? 'DEMO DATA – placeholders' : ''}</div>`;
  const ragCell = v => `<span class="pill ${E.rag(v)}">${U.pct(v)}</span>`;
  const sectorTable = secs => `<table class="tbl"><thead><tr><th>Sektor</th><th>Pemilik</th><th>${t('score')}</th><th>${t('risk')}</th><th>${t('budget')}</th><th>DOSM</th></tr></thead><tbody>${secs.map(s => { const ins = E.initsOf(s.id), imp = E.impactOf(s.id), l = imp && E.latest(imp); return `<tr><td>${s.id} ${U.esc(s.name)}</td><td>${U.esc(s.owner)}</td><td>${ragCell(E.sectorScore(s))}</td><td>${U.fmt(AI.sectorRisk(s), 0)}</td><td>${U.rm(U.sum(ins.map(i => i.budget)))}</td><td>${l ? U.fmt(l.value) + '% / ' + U.fmt(s.target) + '%' : '–'}</td></tr>`; }).join('')}</tbody></table>`;
  const initTable = ins => `<table class="tbl"><thead><tr><th>ID</th><th>Program</th><th>${t('score')}</th><th>${t('risk')}</th><th>${t('budget')}</th><th>Milestones</th></tr></thead><tbody>${ins.map(i => { const m = E.milestones(i); return `<tr><td>${i.id}</td><td>${U.esc(i.name)}</td><td>${ragCell(E.initScore(i))}</td><td>${AI.risk(i).risk}</td><td>${U.rm(i.spent)} / ${U.rm(i.budget)}</td><td>${m.done}/${m.total}${m.overdue ? ' (' + m.overdue + ' overdue)' : ''}</td></tr>`; }).join('')}</tbody></table>`;
  const riskList = ins => `<ol>${ins.map(i => ({ i, r: AI.risk(i) })).sort((a, b) => b.r.risk - a.r.risk).slice(0, 5).map(x => `<li><b>${x.i.id}</b> – ${x.r.risk}/100: ${x.r.drivers[0].name}. <i>${x.r.action}</i></li>`).join('')}</ol>`;
  const issues = sid => { const tot = {}; AI.themeMatrix().filter(x => !sid || x.sector.id === sid).forEach(x => Object.entries(x.counts).forEach(([k, v]) => tot[k] = (tot[k] || 0) + v)); return `<ul>${Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `<li>${k} – ${v}</li>`).join('')}</ul>`; };

  V.reports = {
    title: 'Laporan',
    render() {
      const secs = E.visibleSectors(), ins = E.visibleInits();
      const pv = (secs2) => `<div class="rp-prev" aria-hidden="true"><img src="img/mpc-mark.png" alt=""><i class="t"></i>${secs2.map(x => `<span>${x}</span><i></i><i class="s"></i>`).join('')}</div>`;
      const hist = st().audit.filter(a => a.action === 'Laporan dijana').slice(0, 8);
      const X = P.INS.build();
      const insCard = `<section class="ins-card"><span class="rp-k">Penemuan pakar · ${X.rp}</span><h2>Apa yang laporan suku ini akan beritahu anda</h2>${X.plain.map(p => `<p class="small">${p}</p>`).join('')}
        <ol class="ins-l">${X.key.map((f, n) => `<li><b class="n">${n + 1}</b><div><b>${f.title}</b><small>Tindakan: ${f.action.steps[0]} — ${f.action.who}, sebelum ${f.action.by}</small></div></li>`).join('')}</ol>
        <p class="small muted">+ ${X.rest.length} butiran halus yang mudah terlepas pandang · ${X.questions.length} soalan untuk Jawatankuasa · pelan tindakan 30-60-90 hari · analisis ekonomi</p>
        <button class="btn primary" data-a="rep-quarterly">Buka laporan penuh →</button></section>`;
      return `<div class="page-h"><div><h1>Laporan Automatik</h1><p class="muted">Laporan satu klik dengan analisis gaya pakar ekonomi: penemuan utama, punca, langkah tindakan, siapa dan bila. Cetak / simpan sebagai PDF; eksport data ke Excel/CSV.</p></div>
        <div class="row"><label>Bahasa <select data-change="rep-lang">${H.opts([['BM', 'Bahasa Melayu'], ['EN', 'English']], st().settings.reportLang)}</select></label></div></div>
      ${insCard}<div class="rep-grid">
        ${H.card(t('qr'), pv(['Ringkasan eksekutif', 'Sektor', 'Program', 'Risiko & cadangan']) + '<p class="small">Status nasional, sektor, program, risiko, isu dan cadangan – untuk kertas Majlis Produktiviti Negara / Kabinet.</p>', `<button class="btn primary" data-a="rep-quarterly">Jana</button>`)}
        ${H.card(t('sc'), `${pv(['Status sektor', 'KPI', 'Trend'])}<select id="rep-s">${H.sectorOpts('', false)}</select>`, `<button class="btn primary" data-a="rep-sector">Jana</button>`)}
        ${H.card(t('ir'), `${pv(['Status', 'KPI', 'Batu tanda', 'Risiko'])}<select id="rep-i">${H.opts(ins.map(i => [i.id, i.id]))}</select>`, `<button class="btn primary" data-a="rep-init">Jana</button>`)}
        ${H.card(t('bp'), `${pv(['Agenda', 'Isu', 'Keputusan'])}<select id="rep-b">${H.sectorOpts('', false)}</select>`, `<button class="btn primary" data-a="rep-brief">Jana</button>`)}
        ${H.card(t('pub'), pv(['Kad skor', 'Sektor']) + '<p class="small">Kad skor tahunan untuk umum (amalan ketelusan antarabangsa) – tanpa butiran sensitif.</p>', `<button class="btn primary" data-a="rep-public">Jana</button>`)}
        ${H.card('Eksport data', `<div class="row wrap"><button class="btn" data-a="exp" data-what="kpis">Data KPI (CSV)</button><button class="btn" data-a="exp" data-what="inits">Program (CSV)</button><button class="btn" data-a="exp" data-what="subs">Penghantaran (CSV)</button><button class="btn" data-a="exp-xlsx">Buku kerja penuh (Excel)</button></div>`)}
      </div>
      ${H.card('Sejarah laporan dijana', hist.length ? `<table class="tbl"><thead><tr><th>Tarikh</th><th>Laporan</th><th>Oleh</th></tr></thead><tbody>${hist.map(a => `<tr><td class="nowrap">${U.dtt(a.ts)}</td><td>${U.esc(a.detail)}</td><td>${U.esc(a.user)}</td></tr>`).join('')}</tbody></table>` : H.empty('Belum ada laporan dijana. Klik “Jana” pada mana-mana laporan di atas.'))}`;
    }
  };
  A['rep-lang'] = (d, el) => { st().settings.reportLang = el.value; S.save(); P.app.render(); };
  /* ---------- expert report building blocks (insight engine) ---------- */
  const R = {};
  const INS = () => P.INS;
  R.plain = x => `<div class="rp-plain"><span class="rp-k">Dalam bahasa mudah</span>${x.plain.map(p => `<p>${p}</p>`).join('')}</div>`;
  R.tiles = (x, extra = []) => { const e = x.econ; return `<div class="rp-tiles">
      <div><span>Kemajuan pelaksanaan</span><b>${U.pct(x.score)}</b><em>${INS().word(x.score)}</em></div>
      <div><span>Program perlu tindakan</span><b>${x.risks.filter(r => r.sc != null && r.sc < 70).length}</b><em>daripada ${x.withScore.length} yang ada data</em></div>
      <div><span>Bajet dibelanjakan</span><b>${U.pct(e.budgetAll ? e.spentAll / e.budgetAll * 100 : null)}</b><em>${U.rm(e.spentAll)} / ${U.rm(e.budgetAll)}</em></div>
      <div><span>Sasaran akhir dijangka tercapai</span><b>${e.nfc ? U.pct(e.likely / e.nfc * 100) : '–'}</b><em>${e.nfc ? `${e.likely} daripada ${e.nfc} program, jika trend semasa berterusan` : 'belum cukup data'}</em></div>${extra.join('')}</div>`; };
  R.finding = (f, n) => `<section class="rp-f sev${f.sev}"><div class="rp-fh"><span class="rp-n">${n}</span><div><span class="rp-cat">${f.cat}</span><h3>${f.title}</h3></div></div>
      <div class="rp-fg"><div><span class="rp-k">Apa berlaku</span><p>${f.plain}</p></div><div><span class="rp-k">Kenapa penting</span><p>${f.why}</p></div></div>
      <div class="rp-act"><span class="rp-k">Apa perlu dibuat</span><ol>${f.action.steps.map(x => `<li>${x}</li>`).join('')}</ol>
      <div class="rp-meta"><span><b>Siapa:</b> ${f.action.who}</span><span><b>Sebelum:</b> ${f.action.by}</span><span><b>Hasil dijangka:</b> ${f.action.expect}</span></div></div>
      <p class="rp-ev">Bukti: ${f.evidence}</p></section>`;
  R.subtle = list => list.length ? `<div class="rp-subtle">${list.map(f => `<details class="rp-s sev${f.sev}"><summary><span class="rp-cat">${f.cat}</span> ${f.title}</summary><p>${f.plain}</p><p class="muted">${f.why}</p><p><b>Tindakan:</b> ${f.action.steps[0]} <span class="muted">— ${f.action.who}, sebelum ${f.action.by}</span></p><p class="rp-ev">Bukti: ${f.evidence}</p></details>`).join('')}</div>` : '<p class="muted">Tiada butiran tambahan dikesan.</p>';
  R.good = g => g.length ? `<ul class="rp-good">${g.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p class="muted">Belum ada perkembangan positif yang ketara untuk dilaporkan suku ini.</p>';
  R.questions = q => q.length ? `<ol class="rp-q">${q.map(x => `<li>${x}</li>`).join('')}</ol>` : '';
  R.plan = pl => `<table class="tbl rp-plan"><thead><tr><th>Sebelum</th><th>Tindakan</th><th>Siapa</th><th>Hasil dijangka</th></tr></thead><tbody>${pl.map(p => `<tr><td class="nowrap"><b>${p.by}</b></td><td><span class="rp-pref">${p.ref}</span>${p.what}</td><td class="small">${p.who}</td><td class="small">${p.expect}</td></tr>`).join('')}</tbody></table>`;
  R.econ = (x, full = true) => {
    const e = x.econ, fmt = v => U.fmt(v, 0);
    return `<div class="rp-econ">
      ${full ? `<h3>1. Adakah Malaysia di landasan untuk sasaran ${e.yEnd}?</h3>
      <p>Produktiviti buruh tumbuh <b>${U.fmt(e.gAct, 1)}% setahun</b> (${e.period}). Untuk mencapai sasaran ${e.yEnd}, kadar yang diperlukan ialah <b>${U.fmt(e.gReq, 2)}% setahun</b> – ${e.gReq > e.gAct ? `<b class="c-red">${U.fmt(e.gReq - e.gAct, 2)} mata lebih tinggi</b> daripada sekarang` : 'sudah dicapai'}.</p>
      <p class="rp-insight">💡 Setiap tambahan <b>0.1 mata</b> pertumbuhan setahun bernilai kira-kira <b>RM${fmt(e.perTenth)} setiap pekerja</b> menjelang ${e.yEnd}. Jurang yang kelihatan kecil dalam peratus sebenarnya besar dalam ringgit.</p>` : ''}
      ${e.contrib.length ? `<h3>${full ? '2. ' : ''}Sektor mana paling menentukan jurang?</h3>
      <p>${e.top3.length ? `${e.top3.map(c => c.s.name).join(', ')} menyumbang <b>${U.pct(e.top3share * 100)}</b> daripada jurang pertumbuhan ${full ? 'nasional' : ''} (berpemberat ${e.useGdp ? 'bahagian KDNK' : 'bajet program'}). Tumpuan pada sektor ini memberi kesan terbesar setiap ringgit dan masa pengurusan.` : ''}</p>
      <table class="tbl"><thead><tr><th>Sektor</th><th class="r">Pertumbuhan terkini</th><th class="r">Sasaran</th><th class="r">Jurang</th><th class="r">Pemberat</th><th class="r">Sumbangan kepada jurang</th><th>Pelaksanaan</th></tr></thead><tbody>${e.contrib.slice(0, 8).map(c => `<tr><td>${c.s.id} ${U.esc(c.s.name)}</td><td class="r">${U.fmt(c.g, 1)}%</td><td class="r">${U.fmt(c.tgt, 1)}%</td><td class="r ${c.gap > 1 ? 'c-red' : ''}">${U.fmt(c.gap, 1)} mata</td><td class="r">${U.pct(c.share * 100)}</td><td class="r"><b>${U.pct(c.c / (U.sum(e.contrib.map(z => z.c)) || 1) * 100)}</b></td><td>${INS().word(c.sc)} (${U.pct(c.sc)})</td></tr>`).join('')}</tbody></table>
      ${e.useGdp ? '' : '<p class="small muted">Nota: pemberat KDNK sektor belum diisi dalam konfigurasi; bajet program digunakan sebagai anggaran kepentingan. Isi bahagian KDNK DOSM untuk analisis yang lebih tepat.</p>'}` : ''}
      <h3>${full ? '3. ' : ''}Nilai untuk wang</h3>
      <p>${U.rm(e.spentAll)} telah dibelanjakan (${U.pct(e.budgetAll ? e.spentAll / e.budgetAll * 100 : null)} daripada ${U.rm(e.budgetAll)}) untuk membantu <b>${fmt(e.firmsAll)} firma</b>${e.firmsAll ? ` – purata <b>${U.rm(e.spentAll / e.firmsAll)} setiap firma</b>` : ''}${e.med ? `; median antara program ${U.rm(e.med)}` : ''}.</p>
      ${e.cpf.length > 2 ? U.hbars(e.cpf.slice().sort((a, b) => b.c - a.c).slice(0, 8).map(c => ({ label: c.i.id, value: Math.round(c.c), color: c.c > 2 * e.med ? '#c62828' : '#221e20' })), { fmt: v => U.rm(v) }) : ''}
      <p class="rp-insight">💡 Kos setiap firma hanya bermakna jika dibandingkan dengan <b>perubahan</b> yang dicapai firma tersebut. ${e.evid.evaluated ? `${e.evid.evaluated} program sudah dinilai impaknya.` : 'Belum ada program yang dinilai impaknya – pulangan setiap RM1 belum dapat dibuktikan.'}</p>
      <h3>${full ? '4. ' : ''}Unjuran: apa akan berlaku jika tiada perubahan?</h3>
      <p>Berdasarkan trend setiap KPI, <b>${e.likely} daripada ${e.nfc}</b> program dijangka mencapai sasaran akhir. Jika program yang jauh ketinggalan dipulihkan ke tahap “mengikut jadual” (90%), kemajuan keseluruhan akan naik daripada <b>${U.pct(e.score)}</b> kepada <b>${U.pct(e.scen)}</b>.</p>
      <h3>${full ? '5. ' : ''}Kekuatan bukti</h3>
      <div class="rp-evid"><div><b>${e.evid.outcome}/${e.evid.total}</b><span>program ada KPI HASIL (perubahan pada firma)</span></div><div><b>${e.evid.evaluated}/${e.evid.total}</b><span>program sudah dinilai impak</span></div><div><b>${U.fmt(e.gAct, 1)}%</b><span>pertumbuhan produktiviti terkini (DOSM)</span></div></div>
      <p class="small muted">Tangga bukti: OUTPUT (kerja dibuat) → HASIL (firma berubah) → IMPAK (produktiviti negara naik). Laporan kemajuan biasa hanya membuktikan anak tangga pertama.</p></div>`;
  };
  R.sectors = secs => { const rows = secs.map(s => { const imp = E.impactOf(s.id), l = imp && E.latest(imp), sc = E.sectorScore(s); return { s, sc, r: AI.sectorRisk(s), l, b: U.sum(E.initsOf(s.id).map(i => i.budget)) }; }).sort((a, b) => (a.sc ?? 999) - (b.sc ?? 999));
    return `<table class="tbl"><thead><tr><th>Sektor</th><th>Pelaksanaan</th><th>Maksud</th><th>Risiko</th><th class="r">Bajet</th><th class="r">Pertumbuhan produktiviti (terkini / sasaran)</th></tr></thead><tbody>${rows.map(x => `<tr><td>${x.s.id} ${U.esc(x.s.name)}</td><td>${ragCell(x.sc)}</td><td class="small">${INS().word(x.sc)}</td><td class="small">${x.r != null ? U.fmt(x.r, 0) + ' – ' + INS().riskWord(x.r) : '–'}</td><td class="r">${U.rm(x.b)}</td><td class="r">${x.l ? `${U.fmt(x.l.value, 1)}% / ${U.fmt(x.s.target, 1)}%` : '–'}</td></tr>`).join('')}</tbody></table>`; };
  R.inits = ins => { const rows = ins.map(i => ({ i, sc: E.initScore(i), r: AI.risk(i), m: E.milestones(i), fc: AI.initForecast(i) })); const noData = rows.filter(x => x.sc == null), d = rows.filter(x => x.sc != null).sort((a, b) => a.sc - b.sc);
    return `<table class="tbl"><thead><tr><th>ID</th><th>Program</th><th>Pelaksanaan</th><th>Maksud</th><th>Risiko</th><th>Peluang capai sasaran akhir</th><th class="r">Belanja / bajet</th><th>Batu tanda</th></tr></thead><tbody>${d.map(x => `<tr><td class="nowrap">${x.i.id}</td><td>${U.esc(x.i.name)}</td><td>${ragCell(x.sc)}</td><td class="small">${INS().word(x.sc)}</td><td class="small">${x.r.risk} – ${INS().riskWord(x.r.risk)}</td><td class="small">${x.fc != null ? U.pct(x.fc) + ' – ' + INS().probWord(x.fc) : '–'}</td><td class="r nowrap">${U.rm(x.i.spent)} / ${U.rm(x.i.budget)}</td><td class="small">${x.m.done}/${x.m.total} siap${x.m.overdue ? ` · <b class="c-red">${x.m.overdue} lewat</b>` : ''}</td></tr>`).join('')}</tbody></table>
      ${noData.length ? `<p class="small muted">${noData.length} program belum mempunyai data kemajuan (baru bermula atau KPI belum ditetapkan): ${noData.map(x => x.i.id).join(', ')}.</p>` : ''}`; };
  R.gloss = () => `<details class="rp-gloss"><summary>Istilah dalam laporan ini</summary><dl>
      <dt>Pelaksanaan / kemajuan</dt><dd>Peratus pencapaian berbanding apa yang sepatutnya dicapai setakat ini. 100% = tepat pada jadual; 90%+ mengikut jadual; 70–89% sedikit lewat; bawah 70% jauh ketinggalan.</dd>
      <dt>Risiko (0–100)</dt><dd>Skor risiko: kemungkinan program gagal, berdasarkan jurang KPI, batu tanda lewat, perbelanjaan, laporan lewat dan trend. 70+ = risiko tinggi.</dd>
      <dt>Peluang capai sasaran akhir</dt><dd>Jika trend semasa berterusan, berapa kemungkinan sasaran pada akhir tempoh tercapai.</dd>
      <dt>Mata (peratusan)</dt><dd>Beza antara dua peratus. Dari 3.3% ke 3.6% = naik 0.3 mata.</dd>
      <dt>OUTPUT · HASIL · IMPAK</dt><dd>OUTPUT = kerja yang dibuat (firma dibantu). HASIL = perubahan pada firma (produktiviti firma naik). IMPAK = produktiviti negara naik.</dd>
      <dt>Penilaian impak</dt><dd>Kajian membandingkan firma peserta dengan firma serupa yang tidak menyertai, untuk membuktikan perubahan berlaku kerana program.</dd>
      <dt>Back-loaded</dt><dd>Sasaran yang kebanyakannya dijadualkan di hujung tempoh – masalah sering tersembunyi hingga lewat.</dd></dl></details>`;
  R.method = () => `<p class="rp-foot-note">Kaedah: penemuan dijana secara automatik oleh enjin analisis Halatuju 2035 berdasarkan data KPI, perbelanjaan, batu tanda, naratif agensi dan isu yang diluluskan. Setiap penemuan disertakan bukti. Cadangan ialah titik permulaan untuk perbincangan – keputusan akhir kekal dengan Jawatankuasa. ${st().settings.reportLang === 'EN' ? 'Analysis sections are in Bahasa Melayu.' : ''}</p>`;
  const H2 = (n, title, sub = '') => `<h2 class="rp-h"><span>${n}</span>${title}${sub ? `<small>${sub}</small>` : ''}</h2>`;

  A['rep-quarterly'] = () => {
    const x = INS().build(), rp = x.rp;
    H.openReport(t('qr'), `<div class="report rp">${repHead(t('qr'))}
      ${R.plain(x)}${R.tiles(x)}
      ${H2(1, 'Tiga perkara paling penting suku ini', 'disusun mengikut kesan dan kesegeraan')}${x.key.map((f, n) => R.finding(f, n + 1)).join('') || '<p>Tiada isu utama dikesan.</p>'}
      ${H2(2, 'Soalan yang patut ditanya oleh Jawatankuasa')}${R.questions(x.questions)}
      ${H2(3, 'Analisis ekonomi', 'pandangan di sebalik angka')}${R.econ(x)}
      ${H2(4, 'Butiran halus yang mudah terlepas pandang', `${x.rest.length} penemuan – klik untuk butiran`)}${R.subtle(x.rest)}
      ${H2(5, 'Apa yang berjalan baik')}${R.good(x.good)}
      ${H2(6, 'Pelan tindakan 30-60-90 hari')}${R.plan(x.plan)}
      ${H2('A', 'Lampiran: prestasi sektor', 'disusun dari yang paling membimbangkan')}${R.sectors(x.secs)}
      ${H2('B', 'Lampiran: program', 'disusun dari yang paling membimbangkan')}${R.inits(x.ins)}
      ${R.gloss()}${R.method()}${repFoot()}</div>`);
    S.log('Laporan dijana', 'Laporan Suku Tahunan ' + rp);
  };
  A['rep-sector'] = d => {
    const sid = d.sector || document.getElementById('rep-s')?.value, s = S.sector(sid); if (!s) return;
    const x = INS().build({ sector: sid }), per = U.pRange(C.blueprintStart, E.reportingPeriod()), imp = E.impactOf(sid), l = imp && E.latest(imp);
    H.openReport(t('sc'), `<div class="report rp">${repHead(t('sc') + ' – ' + U.esc(s.name), `Pemilik: ${U.esc(s.owner)} · `)}
      ${R.plain(x)}${R.tiles(x, [`<div><span>Pertumbuhan produktiviti sektor</span><b>${l ? U.fmt(l.value, 1) + '%' : '–'}</b><em>sasaran ${U.fmt(s.target, 1)}%</em></div>`])}
      ${U.lineChart({ labels: per, yMin: 0, yFmt: v => U.fmt(v, 0) + '%', series: [{ name: 'Kemajuan pelaksanaan', color: '#221e20', values: per.map(p => E.sectorScore(s, p)) }] })}
      ${H2(1, 'Perkara paling penting')}${x.key.map((f, n) => R.finding(f, n + 1)).join('') || '<p>Tiada isu utama dikesan dalam sektor ini.</p>'}
      ${H2(2, 'Analisis ekonomi sektor')}${R.econ(x, false)}
      ${H2(3, 'Butiran halus yang mudah terlepas pandang')}${R.subtle(x.rest)}
      ${H2(4, 'Apa yang berjalan baik')}${R.good(x.good)}
      ${H2(5, 'Pelan tindakan')}${R.plan(x.plan)}
      ${H2('A', 'Lampiran: program')}${R.inits(x.ins)}${R.gloss()}${R.method()}${repFoot()}</div>`);
    S.log('Laporan dijana', 'Kad Skor Sektor ' + sid);
  };
  A['rep-init'] = d => {
    const i = S.init(d.id || document.getElementById('rep-i')?.value); if (!i) return;
    const x = INS().build({ init: i.id }), rc = INS().rootCause(i), r = rc.risk, fc = AI.initForecast(i), m = E.milestones(i);
    const kRows = E.kpisOf(i.id).map(k => { const l = E.latest(k), f = AI.forecast(k), eq = Math.max(1, U.pDiff(k.startPeriod, x.rp) + 1), rq = Math.max(0, U.pDiff(x.rp, k.endPeriod)); const done = l ? (+l.value - k.baseline) / eq : null, need = l && rq ? (k.target - +l.value) / rq : null;
      return `<tr><td>${k.id}<div class="small muted">${U.esc(k.name)} · ${E.tier(k)}</div></td><td class="r">${U.fmt(k.target)} ${U.esc(k.unit)}</td><td class="r">${l ? U.fmt(l.value) + ' <span class="small muted">(' + l.period + ')</span>' : '–'}</td><td>${ragCell(E.ach(k))}<div class="small">${INS().word(E.ach(k))}</div></td><td class="small">${done != null && k.cumulative ? `${U.fmt(done, 1)} → perlu ${need != null ? U.fmt(need, 1) : '–'} / suku${need && done > 0 && need > 1.5 * done ? ` <b class="c-red">(${U.fmt(need / done, 1)}×)</b>` : ''}` : '–'}</td><td class="small">${f ? U.pct(f.prob) + ' – ' + INS().probWord(f.prob) : '–'}</td><td class="small">${U.esc(l?.narrative || '')}</td></tr>`; }).join('');
    H.openReport(t('ir'), `<div class="report rp">${repHead(t('ir') + ' – ' + i.id, U.esc(i.name) + ' · ')}
      <p class="small">${U.esc(i.leadAgency)} · pemilik ${U.esc(i.owner)} · ${U.dt(i.start)} – ${U.dt(i.end)} · ${U.pct(E.elapsed(i) * 100)} tempoh telah berlalu</p>
      ${R.plain(x)}
      <div class="rp-tiles"><div><span>Pelaksanaan</span><b>${U.pct(E.initScore(i))}</b><em>${INS().word(E.initScore(i))}</em></div><div><span>Risiko</span><b>${r.risk}/100</b><em>${INS().riskWord(r.risk)}</em></div><div><span>Peluang capai sasaran akhir</span><b>${U.pct(fc)}</b><em>${INS().probWord(fc)}</em></div><div><span>Belanja vs tempoh</span><b>${U.pct((E.absorption(i) || 0) * 100)}</b><em>tempoh berlalu ${U.pct(E.elapsed(i) * 100)}</em></div></div>
      ${H2(1, 'Diagnosis: kenapa keadaan begini?')}
      <div class="rp-fg"><div><span class="rp-k">Punca utama dikesan</span><p><b>${rc.play ? rc.play.cause : r.drivers[0].name}</b>${rc.mentions ? ` – disebut ${rc.mentions} kali dalam laporan dan isu agensi` : ''}.</p>${rc.quote ? `<blockquote>“${U.esc(rc.quote.text)}”${rc.quote.period ? ` <span class="muted">(${rc.quote.period})</span>` : ''}</blockquote>` : ''}</div>
      <div><span class="rp-k">Pemacu risiko (sumbangan)</span>${U.hbars(r.drivers.map(dv => ({ label: dv.name, value: Math.round(dv.contrib * 100) / 100, color: '#221e20' })), { fmt: v => U.fmt(v, 2) })}</div></div>
      ${rc.play ? `${H2(2, (E.initScore(i) ?? 100) < 90 || r.risk >= 45 ? 'Cara memulihkan – langkah demi langkah' : 'Langkah pencegahan – sebelum ia menjadi masalah')}<div class="rp-act"><ol>${rc.play.steps.map(z => `<li>${z}</li>`).join('')}</ol><div class="rp-meta"><span><b>Siapa:</b> ${rc.play.who}</span><span><b>Sebelum:</b> ${U.dt(U.addDays(U.today(), rc.play.days))}</span><span><b>Hasil dijangka:</b> ${rc.play.expect}</span></div></div>` : ''}
      ${H2(3, 'Prestasi KPI dan kadar diperlukan')}<table class="tbl"><thead><tr><th>KPI</th><th class="r">Sasaran</th><th class="r">Terkini</th><th>vs jadual</th><th>Kadar semasa → diperlukan</th><th>Peluang capai</th><th>Kata agensi</th></tr></thead><tbody>${kRows}</tbody></table>
      <p class="small muted">Batu tanda: ${m.done}/${m.total} siap${m.overdue ? `, ${m.overdue} lewat` : ''}.</p>
      ${H2(4, 'Penemuan lain')}${R.subtle(x.all.filter(f => !String(f.key).startsWith('red-')))}
      ${R.gloss()}${R.method()}${repFoot()}</div>`);
    S.log('Laporan dijana', 'Laporan Status Inisiatif ' + i.id);
  };
  A['rep-brief'] = d => {
    const sid = d.sector || document.getElementById('rep-b')?.value, s = S.sector(sid); if (!s) return;
    const x = INS().build({ sector: sid }), pend = st().reviews.filter(r => r.sectorId === sid).flatMap(r => r.decisions.filter(z => !z.done));
    H.openReport(t('bp'), `<div class="report rp">${repHead(t('bp') + ' – ' + U.esc(s.name))}
      ${R.plain(x)}
      ${H2(1, 'Agenda mesyuarat (45 minit)')}<ol class="rp-agenda"><li><b>5 min</b> – Status sektor: ${U.pct(x.score)}, ${x.verdict}</li>${x.key.map((f, n) => `<li><b>${n ? 10 : 15} min</b> – ${f.title}</li>`).join('')}<li><b>5 min</b> – Keputusan tertangguh dari semakan lepas (${pend.length})</li><li><b>5 min</b> – Rumusan keputusan, pemilik dan tarikh</li></ol>
      ${H2(2, 'Soalan untuk ditanya kepada pemilik sektor')}${R.questions(x.questions)}
      ${H2(3, 'Kertas perbincangan')}${x.key.map((f, n) => R.finding(f, n + 1)).join('') || '<p>Tiada isu utama.</p>'}
      ${H2(4, 'Keputusan tertangguh')}<ul>${pend.map(z => `<li>${U.esc(z.text)} – ${U.esc(z.owner)} (sebelum ${U.dt(z.due)})</li>`).join('') || '<li>Tiada</li>'}</ul>
      ${H2(5, 'Draf keputusan untuk dipersetujui')}${R.plan(x.plan.slice(0, 6))}
      ${H2('A', 'Butiran halus untuk rujukan')}${R.subtle(x.rest)}${R.gloss()}${R.method()}${repFoot()}</div>`);
    S.log('Laporan dijana', 'Pek Taklimat ' + sid);
  };
  A['rep-public'] = () => {
    const rp = E.reportingPeriod(), x = INS().build();
    H.openReport(t('pub'), `<div class="report rp">${repHead(t('pub'))}
      <div class="rp-plain"><span class="rp-k">Ringkasan untuk rakyat</span><p>Kajian Kerangka dan Hala Tuju Produktiviti Negara 2035 bertujuan menaikkan nilai yang dihasilkan setiap pekerja. Setakat ${rp}, pelaksanaan program ${x.verdict} (${U.pct(x.score)}) dan ${U.fmt(x.econ.firmsAll, 0)} firma telah dibantu. Produktiviti negara tumbuh ${U.fmt(x.econ.gAct, 1)}% setahun berbanding sasaran 3.6%.</p></div>
      <div class="rp-tiles"><div><span>Pelaksanaan nasional</span><b>${U.pct(x.score)}</b><em>${x.verdict}</em></div><div><span>Program</span><b>${x.ins.length}</b><em>dipantau</em></div><div><span>Firma dibantu</span><b>${U.fmt(x.econ.firmsAll, 0)}</b><em>setakat ${rp}</em></div><div><span>Pertumbuhan produktiviti</span><b>${U.fmt(x.econ.gAct, 1)}%</b><em>sasaran 3.6%</em></div></div>
      <h2>${t('sectors')}</h2><table class="tbl"><thead><tr><th>Sektor</th><th>${t('status')}</th><th>Pertumbuhan produktiviti</th></tr></thead><tbody>${st().sectors.map(s => { const l = E.latest(E.impactOf(s.id) || { actuals: [] }); return `<tr><td>${U.esc(s.name)}</td><td>${H.ragOf(E.sectorScore(s))}</td><td>${l ? U.fmt(l.value) + '%' : '–'} (sasaran ${U.fmt(s.target)}%)</td></tr>`; }).join('')}</tbody></table>${repFoot()}</div>`);
  };
  const exportRows = what => {
    if (what === 'kpis') return [['KPI_ID', 'KPI', 'Type', 'Unit', 'Program', 'Sector', 'Period', 'Value', 'Planned', 'Achievement_%', 'Narrative', 'Source']].concat(st().kpis.flatMap(k => k.actuals.map(a => [k.id, k.name, k.type, k.unit, k.initiativeId || '', k.sectorId, a.period, a.value, U.fmt(E.planned(k, a.period), 2), U.fmt(E.achOf(k, a.value, a.period), 1), a.narrative, a.source])));
    if (what === 'inits') return [['ID', 'Sector', 'Name', 'Lead agency', 'Owner', 'Budget', 'Spent', 'Start', 'End', 'Status', 'Score', 'Risk']].concat(st().initiatives.map(i => [i.id, i.sectorId, i.name, i.leadAgency, i.owner, i.budget, i.spent, i.start, i.end, i.status, U.fmt(E.initScore(i), 1), AI.risk(i).risk]));
    return [['ID', 'KPI', 'Period', 'Value', 'Status', 'Confidence', 'Flags', 'Source', 'Created']].concat(st().submissions.map(s => [s.id, s.kpiId, s.period, s.value, s.status, s.confidence, (s.flags || []).map(f => f.msg).join(' | '), s.source, s.createdAt]));
  };
  A.exp = d => U.download(`HALATUJU2035_${d.what}_${U.iso(new Date())}.csv`, U.toCSV(exportRows(d.what)), 'text/csv');
  A['exp-xlsx'] = async () => {
    if (U.inFrame) return A.exp({ what: 'kpis' });
    try { await U.loadScript('js/vendor/xlsx.full.min.js').catch(() => U.loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js')); } catch (e) { return H.toast('Pustaka Excel tidak tersedia – guna CSV', 'err'); }
    const wb = XLSX.utils.book_new();
    [['KPI data', 'kpis'], ['Initiatives', 'inits'], ['Submissions', 'subs']].forEach(([n, w]) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(exportRows(w)), n));
    U.download(`HALATUJU2035_${U.iso(new Date())}.xlsx`, XLSX.write(wb, { bookType: 'xlsx', type: 'array' }), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  };

  /* ======================= PERFORMANCE MANAGEMENT (UAE) ======================= */
  const RW = () => st().settings.rankW || { d: 50, r: 20, c: 20, b: 10 };
  const rankRows = mode => { const w = RW(), rp = E.reportingPeriod(), base = U.pPrev(U.pPrev(rp));
    return st().sectors.filter(s => E.initsOf(s.id).length).map(s => {
      const sc = Math.min(E.sectorScore(s) || 0, 100), r = AI.sectorRisk(s) || 0, comp = E.compliance(st().kpis.filter(k => k.sectorId === s.id && k.initiativeId)) || 0;
      const ins = E.initsOf(s.id), fit = ins.length ? 100 - U.mean(ins.map(i => Math.abs(E.elapsed(i) - (E.absorption(i) || 0)) * 100)) : 0;
      const sc0 = E.sectorScore(s, base), imp = sc0 == null ? null : Math.min(E.sectorScore(s) || 0, 120) - Math.min(sc0, 120);
      return { s, sc, r, comp, fit, imp, idx: (w.d * sc + w.r * (100 - r) + w.c * comp + w.b * fit) / 100 };
    }).sort((a, b) => mode === 'naik' ? (b.imp ?? -999) - (a.imp ?? -999) : b.idx - a.idx); };
  V.performance = {
    title: 'Pengurusan Prestasi',
    render(tab = 'ranking') {
      const head = `<div class="page-h"><div><h1>Pengurusan Prestasi</h1><p class="muted">Tonggak sektor dengan pemilik bertanggungjawab · dialog prestasi suku tahunan · Pemecut 100 hari · kedudukan sektor & anugerah kecemerlangan.</p></div></div>` +
        H.tabs('performance', [['ranking', 'Kedudukan sektor'], ['reviews', 'Semakan prestasi'], ['accelerators', 'Pemecut 100 hari'], ['owners', 'Kad skor pemilik']], tab);
      if (tab === 'reviews') {
        const rv = st().reviews.slice().sort((a, b) => b.date.localeCompare(a.date));
        return head + `<div class="row mb"><button class="btn primary" data-a="review-new">+ Jadualkan semakan</button></div>` + (rv.length ? rv.map(r => { const s = S.sector(r.sectorId); return H.card(`${s?.id} · ${U.esc(s?.name)} – ${U.dt(r.date)}`, `<p class="small">Pengerusi: ${U.esc(r.chair)} · ${H.status(r.status)}</p><h4>Agenda dijana automatik</h4><ol class="small">${r.agenda.map(a => `<li>${U.esc(a)}</li>`).join('')}</ol>
          <h4>Keputusan & tindakan</h4><table class="tbl"><tbody>${r.decisions.map((x, n) => `<tr><td><input type="checkbox" ${x.done ? 'checked' : ''} data-change="dec-toggle" data-id="${r.id}" data-n="${n}"></td><td>${U.esc(x.text)}</td><td class="small">${U.esc(x.owner)}</td><td class="small">${U.dt(x.due)}</td></tr>`).join('') || '<tr><td class="muted">Belum ada keputusan</td></tr>'}</tbody></table>`,
          `<button class="btn xs" data-a="dec-add" data-id="${r.id}">+ Keputusan</button><button class="btn xs" data-a="rep-brief" data-sector="${r.sectorId}">Pek taklimat</button>${r.status !== 'Held' ? `<button class="btn xs" data-a="review-held" data-id="${r.id}">Tanda telah diadakan</button>` : ''}`); }).join('') : H.empty('Tiada semakan dijadualkan'));
      }
      if (tab === 'accelerators') {
        const sugg = st().sectors.filter(s => (AI.sectorRisk(s) || 0) >= st().settings.sectorRiskAlert && !st().accelerators.some(a => a.sectorId === s.id && a.status === 'Active'));
        return head + (sugg.length ? H.card('Pemecut disyorkan sistem', `<ul>${sugg.map(s => `<li><b>${s.id} ${U.esc(s.name)}</b> – tahap risiko ${Math.round(AI.sectorRisk(s))}, pelaksanaan ${U.pct(E.sectorScore(s))} <button class="btn xs primary" data-a="acc-new" data-sector="${s.id}">Lancar</button></li>`).join('')}</ul>`, '', 'hl') : '') +
          `<div class="row mb"><button class="btn primary" data-a="acc-new">+ Pemecut 100 hari baharu</button></div>` +
          (st().accelerators.length ? `<div class="rep-grid">${st().accelerators.map(a => { const el = U.clamp(U.days(a.start, U.today()), 0, a.days), pr = a.updates.length ? a.updates[a.updates.length - 1].progress : 0; return H.card(`${U.esc(a.goal)}`, `<p class="small">${a.sectorId}${a.initiativeId ? ' · ' + a.initiativeId : ''} · ketua ${U.esc(a.lead)} · ${U.dt(a.start)} → ${U.dt(U.addDays(a.start, a.days))} ${H.status(a.status)}</p>
            <div class="small">Hari ${el} daripada ${a.days}</div><div class="mini big"><div style="width:${el / a.days * 100}%;background:#94a3b8"></div></div><div class="small mt">Kemajuan hasil ${pr}%</div><div class="mini big"><div style="width:${pr}%"></div></div>
            <ul class="small">${a.updates.slice(-4).map(u => `<li>${U.dt(u.date)} · ${pr === u.progress ? '<b>' : ''}${u.progress}%${pr === u.progress ? '</b>' : ''} – ${U.esc(u.text)}</li>`).join('')}</ul>`, a.status === 'Active' ? `<button class="btn xs" data-a="acc-update" data-id="${a.id}">+ Kemas kini</button><button class="btn xs" data-a="acc-close" data-id="${a.id}">Tutup</button>` : ''); }).join('')}</div>` : H.empty('Belum ada Pemecut'));
      }
      if (tab === 'owners') {
        const by = {};
        st().initiatives.forEach(i => { (by[i.owner] = by[i.owner] || []).push(i); });
        return head + H.card('Kad skor pemilik KPI', `<table class="tbl"><thead><tr><th>Pemilik</th><th>Program</th><th>KPI</th><th>Purata pelaksanaan</th><th>Pematuhan pelaporan</th><th>Purata risiko</th></tr></thead><tbody>${Object.entries(by).map(([o, ins]) => { const ks = ins.flatMap(i => E.kpisOf(i.id)); const sc = U.mean(ins.map(i => E.initScore(i))); return `<tr><td>${U.esc(o)}</td><td>${ins.map(i => i.id).join(', ')}</td><td>${ks.length}</td><td>${H.ragOf(sc)} ${U.pct(sc)}</td><td>${(c => `<span class="pill ${E.rag(c)} num">${U.pct(c)}</span>`)(E.compliance(ks))}</td><td>${(rk => `<span class="pill ${rk == null ? 'grey' : rk >= 60 ? 'red' : rk >= 30 ? 'amber' : 'green'} num">${U.fmt(rk, 0)}</span>`)(U.mean(ins.map(i => AI.risk(i).risk)))}</td></tr>`; }).join('')}</tbody></table>`, '', 'p-perf');
      }
      const mode = P.app.q.rmode || 'naik', rr = rankRows(mode), w = RW(), ap = st().settings.rankWApproved;
      return head + `<div class="row mb"><div class="seg" role="group" aria-label="Cara kedudukan"><button class="${mode === 'naik' ? 'on' : ''}" data-a="rmode" data-v="naik">Paling banyak bertambah baik</button><button class="${mode === 'tahap' ? 'on' : ''}" data-a="rmode" data-v="tahap">Tahap prestasi semasa</button></div>
        <span class="small muted">${mode === 'naik' ? 'Kedudukan berdasarkan peningkatan kemajuan dalam 6 bulan terakhir – adil kepada sektor yang bermula rendah.' : 'Kedudukan berdasarkan indeks berpemberat semasa.'}</span></div>` +
        H.card('Kedudukan prestasi sektor', `<table class="tbl"><thead><tr><th>#</th><th>Sektor</th><th>Peningkatan 6 bulan ${H.tip('Perubahan kemajuan vs sasaran berbanding dua suku lepas (mata peratusan).')}</th><th>Indeks semasa</th><th>Kemajuan (${w.d}%)</th><th>Risiko rendah (${w.r}%)</th><th>Pelaporan (${w.c}%)</th><th>Padanan bajet (${w.b}%)</th></tr></thead><tbody>${rr.map((x, n) => `<tr><td class="rank">${['🥇', '🥈', '🥉'][n] || n + 1}</td><td>${x.s.id} ${U.esc(x.s.name)}</td><td>${x.imp == null ? '–' : `<b class="${x.imp >= 0 ? 'c-green' : 'c-red'}">${x.imp >= 0 ? '▲ +' : '▼ '}${U.fmt(x.imp, 1)}</b>`}</td><td><b>${U.fmt(x.idx, 1)}</b></td><td>${U.fmt(x.sc, 0)}</td><td>${U.fmt(100 - x.r, 0)}</td><td>${U.fmt(x.comp, 0)}</td><td>${U.fmt(x.fit, 0)}</td></tr>`).join('')}</tbody></table>
          <div class="callout">Pemberat indeks: Kemajuan ${w.d}% · Risiko rendah ${w.r}% · Pelaporan ${w.c}% · Padanan bajet ${w.b}% — ${ap ? `<span class="pill green">✓ Diluluskan</span> ${U.esc(ap.ref)} (${U.dt(ap.date)}, direkod oleh ${U.esc(ap.by)})` : '<span class="pill amber">! Draf – belum diluluskan Jawatankuasa</span>'} ${E.can('admin') ? '<button class="btn xs" data-a="rank-w">Ubah / rekod kelulusan</button>' : ''}</div>
          <p class="small muted">Kedudukan menyumbang kepada <b>Anugerah Kecemerlangan Produktiviti</b> tahunan. Pemberat hendaklah diluluskan oleh Jawatankuasa sebelum keputusan anugerah digunakan.</p>`) + (() => {
        const sets = [['Semasa', w], ['Sama rata', { d: 25, r: 25, c: 25, b: 25 }], ['Fokus pelaksanaan', { d: 70, r: 10, c: 10, b: 10 }], ['Fokus tadbir urus', { d: 30, r: 20, c: 40, b: 10 }]];
        const base = rankRows('tahap'), rankOf = ww => { const o = base.map(x => ({ id: x.s.id, v: (ww.d * x.sc + ww.r * (100 - x.r) + ww.c * x.comp + ww.b * x.fit) / 100 })).sort((a, b) => b.v - a.v); return Object.fromEntries(o.map((x, n) => [x.id, n + 1])); };
        const rk = sets.map(([, ww]) => rankOf(ww));
        const rows = base.map(x => { const r = rk.map(m => m[x.s.id]); return { x, r, sw: Math.max(...r) - Math.min(...r) }; }).sort((a, b) => a.r[0] - b.r[0]);
        const stable = rows.filter(z => z.sw <= 2).length;
        return H.card('Ujian kepekaan pemberat ' + H.tip('Adakah kedudukan berubah jika Jawatankuasa memilih pemberat lain? Sektor dengan anjakan besar memerlukan perhatian sebelum anugerah diputuskan.'), `<p class="small"><b>${stable}/${rows.length}</b> sektor kekal dalam ±2 kedudukan di bawah semua senario pemberat – ${stable / rows.length >= 0.7 ? 'kedudukan <b class="c-green">teguh</b>.' : 'kedudukan <b class="c-red">sensitif</b> kepada pilihan pemberat.'}</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Sektor</th>${sets.map(([l, ww]) => `<th class="r">${l}<div class="small muted">${ww.d}/${ww.r}/${ww.c}/${ww.b}</div></th>`).join('')}<th class="r">Anjakan maks.</th></tr></thead><tbody>${rows.map(z => `<tr><td>${z.x.s.id} ${U.esc(z.x.s.name)}</td>${z.r.map(v => `<td class="r">${v}</td>`).join('')}<td class="r"><b class="${z.sw > 2 ? 'c-red' : 'c-green'}">${z.sw}</b></td></tr>`).join('')}</tbody></table></div>`);
      })();
    }
  };
  A.rmode = d => { P.app.q.rmode = d.v; P.app.render(); };
  A['rank-w'] = () => { const w = RW(), ap = st().settings.rankWApproved || {};
    H.form('Pemberat indeks kedudukan sektor', [{ name: 'd', label: 'Kemajuan vs sasaran (%)', type: 'number' }, { name: 'r', label: 'Risiko rendah (%)', type: 'number' }, { name: 'c', label: 'Pematuhan pelaporan (%)', type: 'number' }, { name: 'b', label: 'Padanan bajet (%)', type: 'number' },
      { name: 'ref', label: 'Rujukan kelulusan Jawatankuasa (cth. Mesyuarat JK Pemandu Bil. 4/2026) – kosongkan jika masih draf', full: true }], { ...w, ref: ap.ref || '' }, v => {
      const t = (+v.d || 0) + (+v.r || 0) + (+v.c || 0) + (+v.b || 0); if (t !== 100) { H.toast(`Jumlah pemberat mesti 100% (sekarang ${t}%)`, 'err'); return false; }
      st().settings.rankW = { d: +v.d, r: +v.r, c: +v.c, b: +v.b };
      st().settings.rankWApproved = v.ref && v.ref.trim() ? { ref: v.ref.trim(), date: new Date().toISOString(), by: S.user().name } : null;
      S.log('Pemberat kedudukan dikemas kini', `${v.d}/${v.r}/${v.c}/${v.b}${v.ref ? ' · ' + v.ref : ' (draf)'}`); S.save(); P.app.render(); }); };
  A['review-new'] = d => H.form('Jadualkan semakan prestasi sektor', [
    { name: 'sectorId', label: 'Nexus / sektor', type: 'select', options: st().sectors.map(s => [s.id, s.id + ' · ' + s.name]) },
    { name: 'date', label: 'Tarikh', type: 'date', required: true }, { name: 'chair', label: 'Pengerusi', value: 'KSU / KP' }], { sectorId: d.sector, date: U.iso(U.addDays(new Date(), 14)) }, v => {
      const s = S.sector(v.sectorId), ins = E.initsOf(s.id);
      const red = st().kpis.filter(k => k.sectorId === s.id && k.initiativeId && E.rag(E.ach(k)) === 'red');
      const top = ins.map(i => ({ i, r: AI.risk(i) })).sort((a, b) => b.r.risk - a.r.risk).slice(0, 3);
      const prev = st().reviews.filter(r => r.sectorId === s.id).flatMap(r => r.decisions.filter(x => !x.done));
      const agenda = [`Status pelaksanaan sektor: ${U.pct(E.sectorScore(s))} daripada sasaran setakat ini; tahap risiko ${Math.round(AI.sectorRisk(s) || 0)}`,
        `KPI ketinggalan (${red.length}): ${red.slice(0, 5).map(k => k.id).join(', ') || 'tiada'}`,
        ...top.map(x => `Risiko ${x.i.id} (${x.r.risk}/100) – ${x.r.drivers[0].name}: ${x.r.action}`),
        `Susulan ${prev.length} keputusan tertangguh`, 'Keputusan sumber / dasar diperlukan', 'Hal-hal lain'];
      st().reviews.push({ id: U.uid('rv'), ...v, agenda, decisions: [], status: 'Scheduled' });
      st().notifications.unshift({ id: U.uid('n'), key: U.uid('rvn'), type: 'Mesyuarat', severity: 'info', to: `${s.owner}; pemilik program`, subject: `Semakan prestasi ${s.id} pada ${U.dt(v.date)} – bahan pra-baca sedia`, body: agenda.join(' | '), ref: '#performance--reviews', createdAt: new Date().toISOString(), read: false, channels: ['In-app', 'Email', 'Teams'] });
      S.log('Semakan dijadualkan', s.id); S.save(); location.hash = '#performance--reviews'; P.app.render();
    });
  A['dec-add'] = d => H.form('Rekod keputusan / tindakan', [{ name: 'text', label: 'Keputusan', type: 'textarea', full: true, required: true }, { name: 'owner', label: 'Pemilik' }, { name: 'due', label: 'Tarikh akhir', type: 'date' }], {}, v => { st().reviews.find(r => r.id === d.id).decisions.push({ ...v, done: false }); S.save(); P.app.render(); });
  A['dec-toggle'] = (d, el) => { st().reviews.find(r => r.id === d.id).decisions[d.n].done = el.checked; S.save(); };
  A['review-held'] = d => { st().reviews.find(r => r.id === d.id).status = 'Held'; S.save(); P.app.render(); };
  A['acc-new'] = d => H.form('Lancar Pemecut 100 hari', [
    { heading: '1 · Sasaran pecutan', hint: 'sektor atau program yang dipercepat' },
    { name: 'sectorId', label: 'Nexus / sektor', type: 'select', options: st().sectors.map(s => [s.id, s.id + ' · ' + s.name]) },
    { name: 'initiativeId', label: 'Program (pilihan)', type: 'select', options: [['', '—']].concat(st().initiatives.map(i => [i.id, i.id])) },
    { name: 'goal', label: 'Matlamat 100 hari', full: true, required: true },
    { heading: '2 · Pasukan & jadual' },
    { name: 'lead', label: 'Ketua pecutan' }, { name: 'team', label: 'Pasukan / agensi', full: true },
    { name: 'start', label: 'Mula', type: 'date' }], { sectorId: d.sector, initiativeId: d.init || '', start: U.iso(new Date()), goal: d.sector ? `Pulihkan pelaksanaan ${d.init || d.sector} kepada ≥ ${st().settings.green}% daripada sasaran setakat ini` : '' }, v => {
      st().accelerators.push({ id: U.uid('acc'), ...v, days: +st().settings.acceleratorDays, status: 'Active', updates: [] });
      S.log('Pemecut dilancarkan', v.sectorId + ' ' + v.goal); S.save(); location.hash = '#performance--accelerators'; P.app.render();
    });
  A['acc-update'] = d => H.form('Kemas kini Pemecut', [{ name: 'progress', label: 'Kemajuan hasil (%)', type: 'number', required: true }, { name: 'text', label: 'Kemas kini', type: 'textarea', full: true }], {}, v => { st().accelerators.find(a => a.id === d.id).updates.push({ date: new Date().toISOString(), ...v }); S.save(); P.app.render(); });
  A['acc-close'] = d => { st().accelerators.find(a => a.id === d.id).status = 'Closed'; S.save(); P.app.render(); };

  /* ======================= ADMIN ======================= */
})(window.PULSE);
