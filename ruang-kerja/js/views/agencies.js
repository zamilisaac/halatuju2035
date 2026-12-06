/* Halatuju 2035 · Teras & Agensi: responsibility map, interlinkages and secretariat (urus setia) tracker
   Every sectoral initiative is linked to the framework (Pemacu/Teras → Agenda Tindakan) and to the
   ministries / agencies / departments / UPEN responsible for it (lead + co-implementers). */
(function (P) {
  const U = P.U, E = P.E, S = P.S, H = P.H, AI = P.AI, C = P.CONFIG, FW = P.CONFIG.FRAMEWORK;
  const st = () => S.state;
  const V = P.V, A = P.A;
  const agChip = (id, lead) => { const a = E.agencyById(id); return `<a href="#agensi--${encodeURIComponent(id)}" class="agc ${lead ? 'lead' : ''}" title="${U.esc(a?.name || id)}${lead ? ' (peneraju)' : ''}">${U.esc(id)}</a>`; };
  P.agChip = agChip;
  const agendaChip = (code, primary) => { const a = E.agenda(code); return a ? `<a class="ag-chip ${primary ? '' : 'sec'}" style="--pc:${a.color}" href="#initiatives--A${code.replace('.', '-')}" title="${U.esc(a.name)}">${code}</a>` : ''; };
  P.agendaChip = agendaChip;
  const rp = () => E.reportingPeriod();
  const repStatus = i => { const ks = E.kpisOf(i.id).filter(k => k.startPeriod <= rp()); const m = ks.filter(k => ['Missing', 'Returned'].includes(E.subStatus(k))).length; return { n: ks.length, m, ok: ks.length - m }; };
  const overdueDays = () => Math.max(0, U.days(E.dueDate(), U.today()));

  V.teras = {
    title: 'Teras & Agensi',
    render(tab = 'teras') {
      const q = P.app.q, inits = E.visibleInits();
      const head = `<div class="page-h"><div><h1>Teras & Agensi Bertanggungjawab</h1><p class="muted">Setiap inisiatif sektoral dipautkan kepada <b>Teras (Pemacu) → Agenda Tindakan</b> dan kepada <b>kementerian / agensi / jabatan / UPEN</b> yang bertanggungjawab. Urus setia boleh menjejak status pelaporan dan isu mengikut teras dan agensi.</p></div>
        <div class="row">${E.can('edit') ? '<button class="btn" data-a="agency-edit">+ Agensi</button>' : ''}</div></div>` +
        // Penjejak Urus Setia dibuka melalui bar seksyen Struktur › Urus Setia sahaja (butang & tab pendua dibuang 3 Dis 2026)
        (tab === 'urusetia' ? '' : H.tabs('teras', [['teras', 'Mengikut Teras'], ['agensi', 'Mengikut Agensi'], ['matriks', 'Matriks Agensi × Agenda'], ['bertindih', `Kemungkinan bertindih (${E.overlaps().length})`]], tab));

      if (tab === 'bertindih') { const ov = E.overlaps(); return head + H.card('Inisiatif yang mungkin bertindih', `<p class="small muted">Sistem menandakan pasangan inisiatif yang berkongsi agenda utama yang sama dan sekurang-kurangnya satu daripada: negeri yang sama, Nexus yang sama atau agensi peneraju yang sama. Ini bukan bukti pertindihan – ia senarai untuk disemak oleh urus setia (risiko “inisiatif bertindih” dalam Laporan Interim).</p>${ov.length ? `<table class="tbl"><thead><tr><th>Inisiatif A</th><th>Inisiatif B</th><th>Agenda</th><th>Persamaan</th><th>Tahap</th></tr></thead><tbody>${ov.map(o => `<tr><td><a href="#initiative--${o.x.id}">${o.x.id}</a> <span class="small">${U.esc(o.x.name)}</span></td><td><a href="#initiative--${o.y.id}">${o.y.id}</a> <span class="small">${U.esc(o.y.name)}</span></td><td>${agendaChip(o.x.agenda, true)}</td><td class="small">${[o.sts.length ? 'Negeri: ' + o.sts.join(', ') : '', o.sameSec ? 'Nexus sama' : '', o.sameLead ? 'Peneraju sama (' + E.leadOf(o.x) + ')' : ''].filter(Boolean).join(' · ')}</td><td>${H.sev(o.sc >= 8 ? 'high' : o.sc >= 6 ? 'medium' : 'low')}</td></tr>`).join('')}</tbody></table>` : H.empty('Tiada kemungkinan pertindihan dikesan')}`); }

      /* ---------- by Teras ---------- */
      if (tab === 'teras') return head + FW.pemacu.map(p => {
        const pi = inits.filter(i => E.pemacuOf(i).includes(p.id));
        const agIds = [...new Set(pi.flatMap(i => [E.leadOf(i)].concat(E.coOf(i))).filter(a => a && !a.startsWith('UPEN')))];
        return `<section class="card teras" style="--pc:${p.color}"><div class="card-h"><h3><span class="pm-id sm">${p.id}</span> ${p.name}</h3><div class="card-x small">Urus setia: <b>${U.esc(C.SECRETARIAT[p.id])}</b></div></div><div class="card-b">
          ${(() => { const rs = pi.map(i => E.rag(E.initScore(i))), c = k => rs.filter(r => r === k).length, sc = U.wmean(pi.map(i => E.initScore(i)), pi.map(i => +i.budget || 1)); return `<div class="t-sum"><div><span>Kemajuan teras</span><b>${U.pct(sc)}</b></div><div class="k-g"><span>Mengikut sasaran</span><b>${c('green')}</b></div><div class="k-a"><span>Berisiko</span><b>${c('amber')}</b></div><div class="k-r"><span>Ketinggalan</span><b>${c('red')}</b></div><div><span>Tiada data</span><b>${c('grey')}</b></div></div>`; })()}
          <p class="small"><b>${E.subsInTeras(p.id, inits).length} / ±${C.PROG.subPerTeras}</b> program (agenda utama) · ${pi.length} termasuk pautan sokongan · ${agIds.length} kementerian/agensi terlibat: ${agIds.map(a => agChip(a)).join(' ')}</p>
          ${p.agenda.map(([code, name]) => {
            const ai = inits.filter(i => E.agendasOf(i).includes(code));
            const nRed = ai.filter(i => E.rag(E.initScore(i)) === 'red').length, nAmb = ai.filter(i => E.rag(E.initScore(i)) === 'amber').length;
            // 3 teras × 5 agenda: semua dipaparkan terus (tiada lipatan) – komputer & telefon
            return `<div class="tr-ag tr-ag-open"><div class="tr-ag-h">${agendaChip(code, true)} <b>${name}</b> <span class="muted small">· ${ai.length} inisiatif</span>${nRed ? ` <span class="ag-k k-r">${nRed} ketinggalan</span>` : ''}${nAmb ? ` <span class="ag-k k-a">${nAmb} berisiko</span>` : ''}</div>
              ${ai.length ? `<table class="tbl"><thead><tr><th>Inisiatif</th><th>Nexus</th><th>Peneraju</th><th>Rakan pelaksana</th><th>Pautan teras lain</th><th>Prestasi</th><th>Laporan ${rp()}</th></tr></thead><tbody>${ai.map(i => { const r = repStatus(i); return `<tr><td><a href="#initiative--${i.id}">${i.id}</a> <span class="small">${U.esc(i.name)}</span>${i.agenda !== code ? ' <span class="pill grey">sekunder</span>' : ''}</td><td>${i.sectorId}</td><td>${agChip(E.leadOf(i), true)}</td><td>${E.coOf(i).map(c => agChip(c)).join(' ')}</td><td>${E.agendasOf(i).filter(a => a !== code).map(a => agendaChip(a, a === i.agenda)).join(' ') || '–'}</td><td>${H.ragOf(E.initScore(i))}</td><td>${r.m ? `<span class="c-red">${r.m}/${r.n} tertunggak</span>` : `<span class="c-green">${r.ok}/${r.n} ✓</span>`}</td></tr>`; }).join('')}</tbody></table>` : '<div class="tree-k placeholder">[ Tiada inisiatif dipadankan lagi – padankan semasa Fasa 3 ]</div>'}
              ${ai.length ? `<ul class="tr-list">${ai.map(i => { const r = repStatus(i); return `<li><div class="tr-l1"><a href="#initiative--${i.id}"><b>${i.id}</b></a> ${U.esc(i.name)}${i.agenda !== code ? ' <span class="pill grey">sekunder</span>' : ''}</div>
                <div class="tr-l2">${H.ragOf(E.initScore(i))} ${r.m ? `<span class="c-red small">${r.m}/${r.n} tertunggak</span>` : `<span class="c-green small">${r.ok}/${r.n} ✓</span>`} <span class="small muted">· ${i.sectorId} · peneraju</span> ${agChip(E.leadOf(i), true)}</div>
                ${E.coOf(i).length || E.agendasOf(i).some(a => a !== code) ? `<div class="tr-l3 small muted">${E.coOf(i).length ? `Rakan: ${E.coOf(i).map(c => agChip(c)).join(' ')}` : ''} ${E.agendasOf(i).some(a => a !== code) ? `· Teras lain: ${E.agendasOf(i).filter(a => a !== code).map(a => agendaChip(a, a === i.agenda)).join(' ')}` : ''}</div>` : ''}</li>`; }).join('')}</ul>` : ''}</div>`;
          }).join('')}</div></section>`;
      }).join('');

      /* ---------- by Agency (grouped under ministry) ---------- */
      if (tab === 'agensi') {
        const types = q.atype || '';
        const mins = st().agencies.filter(a => a.type === 'Kementerian');
        const orphan = st().agencies.filter(a => a.type !== 'Kementerian' && !a.parent && a.type !== 'Negeri / UPEN');
        const card = a => { const s = E.agencyStats(a.id, { withChildren: false }); if (!s.ins.length && q.hide !== false) return '';
          return `<a class="agcard" href="#agensi--${encodeURIComponent(a.id)}"><div class="agc-h"><b>${U.esc(a.id)}</b><span class="small muted">${U.esc(a.name)}</span></div>
            <div class="agc-m"><span><b>${s.lead.length}</b> peneraju</span><span><b>${s.ins.length - s.lead.length}</b> rakan</span><span>${s.pemacu.map(p => `<i class="pdot" style="background:${E.pemacu(p).color}" title="${p}"></i>`).join('')}</span></div>
            <div class="agc-m small">${H.ragOf(s.score)} ${s.missing.length ? `<span class="c-red">${s.missing.length} laporan tertunggak</span>` : '<span class="c-green">pelaporan lengkap</span>'} ${s.issues.length ? `· ${s.issues.length} isu` : ''}</div></a>`; };
        const upen = st().agencies.filter(a => a.type === 'Negeri / UPEN');
        return head + `<div class="row mb"><label class="chk"><input type="checkbox" data-q="hide" ${q.hide === false ? '' : 'checked'}> Sembunyi agensi tanpa inisiatif</label></div>` +
          (!types || types === 'min' ? mins.map(m => { const kids = E.childrenOf(m.id), all = [m].concat(kids).map(card).filter(Boolean); const sm = E.agencyStats(m.id);
            return all.length ? `<section class="card"><div class="card-h"><h3><a href="#agensi--${m.id}">${U.esc(m.name)} (${m.id})</a></h3><div class="card-x small">${sm.ins.length} inisiatif · ${H.ragOf(sm.score)}</div></div><div class="card-b"><div class="ag-grid">${all.join('')}</div></div></section>` : ''; }).join('') : '') +
          (orphan.length ? H.card('Agensi lain', `<div class="ag-grid">${orphan.map(card).join('') || H.empty('–')}</div>`) : '') +
          H.card('Kerajaan negeri / UPEN (peneraju inisiatif negeri)', `<div class="ag-grid">${upen.map(card).join('') || H.empty('–')}</div>`);
      }

      /* ---------- Matrix: agency × agenda ---------- */
      if (tab === 'matriks') {
        const ags = E.agendaList(), agencies = st().agencies.filter(a => a.type !== 'Negeri / UPEN' && E.initsOfAgency(a.id, { withChildren: false }).length);
        const cnt = (a, code) => E.initsOfAgency(a.id, { withChildren: false }).filter(i => E.agendasOf(i).includes(code));
        const mx = Math.max(1, ...agencies.flatMap(a => ags.map(g => cnt(a, g.id).length)));
        return head + H.card('Matriks tanggungjawab – bilangan inisiatif setiap agensi mengikut agenda tindakan', `<div class="tbl-wrap"><table class="tbl mtx"><thead><tr><th>Agensi</th>${FW.pemacu.map(p => `<th colspan="5" class="c" style="color:${p.color}">${p.id}</th>`).join('')}<th>Jumlah</th></tr><tr><th></th>${ags.map(g => `<th class="c small">${g.id}</th>`).join('')}<th></th></tr></thead><tbody>
          ${agencies.map(a => { const tot = E.initsOfAgency(a.id, { withChildren: false }); return `<tr><td><a href="#agensi--${a.id}">${a.id}</a></td>${ags.map(g => { const c = cnt(a, g.id), L = c.filter(i => E.leadOf(i) === a.id).length;
            return `<td class="c" style="background:${c.length ? `color-mix(in srgb, ${g.color} ${15 + 60 * c.length / mx}%, white)` : 'transparent'}" title="${a.id} · ${g.id}: ${c.map(i => i.id).join(', ')}">${c.length ? `<a href="#initiatives--A${g.id.replace('.', '-')}">${c.length}${L ? '<sup>●</sup>' : ''}</a>` : ''}</td>`; }).join('')}<td class="c"><b>${tot.length}</b></td></tr>`; }).join('')}</tbody></table></div>
          <button class="btn xs" data-a="mtx-csv">⬇ Eksport matriks (Excel/CSV)</button><p class="small muted">● = agensi sebagai peneraju bagi sekurang-kurangnya satu inisiatif. Kotak kosong dalam agenda keutamaan menunjukkan jurang tanggungjawab; banyak agensi pada satu agenda menunjukkan keperluan penyelarasan (risiko inisiatif bertindih).</p>`);
      }

      /* ---------- Secretariat tracker ---------- */
      const od = overdueDays();
      const rows = FW.pemacu.map(p => {
        const pi = inits.filter(i => E.agenda(i.agenda)?.pemacu === p.id), ks = pi.flatMap(i => E.kpisOf(i.id)).filter(k => k.startPeriod <= rp());
        const stc = s => ks.filter(k => E.subStatus(k) === s).length;
        return { p, pi, ks, appr: stc('Approved'), pend: stc('Submitted') + stc('Verified'), miss: stc('Missing') + stc('Returned'),
          iss: st().issues.filter(x => x.status === 'Open' && pi.some(i => i.id === x.initiativeId)), esc: st().issues.filter(x => x.status === 'Open' && x.tier && x.tier !== 'Negeri' && pi.some(i => i.id === x.initiativeId)) };
      });
      const agRows = st().agencies.map(a => ({ a, s: E.agencyStats(a.id, { withChildren: false }) })).filter(x => x.s.lead.length).sort((x, y) => y.s.missing.length - x.s.missing.length);
      const reviews = st().reviews.filter(r => r.status !== 'Held').sort((a, b) => a.date.localeCompare(b.date));
      const pendDec = st().reviews.flatMap(r => r.decisions.filter(d => !d.done).map(d => ({ ...d, r })));
      return head + `<div class="tiles">
          ${H.tile('Tempoh laporan', rp(), `tarikh akhir ${U.dt(E.dueDate())}${od ? ` · <b class="c-red">lewat ${od} hari</b>` : ''}`)}
          ${H.tile('KPI diterima', `${U.sum(rows.map(r => r.appr + r.pend))}/${U.sum(rows.map(r => r.ks.length))}`, `${U.sum(rows.map(r => r.appr))} diluluskan · ${U.sum(rows.map(r => r.pend))} dalam semakan`)}
          ${H.tile('Agensi tertunggak', agRows.filter(x => x.s.missing.length).length, `daripada ${agRows.length} agensi peneraju`, agRows.some(x => x.s.missing.length) ? 'b-red' : 'b-green')}
          ${H.tile('Isu terbuka', U.sum(rows.map(r => r.iss.length)), `${U.sum(rows.map(r => r.esc.length))} dieskalasi`)}
          ${H.tile('Keputusan belum selesai', pendDec.length, `${reviews.length} mesyuarat dijadualkan`)}
        </div>
        ${H.card('Status pelaporan mengikut Teras', `<table class="tbl"><thead><tr><th>Teras</th><th>Urus setia</th><th>Inisiatif</th><th>Status KPI ${rp()}</th><th>Isu terbuka / dieskalasi</th><th></th></tr></thead><tbody>${rows.map(r => `<tr><td><span class="pm-id sm" style="--pc:${r.p.color}">${r.p.id}</span> <span class="small">${r.p.name}</span></td><td class="small">${U.esc(C.SECRETARIAT[r.p.id])}</td><td>${r.pi.length}</td>
          <td><div class="stack" title="Diluluskan ${r.appr} · Dalam semakan ${r.pend} · Tertunggak ${r.miss}">${[[r.appr, 'var(--green)'], [r.pend, 'var(--gold)'], [r.miss, 'var(--red)']].map(([v, c]) => v ? `<i style="flex:${v};background:${c}"></i>` : '').join('')}</div><span class="small">${r.appr} ✓ · ${r.pend} semakan · <b class="${r.miss ? 'c-red' : ''}">${r.miss} tertunggak</b></span></td>
          <td>${r.iss.length} / ${r.esc.length}</td><td><button class="btn xs" data-a="sec-remind" data-p="${r.p.id}" ${r.miss ? '' : 'disabled'}>Peringatan</button><button class="btn xs" data-a="sec-report" data-p="${r.p.id}">Laporan</button></td></tr>`).join('')}</tbody></table>`, `<button class="btn xs primary" data-a="sec-remind">Peringatan kepada semua agensi tertunggak</button><button class="btn xs" data-a="sec-report">Laporan urus setia</button>`)}
        <div class="us-stack">
          ${H.card('Pematuhan pelaporan mengikut agensi peneraju', `<table class="tbl"><thead><tr><th>Agensi</th><th>Pegawai penghubung</th><th>Inisiatif (peneraju)</th><th>Beban kerja</th><th>Pematuhan</th><th>Purata masa hantar ${H.tip('Purata hari laporan dihantar berbanding tarikh akhir, 4 suku terakhir. Negatif = lebih awal; positif = lewat.')}</th><th>KPI tertunggak</th><th>Lewat</th><th></th></tr></thead><tbody>${agRows.map(x => `<tr><td>${agChip(x.a.id, true)} <span class="small muted">${U.esc(x.a.name)}</span></td><td class="small">${x.a.focal ? U.esc(x.a.focal) : '<span class="c-amber">[belum dinamakan]</span>'}</td><td>${x.s.lead.map(i => `<a href="#initiative--${i.id}">${i.id}</a>`).join(', ')}</td><td>${x.s.lead.flatMap(i => E.kpisOf(i.id)).length} KPI</td><td>${U.pct(x.s.compliance)}</td><td>${(() => { const d = E.agencyHistory(x.a.id).avgDays; return d == null ? '–' : `<span class="${d > 0 ? 'c-red' : 'c-green'}">${d > 0 ? '+' : ''}${U.fmt(d, 0)} hari</span>`; })()}</td><td class="${x.s.missing.length ? 'c-red' : ''}">${x.s.missing.length}</td><td>${x.s.missing.length && od ? `<b class="c-red">${od} hari</b>` : '–'}</td><td>${x.s.missing.length ? `<button class="btn xs" data-a="sec-remind" data-ag="${x.a.id}">Peringatan</button>` : ''}</td></tr>`).join('')}</tbody></table>`)}
          ${H.card('Agenda urus setia', `<h4>Mesyuarat akan datang</h4><ul class="alist">${reviews.map(r => `<li>${U.dt(r.date)} · ${E.hidden('performance') ? `Semakan prestasi ${r.sectorId}` : `<a href="#performance--reviews">Semakan prestasi ${r.sectorId}</a>`}</li>`).join('') || (E.hidden('performance') ? '<li class="muted small">Tiada mesyuarat dijadualkan</li>' : '<li class="muted small">Tiada – <a href="#performance--reviews">jadualkan</a></li>')}</ul>
            <h4>Keputusan belum selesai</h4><ul class="alist">${pendDec.slice(0, 8).map(d => `<li class="small">${U.esc(d.text)} <span class="muted">· ${U.esc(d.owner)} · ${U.dt(d.due)}</span></li>`).join('') || '<li class="muted small">Tiada</li>'}</ul>
            <h4>Isu dieskalasi</h4><ul class="alist">${rows.flatMap(r => r.esc).map(x => `<li class="small">${H.sev(x.tier === 'Nasional' ? 'critical' : 'high')} <a href="#initiative--${x.initiativeId}">${x.initiativeId}</a> ${U.esc(x.text)} <span class="muted">→ ${x.tier}</span></li>`).join('') || '<li class="muted small">Tiada</li>'}</ul>`)}
        </div>`;
    }
  };

  /* ---------- Agency detail ---------- */
  V.agensi = {
    title: 'Agensi',
    render(id) {
      id = decodeURIComponent(id || ''); const a = E.agencyById(id); if (!a) return H.empty('Agensi tidak dijumpai');
      const s = E.agencyStats(a.id), kids = E.childrenOf(a.id), par = a.parent && E.agencyById(a.parent);
      const byP = FW.pemacu.map(p => ({ p, ins: s.ins.filter(i => E.pemacuOf(i).includes(p.id)) }));
      return `<div class="page-h"><div><div class="crumb"><a href="#teras--agensi">Teras & Agensi</a>${par ? ` › <a href="#agensi--${par.id}">${par.id}</a>` : ''} › ${U.esc(a.id)}</div><h1>${U.esc(a.name)} <span class="muted">(${U.esc(a.id)})</span></h1>
        <p class="muted">${a.type}${par ? ' · di bawah ' + U.esc(par.name) : ''}${a.role ? ' · ' + U.esc(a.role) : ''} · Pegawai penghubung: <b>${U.esc(a.focal || '[belum dinamakan]')}</b> ${a.email ? '· ' + U.esc(a.email) : ''}</p>
        ${kids.length ? `<div class="chips">Agensi di bawah: ${kids.map(k => agChip(k.id)).join(' ')}</div>` : ''}</div>
        <div class="row">${E.can('edit') ? `<button class="btn" data-a="agency-edit" data-id="${U.esc(a.id)}">Kemas kini</button>` : ''}${s.missing.length ? `<button class="btn primary" data-a="sec-remind" data-ag="${U.esc(a.id)}">Hantar peringatan</button>` : ''}</div></div>
      <div class="tiles">${H.tile('Inisiatif', s.ins.length, `${s.lead.length} sebagai peneraju · ${s.ins.length - s.lead.length} rakan pelaksana`)}${H.tile('Prestasi', U.pct(s.score), E.ragLabel[E.rag(s.score)], 'b-' + E.rag(s.score))}${H.tile('Pematuhan pelaporan', U.pct(s.compliance), rp())}${H.tile('KPI tertunggak', s.missing.length, '', s.missing.length ? 'b-red' : '')}${H.tile('Isu terbuka', s.issues.length)}</div>
      <div class="pemacu-grid">${byP.map(({ p, ins }) => `<section class="pm" style="--pc:${p.color}"><div class="pm-h"><span class="pm-id">${p.id}</span><div><b>${p.name}</b><div class="small muted">${ins.length} inisiatif</div></div></div>${ins.map(i => `<a class="ag" href="#initiative--${i.id}"><span class="ag-c">${i.agenda}</span><span class="ag-n">${i.id} · ${U.esc(i.name)}<br><span class="small muted">${E.leadOf(i) === a.id || kids.some(k => k.id === E.leadOf(i)) ? 'Peneraju' : 'Rakan pelaksana'} · ${i.sectorId}</span></span><span class="ag-k">${H.dot(E.rag(E.initScore(i)))}</span></a>`).join('') || '<p class="small muted">Tiada inisiatif di bawah teras ini</p>'}</section>`).join('')}</div>
      ${(() => { const h = E.agencyHistory(a.id), bud = U.sum(s.lead.map(i => +i.budget || 0)), sp = U.sum(s.lead.map(i => +i.spent || 0));
        return H.card('Sejarah pelaporan (4 suku terakhir)', `<div class="hist">${h.rows.map(r => `<div><b>${r.per}</b><div class="stack" style="width:100%" title="Tepat masa ${r.on} · lewat ${r.late} · tiada ${r.miss}"><i style="flex:${r.on};background:var(--green)"></i><i style="flex:${r.late};background:var(--gold)"></i><i style="flex:${r.miss};background:var(--red)"></i></div><span class="small">✓ ${r.on} tepat masa · ! ${r.late} lewat · ✕ ${r.miss} tiada</span></div>`).join('')}</div>
          <p class="small">Purata masa hantar: <b>${h.avgDays == null ? '–' : (h.avgDays > 0 ? '+' : '') + U.fmt(h.avgDays, 0) + ' hari'}</b> berbanding tarikh akhir · Bajet diurus (peneraju): <b>${U.rm(bud)}</b>, digunakan ${U.pct(bud ? sp / bud * 100 : null)}</p>`, `<button class="btn xs primary" data-a="ag-card" data-id="${U.esc(a.id)}">⎙ Kad skor agensi (untuk KSU)</button>`); })()}
      ${H.card('KPI tertunggak untuk ' + rp(), s.missing.length ? `<table class="tbl"><tbody>${s.missing.map(k => `<tr><td>${k.id}</td><td>${U.esc(k.name)}</td><td><a href="#initiative--${k.initiativeId}">${k.initiativeId}</a></td><td>${H.status(E.subStatus(k))}</td></tr>`).join('')}</tbody></table>` : H.empty('Tiada – pelaporan lengkap'))}`;
    }
  };

  /* ---------- actions ---------- */
  A['mtx-csv'] = () => {
    const ags = E.agendaList(), rows = [['Agensi', 'Nama'].concat(ags.map(g => g.id)).concat(['Jumlah'])];
    st().agencies.filter(a => a.type !== 'Negeri / UPEN').forEach(a => { const ins = E.initsOfAgency(a.id, { withChildren: false }); if (!ins.length) return; rows.push([a.id, a.name].concat(ags.map(g => ins.filter(i => E.agendasOf(i).includes(g.id)).length)).concat([ins.length])); });
    U.download('Matriks_Agensi_Agenda.csv', U.toCSV(rows), 'text/csv');
  };
  A['ag-card'] = d => {
    const a = E.agencyById(d.id), s = E.agencyStats(a.id), h = E.agencyHistory(a.id);
    H.openReport('Kad Skor Agensi', `<div class="report"><div class="rep-head"><div class="rep-org">${C.org}</div><h1>Kad Skor Agensi – ${U.esc(a.name)} (${U.esc(a.id)})</h1><div class="muted">Tempoh ${rp()} · ${U.dt(new Date())}</div></div>
      <div class="tiles">${H.tile('Inisiatif', s.ins.length, s.lead.length + ' sebagai peneraju')}${H.tile('Kemajuan vs sasaran', U.pct(s.score))}${H.tile('Pematuhan pelaporan', U.pct(s.compliance))}${H.tile('KPI tertunggak', s.missing.length)}</div>
      <h2>Inisiatif</h2><table class="tbl"><thead><tr><th>ID</th><th>Inisiatif</th><th>Agenda</th><th>Peranan</th><th>Kemajuan</th></tr></thead><tbody>${s.ins.map(i => `<tr><td>${i.id}</td><td>${U.esc(i.name)}</td><td>${E.agendasOf(i).join(', ')}</td><td>${E.leadOf(i) === a.id ? 'Peneraju' : 'Rakan'}</td><td>${U.pct(E.initScore(i))}</td></tr>`).join('')}</tbody></table>
      <h2>Sejarah pelaporan</h2><table class="tbl"><thead><tr><th>Suku</th><th>Tepat masa</th><th>Lewat</th><th>Tiada</th></tr></thead><tbody>${h.rows.map(r => `<tr><td>${r.per}</td><td>${r.on}</td><td>${r.late}</td><td>${r.miss}</td></tr>`).join('')}</tbody></table>
      <div class="rep-foot muted small">Dijana oleh Halatuju 2035 · Pegawai penghubung: ${U.esc(a.focal || '[belum dinamakan]')}</div></div>`);
  };
  A['agency-edit'] = d => {
    const a = d.id ? E.agencyById(d.id) : null;
    H.form(a ? 'Kemas kini agensi' : 'Agensi baharu', [
      { heading: '1 · Pihak berkepentingan', hint: `${C.AGENCY_TYPES.length} jenis` },
      { name: 'id', label: 'Kod / singkatan', required: true, readonly: !!a }, { name: 'name', label: 'Nama penuh', required: true, full: true },
      { name: 'type', label: 'Jenis', type: 'select', options: C.AGENCY_TYPES }, { name: 'parent', label: 'Di bawah kementerian', type: 'select', options: [['', '—']].concat(st().agencies.filter(x => x.type === 'Kementerian').map(x => [x.id, x.id + ' · ' + x.name])) },
      { heading: '2 · Pegawai penghubung', hint: 'untuk peringatan laporan' },
      { name: 'focal', label: 'Pegawai penghubung' }, { name: 'email', label: 'E-mel pegawai penghubung' }, { name: 'role', label: 'Peranan', full: true }], a || { type: 'Agensi' }, v => {
        if (a) Object.assign(a, v); else { if (E.agencyById(v.id)) return { field: 'id', error: 'Kod agensi ini sudah wujud' }; st().agencies.push(v); }
        S.log(a ? 'Agensi dikemas kini' : 'Agensi dicipta', v.id); S.save(); P.app.render();
      });
  };
  A['sec-remind'] = d => {
    let ags = st().agencies.map(a => ({ a, s: E.agencyStats(a.id, { withChildren: false }) })).filter(x => x.s.missing.length);
    if (d.ag) ags = ags.filter(x => x.a.id === d.ag);
    if (d.p) ags = ags.map(x => ({ ...x, s: { ...x.s, missing: x.s.missing.filter(k => E.agenda(S.init(k.initiativeId)?.agenda)?.pemacu === d.p) } })).filter(x => x.s.missing.length);
    ags.forEach(({ a, s }) => st().notifications.unshift({ id: U.uid('n'), key: U.uid('sec'), type: 'Peringatan urus setia', severity: overdueDays() ? 'high' : 'info', to: `${a.id} – ${a.focal || 'pegawai penghubung'}`, toEmail: a.email,
      subject: `Peringatan: ${s.missing.length} KPI ${rp()} belum dihantar (${a.id})`, body: `Inisiatif: ${[...new Set(s.missing.map(k => k.initiativeId))].join(', ')}. KPI: ${s.missing.map(k => k.id).join(', ')}. Tarikh akhir ${U.dt(E.dueDate())}.`, ref: '#agensi--' + a.id, createdAt: new Date().toISOString(), read: false, channels: ['In-app', 'Email'] }));
    S.log('Peringatan urus setia', ags.map(x => x.a.id).join(', ')); S.save(); H.toast(`${ags.length} peringatan dihantar kepada agensi`); P.app.render();
  };
  A['sec-report'] = d => {
    const ps = d.p ? FW.pemacu.filter(p => p.id === d.p) : FW.pemacu, inits = st().initiatives;
    H.openReport('Laporan Urus Setia', `<div class="report"><div class="rep-head"><div class="rep-org">${C.org}</div><h1>Laporan Urus Setia – Kerangka Produktiviti Nasional</h1><div class="muted">Tempoh ${rp()} · ${U.dt(new Date())}</div></div>
      ${ps.map(p => { const pi = inits.filter(i => E.pemacuOf(i).includes(p.id)); return `<h2>${p.id} · ${p.name}</h2><p class="small">Urus setia: ${U.esc(C.SECRETARIAT[p.id])}</p>
        <table class="tbl"><thead><tr><th>Agenda</th><th>Inisiatif</th><th>Peneraju</th><th>Rakan pelaksana</th><th>Prestasi</th><th>Laporan</th></tr></thead><tbody>${pi.map(i => { const r = repStatus(i); return `<tr><td>${E.agendasOf(i).join(', ')}</td><td>${i.id} ${U.esc(i.name)}</td><td>${U.esc(E.agName(E.leadOf(i)))}</td><td class="small">${E.coOf(i).join(', ')}</td><td>${U.pct(E.initScore(i))}</td><td>${r.m ? r.m + ' tertunggak' : 'Lengkap'}</td></tr>`; }).join('')}</tbody></table>`; }).join('')}
      <div class="rep-foot muted small">Dijana oleh Halatuju 2035</div></div>`);
  };
})(window.PULSE);
