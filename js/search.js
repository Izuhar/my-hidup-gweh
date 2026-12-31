/* my hidup gweh: Global Search */
(function () {
  'use strict';
  const MH = window.MH;

  function esc(v) { return MH.esc(v); }

  function runSearch(q, includeMoodText) {
    const query = q.trim().toLowerCase();
    if (!query) return { tasks: [], transactions: [], habits: [], goals: [], moods: [] };

    const tasks = MH.state.tasks.filter(function (t) {
      return !t.deletedAt && t.status !== 'archived' &&
        (t.title.toLowerCase().indexOf(query) !== -1 || (t.notes || '').toLowerCase().indexOf(query) !== -1);
    }).slice(0, 8);

    const transactions = MH.state.transactions.filter(function (t) {
      return (t.note + ' ' + t.category + ' ' + t.account).toLowerCase().indexOf(query) !== -1;
    }).slice(0, 8);

    const habits = MH.state.habits.filter(function (h) {
      return h.status !== 'archived' && h.name.toLowerCase().indexOf(query) !== -1;
    }).slice(0, 6);

    const goals = MH.state.goals.filter(function (g) {
      return g.status !== 'archived' &&
        (g.title.toLowerCase().indexOf(query) !== -1 || (g.description || '').toLowerCase().indexOf(query) !== -1);
    }).slice(0, 6);

    // Mood: tanggal/emotion tags by default; isi jurnal hanya kalau opt-in
    const moods = MH.state.moodEntries.filter(function (m) {
      const tags = (m.emotionTags || []).join(' ') + ' ' + (m.contextTags || []).join(' ');
      const basic = tags.toLowerCase().indexOf(query) !== -1;
      const journal = includeMoodText ? (m.journalText || '').toLowerCase().indexOf(query) !== -1 : false;
      return basic || journal;
    }).slice(0, 4);

    return { tasks: tasks, transactions: transactions, habits: habits, goals: goals, moods: moods };
  }

  function renderResults(results, q) {
    const sections = [];
    const hi = function (text) {
      if (!q) return esc(text);
      const idx = text.toLowerCase().indexOf(q.toLowerCase());
      if (idx === -1) return esc(text);
      return esc(text.slice(0, idx)) + '<mark>' + esc(text.slice(idx, idx + q.length)) + '</mark>' + esc(text.slice(idx + q.length));
    };

    if (results.tasks.length) {
      sections.push(
        '<div class="search-group">' +
          '<p class="search-group-title">' + MH.icon('check', 14) + ' Tugas</p>' +
          '<ul class="search-list">' +
            results.tasks.map(function (t) {
              return '<li><a class="search-item" href="#tasks" data-search-task="' + esc(t.id) + '">' +
                '<span class="search-item-label">' + hi(t.title) + '</span>' +
                (t.dueDate ? '<span class="search-item-meta">' + esc(MH.formatDate(t.dueDate, 'short')) + '</span>' : '') +
              '</a></li>';
            }).join('') +
          '</ul>' +
        '</div>'
      );
    }

    if (results.transactions.length) {
      sections.push(
        '<div class="search-group">' +
          '<p class="search-group-title">' + MH.icon('wallet', 14) + ' Transaksi</p>' +
          '<ul class="search-list">' +
            results.transactions.map(function (t) {
              return '<li><a class="search-item" href="#money" data-search-nav="money">' +
                '<span class="search-item-label">' + hi(t.note || t.category) + '</span>' +
                '<span class="search-item-meta">' + esc(t.type === 'income' ? '+' : '-') + MH.rupiah(t.amount) + ' · ' + esc(MH.formatDate(t.date, 'short')) + '</span>' +
              '</a></li>';
            }).join('') +
          '</ul>' +
        '</div>'
      );
    }

    if (results.habits.length) {
      sections.push(
        '<div class="search-group">' +
          '<p class="search-group-title">' + MH.icon('repeat', 14) + ' Habit</p>' +
          '<ul class="search-list">' +
            results.habits.map(function (h) {
              return '<li><a class="search-item" href="#habits" data-search-nav="habits">' +
                '<span class="search-item-label">' + hi(h.name) + '</span>' +
              '</a></li>';
            }).join('') +
          '</ul>' +
        '</div>'
      );
    }

    if (results.goals.length) {
      sections.push(
        '<div class="search-group">' +
          '<p class="search-group-title">' + MH.icon('target', 14) + ' Target</p>' +
          '<ul class="search-list">' +
            results.goals.map(function (g) {
              return '<li><a class="search-item" href="#goals" data-search-nav="goals">' +
                '<span class="search-item-label">' + hi(g.title) + '</span>' +
              '</a></li>';
            }).join('') +
          '</ul>' +
        '</div>'
      );
    }

    if (results.moods.length) {
      sections.push(
        '<div class="search-group">' +
          '<p class="search-group-title">' + MH.icon('smile', 14) + ' Mood</p>' +
          '<ul class="search-list">' +
            results.moods.map(function (m) {
              const mood = MH.MOODS.find(function (x) { return x.value === m.mood; });
              return '<li><a class="search-item" href="#mood" data-search-nav="mood">' +
                '<span class="search-item-label">' + (mood ? mood.emoji + ' ' : '') + esc(MH.formatDate(m.date, 'short')) + '</span>' +
                ((m.emotionTags || []).length ? '<span class="search-item-meta">' + esc((m.emotionTags || []).join(', ')) + '</span>' : '') +
              '</a></li>';
            }).join('') +
          '</ul>' +
        '</div>'
      );
    }

    if (!sections.length) {
      return '<p class="search-empty">Nggak ada hasil buat <strong>' + esc(q) + '</strong>. Coba kata kunci lain.</p>';
    }

    return sections.join('');
  }

  MH.openSearch = function () {
    const html =
      '<div class="search-modal" id="global-search">' +
        '<div class="search-input-wrap">' +
          MH.icon('search', 18) +
          '<label class="sr-only" for="gs-input">Cari di semua modul</label>' +
          '<input class="input" id="gs-input" type="search" placeholder="Cari tugas, transaksi, habit, target..." autofocus autocomplete="off">' +
        '</div>' +
        '<label class="search-mood-toggle">' +
          '<input type="checkbox" id="gs-mood-text"> Sertakan isi catatan mood (data pribadi, cuma di perangkat ini)' +
        '</label>' +
        '<div id="gs-results" class="search-results"><p class="search-hint">Ketik untuk mulai cari.</p></div>' +
      '</div>';

    MH.openModal({
      title: 'Cari di semua modul',
      html: html,
      wide: true,
      onMount: function (body) {
        const input = body.querySelector('#gs-input');
        const results = body.querySelector('#gs-results');
        const moodToggle = body.querySelector('#gs-mood-text');
        let debounce = null;

        function doSearch() {
          const q = input.value;
          if (!q.trim()) {
            results.innerHTML = '<p class="search-hint">Ketik untuk mulai cari.</p>';
            return;
          }
          const r = runSearch(q, moodToggle && moodToggle.checked);
          results.innerHTML = renderResults(r, q);
        }

        input.addEventListener('input', function () {
          clearTimeout(debounce);
          debounce = setTimeout(doSearch, 180);
        });

        if (moodToggle) moodToggle.addEventListener('change', doSearch);

        results.addEventListener('click', function (e) {
          const a = e.target.closest('[data-search-nav], [data-search-task]');
          if (!a) return;
          // Navigate then highlight the matching task if ID available
          const taskId = a.getAttribute('data-search-task');
          MH.closeModal();
          if (taskId) {
            // Open tasks view; detail panel highlight on next render
            MH._searchHighlightTask = taskId;
            location.hash = '#tasks';
            setTimeout(function () {
              const el = document.querySelector('[data-id="' + taskId + '"]');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                el.classList.add('search-highlight');
                setTimeout(function () { el.classList.remove('search-highlight'); }, 2500);
              }
              delete MH._searchHighlightTask;
            }, 300);
          }
        });
      }
    });
  };
})();
