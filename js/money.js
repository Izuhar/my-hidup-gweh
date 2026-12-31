/* my hidup gweh: Modul Uang */
(function () {
  'use strict';
  const MH = window.MH;
  const views = (MH.views = MH.views || {});
  const ui = { month: MH.monthKey(MH.today()), search: '', type: 'all', wallet: 'all' };

  function esc(v) { return MH.esc(v); }
  function opts(list, selected) {
    return list.map(function (o) {
      const value = typeof o === 'string' ? o : o.value;
      const label = typeof o === 'string' ? o : o.label;
      return '<option value="' + esc(value) + '"' + (String(value) === String(selected) ? ' selected' : '') + '>' + esc(label) + '</option>';
    }).join('');
  }

  function monthTx(month) {
    return MH.monthTransactions(month).slice().sort(function (a, b) {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
  }

  function renderSummary(totals) {
    const budget = MH.budgetFor(ui.month, 'Semua');
    const remaining = budget != null ? budget - totals.expense : null;
    const isCurrent = ui.month === MH.monthKey(MH.today());
    const dim = MH.daysInMonth(ui.month);
    const today = MH.parseDate(MH.today());
    let daysLeft = 0;
    if (isCurrent) daysLeft = dim - today.getDate() + 1;
    else if (ui.month > MH.monthKey(MH.today())) daysLeft = dim;
    const perDay = remaining != null && remaining > 0 && daysLeft > 0 ? Math.floor(remaining / daysLeft) : 0;
    let guide;
    if (budget == null) {
      guide = 'Belum ada anggaran bulanan. Atur anggaran untuk melihat panduan belanja harian.';
    } else if (remaining <= 0) {
      guide = 'Anggaran bulan ini sudah terpakai penuh atau lebih. Sisa saat ini ' + MH.rupiah(remaining) + '.';
    } else if (daysLeft <= 0) {
      guide = 'Bulan ini sudah selesai. Sisa anggaran ' + MH.rupiah(remaining) + '.';
    } else {
      guide = 'Sisa ' + MH.rupiah(remaining) + ' dibagi ' + daysLeft + ' hari tersisa, boleh belanja sekitar ' + MH.rupiah(perDay) + ' per hari.';
    }
    const pct = budget ? MH.pct(totals.expense, budget) : 0;
    return (
      '<div class="stat-grid">' +
        '<div class="stat-card stat-money-in"><p class="stat-label">Pemasukan</p><p class="stat-value">' + MH.rupiah(totals.income) + '</p><p class="stat-note">' + esc(MH.monthLabel(ui.month)) + '</p></div>' +
        '<div class="stat-card stat-money-out"><p class="stat-label">Pengeluaran</p><p class="stat-value">' + MH.rupiah(totals.expense) + '</p><p class="stat-note">' + esc(MH.monthLabel(ui.month)) + '</p></div>' +
        '<div class="stat-card"><p class="stat-label">Selisih bulan ini</p><p class="stat-value">' + MH.rupiah(totals.balance) + '</p><p class="stat-note">Pemasukan dikurangi pengeluaran</p></div>' +
        '<div class="stat-card stat-budget"><p class="stat-label">Anggaran tersisa</p><p class="stat-value">' + (budget == null ? 'Belum diatur' : MH.rupiah(remaining)) + '</p>' +
          '<p class="stat-note">' + esc(guide) + '</p>' +
          (budget != null ? '<div class="bar" role="img" aria-label="Terpakai ' + pct + ' persen dari anggaran"><span style="width:' + pct + '%"></span></div><p class="stat-note">Terpakai ' + pct + '% dari ' + MH.rupiah(budget) + '</p>' : '') +
        '</div>' +
      '</div>'
    );
  }

  function renderCategories(totals) {
    const expenses = monthTx(ui.month).filter(function (t) { return t.type === 'expense'; });
    const map = {};
    expenses.forEach(function (t) { map[t.category] = (map[t.category] || 0) + t.amount; });
    const cats = Object.keys(map).sort(function (a, b) { return map[b] - map[a]; });
    if (!cats.length) {
      return '<div class="card"><h2 class="card-title">Pengeluaran per kategori</h2><p class="muted">Belum ada pengeluaran bulan ini. Tambah transaksi pertama untuk melihat rinciannya.</p></div>';
    }
    return (
      '<div class="card"><h2 class="card-title">Pengeluaran per kategori</h2><div class="cat-list">' +
        cats.map(function (c) {
          const amount = map[c];
          const b = MH.budgetFor(ui.month, c);
          const share = MH.pct(amount, totals.expense);
          const used = b ? MH.pct(amount, b) : null;
          return (
            '<div class="cat-row">' +
              '<div class="cat-head"><span class="cat-name">' + esc(c) + '</span><span class="cat-amt">' + MH.rupiah(amount) + (b ? ' <span class="muted">/ ' + MH.rupiah(b) + '</span>' : '') + '</span></div>' +
              '<div class="bar"><span style="width:' + (b ? used : share) + '%"></span></div>' +
              '<p class="cat-note">' + share + '% dari total pengeluaran' + (b ? ', ' + used + '% dari anggaran kategori' : '') + '</p>' +
              (b && used >= 80 && used < 100 ? '<p class="warn-note">Pengeluaran kategori ini mulai mendekati batas yang kamu tentukan.</p>' : '') +
              (b && used >= 100 ? '<p class="danger-note">Pengeluaran kategori ini sudah melewati anggaran yang kamu tentukan.</p>' : '') +
            '</div>'
          );
        }).join('') +
      '</div></div>'
    );
  }

  function renderChart() {
    const keys = [];
    for (let i = 5; i >= 0; i--) keys.push(MH.shiftMonth(ui.month, -i));
    const data = keys.map(function (k) { const t = MH.monthTotals(k); return { key: k, income: t.income, expense: t.expense }; });
    const max = Math.max.apply(null, data.map(function (d) { return Math.max(d.income, d.expense); }).concat([1]));
    const hasData = data.some(function (d) { return d.income > 0 || d.expense > 0; });
    return (
      '<div class="card"><h2 class="card-title">Enam bulan terakhir</h2>' +
        '<div class="legend"><span class="legend-item"><span class="legend-dot dot-in"></span>Pemasukan</span><span class="legend-item"><span class="legend-dot dot-out"></span>Pengeluaran</span></div>' +
        (hasData ?
          '<div class="chart" role="img" aria-label="Grafik batang pemasukan dan pengeluaran ' + esc(keys[0]) + ' sampai ' + esc(keys[5]) + '">' +
            '<div class="chart-bars">' + data.map(function (d) {
              const hi = Math.round((d.income / max) * 100);
              const ho = Math.round((d.expense / max) * 100);
              return (
                '<div class="chart-col">' +
                  '<div class="chart-pair">' +
                    '<span class="chart-bar bar-in" style="height:' + Math.max(hi, d.income ? 3 : 0) + '%" title="Pemasukan ' + esc(MH.rupiah(d.income)) + '"></span>' +
                    '<span class="chart-bar bar-out" style="height:' + Math.max(ho, d.expense ? 3 : 0) + '%" title="Pengeluaran ' + esc(MH.rupiah(d.expense)) + '"></span>' +
                  '</div>' +
                  '<span class="chart-label">' + esc(MH.MONTH_SHORT[Number(d.key.slice(5, 7)) - 1]) + '</span>' +
                '</div>'
              );
            }).join('') + '</div>' +
          '</div>' +
          '<ul class="sr-only">' + data.map(function (d) { return '<li>' + esc(MH.monthLabel(d.key)) + ': pemasukan ' + esc(MH.rupiah(d.income)) + ', pengeluaran ' + esc(MH.rupiah(d.expense)) + '</li>'; }).join('') + '</ul>'
        : '<p class="muted">Grafik akan muncul setelah ada transaksi tercatat.</p>') +
      '</div>'
    );
  }

  function renderSavingGoals() {
    const goals = MH.state.savingGoals.filter(function (g) { return !g.archived; });
    return (
      '<div class="card"><div class="card-head"><h2 class="card-title">Target tabungan</h2>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-money-action="new-saving">' + MH.icon('plus', 14) + ' Target tabungan</button></div>' +
        (goals.length ? '<div class="saving-list">' + goals.map(function (g) {
          const pct = MH.pct(g.savedAmount, g.targetAmount);
          const linked = g.goalId ? MH.state.goals.find(function (x) { return x.id === g.goalId; }) : null;
          return (
            '<div class="saving-item">' +
              '<div class="saving-head"><div><p class="saving-title">' + esc(g.title) + '</p>' +
                '<p class="saving-meta">' + MH.rupiah(g.savedAmount) + ' dari ' + MH.rupiah(g.targetAmount) + (g.targetDate ? ' - target ' + esc(MH.formatDate(g.targetDate, 'short')) : '') + (linked ? ' - tertaut ke ' + esc(linked.title) : '') + '</p></div>' +
                '<span class="pct-label">' + pct + '%</span></div>' +
              '<div class="bar"><span style="width:' + pct + '%"></span></div>' +
              '<div class="row-actions">' +
                '<button type="button" class="btn btn-secondary btn-sm" data-money-action="fund" data-id="' + esc(g.id) + '">' + MH.icon('plus', 14) + ' Tambah dana</button>' +
                '<button type="button" class="icon-btn" data-money-action="edit-saving" data-id="' + esc(g.id) + '" aria-label="Ubah target tabungan ' + esc(g.title) + '">' + MH.icon('edit', 16) + '</button>' +
                '<button type="button" class="icon-btn icon-danger" data-money-action="del-saving" data-id="' + esc(g.id) + '" aria-label="Hapus target tabungan ' + esc(g.title) + '">' + MH.icon('trash', 16) + '</button>' +
              '</div>' +
            '</div>'
          );
        }).join('') + '</div>' : '<p class="muted">Belum ada target tabungan. Tambahkan satu untuk mulai menyisihkan dana.</p>') +
      '</div>'
    );
  }

  function filteredTx() {
    let list = monthTx(ui.month);
    if (ui.type !== 'all') list = list.filter(function (t) { return t.type === ui.type; });
    // Guard: reset wallet filter if its wallet no longer exists
    if (ui.wallet !== 'all' && !MH.state.wallets.some(function (w) { return w.name === ui.wallet; })) {
      ui.wallet = 'all';
    }
    if (ui.wallet !== 'all') list = list.filter(function (t) { return t.account === ui.wallet; });
    const q = ui.search.trim().toLowerCase();
    if (q) list = list.filter(function (t) { return (t.note + ' ' + t.category + ' ' + t.account).toLowerCase().indexOf(q) !== -1; });
    return list;
  }

  function renderTxList() {
    const list = filteredTx();
    const all = monthTx(ui.month);
    if (!all.length) {
      return '<div class="empty-state"><span class="empty-icon" aria-hidden="true">' + MH.icon('wallet', 28) + '</span><h3>Belum ada transaksi</h3><p>Belum ada catatan bulan ini nih. Yuk catat pemasukan atau pengeluaran pertamamu.</p><button type="button" class="btn btn-primary" data-money-action="new-tx">' + MH.icon('plus', 16) + ' Catat transaksi</button></div>';
    }
    if (!list.length) return '<p class="muted">Tidak ada transaksi yang cocok dengan pencarian atau filter.</p>';
    return '<ul class="tx-list">' + list.map(function (t) {
      const sign = t.type === 'income' ? '+' : '-';
      return (
        '<li class="tx-row">' +
          '<div class="tx-icon tx-' + t.type + '" aria-hidden="true">' + MH.icon(t.type === 'income' ? 'trend' : 'wallet', 17) + '</div>' +
          '<div class="tx-main">' +
            '<p class="tx-title">' + esc(t.note || t.category) + '</p>' +
            '<p class="tx-meta">' + esc(MH.formatDate(t.date, 'short')) + ' - ' + esc(t.category) + (t.account ? ' - ' + esc(t.account) : '') + '</p>' +
          '</div>' +
          '<p class="tx-amount tx-' + t.type + '">' + sign + MH.rupiah(t.amount) + '</p>' +
          '<div class="row-actions">' +
            '<button type="button" class="icon-btn" data-money-action="edit-tx" data-id="' + esc(t.id) + '" aria-label="Ubah transaksi ' + esc(t.note || t.category) + '">' + MH.icon('edit', 16) + '</button>' +
            '<button type="button" class="icon-btn icon-danger" data-money-action="del-tx" data-id="' + esc(t.id) + '" aria-label="Hapus transaksi ' + esc(t.note || t.category) + '">' + MH.icon('trash', 16) + '</button>' +
          '</div>' +
        '</li>'
      );
    }).join('') + '</ul>';
  }

  function render() {
    const container = document.getElementById('money-body');
    const actions = document.getElementById('money-actions');
    if (!container || !actions) return;
    actions.innerHTML =
      '<button type="button" class="btn btn-ghost" data-money-action="wallets">' + MH.icon('wallet', 16) + ' Dompet</button>' +
      '<button type="button" class="btn btn-ghost" data-money-action="budget">' + MH.icon('chart', 16) + ' Anggaran</button>' +
      '<button type="button" class="btn btn-ghost" data-money-action="categories">' + MH.icon('list', 16) + ' Kategori</button>' +
      '<button type="button" class="btn btn-ghost" data-money-action="export">' + MH.icon('download', 16) + ' Ekspor CSV</button>' +
      '<button type="button" class="btn btn-primary" data-money-action="new-tx">' + MH.icon('plus', 16) + ' Transaksi</button>';
    const totals = MH.monthTotals(ui.month);
    container.innerHTML =
      '<div class="month-bar">' +
        '<button type="button" class="icon-btn" data-money-action="prev-month" aria-label="Bulan sebelumnya">' + MH.icon('left', 18) + '</button>' +
        '<div class="month-label-wrap"><h2 class="month-label">' + esc(MH.monthLabel(ui.month)) + '</h2>' + (ui.month !== MH.monthKey(MH.today()) ? '<button type="button" class="link-btn" data-money-action="this-month">Kembali ke bulan ini</button>' : '') + '</div>' +
        '<button type="button" class="icon-btn" data-money-action="next-month" aria-label="Bulan berikutnya">' + MH.icon('right', 18) + '</button>' +
      '</div>' +
      renderSummary(totals) +
      '<div class="two-col">' + renderCategories(totals) + renderChart() + '</div>' +
      renderSavingGoals() +
      '<div class="card"><div class="card-head"><h2 class="card-title">Daftar transaksi</h2></div>' +
        '<div class="toolbar">' +
          '<div class="search-field">' + MH.icon('search', 17) + '<label class="sr-only" for="tx-search">Cari transaksi</label><input id="tx-search" class="input" type="search" placeholder="Cari catatan atau kategori" value="' + esc(ui.search) + '"></div>' +
          '<div class="chip-row" role="group" aria-label="Filter jenis transaksi">' +
            '<button type="button" class="chip' + (ui.type === 'all' ? ' is-active' : '') + '" data-money-action="type" data-type="all" aria-pressed="' + (ui.type === 'all') + '">Semua</button>' +
            '<button type="button" class="chip' + (ui.type === 'expense' ? ' is-active' : '') + '" data-money-action="type" data-type="expense" aria-pressed="' + (ui.type === 'expense') + '">Pengeluaran</button>' +
            '<button type="button" class="chip' + (ui.type === 'income' ? ' is-active' : '') + '" data-money-action="type" data-type="income" aria-pressed="' + (ui.type === 'income') + '">Pemasukan</button>' +
          '</div>' +
          (MH.state.wallets && MH.state.wallets.length
            ? '<div class="chip-row" role="group" aria-label="Filter dompet">' +
                '<button type="button" class="chip' + (ui.wallet === 'all' ? ' is-active' : '') + '" data-money-action="wallet" data-wallet="all" aria-pressed="' + (ui.wallet === 'all') + '">' + MH.icon('wallet', 13) + ' Semua dompet</button>' +
                MH.state.wallets.map(function (w) {
                  return '<button type="button" class="chip' + (ui.wallet === w.name ? ' is-active' : '') + '" data-money-action="wallet" data-wallet="' + esc(w.name) + '" aria-pressed="' + (ui.wallet === w.name) + '">' + esc(w.name) + '</button>';
                }).join('') +
              '</div>'
            : '') +
        '</div>' +
        '<div id="tx-list">' + renderTxList() + '</div>' +
      '</div>';
  }

  /* ---------- Modals ---------- */
  function openTxModal(existing, presetType) {
    const t = existing || { id: '', type: presetType || 'expense', amount: '', category: '', account: '', note: '', date: MH.today() };
    if (!existing && !t.category) t.category = MH.state.categories[t.type][0];
    const isEdit = Boolean(existing);
    const html =
      '<form id="tx-form" class="form" novalidate>' +
        '<fieldset class="field"><legend class="label">Jenis transaksi</legend><div class="seg seg-full">' +
          '<label class="seg-radio"><input type="radio" name="type" value="expense"' + (t.type === 'expense' ? ' checked' : '') + '><span>Pengeluaran</span></label>' +
          '<label class="seg-radio"><input type="radio" name="type" value="income"' + (t.type === 'income' ? ' checked' : '') + '><span>Pemasukan</span></label>' +
        '</div></fieldset>' +
        '<div class="field"><label class="label" for="tx-amount">Nominal (Rp)</label><input class="input" id="tx-amount" name="amount" type="text" inputmode="numeric" maxlength="15" required value="' + esc(t.amount === '' || t.amount == null ? '' : MH.formatAmountInput(t.amount)) + '" placeholder="25000" autofocus><p class="field-error" id="tx-amount-err" hidden>Nominal harus angka lebih dari 0.</p></div>' +
        '<div class="form-grid">' +
          '<div class="field"><label class="label" for="tx-cat">Kategori</label><select class="input" id="tx-cat" name="category"></select></div>' +
          '<div class="field"><label class="label" for="tx-date">Tanggal</label><input class="input" id="tx-date" name="date" type="date" required value="' + esc(t.date) + '"></div>' +
        '</div>' +
        '<div class="field" id="tx-newcat-field" hidden><label class="label" for="tx-newcat">Nama kategori baru</label><input class="input" id="tx-newcat" type="text" maxlength="30" placeholder="Contoh: Langganan"></div>' +
        '<div class="field"><label class="label" for="tx-note">Catatan</label><input class="input" id="tx-note" name="note" type="text" maxlength="80" value="' + esc(t.note) + '" placeholder="Contoh: Kopi pagi"></div>' +
        '<div class="field"><label class="label" for="tx-account">Sumber dana / dompet (opsional)</label>' +
        (MH.state.wallets && MH.state.wallets.length
          ? '<select class="input" id="tx-account" name="account"><option value="">— Pilih dompet —</option>' +
            MH.state.wallets.map(function (w) { return '<option value="' + esc(w.name) + '"' + (t.account === w.name ? ' selected' : '') + '>' + esc(w.name) + '</option>'; }).join('') +
            '<option value="__manual"' + (t.account && !MH.state.wallets.some(function (w) { return w.name === t.account; }) ? ' selected' : '') + '>✏️ Ketik manual</option>' +
            '</select>' +
            '<input class="input" id="tx-account-manual" name="account_manual" type="text" maxlength="40" placeholder="Nama dompet / akun" style="margin-top:6px" value="' + (t.account && !MH.state.wallets.some(function (w) { return w.name === t.account; }) ? esc(t.account) : '') + '" ' + (t.account && !MH.state.wallets.some(function (w) { return w.name === t.account; }) ? '' : 'hidden') + '>'
          : '<input class="input" id="tx-account" name="account" type="text" maxlength="40" value="' + esc(t.account) + '" placeholder="Contoh: Tunai, GoPay, BCA">') +
        '</div>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">' + (isEdit ? 'Simpan perubahan' : 'Simpan transaksi') + '</button></div>' +
      '</form>';
    MH.openModal({
      title: isEdit ? 'Ubah transaksi' : 'Catat transaksi',
      html: html,
      onMount: function (body) {
        const catSel = body.querySelector('#tx-cat');
        const newField = body.querySelector('#tx-newcat-field');
        function fillCats(type, selected) {
          const list = MH.state.categories[type] || [];
          catSel.innerHTML = list.map(function (c) { return '<option value="' + esc(c) + '"' + (c === selected ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '<option value="__new">+ Kategori baru</option>';
          newField.hidden = true;
        }
        fillCats(t.type, t.category);
        const accountSelect = body.querySelector('#tx-account');
        const accountManual = body.querySelector('#tx-account-manual');
        if (accountSelect && accountSelect.tagName === 'SELECT' && accountManual) {
          accountSelect.addEventListener('change', function () {
            accountManual.hidden = accountSelect.value !== '__manual';
            if (!accountManual.hidden) accountManual.focus();
          });
        }
        body.querySelectorAll('input[name="type"]').forEach(function (r) {
          r.addEventListener('change', function () { fillCats(r.value === 'income' ? 'income' : 'expense', ''); });
        });
        catSel.addEventListener('change', function () {
          newField.hidden = catSel.value !== '__new';
          if (!newField.hidden) body.querySelector('#tx-newcat').focus();
        });
        body.querySelector('#tx-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const form = e.target;
          const amount = MH.parseAmount(form.amount.value);
          const err = body.querySelector('#tx-amount-err');
          if (!amount || amount <= 0) {
            err.hidden = false;
            form.amount.focus();
            return;
          }
          const type = body.querySelector('input[name="type"]:checked').value === 'income' ? 'income' : 'expense';
          let category = catSel.value;
          if (category === '__new') {
            const custom = body.querySelector('#tx-newcat').value.trim();
            if (!custom) { body.querySelector('#tx-newcat').focus(); return; }
            category = custom;
            if (MH.state.categories[type].indexOf(custom) === -1) MH.state.categories[type].push(custom);
          }
          const accountValue = form.account ? (form.account.value === '__manual' ? (form.account_manual ? form.account_manual.value.trim() : '') : form.account.value.trim()) : '';
          const data = {
            type: type,
            amount: Math.round(amount),
            category: category,
            date: form.date.value || MH.today(),
            account: accountValue,
            note: form.note.value.trim()
          };
          if (isEdit) {
            const target = MH.state.transactions.find(function (x) { return x.id === existing.id; });
            if (target) Object.assign(target, data);
            MH.toast('Sip, transaksi udah diperbarui.', 'success');
          } else {
            MH.state.transactions.unshift(Object.assign({ id: MH.uid('tx'), createdAt: new Date().toISOString() }, data));
            MH.toast('Oke, transaksi udah gweh catat.', 'success');
          }
          ui.month = MH.monthKey(data.date);
          MH.save();
          MH.closeModal();
        });
      }
    });
  }

  function openWalletModal() {
    const types = [
      { value: 'tunai', label: 'Tunai' },
      { value: 'bank', label: 'Bank' },
      { value: 'e-wallet', label: 'E-wallet' },
      { value: 'tabungan', label: 'Tabungan' },
      { value: 'lainnya', label: 'Lainnya' }
    ];
    function listHtml() {
      if (!MH.state.wallets.length) return '<p class="empty-note">Belum ada dompet. Tambahin yang sering gweh pakai.</p>';
      return '<ul class="cat-manage">' + MH.state.wallets.map(function (w) {
        const type = types.find(function (item) { return item.value === w.type; });
        return '<li class="cat-manage-row"><span><strong>' + esc(w.name) + '</strong><small> · ' + esc(type ? type.label : 'Lainnya') + '</small></span><button type="button" class="icon-btn icon-danger" data-wallet-del="' + esc(w.id) + '" aria-label="Hapus dompet ' + esc(w.name) + '">' + MH.icon('trash', 15) + '</button></li>';
      }).join('') + '</ul>';
    }
    function contentHtml() {
      return '<div class="form" id="wallet-modal"><p class="modal-text">Dompet cuma label manual buat bantu ngelompokkin transaksi—nggak nyambung ke bank atau e-wallet.</p>' +
        '<form class="inline-add" id="wallet-add-form"><label class="sr-only" for="wallet-name">Nama dompet</label><input class="input input-sm" id="wallet-name" maxlength="40" required placeholder="Nama dompet, misal: GoPay"><label class="sr-only" for="wallet-type">Jenis dompet</label><select class="input input-sm" id="wallet-type">' + opts(types, 'e-wallet') + '</select><button type="submit" class="btn btn-secondary btn-sm">Tambah</button></form>' +
        '<div id="wallet-list">' + listHtml() + '</div><div class="modal-actions"><button type="button" class="btn btn-primary" data-close-modal>Selesai</button></div></div>';
    }
    MH.openModal({
      title: 'Kelola dompet',
      html: contentHtml(),
      onMount: function (body) {
        body.querySelector('#wallet-add-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const name = body.querySelector('#wallet-name').value.trim();
          const type = body.querySelector('#wallet-type').value;
          if (!name) return;
          if (MH.state.wallets.some(function (w) { return w.name.toLowerCase() === name.toLowerCase(); })) {
            MH.toast('Nama dompet itu udah ada.', 'warning');
            return;
          }
          MH.state.wallets.push({ id: MH.uid('wlt'), name: name, type: type, createdAt: new Date().toISOString() });
          MH.save();
          body.querySelector('#wallet-name').value = '';
          body.querySelector('#wallet-list').innerHTML = listHtml();
          MH.toast('Dompet ditambahkan.', 'success');
        });
        body.querySelector('#wallet-list').addEventListener('click', function (e) {
          const button = e.target.closest('[data-wallet-del]');
          if (!button) return;
          const wallet = MH.state.wallets.find(function (w) { return w.id === button.getAttribute('data-wallet-del'); });
          if (!wallet) return;
          MH.confirm({
            title: 'Hapus dompet?',
            message: 'Dompet "' + wallet.name + '" akan dihapus. Catatan transaksi lama tetap nyimpen nama dompetnya.',
            confirmLabel: 'Hapus dompet', danger: true,
            onConfirm: function () {
              MH.state.wallets = MH.state.wallets.filter(function (w) { return w.id !== wallet.id; });
              MH.save();
              body.querySelector('#wallet-list').innerHTML = listHtml();
              MH.toast('Dompet dihapus.', 'success');
            }
          });
        });
      }
    });
  }

  function openBudgetModal() {
    const month = ui.month;
    const overall = MH.budgetFor(month, 'Semua');
    const cats = MH.state.categories.expense;
    const html =
      '<form id="budget-form" class="form" novalidate>' +
        '<p class="modal-text">Atur batas pengeluaran untuk ' + esc(MH.monthLabel(month)) + '. Kosongkan kolom bila tidak ingin memakai batas.</p>' +
        '<div class="field"><label class="label" for="bd-all">Anggaran total bulanan (Rp)</label><input class="input" id="bd-all" type="text" inputmode="numeric" maxlength="15" value="' + (overall != null ? esc(MH.formatAmountInput(overall)) : '') + '" placeholder="Contoh: 1500000"></div>' +
        '<div class="field"><span class="label">Anggaran per kategori (opsional)</span><div class="budget-grid">' +
          cats.map(function (c, i) {
            const val = MH.budgetFor(month, c);
            return '<div class="budget-row"><label class="label-sm" for="bd-cat-' + i + '">' + esc(c) + '</label><input class="input input-sm" id="bd-cat-' + i + '" type="text" inputmode="numeric" maxlength="15" data-budget-cat="' + esc(c) + '" value="' + (val != null ? esc(MH.formatAmountInput(val)) : '') + '" placeholder="0"></div>';
          }).join('') +
        '</div></div>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan anggaran</button></div>' +
      '</form>';
    MH.openModal({
      title: 'Anggaran ' + MH.monthLabel(month),
      html: html,
      wide: true,
      onMount: function (body) {
        body.querySelector('#budget-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const allVal = MH.parseAmount(body.querySelector('#bd-all').value);
          MH.state.budgets = MH.state.budgets.filter(function (b) { return !(b.month === month); });
          if (allVal > 0) MH.state.budgets.push({ id: MH.uid('bud'), month: month, category: 'Semua', amount: Math.round(allVal) });
          body.querySelectorAll('[data-budget-cat]').forEach(function (inp) {
            const v = MH.parseAmount(inp.value);
            if (v > 0) MH.state.budgets.push({ id: MH.uid('bud'), month: month, category: inp.getAttribute('data-budget-cat'), amount: Math.round(v) });
          });
          MH.save();
          MH.closeModal();
          MH.toast('Anggaran ' + MH.monthLabel(month) + ' disimpan.', 'success');
        });
      }
    });
  }

  function openCategoriesModal() {
    function listHtml(type) {
      return MH.state.categories[type].map(function (c, i) {
        return '<li class="cat-manage-row"><span>' + esc(c) + '</span><button type="button" class="icon-btn icon-danger" data-del-cat="' + type + '" data-index="' + i + '" aria-label="Hapus kategori ' + esc(c) + '">' + MH.icon('trash', 15) + '</button></li>';
      }).join('');
    }
    const html =
      '<div class="form" id="cat-modal">' +
        '<p class="modal-text">Kategori dipakai saat mencatat transaksi. Menghapus kategori tidak menghapus transaksi lama.</p>' +
        '<div class="two-col">' +
          '<div><h3 class="sub-title">Pengeluaran</h3><ul class="cat-manage" id="cat-expense">' + listHtml('expense') + '</ul>' +
            '<form class="inline-add" id="add-expense-cat"><label class="sr-only" for="new-exp-cat">Kategori pengeluaran baru</label><input class="input input-sm" id="new-exp-cat" maxlength="30" placeholder="Kategori baru"><button type="submit" class="btn btn-secondary btn-sm">Tambah</button></form></div>' +
          '<div><h3 class="sub-title">Pemasukan</h3><ul class="cat-manage" id="cat-income">' + listHtml('income') + '</ul>' +
            '<form class="inline-add" id="add-income-cat"><label class="sr-only" for="new-inc-cat">Kategori pemasukan baru</label><input class="input input-sm" id="new-inc-cat" maxlength="30" placeholder="Kategori baru"><button type="submit" class="btn btn-secondary btn-sm">Tambah</button></form></div>' +
        '</div>' +
        '<div class="modal-actions"><button type="button" class="btn btn-primary" data-close-modal>Selesai</button></div>' +
      '</div>';
    MH.openModal({
      title: 'Kelola kategori',
      html: html,
      wide: true,
      onMount: function (body) {
        function refresh() {
          body.querySelector('#cat-expense').innerHTML = listHtml('expense');
          body.querySelector('#cat-income').innerHTML = listHtml('income');
        }
        const root = body.querySelector('#cat-modal');
        root.addEventListener('click', function (e) {
          const del = e.target.closest('[data-del-cat]');
          if (!del) return;
          const type = del.getAttribute('data-del-cat');
          const idx = Number(del.getAttribute('data-index'));
          MH.state.categories[type].splice(idx, 1);
          MH.save();
          refresh();
        });
        body.querySelector('#add-expense-cat').addEventListener('submit', function (e) {
          e.preventDefault();
          const inp = body.querySelector('#new-exp-cat');
          const v = inp.value.trim();
          if (!v) return;
          if (MH.state.categories.expense.indexOf(v) === -1) MH.state.categories.expense.push(v);
          inp.value = '';
          MH.save();
          refresh();
        });
        body.querySelector('#add-income-cat').addEventListener('submit', function (e) {
          e.preventDefault();
          const inp = body.querySelector('#new-inc-cat');
          const v = inp.value.trim();
          if (!v) return;
          if (MH.state.categories.income.indexOf(v) === -1) MH.state.categories.income.push(v);
          inp.value = '';
          MH.save();
          refresh();
        });
      }
    });
  }

  function openSavingModal(existing) {
    const g = existing || { id: '', title: '', targetAmount: '', savedAmount: '', targetDate: '', goalId: '' };
    const goals = MH.state.goals.filter(function (x) { return x.status === 'active'; });
    const html =
      '<form id="saving-form" class="form" novalidate>' +
        '<div class="field"><label class="label" for="sg-title">Nama target tabungan</label><input class="input" id="sg-title" type="text" maxlength="80" required value="' + esc(g.title) + '" placeholder="Contoh: Dana darurat" autofocus></div>' +
        '<div class="form-grid">' +
          '<div class="field"><label class="label" for="sg-target">Target dana (Rp)</label><input class="input" id="sg-target" type="text" inputmode="numeric" maxlength="15" required value="' + esc(g.targetAmount === '' || g.targetAmount == null ? '' : MH.formatAmountInput(g.targetAmount)) + '" placeholder="1000000"></div>' +
          '<div class="field"><label class="label" for="sg-saved">Sudah terkumpul (Rp)</label><input class="input" id="sg-saved" type="text" inputmode="numeric" maxlength="15" value="' + esc(g.savedAmount === '' || g.savedAmount == null ? '' : MH.formatAmountInput(g.savedAmount)) + '" placeholder="0"></div>' +
          '<div class="field"><label class="label" for="sg-date">Target tanggal (opsional)</label><input class="input" id="sg-date" type="date" value="' + esc(g.targetDate) + '"></div>' +
          '<div class="field"><label class="label" for="sg-goal">Hubungkan ke target</label><select class="input" id="sg-goal">' + opts([{ value: '', label: 'Tidak ditautkan' }].concat(goals.map(function (x) { return { value: x.id, label: x.title }; })), g.goalId) + '</select></div>' +
        '</div>' +
        '<p class="field-error" id="sg-err" hidden>Nama dan target dana wajib diisi dengan benar.</p>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">' + (existing ? 'Simpan perubahan' : 'Simpan target') + '</button></div>' +
      '</form>';
    MH.openModal({
      title: existing ? 'Ubah target tabungan' : 'Target tabungan baru',
      html: html,
      onMount: function (body) {
        body.querySelector('#saving-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const title = body.querySelector('#sg-title').value.trim();
          const target = MH.parseAmount(body.querySelector('#sg-target').value);
          if (!title || !target || target <= 0) {
            body.querySelector('#sg-err').hidden = false;
            return;
          }
          const data = {
            title: title,
            targetAmount: Math.round(target),
            savedAmount: Math.max(0, Math.round(MH.parseAmount(body.querySelector('#sg-saved').value))),
            targetDate: body.querySelector('#sg-date').value,
            goalId: body.querySelector('#sg-goal').value
          };
          if (existing) {
            const targetObj = MH.state.savingGoals.find(function (x) { return x.id === existing.id; });
            if (targetObj) Object.assign(targetObj, data);
            MH.toast('Target tabungan diperbarui.', 'success');
          } else {
            MH.state.savingGoals.push(Object.assign({ id: MH.uid('save'), archived: false, createdAt: new Date().toISOString() }, data));
            MH.toast('Target tabungan ditambahkan.', 'success');
          }
          MH.save();
          MH.closeModal();
        });
      }
    });
  }

  function openFundModal(id) {
    const g = MH.state.savingGoals.find(function (x) { return x.id === id; });
    if (!g) return;
    const html =
      '<form id="fund-form" class="form" novalidate>' +
        '<p class="modal-text">Terkumpul sekarang ' + MH.rupiah(g.savedAmount) + ' dari ' + MH.rupiah(g.targetAmount) + '.</p>' +
        '<div class="field"><label class="label" for="fund-amount">Tambah dana (Rp)</label><input class="input" id="fund-amount" type="text" inputmode="numeric" maxlength="15" required autofocus placeholder="100000"><p class="field-error" id="fund-err" hidden>Nominal harus angka lebih dari 0.</p></div>' +
        '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-close-modal>Batal</button><button type="submit" class="btn btn-primary">Simpan dana</button></div>' +
      '</form>';
    MH.openModal({
      title: 'Tambah dana: ' + g.title,
      html: html,
      onMount: function (body) {
        body.querySelector('#fund-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const fundInput = body.querySelector('#fund-amount');
          const fundErr = body.querySelector('#fund-err');
          const v = MH.parseAmount(fundInput.value);
          if (!v || v <= 0) {
            fundErr.hidden = false;
            fundInput.focus();
            return;
          }
          g.savedAmount += Math.round(v);
          MH.save();
          MH.closeModal();
          MH.toast('Dana target tabungan ditambahkan.', 'success');
        });
      }
    });
  }

  function exportCsv() {
    const list = monthTx(ui.month);
    if (!list.length) {
      MH.toast('Belum ada transaksi untuk diekspor.', 'warning');
      return;
    }
    const rows = [['Tanggal', 'Jenis', 'Kategori', 'Catatan', 'Akun', 'Nominal']];
    list.forEach(function (t) {
      rows.push([t.date, t.type === 'income' ? 'Pemasukan' : 'Pengeluaran', t.category, t.note, t.account, t.amount]);
    });
    MH.downloadFile('transaksi-' + ui.month + '.csv', '\ufeff' + MH.toCsv(rows), 'text/csv;charset=utf-8');
    MH.toast('CSV ' + MH.monthLabel(ui.month) + ' diunduh.', 'success');
  }

  function bind() {
    const container = document.getElementById('money-body');
    const actions = document.getElementById('money-actions');
    if (!container || !actions) return;
    function onClick(e) {
      const btn = e.target.closest('[data-money-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-money-action');
      const id = btn.getAttribute('data-id');
      if (action === 'new-tx') openTxModal(null);
      else if (action === 'edit-tx') { const t = MH.state.transactions.find(function (x) { return x.id === id; }); if (t) openTxModal(t); }
      else if (action === 'del-tx') {
        const t = MH.state.transactions.find(function (x) { return x.id === id; });
        if (!t) return;
        MH.confirm({
          title: 'Hapus transaksi?',
          message: 'Transaksi "' + (t.note || t.category) + '" sebesar ' + MH.rupiah(t.amount) + ' akan dihapus.',
          confirmLabel: 'Hapus transaksi', danger: true,
          onConfirm: function () {
            MH.state.transactions = MH.state.transactions.filter(function (x) { return x.id !== id; });
            MH.save();
            MH.toast('Transaksi dihapus.', 'success');
          }
        });
      }
      else if (action === 'wallets') openWalletModal();
      else if (action === 'budget') openBudgetModal();
      else if (action === 'categories') openCategoriesModal();
      else if (action === 'export') exportCsv();
      else if (action === 'new-saving') openSavingModal(null);
      else if (action === 'edit-saving') { const g = MH.state.savingGoals.find(function (x) { return x.id === id; }); if (g) openSavingModal(g); }
      else if (action === 'del-saving') {
        const g = MH.state.savingGoals.find(function (x) { return x.id === id; });
        if (!g) return;
        MH.confirm({ title: 'Hapus target tabungan?', message: 'Target "' + g.title + '" akan dihapus.', confirmLabel: 'Hapus target', danger: true, onConfirm: function () { MH.state.savingGoals = MH.state.savingGoals.filter(function (x) { return x.id !== id; }); MH.save(); MH.toast('Target tabungan dihapus.', 'success'); } });
      }
      else if (action === 'fund') openFundModal(id);
      else if (action === 'prev-month') { ui.month = MH.shiftMonth(ui.month, -1); render(); }
      else if (action === 'next-month') { ui.month = MH.shiftMonth(ui.month, 1); render(); }
      else if (action === 'this-month') { ui.month = MH.monthKey(MH.today()); render(); }
      else if (action === 'type') { ui.type = btn.getAttribute('data-type'); render(); }
      else if (action === 'wallet') { ui.wallet = btn.getAttribute('data-wallet') || 'all'; render(); }
    }
    actions.addEventListener('click', onClick);
    container.addEventListener('click', onClick);
    container.addEventListener('input', function (e) {
      if (e.target.id === 'tx-search') {
        ui.search = e.target.value;
        const box = document.getElementById('tx-list');
        if (box) box.innerHTML = renderTxList();
      }
    });
  }

  views.money = {
    init: bind,
    render: render,
    newTx: function (type) { openTxModal(null, type); },
    newSaving: function () { openSavingModal(null); }
  };
})();
