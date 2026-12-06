/* Halatuju 2035 · UI helpers: modal, forms, toast, badges, tabs */
(function (P) {
  const U = P.U, E = P.E;
  const H = {};
  H.tip = t => `<i class="ii" tabindex="0" role="button" aria-label="Penerangan: ${U.esc(t)}" data-tip="${U.esc(t)}">ⓘ</i>`;
  H.ICON = { green: '✓', amber: '!', red: '✕', grey: '–' };
  H.dot = r => `<span class="dot ${r}" role="img" aria-label="${E.ragLabel[r]}" title="${E.ragLabel[r]}">${H.ICON[r]}</span>`;
  H.rag = r => `<span class="pill ${r}"><b aria-hidden="true">${H.ICON[r]}</b> ${E.ragLabel[r]}</span>`;
  H.freshness = () => { const st = P.S.state, fresh = st.kpis.flatMap(k => k.actuals.map(a => a.approvedAt)).filter(Boolean).sort().pop(); return `<span class="fresh" title="Tarikh data terkini mengikut sumber">Data: ${P.DOSM ? `DOSM ${P.DOSM.national_annual.at(-1).y} (semakan automatik ${U.dt(P.DOSM.meta.fetchedAt)})` : 'DOSM 2025 (diterbit 16 Okt 2026)'} · KPI agensi diluluskan ${fresh ? U.dt(fresh) : '–'}</span>`; };
  H.src = (t) => `<span class="srcnote">Sumber: ${t}</span>`;
  H.trend = (now, prev, unit = '', goodUp = true) => { if (now == null || prev == null) return ''; const d = now - prev; if (Math.abs(d) < 0.05) return '<span class="tr flat" title="Tiada perubahan berbanding suku lepas">▬ 0</span>'; const good = goodUp ? d > 0 : d < 0; return `<span class="tr ${good ? 'up' : 'down'}" title="Berbanding suku lepas">${d > 0 ? '▲' : '▼'} ${U.fmt(Math.abs(d), 1)}${unit}</span>`; };
  H.ragOf = v => H.rag(E.rag(v));
  H.risk = r => `<div class="riskbar" title="Risk ${r}/100"><div style="width:${r}%;background:${U.heat(r)}"></div><span>${r}</span></div>`;
  // Paparan Bahasa Melayu bagi kunci status/tahap/peranan (kunci dalaman kekal)
  H.BM = { Submitted: 'Dihantar', Verified: 'Disemak', Approved: 'Diterima', Returned: 'Dikembalikan', Missing: 'Tertunggak', Superseded: 'Digantikan', Active: 'Aktif', Proposed: 'Dicadang', Closed: 'Ditutup', Evaluated: 'Dinilai', Open: 'Terbuka', Scheduled: 'Dijadualkan', Held: 'Telah diadakan',
    critical: 'kritikal', high: 'tinggi', medium: 'sederhana', low: 'rendah', info: 'maklumat', High: 'Tinggi', Medium: 'Sederhana', Low: 'Rendah', Critical: 'Kritikal',
    'SPPE Admin': 'Pentadbir', Viewer: 'Pemerhati', KP: 'KP / KSU', Secretariat: 'Sekretariat MPC', State: 'Pegawai Negeri', 'Initiative Owner': 'Pegawai Negeri', Director: 'Pengarah Bahagian', 'Sector Owner': 'Pemerhati (bekas Pemilik Sektor)', Minister: 'KP / KSU', DG: 'KP / KSU', KSU: 'KP / KSU', Published: 'Diterbitkan',
    Input: 'INPUT', Output: 'OUTPUT', Outcome: 'HASIL', Impact: 'IMPAK', 'In-app': 'Dalam aplikasi', Email: 'E-mel' };
  H.statusBM = s => H.BM[s] || s;
  H.status = s => `<span class="pill st-${String(s).toLowerCase().replace(/\s+/g, '-')}">${U.esc(H.statusBM(s))}</span>`;
  H.sev = s => `<span class="pill sev-${String(s).toLowerCase()}">${U.esc(H.statusBM(s))}</span>`;
  H.conf = c => c == null ? '–' : `<span class="pill ${c >= 80 ? 'green' : c >= 55 ? 'amber' : 'red'}">${c}%</span>`;
  H.tile = (label, value, sub = '', cls = '') => `<div class="tile ${cls}"><div class="t-l">${label}</div><div class="t-v">${value}</div><div class="t-s">${sub}</div></div>`;
  H.card = (title, body, extra = '', cls = '') => `<section class="card ${cls}"><div class="card-h"><h3>${title}</h3><div class="card-x">${extra}</div></div><div class="card-b">${body}</div></section>`;
  H.tabs = (base, tabs, cur) => `<nav class="tabs">${tabs.map(([k, l]) => `<a href="#${base}--${k}" class="${k === cur ? 'on' : ''}">${l}</a>`).join('')}</nav>`;
  H.opts = (list, sel) => list.map(o => { const [v, l] = Array.isArray(o) ? o : [o, H.BM[o] || o]; return `<option value="${U.esc(v)}" ${String(v) === String(sel) ? 'selected' : ''}>${U.esc(l)}</option>`; }).join('');
  H.sectorOpts = (sel, all = true) => (all ? '<option value="">Semua sektor</option>' : '') + H.opts(P.E.visibleSectors().map(s => [s.id, `${s.id} · ${s.name}`]), sel);
  /* ---- bahagian boleh dilipat (kad yang boleh dibuka/tutup) ----
     Keadaan buka/tutup diingat bagi setiap pengguna (localStorage). */
  H.foldState = () => { try { return JSON.parse(localStorage.getItem('prisma-fold') || '{}'); } catch (e) { return {}; } };
  H.foldSave = (key, open) => { const s = H.foldState(); s[key] = open; try { localStorage.setItem('prisma-fold', JSON.stringify(s)); } catch (e) { } };
  H.isOpen = (key, def = false) => { const s = H.foldState(); return key in s ? !!s[key] : def; };
  // sama seperti H.card(title, body, extra, cls) tetapi boleh dilipat; `peek` = ringkasan yang dipaparkan semasa tertutup
  H.fold = (key, title, body, extra = '', cls = '', open = false, peek = '') => `<details class="card fold ${cls}" data-fold="${key}" ${H.isOpen(key, open) ? 'open' : ''}><summary class="card-h fold-h"><h3>${title}</h3>${peek ? `<span class="fold-p">${peek}</span>` : ''}<span class="card-x">${extra}</span><span class="fold-t" aria-hidden="true"></span></summary><div class="card-b">${body}</div></details>`;
  H.foldBar = () => `<div class="fold-bar"><button class="btn xs ghost" data-a="fold-all" data-open="1">⊞ Buka semua</button><button class="btn xs ghost" data-a="fold-all" data-open="">⊟ Tutup semua</button></div>`;
  document.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.fold) H.foldSave(d.dataset.fold, d.open); }, true);
  P.A = P.A || {};
  P.A['fold-all'] = d => document.querySelectorAll('#view details[data-fold]').forEach(x => { x.open = !!d.open; H.foldSave(x.dataset.fold, x.open); });
  // kad dalaman: tidak dipaparkan kepada Pemerhati
  H.cardI = (...a) => P.E.internal() ? H.card(...a) : '';
  H.empty = msg => `<div class="empty">${msg}</div>`;

  /* ---- modal ---- */
  H.modal = (title, body, buttons = [], wide = false) => {
    const root = document.getElementById('modal-root');
    root.innerHTML = `<div class="mback"><div class="modal ${wide ? 'wide' : ''}"><div class="m-h"><h3>${title}</h3><button class="x" data-close>×</button></div><div class="m-b">${body}</div><div class="m-f">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-mbtn="${i}">${b.label}</button>`).join('')}${buttons.some(b => /^(Batal|Langkau)$/.test(b.label)) ? '' : '<button class="btn ghost" data-close>Tutup</button>'}</div></div></div>`;   // tiada "Tutup" berganda jika sudah ada "Batal"
    root.querySelectorAll('[data-close]').forEach(b => b.onclick = H.close);
    root.querySelector('.mback').onclick = e => { if (e.target.classList.contains('mback')) H.close(); };
    buttons.forEach((b, i) => root.querySelector(`[data-mbtn="${i}"]`).onclick = () => b.on(root));
    return root;
  };
  H.close = () => { document.getElementById('modal-root').innerHTML = ''; };

  /* ---- generic form ---- */
  // fields: [{name,label,type,options,required,help}]
  H.form = (title, fields, values = {}, onSave, opt = {}) => {
    // pengguna berskop (Pemilik Sektor / Program) hanya nampak pilihan dalam skop mereka
    const E = P.E, inScope = (name, val) => !val || (name === 'sectorId' ? E.canTouchSector(val) : name === 'initiativeId' ? E.canTouchInit(val) : name === 'kpiId' ? E.canTouchInit((P.S.kpi(val) || {}).initiativeId) : true);
    fields = fields.map(fd => fd.type === 'select' && ['sectorId', 'initiativeId', 'kpiId'].includes(fd.name) && Array.isArray(fd.options)
      ? { ...fd, options: fd.options.filter(o => inScope(fd.name, Array.isArray(o) ? o[0] : o)) } : fd);
    const f = fields.map(fd => {
      // tajuk kumpulan: { heading: 'Asas', hint: '…' }
      if (fd.heading) { const m = String(fd.heading).match(/^(\d+)\s*·\s*(.*)$/);   // "1 · Program" → lencana nombor + tajuk
        return `<h4 class="full fg-h${m ? ' fg-num' : ''}">${m ? `<span class="fg-n" aria-hidden="true">${m[1]}</span><span class="fg-t"><span class="sr-only">Bahagian ${m[1]}: </span>${m[2]}</span>` : fd.heading}${fd.hint ? `<small>${fd.hint}</small>` : ''}</h4>`; }
      const v = values[fd.name] ?? fd.value ?? '';
      const req = fd.required ? ' required aria-required="true"' : '';
      let input;
      if (fd.type === 'select') input = `<select name="${fd.name}"${req}>${H.opts(fd.options, v)}</select>`;
      else if (fd.type === 'textarea') input = `<textarea name="${fd.name}" rows="${fd.rows || 3}"${req}>${U.esc(v)}</textarea>`;
      else input = `<input name="${fd.name}" type="${fd.type || 'text'}" value="${U.esc(v)}" ${fd.step ? `step="${fd.step}"` : ''} ${fd.min != null ? `min="${fd.min}"` : ''} ${fd.readonly ? 'readonly' : ''}${req}>`;
      return `<label class="${fd.full ? 'full' : ''}" data-f="${fd.name}"><span>${fd.label}${fd.required ? ' <b class="req" aria-hidden="true">*</b>' : ''}</span>${input}${fd.help ? `<small>${fd.help}</small>` : ''}<em class="f-err" role="alert" hidden></em></label>`;
    }).join('');
    // tanda medan yang salah: bingkai merah + mesej di bawah medan + fokus ke medan pertama
    const showErrs = (root, errs) => {
      errs.forEach(([name, msg], i) => {
        const l = root.querySelector(`[data-f="${name}"]`); if (!l) { H.toast(msg, 'err'); return; }
        l.classList.add('invalid'); const em = l.querySelector('.f-err'); em.textContent = msg; em.hidden = false;
        const inp = l.querySelector('input,select,textarea'); inp.setAttribute('aria-invalid', 'true');
        if (!i) { inp.focus(); l.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      });
      H.toast(errs.length > 1 ? `Sila betulkan ${errs.length} medan bertanda merah` : errs[0][1], 'err');
    };
    const root = H.modal(title, `<form class="grid-form" onsubmit="return false" novalidate>${f}</form>`, [{ label: 'Batal', cls: 'ghost', on: H.close }, {
      label: opt.saveLabel || 'Simpan', cls: 'primary', on: root => {
        root.querySelectorAll('.invalid').forEach(l => { l.classList.remove('invalid'); const em = l.querySelector('.f-err'); em.hidden = true; l.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid'); });
        const fd = new FormData(root.querySelector('form')), out = {}, errs = [];
        for (const fl of fields) {
          if (fl.heading) continue;
          let v = fd.get(fl.name); if (fl.type === 'number') v = v === '' ? '' : +v;
          const lbl = String(fl.label).replace(/\s*\(.*\)$/, '');
          if (fl.required && (v === '' || v == null)) errs.push([fl.name, `${lbl} wajib diisi`]);
          else if (fl.type === 'number' && v !== '' && isNaN(v)) errs.push([fl.name, `${lbl} mesti nombor`]);
          else if (fl.type === 'number' && v !== '' && fl.min != null && v < fl.min) errs.push([fl.name, fl.minMsg || `${lbl} tidak boleh kurang daripada ${fl.min}`]);
          else if (/email/i.test(fl.name) && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) errs.push([fl.name, 'Format e-mel tidak sah']);
          out[fl.name] = v;
        }
        if (errs.length) return showErrs(root, errs);
        const n0 = H._toastN, r = onSave(out);
        if (r && r.error) return showErrs(root, [[r.field, r.error]]);   // onSave boleh pulangkan { field, error }
        if (r === false) return;
        H.close();
        if (H._toastN === n0) H.toast(opt.okMsg || 'Disimpan ✓', 'ok');   // mesej kejayaan jika onSave tidak memaparkan mesej sendiri
      }
    }]);
    // ralat hilang sebaik pengguna mula membetulkan medan
    root.querySelector('form').addEventListener('input', e => { const l = e.target.closest('.invalid'); if (l) { l.classList.remove('invalid'); l.querySelector('.f-err').hidden = true; e.target.removeAttribute('aria-invalid'); } });
  };

  H._toastN = 0;
  // act: { label, on } – butang dalam mesej (cth. "Batal" untuk membatalkan tindakan)
  H.toast = (msg, cls = '', act = null, ms = 4200) => {
    H._toastN++;
    const t = document.createElement('div'); t.className = 'toast ' + cls; t.setAttribute('role', cls === 'err' ? 'alert' : 'status'); t.innerHTML = msg;
    if (act) { const b = document.createElement('button'); b.className = 'toast-act'; b.textContent = act.label; b.onclick = () => { t.remove(); act.on(); }; t.appendChild(b); }
    document.getElementById('toast-root').appendChild(t); setTimeout(() => t.remove(), act ? Math.max(ms, 10000) : ms);
    return t;
  };
  H.busy = (on, msg = 'Sedang diproses…') => {
    let b = document.getElementById('busy');
    if (on) { if (!b) { b = document.createElement('div'); b.id = 'busy'; document.body.appendChild(b); } b.innerHTML = `<div><span class="spin"></span>${msg}</div>`; }
    else if (b) b.remove();
  };
  H.openReport = (title, html) => {
    const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${U.esc(title)}</title><link rel="stylesheet" href="${location.href.split('#')[0].replace(/[^/]*$/, '')}css/styles.css"></head><body class="report-body">${U.inFrame ? '' : '<div class="report-actions"><button onclick="window.print()" class="btn primary">Cetak / Simpan sebagai PDF</button></div>'}${html}<script>addEventListener('beforeprint',function(){document.querySelectorAll('details').forEach(function(d){d.open=true})})</script></body></html>`;   // skrip di HUJUNG: skrip sebelum kandungan menghentikan document.write sementara CSS dimuat, dan laporan jadi kosong
    const w = U.inFrame ? null : window.open('', '_blank');
    if (!w) { H.modal(U.esc(title), `<iframe class="rep-frame" srcdoc="${U.esc(doc)}"></iframe>`, [{ label: 'Salin teks laporan', on: async r => { try { await navigator.clipboard.writeText(r.querySelector('iframe').contentDocument.body.innerText); H.toast('Disalin'); } catch (e) { H.toast('Salin disekat', 'err'); } } }], true); return; }
    // Buka sebagai dokumen sebenar (Blob URL), bukan document.write ke tetingkap kosong:
    // cara lama kadangkala tidak memuat CSS atau kandungan.
    const url = URL.createObjectURL(new Blob([doc], { type: 'text/html;charset=utf-8' }));
    w.location.replace(url);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  H.confirm = (msg, onYes) => H.modal('Sila sahkan', `<p>${msg}</p>`, [{ label: 'Ya, teruskan', cls: 'danger', on: () => { H.close(); onYes(); } }]);

  P.H = H;
})(window.PULSE);
