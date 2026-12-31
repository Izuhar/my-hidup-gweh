/* my hidup gweh: Modul Habit */
(function () {
  'use strict';
  const MH = window.MH;
  const views = (MH.views = MH.views || {});
  const ui = { weekStart: MH.startOfWeek(MH.today()), showArchived: false, showPaused: false, expanded: null };

  function esc(v) { return MH.esc(v); }
  function opts(list, selected) {
    return list.map(function (o) {
      const value = typeof o === 'string' ? o : o.value;
      const label = typeof o === 'string' ? o : o.label;
      return '<option value="' + esc(value) + '"' + (String(value) === String(selected) ? ' selected' : '') + '>' + esc(label) + '</option>';
    }).join('');
  }

  function weekLogs(habitId, start) {
    const end = MH.addDays(start, 6);
    return MH.state.habitLogs.filter(function (l) { return l.habitId === habitId && l.date >= start && l.date <= end; });
  }

  function monthConsistency(habit) {
    const today = MH.today();
    const mk = MH.monthKey(today);
    const first = mk + '-01';
    const created = String(habit.createdAt || first).slice(0, 10);
    const from = created > first ? created : first;
    const dim = MH.daysInMonth(mk);
    let expected = 0;
    for (let d = 1; d <= dim; d++) {
      const ds = mk + '-' + String(d).padStart(2, '0');
      if (ds < from || ds > today) continue;
      if (habit.activeDays.indexOf(MH.weekday(ds)) !== -1) expected++;
    }
    const done = MH.state.habitLogs.filter(function (l) { return l.habitId === habit.id && MH.monthKey(l.date) === mk; }).length;
    return { done: done, expected: expected, pct: expected ? MH.pct(done, expected) : 0 };
  }

  function consistencyGrid(habit) {
    const today = MH.today();
    const weeks = 8;
    const start = MH.addDays(MH.startOfWeek(today), -7 * (weeks - 1));
    const dayHeads = [];
    for (let i = 0; i < 7; i++) dayHeads.push('<span class="heat-daylabel">' + esc(MH.DAY_SHORT[(MH.weekStartDay() + i) % 7]) + '</span>');
    let cols = '';
    for (let w = 0; w < weeks; w++) {
      let col = '<div class="heat-col">';
      for (let d = 0; d < 7; d++) {
        const ds = MH.addDays(start, w * 7 + d);
        const isFuture = ds > today;
        const done = MH.isHabitDone(habit.id, ds);
        const active = habit.activeDays.indexOf(MH.weekday(ds)) !== -1;
        col += '<span class="heat-cell' + (done ? ' is-done' : active && !isFuture ? ' is-active' : '') + (isFuture ? ' is-future' : '') + '" title="' + esc(ds) + (done ? ' tercatat' : '') + '"></span>';
      }
      col += '</div>';
      cols += col;
    }
    return '<div class="heat-wrap"><div class="heat-days">' + dayHeads.join('') + '</div><div class="heat-grid" aria-label="Kalender konsistensi 8 minggu terakhir ' + esc(habit.name) + '">' + cols + '</div></div>';
  }

  function habitCard(h) {
    const dates = MH.weekDates(ui.weekStart);
    const today = MH.today();
    const logs = weekLogs(h.id, ui.weekStart);
    const done = logs.length;
    const target = h.targetCount;
    const reached = done >= target;
    const cons = monthConsistency(h);
    const streak = MH.habitStreak(h);
    const skipMonth = MH.monthKey(ui.weekStart);
    const skipInfo = MH.habitSkipInfo(h.id, skipMonth);
    const isSkipped = MH.isHabitWeekSkipped(h.id, ui.weekStart);
    const statusLabel = reached
      ? 'Target minggu ini tercapai'
      : isSkipped
        ? 'Pakai jatah bolos minggu ini'
        : done + ' dari ' + target + ' tercatat';
    const streakText = streak.weeks > 0
      ? 'Streak santai: ' + streak.weeks + ' minggu'
      : 'Streak santai: 0 minggu';
    const skipText = 'Jatah bolos ' + MH.MONTH_SHORT[Number(skipMonth.slice(5, 7)) - 1] + ': ' + skipInfo.remaining + '/' + skipInfo.limit;
    const canToggleSkip = isSkipped || (!reached && skipInfo.remaining > 0);
    const skipBtn = canToggleSkip
      ? '<button type="button" class="btn ' + (isSkipped ? 'btn-ghost' : 'btn-secondary') + ' btn-sm" data-habit-action="toggle-skip" data-id="' + esc(h.id) + '" data-week="' + esc(ui.weekStart) + '" aria-pressed="' + isSkipped + '">' +
        (isSkipped ? 'Batalkan bolos' : 'Pakai jatah bolos') + '</button>'
      : '';
    const days = dates.map(function (ds) {
      const isDone = MH.isHabitDone(h.id, ds);
      const isToday = ds === today;
      const isFuture = ds > today;
      const active = h.activeDays.indexOf(MH.weekday(ds)) !== -1;
      return (
        '<button type="button" class="day-btn' + (isDone ? ' is-done' : '') + (isToday ? ' is-today' : '') + (isFuture ? ' is-future' : '') + (!active ? ' is-off' : '') + '"' +
        ' data-habit-action="toggle" data-id="' + esc(h.id) + '" data-date="' + esc(ds) + '" aria-pressed="' + isDone + '"' +
        ' aria-label="' + esc(MH.dayName(ds) + ' ' + MH.formatDate(ds, 'short') + ', ' + h.name + (isDone ? ', tercatat. Klik untuk membatalkan' : ', belum tercatat. Klik untuk menandai')) + '">' +
        '<span class="day-name">' + esc(MH.DAY_SHORT[MH.weekday(ds)]) + '</span>' +
        '<span class="day-num">' + MH.parseDate(ds).getDate() + '</span>' +
        '</button>'
      );
    }).join('');
    const expanded = ui.expanded === h.id;
    return (
      '<article class="habit-card habit-tone-' + esc(h.color) + '" data-habit-id="' + esc(h.id) + '">' +
        '<div class="habit-top">' +
          '<div class="habit-id"><span class="habit-icon" aria-hidden="true">' + MH.icon(h.icon, 20) + '</span>' +
            '<div><h3 class="habit-name">' + esc(h.name) + '</h3>' +
            '<p class="habit-meta">' + esc(h.category) + ' - ' + h.targetCount + 'x per minggu' + (h.reminderTime ? ' - pengingat ' + esc(h.reminderTime) : '') + '</p></div></div>' +
          '<div class="row-actions">' +
            '<button type="button" class="icon-btn" data-habit-action="edit" data-id="' + esc(h.id) + '" aria-label="Ubah habit ' + esc(h.name) + '">' + MH.icon('edit', 17) + '</button>' +
            '<button type="button" class="icon-btn" data-habit-action="pause" data-id="' + esc(h.id) + '" aria-label="Jeda habit ' + esc(h.name) + '" title="Jeda sementara">' + MH.icon('clock', 17) + '</button>' +
            '<button type="button" class="icon-btn" data-habit-action="archive" data-id="' + esc(h.id) + '" aria-label="Arsipkan habit ' + esc(h.name) + '">' + MH.icon('archive', 17) + '</button>' +
          '</div>' +
        '</div>' +
        (h.note ? '<p class="habit-note">' + esc(h.note) + '</p>' : '') +
        '<div class="habit-progress-line"><span class="habit-count">' + done + '/' + target + '</span><span class="habit-status' + (reached || isSkipped ? ' is-reached' : '') + '">' + esc(statusLabel) + '</span></div>' +
        '<div class="habit-streak-row">' +
          '<span class="meta-chip chip-brand">' + esc(streakText) + '</span>' +
          '<span class="meta-chip">' + esc(skipText) + '</span>' +
          skipBtn +
        '</div>' +
        '<div class="day-row" role="group" aria-label="Catatan harian ' + esc(h.name) + ' minggu ini">' + days + '</div>' +
        '<div class="habit-foot">' +
          '<span class="muted">Konsistensi ' + esc(MH.MONTH_SHORT[Number(MH.monthKey(today).slice(5, 7)) - 1]) + ': ' + cons.pct + '% (' + cons.done + ' dari ' + cons.expected + ' hari aktif)</span>' +
          '<div class="row-actions">' +
            '<button type="button" class="link-btn" data-habit-action="note" data-id="' + esc(h.id) + '" data-date="' + today + '">Catatan hari ini</button>' +
            '<button type="button" class="link-btn" data-habit-action="expand" data-id="' + esc(h.id) + '" aria-expanded="' + expanded + '">' + (expanded ? 'Tutup kalender' : 'Kalender konsistensi') + '</button>' +
          '</div>' +
        '</div>' +
        (expanded ? consistencyGrid(h) : '') +
      '</article>'
    );
  }

  function render() {
    const container = document.getElementById('habits-body');
    const actions = document.getElementById('habits-actions');
    if (!container || !actions) return;
    actions.innerHTML = '<button type="button" class="btn btn-primary" data-habit-action="new">' + MH.icon('plus', 16) + ' Habit baru</button>';
    const active = MH.activeHabits();
    const paused = MH.pausedHabits();
    const archived = MH.state.habits.filter(function (h) { return h.status === 'archived'; });
    const start = ui.weekStart;
    const end = MH.addDays(start, 6);
    const isThisWeek = start === MH.startOfWeek(MH.today());
    let totalTarget = 0;
    let totalDone = 0;
    active.forEach(function (h) {
      totalTarget += h.targetCount;
      totalDone += Math.min(weekLogs(h.id, start).length, h.targetCount);
    });
    const pct = MH.pct(totalDone, totalTarget);
    const weekLabel = MH.formatDate(start, 'short') + ' sampai ' + MH.formatDate(end, 'short');
    let html =
      '<div class="card week-card">' +
        '<div class="month-bar">' +
          '<button type="button" class="icon-btn" data-habit-action="prev-week" aria-label="Minggu sebelumnya">' + MH.icon('left', 18) + '</button>' +
          '<div class="month-label-wrap"><h2 class="month-label">' + (isThisWeek ? 'Minggu ini' : 'Minggu ' + esc(weekLabel)) + '</h2><p class="muted">' + esc(weekLabel) + '</p></div>' +
          '<button type="button" class="icon-btn" data-habit-action="next-week" aria-label="Minggu berikutnya">' + MH.icon('right', 18) + '</button>' +
        '</div>' +
        (active.length ?
          '<div class="week-summary"><div class="week-summary-head"><span>Progres mingguan semua habit</span><strong>' + totalDone + ' dari ' + totalTarget + ' target (' + pct + '%)</strong></div>' +
          '<div class="bar"><span style="width:' + pct + '%"></span></div>' +
          '<p class="muted small">Streak santai dihitung per minggu sesuai target, plus 1 jatah bolos per bulan biar nggak stres kalau lagi sibuk.</p>' +
          (!isThisWeek ? '<button type="button" class="btn btn-secondary btn-sm" data-habit-action="this-week">Kembali ke minggu ini</button>' : '') +
          '</div>' : '') +
      '</div>';
    if (!active.length) {
      html += '<div class="empty-state"><span class="empty-icon" aria-hidden="true">' + MH.icon('repeat', 28) + '</span><h3>Belum ada habit aktif</h3><p>Mulai dari satu kebiasaan kecil yang santai dan realistis buat ritme kamu.</p><button type="button" class="btn btn-primary" data-habit-action="new">' + MH.icon('plus', 16) + ' Habit pertama</button></div>';
    } else {
      html += '<div class="habit-list">' + active.map(habitCard).join('') + '</div>';
    }
    if (paused.length) {
      html +=
        '<div class="card"><div class="card-head"><h2 class="card-title">' + MH.icon('clock', 16) + ' Habit dijeda (' + paused.length + ')</h2>' +
        '<button type="button" class="link-btn" data-habit-action="toggle-paused">' + (ui.showPaused ? 'Sembunyikan' : 'Lihat') + '</button></div>' +
        (ui.showPaused ? '<ul class="archive-list">' + paused.map(function (h) {
          return '<li class="archive-row"><span>' + esc(h.name) + ' <span class="muted">- ' + esc(h.category) + '</span></span>' +
            '<div class="row-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-habit-action="resume" data-id="' + esc(h.id) + '">' + MH.icon('restore', 14) + ' Lanjutkan</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-habit-action="archive" data-id="' + esc(h.id) + '">Arsipkan</button>' +
            '</div></li>';
        }).join('') + '</ul>' : '') +
        '</div>';
    }
    if (archived.length) {
      html +=
        '<div class="card"><div class="card-head"><h2 class="card-title">Habit diarsipkan (' + archived.length + ')</h2>' +
        '<button type="button" class="link-btn" data-habit-action="toggle-archived">' + (ui.showArchived ? 'Sembunyikan' : 'Lihat') + '</button></div>' +
        (ui.showArchived ? '<ul class="archive-list">' + archived.map(function (h) {
          return '<li class="archive-row"><span>' + esc(h.name) + ' <span class="muted">- ' + esc(h.category) + '</span></span>' +
            '<div class="row-actions"><button type="button" class="btn btn-secondary btn-sm" data-habit-action="restore" data-id="' + esc(h.id) + '">' + MH.icon('restore', 14) + ' Aktifkan lagi</button>' +
            '<button type="button" class="icon-btn icon-danger" data-habit-action="delete" data-id="' + esc(h.id) + '" aria-label="Hapus habit ' + esc(h.name) + '">' + MH.icon('trash', 16) + '</button></div></li>';
        }).join('') + '</ul>' : '') +
        '</div>';
    }
    container.innerHTML = html;
  }

  function openHabitModal(existing) {
    const h = existing || { id: '', name: '', icon: 'leaf', color: 'mint', category: 'Pribadi', targetCount: 3, activeDays: [1, 2, 3, 4, 5, 6, 0], reminderTime: '', note: '' };
    const isEdit = Boolean(existing);
    const iconChoices = MH.HABIT_ICONS.map(function (ic) {
      return '<label class="icon-choice"><input type="radio" name="icon" value="' + ic + '"' + (h.icon === ic ? ' checked' : '') + '><span class="icon-choice-box">' + MH.icon(ic, 20) + '<span class="sr-only">' + ic + '</span></span></label>';
    }).join('');
    const colorChoices = MH.HABIT_COLORS.map(function (c) {
      return '<label class="color-choice"><input type="radio" name="color" value="' + c.value + '"' + (h.color === c.value ? ' checked' : '') + '><span class="color-swatch sw-' + c.value + '"></span><span>' + esc(c.label) + '</span></label>';
    }).join('');
    const dayChoices = MH.DAY_NAMES.map(function (name, idx) {
      return '<label class="day-check"><input type="checkbox" name="activeDays" value="' + idx + '"' + (h.activeDays.indexOf(idx) !== -1 ? ' checked' : '') + '><span>' + esc(MH.DAY_SHORT[idx]) + '</span></label>';
    }).join('');
    const cats = ['Pribadi', 'Kesehatan', 'Belajar', 'Kerja', 'Keuangan', 'Rumah', 'Sosial'];
    const html =
      '<form id="habit-form" class="form" novalidate>' +
        '<div class="field"><label class="label" for="hb-name">Nama habit</label><input class="input" id="hb-name" type="text" maxlength="60" required autofocus value="' + esc(h.name) + '" placeholder="Contoh: Minum air 8 gelas"><p class="field-error" id="hb-name-err" hidden>Nama habit wajib diisi.</p></div>' +
        '<div class="form-grid">' +
          '<div class="field"><label class="label" for="hb-target">Target per minggu</label><input class="input" id="hb-target" type="number" min="1" max="14" step="1" required value="' + esc(h.targetCount) + '"><p class="muted small">Boleh 1 sampai 14 kali. Fleksibel, tidak harus tiap hari.</p></div>' +
          '<div class="field"><label class="label" for="hb-cat">Kategori</label><select class="input" id="hb-cat">' + opts(cats, h.category) + '</select></div>' +
        '</div>' +
        '<fieldset class="field"><legend class="label">Hari aktif</legend><div class="day-checks">' + dayChoices + '</div></fieldset>' +
        '<fieldset class="field"><legend class="label">Ikon</legend><div class="icon-choices">' + iconChoices + '</div></fieldset>' +
        '<fieldset class="field"><legend class="label">Warna kartu</legend><div class="color-choices">' + colorChoices + '</div></fieldset>' +
        '<div class="field"><label class="label" for="hb-reminder">Pengingat di aplikasi (opsional)</label><input class="input" id="hb-reminder" type="time" value="' + esc(h.reminderTime) + '"></div>' +
        '<div class="field"><label class="label" for="hb-note">Catatan atau alasan (opsional)</label><textarea class="input" id="hb-note" rows="2" maxlength="200" placeholder="Kenapa habit ini penting buatmu?">' + esc(h.note) + '</textarea></div>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">' + (isEdit ? 'Simpan perubahan' : 'Simpan habit') + '</button></div>' +
      '</form>';
    MH.openModal({
      title: isEdit ? 'Ubah habit' : 'Habit baru',
      html: html,
      onMount: function (body) {
        body.querySelector('#habit-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const name = body.querySelector('#hb-name').value.trim();
          const err = body.querySelector('#hb-name-err');
          if (!name) { err.hidden = false; body.querySelector('#hb-name').focus(); return; }
          err.hidden = true;
          const target = MH.clamp(Math.round(Number(body.querySelector('#hb-target').value) || 1), 1, 14);
          const days = Array.prototype.slice.call(body.querySelectorAll('input[name="activeDays"]:checked')).map(function (c) { return Number(c.value); });
          const data = {
            name: name,
            icon: (body.querySelector('input[name="icon"]:checked') || {}).value || 'leaf',
            color: (body.querySelector('input[name="color"]:checked') || {}).value || 'mint',
            category: body.querySelector('#hb-cat').value,
            targetCount: target,
            activeDays: days.length ? days : [1, 2, 3, 4, 5, 6, 0],
            reminderTime: body.querySelector('#hb-reminder').value,
            note: body.querySelector('#hb-note').value.trim()
          };
          if (isEdit) {
            const t = MH.state.habits.find(function (x) { return x.id === existing.id; });
            if (t) Object.assign(t, data);
            MH.toast('Habit diperbarui.', 'success');
          } else {
            MH.state.habits.unshift(Object.assign({ id: MH.uid('habit'), status: 'active', createdAt: new Date().toISOString() }, data));
            MH.toast('Habit ditambahkan.', 'success');
          }
          MH.save();
          MH.closeModal();
        });
      }
    });
  }

  function openNoteModal(habitId, date) {
    const h = MH.state.habits.find(function (x) { return x.id === habitId; });
    if (!h) return;
    const log = MH.state.habitLogs.find(function (l) { return l.habitId === habitId && l.date === date; });
    const html =
      '<form id="habit-note-form" class="form" novalidate>' +
        '<p class="modal-text">Catatan untuk <strong>' + esc(h.name) + '</strong> pada ' + esc(MH.formatDate(date)) + '.</p>' +
        '<div class="field"><label class="label" for="hn-note">Catatan singkat</label><textarea class="input" id="hn-note" rows="3" maxlength="200" placeholder="Contoh: 6 gelas hari ini, besok lanjut">' + esc(log ? log.note : '') + '</textarea></div>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan catatan</button></div>' +
      '</form>';
    MH.openModal({
      title: 'Catatan habit',
      html: html,
      onMount: function (body) {
        body.querySelector('#habit-note-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const note = body.querySelector('#hn-note').value.trim();
          const existing = MH.state.habitLogs.find(function (l) { return l.habitId === habitId && l.date === date; });
          if (existing) existing.note = note;
          else if (note) MH.state.habitLogs.push({ id: MH.uid('log'), habitId: habitId, date: date, note: note });
          MH.save();
          MH.closeModal();
          MH.toast(note ? 'Catatan habit disimpan.' : 'Catatan habit dikosongkan.', 'success');
        });
      }
    });
  }

  function bind() {
    const container = document.getElementById('habits-body');
    const actions = document.getElementById('habits-actions');
    if (!container || !actions) return;
    actions.addEventListener('click', function (e) {
      if (e.target.closest('[data-habit-action="new"]')) openHabitModal(null);
    });
    container.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-habit-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-habit-action');
      const id = btn.getAttribute('data-id');
      if (action === 'new') openHabitModal(null);
      else if (action === 'toggle-skip') {
        const ws = btn.getAttribute('data-week') || ui.weekStart;
        const res = MH.toggleHabitSkip(id, ws);
        if (!res.ok) {
          MH.toast('Jatah bolos bulan ini udah kepakai (1/bulan).', 'warning');
          return;
        }
        MH.save();
        MH.toast(res.skipped ? 'Aman, jatah bolos minggu ini dipakai. Streak tetap jalan.' : 'Jatah bolos dibatalkan dan dikembalikan.', 'success');
      }
      else if (action === 'toggle') {
        const date = btn.getAttribute('data-date');
        const nowDone = MH.toggleHabitLog(id, date);
        MH.save();
        const h = MH.state.habits.find(function (x) { return x.id === id; });
        if (nowDone && h) MH.toast(MH.dayName(date) + ': ' + h.name + ' kece, kecatat!', 'success');
        else if (h) MH.toast('Catatan ' + h.name + ' dibatalkan.', 'success');
      }
      else if (action === 'edit') { const h = MH.state.habits.find(function (x) { return x.id === id; }); if (h) openHabitModal(h); }
      else if (action === 'pause') {
        const h = MH.state.habits.find(function (x) { return x.id === id; });
        if (!h) return;
        h.status = 'paused';
        MH.save();
        MH.toast(h.name + ' dijeda sementara. Catatan lama tetap aman.', 'success');
        render();
      }
      else if (action === 'resume') {
        const h = MH.state.habits.find(function (x) { return x.id === id; });
        if (!h) return;
        h.status = 'active';
        MH.save();
        MH.toast(h.name + ' aktif kembali!', 'success');
        render();
      }
      else if (action === 'archive') {
        const h = MH.state.habits.find(function (x) { return x.id === id; });
        if (!h) return;
        MH.confirm({ title: 'Arsipkan habit?', message: 'Habit "' + h.name + '" akan dipindahkan ke daftar arsip. Catatan lamanya tetap tersimpan.', confirmLabel: 'Arsipkan', onConfirm: function () { h.status = 'archived'; MH.save(); MH.toast('Habit diarsipkan.', 'success'); } });
      }
      else if (action === 'restore') { const h = MH.state.habits.find(function (x) { return x.id === id; }); if (h) { h.status = 'active'; MH.save(); MH.toast('Habit aktif kembali.', 'success'); } }
      else if (action === 'delete') {
        const h = MH.state.habits.find(function (x) { return x.id === id; });
        if (!h) return;
        MH.confirm({ title: 'Hapus habit permanen?', message: 'Habit "' + h.name + '" beserta semua catatannya akan dihapus.', confirmLabel: 'Hapus permanen', danger: true, onConfirm: function () { MH.state.habits = MH.state.habits.filter(function (x) { return x.id !== id; }); MH.state.habitLogs = MH.state.habitLogs.filter(function (l) { return l.habitId !== id; }); MH.save(); MH.toast('Habit dihapus.', 'success'); } });
      }
      else if (action === 'note') openNoteModal(id, btn.getAttribute('data-date'));
      else if (action === 'expand') { ui.expanded = ui.expanded === id ? null : id; render(); }
      else if (action === 'prev-week') { ui.weekStart = MH.addDays(ui.weekStart, -7); render(); }
      else if (action === 'next-week') { ui.weekStart = MH.addDays(ui.weekStart, 7); render(); }
      else if (action === 'this-week') { ui.weekStart = MH.startOfWeek(MH.today()); render(); }
      else if (action === 'toggle-archived') { ui.showArchived = !ui.showArchived; render(); }
      else if (action === 'toggle-paused') { ui.showPaused = !ui.showPaused; render(); }
    });
  }

  views.habits = { init: bind, render: render, newHabit: function () { openHabitModal(null); } };
})();
