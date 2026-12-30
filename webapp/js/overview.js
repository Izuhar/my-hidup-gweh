/* my hidup gweh: Ringkasan */
(function () {
  'use strict';
  const MH = window.MH;
  const views = (MH.views = MH.views || {});

  function esc(v) { return MH.esc(v); }

  function moodMeta(v) {
    return MH.MOODS.find(function (m) { return m.value === v; }) || MH.MOODS[2];
  }
  function todayEntry() {
    return MH.state.moodEntries.find(function (m) { return m.date === MH.today(); });
  }
  function weekProgress() {
    const ws = MH.startOfWeek(MH.today());
    const we = MH.addDays(ws, 6);
    let done = 0;
    let target = 0;
    MH.activeHabits().forEach(function (h) {
      target += h.targetCount;
      done += Math.min(MH.habitDoneCount(h.id, ws, we), h.targetCount);
    });
    return { done: done, target: target, pct: MH.pct(done, target) };
  }

  function greetingHtml() {
    const name = MH.state.profile.name ? ', ' + MH.state.profile.name : '';
    const today = MH.today();
    return (
      '<section class="card hello-card">' +
        '<p class="eyebrow">' + esc(MH.formatDate(today)) + '</p>' +
        '<h2 class="hello-title">Halo' + esc(name) + '! Hari ini mau beresin apa dulu?</h2>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn btn-primary" data-action="quick-add">' + MH.icon('plus', 16) + ' Tambah cepat</button>' +
          '<a class="btn btn-secondary" href="#tasks" data-nav="tasks">' + MH.icon('check', 16) + ' Lihat tugas</a>' +
        '</div>' +
      '</section>'
    );
  }

  function statsHtml() {
    const today = MH.today();
    const mk = MH.monthKey(today);
    const active = MH.activeTasks();
    const dueToday = active.filter(function (t) { return t.dueDate === today && t.status !== 'done'; });
    const overdue = active.filter(function (t) { return t.dueDate && t.dueDate < today && t.status !== 'done'; });
    const totals = MH.monthTotals(mk);
    const budget = MH.budgetFor(mk, 'Semua');
    const remaining = budget != null ? budget - totals.expense : null;
    const hp = weekProgress();
    const alertOn = MH.state.prefs.notifications.budgetAlert && budget != null;
    let budgetNote = budget == null ? 'Belum diatur' : MH.rupiah(remaining);
    let budgetCls = 'stat-card stat-budget';
    if (alertOn) {
      const used = MH.pct(totals.expense, budget);
      if (used >= 100) budgetCls += ' is-over';
      else if (used >= 80) budgetCls += ' is-warn';
    }
    return (
      '<div class="stat-grid stat-grid-3">' +
        '<div class="stat-card"><p class="stat-label">Tugas hari ini</p><p class="stat-value">' + dueToday.length + '</p>' +
          '<p class="stat-note">' + (overdue.length ? overdue.length + ' tugas terlambat perlu dibereskan' : dueToday.length ? 'Dijadwalkan untuk hari ini' : 'Tidak ada tenggat hari ini') + '</p></div>' +
        '<div class="' + budgetCls + '"><p class="stat-label">Anggaran tersisa</p><p class="stat-value stat-value-sm">' + esc(budgetNote) + '</p>' +
          '<p class="stat-note">' + (budget == null ? 'Atur anggaran di halaman Uang' : MH.formatDate(today, 'short') + ', dari ' + MH.rupiah(budget)) + '</p>' +
          (alertOn && MH.pct(totals.expense, budget) >= 80 ? '<p class="' + (MH.pct(totals.expense, budget) >= 100 ? 'danger-note' : 'warn-note') + '">' + (MH.pct(totals.expense, budget) >= 100 ? 'Pengeluaran sudah melewati anggaran bulan ini.' : 'Pengeluaran mulai mendekati anggaran bulan ini.') + '</p>' : '') +
        '</div>' +
        '<div class="stat-card"><p class="stat-label">Progres habit minggu ini</p><p class="stat-value">' + hp.pct + '%</p>' +
          '<p class="stat-note">' + (hp.target ? hp.done + ' dari ' + hp.target + ' target tercatat' : 'Belum ada habit aktif') + '</p></div>' +
      '</div>'
    );
  }

  function agendaHtml() {
    const today = MH.today();
    const items = MH.activeTasks().filter(function (t) {
      return t.status !== 'done' && t.dueDate && t.dueDate <= today;
    }).sort(function (a, b) {
      return String(a.dueDate).localeCompare(String(b.dueDate));
    });
    return (
      '<section class="card" aria-labelledby="ov-agenda-title">' +
        '<div class="card-head"><h2 class="card-title" id="ov-agenda-title">Agenda hari ini</h2>' +
          '<a class="link-btn" href="#tasks" data-nav="tasks">Lihat semua</a></div>' +
        (items.length ?
          '<ul class="task-list ov-list">' + items.map(function (t) {
            const late = t.dueDate < today;
            return (
              '<li class="task-row">' +
                '<label class="check-wrap"><input type="checkbox" class="task-check" data-ov-task="' + esc(t.id) + '" aria-label="Tandai ' + esc(t.title) + ' selesai"></label>' +
                '<div class="task-main"><button type="button" class="task-title-btn" data-ov-task-open="' + esc(t.id) + '">' + esc(t.title) + '</button>' +
                  '<div class="task-meta"><span class="meta-chip">' + esc(t.category) + '</span>' +
                  '<span class="meta-chip' + (late ? ' chip-danger' : ' chip-brand') + '">' + (late ? 'Terlambat, ' : '') + esc(MH.relativeDay(t.dueDate)) + '</span></div></div>' +
              '</li>'
            );
          }).join('') + '</ul>'
          : '<div class="empty-state empty-compact"><span class="empty-icon" aria-hidden="true">' + MH.icon('calendar', 24) + '</span>' +
            '<h3>Belum ada yang dijadwalkan</h3><p>Belum ada yang dijadwalkan. Tambah satu hal kecil untuk memulai.</p>' +
            '<a class="btn btn-secondary btn-sm" href="#tasks" data-nav="tasks">' + MH.icon('plus', 14) + ' Tambah tugas</a></div>') +
      '</section>'
    );
  }

  function moneyHtml() {
    const mk = MH.monthKey(MH.today());
    const totals = MH.monthTotals(mk);
    const budget = MH.budgetFor(mk, 'Semua');
    const remaining = budget != null ? budget - totals.expense : null;
    const today = MH.parseDate(MH.today());
    const daysLeft = MH.daysInMonth(mk) - today.getDate() + 1;
    let guide;
    if (budget == null) guide = 'Belum ada anggaran bulanan. Atur anggaran untuk melihat panduan belanja harian.';
    else if (remaining <= 0) guide = 'Anggaran bulan ini sudah terpakai penuh atau lebih.';
    else if (daysLeft <= 0) guide = 'Bulan ini sudah selesai. Sisa anggaran ' + MH.rupiah(remaining) + '.';
    else guide = 'Sisa ' + MH.rupiah(remaining) + ' dibagi ' + daysLeft + ' hari tersisa, boleh belanja sekitar ' + MH.rupiah(Math.floor(remaining / daysLeft)) + ' per hari.';
    return (
      '<section class="card" aria-labelledby="ov-money-title">' +
        '<div class="card-head"><h2 class="card-title" id="ov-money-title">Uang bulan ini</h2>' +
          '<a class="link-btn" href="#money" data-nav="money">Buka Uang</a></div>' +
        '<div class="ov-money-grid">' +
          '<div><p class="stat-label">Pemasukan</p><p class="ov-money-val">' + MH.rupiah(totals.income) + '</p></div>' +
          '<div><p class="stat-label">Pengeluaran</p><p class="ov-money-val">' + MH.rupiah(totals.expense) + '</p></div>' +
          '<div><p class="stat-label">Selisih</p><p class="ov-money-val">' + MH.rupiah(totals.balance) + '</p></div>' +
        '</div>' +
        '<p class="muted small">' + esc(guide) + '</p>' +
      '</section>'
    );
  }

  function habitsHtml() {
    const habits = MH.activeHabits();
    const today = MH.today();
    const ws = MH.startOfWeek(today);
    const we = MH.addDays(ws, 6);
    return (
      '<section class="card" aria-labelledby="ov-habits-title">' +
        '<div class="card-head"><h2 class="card-title" id="ov-habits-title">Habit hari ini</h2>' +
          '<a class="link-btn" href="#habits" data-nav="habits">Lihat semua</a></div>' +
        (habits.length ?
          '<ul class="ov-habit-list">' + habits.map(function (h) {
            const doneToday = MH.isHabitDone(h.id, today);
            const weekDone = MH.habitDoneCount(h.id, ws, we);
            return (
              '<li class="ov-habit-row">' +
                '<button type="button" class="ov-habit-btn' + (doneToday ? ' is-done' : '') + '" data-ov-habit="' + esc(h.id) + '" aria-pressed="' + doneToday + '" aria-label="' + esc(h.name + (doneToday ? ', tercatat hari ini. Klik untuk membatalkan' : ', belum tercatat hari ini. Klik untuk menandai')) + '">' +
                  MH.icon(doneToday ? 'check' : h.icon, 18) + '</button>' +
                '<div class="ov-habit-main"><p class="ov-habit-name">' + esc(h.name) + '</p>' +
                  '<p class="muted small">' + weekDone + '/' + h.targetCount + ' minggu ini' + (doneToday ? ', sudah hari ini' : '') + '</p></div>' +
              '</li>'
            );
          }).join('') + '</ul>'
          : '<p class="muted">Belum ada habit aktif. Tambahkan satu kebiasaan kecil di halaman Habit.</p>') +
      '</section>'
    );
  }

  function moodWidgetHtml() {
    const entry = todayEntry();
    if (entry) {
      const m = moodMeta(entry.mood);
      return (
        '<section class="card" aria-labelledby="ov-mood-title">' +
          '<div class="card-head"><h2 class="card-title" id="ov-mood-title">Mood hari ini</h2>' +
            '<a class="link-btn" href="#mood" data-nav="mood">Ubah catatan</a></div>' +
          '<p class="ov-mood-saved"><span class="mood-pill mood-' + esc(m.value) + '"><span class="mood-dot" aria-hidden="true"></span>' + esc(m.label) + '</span></p>' +
          (entry.journalText ? '<p class="muted small">' + esc(entry.journalText) + '</p>' : '<p class="muted small">Catatan mood hari ini sudah tersimpan.</p>') +
          (entry.emotionTags.length ? '<div class="task-meta">' + entry.emotionTags.map(function (t) { return '<span class="meta-chip">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        '</section>'
      );
    }
    const cards = MH.MOODS.map(function (m) {
      return '<label class="mood-card mood-' + m.value + '"><input type="radio" name="ov-mood" value="' + m.value + '"><span class="mood-card-box"><span class="mood-dot" aria-hidden="true"></span><span>' + esc(m.label) + '</span></span></label>';
    }).join('');
    return (
      '<section class="card" aria-labelledby="ov-mood-title">' +
        '<div class="card-head"><h2 class="card-title" id="ov-mood-title">Mood check-in</h2>' +
          '<a class="link-btn" href="#mood" data-nav="mood">Catatan lengkap</a></div>' +
        '<form id="ov-mood-form" class="form" novalidate>' +
          '<fieldset class="field"><legend class="label">Pilih mood hari ini</legend><div class="mood-cards mood-cards-compact">' + cards + '</div>' +
            '<p class="field-error" id="ov-mood-err" hidden>Pilih satu suasana hati dulu.</p></fieldset>' +
          '<div class="form-actions"><button type="submit" class="btn btn-primary btn-sm">Simpan mood</button></div>' +
        '</form>' +
      '</section>'
    );
  }

  function goalsHtml() {
    const goals = MH.state.goals.filter(function (g) { return g.status === 'active'; }).slice(0, 3);
    return (
      '<section class="card" aria-labelledby="ov-goals-title">' +
        '<div class="card-head"><h2 class="card-title" id="ov-goals-title">Target berjalan</h2>' +
          '<a class="link-btn" href="#goals" data-nav="goals">Lihat semua</a></div>' +
        (goals.length ?
          '<ul class="review-list">' + goals.map(function (g) {
            const p = MH.goalProgress(g);
            return '<li><div class="review-row-head"><span>' + esc(g.title) + '</span><span class="muted">' + p.percent + '%</span></div>' +
              '<div class="bar"><span style="width:' + p.percent + '%"></span></div><p class="muted small">' + esc(p.detail) + '</p></li>';
          }).join('') + '</ul>'
          : '<p class="muted">Belum ada target aktif. Tulis satu target di halaman Target.</p>') +
      '</section>'
    );
  }

  function render() {
    const container = document.getElementById('overview-body');
    const actions = document.getElementById('overview-actions');
    const sub = document.getElementById('overview-sub');
    if (!container || !actions) return;
    const w = MH.state.prefs.dashboardWidgets;
    if (sub) sub.textContent = MH.formatDate(MH.today()) + '. Semua catatanmu ada di perangkat ini.';
    actions.innerHTML = '<button type="button" class="btn btn-primary" data-action="quick-add">' + MH.icon('plus', 16) + ' Tambah</button>';

    let html = greetingHtml();
    if (w.stats) html += statsHtml();
    const blocks = [];
    if (w.agenda) blocks.push(agendaHtml());
    if (w.money) blocks.push(moneyHtml());
    if (w.habits) blocks.push(habitsHtml());
    if (w.mood) blocks.push(moodWidgetHtml());
    if (w.goals) blocks.push(goalsHtml());
    if (blocks.length) html += '<div class="ov-grid">' + blocks.join('') + '</div>';
    else html += '<div class="empty-state"><span class="empty-icon" aria-hidden="true">' + MH.icon('grid', 28) + '</span><h3>Semua widget disembunyikan</h3><p>Aktifkan lagi widget yang ingin kamu lihat di halaman Pengaturan.</p><a class="btn btn-secondary" href="#settings" data-nav="settings">Buka Pengaturan</a></div>';
    container.innerHTML = html;

    const moodForm = container.querySelector('#ov-mood-form');
    if (moodForm) {
      moodForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const picked = moodForm.querySelector('input[name="ov-mood"]:checked');
        const err = container.querySelector('#ov-mood-err');
        if (!picked) { err.hidden = false; return; }
        err.hidden = true;
        MH.state.moodEntries.push({
          id: MH.uid('mood'), date: MH.today(), mood: picked.value,
          emotionTags: [], contextTags: [], journalText: '', createdAt: new Date().toISOString()
        });
        MH.save();
        MH.toast('Mood hari ini tercatat.', 'success');
      });
    }
  }

  function toggleTask(id, checked) {
    const t = MH.state.tasks.find(function (x) { return x.id === id; });
    if (!t) return;
    const wasDone = t.status === 'done';
    t.status = checked ? 'done' : 'todo';
    t.completedAt = checked ? new Date().toISOString() : null;
    t.updatedAt = new Date().toISOString();
    if (checked && !wasDone && t.recurrence && t.recurrence !== 'none') {
      const exists = MH.state.tasks.some(function (x) { return x.recurrenceParent === t.id && !x.deletedAt; });
      if (!exists) {
        let nextDate = t.dueDate || MH.today();
        if (t.recurrence === 'daily') nextDate = MH.addDays(nextDate, 1);
        else if (t.recurrence === 'weekly') nextDate = MH.addDays(nextDate, 7);
        else if (t.recurrence === 'monthly') {
          const d = MH.parseDate(nextDate);
          d.setMonth(d.getMonth() + 1);
          nextDate = MH.dateStr(d);
        }
        const now = new Date().toISOString();
        MH.state.tasks.push(Object.assign({}, t, {
          id: MH.uid('task'), status: 'todo', dueDate: nextDate, reminderAt: '',
          subtasks: t.subtasks.map(function (s) { return { id: MH.uid('sub'), title: s.title, done: false }; }),
          createdAt: now, updatedAt: now, completedAt: null, deletedAt: null, recurrenceParent: t.id
        }));
      }
    }
    MH.save();
    MH.toast(checked ? 'Tugas selesai.' : 'Tugas dibuka lagi.', 'success');
  }

  function bind() {
    const container = document.getElementById('overview-body');
    if (!container) return;
    container.addEventListener('change', function (e) {
      const cb = e.target.closest('[data-ov-task]');
      if (cb) toggleTask(cb.getAttribute('data-ov-task'), cb.checked);
    });
    container.addEventListener('click', function (e) {
      const hb = e.target.closest('[data-ov-habit]');
      if (hb) {
        const id = hb.getAttribute('data-ov-habit');
        const done = MH.toggleHabitLog(id, MH.today());
        const h = MH.state.habits.find(function (x) { return x.id === id; });
        MH.save();
        if (h) MH.toast(h.name + (done ? ' tercatat hari ini.' : ' dibatalkan untuk hari ini.'), 'success');
        return;
      }
      const open = e.target.closest('[data-ov-task-open]');
      if (open) {
        const nav = document.querySelector('#sidebar [data-nav="tasks"]');
        if (nav && nav.getAttribute('href') === '#tasks') {
          location.hash = '#tasks';
        }
      }
    });
  }

  views.overview = { init: bind, render: render };
})();
