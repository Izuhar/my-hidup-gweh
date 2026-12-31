/* my hidup gweh: Modul Pengaturan */
(function () {
  'use strict';
  const MH = window.MH;
  const views = (MH.views = MH.views || {});
  const ACCENT_KEYS = ['brand', 'blue', 'plum', 'clay'];

  function esc(v) { return MH.esc(v); }
  function opts(list, selected) {
    return list.map(function (o) {
      return '<option value="' + esc(o.value) + '"' + (String(o.value) === String(selected) ? ' selected' : '') + '>' + esc(o.label) + '</option>';
    }).join('');
  }
  function initials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'MH';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  MH.initials = initials;

  function storageSize() {
    try {
      const raw = localStorage.getItem('my_hidup_gweh_state') || '';
      const kb = (new Blob([raw]).size / 1024).toFixed(1);
      return kb.replace('.', ',') + ' KB';
    } catch (e) { return 'tidak diketahui'; }
  }

  function toggleRow(id, checked, label, desc) {
    return '<label class="switch-row" for="' + id + '"><span class="switch-text"><span class="switch-label">' + esc(label) + '</span>' + (desc ? '<span class="muted small">' + esc(desc) + '</span>' : '') + '</span>' +
      '<input class="switch-input" type="checkbox" id="' + id + '"' + (checked ? ' checked' : '') + '><span class="switch-ui" aria-hidden="true"></span></label>';
  }

  function render() {
    const container = document.getElementById('settings-body');
    if (!container) return;
    const s = MH.state;
    const p = s.prefs;
    const html =
      '<div class="settings-grid">' +

        '<section class="card" aria-labelledby="set-profile"><h2 class="card-title" id="set-profile">Profil</h2>' +
          '<p class="muted small">Nama ini hanya dipakai untuk sapaan dan inisial di perangkat ini.</p>' +
          '<form id="set-profile-form" class="inline-add" novalidate>' +
            '<label class="sr-only" for="set-name">Nama panggilan</label>' +
            '<input class="input" id="set-name" type="text" maxlength="40" value="' + esc(s.profile.name) + '" placeholder="Contoh: Izhhar">' +
            '<button type="submit" class="btn btn-primary btn-sm">Simpan nama</button>' +
          '</form>' +
        '</section>' +

        '<section class="card" aria-labelledby="set-theme"><h2 class="card-title" id="set-theme">Tampilan</h2>' +
          '<fieldset class="field"><legend class="label">Tema</legend><div class="theme-choices">' +
            [{ v: 'light', l: 'Terang', ic: 'sun' }, { v: 'dark', l: 'Gelap', ic: 'moon' }, { v: 'system', l: 'Ikuti sistem', ic: 'monitor' }].map(function (t) {
              return '<label class="theme-choice"><input type="radio" name="theme" value="' + t.v + '"' + (p.theme === t.v ? ' checked' : '') + '><span class="theme-choice-box">' + MH.icon(t.ic, 18) + '<span>' + t.l + '</span></span></label>';
            }).join('') +
          '</div></fieldset>' +
          '<fieldset class="field"><legend class="label">Warna aksen</legend><div class="accent-choices">' +
            MH.ACCENTS.map(function (a) {
              return '<label class="color-choice"><input type="radio" name="accent" value="' + a.value + '"' + (p.accent === a.value ? ' checked' : '') + '><span class="color-swatch accent-swatch acc-' + a.value + '"></span><span>' + esc(a.label) + '</span></label>';
            }).join('') +
          '</div></fieldset>' +
        '</section>' +

        '<section class="card" aria-labelledby="set-format"><h2 class="card-title" id="set-format">Format tanggal dan angka</h2>' +
          '<div class="form-grid">' +
            '<div class="field"><label class="label" for="set-week">Awal minggu</label><select class="input" id="set-week">' +
              opts([{ value: 1, label: 'Senin' }, { value: 0, label: 'Minggu' }, { value: 6, label: 'Sabtu' }], p.weekStartDay) + '</select></div>' +
            '<div class="field"><label class="label" for="set-datefmt">Format tanggal</label><select class="input" id="set-datefmt">' +
              opts([{ value: 'long', label: 'Panjang, contoh: ' + MH.formatDate('2026-12-30', 'long') }, { value: 'short', label: 'Singkat, contoh: ' + MH.formatDate('2026-12-30', 'short') }, { value: 'iso', label: 'ISO, contoh: 2026-12-30' }], p.dateFormat) + '</select></div>' +
            '<div class="field"><label class="label" for="set-currency">Mata uang</label><select class="input" id="set-currency">' +
              opts([{ value: 'IDR', label: 'Rupiah (Rp)' }, { value: 'USD', label: 'Dolar AS ($)' }, { value: 'SGD', label: 'Dolar Singapura (S$)' }], p.currency) + '</select>' +
              '<p class="muted small">Hanya mengganti simbol tampilan, tanpa konversi kurs.</p></div>' +
          '</div>' +
        '</section>' +

        '<section class="card" aria-labelledby="set-dash"><h2 class="card-title" id="set-dash">Widget ringkasan</h2>' +
          '<p class="muted small">Pilih bagian yang ingin tampil di halaman Ringkasan.</p>' +
          toggleRow('w-stats', p.dashboardWidgets.stats, 'Statistik hari ini', 'Tugas hari ini, anggaran tersisa, dan progres habit.') +
          toggleRow('w-agenda', p.dashboardWidgets.agenda, 'Agenda hari ini', 'Daftar tugas dengan tenggat hari ini atau terlambat.') +
          toggleRow('w-money', p.dashboardWidgets.money, 'Saldo dan anggaran', 'Ringkasan bulan berjalan dan panduan belanja harian.') +
          toggleRow('w-habits', p.dashboardWidgets.habits, 'Habit hari ini', 'Centang habit yang sedang aktif.') +
          toggleRow('w-mood', p.dashboardWidgets.mood, 'Check-in mood', 'Form mood cepat untuk hari ini.') +
          toggleRow('w-goals', p.dashboardWidgets.goals, 'Target berjalan', 'Target aktif beserta progresnya.') +
          toggleRow('w-recommendations', p.dashboardWidgets.recommendations !== false, 'Ide aktivitas', 'Rekomendasi dari batasan yang kamu simpan di Ngapain yh Gweh.') +
          toggleRow('w-notes', p.dashboardWidgets.notes !== false, 'Catatan cepat', 'Catatan terbaru dan tombol untuk menulis tanpa pindah halaman.') +
        '</section>' +

        '<section class="card" aria-labelledby="set-notif"><h2 class="card-title" id="set-notif">Pengingat</h2>' +
          '<p class="muted small">Pengingat muncul sebagai toast di dalam aplikasi. Kalau kamu izinkan notifikasi browser, pengingat juga muncul sebagai notifikasi OS meski tab tidak aktif.</p>' +
          '<div id="set-notif-perm"></div>' +
          toggleRow('n-task', p.notifications.taskReminder, 'Pengingat tugas', 'Saat waktu pengingat tugas tiba.') +
          toggleRow('n-habit', p.notifications.habitReminder, 'Pengingat habit', 'Saat jam pengingat habit tiba dan belum tercatat.') +
          toggleRow('n-budget', p.notifications.budgetAlert, 'Peringatan anggaran', 'Tampilkan peringatan saat pengeluaran mendekati anggaran.') +
        '</section>' +

        '<section class="card" aria-labelledby="set-modules"><h2 class="card-title" id="set-modules">Modul aktif</h2>' +
          '<p class="muted small">Nonaktifkan modul yang tidak ingin kamu lihat. Datanya tetap aman di perangkat.</p>' +
          MH.MODULES.map(function (m) {
            return toggleRow('mod-' + m.id, p.modulesEnabled[m.id] !== false, m.label, m.desc);
          }).join('') +
        '</section>' +

        '<section class="card" aria-labelledby="set-data"><h2 class="card-title" id="set-data">Data dan cadangan</h2>' +
          '<div class="info-box"><p><strong>Penyimpanan:</strong> tugas, transaksi, mood, habit, target, dan catatan disimpan di browser ini. Biasanya tetap ada setelah browser ditutup selama data situs tidak dihapus atau profil browser tidak direset.</p>' +
          '<p><strong>Sinkronisasi:</strong> status “Internet aktif” hanya menunjukkan koneksi. Data tidak dikirim atau disinkronkan ke cloud. Browser lain atau HP lain tidak otomatis melihat data ini.</p>' +
          '<p><strong>Pindah perangkat:</strong> unduh cadangan JSON di bawah, lalu impor file itu di browser/perangkat baru. Foto Vision Board disimpan terpisah di perangkat dan belum termasuk dalam file JSON.</p>' +
          '<p><strong>Ukuran data tersimpan:</strong> ' + esc(storageSize()) + '.</p></div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn btn-secondary" id="set-export">' + MH.icon('download', 16) + ' Ekspor cadangan JSON</button>' +
            '<button type="button" class="btn btn-secondary" id="set-import-btn">' + MH.icon('upload', 16) + ' Impor cadangan</button>' +
            '<input type="file" id="set-import-file" accept="application/json,.json" class="sr-only">' +
            '<button type="button" class="btn btn-danger" id="set-reset">' + MH.icon('trash', 16) + ' Hapus semua data</button>' +
          '</div>' +
          '<div class="btn-row" style="margin-top:0.75rem">' +
            '<button type="button" class="btn btn-secondary" id="set-bug">' + MH.icon('bug', 16) + ' Report a Bug</button>' +
            '<button type="button" class="btn btn-secondary" id="set-feedback">' + MH.icon('message', 16) + ' Give Feedback</button>' +
          '</div>' +
          '<div class="info-box"><p><strong>Catatan penyimpanan:</strong> gunakan ekspor cadangan sebelum membersihkan data browser. Impor cadangan akan mengganti data yang sedang ada di perangkat ini.</p></div>' +
        '</section>' +

      '</div>';
    container.innerHTML = html;

    // Profile
    container.querySelector('#set-profile-form').addEventListener('submit', function (e) {
      e.preventDefault();
      s.profile.name = container.querySelector('#set-name').value.trim();
      MH.save();
      MH.toast('Nama panggilan udah kesimpen, bosqu.', 'success');
    });

    // Theme radios
    container.querySelectorAll('input[name="theme"]').forEach(function (r) {
      r.addEventListener('change', function () {
        p.theme = r.value;
        MH.applyTheme();
        MH.save();
        MH.toast('Tema diperbarui.', 'success');
      });
    });
    container.querySelectorAll('input[name="accent"]').forEach(function (r) {
      r.addEventListener('change', function () {
        p.accent = r.value;
        MH.applyTheme();
        MH.save();
        MH.toast('Warna aksen diperbarui.', 'success');
      });
    });

    container.querySelector('#set-week').addEventListener('change', function (e) {
      p.weekStartDay = Number(e.target.value);
      MH.save();
      MH.toast('Awal minggu diperbarui.', 'success');
    });
    container.querySelector('#set-datefmt').addEventListener('change', function (e) {
      p.dateFormat = e.target.value;
      MH.save();
      MH.toast('Format tanggal diperbarui.', 'success');
    });
    container.querySelector('#set-currency').addEventListener('change', function (e) {
      p.currency = e.target.value;
      MH.save();
      MH.toast('Mata uang tampilan diperbarui.', 'success');
    });

    // Dashboard widgets
    const widgetMap = { 'w-stats': 'stats', 'w-agenda': 'agenda', 'w-money': 'money', 'w-habits': 'habits', 'w-mood': 'mood', 'w-goals': 'goals', 'w-recommendations': 'recommendations', 'w-notes': 'notes' };
    Object.keys(widgetMap).forEach(function (id) {
      const el = container.querySelector('#' + id);
      if (el) el.addEventListener('change', function () { p.dashboardWidgets[widgetMap[id]] = el.checked; MH.save(); });
    });

    // Notifications
    // Render permission button
    var permEl = container.querySelector('#set-notif-perm');
    function renderPermBtn() {
      if (!permEl) return;
      var perm = MH.notifPermission ? MH.notifPermission() : 'unsupported';
      if (perm === 'unsupported') {
        permEl.innerHTML = '<p class="muted small" style="margin:0.5rem 0">Browser ini tidak mendukung notifikasi OS.</p>';
      } else if (perm === 'granted') {
        permEl.innerHTML = '<p class="muted small" style="margin:0.5rem 0;color:var(--color-brand)">Notifikasi OS sudah diizinkan. Pengingat akan muncul meski tab tidak aktif.</p>';
      } else if (perm === 'denied') {
        permEl.innerHTML = '<p class="muted small" style="margin:0.5rem 0;color:var(--color-danger)">Notifikasi OS ditolak browser. Aktifkan izin notifikasi untuk situs ini di pengaturan browser.</p>';
      } else {
        permEl.innerHTML = '<button type="button" class="btn btn-secondary btn-sm" id="set-notif-req">Izinkan notifikasi OS</button> <span class="muted small">supaya pengingat muncul meski tab tidak aktif</span>';
        var reqBtn = permEl.querySelector('#set-notif-req');
        if (reqBtn) reqBtn.addEventListener('click', function () {
          MH.requestNotifPermission(function (result) {
            if (result === 'granted') MH.toast('Notifikasi OS diizinkan.', 'success');
            else if (result === 'denied') MH.toast('Notifikasi OS ditolak. Aktifkan di pengaturan browser.', 'warning');
            renderPermBtn();
          });
        });
      }
    }
    renderPermBtn();

    const notifMap = { 'n-task': 'taskReminder', 'n-habit': 'habitReminder', 'n-budget': 'budgetAlert' };
    Object.keys(notifMap).forEach(function (id) {
      const el = container.querySelector('#' + id);
      if (el) el.addEventListener('change', function () { p.notifications[notifMap[id]] = el.checked; MH.save(); });
    });

    // Modules
    MH.MODULES.forEach(function (m) {
      const el = container.querySelector('#mod-' + m.id);
      if (el) el.addEventListener('change', function () {
        p.modulesEnabled[m.id] = el.checked;
        MH.save();
        MH.toast(m.label + (el.checked ? ' diaktifkan.' : ' dinonaktifkan.'), 'success');
      });
    });

    // Export — backup v2 dengan envelope
    container.querySelector('#set-export').addEventListener('click', function () {
      var s = MH.state;
      var payload = {
        app: 'my hidup gweh',
        backupVersion: 2,
        schemaVersion: s.schemaVersion || 7,
        exportedAt: new Date().toISOString(),
        includes: ['profile', 'tasks', 'transactions', 'budgets', 'savingGoals', 'wallets', 'habits', 'habitLogs', 'habitSkips', 'moodEntries', 'goals', 'weeklyReviews', 'activityPrefs', 'activityWishlist', 'activityHistory', 'visionBoards', 'quickNotes', 'categories', 'prefs'],
        data: {
          profile: s.profile,
          tasks: s.tasks,
          transactions: s.transactions,
          budgets: s.budgets,
          savingGoals: s.savingGoals,
          wallets: s.wallets,
          habits: s.habits,
          habitLogs: s.habitLogs,
          habitSkips: s.habitSkips,
          moodEntries: s.moodEntries,
          goals: s.goals,
          weeklyReviews: s.weeklyReviews,
          activityPrefs: s.activityPrefs,
          activityWishlist: s.activityWishlist,
          activityHistory: s.activityHistory,
          visionBoards: s.visionBoards,
          quickNotes: s.quickNotes,
          categories: s.categories,
          prefs: s.prefs
        }
      };
      MH.downloadFile('my-hidup-gweh-backup-' + MH.today() + '.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
      MH.toast('Cadangan JSON v2 diunduh.', 'success');
    });

    // Import
    const fileInput = container.querySelector('#set-import-file');
    container.querySelector('#set-import-btn').addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        let parsed;
        try {
          parsed = JSON.parse(String(reader.result));
        } catch (err) {
          MH.toast('File tidak bisa dibaca sebagai JSON yang valid.', 'error');
          fileInput.value = '';
          return;
        }
        // Dukung backup v2 (envelope) dan v1 (flat)
        var source = parsed;
        if (parsed && parsed.backupVersion === 2 && parsed.data && typeof parsed.data === 'object') {
          source = Object.assign({}, parsed.data, { schemaVersion: parsed.schemaVersion });
        }
        const known = ['tasks', 'habits', 'moodEntries', 'goals', 'transactions', 'habitLogs', 'budgets', 'savingGoals', 'activityHistory', 'activityWishlist', 'visionBoards', 'quickNotes'];
        const ok = source && typeof source === 'object' && !Array.isArray(source) && known.some(function (k) { return k in source; });
        if (!ok) {
          MH.toast('Struktur file tidak dikenali sebagai cadangan my hidup gweh.', 'error');
          fileInput.value = '';
          return;
        }
        const norm = MH.normalizeState(source);
        var exportedAt = parsed.exportedAt ? ' (diekspor ' + new Date(parsed.exportedAt).toLocaleDateString('id-ID') + ')' : '';
        MH.openModal({
          title: 'Impor cadangan?',
          html: '<p class="modal-text">File ini berisi ' + norm.tasks.length + ' tugas, ' + norm.transactions.length + ' transaksi, ' + norm.habits.length + ' habit, ' + norm.moodEntries.length + ' catatan mood, ' + norm.goals.length + ' target, dan ' + norm.quickNotes.length + ' catatan cepat' + exportedAt + '.</p>' +
            '<p class="modal-text">Mengimpor akan mengganti semua data yang ada di perangkat ini saat ini.</p>' +
            '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="button" class="btn btn-primary" id="import-confirm">Ganti dengan cadangan ini</button></div>',
          onMount: function (body) {
            body.querySelector('#import-confirm').addEventListener('click', function () {
              MH.closeModal();
              MH.replaceState(norm);
              MH.toast('Data berhasil dipulihkan dari cadangan.', 'success');
            });
          }
        });
        fileInput.value = '';
      };
      reader.onerror = function () {
        MH.toast('Gagal membaca file cadangan.', 'error');
        fileInput.value = '';
      };
      reader.readAsText(file);
    });

    // Reset
    container.querySelector('#set-reset').addEventListener('click', function () {
      MH.confirm({
        title: 'Hapus semua data?',
        message: 'Semua tugas, transaksi, habit, mood, target, dan review di perangkat ini akan dihapus permanen. Ekspor cadangan dulu bila perlu.',
        confirmLabel: 'Ya, hapus semua',
        danger: true,
        onConfirm: function () {
          MH.replaceState(MH.defaultState());
          MH.applyTheme();
          MH.toast('Semua data dihapus.', 'success');
        }
      });
    });

    const bugBtn = container.querySelector('#set-bug');
    if (bugBtn) bugBtn.addEventListener('click', function () {
      MH.openBugModal();
    });

    const feedbackBtn = container.querySelector('#set-feedback');
    if (feedbackBtn) feedbackBtn.addEventListener('click', function () {
      MH.openFeedbackModal();
    });
  }

  views.settings = { init: function () {}, render: render };

  MH.openBugModal = function () {
    MH.openModal({
      title: 'Report a Bug',
      html:
        '<form id="bug-form" class="inline-add" novalidate>' +
          '<div class="field"><label class="label" for="bug-title">Judul Kendala / Bug</label><input type="text" class="input" id="bug-title" placeholder="Contoh: Tombol simpan tidak merespons" required /></div>' +
          '<div class="field"><label class="label" for="bug-desc">Detail Bug & Cara Reproduksi</label><textarea class="input" id="bug-desc" rows="4" placeholder="Jelaskan apa yang terjadi dan langkah-langkahnya..." required></textarea></div>' +
          '<div class="modal-actions">' +
            '<button type="button" class="btn btn-ghost" data-close-modal>Batal</button>' +
            '<button type="submit" class="btn btn-primary">Kirim Laporan</button>' +
          '</div>' +
        '</form>',
      onMount: function (body) {
        body.querySelector('#bug-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const title = body.querySelector('#bug-title').value.trim();
          const desc = body.querySelector('#bug-desc').value.trim();
          if (!title || !desc) {
            MH.toast('Mohon isi judul dan detail bug.', 'warning');
            return;
          }
          const subject = encodeURIComponent('[Bug Report] ' + title);
          const bodyText = encodeURIComponent('Halo Admin,\n\nSaya ingin melaporkan bug berikut:\n\n' + desc + '\n\n---\nUser Agent: ' + navigator.userAgent);
          window.location.href = 'mailto:mizhharudin@gmail.com?subject=' + subject + '&body=' + bodyText;
          MH.closeModal();
          MH.toast('Membuka email untuk mengirim laporan bug.', 'success');
        });
      }
    });
  };

  MH.openFeedbackModal = function () {
    MH.openModal({
      title: 'Give Feedback',
      html:
        '<form id="feedback-form" class="inline-add" novalidate>' +
          '<div class="field"><label class="label" for="fb-rating">Rating Pengalaman</label><select class="input" id="fb-rating">' +
            '<option value="Sangat Puas">⭐ 5 - Sangat Puas</option>' +
            '<option value="Puas">⭐ 4 - Puas</option>' +
            '<option value="Cukup">⭐ 3 - Cukup</option>' +
            '<option value="Kurang">⭐ 2 - Kurang</option>' +
          '</select></div>' +
          '<div class="field"><label class="label" for="fb-msg">Pesan / Saran Feedback</label><textarea class="input" id="fb-msg" rows="4" placeholder="Bagikan saran atau masukanmu untuk my hidup gweh..." required></textarea></div>' +
          '<div class="modal-actions">' +
            '<button type="button" class="btn btn-ghost" data-close-modal>Batal</button>' +
            '<button type="submit" class="btn btn-primary">Kirim Feedback</button>' +
          '</div>' +
        '</form>',
      onMount: function (body) {
        body.querySelector('#feedback-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const rating = body.querySelector('#fb-rating').value;
          const msg = body.querySelector('#fb-msg').value.trim();
          if (!msg) {
            MH.toast('Mohon tuliskan pesan feedbackmu.', 'warning');
            return;
          }
          const subject = encodeURIComponent('[Feedback] Rating: ' + rating);
          const bodyText = encodeURIComponent('Halo Admin,\n\nBerikut adalah feedback saya:\n\nRating: ' + rating + '\n\nPesan:\n' + msg);
          window.location.href = 'mailto:mizhharudin@gmail.com?subject=' + subject + '&body=' + bodyText;
          MH.closeModal();
          MH.toast('Membuka email untuk mengirim feedback.', 'success');
        });
      }
    });
  };

})();
