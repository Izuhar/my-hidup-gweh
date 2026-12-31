/* my hidup gweh: Monthly Life Report */
(function () {
  'use strict';
  const MH = window.MH;

  function countMonthTasks(month) {
    return MH.state.tasks.filter(function (t) {
      if (t.deletedAt) return false;
      const completedDate = t.completedAt ? MH.dateStr(new Date(t.completedAt)) : '';
      return t.status === 'done' && completedDate && MH.monthKey(completedDate) === month;
    }).length;
  }

  function countMonthHabits(month) {
    return MH.state.habitLogs.filter(function (log) { return MH.monthKey(log.date) === month; }).length;
  }

  function countCompletedGoals() {
    return MH.state.goals.filter(function (goal) { return goal.status === 'done'; }).length;
  }

  function renderReport(month) {
    const data = {
      tasks: countMonthTasks(month),
      totals: MH.monthTotals(month),
      budget: MH.budgetFor(month, 'Semua'),
      habitLogs: countMonthHabits(month),
      activeHabits: MH.activeHabits().length,
      goalsDone: countCompletedGoals(),
      activeGoals: MH.state.goals.filter(function (g) { return g.status === 'active'; }).length,
      moodEntries: MH.state.moodEntries.filter(function (m) { return MH.monthKey(m.date) === month; }).length
    };
    const hasData = data.tasks || data.totals.income || data.totals.expense || data.habitLogs || data.goalsDone || data.moodEntries;
    if (!hasData) {
      return '<div class="report-no-data">Belum ada catatan yang bisa dirangkum untuk ' + MH.esc(MH.monthLabel(month)) + '.</div>';
    }
    const budgetLine = data.budget == null
      ? '<div class="report-row"><span class="report-row-label">Anggaran</span><span class="report-row-value">Belum diatur</span></div>'
      : '<div class="report-row"><span class="report-row-label">Pemakaian anggaran</span><span class="report-row-value">' + MH.pct(data.totals.expense, data.budget) + '% · ' + MH.rupiah(data.totals.expense) + ' dari ' + MH.rupiah(data.budget) + '</span></div>';
    return '<div class="report-section">' +
      '<section><h3 class="sub-title">Tugas & target</h3>' +
        '<div class="report-row"><span class="report-row-label">Tugas selesai bulan ini</span><span class="report-row-value">' + data.tasks + '</span></div>' +
        '<div class="report-row"><span class="report-row-label">Target selesai (saat ini)</span><span class="report-row-value">' + data.goalsDone + '</span></div>' +
        '<div class="report-row"><span class="report-row-label">Target aktif saat ini</span><span class="report-row-value">' + data.activeGoals + '</span></div>' +
      '</section>' +
      '<section><h3 class="sub-title">Uang</h3>' +
        '<div class="report-row"><span class="report-row-label">Pemasukan</span><span class="report-row-value">' + MH.rupiah(data.totals.income) + '</span></div>' +
        '<div class="report-row"><span class="report-row-label">Pengeluaran</span><span class="report-row-value">' + MH.rupiah(data.totals.expense) + '</span></div>' +
        '<div class="report-row"><span class="report-row-label">Selisih</span><span class="report-row-value">' + MH.rupiah(data.totals.balance) + '</span></div>' + budgetLine +
      '</section>' +
      '<section><h3 class="sub-title">Habit & mood</h3>' +
        '<div class="report-row"><span class="report-row-label">Log habit bulan ini</span><span class="report-row-value">' + data.habitLogs + '</span></div>' +
        '<div class="report-row"><span class="report-row-label">Habit aktif</span><span class="report-row-value">' + data.activeHabits + '</span></div>' +
        '<div class="report-row"><span class="report-row-label">Check-in mood</span><span class="report-row-value">' + data.moodEntries + '</span></div>' +
      '</section>' +
      '<p class="muted small">Ringkasan ini dihitung dari catatan yang ada. Isi jurnal mood tidak disertakan.</p>' +
    '</div>';
  }

  MH.openMonthlyReport = function (initialMonth) {
    let month = initialMonth || MH.monthKey(MH.today());
    const html =
      '<div class="monthly-report">' +
        '<div class="report-month-nav">' +
          '<button type="button" class="icon-btn" data-report-action="prev" aria-label="Bulan sebelumnya">' + MH.icon('left', 18) + '</button>' +
          '<h3 class="month-label" id="report-month-label">' + MH.esc(MH.monthLabel(month)) + '</h3>' +
          '<button type="button" class="icon-btn" data-report-action="next" aria-label="Bulan berikutnya">' + MH.icon('right', 18) + '</button>' +
        '</div>' +
        '<div id="report-content">' + renderReport(month) + '</div>' +
      '</div>';
    MH.openModal({
      title: 'Laporan bulanan',
      html: html,
      wide: true,
      onMount: function (body) {
        body.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-report-action]');
          if (!btn) return;
          month = MH.shiftMonth(month, btn.getAttribute('data-report-action') === 'prev' ? -1 : 1);
          body.querySelector('#report-month-label').textContent = MH.monthLabel(month);
          body.querySelector('#report-content').innerHTML = renderReport(month);
        });
      }
    });
  };
})();
