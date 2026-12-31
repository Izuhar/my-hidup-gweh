/* my hidup gweh: shell, router, tema, quick add, pengingat */
(function () {
  'use strict';
  const MH = window.MH;
  const VIEWS = ['overview', 'tasks', 'money', 'habits', 'mood', 'goals', 'review', 'activities', 'vision', 'settings'];
  const TITLES = {
    overview: 'Ringkasan', tasks: 'Tugas Gweh', money: 'Uang Gweh', habits: 'Habit Gweh',
    mood: 'Mood Gweh', goals: 'Target Gweh', review: 'Review Mingguan', activities: 'Ngapain yh Gweh', vision: 'Vision Gweh', settings: 'Pengaturan'
  };
  const SHORT_TITLES = {
    overview: 'Ringkasan', tasks: 'Tugas', money: 'Uang', habits: 'Habit',
    mood: 'Mood', goals: 'Target', review: 'Review', activities: 'Ngapain', vision: 'Vision', settings: 'Pengaturan'
  };
  let currentView = 'overview';
  let mediaQuery = null;

  /* ---------- Theme ---------- */
  function resolvedTheme() {
    const pref = (MH.state && MH.state.prefs && MH.state.prefs.theme) || 'system';
    if (pref === 'dark') return 'dark';
    if (pref === 'light') return 'light';
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }
  MH.applyTheme = function () {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme());
    root.setAttribute('data-accent', (MH.state && MH.state.prefs && MH.state.prefs.accent) || 'brand');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolvedTheme() === 'dark' ? '#141816' : '#28594F');
  };

  /* ---------- Navigation rendering ---------- */
  function enabled(id) {
    return MH.state.prefs.modulesEnabled[id] !== false;
  }
  function buildSideNav() {
    const nav = document.getElementById('side-nav');
    if (!nav) return;
    nav.innerHTML =
      '<p class="nav-group-label">Ringkasan</p>' +
      '<a class="nav-link" href="#overview" data-nav="overview">' + MH.icon('home', 18) + '<span class="nav-label">Ringkasan</span></a>' +
      '<p class="nav-group-label">Modul</p>' +
      MH.MODULES.filter(function (m) { return enabled(m.id); }).map(function (m) {
        return '<a class="nav-link" href="#' + m.id + '" data-nav="' + m.id + '">' + MH.icon(m.icon, 18) + '<span class="nav-label">' + MH.esc(m.label) + '</span></a>';
      }).join('');
    const settingsLink = document.getElementById('side-settings-link');
    if (settingsLink) settingsLink.innerHTML = MH.icon('settings', 18) + '<span class="nav-label">Pengaturan</span>';

    const sheet = document.getElementById('more-sheet-links');
    if (sheet) {
      const bottomIds = { overview: true, tasks: true, money: true };
      const items = MH.MODULES.filter(function (m) { return !bottomIds[m.id] && enabled(m.id); });
      let html = items.map(function (m) {
        return '<a class="sheet-link" href="#' + m.id + '" data-nav="' + m.id + '" data-close-sheet>' + MH.icon(m.icon, 20) +
          '<span><span class="sheet-link-title">' + MH.esc(m.label) + '</span><span class="sheet-link-desc">' + MH.esc(m.desc) + '</span></span></a>';
      }).join('');
      html += '<a class="sheet-link" href="#settings" data-nav="settings" data-close-sheet>' + MH.icon('settings', 20) +
        '<span><span class="sheet-link-title">Pengaturan</span><span class="sheet-link-desc">Tampilan, format, modul, dan cadangan data.</span></span></a>';
      sheet.innerHTML = html;
    }
    const bottom = document.querySelectorAll('.bottom-nav [data-nav]');
    bottom.forEach(function (a) {
      const id = a.getAttribute('data-nav');
      a.hidden = !enabled(id);
    });
    const avatar = document.getElementById('avatar-btn');
    if (avatar && MH.initials) avatar.textContent = MH.initials(MH.state.profile.name);
  }

  function updateActiveNav() {
    document.querySelectorAll('[data-nav]').forEach(function (el) {
      const id = el.getAttribute('data-nav');
      const active = id === currentView;
      if (el.classList.contains('nav-link') || el.classList.contains('bottom-link')) {
        el.classList.toggle('is-active', active);
      }
      if (active) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
    const moreBtn = document.getElementById('open-more');
    if (moreBtn) {
      const inMore = ['habits', 'mood', 'goals', 'review', 'activities', 'vision', 'settings'].indexOf(currentView) !== -1;
      moreBtn.classList.toggle('is-active', inMore);
    }
  }

  function refreshShell() {
    buildSideNav();
    updateActiveNav();
  }

  /* ---------- Routing ---------- */
  function parseHash() {
    const raw = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return VIEWS.indexOf(raw) !== -1 ? raw : 'overview';
  }

  function renderCurrent() {
    const view = MH.views && MH.views[currentView];
    if (view && typeof view.render === 'function') view.render();
  }

  function handleRoute(focus) {
    let view = parseHash();
    if (view !== 'overview' && view !== 'settings' && !enabled(view)) {
      view = 'overview';
      if (location.hash !== '#overview') {
        history.replaceState(null, '', '#overview');
      }
    }
    currentView = view;
    document.querySelectorAll('section.view').forEach(function (sec) {
      const isCurrent = sec.getAttribute('data-view') === view;
      sec.hidden = !isCurrent;
    });
    document.title = TITLES[view] + ' - my hidup gweh';
    const ctx = document.getElementById('topbar-context');
    if (ctx) ctx.textContent = SHORT_TITLES[view];
    updateActiveNav();
    MH.closeSheet();
    renderCurrent();
    if (focus) {
      const main = document.getElementById('main-content');
      if (main) {
        try { main.focus({ preventScroll: true }); } catch (e) { main.focus(); }
      }
      window.scrollTo(0, 0);
    }
  }

  /* ---------- Quick add ---------- */
  function openQuickAdd(defaultType) {
    const activeGoals = (MH.state.goals || []).filter(function (g) { return g.status === 'active'; });
    const goalOptions = '<option value="">Tidak ditautkan</option>' + activeGoals.map(function (g) {
      return '<option value="' + MH.esc(g.id) + '">' + MH.esc(g.title) + '</option>';
    }).join('');
    const html =
      '<form id="qa-form" class="form" novalidate>' +
        '<div class="field"><label class="label" for="qa-type">Jenis catatan</label>' +
          '<select class="input" id="qa-type">' +
            '<option value="task">Tugas</option>' +
            '<option value="expense">Pengeluaran</option>' +
            '<option value="income">Pemasukan</option>' +
            '<option value="habit">Habit</option>' +
            '<option value="goal">Target</option>' +
            '<option value="mood">Mood</option>' +
            '<option value="note">Catatan</option>' +
          '</select></div>' +
        '<div data-qa-group="task">' +
          '<div class="field"><label class="label" for="qa-title">Judul tugas</label><input class="input" id="qa-title" type="text" maxlength="100" placeholder="Contoh: Bayar tagihan listrik"></div>' +
          '<div class="form-grid">' +
            '<div class="field"><label class="label" for="qa-due">Tenggat</label><input class="input" id="qa-due" type="date" value="' + MH.today() + '"></div>' +
            '<div class="field"><label class="label" for="qa-prio">Prioritas</label><select class="input" id="qa-prio">' +
              MH.PRIORITIES.map(function (p) { return '<option value="' + p.value + '"' + (p.value === 'medium' ? ' selected' : '') + '>' + p.label + '</option>'; }).join('') +
            '</select></div>' +
          '</div>' +
          '<div class="field"><label class="label" for="qa-task-goal">Tautkan ke target</label><select class="input" id="qa-task-goal">' + goalOptions + '</select><p class="muted small">Tugas tertaut ikut menghitung progres target.</p></div>' +
        '</div>' +
        '<div data-qa-group="expense income" hidden>' +
          '<div class="field"><label class="label" for="qa-amount">Nominal (Rp)</label><input class="input" id="qa-amount" type="text" inputmode="numeric" maxlength="15" placeholder="25000"></div>' +
          '<fieldset class="field"><legend class="label">Kategori</legend><div class="chip-row" id="qa-cat-chips"></div></fieldset>' +
          '<div class="form-grid">' +
            '<div class="field"><label class="label" for="qa-date">Tanggal</label><input class="input" id="qa-date" type="date" value="' + MH.today() + '"></div>' +
            '<div class="field"><label class="label" for="qa-note">Catatan</label><input class="input" id="qa-note" type="text" maxlength="80" placeholder="Contoh: Kopi pagi"></div>' +
          '</div>' +
        '</div>' +
        '<div data-qa-group="habit" hidden>' +
          '<div class="form-grid">' +
            '<div class="field"><label class="label" for="qa-habit-name">Nama habit</label><input class="input" id="qa-habit-name" type="text" maxlength="60" placeholder="Contoh: Jalan pagi"></div>' +
            '<div class="field"><label class="label" for="qa-habit-target">Target per minggu</label><input class="input" id="qa-habit-target" type="number" min="1" max="14" value="3"></div>' +
          '</div>' +
          '<div class="field"><label class="label" for="qa-habit-goal">Tautkan sebagai habit pendukung</label><select class="input" id="qa-habit-goal"><option value="">Tidak ditautkan</option>' + activeGoals.map(function (g) { return '<option value="' + MH.esc(g.id) + '">' + MH.esc(g.title) + '</option>'; }).join('') + '</select></div>' +
        '</div>' +
        '<div data-qa-group="goal" hidden>' +
          '<div class="field"><label class="label" for="qa-goal-title">Judul target</label><input class="input" id="qa-goal-title" type="text" maxlength="100" placeholder="Contoh: Selesai skripsi"></div>' +
          '<div class="field"><label class="label" for="qa-goal-date">Tanggal target (opsional)</label><input class="input" id="qa-goal-date" type="date"></div>' +
        '</div>' +
        '<div data-qa-group="mood" hidden><div class="field"><label class="label" for="qa-mood">Mood hari ini</label><select class="input" id="qa-mood">' + MH.MOODS.map(function (m) { return '<option value="' + MH.esc(m.value) + '">' + MH.esc(m.emoji + ' ' + m.label) + '</option>'; }).join('') + '</select></div><div class="field"><label class="label" for="qa-mood-note">Catatan singkat (opsional)</label><input class="input" id="qa-mood-note" maxlength="160" placeholder="Apa yang lagi terasa?"></div></div>' +
        '<div data-qa-group="note" hidden><div class="field"><label class="label" for="qa-note-text">Isi catatan</label><textarea class="input" id="qa-note-text" rows="4" maxlength="500" placeholder="Tulis yang ingin kamu ingat..."></textarea><p class="muted small">Catatan disimpan di browser ini dan bisa ikut backup JSON.</p></div></div>' +
        '<p class="field-error" id="qa-err" hidden>Lengkapi isian yang wajib dulu.</p>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button>' +
          '<button type="submit" class="btn btn-primary" id="qa-submit">Simpan</button></div>' +
      '</form>';
    MH.openModal({
      title: 'Tambah cepat',
      html: html,
      onMount: function (body) {
        const typeSel = body.querySelector('#qa-type');
        const chipsWrap = body.querySelector('#qa-cat-chips');
        const selectedCat = {
          expense: (MH.state.categories.expense || [])[0] || '',
          income: (MH.state.categories.income || [])[0] || ''
        };
        function selectedType() {
          return typeSel.value === 'income' ? 'income' : 'expense';
        }
        function renderCatChips(type) {
          const list = MH.state.categories[type] || [];
          if (list.indexOf(selectedCat[type]) === -1) selectedCat[type] = list[0] || '';
          chipsWrap.innerHTML = list.map(function (c) {
            const on = c === selectedCat[type];
            return '<button type="button" class="chip' + (on ? ' is-active' : '') + '" data-qa-cat="' + MH.esc(c) + '" aria-pressed="' + on + '">' + MH.esc(c) + '</button>';
          }).join('');
        }
        chipsWrap.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-qa-cat]');
          if (!btn) return;
          selectedCat[selectedType()] = btn.getAttribute('data-qa-cat');
          chipsWrap.querySelectorAll('[data-qa-cat]').forEach(function (b) {
            const on = b === btn;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        });
        function syncGroups() {
          const v = typeSel.value;
          body.querySelectorAll('[data-qa-group]').forEach(function (g) {
            g.hidden = g.getAttribute('data-qa-group').split(' ').indexOf(v) === -1;
          });
          if (v === 'expense' || v === 'income') renderCatChips(v);
          const first = body.querySelector('[data-qa-group]:not([hidden]) input');
          if (first) try { first.focus(); } catch (e) { /* ignore */ }
        }
        syncGroups();
        if (defaultType) {
          typeSel.value = defaultType;
          syncGroups();
        }
        body.querySelector('#qa-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const err = body.querySelector('#qa-err');
          const type = typeSel.value;
          const now = new Date().toISOString();
          err.hidden = true;
          if (type === 'mood') {
            const moodValue = body.querySelector('#qa-mood').value;
            const moodNote = body.querySelector('#qa-mood-note').value.trim();
            let entry = MH.state.moodEntries.find(function (m) { return m.date === MH.today(); });
            if (entry) {
              entry.mood = moodValue;
              if (moodNote) entry.journalText = moodNote;
            } else {
              MH.state.moodEntries.unshift({ id: MH.uid('mood'), date: MH.today(), mood: moodValue, emotionTags: [], contextTags: [], journalText: moodNote, createdAt: now });
            }
            MH.closeModal();
            MH.save();
            MH.toast('Mood hari ini tersimpan.', 'success');
            return;
          }
          if (type === 'task') {
            const title = body.querySelector('#qa-title').value.trim();
            if (!title) { err.hidden = false; return; }
            MH.state.tasks.unshift({
              id: MH.uid('task'), title: title, description: '', category: 'Pribadi',
              priority: body.querySelector('#qa-prio').value, status: 'todo',
              dueDate: body.querySelector('#qa-due').value, reminderAt: '', recurrence: 'none', recurrenceParent: '', recurrenceDay: 0,
              goalId: body.querySelector('#qa-task-goal').value || '', notes: '', subtasks: [], createdAt: now, updatedAt: now, completedAt: null, deletedAt: null
            });
            MH.closeModal();
            MH.save();
            MH.toast('Mantap, tugas udah gweh catat.', 'success');
          } else if (type === 'expense' || type === 'income') {
            const amount = MH.parseAmount(body.querySelector('#qa-amount').value);
            if (!amount || amount <= 0) { err.hidden = false; return; }
            MH.state.transactions.unshift({
              id: MH.uid('tx'), type: type, amount: Math.round(amount),
              category: selectedCat[type] || (MH.state.categories[type] || [])[0] || 'Lainnya',
              account: '', note: body.querySelector('#qa-note').value.trim(),
              date: body.querySelector('#qa-date').value || MH.today(), createdAt: now
            });
            MH.closeModal();
            MH.save();
            MH.toast(type === 'income' ? 'Mantap, duit masuk udah gweh catat.' : 'Sip, pengeluaran udah gweh catat.', 'success');
          } else if (type === 'habit') {
            const name = body.querySelector('#qa-habit-name').value.trim();
            if (!name) { err.hidden = false; return; }
            const target = MH.clamp(Math.round(Number(body.querySelector('#qa-habit-target').value) || 3), 1, 14);
            const habitId = MH.uid('habit');
            MH.state.habits.unshift({
              id: habitId, name: name, icon: 'leaf', color: 'mint', category: 'Pribadi',
              targetCount: target, activeDays: [1, 2, 3, 4, 5, 6, 0], reminderTime: '', note: '',
              status: 'active', createdAt: now
            });
            const linkedGoalId = body.querySelector('#qa-habit-goal').value;
            const linkedGoal = activeGoals.find(function (g) { return g.id === linkedGoalId; });
            if (linkedGoal && linkedGoal.linkedHabits.indexOf(habitId) === -1) linkedGoal.linkedHabits.push(habitId);
            MH.closeModal();
            MH.save();
            MH.toast(linkedGoal ? 'Habit dibuat dan ditautkan ke target.' : 'Habit udah gweh tambahin nih.', 'success');
          } else if (type === 'goal') {
            const title = body.querySelector('#qa-goal-title').value.trim();
            if (!title) { err.hidden = false; return; }
            MH.state.goals.unshift({
              id: MH.uid('goal'), title: title, description: '', category: 'Pribadi',
              startDate: MH.today(), targetDate: body.querySelector('#qa-goal-date').value || '',
              progressMode: 'auto', currentValue: 0, targetValue: 0, unit: '',
              status: 'active', milestones: [], linkedHabits: [], createdAt: now, updatedAt: now
            });
            MH.closeModal();
            MH.save();
            MH.toast('Target baru udah gweh catat ya.', 'success');
          } else if (type === 'note') {
            const text = body.querySelector('#qa-note-text').value.trim();
            if (!text) { err.hidden = false; return; }
            MH.state.quickNotes.unshift({ id: MH.uid('note'), text: text, date: MH.today(), createdAt: now, updatedAt: now });
            MH.closeModal();
            MH.save();
            MH.toast('Catatan tersimpan di browser ini.', 'success');
          }
        });
      }
    });
  }

  /* ---------- Reminders (in-app + OS notification) ---------- */
  const remindedTasks = {};
  const remindedHabits = {};

  function osNotify(title, body, tag) {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    try {
      new Notification(title, { body: body, tag: tag, icon: './icons/icon-192.png' });
    } catch (e) {
      // beberapa browser blokir new Notification() di non-service-worker context – abaikan
    }
  }

  MH.requestNotifPermission = function (cb) {
    if (!('Notification' in window)) { if (cb) cb('unsupported'); return; }
    if (Notification.permission === 'granted') { if (cb) cb('granted'); return; }
    if (Notification.permission === 'denied') { if (cb) cb('denied'); return; }
    Notification.requestPermission().then(function (result) { if (cb) cb(result); });
  };

  MH.notifPermission = function () {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission;
  };

  function checkReminders() {
    if (!MH.state) return;
    const nowKey = MH.today() + 'T' + MH.nowTime();
    const today = MH.today();
    const timeNow = MH.nowTime();
    if (MH.state.prefs.notifications.taskReminder) {
      MH.state.tasks.forEach(function (t) {
        if (!t.reminderAt || t.deletedAt || t.status === 'done' || remindedTasks[t.id]) return;
        if (t.reminderAt <= nowKey) {
          remindedTasks[t.id] = true;
          MH.toast('Pengingat tugas: ' + t.title, 'warning');
          osNotify('my hidup gweh', 'Pengingat tugas: ' + t.title, 'task-' + t.id);
        }
      });
    }
    if (MH.state.prefs.notifications.habitReminder) {
      MH.activeHabits().forEach(function (h) {
        if (!h.reminderTime) return;
        const key = h.id + '|' + today;
        if (remindedHabits[key]) return;
        if (h.reminderTime <= timeNow && !MH.isHabitDone(h.id, today)) {
          remindedHabits[key] = true;
          MH.toast('Pengingat habit: ' + h.name + ' belum tercatat hari ini.', 'warning');
          osNotify('my hidup gweh', h.name + ' belum tercatat hari ini.', 'habit-' + h.id);
        }
      });
    }
  }

  /* ---------- Network status ---------- */
  function updateNet() {
    const el = document.getElementById('net-status');
    if (!el) return;
    const online = navigator.onLine !== false;
    el.textContent = online ? 'Internet aktif' : 'Offline';
    el.title = online ? 'Koneksi internet aktif. Data aplikasi tetap disimpan lokal dan tidak disinkronkan ke cloud.' : 'Tidak ada koneksi internet. Data aplikasi tetap disimpan lokal di browser ini.';
    el.setAttribute('aria-label', el.title);
    el.classList.toggle('is-offline', !online);
  }

  /* ---------- Init ---------- */
  function init() {
    MH.state = MH.load();
    MH.applyTheme();
    if (window.matchMedia) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const onScheme = function () {
        if (MH.state.prefs.theme === 'system') MH.applyTheme();
      };
      if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', onScheme);
      else if (mediaQuery.addListener) mediaQuery.addListener(onScheme);
    }
    Object.keys(MH.views || {}).forEach(function (k) {
      if (MH.views[k] && typeof MH.views[k].init === 'function') MH.views[k].init();
    });
    refreshShell();

    document.addEventListener('mh:change', function () {
      MH.applyTheme();
      refreshShell();
      if (currentView !== 'settings' && currentView !== 'overview' && !enabled(currentView)) {
        handleRoute(false);
      } else {
        renderCurrent();
      }
    });
    document.addEventListener('mh:state-replaced', function () {
      MH.applyTheme();
      refreshShell();
      handleRoute(false);
    });

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-action="quick-add"]')) openQuickAdd();
      if (e.target.closest('[data-action="open-quick-add-note"]')) openQuickAdd('note');
      if (e.target.closest('[data-action="open-search"]')) {
        if (typeof MH.openSearch === 'function') MH.openSearch();
      }
      if (e.target.closest('[data-action="open-report"]')) {
        if (typeof MH.openMonthlyReport === 'function') MH.openMonthlyReport();
      }
      const moreBtn = e.target.closest('#open-more');
      if (moreBtn) MH.openSheet();
      const avatar = e.target.closest('#avatar-btn');
      if (avatar) location.hash = '#settings';
      if (e.target.closest('#sidebar-bug-btn')) MH.openBugModal();
      if (e.target.closest('#sidebar-feedback-btn')) MH.openFeedbackModal();
    });
    const sheet = document.getElementById('more-sheet');
    if (sheet) {
      sheet.addEventListener('click', function (e) {
        if (e.target.closest('a[href]')) MH.closeSheet();
      });
    }
    window.addEventListener('hashchange', function () { handleRoute(true); });
    window.addEventListener('online', updateNet);
    window.addEventListener('offline', updateNet);
    updateNet();

    handleRoute(false);
    setTimeout(checkReminders, 1200);
    setInterval(checkReminders, 30000);

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./service-worker.js').then(function (reg) {
          // Pantau SW baru yang menunggu untuk aktif
          function checkWaiting(r) {
            if (r.waiting) {
              MH.toast('Ada versi baru. Muat ulang untuk update.', 'warning');
              var el = document.getElementById('sw-update-btn');
              if (!el) {
                el = document.createElement('button');
                el.id = 'sw-update-btn';
                el.className = 'sw-update-bar';
                el.textContent = 'Versi baru tersedia — klik untuk muat ulang';
                el.addEventListener('click', function () {
                  r.waiting.postMessage({ type: 'SKIP_WAITING' });
                });
                document.body.appendChild(el);
              }
            }
          }
          checkWaiting(reg);
          reg.addEventListener('updatefound', function () {
            var newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', function () {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                checkWaiting(reg);
              }
            });
          });
          navigator.serviceWorker.addEventListener('controllerchange', function () {
            window.location.reload();
          });
        }).catch(function (err) {
          console.warn('[my hidup gweh] Service worker gagal didaftarkan:', err);
        });
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
