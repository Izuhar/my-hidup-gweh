/* my hidup gweh: Modul Review Mingguan */
(function () {
  'use strict';
  const MH = window.MH;
  const views = (MH.views = MH.views || {});
  const ui = { weekStart: MH.startOfWeek(MH.today()) };

  const PROMPTS = [
    { key: 'q1', label: 'Apa yang berjalan baik minggu ini?' },
    { key: 'q2', label: 'Apa yang terasa berat atau menghambat?' },
    { key: 'q3', label: 'Apa yang kamu syukuri minggu ini?' },
    { key: 'q4', label: 'Pelajaran apa yang ingin kamu bawa ke minggu depan?' },
    { key: 'q5', label: 'Bagaimana perasaanmu tentang minggu ini?' }
  ];

  function esc(v) { return MH.esc(v); }

  function computeData() {
    const start = ui.weekStart;
    const end = MH.addDays(start, 6);
    const today = MH.today();
    const d = { start: start, end: end };
    const tasks = MH.state.tasks.filter(function (t) { return !t.deletedAt && t.status !== 'archived'; });
    const planned = tasks.filter(function (t) {
      const dueIn = t.dueDate && t.dueDate >= start && t.dueDate <= end;
      const doneIn = t.status === 'done' && t.completedAt && MH.dateStr(new Date(t.completedAt)) >= start && MH.dateStr(new Date(t.completedAt)) <= end;
      const createdIn = MH.dateStr(new Date(t.createdAt)) >= start && MH.dateStr(new Date(t.createdAt)) <= end;
      return dueIn || doneIn || createdIn;
    });
    const completed = tasks.filter(function (t) {
      return t.status === 'done' && t.completedAt && MH.dateStr(new Date(t.completedAt)) >= start && MH.dateStr(new Date(t.completedAt)) <= end;
    });
    const unfinished = planned.filter(function (t) { return t.status !== 'done'; });
    const near = tasks.filter(function (t) { return t.status !== 'done' && t.dueDate && t.dueDate <= MH.addDays(today, 7) && t.dueDate >= start; });
    d.plannedCount = planned.length;
    d.completedCount = completed.length;
    d.unfinished = unfinished.filter(function (t) { return t.dueDate && t.dueDate <= end; }).slice(0, 5);
    d.near = near.filter(function (t) { return d.unfinished.indexOf(t) === -1; }).slice(0, 5);

    const txs = MH.state.transactions.filter(function (t) { return t.date >= start && t.date <= end; });
    let income = 0;
    let expense = 0;
    const catMap = {};
    txs.forEach(function (t) {
      if (t.type === 'income') income += t.amount;
      else { expense += t.amount; catMap[t.category] = (catMap[t.category] || 0) + t.amount; }
    });
    let topCat = '';
    let topAmt = 0;
    Object.keys(catMap).forEach(function (k) { if (catMap[k] > topAmt) { topAmt = catMap[k]; topCat = k; } });
    d.income = income;
    d.expense = expense;
    d.txCount = txs.length;
    d.topCat = topCat;
    d.topAmt = topAmt;

    const habits = MH.activeHabits();
    d.habits = habits.map(function (h) {
      const done = MH.habitDoneCount(h.id, start, end);
      return { habit: h, done: done, target: h.targetCount };
    });
    d.habitDone = d.habits.reduce(function (s, x) { return s + Math.min(x.done, x.target); }, 0);
    d.habitTarget = d.habits.reduce(function (s, x) { return s + x.target; }, 0);

    const moods = MH.state.moodEntries.filter(function (m) { return m.date >= start && m.date <= end; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    d.moods = moods;
    d.moodCounts = {};
    moods.forEach(function (m) { d.moodCounts[m.mood] = (d.moodCounts[m.mood] || 0) + 1; });

    d.goals = MH.state.goals.filter(function (g) { return g.status === 'active'; }).map(function (g) {
      return { goal: g, prog: MH.goalProgress(g) };
    });
    const review = MH.state.weeklyReviews[start] || { reflection: {}, priorities: ['', '', ''] };
    d.review = review;
    return d;
  }

  function insightList(d) {
    const lines = [];
    if (d.plannedCount > 0) {
      lines.push('Kamu menyelesaikan ' + d.completedCount + ' dari ' + d.plannedCount + ' tugas yang tercatat minggu ini.');
    }
    if (d.txCount > 0) {
      lines.push('Pemasukan tercatat ' + MH.rupiah(d.income) + ' dan pengeluaran ' + MH.rupiah(d.expense) + (d.topCat ? ', paling besar di kategori ' + d.topCat + ' (' + MH.rupiah(d.topAmt) + ')' : '') + '.');
    }
    if (d.habitTarget > 0) {
      lines.push('Catatan habit minggu ini ' + d.habitDone + ' dari total target ' + d.habitTarget + '.');
    }
    if (d.moods.length > 0) {
      const parts = MH.MOODS.filter(function (m) { return d.moodCounts[m.value]; }).map(function (m) { return d.moodCounts[m.value] + ' hari ' + m.label.toLowerCase(); });
      lines.push('Kamu mencatat mood pada ' + d.moods.length + ' hari: ' + parts.join(', ') + '.');
    }
    if (d.goals.length > 0) {
      lines.push('Ada ' + d.goals.length + ' target aktif. Progres saat ini dihitung dari kondisi terkini tiap target.');
    }
    return lines;
  }

  function render() {
    const container = document.getElementById('review-body');
    const actions = document.getElementById('review-actions');
    if (!container || !actions) return;
    actions.innerHTML =
      '<button type="button" class="btn btn-ghost" data-review-action="prev"' + (ui.weekStart === MH.startOfWeek(MH.today()) ? '' : '') + '>' + MH.icon('left', 16) + ' Minggu lalu</button>' +
      '<button type="button" class="btn btn-ghost" data-review-action="next">Minggu depan ' + MH.icon('right', 16) + '</button>';
    const d = computeData();
    const thisWeek = MH.startOfWeek(MH.today());
    const isThis = ui.weekStart === thisWeek;
    const isFuture = ui.weekStart > thisWeek;
    const rangeLabel = MH.formatDate(d.start, 'short') + ' sampai ' + MH.formatDate(d.end, 'short');
    const lines = insightList(d);
    const preview = ui.weekStart > thisWeek;

    let html =
      '<div class="card review-banner">' +
        '<div class="month-bar">' +
          '<button type="button" class="icon-btn" data-review-action="prev" aria-label="Minggu sebelumnya">' + MH.icon('left', 18) + '</button>' +
          '<div class="month-label-wrap"><h2 class="month-label">' + (isThis ? 'Minggu ini' : isFuture ? 'Minggu depan' : 'Minggu ' + rangeLabel) + '</h2><p class="muted">' + esc(rangeLabel) + '</p></div>' +
          '<button type="button" class="icon-btn" data-review-action="next" aria-label="Minggu berikutnya">' + MH.icon('right', 18) + '</button>' +
        '</div>' +
        (!isThis ? '<button type="button" class="btn btn-secondary btn-sm" data-review-action="this-week">Kembali ke minggu ini</button>' : '') +
        (preview ? '<p class="muted">Kamu sedang melihat minggu yang belum berjalan. Angka di bawah adalah kondisi saat ini.</p>' : '') +
      '</div>' +
      '<div class="card"><h2 class="card-title">Ringkasan dari data minggu ini</h2>' +
        (lines.length ? '<ul class="insight-list">' + lines.map(function (l) { return '<li>' + MH.icon('info', 16) + '<span>' + esc(l) + '</span></li>'; }).join('') + '</ul>'
          : '<p class="muted">Belum ada cukup data minggu ini. Setelah kamu mencatat tugas, uang, habit, atau mood, rangkumannya muncul di sini.</p>') +
      '</div>' +
      '<div class="two-col">' +
        '<div class="card"><h2 class="card-title">Tugas</h2>' +
          '<div class="review-stats"><div><strong>' + d.completedCount + '</strong><span>selesai</span></div><div><strong>' + d.plannedCount + '</strong><span>terencana</span></div><div><strong>' + d.unfinished.length + '</strong><span>belum selesai</span></div></div>' +
          (d.unfinished.length ? '<h3 class="sub-title">Belum selesai minggu ini</h3><ul class="link-list">' + d.unfinished.map(function (t) { return '<li>' + MH.icon('clock', 14) + ' <span>' + esc(t.title) + '</span></li>'; }).join('') + '</ul>' : '') +
          (d.near.length ? '<h3 class="sub-title">Tenggat dekat (7 hari ke depan)</h3><ul class="link-list">' + d.near.map(function (t) { return '<li>' + MH.icon('calendar', 14) + ' <span>' + esc(t.title) + ' - ' + esc(MH.formatDate(t.dueDate, 'short')) + '</span></li>'; }).join('') + '</ul>' : '') +
          (!d.unfinished.length && !d.near.length ? '<p class="muted">Tidak ada tugas belum selesai yang perlu ditindaklanjuti minggu ini.</p>' : '') +
        '</div>' +
        '<div class="card"><h2 class="card-title">Keuangan</h2>' +
          (d.txCount ? '<div class="review-stats"><div><strong>' + MH.rupiah(d.income) + '</strong><span>pemasukan</span></div><div><strong>' + MH.rupiah(d.expense) + '</strong><span>pengeluaran</span></div></div><p class="muted">' + (d.topCat ? 'Kategori pengeluaran terbesar: ' + esc(d.topCat) + ' (' + MH.rupiah(d.topAmt) + ').' : 'Belum ada pengeluaran minggu ini.') + '</p>'
            : '<p class="muted">Belum ada transaksi tercatat minggu ini.</p>') +
        '</div>' +
      '</div>' +
      '<div class="two-col">' +
        '<div class="card"><h2 class="card-title">Habit</h2>' +
          (d.habits.length ? '<ul class="review-list">' + d.habits.map(function (x) {
            const pct = MH.pct(x.done, x.target);
            return '<li><div class="review-row-head"><span>' + esc(x.habit.name) + '</span><span class="muted">' + x.done + '/' + x.target + ' - ' + (x.done >= x.target ? 'target tercapai' : 'belum tercapai') + '</span></div><div class="bar"><span style="width:' + pct + '%"></span></div></li>';
          }).join('') + '</ul>' : '<p class="muted">Belum ada habit aktif yang dipantau.</p>') +
        '</div>' +
        '<div class="card"><h2 class="card-title">Mood dan catatan</h2>' +
          (d.moods.length ? '<ul class="review-list">' + d.moods.map(function (m) {
            const meta = MH.MOODS.find(function (x) { return x.value === m.mood; }) || MH.MOODS[2];
            return '<li><div class="review-row-head"><span>' + esc(MH.formatDate(m.date, 'short')) + '</span><span class="mood-pill mood-' + esc(m.mood) + '"><span class="mood-dot" aria-hidden="true"></span>' + esc(meta.label) + '</span></div>' +
              (m.journalText ? '<p class="muted small">' + esc(m.journalText) + '</p>' : '') + '</li>';
          }).join('') + '</ul>' : '<p class="muted">Belum ada catatan mood minggu ini.</p>') +
        '</div>' +
      '</div>' +
      '<div class="card"><h2 class="card-title">Progres target</h2>' +
        (d.goals.length ? '<ul class="review-list">' + d.goals.map(function (x) {
          return '<li><div class="review-row-head"><span>' + esc(x.goal.title) + '</span><span class="muted">' + x.prog.percent + '% - ' + esc(x.prog.detail) + '</span></div><div class="bar"><span style="width:' + x.prog.percent + '%"></span></div></li>';
        }).join('') + '</ul>' : '<p class="muted">Belum ada target aktif.</p>') +
      '</div>' +
      '<div class="card"><h2 class="card-title">Refleksi mingguan</h2>' +
        '<p class="muted">Jawab sebisamu. Tersimpan per minggu di perangkat ini.</p>' +
        '<form id="review-form" class="form" novalidate>' +
          PROMPTS.map(function (p) {
            const val = (d.review.reflection && d.review.reflection[p.key]) || '';
            return '<div class="field"><label class="label" for="rv-' + p.key + '">' + esc(p.label) + '</label><textarea class="input" id="rv-' + p.key + '" rows="2" maxlength="600">' + esc(val) + '</textarea></div>';
          }).join('') +
          '<fieldset class="field"><legend class="label">Maksimal 3 prioritas minggu depan</legend>' +
            [0, 1, 2].map(function (i) {
              const v = (d.review.priorities && d.review.priorities[i]) || '';
              return '<div class="priority-row"><label class="sr-only" for="rv-p' + i + '">Prioritas ' + (i + 1) + '</label>' +
                '<input class="input" id="rv-p' + i + '" type="text" maxlength="100" value="' + esc(v) + '" placeholder="Prioritas ' + (i + 1) + ' (opsional)">' +
                '<button type="button" class="btn btn-secondary btn-sm" data-review-action="to-task" data-index="' + i + '" title="Jadikan tugas">' + MH.icon('check', 14) + ' Tugas</button>' +
                '<button type="button" class="btn btn-secondary btn-sm" data-review-action="to-goal" data-index="' + i + '" title="Jadikan target">' + MH.icon('target', 14) + ' Target</button>' +
              '</div>';
            }).join('') +
            '<p class="muted small">Tombol Tugas atau Target memakai isi prioritas yang sudah diketik dan langsung menyimpannya ke modul terkait.</p>' +
          '</fieldset>' +
          '<div class="form-actions"><button type="submit" class="btn btn-primary">Simpan review minggu ini</button></div>' +
        '</form>' +
      '</div>';
    container.innerHTML = html;

    const form = container.querySelector('#review-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const reflection = {};
        PROMPTS.forEach(function (p) { reflection[p.key] = form.querySelector('#rv-' + p.key).value.trim(); });
        const priorities = [0, 1, 2].map(function (i) { return form.querySelector('#rv-p' + i).value.trim(); });
        MH.state.weeklyReviews[ui.weekStart] = { weekStart: ui.weekStart, reflection: reflection, priorities: priorities, updatedAt: new Date().toISOString() };
        MH.save();
        MH.toast('Review minggu ini disimpan.', 'success');
      });
    }
  }

  function bind() {
    const container = document.getElementById('review-body');
    const actions = document.getElementById('review-actions');
    if (!container || !actions) return;
    function onClick(e) {
      const btn = e.target.closest('[data-review-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-review-action');
      if (action === 'prev') { ui.weekStart = MH.addDays(ui.weekStart, -7); render(); }
      else if (action === 'next') { ui.weekStart = MH.addDays(ui.weekStart, 7); render(); }
      else if (action === 'this-week') { ui.weekStart = MH.startOfWeek(MH.today()); render(); }
      else if (action === 'to-task' || action === 'to-goal') {
        const idx = btn.getAttribute('data-index');
        const inp = container.querySelector('#rv-p' + idx);
        const val = inp ? inp.value.trim() : '';
        if (!val) { MH.toast('Tulis prioritasnya dulu, lalu tekan tombol ini.', 'warning'); if (inp) inp.focus(); return; }
        const now = new Date().toISOString();
        // Save current review draft first
        const reflection = {};
        PROMPTS.forEach(function (p) { const el = container.querySelector('#rv-' + p.key); reflection[p.key] = el ? el.value.trim() : ''; });
        const priorities = [0, 1, 2].map(function (i) { const el = container.querySelector('#rv-p' + i); return el ? el.value.trim() : ''; });
        MH.state.weeklyReviews[ui.weekStart] = { weekStart: ui.weekStart, reflection: reflection, priorities: priorities, updatedAt: now };
        if (action === 'to-task') {
          const due = MH.addDays(MH.endOfWeek(ui.weekStart), 1);
          MH.state.tasks.unshift({
            id: MH.uid('task'), title: val, description: 'Dari prioritas review mingguan ' + MH.formatDate(ui.weekStart, 'short') + '.',
            category: 'Pribadi', priority: 'medium', status: 'todo', dueDate: due, reminderAt: '', recurrence: 'none', goalId: '',
            notes: '', subtasks: [], createdAt: now, updatedAt: now, completedAt: null, deletedAt: null
          });
          MH.save();
          MH.toast('Prioritas ditambahkan sebagai tugas.', 'success');
        } else {
          MH.state.goals.unshift({
            id: MH.uid('goal'), title: val, description: 'Dari prioritas review mingguan ' + MH.formatDate(ui.weekStart, 'short') + '.',
            category: 'Pribadi', startDate: MH.today(), targetDate: MH.addDays(MH.endOfWeek(ui.weekStart), 1),
            progressMode: 'auto', currentValue: 0, targetValue: 0, unit: '', status: 'active', milestones: [], linkedHabits: [],
            createdAt: now, updatedAt: now
          });
          MH.save();
          MH.toast('Prioritas ditambahkan sebagai target.', 'success');
        }
      }
    }
    actions.addEventListener('click', onClick);
    container.addEventListener('click', onClick);
  }

  views.review = { init: bind, render: render };
})();
