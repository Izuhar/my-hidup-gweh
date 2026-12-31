/* my hidup gweh: UI primitives (icons, modal, toast, sheet) */
(function () {
  'use strict';
  const MH = (window.MH = window.MH || {});

  const PATHS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    check: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="m8 12.5 2.8 2.8L16 9.6"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h12"/><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M16 13.5h2"/>',
    repeat: '<path d="M17 2.5 21 6.5l-4 4"/><path d="M3 11V9a2.5 2.5 0 0 1 2.5-2.5H21"/><path d="M7 21.5l-4-4 4-4"/><path d="M21 13v2a2.5 2.5 0 0 1-2.5 2.5H3"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.2c.9 1.2 2.1 1.8 3.5 1.8s2.6-.6 3.5-1.8"/><path d="M9 9.5h.01M15 9.5h.01"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
    edit: '<path d="M4 20h4L20 8l-4-4L4 16v4Z"/><path d="m14 6 4 4"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/><path d="M10 12h4"/>',
    restore: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
    bell: '<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="5" width="3" height="12"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    columns: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="9.5" y="4" width="5" height="16" rx="1.5"/><rect x="16" y="4" width="5" height="16" rx="1.5"/>',
    calendarGrid: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>',
    download: '<path d="M12 4v11"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/>',
    upload: '<path d="M12 16V5"/><path d="m7 9 5-5 5 5"/><path d="M4 20h16"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    heart: '<path d="M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.7-7 10-7 10Z"/>',
    note: '<path d="M5 4h14v16H5z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
    inbox: '<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 5h14l2 8v6H3v-6Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    bug: '<path d="m8 2 1.8 1.8M16 2l-1.8 1.8M3 11h18M5 11v6a7 7 0 0 0 14 0v-6"/><path d="M9 18v3M15 18v3"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  };

  MH.icon = function (name, size) {
    const s = size || 18;
    const inner = PATHS[name] || PATHS.info;
    return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + '</svg>';
  };

  MH.brandMark = function (size) {
    const s = size || 38;
    return '<svg class="brand-logo" width="' + s + '" height="' + s + '" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="14" fill="#28594F"/><g transform="translate(32 32) scale(.88) translate(-34.5 -36.5)"><g fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 46V34a5.5 5.5 0 0 1 11 0V46M19 34a5.5 5.5 0 0 1 11 0V46M30 17V46M30 34a5.5 5.5 0 0 1 11 0V46" stroke="#F7F6F1"/><path d="M61 34.5a6 6 0 0 0-12 0V40a6 6 0 0 0 12 0M61 34.5V50a6 6 0 0 1-10.6 3.86" stroke="#F7F6F1"/></g><circle cx="13.5" cy="19.5" r="3.5" fill="#F4E9BD"/></g></svg>';
  };

  MH.hydrateIcons = function (root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
      const name = el.getAttribute('data-icon');
      el.innerHTML = MH.icon(name, el.getAttribute('data-icon-size') ? Number(el.getAttribute('data-icon-size')) : 20);
    });
  };

  MH.esc = function (value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  MH.uid = function (prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  };

  /* Toast */
  MH.toast = function (message, type) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    root.innerHTML = '';
    const el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'success');
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    dot.setAttribute('aria-hidden', 'true');
    const txt = document.createElement('span');
    txt.textContent = message;
    el.appendChild(dot);
    el.appendChild(txt);
    root.appendChild(el);
    clearTimeout(MH._toastTimer);
    MH._toastTimer = setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3600);
  };

  /* Modal */
  let lastFocused = null;

  MH.openModal = function (opts) {
    const root = document.getElementById('modal-root');
    const panel = document.getElementById('modal-panel');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');
    if (!root || !panel || !title || !body) return;
    if (root.hidden) lastFocused = document.activeElement;
    title.textContent = opts.title || '';
    panel.classList.toggle('modal-wide', Boolean(opts.wide));
    body.innerHTML = opts.html || '';
    root.hidden = false;
    document.body.classList.add('modal-open');
    if (typeof opts.onMount === 'function') opts.onMount(body);
    window.requestAnimationFrame(function () {
      const target = body.querySelector('[autofocus], input:not([type="hidden"]):not([disabled]), select, textarea, button');
      if (target) {
        try { target.focus(); } catch (e) { /* ignore */ }
      } else {
        const closeBtn = panel.querySelector('[data-close-modal]');
        if (closeBtn) closeBtn.focus();
      }
    });
  };

  MH.closeModal = function () {
    const root = document.getElementById('modal-root');
    if (!root || root.hidden) return;
    root.hidden = true;
    document.getElementById('modal-body').innerHTML = '';
    if (!document.getElementById('more-sheet').hidden) return;
    document.body.classList.remove('modal-open');
    if (lastFocused && document.contains(lastFocused)) {
      try { lastFocused.focus(); } catch (e) { /* ignore */ }
    }
    lastFocused = null;
  };

  MH.confirm = function (opts) {
    MH.openModal({
      title: opts.title || 'Konfirmasi',
      html:
        '<p class="modal-text">' + MH.esc(opts.message || '') + '</p>' +
        '<div class="modal-actions">' +
        '<button type="button" class="btn btn-ghost" data-close-modal>' + MH.esc(opts.cancelLabel || 'Batal') + '</button>' +
        '<button type="button" class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" id="confirm-ok">' + MH.esc(opts.confirmLabel || 'Lanjutkan') + '</button>' +
        '</div>',
      onMount: function (body) {
        body.querySelector('#confirm-ok').addEventListener('click', function () {
          MH.closeModal();
          if (typeof opts.onConfirm === 'function') opts.onConfirm();
        });
      }
    });
  };

  /* Mobile "Lainnya" sheet */
  MH.openSheet = function () {
    const sheet = document.getElementById('more-sheet');
    if (!sheet) return;
    sheet.hidden = false;
    document.body.classList.add('modal-open');
    const first = sheet.querySelector('a, button');
    if (first) first.focus();
  };

  MH.closeSheet = function () {
    const sheet = document.getElementById('more-sheet');
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    if (document.getElementById('modal-root').hidden) document.body.classList.remove('modal-open');
    const trigger = document.getElementById('open-more');
    if (trigger) trigger.focus();
  };

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-close-modal]')) MH.closeModal();
    if (e.target.closest('[data-close-sheet]')) MH.closeSheet();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    const modal = document.getElementById('modal-root');
    const sheet = document.getElementById('more-sheet');
    if (modal && !modal.hidden) {
      MH.closeModal();
    } else if (sheet && !sheet.hidden) {
      MH.closeSheet();
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    MH.hydrateIcons(document);
    const closeModalBtns = document.querySelectorAll('.modal-head [data-close-modal], .sheet-head [data-close-sheet]');
    closeModalBtns.forEach(function (btn) {
      btn.innerHTML = MH.icon('x', 20);
    });
    const quickAddBtn = document.getElementById('top-quick-add');
    if (quickAddBtn) quickAddBtn.innerHTML = MH.icon('plus', 18) + '<span>Tambah cepat</span>';
    document.querySelectorAll('.brand-mark').forEach(function (el) {
      if (!el.querySelector('svg')) el.innerHTML = MH.brandMark(38);
    });
  });
})();
