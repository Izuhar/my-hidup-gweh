/* my hidup gweh: Modul Tugas */
(function () {
  'use strict';
  const MH = window.MH;
  const views = (MH.views = MH.views || {});
  const ui = { view: 'list', filter: 'all', search: '', category: 'all', priority: 'all', calMonth: MH.monthKey(MH.today()) };

  function esc(v) { return MH.esc(v); }

  function selectOptions(list, selected) {
    return list.map(function (o) {
      const value = typeof o === 'string' ? o : o.value;
      const label = typeof o === 'string' ? o : o.label;
      return '<option value="' + esc(value) + '"' + (String(value) === String(selected) ? ' selected' : '') + '>' + esc(label) + '</option>';
    }).join('');
  }

  function filteredTasks() {
    const today = MH.today();
    const all = MH.state.tasks.slice();
    let list;
    if (ui.filter === 'trash') {
      list = all.filter(function (t) { return Boolean(t.deletedAt); });
      return list.sort(function (a, b) { return String(b.deletedAt).localeCompare(String(a.deletedAt)); });
    }
    list = all.filter(function (t) { return !t.deletedAt && t.status !== 'archived'; });
    if (ui.filter === 'today') list = list.filter(function (t) { return t.dueDate === today && t.status !== 'done'; });
    if (ui.filter === 'upcoming') list = list.filter(function (t) { return t.dueDate && t.dueDate > today && t.status !== 'done'; });
    if (ui.filter === 'overdue') list = list.filter(function (t) { return t.dueDate && t.dueDate < today && t.status !== 'done'; });
    if (ui.filter === 'done') list = list.filter(function (t) { return t.status === 'done'; });
    if (ui.category !== 'all') list = list.filter(function (t) { return t.category === ui.category; });
    if (ui.priority !== 'all') list = list.filter(function (t) { return t.priority === ui.priority; });
    const q = ui.search.trim().toLowerCase();
    if (q) {
      list = list.filter(function (t) {
        return (t.title + ' ' + t.description + ' ' + t.notes + ' ' + t.category).toLowerCase().indexOf(q) !== -1;
      });
    }
    const rank = { urgent: 0, high: 1, medium: 2, low: 3 };
    return list.sort(function (a, b) {
      const doneA = a.status === 'done' ? 1 : 0;
      const doneB = b.status === 'done' ? 1 : 0;
      if (doneA !== doneB) return doneA - doneB;
      if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (!a.dueDate && b.dueDate) return 1;
      if (a.dueDate && !b.dueDate) return -1;
      return rank[a.priority] - rank[b.priority];
    });
  }

  function dueBadge(task) {
    if (!task.dueDate) return '';
    const today = MH.today();
    let cls = 'meta-chip';
    let label = MH.relativeDay(task.dueDate);
    if (task.status !== 'done' && task.dueDate < today) { cls += ' chip-danger'; label = 'Terlambat, ' + MH.formatDate(task.dueDate, 'short'); }
    else if (task.dueDate === today && task.status !== 'done') { cls += ' chip-brand'; }
    return '<span class="' + cls + '">' + MH.icon('calendar', 14) + ' ' + esc(label) + '</span>';
  }

  function taskRow(t) {
    const done = t.status === 'done';
    const subDone = t.subtasks.filter(function (s) { return s.done; }).length;
    const goal = t.goalId ? MH.state.goals.find(function (g) { return g.id === t.goalId; }) : null;
    return (
      '<li class="task-row' + (done ? ' is-done' : '') + '" data-id="' + esc(t.id) + '">' +
        '<label class="check-wrap">' +
          '<input type="checkbox" class="task-check" data-task-check="' + esc(t.id) + '"' + (done ? ' checked' : '') + ' aria-label="Tandai ' + esc(t.title) + (done ? ' belum selesai' : ' selesai') + '">' +
        '</label>' +
        '<div class="task-main">' +
          '<button type="button" class="task-title-btn' + (done ? ' completed' : '') + '" data-task-action="detail" data-id="' + esc(t.id) + '">' + esc(t.title) + '</button>' +
          (t.description ? '<p class="task-desc">' + esc(t.description) + '</p>' : '') +
          '<div class="task-meta">' +
            '<span class="meta-chip">' + esc(t.category) + '</span>' +
            '<span class="meta-chip prio-' + esc(t.priority) + '">' + esc(MH.PRIORITY_LABELS[t.priority]) + '</span>' +
            dueBadge(t) +
            (t.subtasks.length ? '<span class="meta-chip">' + MH.icon('check', 14) + ' ' + subDone + '/' + t.subtasks.length + ' subtugas</span>' : '') +
            (t.recurrence && t.recurrence !== 'none' ? '<span class="meta-chip">' + MH.icon('repeat', 14) + ' Berulang</span>' : '') +
            (goal ? '<span class="meta-chip chip-brand">' + MH.icon('target', 14) + ' ' + esc(goal.title) + '</span>' : '') +
            (t.status === 'in-progress' ? '<span class="meta-chip chip-info">Dikerjakan</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="row-actions">' +
          '<button type="button" class="icon-btn" data-task-action="edit" data-id="' + esc(t.id) + '" aria-label="Ubah tugas ' + esc(t.title) + '">' + MH.icon('edit', 17) + '</button>' +
          '<button type="button" class="icon-btn icon-danger" data-task-action="delete" data-id="' + esc(t.id) + '" aria-label="Hapus tugas ' + esc(t.title) + '">' + MH.icon('trash', 17) + '</button>' +
        '</div>' +
      '</li>'
    );
  }

  function emptyBlock(title, text, actionLabel, actionType) {
    return (
      '<div class="empty-state">' +
        '<span class="empty-icon" aria-hidden="true">' + MH.icon('inbox', 28) + '</span>' +
        '<h3>' + esc(title) + '</h3>' +
        '<p>' + esc(text) + '</p>' +
        (actionLabel ? '<button type="button" class="btn btn-primary" data-task-action="' + actionType + '">' + MH.icon('plus', 16) + ' ' + esc(actionLabel) + '</button>' : '') +
      '</div>'
    );
  }

  function renderList() {
    const list = filteredTasks();
    if (ui.filter === 'trash') {
      if (!list.length) return emptyBlock('Sampah kosong', 'Tugas yang kamu hapus akan muncul di sini dan bisa dikembalikan.', '', '');
      return '<ul class="task-list">' + list.map(function (t) {
        return (
          '<li class="task-row is-trashed">' +
            '<div class="task-main"><p class="task-title-static">' + esc(t.title) + '</p>' +
              '<div class="task-meta"><span class="meta-chip">Dihapus ' + esc(MH.formatDate(String(t.deletedAt).slice(0, 10), 'short')) + '</span></div></div>' +
            '<div class="row-actions">' +
              '<button type="button" class="btn btn-ghost btn-sm" data-task-action="restore" data-id="' + esc(t.id) + '">' + MH.icon('restore', 15) + ' Pulihkan</button>' +
              '<button type="button" class="icon-btn icon-danger" data-task-action="purge" data-id="' + esc(t.id) + '" aria-label="Hapus permanen ' + esc(t.title) + '">' + MH.icon('trash', 17) + '</button>' +
            '</div>' +
          '</li>'
        );
      }).join('') + '</ul>';
    }
    if (!MH.state.tasks.some(function (t) { return !t.deletedAt; })) {
      return emptyBlock('Belum ada tugas', 'Santai dulu, belum ada tugas yang dijadwalkan. Tambah satu hal kecil buat mulai.', 'Tambah tugas', 'new');
    }
    if (!list.length) {
      return emptyBlock('Tidak ada tugas yang cocok', 'Coba ubah filter, kategori, atau kata pencarianmu.', 'Reset filter', 'reset-filter');
    }
    if (ui.view === 'board') return renderBoard(list);
    if (ui.view === 'calendar') return renderCalendar();
    return '<ul class="task-list">' + list.map(taskRow).join('') + '</ul>';
  }

  function renderBoard(list) {
    const cols = [
      { id: 'todo', label: 'Belum mulai' },
      { id: 'in-progress', label: 'Dikerjakan' },
      { id: 'done', label: 'Selesai' }
    ];
    return '<div class="board" role="list">' + cols.map(function (c) {
      const items = list.filter(function (t) { return t.status === c.id; });
      return (
        '<section class="board-col" aria-label="Kolom ' + esc(c.label) + '">' +
          '<h3 class="board-col-title">' + esc(c.label) + ' <span class="count-pill">' + items.length + '</span></h3>' +
          (items.length ? items.map(function (t) {
            return (
              '<article class="board-card" role="listitem">' +
                '<button type="button" class="task-title-btn' + (t.status === 'done' ? ' completed' : '') + '" data-task-action="detail" data-id="' + esc(t.id) + '">' + esc(t.title) + '</button>' +
                '<div class="task-meta">' +
                  '<span class="meta-chip prio-' + esc(t.priority) + '">' + esc(MH.PRIORITY_LABELS[t.priority]) + '</span>' +
                  dueBadge(t) +
                '</div>' +
                '<label class="sr-only" for="status-' + esc(t.id) + '">Status ' + esc(t.title) + '</label>' +
                '<select id="status-' + esc(t.id) + '" class="input input-sm" data-status-select="' + esc(t.id) + '">' +
                  selectOptions(MH.TASK_STATUS.filter(function (s) { return s.value !== 'archived'; }), t.status) +
                '</select>' +
              '</article>'
            );
          }).join('') : '<p class="board-empty">Belum ada tugas di kolom ini.</p>') +
        '</section>'
      );
    }).join('') + '</div>';
  }

  function renderCalendar() {
    const key = ui.calMonth;
    const year = Number(key.slice(0, 4));
    const month = Number(key.slice(5, 7)) - 1;
    const first = new Date(year, month, 1);
    const total = new Date(year, month + 1, 0).getDate();
    const offset = (first.getDay() - MH.weekStartDay() + 7) % 7;
    const today = MH.today();
    let tasks = MH.state.tasks.filter(function (t) { return !t.deletedAt && t.dueDate && t.dueDate.slice(0, 7) === key && t.status !== 'archived'; });
    if (ui.search) {
      const q = ui.search.trim().toLowerCase();
      const ids = {};
      filteredTasks().forEach(function (t) { if (t.dueDate && t.dueDate.slice(0, 7) === key) ids[t.id] = true; });
      tasks = tasks.filter(function (t) { return ids[t.id] || (t.title + ' ' + t.notes).toLowerCase().indexOf(q) !== -1; });
    }
    const dayHeads = [];
    for (let i = 0; i < 7; i++) dayHeads.push('<div class="cal-head" scope="col">' + esc(MH.DAY_SHORT[(MH.weekStartDay() + i) % 7]) + '</div>');
    let cells = '';
    for (let i = 0; i < offset; i++) cells += '<div class="cal-cell cal-blank" aria-hidden="true"></div>';
    for (let d = 1; d <= total; d++) {
      const ds = key + '-' + String(d).padStart(2, '0');
      const dayTasks = tasks.filter(function (t) { return t.dueDate === ds; });
      const habitScheduled = MH.activeHabits().some(function (h) {
        return Array.isArray(h.activeDays) && h.activeDays.indexOf(MH.weekday(ds)) !== -1;
      });
      const habitLogged = MH.state.habitLogs.some(function (l) { return l.date === ds; });
      const habitActive = habitScheduled || habitLogged;
      const milestoneDue = MH.state.goals.some(function (g) {
        return g.status !== 'archived' && g.targetDate === ds;
      }) || MH.state.tasks.some(function (t) {
        return !t.deletedAt && t.goalId && t.dueDate === ds && t.status !== 'archived';
      });
      cells += (
        '<div class="cal-cell' + (ds === today ? ' is-today' : '') + '">' +
          '<div class="cal-cell-head"><span class="cal-daynum">' + d + '</span>' +
          '<button type="button" class="cal-add" data-task-action="new-on" data-date="' + ds + '" aria-label="Tambah tugas tanggal ' + d + '">' + MH.icon('plus', 14) + '</button></div>' +
          dayTasks.map(function (t) {
            return '<button type="button" class="cal-task prio-bg-' + esc(t.priority) + (t.status === 'done' ? ' completed' : '') + '" data-task-action="detail" data-id="' + esc(t.id) + '">' + esc(t.title) + '</button>';
          }).join('') +
          ((habitActive || milestoneDue)
            ? '<div class="cal-cell-dots" aria-hidden="true">' +
                (habitActive ? '<span class="cal-habit-dot" title="Habit tercatat"></span>' : '') +
                (milestoneDue ? '<span class="cal-milestone-dot" title="Target / goal"></span>' : '') +
              '</div>'
            : '') +
        '</div>'
      );
    }
    const legend =
      '<div class="cal-legend" aria-label="Keterangan kalender">' +
        '<span class="cal-legend-item"><span class="cal-habit-dot"></span> Habit</span>' +
        '<span class="cal-legend-item"><span class="cal-milestone-dot"></span> Target / goal</span>' +
      '</div>';
    return (
      '<div class="cal-wrap">' +
        '<div class="cal-nav">' +
          '<button type="button" class="icon-btn" data-task-action="cal-prev" aria-label="Bulan sebelumnya">' + MH.icon('left', 18) + '</button>' +
          '<h3 class="cal-title">' + esc(MH.monthLabel(key)) + '</h3>' +
          '<button type="button" class="icon-btn" data-task-action="cal-next" aria-label="Bulan berikutnya">' + MH.icon('right', 18) + '</button>' +
        '</div>' +
        '<div class="cal-grid" role="grid" aria-label="Kalender terpadu ' + esc(MH.monthLabel(key)) + '">' + dayHeads.join('') + cells + '</div>' +
        legend +
      '</div>'
    );
  }

  function render() {
    const container = document.getElementById('tasks-body');
    const actions = document.getElementById('tasks-actions');
    if (!container || !actions) return;
    actions.innerHTML = '<button type="button" class="btn btn-primary" data-task-action="new">' + MH.icon('plus', 16) + ' Tugas baru</button>';
    if (ui.filter === 'trash') {
      container.innerHTML = '<div class="toolbar"><div class="chip-row">' + filterChips() + '</div></div><div id="tasks-content">' + renderList() + '</div>';
      return;
    }
    const catOpts = ['all'].concat(MH.TASK_CATEGORIES);
    container.innerHTML =
      '<div class="toolbar">' +
        '<div class="search-field">' + MH.icon('search', 17) + '<label class="sr-only" for="task-search">Cari tugas</label>' +
        '<input id="task-search" class="input" type="search" placeholder="Cari judul atau catatan" value="' + esc(ui.search) + '"></div>' +
        '<div class="toolbar-group">' +
          '<label class="sr-only" for="task-cat-filter">Filter kategori</label>' +
          '<select id="task-cat-filter" class="input input-sm">' + selectOptions(catOpts.map(function (c) { return { value: c, label: c === 'all' ? 'Semua kategori' : c }; }), ui.category) + '</select>' +
          '<label class="sr-only" for="task-prio-filter">Filter prioritas</label>' +
          '<select id="task-prio-filter" class="input input-sm">' + selectOptions([{ value: 'all', label: 'Semua prioritas' }].concat(MH.PRIORITIES), ui.priority) + '</select>' +
        '</div>' +
      '</div>' +
      '<div class="toolbar toolbar-between">' +
        '<div class="chip-row" role="group" aria-label="Filter tugas">' + filterChips() + '</div>' +
        '<div class="seg" role="group" aria-label="Tampilan tugas">' +
          '<button type="button" class="seg-btn' + (ui.view === 'list' ? ' is-active' : '') + '" data-task-action="view" data-view="list" aria-pressed="' + (ui.view === 'list') + '">' + MH.icon('list', 15) + ' Daftar</button>' +
          '<button type="button" class="seg-btn' + (ui.view === 'board' ? ' is-active' : '') + '" data-task-action="view" data-view="board" aria-pressed="' + (ui.view === 'board') + '">' + MH.icon('columns', 15) + ' Papan</button>' +
          '<button type="button" class="seg-btn' + (ui.view === 'calendar' ? ' is-active' : '') + '" data-task-action="view" data-view="calendar" aria-pressed="' + (ui.view === 'calendar') + '">' + MH.icon('calendarGrid', 15) + ' Kalender</button>' +
        '</div>' +
      '</div>' +
      '<div id="tasks-content">' + renderList() + '</div>';
  }

  function filterChips() {
    const chips = [
      { id: 'all', label: 'Semua' },
      { id: 'today', label: 'Hari ini' },
      { id: 'upcoming', label: 'Akan datang' },
      { id: 'overdue', label: 'Terlambat' },
      { id: 'done', label: 'Selesai' },
      { id: 'trash', label: 'Sampah' }
    ];
    const trashCount = MH.state.tasks.filter(function (t) { return t.deletedAt; }).length;
    return chips.map(function (c) {
      return '<button type="button" class="chip' + (ui.filter === c.id ? ' is-active' : '') + '" data-task-action="filter" data-filter="' + c.id + '" aria-pressed="' + (ui.filter === c.id) + '">' + esc(c.label) + (c.id === 'trash' && trashCount ? ' (' + trashCount + ')' : '') + '</button>';
    }).join('');
  }

  function refreshContent() {
    const content = document.getElementById('tasks-content');
    if (content) content.innerHTML = renderList();
  }

  /* ---------- Task modal ---------- */
  function subtaskEditors(subtasks) {
    return '<div class="subtask-editor" id="subtask-editor">' +
      subtasks.map(function (s) {
        return '<div class="subtask-edit-row" data-sub-id="' + esc(s.id) + '">' +
          '<input type="text" class="input" value="' + esc(s.title) + '" data-sub-input maxlength="100" aria-label="Nama subtugas">' +
          '<button type="button" class="icon-btn" data-sub-remove aria-label="Hapus subtugas">' + MH.icon('x', 16) + '</button>' +
        '</div>';
      }).join('') +
      '<button type="button" class="btn btn-ghost btn-sm" data-sub-add>' + MH.icon('plus', 14) + ' Tambah subtugas</button>' +
    '</div>';
  }

  function openTaskModal(existing, presetDate) {
    const t = existing || {
      id: '', title: '', description: '', category: 'Pribadi', priority: 'medium', status: 'todo',
      dueDate: presetDate || '', reminderAt: '', recurrence: 'none', recurrenceParent: '', recurrenceDay: 0, goalId: '', notes: '', subtasks: []
    };
    const goals = MH.state.goals.filter(function (g) { return g.status === 'active'; });
    const isEdit = Boolean(existing);
    let subtasks = (t.subtasks || []).map(function (s) { return { id: s.id, title: s.title, done: Boolean(s.done) }; });
    const html =
      '<form id="task-form" class="form" novalidate>' +
        '<div class="field"><label class="label" for="tf-title">Judul tugas</label>' +
          '<input class="input" id="tf-title" name="title" type="text" maxlength="100" required autofocus value="' + esc(t.title) + '" placeholder="Contoh: Kerjakan laporan praktikum">' +
          '<p class="field-error" id="tf-title-err" hidden>Judul tugas wajib diisi.</p></div>' +
        '<div class="field"><label class="label" for="tf-desc">Deskripsi singkat</label>' +
          '<textarea class="input" id="tf-desc" name="description" rows="2" maxlength="300" placeholder="Opsional">' + esc(t.description) + '</textarea></div>' +
        '<div class="form-grid">' +
          '<div class="field"><label class="label" for="tf-category">Kategori</label><select class="input" id="tf-category" name="category">' + selectOptions(MH.TASK_CATEGORIES, t.category) + '</select></div>' +
          '<div class="field"><label class="label" for="tf-priority">Prioritas</label><select class="input" id="tf-priority" name="priority">' + selectOptions(MH.PRIORITIES, t.priority) + '</select></div>' +
          '<div class="field"><label class="label" for="tf-status">Status</label><select class="input" id="tf-status" name="status">' + selectOptions(MH.TASK_STATUS.filter(function (s) { return s.value !== 'archived'; }), t.status) + '</select></div>' +
          '<div class="field"><label class="label" for="tf-due">Tenggat</label><input class="input" id="tf-due" name="dueDate" type="date" value="' + esc(t.dueDate) + '"></div>' +
          '<div class="field"><label class="label" for="tf-reminder">Pengingat di aplikasi</label><input class="input" id="tf-reminder" name="reminderAt" type="datetime-local" value="' + esc(t.reminderAt) + '"></div>' +
          '<div class="field"><label class="label" for="tf-recur">Ulangi otomatis</label><select class="input" id="tf-recur" name="recurrence">' + selectOptions([{ value: 'none', label: 'Tidak berulang' }, { value: 'daily', label: 'Setiap hari' }, { value: 'weekly', label: 'Setiap minggu' }, { value: 'monthly', label: 'Setiap bulan' }], t.recurrence) + '</select></div>' +
        '</div>' +
        '<div class="field"><label class="label" for="tf-goal">Hubungkan ke target</label><select class="input" id="tf-goal" name="goalId">' + selectOptions([{ value: '', label: 'Tidak ditautkan' }].concat(goals.map(function (g) { return { value: g.id, label: g.title }; })), t.goalId) + '</select></div>' +
        '<div class="field"><span class="label">Subtugas</span>' + subtaskEditors(subtasks) + '</div>' +
        '<div class="field"><label class="label" for="tf-notes">Catatan tugas</label><textarea class="input" id="tf-notes" name="notes" rows="3" maxlength="1000" placeholder="Detail, tautan, atau langkah penting">' + esc(t.notes) + '</textarea></div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-ghost" data-close-modal>Batal</button>' +
          '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Simpan perubahan' : 'Simpan tugas') + '</button>' +
        '</div>' +
      '</form>';

    MH.openModal({
      title: isEdit ? 'Ubah tugas' : 'Tugas baru',
      html: html,
      onMount: function (body) {
        const editor = body.querySelector('#subtask-editor');
        function syncSubtasks() {
          subtasks = Array.prototype.map.call(editor.querySelectorAll('.subtask-edit-row'), function (row) {
            const old = subtasks.find(function (s) { return s.id === row.getAttribute('data-sub-id'); });
            return { id: row.getAttribute('data-sub-id'), title: row.querySelector(':scope > input').value.trim(), done: old ? old.done : false };
          });
        }
        editor.addEventListener('click', function (e) {
          if (e.target.closest('[data-sub-add]')) {
            syncSubtasks();
            const id = MH.uid('sub');
            subtasks.push({ id: id, title: '', done: false });
            editor.insertAdjacentHTML('afterbegin', '<div class="subtask-edit-row" data-sub-id="' + id + '"><input type="text" class="input" data-sub-input maxlength="100" placeholder="Nama subtugas" aria-label="Nama subtugas"><button type="button" class="icon-btn" data-sub-remove aria-label="Hapus subtugas">' + MH.icon('x', 16) + '</button></div>');
            const inputs = editor.querySelectorAll('[data-sub-input]');
            if (inputs.length) inputs[inputs.length - 1].focus();
          }
          if (e.target.closest('[data-sub-remove]')) {
            const row = e.target.closest('.subtask-edit-row');
            if (row) row.remove();
          }
        });
        body.querySelector('#task-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const form = e.target;
          const title = form.title.value.trim();
          const err = body.querySelector('#tf-title-err');
          if (!title) {
            err.hidden = false;
            form.title.focus();
            return;
          }
          err.hidden = true;
          syncSubtasks();
          const cleanSubs = subtasks.filter(function (s) { return s.title; });
          const status = form.status.value;
          const dueVal = form.dueDate.value;
          const recur = form.recurrence.value;
          const prev = isEdit ? MH.state.tasks.find(function (x) { return x.id === existing.id; }) : null;
          const wasDoneBefore = prev ? prev.status === 'done' : false;
          let recurrenceDay = 0;
          if (recur !== 'none') {
            const prevAnchor = prev && Number(prev.recurrenceDay) >= 1 && Number(prev.recurrenceDay) <= 31 ? Number(prev.recurrenceDay) : 0;
            if (recur === 'monthly' && prev && prev.recurrence === 'monthly' && prev.dueDate === dueVal && prevAnchor) {
              recurrenceDay = prevAnchor;
            } else if (/^\d{4}-\d{2}-\d{2}$/.test(dueVal)) {
              recurrenceDay = MH.parseDate(dueVal).getDate();
            } else if (recur === 'monthly' && prev && prev.recurrence === 'monthly' && prevAnchor) {
              recurrenceDay = prevAnchor;
            }
          }
          const data = {
            title: title,
            description: form.description.value.trim(),
            category: form.category.value,
            priority: form.priority.value,
            status: status,
            dueDate: dueVal,
            reminderAt: form.reminderAt.value,
            recurrence: recur,
            recurrenceDay: recurrenceDay,
            goalId: form.goalId.value,
            notes: form.notes.value.trim(),
            subtasks: cleanSubs
          };
          const now = new Date().toISOString();
          if (isEdit) {
            const target = MH.state.tasks.find(function (x) { return x.id === existing.id; });
            if (target) {
              const wasDone = target.status === 'done';
              Object.assign(target, data, { updatedAt: now });
              if (status === 'done' && !wasDone) target.completedAt = now;
              if (status !== 'done') target.completedAt = null;
              if (status === 'done') MH.maybeCompleteRecurring(target, wasDone);
            }
            MH.toast('Sip, tugas udah diperbarui.', 'success');
          } else {
            const task = Object.assign({ id: MH.uid('task'), createdAt: now, updatedAt: now, completedAt: status === 'done' ? now : null, deletedAt: null, recurrenceParent: '' }, data);
            MH.state.tasks.unshift(task);
            MH.toast('Oke, tugas udah gweh catat.', 'success');
          }
          MH.save();
          MH.closeModal();
          syncLinkedGoal();
        });
      }
    });
  }

  function syncLinkedGoal() {
    // Milestone completion does not change automatically; progress is computed from linked tasks.
  }

  function toggleDone(id, checked) {
    const t = MH.state.tasks.find(function (x) { return x.id === id; });
    if (!t) return;
    const wasDone = t.status === 'done';
    t.status = checked ? 'done' : 'todo';
    t.completedAt = checked ? new Date().toISOString() : null;
    t.updatedAt = new Date().toISOString();
    if (checked) MH.maybeCompleteRecurring(t, wasDone);
    MH.save();
  }

  function openDetail(id) {
    const t = MH.state.tasks.find(function (x) { return x.id === id; });
    if (!t) return;
    const goal = t.goalId ? MH.state.goals.find(function (g) { return g.id === t.goalId; }) : null;
    const html =
      '<div class="detail">' +
        '<p class="detail-desc">' + (t.description ? esc(t.description) : '<span class="muted">Tanpa deskripsi.</span>') + '</p>' +
        '<div class="detail-meta">' +
          '<span class="meta-chip">' + esc(t.category) + '</span>' +
          '<span class="meta-chip prio-' + esc(t.priority) + '">Prioritas ' + esc(MH.PRIORITY_LABELS[t.priority]) + '</span>' +
          dueBadge(t) +
          '<span class="meta-chip">Status: ' + esc(MH.STATUS_LABELS[t.status]) + '</span>' +
          (t.reminderAt ? '<span class="meta-chip">' + MH.icon('bell', 14) + ' Pengingat ' + esc(t.reminderAt.replace('T', ' ')) + '</span>' : '') +
          (t.recurrence !== 'none' ? '<span class="meta-chip">' + MH.icon('repeat', 14) + ' ' + esc({ daily: 'Harian', weekly: 'Mingguan', monthly: 'Bulanan' }[t.recurrence]) + '</span>' : '') +
          (goal ? '<span class="meta-chip chip-brand">' + MH.icon('target', 14) + ' ' + esc(goal.title) + '</span>' : '') +
        '</div>' +
        '<div class="detail-block"><h3>Subtugas</h3>' +
          (t.subtasks.length ? '<ul class="subtask-list">' + t.subtasks.map(function (s) {
            return '<li><label class="check-line"><input type="checkbox" data-detail-sub="' + esc(s.id) + '"' + (s.done ? ' checked' : '') + '><span' + (s.done ? ' class="completed"' : '') + '>' + esc(s.title) + '</span></label></li>';
          }).join('') + '</ul>' : '<p class="muted">Belum ada subtugas. Tambahkan di tombol ubah.</p>') +
        '</div>' +
        (t.notes ? '<div class="detail-block"><h3>Catatan</h3><p class="detail-notes">' + esc(t.notes).replace(/\n/g, '<br>') + '</p></div>' : '') +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-ghost" data-close-modal>Tutup</button>' +
          '<button type="button" class="btn btn-secondary" data-detail-edit>Ubah</button>' +
          '<button type="button" class="btn btn-primary" data-detail-status="' + (t.status === 'done' ? 'todo' : 'done') + '">' + (t.status === 'done' ? 'Tandai belum selesai' : 'Tandai selesai') + '</button>' +
        '</div>' +
      '</div>';
    MH.openModal({
      title: t.title,
      html: html,
      onMount: function (body) {
        const root = body.querySelector('.detail');
        root.addEventListener('change', function (e) {
          const cb = e.target.closest('[data-detail-sub]');
          if (!cb) return;
          const subId = cb.getAttribute('data-detail-sub');
          const sub = t.subtasks.find(function (s) { return s.id === subId; });
          if (sub) {
            sub.done = cb.checked;
            t.updatedAt = new Date().toISOString();
            MH.save();
            openDetail(t.id);
          }
        });
        root.querySelector('[data-detail-edit]').addEventListener('click', function () {
          MH.closeModal();
          openTaskModal(t);
        });
        root.querySelector('[data-detail-status]').addEventListener('click', function (e) {
          const next = e.currentTarget.getAttribute('data-detail-status') === 'done';
          toggleDone(t.id, next);
          MH.closeModal();
        });
      }
    });
  }

  function deleteFlow(id) {
    const t = MH.state.tasks.find(function (x) { return x.id === id; });
    if (!t) return;
    MH.confirm({
      title: 'Pindahkan ke sampah?',
      message: 'Tugas "' + t.title + '" akan masuk ke Sampah. Kamu masih bisa memulihkannya kapan saja.',
      confirmLabel: 'Hapus tugas',
      danger: true,
      onConfirm: function () {
        t.deletedAt = new Date().toISOString();
        t.updatedAt = new Date().toISOString();
        MH.save();
        MH.toast('Tugas dipindahkan ke Sampah.', 'success');
      }
    });
  }

  function bind() {
    const container = document.getElementById('tasks-body');
    const actions = document.getElementById('tasks-actions');
    if (!container || !actions) return;
    actions.addEventListener('click', function (e) {
      if (e.target.closest('[data-task-action="new"]')) openTaskModal(null);
    });
    container.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-task-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-task-action');
      const id = btn.getAttribute('data-id');
      if (action === 'new' || action === 'new-on') {
        openTaskModal(null, action === 'new-on' ? btn.getAttribute('data-date') : '');
      } else if (action === 'detail') {
        openDetail(id);
      } else if (action === 'edit') {
        const t = MH.state.tasks.find(function (x) { return x.id === id; });
        if (t) openTaskModal(t);
      } else if (action === 'delete') {
        deleteFlow(id);
      } else if (action === 'restore') {
        const t = MH.state.tasks.find(function (x) { return x.id === id; });
        if (t) {
          t.deletedAt = null;
          MH.save();
          MH.toast('Tugas balik lagi dari sampah.', 'success');
        }
      } else if (action === 'purge') {
        const t = MH.state.tasks.find(function (x) { return x.id === id; });
        if (!t) return;
        MH.confirm({
          title: 'Hapus permanen?',
          message: 'Tugas "' + t.title + '" akan dihapus selamanya dan tidak bisa dipulihkan.',
          confirmLabel: 'Hapus permanen',
          danger: true,
          onConfirm: function () {
            MH.state.tasks = MH.state.tasks.filter(function (x) { return x.id !== id; });
            MH.save();
            MH.toast('Tugas dihapus permanen.', 'success');
          }
        });
      } else if (action === 'filter') {
        ui.filter = btn.getAttribute('data-filter');
        render();
      } else if (action === 'view') {
        ui.view = btn.getAttribute('data-view');
        render();
      } else if (action === 'cal-prev') {
        ui.calMonth = MH.shiftMonth(ui.calMonth, -1);
        refreshContent();
      } else if (action === 'cal-next') {
        ui.calMonth = MH.shiftMonth(ui.calMonth, 1);
        refreshContent();
      } else if (action === 'reset-filter') {
        ui.filter = 'all';
        ui.search = '';
        ui.category = 'all';
        ui.priority = 'all';
        render();
      }
    });
    container.addEventListener('change', function (e) {
      const check = e.target.closest('[data-task-check]');
      if (check) {
        toggleDone(check.getAttribute('data-task-check'), check.checked);
        return;
      }
      const sel = e.target.closest('[data-status-select]');
      if (sel) {
        const id = sel.getAttribute('data-status-select');
        const t = MH.state.tasks.find(function (x) { return x.id === id; });
        if (!t) return;
        const wasDone = t.status === 'done';
        t.status = sel.value;
        t.completedAt = sel.value === 'done' ? new Date().toISOString() : null;
        t.updatedAt = new Date().toISOString();
        if (sel.value === 'done') MH.maybeCompleteRecurring(t, wasDone);
        MH.save();
        return;
      }
      if (e.target.id === 'task-cat-filter') {
        ui.category = e.target.value;
        refreshContent();
      } else if (e.target.id === 'task-prio-filter') {
        ui.priority = e.target.value;
        refreshContent();
      }
    });
    container.addEventListener('input', function (e) {
      if (e.target.id === 'task-search') {
        ui.search = e.target.value;
        refreshContent();
      }
    });
  }

  views.tasks = { init: bind, render: render };
})();
