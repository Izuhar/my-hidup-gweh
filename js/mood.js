/* my hidup gweh: Modul Mood */
(function () {
  'use strict';
  const MH = window.MH;
  const views = (MH.views = MH.views || {});
  const ui = { month: MH.monthKey(MH.today()), view: 'calendar' };

  function esc(v) { return MH.esc(v); }
  function moodMeta(v) {
    return MH.MOODS.find(function (m) { return m.value === v; }) || MH.MOODS[2];
  }
  function entryFor(date) {
    return MH.state.moodEntries.find(function (m) { return m.date === date; });
  }
  function pill(mood) {
    const m = moodMeta(mood);
    return '<span class="mood-pill mood-' + esc(m.value) + '"><span aria-hidden="true">' + esc(m.emoji) + '</span>' + esc(m.label) + '</span>';
  }

  function checkinHtml() {
    const today = MH.today();
    const existing = entryFor(today);
    const moods = MH.MOODS.map(function (m) {
      const selected = existing && existing.mood === m.value;
      return (
        '<button type="button" class="mood-tap-btn mood-' + m.value + (selected ? ' is-selected' : '') + '"' +
        ' data-mood-action="quick-pick" data-mood="' + m.value + '" aria-pressed="' + Boolean(selected) + '"' +
        ' aria-label="Pilih mood ' + esc(m.label) + '">' +
        '<span class="mood-emoji" aria-hidden="true">' + esc(m.emoji) + '</span>' +
        '<span class="mood-tap-label">' + esc(m.label) + '</span>' +
        '</button>'
      );
    }).join('');
    const emo = MH.EMOTION_TAGS.map(function (t) {
      const checked = existing && existing.emotionTags.indexOf(t) !== -1;
      return '<label class="tag-check"><input type="checkbox" name="emotionTags" value="' + esc(t) + '"' + (checked ? ' checked' : '') + '><span>' + esc(t) + '</span></label>';
    }).join('');
    const ctx = MH.CONTEXT_TAGS.map(function (t) {
      const checked = existing && existing.contextTags.indexOf(t) !== -1;
      return '<label class="tag-check"><input type="checkbox" name="contextTags" value="' + esc(t) + '"' + (checked ? ' checked' : '') + '><span>' + esc(t) + '</span></label>';
    }).join('');
    return (
      '<div class="card mood-card-wrap">' +
        '<div class="card-head"><h2 class="card-title">Check-in hari ini</h2><span class="muted">' + esc(MH.formatDate(today)) + '</span></div>' +
        (existing ? '<p class="muted small">Mood hari ini sudah tersimpan: ' + esc(moodMeta(existing.mood).emoji + ' ' + moodMeta(existing.mood).label) + '. Tap emoji lain buat ganti.</p>' : '<p class="muted small">Sekali tap emoji, langsung tersimpan. Bebas diubah kapan aja.</p>') +
        '<div class="mood-tap-grid" role="group" aria-label="Catat mood sekali tap">' + moods + '</div>' +
        '<form id="mood-inline-form" class="form mood-detail-form" novalidate>' +
          '<details class="mood-details"' + (existing && (existing.emotionTags.length || existing.contextTags.length || existing.journalText) ? ' open' : '') + '>' +
            '<summary class="mood-details-summary">Tambah detail atau jurnal singkat (opsional)</summary>' +
            '<div class="mood-details-body">' +
              '<fieldset class="field"><legend class="label">Emosi yang terasa (boleh lebih dari satu)</legend><div class="tag-checks">' + emo + '</div></fieldset>' +
              '<fieldset class="field"><legend class="label">Konteks (opsional)</legend><div class="tag-checks">' + ctx + '</div></fieldset>' +
              '<div class="field"><label class="label" for="mood-journal">Jurnal singkat (opsional)</label><textarea class="input" id="mood-journal" rows="3" maxlength="1000" placeholder="Ceritain singkat apa yang lagi kamu rasain hari ini">' + esc(existing ? existing.journalText : '') + '</textarea></div>' +
              '<p class="field-error" id="mood-err" hidden>Tap satu emoji mood di atas dulu.</p>' +
              '<div class="modal-actions"><button type="submit" class="btn btn-primary">' + (existing ? 'Simpan detail' : 'Simpan mood dan detail') + '</button></div>' +
            '</div>' +
          '</details>' +
        '</form>' +
      '</div>'
    );
  }

  function summaryHtml() {
    const today = MH.today();
    const mk = MH.monthKey(today);
    const monthEntries = MH.state.moodEntries.filter(function (m) { return MH.monthKey(m.date) === mk; });
    const ws = MH.startOfWeek(today);
    const weekEntries = MH.state.moodEntries.filter(function (m) { return m.date >= ws && m.date <= MH.addDays(ws, 6); });
    const counts = {};
    monthEntries.forEach(function (m) { counts[m.mood] = (counts[m.mood] || 0) + 1; });
    let top = null;
    Object.keys(counts).forEach(function (k) { if (!top || counts[k] > counts[top]) top = k; });
    const lowWeek = weekEntries.filter(function (m) { return m.mood === 'low' || m.mood === 'very-low'; }).length;
    let weekNote;
    if (!weekEntries.length) weekNote = 'Belum ada catatan mood minggu ini.';
    else if (lowWeek > 0) weekNote = 'Minggu ini kamu mencatat mood rendah atau sangat rendah pada ' + lowWeek + ' hari dari ' + weekEntries.length + ' catatan.';
    else weekNote = 'Minggu ini tidak ada catatan mood rendah dari ' + weekEntries.length + ' catatan.';
    return (
      '<div class="stat-grid stat-grid-3">' +
        '<div class="stat-card"><p class="stat-label">Check-in bulan ini</p><p class="stat-value">' + monthEntries.length + ' hari</p><p class="stat-note">' + esc(MH.monthLabel(mk)) + '</p></div>' +
        '<div class="stat-card"><p class="stat-label">Paling sering tercatat</p><p class="stat-value stat-value-sm">' + (top ? esc(moodMeta(top).emoji + ' ' + moodMeta(top).label) : 'Belum ada') + '</p><p class="stat-note">' + (top ? counts[top] + ' hari pada ' + MH.monthLabel(mk) : 'Catat mood pertamamu') + '</p></div>' +
        '<div class="stat-card"><p class="stat-label">Ringkasan minggu ini</p><p class="stat-note stat-note-lg">' + esc(weekNote) + '</p></div>' +
      '</div>'
    );
  }

  function calendarHtml() {
    const key = ui.month;
    const year = Number(key.slice(0, 4));
    const month = Number(key.slice(5, 7)) - 1;
    const first = new Date(year, month, 1);
    const total = new Date(year, month + 1, 0).getDate();
    const offset = (first.getDay() - MH.weekStartDay() + 7) % 7;
    const today = MH.today();
    const heads = [];
    for (let i = 0; i < 7; i++) heads.push('<div class="cal-head">' + esc(MH.DAY_SHORT[(MH.weekStartDay() + i) % 7]) + '</div>');
    let cells = '';
    for (let i = 0; i < offset; i++) cells += '<div class="cal-cell cal-blank" aria-hidden="true"></div>';
    for (let d = 1; d <= total; d++) {
      const ds = key + '-' + String(d).padStart(2, '0');
      const e = entryFor(ds);
      cells +=
        '<div class="cal-cell mood-cell' + (ds === today ? ' is-today' : '') + '">' +
          '<button type="button" class="mood-day-btn' + (e ? ' has-entry mood-bg-' + esc(e.mood) : '') + '" data-mood-action="' + (e ? 'detail' : 'add-day') + '" data-date="' + ds + '"' + (e ? ' data-id="' + esc(e.id) + '"' : '') + ' aria-label="' + esc(MH.formatDate(ds, 'short') + (e ? ', mood ' + moodMeta(e.mood).label : ', belum ada catatan. Klik untuk mencatat')) + '">' +
            '<span class="cal-daynum">' + d + '</span>' +
            (e ? '<span class="mood-cell-emoji" aria-hidden="true">' + esc(moodMeta(e.mood).emoji) + '</span><span class="mood-cell-label">' + esc(moodMeta(e.mood).short) + '</span>' : '<span class="mood-cell-add" aria-hidden="true">+</span>') +
          '</button>' +
        '</div>';
    }
    return (
      '<div class="card">' +
        '<div class="month-bar">' +
          '<button type="button" class="icon-btn" data-mood-action="prev-month" aria-label="Bulan sebelumnya">' + MH.icon('left', 18) + '</button>' +
          '<h2 class="month-label">' + esc(MH.monthLabel(key)) + '</h2>' +
          '<button type="button" class="icon-btn" data-mood-action="next-month" aria-label="Bulan berikutnya">' + MH.icon('right', 18) + '</button>' +
        '</div>' +
        '<div class="cal-grid mood-cal">' + heads.join('') + cells + '</div>' +
        '<div class="mood-legend">' + MH.MOODS.map(function (m) { return '<span class="mood-legend-item"><span class="mood-dot mood-' + m.value + '"></span>' + esc(m.label) + '</span>'; }).join('') + '</div>' +
      '</div>'
    );
  }

  function historyHtml() {
    const list = MH.state.moodEntries.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    if (!list.length) {
      return '<div class="card"><h2 class="card-title">Riwayat catatan</h2><p class="muted">Belum ada catatan mood nih. Tap emoji di atas buat mulai.</p></div>';
    }
    return (
      '<div class="card"><div class="card-head"><h2 class="card-title">Riwayat catatan (' + list.length + ')</h2>' +
        '<button type="button" class="link-btn link-danger" data-mood-action="clear-all">Hapus semua</button></div>' +
        '<ul class="mood-history">' + list.map(function (e) {
          const tags = e.emotionTags.concat(e.contextTags);
          return (
            '<li class="mood-entry">' +
              '<div class="mood-entry-head"><div><p class="mood-entry-date">' + esc(MH.formatDate(e.date)) + '</p>' + pill(e.mood) + '</div>' +
                '<div class="row-actions"><button type="button" class="icon-btn" data-mood-action="detail" data-id="' + esc(e.id) + '" aria-label="Lihat catatan mood ' + esc(MH.formatDate(e.date, 'short')) + '">' + MH.icon('note', 16) + '</button>' +
                '<button type="button" class="icon-btn icon-danger" data-mood-action="del" data-id="' + esc(e.id) + '" aria-label="Hapus catatan mood ' + esc(MH.formatDate(e.date, 'short')) + '">' + MH.icon('trash', 16) + '</button></div></div>' +
              (tags.length ? '<div class="task-meta">' + tags.map(function (t) { return '<span class="meta-chip">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
              (e.journalText ? '<p class="mood-journal-text">' + esc(e.journalText) + '</p>' : '') +
            '</li>'
          );
        }).join('') + '</ul>' +
      '</div>'
    );
  }

  function render() {
    const container = document.getElementById('mood-body');
    const actions = document.getElementById('mood-actions');
    if (!container || !actions) return;
    actions.innerHTML =
      '<button type="button" class="btn btn-primary" data-mood-action="wrapped">' + MH.icon('download', 16) + ' Wrapped bulanan</button>' +
      '<button type="button" class="btn btn-ghost" data-mood-action="export">' + MH.icon('download', 16) + ' Ekspor JSON</button>';
    container.innerHTML =
      summaryHtml() +
      '<div class="two-col two-col-wide">' +
        checkinHtml() +
        '<div class="card privacy-card"><h2 class="card-title">Soal privasi</h2>' +
          '<p class="muted">Catatan mood hanya tersimpan di penyimpanan browser perangkat ini dan tidak dikirim ke mana pun. Kamu bisa mengekspor atau menghapusnya kapan saja.</p>' +
          '<p class="muted">Halaman ini bukan alat diagnosis kesehatan mental. Kalau kamu butuh bantuan, ceritakan ke orang yang kamu percaya atau tenaga profesional.</p>' +
        '</div>' +
      '</div>' +
      '<div class="toolbar toolbar-between"><h2 class="section-heading">Catatan bulanan</h2>' +
        '<div class="seg" role="group" aria-label="Tampilan mood"><button type="button" class="seg-btn' + (ui.view === 'calendar' ? ' is-active' : '') + '" data-mood-action="view" data-view="calendar" aria-pressed="' + (ui.view === 'calendar') + '">' + MH.icon('calendarGrid', 15) + ' Kalender</button>' +
        '<button type="button" class="seg-btn' + (ui.view === 'list' ? ' is-active' : '') + '" data-mood-action="view" data-view="list" aria-pressed="' + (ui.view === 'list') + '">' + MH.icon('list', 15) + ' Riwayat</button></div></div>' +
      (ui.view === 'calendar' ? calendarHtml() : historyHtml());

    const form = container.querySelector('#mood-inline-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const existing = entryFor(MH.today());
        const err = container.querySelector('#mood-err');
        if (!existing) {
          if (err) err.hidden = false;
          return;
        }
        if (err) err.hidden = true;
        const data = {
          mood: existing.mood,
          emotionTags: Array.prototype.slice.call(form.querySelectorAll('input[name="emotionTags"]:checked')).map(function (c) { return c.value; }),
          contextTags: Array.prototype.slice.call(form.querySelectorAll('input[name="contextTags"]:checked')).map(function (c) { return c.value; }),
          journalText: form.querySelector('#mood-journal').value.trim()
        };
        saveMood(MH.today(), data, existing);
      });
    }
  }

  function saveMood(date, data, existing) {
    const meta = moodMeta(data.mood);
    if (existing) {
      Object.assign(existing, data);
      MH.toast('Mood diperbarui jadi ' + meta.emoji + ' ' + meta.label + '.', 'success');
    } else {
      MH.state.moodEntries.push(Object.assign({ id: MH.uid('mood'), date: date, createdAt: new Date().toISOString() }, data));
      MH.toast('Sip, mood ' + meta.emoji + ' ' + meta.label + ' langsung kesimpen.', 'success');
    }
    ui.month = MH.monthKey(date);
    MH.save();
  }

  function quickPickToday(moodVal) {
    const today = MH.today();
    const existing = entryFor(today);
    if (existing) {
      saveMood(today, { mood: moodVal }, existing);
    } else {
      saveMood(today, { mood: moodVal, emotionTags: [], contextTags: [], journalText: '' }, null);
    }
  }

  function openMoodDetail(id) {
    const e = MH.state.moodEntries.find(function (m) { return m.id === id; });
    if (!e) return;
    const tags = e.emotionTags.concat(e.contextTags);
    const html =
      '<div class="detail">' +
        '<div class="detail-meta">' + pill(e.mood) + '<span class="meta-chip">' + esc(MH.formatDate(e.date)) + '</span></div>' +
        (tags.length ? '<div class="task-meta">' + tags.map(function (t) { return '<span class="meta-chip">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="detail-block"><h3>Jurnal</h3><p class="detail-notes">' + (e.journalText ? esc(e.journalText).replace(/\n/g, '<br>') : '<span class="muted">Tidak ada jurnal untuk hari ini.</span>') + '</p></div>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Tutup</button>' +
        '<button type="button" class="btn btn-secondary" id="mood-edit">Ubah catatan</button>' +
        '<button type="button" class="btn btn-danger" id="mood-del">Hapus</button></div>' +
      '</div>';
    MH.openModal({
      title: 'Catatan mood',
      html: html,
      onMount: function (body) {
        body.querySelector('#mood-edit').addEventListener('click', function () { MH.closeModal(); openMoodModal(e.date, e); });
        body.querySelector('#mood-del').addEventListener('click', function () {
          MH.confirm({ title: 'Hapus catatan mood?', message: 'Catatan tanggal ' + MH.formatDate(e.date, 'short') + ' akan dihapus.', confirmLabel: 'Hapus catatan', danger: true, onConfirm: function () { MH.state.moodEntries = MH.state.moodEntries.filter(function (x) { return x.id !== e.id; }); MH.save(); MH.toast('Catatan mood dihapus.', 'success'); } });
        });
      }
    });
  }

  function openMoodModal(date, existing) {
    const e = existing || { mood: '', emotionTags: [], contextTags: [], journalText: '' };
    const moods = MH.MOODS.map(function (m) {
      return '<label class="mood-card mood-' + m.value + '"><input type="radio" name="mood" value="' + m.value + '"' + (e.mood === m.value ? ' checked' : '') + '><span class="mood-card-box"><span class="mood-emoji mood-emoji-sm" aria-hidden="true">' + esc(m.emoji) + '</span><span>' + esc(m.label) + '</span></span></label>';
    }).join('');
    const emo = MH.EMOTION_TAGS.map(function (t) {
      return '<label class="tag-check"><input type="checkbox" name="emotionTags" value="' + esc(t) + '"' + (e.emotionTags.indexOf(t) !== -1 ? ' checked' : '') + '><span>' + esc(t) + '</span></label>';
    }).join('');
    const ctx = MH.CONTEXT_TAGS.map(function (t) {
      return '<label class="tag-check"><input type="checkbox" name="contextTags" value="' + esc(t) + '"' + (e.contextTags.indexOf(t) !== -1 ? ' checked' : '') + '><span>' + esc(t) + '</span></label>';
    }).join('');
    const html =
      '<form id="mood-modal-form" class="form" novalidate>' +
        '<p class="modal-text">Catatan untuk ' + esc(MH.formatDate(date)) + '.</p>' +
        '<fieldset class="field"><legend class="label">Suasana hati</legend><div class="mood-cards">' + moods + '</div><p class="field-error" id="mood-modal-err" hidden>Pilih satu suasana hati dulu.</p></fieldset>' +
        '<fieldset class="field"><legend class="label">Emosi yang terasa</legend><div class="tag-checks">' + emo + '</div></fieldset>' +
        '<fieldset class="field"><legend class="label">Konteks</legend><div class="tag-checks">' + ctx + '</div></fieldset>' +
        '<div class="field"><label class="label" for="mm-journal">Jurnal singkat (opsional)</label><textarea class="input" id="mm-journal" rows="3" maxlength="1000">' + esc(e.journalText) + '</textarea></div>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan catatan</button></div>' +
      '</form>';
    MH.openModal({
      title: existing ? 'Ubah catatan mood' : 'Catat mood',
      html: html,
      wide: true,
      onMount: function (body) {
        body.querySelector('#mood-modal-form').addEventListener('submit', function (ev) {
          ev.preventDefault();
          const moodEl = body.querySelector('input[name="mood"]:checked');
          if (!moodEl) { body.querySelector('#mood-modal-err').hidden = false; return; }
          const data = {
            mood: moodEl.value,
            emotionTags: Array.prototype.slice.call(body.querySelectorAll('input[name="emotionTags"]:checked')).map(function (c) { return c.value; }),
            contextTags: Array.prototype.slice.call(body.querySelectorAll('input[name="contextTags"]:checked')).map(function (c) { return c.value; }),
            journalText: body.querySelector('#mm-journal').value.trim()
          };
          MH.closeModal();
          saveMood(date, data, existing);
        });
      }
    });
  }

  function exportMood() {
    if (!MH.state.moodEntries.length) { MH.toast('Belum ada catatan mood untuk diekspor.', 'warning'); return; }
    const payload = { exportedAt: new Date().toISOString(), app: 'my hidup gweh', entries: MH.state.moodEntries.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }) };
    MH.downloadFile('mood-journal-' + MH.today() + '.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
    MH.toast('Catatan mood diekspor sebagai JSON.', 'success');
  }

  function bind() {
    const container = document.getElementById('mood-body');
    const actions = document.getElementById('mood-actions');
    if (!container || !actions) return;
    function onClick(e) {
      const btn = e.target.closest('[data-mood-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-mood-action');
      const id = btn.getAttribute('data-id');
      if (action === 'quick-pick') quickPickToday(btn.getAttribute('data-mood'));
      else if (action === 'wrapped') { if (MH.openWrapped) MH.openWrapped(ui.month); }
      else if (action === 'export') exportMood();
      else if (action === 'view') { ui.view = btn.getAttribute('data-view'); render(); }
      else if (action === 'prev-month') { ui.month = MH.shiftMonth(ui.month, -1); render(); }
      else if (action === 'next-month') { ui.month = MH.shiftMonth(ui.month, 1); render(); }
      else if (action === 'detail') openMoodDetail(id);
      else if (action === 'add-day') openMoodModal(btn.getAttribute('data-date'), null);
      else if (action === 'del') {
        const ent = MH.state.moodEntries.find(function (x) { return x.id === id; });
        if (!ent) return;
        MH.confirm({ title: 'Hapus catatan mood?', message: 'Catatan tanggal ' + MH.formatDate(ent.date, 'short') + ' akan dihapus.', confirmLabel: 'Hapus catatan', danger: true, onConfirm: function () { MH.state.moodEntries = MH.state.moodEntries.filter(function (x) { return x.id !== id; }); MH.save(); MH.toast('Catatan mood dihapus.', 'success'); } });
      }
      else if (action === 'clear-all') {
        MH.confirm({ title: 'Hapus semua catatan mood?', message: 'Semua ' + MH.state.moodEntries.length + ' catatan mood akan dihapus permanen. Ekspor dulu kalau masih perlu.', confirmLabel: 'Hapus semua', danger: true, onConfirm: function () { MH.state.moodEntries = []; MH.save(); MH.toast('Semua catatan mood dihapus.', 'success'); } });
      }
    }
    actions.addEventListener('click', onClick);
    container.addEventListener('click', onClick);
  }

  views.mood = { init: bind, render: render };
})();
