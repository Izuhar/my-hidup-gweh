/* my hidup gweh: Modul Target */
(function () {
  'use strict';
  const MH = window.MH;
  const views = (MH.views = MH.views || {});
  const ui = { filter: 'active' };

  function esc(v) { return MH.esc(v); }
  function opts(list, selected) {
    return list.map(function (o) {
      const value = typeof o === 'string' ? o : o.value;
      const label = typeof o === 'string' ? o : o.label;
      return '<option value="' + esc(value) + '"' + (String(value) === String(selected) ? ' selected' : '') + '>' + esc(label) + '</option>';
    }).join('');
  }

  function goalCard(g) {
    const prog = MH.goalProgress(g);
    const tasks = MH.state.tasks.filter(function (t) { return t.goalId === g.id && !t.deletedAt && t.status !== 'archived'; });
    const habits = MH.state.habits.filter(function (h) { return g.linkedHabits.indexOf(h.id) !== -1 && h.status === 'active'; });
    const savings = MH.state.savingGoals.filter(function (s) { return s.goalId === g.id && !s.archived; });
    const overdue = g.targetDate && g.status === 'active' && g.targetDate < MH.today();
    return (
      '<article class="goal-card">' +
        '<div class="goal-top">' +
          '<div><div class="task-meta"><span class="meta-chip">' + esc(g.category) + '</span>' +
            '<span class="meta-chip' + (overdue ? ' chip-danger' : '') + '">' + MH.icon('calendar', 14) + ' ' + (g.targetDate ? (overdue ? 'Lewat ' + MH.formatDate(g.targetDate, 'short') : 'Target ' + MH.formatDate(g.targetDate, 'short')) : 'Tanpa tenggat') + '</span>' +
            (g.status === 'done' ? '<span class="meta-chip chip-brand">Selesai</span>' : '') +
            (g.status === 'archived' ? '<span class="meta-chip">Diarsipkan</span>' : '') +
          '</div>' +
          '<h3 class="goal-title">' + esc(g.title) + '</h3>' +
          (g.description ? '<p class="goal-desc">' + esc(g.description) + '</p>' : '') +
          '</div>' +
          '<div class="row-actions">' +
            '<button type="button" class="icon-btn" data-goal-action="edit" data-id="' + esc(g.id) + '" aria-label="Ubah target ' + esc(g.title) + '">' + MH.icon('edit', 17) + '</button>' +
            (g.status === 'active' ? '<button type="button" class="icon-btn" data-goal-action="done" data-id="' + esc(g.id) + '" aria-label="Tandai target ' + esc(g.title) + ' selesai">' + MH.icon('check', 17) + '</button>' : '') +
            (g.status === 'active' ? '<button type="button" class="icon-btn" data-goal-action="archive" data-id="' + esc(g.id) + '" aria-label="Arsipkan target ' + esc(g.title) + '">' + MH.icon('archive', 17) + '</button>' : '') +
            (g.status !== 'active' ? '<button type="button" class="icon-btn" data-goal-action="reopen" data-id="' + esc(g.id) + '" aria-label="Aktifkan lagi target ' + esc(g.title) + '">' + MH.icon('restore', 17) + '</button>' : '') +
            '<button type="button" class="icon-btn icon-danger" data-goal-action="delete" data-id="' + esc(g.id) + '" aria-label="Hapus target ' + esc(g.title) + '">' + MH.icon('trash', 17) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="goal-progress-wrap">' +
          '<div class="goal-progress-head"><span>' + esc(prog.detail) + '</span><strong>' + prog.percent + '%</strong></div>' +
          '<div class="bar bar-lg" role="img" aria-label="Progres ' + prog.percent + ' persen"><span style="width:' + prog.percent + '%"></span></div>' +
        '</div>' +
        (g.milestones.length ?
          '<div class="detail-block"><h4 class="sub-title">Milestone</h4><ul class="subtask-list">' + g.milestones.map(function (m) {
            return '<li><label class="check-line"><input type="checkbox" data-goal-ms="' + esc(m.id) + '" data-goal-id="' + esc(g.id) + '"' + (m.done ? ' checked' : '') + '><span' + (m.done ? ' class="completed"' : '') + '>' + esc(m.title) + '</span></label></li>';
          }).join('') + '</ul></div>' : '') +
        '<div class="goal-links">' +
          (tasks.length ? '<div class="detail-block"><h4 class="sub-title">Tugas tertaut (' + tasks.length + ')</h4><ul class="link-list">' + tasks.slice(0, 5).map(function (t) {
            return '<li>' + MH.icon(t.status === 'done' ? 'check' : 'clock', 14) + ' <span' + (t.status === 'done' ? ' class="completed"' : '') + '>' + esc(t.title) + '</span></li>';
          }).join('') + (tasks.length > 5 ? '<li class="muted">+' + (tasks.length - 5) + ' tugas lain</li>' : '') + '</ul></div>' : '') +
          (habits.length ? '<div class="detail-block"><h4 class="sub-title">Habit tertaut</h4><ul class="link-list">' + habits.map(function (h) {
            return '<li>' + MH.icon(h.icon, 14) + ' <span>' + esc(h.name) + '</span></li>';
          }).join('') + '</ul></div>' : '') +
          (savings.length ? '<div class="detail-block"><h4 class="sub-title">Target tabungan</h4><ul class="link-list">' + savings.map(function (s) {
            return '<li>' + MH.icon('wallet', 14) + ' <span>' + esc(s.title) + ' (' + MH.pct(s.savedAmount, s.targetAmount) + '%)</span></li>';
          }).join('') + '</ul></div>' : '') +
        '</div>' +
      '</article>'
    );
  }

  function render() {
    const container = document.getElementById('goals-body');
    const actions = document.getElementById('goals-actions');
    if (!container || !actions) return;
    actions.innerHTML = '<button type="button" class="btn btn-primary" data-goal-action="new">' + MH.icon('plus', 16) + ' Target baru</button>';
    const counts = {
      active: MH.state.goals.filter(function (g) { return g.status === 'active'; }).length,
      done: MH.state.goals.filter(function (g) { return g.status === 'done'; }).length,
      archived: MH.state.goals.filter(function (g) { return g.status === 'archived'; }).length
    };
    const list = MH.state.goals.filter(function (g) { return g.status === ui.filter; });
    const chips = [
      { id: 'active', label: 'Aktif (' + counts.active + ')' },
      { id: 'done', label: 'Selesai (' + counts.done + ')' },
      { id: 'archived', label: 'Diarsipkan (' + counts.archived + ')' }
    ];
    let html = '<div class="chip-row" role="group" aria-label="Filter target">' + chips.map(function (c) {
      return '<button type="button" class="chip' + (ui.filter === c.id ? ' is-active' : '') + '" data-goal-action="filter" data-filter="' + c.id + '" aria-pressed="' + (ui.filter === c.id) + '">' + esc(c.label) + '</button>';
    }).join('') + '</div>';
    if (!list.length) {
      const copy = {
        active: ['Belum ada target aktif', 'Tulis satu target yang ingin kamu capai, lalu pecah jadi milestone atau hubungkan ke tugas.'],
        done: ['Belum ada target selesai', 'Target yang kamu tandai selesai akan muncul di sini.'],
        archived: ['Arsip kosong', 'Target yang diarsipkan akan muncul di sini dan bisa diaktifkan lagi.']
      }[ui.filter];
      html += '<div class="empty-state"><span class="empty-icon" aria-hidden="true">' + MH.icon('target', 28) + '</span><h3>' + esc(copy[0]) + '</h3><p>' + esc(copy[1]) + '</p>' + (ui.filter === 'active' ? '<button type="button" class="btn btn-primary" data-goal-action="new">' + MH.icon('plus', 16) + ' Buat target pertama</button>' : '') + '</div>';
    } else {
      html += '<div class="goal-list">' + list.map(goalCard).join('') + '</div>';
    }
    container.innerHTML = html;
  }

  function openGoalModal(existing) {
    const g = existing || { id: '', title: '', description: '', category: 'Pribadi', startDate: MH.today(), targetDate: '', progressMode: 'auto', targetValue: 0, currentValue: 0, unit: '', milestones: [], linkedHabits: [] };
    const isEdit = Boolean(existing);
    let milestones = (g.milestones || []).map(function (m) { return { id: m.id, title: m.title, done: Boolean(m.done) }; });
    const activeHabits = MH.activeHabits();
    const habitChecks = activeHabits.length ? activeHabits.map(function (h) {
      return '<label class="tag-check"><input type="checkbox" name="linkedHabits" value="' + esc(h.id) + '"' + (g.linkedHabits.indexOf(h.id) !== -1 ? ' checked' : '') + '><span>' + esc(h.name) + '</span></label>';
    }).join('') : '<p class="muted small">Belum ada habit aktif untuk ditautkan.</p>';

    function msEditorHtml() {
      return milestones.map(function (m) {
        return '<div class="subtask-edit-row" data-sub-id="' + esc(m.id) + '"><input type="text" class="input" value="' + esc(m.title) + '" data-sub-input maxlength="100" placeholder="Nama milestone" aria-label="Nama milestone"><button type="button" class="icon-btn" data-sub-remove aria-label="Hapus milestone">' + MH.icon('x', 16) + '</button></div>';
      }).join('') + '<button type="button" class="btn btn-ghost btn-sm" data-sub-add>' + MH.icon('plus', 14) + ' Tambah milestone</button>';
    }

    const html =
      '<form id="goal-form" class="form" novalidate>' +
        '<div class="field"><label class="label" for="gf-title">Judul target</label><input class="input" id="gf-title" type="text" maxlength="100" required autofocus value="' + esc(g.title) + '" placeholder="Contoh: Lulus kuliah tepat waktu"><p class="field-error" id="gf-err" hidden>Judul target wajib diisi.</p></div>' +
        '<div class="field"><label class="label" for="gf-desc">Deskripsi dan ukuran keberhasilan</label><textarea class="input" id="gf-desc" rows="2" maxlength="400" placeholder="Apa yang membuat target ini dianggap berhasil?">' + esc(g.description) + '</textarea></div>' +
        '<div class="form-grid">' +
          '<div class="field"><label class="label" for="gf-cat">Kategori</label><select class="input" id="gf-cat">' + opts(MH.GOAL_CATEGORIES, g.category) + '</select></div>' +
          '<div class="field"><label class="label" for="gf-start">Tanggal mulai</label><input class="input" id="gf-start" type="date" value="' + esc(g.startDate) + '"></div>' +
          '<div class="field"><label class="label" for="gf-target-date">Tanggal target</label><input class="input" id="gf-target-date" type="date" value="' + esc(g.targetDate) + '"></div>' +
          '<div class="field"><label class="label" for="gf-mode">Cara hitung progres</label><select class="input" id="gf-mode">' + opts([{ value: 'auto', label: 'Otomatis dari milestone dan tugas' }, { value: 'manual', label: 'Manual dengan angka' }], g.progressMode) + '</select></div>' +
        '</div>' +
        '<div class="form-grid" id="gf-manual-fields"' + (g.progressMode === 'manual' ? '' : ' hidden') + '>' +
          '<div class="field"><label class="label" for="gf-cur">Progres saat ini</label><input class="input" id="gf-cur" type="number" min="0" step="any" value="' + esc(g.currentValue || '') + '" placeholder="0"></div>' +
          '<div class="field"><label class="label" for="gf-target">Target angka</label><input class="input" id="gf-target" type="number" min="0" step="any" value="' + esc(g.targetValue || '') + '" placeholder="100"></div>' +
          '<div class="field"><label class="label" for="gf-unit">Satuan (opsional)</label><input class="input" id="gf-unit" type="text" maxlength="20" value="' + esc(g.unit) + '" placeholder="Contoh: halaman, jam, rupiah"></div>' +
        '</div>' +
        '<div class="field"><span class="label">Milestone</span><div class="subtask-editor" id="goal-ms-editor">' + msEditorHtml() + '</div><p class="muted small">Progres otomatis dihitung dari milestone dan tugas yang tertaut ke target ini.</p></div>' +
        '<fieldset class="field"><legend class="label">Habit yang mendukung target ini</legend><div class="tag-checks">' + habitChecks + '</div></fieldset>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">' + (isEdit ? 'Simpan perubahan' : 'Simpan target') + '</button></div>' +
      '</form>';

    MH.openModal({
      title: isEdit ? 'Ubah target' : 'Target baru',
      html: html,
      wide: true,
      onMount: function (body) {
        const modeSel = body.querySelector('#gf-mode');
        const manualFields = body.querySelector('#gf-manual-fields');
        modeSel.addEventListener('change', function () { manualFields.hidden = modeSel.value !== 'manual'; });
        const editor = body.querySelector('#goal-ms-editor');
        function sync() {
          milestones = Array.prototype.map.call(editor.querySelectorAll('.subtask-edit-row'), function (row) {
            const old = milestones.find(function (m) { return m.id === row.getAttribute('data-sub-id'); });
            return { id: row.getAttribute('data-sub-id'), title: row.querySelector(':scope > input').value.trim(), done: old ? old.done : false };
          });
        }
        editor.addEventListener('click', function (e) {
          if (e.target.closest('[data-sub-add]')) {
            sync();
            const id = MH.uid('ms');
            milestones.push({ id: id, title: '', done: false });
            editor.insertAdjacentHTML('afterbegin', '<div class="subtask-edit-row" data-sub-id="' + id + '"><input type="text" class="input" data-sub-input maxlength="100" placeholder="Nama milestone" aria-label="Nama milestone"><button type="button" class="icon-btn" data-sub-remove aria-label="Hapus milestone">' + MH.icon('x', 16) + '</button></div>');
            const inputs = editor.querySelectorAll('[data-sub-input]');
            if (inputs.length) inputs[inputs.length - 1].focus();
          }
          if (e.target.closest('[data-sub-remove]')) {
            const row = e.target.closest('.subtask-edit-row');
            if (row) row.remove();
          }
        });
        body.querySelector('#goal-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const title = body.querySelector('#gf-title').value.trim();
          if (!title) { body.querySelector('#gf-err').hidden = false; body.querySelector('#gf-title').focus(); return; }
          sync();
          const data = {
            title: title,
            description: body.querySelector('#gf-desc').value.trim(),
            category: body.querySelector('#gf-cat').value,
            startDate: body.querySelector('#gf-start').value || MH.today(),
            targetDate: body.querySelector('#gf-target-date').value,
            progressMode: modeSel.value,
            currentValue: Number(body.querySelector('#gf-cur').value) || 0,
            targetValue: Number(body.querySelector('#gf-target').value) || 0,
            unit: body.querySelector('#gf-unit').value.trim(),
            milestones: milestones.filter(function (m) { return m.title; }),
            linkedHabits: Array.prototype.slice.call(body.querySelectorAll('input[name="linkedHabits"]:checked')).map(function (c) { return c.value; })
          };
          if (isEdit) {
            const t = MH.state.goals.find(function (x) { return x.id === existing.id; });
            if (t) Object.assign(t, data, { updatedAt: new Date().toISOString() });
            MH.toast('Target diperbarui.', 'success');
          } else {
            MH.state.goals.unshift(Object.assign({ id: MH.uid('goal'), status: 'active', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, data));
            MH.toast('Target ditambahkan.', 'success');
          }
          MH.save();
          MH.closeModal();
        });
      }
    });
  }

  function bind() {
    const container = document.getElementById('goals-body');
    const actions = document.getElementById('goals-actions');
    if (!container || !actions) return;
    actions.addEventListener('click', function (e) {
      if (e.target.closest('[data-goal-action="new"]')) openGoalModal(null);
    });
    container.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-goal-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-goal-action');
      const id = btn.getAttribute('data-id');
      if (action === 'new') openGoalModal(null);
      else if (action === 'filter') { ui.filter = btn.getAttribute('data-filter'); render(); }
      else if (action === 'edit') { const g = MH.state.goals.find(function (x) { return x.id === id; }); if (g) openGoalModal(g); }
      else if (action === 'done') {
        const g = MH.state.goals.find(function (x) { return x.id === id; });
        if (g) { g.status = 'done'; g.updatedAt = new Date().toISOString(); MH.save(); MH.toast('Target ditandai selesai.', 'success'); }
      }
      else if (action === 'archive') {
        const g = MH.state.goals.find(function (x) { return x.id === id; });
        if (g) { g.status = 'archived'; g.updatedAt = new Date().toISOString(); MH.save(); MH.toast('Target diarsipkan.', 'success'); }
      }
      else if (action === 'reopen') {
        const g = MH.state.goals.find(function (x) { return x.id === id; });
        if (g) { g.status = 'active'; g.updatedAt = new Date().toISOString(); MH.save(); MH.toast('Target aktif kembali.', 'success'); }
      }
      else if (action === 'delete') {
        const g = MH.state.goals.find(function (x) { return x.id === id; });
        if (!g) return;
        MH.confirm({ title: 'Hapus target?', message: 'Target "' + g.title + '" akan dihapus. Tugas yang tertaut tidak ikut terhapus.', confirmLabel: 'Hapus target', danger: true, onConfirm: function () {
          MH.state.goals = MH.state.goals.filter(function (x) { return x.id !== id; });
          MH.state.tasks.forEach(function (t) { if (t.goalId === id) t.goalId = ''; });
          MH.state.savingGoals.forEach(function (s) { if (s.goalId === id) s.goalId = ''; });
          MH.save();
          MH.toast('Target dihapus.', 'success');
        } });
      }
    });
    container.addEventListener('change', function (e) {
      const cb = e.target.closest('[data-goal-ms]');
      if (!cb) return;
      const g = MH.state.goals.find(function (x) { return x.id === cb.getAttribute('data-goal-id'); });
      if (!g) return;
      const m = g.milestones.find(function (x) { return x.id === cb.getAttribute('data-goal-ms'); });
      if (m) { m.done = cb.checked; g.updatedAt = new Date().toISOString(); MH.save(); }
    });
  }

  views.goals = { init: bind, render: render, newGoal: function () { openGoalModal(null); } };
})();
