/* my hidup gweh: Vision Gweh - vision board builder */
(function () {
  'use strict';
  const MH = window.MH;

  const LIFE_CATEGORIES = [
    'Pendidikan', 'Karier', 'Keuangan', 'Hubungan', 'Pertumbuhan Diri',
    'Kesehatan', 'Travel & Pengalaman', 'Kreativitas', 'Gaya Hidup', 'Spiritualitas'
  ];

  // State UI
  let _currentBoardId = null;
  let _currentPage = 'list'; // list | editor | monthly | goals | export | archive
  let _selectedItemId = null;
  let _dragState = null;
  let _imageCache = {}; // boardId -> { imgId: dataURL }
  let _undoStack = [];
  let _saveTimer = null;

  /* ───────────────────────────── helpers ─────────────────────────── */
  function esc(s) { return MH.esc ? MH.esc(s) : String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function autosave() {
    if (_saveTimer) clearTimeout(_saveTimer);
    _saveTimer = setTimeout(function () { MH.save(true); }, 800);
  }

  function pushUndo(boardId) {
    const board = getBoard(boardId);
    if (!board) return;
    _undoStack.push(JSON.stringify({ items: board.items, wordOfYear: board.wordOfYear, motto: board.motto, categories: board.categories }));
    if (_undoStack.length > 30) _undoStack.shift();
  }

  function getBoard(id) {
    return MH.state.visionBoards.find(function (b) { return b.id === id; }) || null;
  }

  function saveBoard(board) {
    board.updatedAt = new Date().toISOString();
    const idx = MH.state.visionBoards.findIndex(function (b) { return b.id === board.id; });
    if (idx === -1) MH.state.visionBoards.push(board);
    else MH.state.visionBoards[idx] = board;
    autosave();
  }

  function deleteBoard(id) {
    MH.state.visionBoards = MH.state.visionBoards.filter(function (b) { return b.id !== id; });
    if (MH.visionDB) MH.visionDB.deleteBoardImages(id).catch(function () {});
    MH.save(true);
  }

  function formatYear(y) { return String(y); }

  /* ───────────────────────── image helpers ────────────────────────── */
  function resizeAndStore(boardId, file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
          const MAX = 1200;
          let w = img.width, h = img.height;
          if (w > MAX || h > MAX) {
            const r = Math.min(MAX / w, MAX / h);
            w = Math.round(w * r);
            h = Math.round(h * r);
          }
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          const dataURL = canvas.toDataURL('image/jpeg', 0.85);
          if (!MH.visionDB) { resolve({ id: MH.uid('vimg'), dataURL: dataURL }); return; }
          MH.visionDB.saveImage(boardId, dataURL, file.name).then(resolve).catch(reject);
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function loadBoardImages(boardId, board) {
    if (!MH.visionDB) return Promise.resolve({});
    const imageItems = board.items.filter(function (it) { return it.type === 'image'; });
    if (!imageItems.length) return Promise.resolve({});
    return MH.visionDB.getImages(boardId).then(function (records) {
      const map = {};
      records.forEach(function (r) { map[r.id] = r.dataURL; });
      return map;
    }).catch(function () { return {}; });
  }

  /* ───────────────────────── board list page ─────────────────────── */
  function renderBoardList() {
    const el = document.getElementById('vision-body');
    if (!el) return;
    _currentPage = 'list';
    _currentBoardId = null;
    renderActions();

    const boards = MH.state.visionBoards.filter(function (b) { return !b.archived; });
    const archived = MH.state.visionBoards.filter(function (b) { return b.archived; });

    if (!boards.length) {
      el.innerHTML = '<div class="vb-empty-state">' +
        '<div class="vb-empty-art">🌟</div>' +
        '<h2 class="vb-empty-title">Belum ada Vision Board</h2>' +
        '<p class="vb-empty-sub">Mulai desain tahunmu sekarang. Visualisasikan yang kamu mau capai.</p>' +
        '<button class="btn btn-primary vb-new-btn" id="vb-create-first">+ Buat Vision Board</button>' +
        '</div>';
      if (archived.length) {
        el.innerHTML += '<div class="vb-archive-hint"><button class="link-btn" id="vb-go-archive">Lihat ' + archived.length + ' board diarsipkan →</button></div>';
      }
    } else {
      el.innerHTML = '<div class="vb-board-grid" id="vb-board-grid"></div>' +
        (archived.length ? '<div class="vb-archive-hint"><button class="link-btn" id="vb-go-archive">Lihat ' + archived.length + ' board diarsipkan →</button></div>' : '');
      const grid = document.getElementById('vb-board-grid');
      boards.forEach(function (b) {
        const card = document.createElement('div');
        card.className = 'vb-board-card';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', 'Buka ' + b.title);
        card.innerHTML =
          '<div class="vb-card-year">' + esc(formatYear(b.year)) + '</div>' +
          '<div class="vb-card-title">' + esc(b.title) + '</div>' +
          '<div class="vb-card-meta">' + b.items.length + ' elemen' + (b.wordOfYear ? ' · ' + esc(b.wordOfYear) : '') + '</div>' +
          '<div class="vb-card-actions">' +
          '<button class="btn btn-sm btn-primary vb-open-btn" data-id="' + b.id + '">Buka Editor</button>' +
          '<button class="icon-btn vb-menu-btn" data-id="' + b.id + '" aria-label="Menu board" title="Menu">⋯</button>' +
          '</div>';
        grid.appendChild(card);
      });
    }

    el.addEventListener('click', function handler(ev) {
      const btn = ev.target.closest('button');
      if (!btn) return;
      if (btn.id === 'vb-create-first' || btn.classList.contains('vb-new-btn')) { showCreateForm(); return; }
      if (btn.id === 'vb-go-archive') { renderArchive(); return; }
      if (btn.classList.contains('vb-open-btn')) { openBoard(btn.dataset.id); return; }
      if (btn.classList.contains('vb-menu-btn')) { showBoardMenu(btn.dataset.id, btn); return; }
    }, { once: true });
  }

  function renderActions() {
    const el = document.getElementById('vision-actions');
    if (!el) return;
    if (_currentPage === 'list') {
      el.innerHTML = '<button class="btn btn-primary" id="vb-new-top">+ Board Baru</button>';
      const btn = document.getElementById('vb-new-top');
      if (btn) btn.addEventListener('click', showCreateForm);
    } else if (_currentPage === 'editor' && _currentBoardId) {
      el.innerHTML =
        '<button class="btn btn-sm" id="vb-back-btn">← Kembali</button>' +
        '<button class="btn btn-sm btn-primary" id="vb-export-btn">Export</button>';
      document.getElementById('vb-back-btn').addEventListener('click', renderBoardList);
      document.getElementById('vb-export-btn').addEventListener('click', function () { renderExport(_currentBoardId); });
    } else if (['monthly', 'goals', 'export', 'archive'].indexOf(_currentPage) !== -1) {
      el.innerHTML = '<button class="btn btn-sm" id="vb-back-btn">← Kembali</button>';
      document.getElementById('vb-back-btn').addEventListener('click', function () {
        if (_currentBoardId) openBoard(_currentBoardId);
        else renderBoardList();
      });
    } else {
      el.innerHTML = '';
    }
  }

  function showBoardMenu(boardId, anchorBtn) {
    const board = getBoard(boardId);
    if (!board) return;
    MH.openModal({
      title: esc(board.title),
      html: '<div class="vb-menu-list">' +
        '<button class="vb-menu-item" data-action="open">📝 Buka Editor</button>' +
        '<button class="vb-menu-item" data-action="monthly">📅 Rencana Bulanan</button>' +
        '<button class="vb-menu-item" data-action="export">📤 Export</button>' +
        '<button class="vb-menu-item" data-action="archive">📦 Arsipkan</button>' +
        '<button class="vb-menu-item vb-menu-danger" data-action="delete">🗑 Hapus Board</button>' +
        '</div>',
      onMount: function (modal) {
        modal.querySelectorAll('[data-action]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            MH.closeModal();
            const a = btn.dataset.action;
            if (a === 'open') openBoard(boardId);
            else if (a === 'monthly') renderMonthly(boardId);
            else if (a === 'export') renderExport(boardId);
            else if (a === 'archive') {
              board.archived = true; saveBoard(board);
              MH.toast && MH.toast('Board diarsipkan.');
              renderBoardList();
            } else if (a === 'delete') {
              if (confirm('Hapus "' + board.title + '"? Semua elemen dan gambar di board ini akan hilang.')) {
                deleteBoard(boardId);
                MH.toast && MH.toast('Board dihapus.');
                renderBoardList();
              }
            }
          });
        });
      }
    });
  }

  function showCreateForm() {
    const year = new Date().getFullYear();
    MH.openModal({
      title: 'Buat Vision Board Baru',
      html: '<form id="vb-create-form" class="vb-form">' +
        '<label class="form-label">Tahun</label>' +
        '<input type="number" class="input" id="vb-year" value="' + year + '" min="2020" max="2050">' +
        '<label class="form-label">Judul Board</label>' +
        '<input type="text" class="input" id="vb-title" placeholder="Contoh: Vision 2025 Gweh" maxlength="60">' +
        '<label class="form-label">Kata Tahun Ini <span class="form-hint">(opsional)</span></label>' +
        '<input type="text" class="input" id="vb-woy" placeholder="Contoh: Berkembang, Fokus, Berani..." maxlength="40">' +
        '<button type="submit" class="btn btn-primary" style="margin-top:1rem;width:100%">Buat Board</button>' +
        '</form>',
      onMount: function (modal) {
        modal.querySelector('#vb-create-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const yr = Number(modal.querySelector('#vb-year').value) || year;
          const title = modal.querySelector('#vb-title').value.trim() || ('Vision ' + yr);
          const woy = modal.querySelector('#vb-woy').value.trim();
          const board = MH.normalizeVisionBoard({
            id: MH.uid('vb'), year: yr, title: title, wordOfYear: woy
          });
          MH.state.visionBoards.push(board);
          MH.save(true);
          MH.closeModal();
          openBoard(board.id);
        });
      }
    });
  }

  /* ───────────────────────── board editor page ────────────────────── */
  function openBoard(boardId) {
    _currentBoardId = boardId;
    _currentPage = 'editor';
    _selectedItemId = null;
    const board = getBoard(boardId);
    if (!board) { renderBoardList(); return; }

    const el = document.getElementById('vision-body');
    if (!el) return;
    renderActions();

    el.innerHTML = '<div class="vb-editor-wrap">' +
      '<div class="vb-editor-left">' +
        '<div class="vb-editor-heading"><h2>' + esc(board.title) + '</h2><p>Isi kata tahun dan motto, lalu tambahkan teks atau foto ke papan di bawah.</p></div>' +
        renderWordOfYearSection(board) +
        '<section class="vb-board-workspace" aria-label="Editor vision board">' +
          '<div class="vb-workspace-head"><h3>Papan visi kamu</h3><p>Tambahkan isi sendiri, atau pilih Buat Isi Board untuk membuat scrapbook otomatis dari visimu.</p></div>' +
          '<div class="vb-toolbar" id="vb-toolbar" aria-label="Tambah elemen ke papan">' +
            '<button class="btn btn-sm vb-tool-btn" id="vbt-text">✏️ Tambah teks</button>' +
            '<button class="btn btn-sm vb-tool-btn" id="vbt-quote">💬 Tambah kutipan</button>' +
            '<button class="btn btn-sm vb-tool-btn" id="vbt-image">🖼 Tambah foto</button>' +
            '<button class="btn btn-sm vb-tool-btn" id="vbt-sticker">✨ Tambah stiker</button>' +
            '<button class="btn btn-sm vb-tool-btn" id="vbt-category">🏷 Tambah kategori</button>' +
            '<button class="btn btn-sm btn-primary vb-tool-btn" id="vbt-generate">Buat Isi Board</button>' +
            '<button class="btn btn-sm vb-tool-btn" id="vbt-auto-arrange">Susun Otomatis</button>' +
            '<button class="btn btn-sm vb-tool-btn" id="vbt-undo" title="Urungkan perubahan">Urungkan</button>' +
            '<input type="file" id="vbt-image-input" accept="image/*" style="display:none">' +
          '</div>' +
          '<div class="vb-canvas-wrap"><div class="vb-canvas" id="vb-canvas" aria-label="Papan visi"></div></div>' +
          '<p class="vb-canvas-hint">Pilih teks atau kutipan, lalu klik “Ubah Tulisan” di panel bawah. Tarik elemen untuk memindahkan; gunakan pegangan sudut untuk mengubah ukuran.</p>' +
        '</section>' +
        '<div id="vb-prop-panel" class="vb-prop-panel" hidden></div>' +
      '</div>' +
      '<div class="vb-editor-right">' +
        '<div class="vb-editor-tabs">' +
          '<button class="vb-tab is-active" data-tab="items">Elemen</button>' +
          '<button class="vb-tab" data-tab="monthly">Bulanan</button>' +
          '<button class="vb-tab" data-tab="goals">Tujuan</button>' +
        '</div>' +
        '<div id="vb-side-panel" class="vb-side-panel"></div>' +
      '</div>' +
    '</div>';;

    // Load images then render canvas
    loadBoardImages(boardId, board).then(function (imgMap) {
      _imageCache[boardId] = imgMap;
      renderCanvas(boardId);
      renderSidePanel('items', boardId);
    });

    // Toolbar events
    document.getElementById('vbt-text').addEventListener('click', function () { addItem(boardId, 'text', 'Teks baru'); });
    document.getElementById('vbt-quote').addEventListener('click', function () { addItem(boardId, 'quote', '"Tuliskan kutipan inspirasimu di sini."'); });
    document.getElementById('vbt-sticker').addEventListener('click', function () { showStickerPicker(boardId); });
    document.getElementById('vbt-category').addEventListener('click', function () { showCategoryTagPicker(boardId); });
    document.getElementById('vbt-generate').addEventListener('click', function () { showAutoGenerateModal(boardId); });
    document.getElementById('vbt-auto-arrange').addEventListener('click', function () { autoArrangeItems(boardId); });
    document.getElementById('vbt-undo').addEventListener('click', function () { undoLastAction(boardId); });
    document.getElementById('vbt-image').addEventListener('click', function () {
      document.getElementById('vbt-image-input').click();
    });
    document.getElementById('vbt-image-input').addEventListener('change', function (e) {
      const file = e.target.files[0];
      if (!file) return;
      e.target.value = '';
      resizeAndStore(boardId, file).then(function (res) {
        if (!_imageCache[boardId]) _imageCache[boardId] = {};
        _imageCache[boardId][res.id] = res.dataURL;
        addItem(boardId, 'image', res.id);
      }).catch(function () { MH.toast && MH.toast('Gagal memuat gambar.'); });
    });

    // Editor tabs
    el.querySelectorAll('.vb-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        el.querySelectorAll('.vb-tab').forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');
        renderSidePanel(tab.dataset.tab, boardId);
      });
    });

    // Word-of-year form
    el.querySelectorAll('.vb-woy-input').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const b = getBoard(boardId);
        if (!b) return;
        const field = inp.dataset.field;
        b[field] = inp.value.trim();
        saveBoard(b);
      });
    });
  }

  function renderWordOfYearSection(board) {
    return '<div class="vb-woy-section">' +
      '<div class="vb-woy-row">' +
        '<div class="vb-woy-col">' +
          '<label class="vb-woy-label">Kata Tahun Ini</label>' +
          '<input class="input vb-woy-input" data-field="wordOfYear" value="' + esc(board.wordOfYear) + '" placeholder="Satu kata yang mewakili tahun ini...">' +
        '</div>' +
        '<div class="vb-woy-col">' +
          '<label class="vb-woy-label">Motto</label>' +
          '<input class="input vb-woy-input" data-field="motto" value="' + esc(board.motto) + '" placeholder="Kalimat penguat...">' +
        '</div>' +
      '</div>' +
      '<div class="vb-woy-row">' +
        '<div class="vb-woy-col">' +
          '<label class="vb-woy-label">Yang Ingin Gweh Lawan</label>' +
          '<input class="input vb-woy-input" data-field="thingsToFight" value="' + esc(board.thingsToFight) + '" placeholder="Kebiasaan buruk, rasa takut...">' +
        '</div>' +
        '<div class="vb-woy-col">' +
          '<label class="vb-woy-label">Yang Ingin Gweh Tinggalkan</label>' +
          '<input class="input vb-woy-input" data-field="thingsToLeave" value="' + esc(board.thingsToLeave) + '" placeholder="Hal yang membebani...">' +
        '</div>' +
        '<div class="vb-woy-col">' +
          '<label class="vb-woy-label">Yang Ingin Gweh Jaga</label>' +
          '<input class="input vb-woy-input" data-field="thingsToKeep" value="' + esc(board.thingsToKeep) + '" placeholder="Hal berharga yang mau dipertahankan...">' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ───────────────────────── canvas rendering ─────────────────────── */
  function renderCanvas(boardId) {
    const canvas = document.getElementById('vb-canvas');
    if (!canvas) return;
    const board = getBoard(boardId);
    if (!board) return;
    const imgs = _imageCache[boardId] || {};

    canvas.innerHTML = '';
    if (!board.items.length) {
      const empty = document.createElement('div');
      empty.className = 'vb-canvas-empty';
      empty.innerHTML = '<strong>Papanmu masih kosong</strong><span>Pilih “Tambah teks” atau “Tambah foto” di atas untuk mulai.</span>';
      canvas.appendChild(empty);
    }
    const sorted = board.items.slice().sort(function (a, b) { return (a.zIndex || 1) - (b.zIndex || 1); });
    sorted.forEach(function (item) {
      const el = createItemEl(item, imgs);
      canvas.appendChild(el);
    });

    renderPropPanel(boardId);
  }

  function createItemEl(item, imgs) {
    const el = document.createElement('div');
    el.className = 'vb-item type-' + item.type + (item.id === _selectedItemId ? ' vb-item-selected' : '');
    el.dataset.id = item.id;
    el.style.left = item.x + '%';
    el.style.top = item.y + '%';
    el.style.width = item.w + '%';
    el.style.height = item.h + '%';
    el.style.transform = 'rotate(' + item.rotate + 'deg)';
    el.style.zIndex = item.zIndex || 1;

    if (item.type === 'image') {
      const dataURL = imgs[item.content];
      if (dataURL) {
        const img = document.createElement('img');
        img.src = dataURL;
        img.alt = '';
        img.draggable = false;
        el.appendChild(img);
      } else {
        el.innerHTML = '<div class="vb-img-placeholder">🖼</div>';
      }
    } else {
      el.style.fontSize = (item.fontSize || 16) + 'px';
      el.style.fontWeight = item.fontWeight || 'normal';
      el.style.color = item.color || '#252B28';
      el.style.backgroundColor = item.bgColor || 'transparent';
      if (item.type === 'text' && item.bgColor && item.bgColor !== 'transparent') el.classList.add('vb-paper-note');
      if (item.type === 'sticker') {
        el.textContent = item.content;
        el.style.fontSize = (item.fontSize || 32) + 'px';
        el.classList.add('vb-sticker');
      } else if (item.type === 'quote') {
        el.innerHTML = '<span class="vb-quote-mark">"</span>' + esc(item.content) + '<span class="vb-quote-mark">"</span>';
        el.classList.add('vb-quote');
      } else if (item.type === 'category-tag') {
        el.innerHTML = '<span class="vb-category-tag">' + esc(item.content) + '</span>';
      } else {
        el.textContent = item.content;
      }
    }

    // Resize handle
    const resizeHandle = document.createElement('div');
    resizeHandle.className = 'vb-resize-handle';
    resizeHandle.dataset.role = 'resize';
    el.appendChild(resizeHandle);

    // Rotate handle
    const rotateHandle = document.createElement('div');
    rotateHandle.className = 'vb-rotate-handle';
    rotateHandle.dataset.role = 'rotate';
    rotateHandle.innerHTML = '↻';
    el.appendChild(rotateHandle);

    // Drag + select
    el.addEventListener('pointerdown', function (e) {
      if (e.target.dataset.role === 'resize' || e.target.dataset.role === 'rotate') return;
      e.preventDefault();
      selectItem(item.id);
      startDrag(e, item.id);
    });

    resizeHandle.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      startResize(e, item.id);
    });

    rotateHandle.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      startRotate(e, item.id);
    });

    // Double-click to edit text
    if (item.type !== 'image' && item.type !== 'sticker') {
      el.addEventListener('dblclick', function (e) {
        e.stopPropagation();
        startInlineEdit(item.id);
      });
    }

    return el;
  }

  function selectItem(itemId) {
    _selectedItemId = itemId;
    renderCanvas(_currentBoardId);
    renderPropPanel(_currentBoardId);
  }

  /* ───────────────────────── drag & drop ─────────────────────────── */
  function getCanvasRect() {
    const c = document.getElementById('vb-canvas');
    return c ? c.getBoundingClientRect() : null;
  }

  function startDrag(e, itemId) {
    const rect = getCanvasRect();
    if (!rect) return;
    const board = getBoard(_currentBoardId);
    const item = board && board.items.find(function (it) { return it.id === itemId; });
    if (!item) return;

    _dragState = { type: 'move', itemId: itemId, startX: e.clientX, startY: e.clientY, origX: item.x, origY: item.y, rect: rect };
    document.addEventListener('pointermove', onDragMove);
    document.addEventListener('pointerup', onDragEnd, { once: true });
  }

  function startResize(e, itemId) {
    const rect = getCanvasRect();
    if (!rect) return;
    const board = getBoard(_currentBoardId);
    const item = board && board.items.find(function (it) { return it.id === itemId; });
    if (!item) return;

    _dragState = { type: 'resize', itemId: itemId, startX: e.clientX, startY: e.clientY, origW: item.w, origH: item.h, rect: rect };
    document.addEventListener('pointermove', onDragMove);
    document.addEventListener('pointerup', onDragEnd, { once: true });
  }

  function startRotate(e, itemId) {
    const rect = getCanvasRect();
    if (!rect) return;
    const board = getBoard(_currentBoardId);
    const item = board && board.items.find(function (it) { return it.id === itemId; });
    if (!item) return;

    const cx = rect.left + (item.x / 100) * rect.width + (item.w / 100) * rect.width / 2;
    const cy = rect.top + (item.y / 100) * rect.height + (item.h / 100) * rect.height / 2;
    _dragState = { type: 'rotate', itemId: itemId, cx: cx, cy: cy, origRotate: item.rotate };
    document.addEventListener('pointermove', onDragMove);
    document.addEventListener('pointerup', onDragEnd, { once: true });
  }

  function onDragMove(e) {
    if (!_dragState || !_currentBoardId) return;
    const board = getBoard(_currentBoardId);
    const item = board && board.items.find(function (it) { return it.id === _dragState.itemId; });
    if (!item) return;
    const rect = _dragState.rect;

    if (_dragState.type === 'move') {
      const dx = (e.clientX - _dragState.startX) / rect.width * 100;
      const dy = (e.clientY - _dragState.startY) / rect.height * 100;
      item.x = Math.max(0, Math.min(90, _dragState.origX + dx));
      item.y = Math.max(0, Math.min(90, _dragState.origY + dy));
    } else if (_dragState.type === 'resize') {
      const dx = (e.clientX - _dragState.startX) / rect.width * 100;
      const dy = (e.clientY - _dragState.startY) / rect.height * 100;
      item.w = Math.max(5, _dragState.origW + dx);
      item.h = Math.max(5, _dragState.origH + dy);
    } else if (_dragState.type === 'rotate') {
      const angle = Math.atan2(e.clientY - _dragState.cy, e.clientX - _dragState.cx) * (180 / Math.PI) + 90;
      item.rotate = Math.round(angle);
    }

    // Live update position only (not full re-render for perf)
    const el = document.querySelector('[data-id="' + item.id + '"]');
    if (el) {
      el.style.left = item.x + '%';
      el.style.top = item.y + '%';
      if (_dragState.type === 'resize') {
        el.style.width = item.w + '%';
        el.style.height = item.h + '%';
      }
      if (_dragState.type === 'rotate') {
        el.style.transform = 'rotate(' + item.rotate + 'deg)';
      }
    }
  }

  function onDragEnd() {
    document.removeEventListener('pointermove', onDragMove);
    if (_dragState && _currentBoardId) {
      const board = getBoard(_currentBoardId);
      if (board) saveBoard(board);
    }
    _dragState = null;
  }

  /* ───────────────────────── inline edit ─────────────────────────── */
  function startInlineEdit(itemId) {
    const board = getBoard(_currentBoardId);
    const item = board && board.items.find(function (it) { return it.id === itemId; });
    if (!item) return;

    const el = document.querySelector('[data-id="' + itemId + '"]');
    if (!el) return;

    const inp = document.createElement('textarea');
    inp.value = item.content;
    inp.className = 'vb-inline-edit';
    inp.style.width = '100%';
    inp.style.height = '100%';
    el.innerHTML = '';
    el.appendChild(inp);
    inp.focus();
    inp.select();

    inp.addEventListener('blur', function () {
      item.content = inp.value.trim() || item.content;
      saveBoard(board);
      renderCanvas(_currentBoardId);
    });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); inp.blur(); }
      if (e.key === 'Escape') { inp.value = item.content; inp.blur(); }
    });
  }

  /* ───────────────────────── prop panel ──────────────────────────── */
  function renderPropPanel(boardId) {
    const panel = document.getElementById('vb-prop-panel');
    if (!panel) return;
    if (!_selectedItemId) { panel.hidden = true; return; }
    const board = getBoard(boardId);
    const item = board && board.items.find(function (it) { return it.id === _selectedItemId; });
    if (!item) { panel.hidden = true; return; }

    panel.hidden = false;
    panel.innerHTML = (item.type === 'text' || item.type === 'quote' ? '<div class="vb-prop-row vb-prop-edit-row">' +
      '<button type="button" class="btn btn-secondary" id="vbp-edit">Ubah Tulisan</button>' +
      '<span class="vb-prop-help">Klik untuk mengedit isi teks/kutipan.</span>' +
      '</div>' : '') +
      '<div class="vb-prop-row">' +
      '<label class="vb-prop-label">Ukuran font</label>' +
      '<input type="range" min="10" max="72" value="' + (item.fontSize || 16) + '" class="vb-prop-range" id="vbp-font">' +
      '<span id="vbp-font-val">' + (item.fontSize || 16) + 'px</span>' +
      '</div>' +
      (item.type !== 'image' ? '<div class="vb-prop-row">' +
        '<label class="vb-prop-label">Warna teks</label>' +
        '<input type="color" value="' + item.color + '" class="vb-prop-color" id="vbp-color">' +
        '<label class="vb-prop-label" style="margin-left:0.5rem">Latar</label>' +
        '<input type="color" value="' + (item.bgColor === 'transparent' ? '#ffffff' : item.bgColor) + '" class="vb-prop-color" id="vbp-bg">' +
        '<input type="checkbox" id="vbp-bg-transparent" ' + (item.bgColor === 'transparent' ? 'checked' : '') + '>' +
        '<label for="vbp-bg-transparent" style="font-size:0.8rem">Transparan</label>' +
        '</div>' : '') +
      '<div class="vb-prop-row">' +
        '<label class="vb-prop-label">Tebal</label>' +
        '<input type="checkbox" id="vbp-bold" ' + (item.fontWeight === 'bold' ? 'checked' : '') + '>' +
        '<label for="vbp-bold" style="font-size:0.8rem">Bold</label>' +
        '<span class="vb-prop-label">Urutan lapisan</span>' +
        '<button type="button" class="btn btn-sm" id="vbp-zup">Ke Depan</button>' +
        '<button type="button" class="btn btn-sm" id="vbp-zdn">Ke Belakang</button>' +
        '<button class="btn btn-sm vb-prop-delete" id="vbp-delete" title="Hapus elemen">🗑 Hapus</button>' +
      '</div>';

    const editButton = document.getElementById('vbp-edit');
    if (editButton) editButton.addEventListener('click', function () { startInlineEdit(item.id); });

    const fontRange = document.getElementById('vbp-font');
    const fontVal = document.getElementById('vbp-font-val');
    if (fontRange) {
      fontRange.addEventListener('input', function () {
        fontVal.textContent = fontRange.value + 'px';
        item.fontSize = Number(fontRange.value);
        const el = document.querySelector('[data-id="' + item.id + '"]');
        if (el) el.style.fontSize = item.fontSize + 'px';
      });
      fontRange.addEventListener('change', function () { saveBoard(board); });
    }

    const colorPick = document.getElementById('vbp-color');
    if (colorPick) colorPick.addEventListener('change', function () {
      item.color = colorPick.value;
      const el = document.querySelector('[data-id="' + item.id + '"]');
      if (el) el.style.color = item.color;
      saveBoard(board);
    });

    const bgPick = document.getElementById('vbp-bg');
    const bgTransp = document.getElementById('vbp-bg-transparent');
    if (bgPick && bgTransp) {
      function applyBg() {
        item.bgColor = bgTransp.checked ? 'transparent' : bgPick.value;
        const el = document.querySelector('[data-id="' + item.id + '"]');
        if (el) el.style.backgroundColor = item.bgColor;
        saveBoard(board);
      }
      bgPick.addEventListener('change', applyBg);
      bgTransp.addEventListener('change', applyBg);
    }

    const boldCk = document.getElementById('vbp-bold');
    if (boldCk) boldCk.addEventListener('change', function () {
      item.fontWeight = boldCk.checked ? 'bold' : 'normal';
      const el = document.querySelector('[data-id="' + item.id + '"]');
      if (el) el.style.fontWeight = item.fontWeight;
      saveBoard(board);
    });

    const zup = document.getElementById('vbp-zup');
    const zdn = document.getElementById('vbp-zdn');
    if (zup) zup.addEventListener('click', function () { item.zIndex = (item.zIndex || 1) + 1; saveBoard(board); renderCanvas(_currentBoardId); });
    if (zdn) zdn.addEventListener('click', function () { item.zIndex = Math.max(1, (item.zIndex || 1) - 1); saveBoard(board); renderCanvas(_currentBoardId); });

    const del = document.getElementById('vbp-delete');
    if (del) del.addEventListener('click', function () {
      pushUndo(boardId);
      board.items = board.items.filter(function (it) { return it.id !== _selectedItemId; });
      _selectedItemId = null;
      saveBoard(board);
      renderCanvas(_currentBoardId);
    });
  }

  /* ───────────────────────── add items ───────────────────────────── */
  function addItem(boardId, type, content) {
    const board = getBoard(boardId);
    if (!board) return;
    pushUndo(boardId);
    const item = MH.normalizeVisionItem({
      type: type,
      content: content,
      x: 10 + Math.random() * 20,
      y: 10 + Math.random() * 20,
      w: type === 'image' ? 35 : (type === 'sticker' ? 10 : 30),
      h: type === 'image' ? 30 : (type === 'sticker' ? 10 : 12),
      fontSize: type === 'sticker' ? 36 : 16,
      zIndex: board.items.length + 1
    });
    board.items.push(item);
    saveBoard(board);
    _selectedItemId = item.id;
    loadBoardImages(boardId, board).then(function (imgs) {
      _imageCache[boardId] = Object.assign(_imageCache[boardId] || {}, imgs);
      renderCanvas(boardId);
    });
  }

  function showStickerPicker(boardId) {
    const stickers = ['⭐', '🌟', '✨', '💫', '🌸', '🌺', '🌻', '🌈', '🦋', '💪', '🎯', '🔥', '💡', '🏆', '❤️', '💚', '💙', '🙌', '✅', '🚀', '📚', '🎨', '🎵', '☀️', '🌙', '🍀', '🦁', '🐝', '🌿', '💎'];
    MH.openModal({
      title: 'Pilih Stiker',
      html: '<div class="vb-sticker-grid">' + stickers.map(function (s) {
        return '<button class="vb-sticker-pick" data-sticker="' + esc(s) + '">' + s + '</button>';
      }).join('') + '</div>',
      onMount: function (modal) {
        modal.querySelectorAll('.vb-sticker-pick').forEach(function (btn) {
          btn.addEventListener('click', function () {
            MH.closeModal();
            addItem(boardId, 'sticker', btn.dataset.sticker);
          });
        });
      }
    });
  }

  function showCategoryTagPicker(boardId) {
    MH.openModal({
      title: 'Tambah Tag Kategori',
      html: '<div class="vb-cat-grid">' + LIFE_CATEGORIES.map(function (c) {
        return '<button class="vb-cat-pick" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div>',
      onMount: function (modal) {
        modal.querySelectorAll('.vb-cat-pick').forEach(function (btn) {
          btn.addEventListener('click', function () {
            MH.closeModal();
            addItem(boardId, 'category-tag', btn.dataset.cat);
          });
        });
      }
    });
  }

  function showAutoGenerateModal(boardId) {
    const board = getBoard(boardId);
    if (!board || !MH.visionGenerator) return;
    const activeGoals = (MH.state.goals || []).filter(function (g) { return !g.deletedAt && g.status !== 'done' && g.status !== 'archived'; });
    const hasItems = board.items.length > 0;
    MH.openModal({
      title: 'Buat Isi Board Otomatis',
      html: '<form id="vb-generate-form" class="vb-form vb-generate-form">' +
        '<p class="vb-generate-intro">Pilih satu sumber. Gweh akan membuat komposisi scrapbook yang berbeda, dengan kertas catatan, label kategori, aksen, dan susunan yang mengikuti isi visimu. Semua diproses di perangkat ini.</p>' +
        '<fieldset class="vb-source-options"><legend>Sumber isi board</legend>' +
          '<label class="vb-source-option"><input type="radio" name="vb-gen-source" value="description" checked><span><strong>Dari deskripsi visiku</strong><small>Tulis gambaran tahun atau target yang kamu mau.</small></span></label>' +
          '<label class="vb-source-option"><input type="radio" name="vb-gen-source" value="goals" ' + (!activeGoals.length ? 'disabled' : '') + '><span><strong>Dari Target Gweh</strong><small>' + (activeGoals.length ? activeGoals.length + ' target aktif akan dipakai.' : 'Belum ada target aktif. Tambahkan di Target Gweh dulu.') + '</small></span></label>' +
        '</fieldset>' +
        '<div class="vb-gen-description" id="vb-gen-description-wrap">' +
          '<label class="label" for="vb-gen-description">Ceritakan visimu</label>' +
          '<textarea class="input" id="vb-gen-description" rows="4" maxlength="600" placeholder="Contoh: Tahun ini gweh mau lulus kuliah, lebih sehat dengan olahraga rutin, dan mulai menabung untuk liburan."></textarea>' +
          '<small class="vb-gen-hint">Boleh tulis beberapa target dalam satu kalimat atau pisahkan per baris.</small>' +
        '</div>' +
        (hasItems ? '<p class="vb-gen-replace-note">Board ini sudah berisi elemen. Draft baru akan mengganti isi papan; kamu bisa langsung pilih Urungkan untuk memulihkannya.</p>' : '') +
        '<button type="submit" class="btn btn-primary vb-generate-submit">Buat Draft Otomatis</button>' +
      '</form>',
      onMount: function (body) {
        const form = body.querySelector('#vb-generate-form');
        const descriptionWrap = body.querySelector('#vb-gen-description-wrap');
        body.querySelectorAll('input[name="vb-gen-source"]').forEach(function (radio) {
          radio.addEventListener('change', function () {
            descriptionWrap.hidden = radio.value !== 'description';
          });
        });
        form.addEventListener('submit', function (event) {
          event.preventDefault();
          const source = body.querySelector('input[name="vb-gen-source"]:checked').value;
          let draft;
          try {
            draft = source === 'goals'
              ? MH.visionGenerator.generateFromGoals(activeGoals, board.year)
              : MH.visionGenerator.generateFromDescription(body.querySelector('#vb-gen-description').value, board.year);
          } catch (err) {
            MH.toast && MH.toast(err.message);
            return;
          }
          if (hasItems && !window.confirm('Ganti isi board yang sekarang dengan draft baru? Foto lokal yang sudah kamu tambahkan akan tetap dipakai.')) return;
          const photos = board.items.filter(function (current) { return current.type === 'image'; });
          pushUndo(boardId);
          board.items = draft.items.concat(photos);
          board.categories = draft.categories;
          if (!board.wordOfYear) board.wordOfYear = draft.wordOfYear;
          if (!board.motto) board.motto = draft.motto;
          MH.visionGenerator.layoutScrapbook(board.items);
          saveBoard(board);
          MH.closeModal();
          openBoard(boardId);
          MH.toast && MH.toast('Draft Vision Gweh sudah jadi. Kamu bisa edit semua elemennya.');
        });
      }
    });
  }

  function applyAutoLayout(items) {
    const count = items.length;
    if (!count) return;
    const cols = count === 1 ? 1 : (count <= 6 ? 2 : 3);
    const rows = Math.ceil(count / cols);
    const margin = 8;
    const gap = Math.min(4, 12 / Math.max(rows - 1, 1));
    const cellW = (100 - margin * 2 - gap * (cols - 1)) / cols;
    const cellH = (100 - margin * 2 - gap * (rows - 1)) / rows;
    items.forEach(function (item, index) {
      const col = index % cols;
      const row = Math.floor(index / cols);
      if (item.type === 'sticker') {
        item.w = Math.min(18, cellW * 0.45);
        item.h = Math.min(18, cellH * 0.45);
        item.x = margin + col * (cellW + gap) + (cellW - item.w) / 2;
        item.y = margin + row * (cellH + gap) + (cellH - item.h) / 2;
      } else {
        item.w = cellW;
        item.h = cellH;
        item.x = margin + col * (cellW + gap);
        item.y = margin + row * (cellH + gap);
      }
      item.rotate = index % 2 === 0 ? -1 : 1;
      item.zIndex = index + 1;
    });
  }

  function autoArrangeItems(boardId) {
    const board = getBoard(boardId);
    if (!board || !board.items.length) {
      MH.toast && MH.toast('Tambahkan teks atau foto dulu, baru bisa disusun otomatis.');
      return;
    }
    pushUndo(boardId);
    applyAutoLayout(board.items);
    saveBoard(board);
    renderCanvas(boardId);
    renderSidePanel('items', boardId);
    MH.toast && MH.toast('Elemen sudah disusun. Pilih Urungkan kalau mau kembali ke posisi sebelumnya.');
  }

  function undoLastAction(boardId) {
    if (!_undoStack.length) { MH.toast && MH.toast('Tidak ada yang bisa di-undo.'); return; }
    const board = getBoard(boardId);
    if (!board) return;
    const snapshot = JSON.parse(_undoStack.pop());
    if (Array.isArray(snapshot)) {
      board.items = snapshot;
    } else {
      board.items = snapshot.items || [];
      board.wordOfYear = snapshot.wordOfYear || '';
      board.motto = snapshot.motto || '';
      board.categories = snapshot.categories || [];
    }
    saveBoard(board);
    renderCanvas(boardId);
    renderSidePanel('items', boardId);
    const woy = document.querySelector('.vb-woy-input[data-field="wordOfYear"]');
    const motto = document.querySelector('.vb-woy-input[data-field="motto"]');
    if (woy) woy.value = board.wordOfYear;
    if (motto) motto.value = board.motto;
  }

  /* ───────────────────────── side panel ──────────────────────────── */
  function renderSidePanel(tab, boardId) {
    const panel = document.getElementById('vb-side-panel');
    if (!panel) return;
    if (tab === 'items') {
      const board = getBoard(boardId);
      if (!board) return;
      if (!board.items.length) {
        panel.innerHTML = '<p class="vb-side-empty">Belum ada elemen. Gunakan toolbar di bawah canvas untuk menambah.</p>';
        return;
      }
      panel.innerHTML = '<ul class="vb-item-list">' + board.items.map(function (it, idx) {
        const label = it.type === 'image' ? '🖼 Gambar ' + (idx + 1) : (it.type === 'sticker' ? it.content : (esc(it.content).substring(0, 24) + (it.content.length > 24 ? '…' : '')));
        return '<li class="vb-item-row' + (it.id === _selectedItemId ? ' is-selected' : '') + '" data-id="' + it.id + '">' +
          '<span class="vb-item-type-badge">' + it.type + '</span>' +
          '<span class="vb-item-label">' + label + '</span>' +
          '</li>';
      }).join('') + '</ul>';
      panel.querySelectorAll('.vb-item-row').forEach(function (row) {
        row.addEventListener('click', function () { selectItem(row.dataset.id); });
      });
    } else if (tab === 'monthly') {
      renderMonthlySidePanel(boardId, panel);
    } else if (tab === 'goals') {
      renderGoalsSidePanel(boardId, panel);
    }
  }

  function renderMonthlySidePanel(boardId, panel) {
    const board = getBoard(boardId);
    if (!board) return;
    panel.innerHTML = '<p class="vb-side-hint">Preview rencana bulanan. <button class="link-btn" id="vb-go-monthly-full">Buka tampilan penuh →</button></p>' +
      '<div class="vb-monthly-mini">' + MH.MONTH_SHORT.map(function (mn, i) {
        const plan = board.monthlyPlans.find(function (p) { return p.month === i + 1; });
        return '<div class="vb-month-mini-card">' +
          '<div class="vb-month-mini-label">' + mn + '</div>' +
          (plan && plan.theme ? '<div class="vb-month-mini-theme">' + esc(plan.theme) + '</div>' : '<div class="vb-month-mini-empty">—</div>') +
          '</div>';
      }).join('') + '</div>';
    document.getElementById('vb-go-monthly-full').addEventListener('click', function () { renderMonthly(boardId); });
  }

  function renderGoalsSidePanel(boardId, panel) {
    const goals = MH.state.goals || [];
    if (!goals.length) {
      panel.innerHTML = '<p class="vb-side-empty">Belum ada target. Tambahkan di modul <strong>Target Gweh</strong>.</p>';
      return;
    }
    panel.innerHTML = '<p class="vb-side-hint">Target yang terhubung dengan Vision Board.</p>' +
      '<ul class="vb-goal-link-list">' + goals.filter(function (g) { return !g.deletedAt && g.status !== 'archived'; }).map(function (g) {
        const prog = MH.goalProgress ? MH.goalProgress(g) : { percent: 0, detail: '' };
        return '<li class="vb-goal-link-row">' +
          '<span class="vb-goal-link-title">' + esc(g.title) + '</span>' +
          '<div class="vb-goal-link-bar"><div class="vb-goal-link-fill" style="width:' + prog.percent + '%"></div></div>' +
          '<span class="vb-goal-link-pct">' + prog.percent + '%</span>' +
          '</li>';
      }).join('') + '</ul>';
  }

  /* ───────────────────────── monthly page ────────────────────────── */
  function renderMonthly(boardId) {
    _currentBoardId = boardId;
    _currentPage = 'monthly';
    renderActions();
    const el = document.getElementById('vision-body');
    if (!el) return;
    const board = getBoard(boardId);
    if (!board) { renderBoardList(); return; }

    el.innerHTML = '<div class="vb-monthly-wrap">' +
      '<div class="vb-monthly-header">' +
        '<h2 class="vb-monthly-title">📅 Rencana Bulanan ' + esc(String(board.year)) + '</h2>' +
        '<p class="vb-monthly-sub">Isi tema, fokus, dan checklist untuk tiap bulan.</p>' +
      '</div>' +
      '<div class="vb-month-grid" id="vb-month-grid"></div>' +
    '</div>';

    const grid = document.getElementById('vb-month-grid');
    MH.MONTH_NAMES.forEach(function (mn, i) {
      const month = i + 1;
      let plan = board.monthlyPlans.find(function (p) { return p.month === month; });
      if (!plan) {
        plan = MH.normalizeMonthPlan({ month: month });
        board.monthlyPlans.push(plan);
        saveBoard(board);
      }

      const card = document.createElement('div');
      card.className = 'vb-month-card';
      card.innerHTML = '<div class="vb-month-card-head">' +
        '<span class="vb-month-num">' + String(month).padStart(2, '0') + '</span>' +
        '<span class="vb-month-name">' + mn + '</span>' +
        '</div>' +
        '<input class="input vb-month-input" data-month="' + month + '" data-field="theme" placeholder="Tema bulan ini..." value="' + esc(plan.theme) + '">' +
        '<input class="input vb-month-input" data-month="' + month + '" data-field="focus" placeholder="Fokus utama..." value="' + esc(plan.focus) + '">' +
        '<ul class="vb-month-checklist" id="vb-cl-' + month + '">' +
        plan.checklist.map(function (c) {
          return '<li class="vb-cl-item"><label><input type="checkbox" data-cl-id="' + c.id + '" data-month="' + month + '" ' + (c.done ? 'checked' : '') + '> <span>' + esc(c.text) + '</span></label></li>';
        }).join('') +
        '</ul>' +
        '<div class="vb-cl-add-row"><input class="input vb-cl-new" data-month="' + month + '" placeholder="+ Tambah checklist..." style="font-size:0.82rem"></div>';
      grid.appendChild(card);
    });

    // events
    grid.querySelectorAll('.vb-month-input').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const b = getBoard(boardId);
        if (!b) return;
        const m = Number(inp.dataset.month);
        const plan = b.monthlyPlans.find(function (p) { return p.month === m; });
        if (plan) { plan[inp.dataset.field] = inp.value.trim(); saveBoard(b); }
      });
    });

    grid.querySelectorAll('input[data-cl-id]').forEach(function (ck) {
      ck.addEventListener('change', function () {
        const b = getBoard(boardId);
        const m = Number(ck.dataset.month);
        const plan = b.monthlyPlans.find(function (p) { return p.month === m; });
        if (plan) {
          const item = plan.checklist.find(function (c) { return c.id === ck.dataset.clId; });
          if (item) { item.done = ck.checked; saveBoard(b); }
        }
      });
    });

    grid.querySelectorAll('.vb-cl-new').forEach(function (inp) {
      inp.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        const text = inp.value.trim();
        if (!text) return;
        inp.value = '';
        const b = getBoard(boardId);
        const m = Number(inp.dataset.month);
        const plan = b.monthlyPlans.find(function (p) { return p.month === m; });
        if (plan) {
          plan.checklist.push({ id: MH.uid('mc'), text: text, done: false });
          saveBoard(b);
          const cl = document.getElementById('vb-cl-' + m);
          if (cl) {
            const li = document.createElement('li');
            li.className = 'vb-cl-item';
            li.innerHTML = '<label><input type="checkbox"> <span>' + esc(text) + '</span></label>';
            cl.appendChild(li);
            li.querySelector('input').addEventListener('change', function (ev) {
              const last = plan.checklist[plan.checklist.length - 1];
              if (last) { last.done = ev.target.checked; saveBoard(b); }
            });
          }
        }
      });
    });
  }

  /* ───────────────────────── export page ─────────────────────────── */
  function renderExport(boardId) {
    _currentBoardId = boardId;
    _currentPage = 'export';
    renderActions();
    const el = document.getElementById('vision-body');
    if (!el) return;
    const board = getBoard(boardId);
    if (!board) { renderBoardList(); return; }

    el.innerHTML = '<div class="vb-export-wrap">' +
      '<h2>📤 Export Vision Board</h2>' +
      '<p class="view-sub">Ekspor board kamu ke berbagai format.</p>' +
      '<div class="vb-export-grid">' +
        '<button class="vb-export-card" id="vbe-png">🖼 PNG<span>Kualitas tinggi</span></button>' +
        '<button class="vb-export-card" id="vbe-jpg">📷 JPG<span>Ukuran lebih kecil</span></button>' +
        '<button class="vb-export-card" id="vbe-wallpaper">📱 Wallpaper HP<span>1080×1920</span></button>' +
        '<button class="vb-export-card" id="vbe-desktop">🖥 Wallpaper Desktop<span>1920×1080</span></button>' +
      '</div>' +
      '<p class="vb-export-note">⚠️ Gambar yang diupload disimpan lokal di device kamu dan tidak masuk backup JSON.</p>' +
    '</div>';

    function doExport(format) {
      const canvasEl = document.getElementById('vb-canvas');
      if (!canvasEl) {
        // If not in editor, re-render canvas invisibly
        MH.toast && MH.toast('Buka editor terlebih dahulu untuk export.', 3000);
        return;
      }
      loadHtml2Canvas().then(function () {
        const opts = {};
        if (format === 'wallpaper') opts.scale = 1920 / (canvasEl.offsetWidth || 400) * (1920 / 1080);
        return window.html2canvas(canvasEl, { useCORS: true, allowTaint: true, scale: opts.scale || 2 });
      }).then(function (canvas) {
        const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
        const ext = format === 'jpg' ? 'jpg' : 'png';
        const link = document.createElement('a');
        link.href = canvas.toDataURL(mime, 0.9);
        link.download = 'vision-gweh-' + board.year + '.' + ext;
        link.click();
        MH.toast && MH.toast('Export berhasil!');
      }).catch(function (err) {
        MH.toast && MH.toast('Export gagal: ' + err.message);
      });
    }

    document.getElementById('vbe-png').addEventListener('click', function () { openEditorThenExport(boardId, 'png'); });
    document.getElementById('vbe-jpg').addEventListener('click', function () { openEditorThenExport(boardId, 'jpg'); });
    document.getElementById('vbe-wallpaper').addEventListener('click', function () { openEditorThenExport(boardId, 'wallpaper'); });
    document.getElementById('vbe-desktop').addEventListener('click', function () { openEditorThenExport(boardId, 'desktop'); });
  }

  function loadHtml2Canvas() {
    if (window.html2canvas) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function openEditorThenExport(boardId, format) {
    // Open editor and then trigger export after render
    openBoard(boardId);
    setTimeout(function () {
      loadHtml2Canvas().then(function () {
        const canvasEl = document.getElementById('vb-canvas');
        if (!canvasEl) return;
        const board = getBoard(boardId);
        return window.html2canvas(canvasEl, { useCORS: true, allowTaint: true, scale: 2 }).then(function (canvas) {
          const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
          const ext = format === 'jpg' ? 'jpg' : 'png';
          const link = document.createElement('a');
          link.href = canvas.toDataURL(mime, 0.9);
          link.download = 'vision-gweh-' + (board ? board.year : '') + '.' + ext;
          link.click();
          MH.toast && MH.toast('Export berhasil!');
        });
      }).catch(function (e) { MH.toast && MH.toast('Export gagal.'); });
    }, 600);
  }

  /* ───────────────────────── archive page ────────────────────────── */
  function renderArchive() {
    _currentPage = 'archive';
    _currentBoardId = null;
    renderActions();
    const el = document.getElementById('vision-body');
    if (!el) return;
    const archived = MH.state.visionBoards.filter(function (b) { return b.archived; });

    el.innerHTML = '<div class="vb-archive-wrap"><h2>📦 Board Diarsipkan</h2>';
    if (!archived.length) {
      el.innerHTML += '<p class="vb-side-empty">Belum ada board yang diarsipkan.</p>';
    } else {
      el.innerHTML += '<div class="vb-board-grid">' + archived.map(function (b) {
        return '<div class="vb-board-card vb-board-card-archived">' +
          '<div class="vb-card-year">' + esc(formatYear(b.year)) + '</div>' +
          '<div class="vb-card-title">' + esc(b.title) + '</div>' +
          '<div class="vb-card-actions">' +
          '<button class="btn btn-sm" data-action="unarchive" data-id="' + b.id + '">Pulihkan</button>' +
          '<button class="btn btn-sm vb-danger-btn" data-action="delete" data-id="' + b.id + '">Hapus</button>' +
          '</div>' +
          '</div>';
      }).join('') + '</div>';
    }
    el.innerHTML += '</div>';

    el.addEventListener('click', function (ev) {
      const btn = ev.target.closest('[data-action]');
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === 'unarchive') {
        const board = getBoard(id);
        if (board) { board.archived = false; saveBoard(board); MH.toast && MH.toast('Board dipulihkan.'); renderArchive(); }
      } else if (btn.dataset.action === 'delete') {
        if (confirm('Hapus board ini permanen?')) { deleteBoard(id); MH.toast && MH.toast('Board dihapus.'); renderArchive(); }
      }
    });
  }

  /* ───────────────────────── view init ───────────────────────────── */
  MH.views = MH.views || {};
  MH.views.vision = {
    init: function () {},
    render: function () {
      _currentPage = 'list';
      _currentBoardId = null;
      _selectedItemId = null;
      renderBoardList();
    }
  };
})();
