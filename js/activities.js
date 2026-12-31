/* Ngapain yh Gweh: local filtering, recommendations, wishlist, and history. */
(function () {
  'use strict';
  const MH = window.MH;
  const views = MH.views = MH.views || {};
  const defaults = { mood: 'netral', budget: '0', duration: '30', participants: 'solo', location: 'either', energy: 'any', equipment: 'any' };
  let current = [];
  let page = 'find';
  let busy = false;
  let loading = false;
  let failure = '';
  function esc(s) { return MH.esc(String(s == null ? '' : s)); }
  function money(n) { return n ? 'Rp' + Number(n).toLocaleString('id-ID') : 'Gratis'; }
  function inputs() { return Object.assign({}, defaults, MH.state.activityPrefs || {}); }
  function selected(name, value, active) { return '<option value="' + value + '"' + (String(active) === String(value) ? ' selected' : '') + '>' + name + '</option>'; }
  function getActivity(id) { return MH.ACTIVITY_CATALOG.find(function (a) { return a.id === id; }); }
  function eligible(a, f) {
    const cap = f.budget === 'flex' ? Infinity : Number(f.budget);
    if (a.cost > cap || a.duration > Number(f.duration)) return false;
    if (f.participants !== 'any' && a.participants.indexOf(f.participants) < 0) return false;
    if (f.location !== 'either' && a.location.indexOf(f.location) < 0 && a.location.indexOf('either') < 0) return false;
    if (f.equipment === 'none' && a.equipment.length) return false;
    if (f.equipment === 'phone' && a.equipment.some(function (x) { return x !== 'phone'; })) return false;
    return true;
  }
  function score(a, f) {
    let n = a.moods.indexOf(f.mood) >= 0 ? 3 : 0;
    if (f.energy === 'any' || a.energy === f.energy) n += 1;
    if (a.duration <= Math.max(15, Number(f.duration) * 0.65)) n += 1;
    if ((MH.state.activityHistory || []).some(function (h) { return h.activityId === a.id && h.status === 'completed'; })) n -= 1;
    return n;
  }
  function recommend(f, surprise) {
    const history = MH.state.activityHistory || [];
    const candidates = MH.ACTIVITY_CATALOG.filter(function (a) { return a.status === 'active' && eligible(a, f); });
    candidates.sort(function (a, b) {
      const diff = score(b, f) - score(a, f);
      return diff || a.id.localeCompare(b.id);
    });
    if (surprise) {
      const pool = candidates.filter(function (a) { return !history.some(function (h) { return h.activityId === a.id && h.status === 'completed'; }); });
      const options = pool.length ? pool : candidates;
      if (!options.length) return [];
      return [options[Math.floor(Math.random() * options.length)]];
    }
    return candidates.slice(0, 5);
  }
  MH.activityRecommend = recommend;
  function savePrefs(form) {
    const f = {};
    Object.keys(defaults).forEach(function (key) { const field = form.elements[key]; f[key] = field ? field.value : defaults[key]; });
    MH.state.activityPrefs = f;
    MH.save(true);
    return f;
  }
  function isSaved(id) { return (MH.state.activityWishlist || []).indexOf(id) >= 0; }
  function toggleSave(id) {
    const list = MH.state.activityWishlist || (MH.state.activityWishlist = []);
    const at = list.indexOf(id);
    if (at >= 0) list.splice(at, 1); else list.unshift(id);
    MH.save();
  }
  function addHistory(id, status) {
    if (busy) return;
    busy = true;
    const history = MH.state.activityHistory || (MH.state.activityHistory = []);
    const open = history.find(function (h) { return h.activityId === id && h.status === 'in_progress'; });
    if (status === 'in_progress' && open) { busy = false; MH.toast('Aktivitas ini sudah tercatat sedang berjalan.', 'warning'); return; }
    history.unshift({ id: MH.uid('activity'), activityId: id, status: status, createdAt: new Date().toISOString(), feedback: '' });
    MH.save();
    busy = false;
  }
  function updateHistory(id, status) {
    const h = (MH.state.activityHistory || []).find(function (entry) { return entry.id === id; });
    if (!h) return;
    h.status = status;
    h.updatedAt = new Date().toISOString();
    MH.save();
  }
  function card(a, historyRow) {
    const saved = isSaved(a.id);
    return '<article class="activity-card"><div class="activity-card-head"><div><p class="eyebrow">' + esc(a.category) + '</p><h3>' + esc(a.title) + '</h3></div>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-activity-save="' + a.id + '" aria-pressed="' + saved + '">' + (saved ? 'Tersimpan' : 'Simpan') + '</button></div>' +
      '<p class="activity-meta">' + a.duration + ' menit · ' + money(a.cost) + ' · ' + (a.location[0] === 'outdoor' ? 'Outdoor' : 'Indoor') + '</p>' +
      '<details class="activity-detail"><summary>Lihat langkah dan catatan aman</summary><ol>' + a.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      (a.shortVersion ? '<p><strong>Versi singkat:</strong> ' + esc(a.shortVersion) + '</p>' : '') + '<p><strong>Catatan:</strong> ' + esc(a.safety) + '</p></details>' +
      (historyRow ? '<div class="activity-actions"><label class="sr-only" for="status-' + historyRow.id + '">Status aktivitas ' + esc(a.title) + '</label><select class="input" id="status-' + historyRow.id + '" data-history-status="' + historyRow.id + '">' +
        ['in_progress','completed','skipped','abandoned'].map(function (s) { return selected({in_progress:'Sedang dilakukan',completed:'Selesai',skipped:'Dilewati',abandoned:'Dihentikan'}, s, historyRow.status); }).join('') + '</select>' +
        '<label class="sr-only" for="feedback-' + historyRow.id + '">Masukan singkat untuk ' + esc(a.title) + '</label><select class="input" id="feedback-' + historyRow.id + '" data-history-feedback="' + historyRow.id + '">' +
        ['','Cocok','Menarik','Kurang cocok'].map(function (v) { return selected(v || 'Beri masukan', v, historyRow.feedback || ''); }).join('') + '</select></div>' :
      '<div class="activity-actions"><button type="button" class="btn btn-primary" data-activity-start="' + a.id + '">Mulai kegiatan</button><button type="button" class="btn btn-ghost" data-activity-skip="' + a.id + '">Lewati</button></div>') + '</article>';
  }
  function nav() { return '<div class="activity-tabs" role="group" aria-label="Bagian Ngapain yh Gweh">' +
    [['find','Cari kegiatan'],['wishlist','Wishlist'],['history','Riwayat']].map(function (x) { return '<button type="button" class="btn ' + (page === x[0] ? 'btn-primary' : 'btn-ghost') + '" data-activity-page="' + x[0] + '" aria-pressed="' + (page === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function formMarkup(f) {
    return '<form id="activity-form" class="activity-form">' +
      '<div class="form-grid">' +
      '<div class="field"><label class="label" for="act-mood">Kondisi saat ini</label><select class="input" id="act-mood" name="mood">' + ['bosan','senang','capek','gelisah','sedih','semangat','netral'].map(function (v) { return selected(v[0].toUpperCase()+v.slice(1),v,f.mood); }).join('') + '</select></div>' +
      '<div class="field"><label class="label" for="act-budget">Batas biaya</label><select class="input" id="act-budget" name="budget">' + [['0','Rp0'],['25000','Sampai Rp25.000'],['50000','Sampai Rp50.000'],['flex','Fleksibel']].map(function (x) { return selected(x[1],x[0],f.budget); }).join('') + '</select></div>' +
      '<div class="field"><label class="label" for="act-duration">Waktu tersedia</label><select class="input" id="act-duration" name="duration">' + [['15','15 menit'],['30','30 menit'],['60','1 jam'],['120','2 jam atau lebih']].map(function (x) { return selected(x[1],x[0],f.duration); }).join('') + '</select></div>' +
      '<div class="field"><label class="label" for="act-people">Peserta</label><select class="input" id="act-people" name="participants">' + [['solo','Sendirian'],['friends','Teman'],['family','Pasangan / keluarga'],['any','Bebas']].map(function (x) { return selected(x[1],x[0],f.participants); }).join('') + '</select></div>' +
      '<div class="field"><label class="label" for="act-location">Lokasi kegiatan</label><select class="input" id="act-location" name="location">' + [['indoor','Indoor'],['outdoor','Outdoor'],['either','Bebas']].map(function (x) { return selected(x[1],x[0],f.location); }).join('') + '</select></div>' +
      '<div class="field"><label class="label" for="act-energy">Energi</label><select class="input" id="act-energy" name="energy">' + [['any','Bebas'],['low','Rendah'],['medium','Sedang'],['high','Tinggi']].map(function (x) { return selected(x[1],x[0],f.energy); }).join('') + '</select></div>' +
      '<div class="field"><label class="label" for="act-equipment">Peralatan</label><select class="input" id="act-equipment" name="equipment">' + [['any','Apa saja'],['none','Tanpa alat'],['phone','HP boleh']].map(function (x) { return selected(x[1],x[0],f.equipment); }).join('') + '</select></div>' +
      '</div><div class="activity-actions"><button class="btn btn-primary" type="submit">Cari kegiatan</button><button class="btn btn-ghost" type="button" id="activity-surprise">Surprise Me</button></div></form>';
  }
  function render() {
    const root = document.getElementById('activities-body');
    if (!root) return;
    let content = nav() + '<div class="activity-tools"><button type="button" class="btn btn-ghost btn-sm" id="activity-clear-data">Hapus data kegiatan</button></div>';
    if (page === 'find') {
      const f = inputs();
      content += formMarkup(f) + '<section aria-live="polite" aria-label="Rekomendasi kegiatan">' +
        (failure ? '<p class="activity-empty" role="alert">Rekomendasi gagal dibuat. Coba cari lagi. ' + esc(failure) + '</p>' : loading ? '<p class="activity-empty" role="status">Sedang mencocokkan kegiatan dengan kondisimu…</p>' : current.length ? '<h2 class="activity-results-title">Pilihan buat kamu</h2>' + current.map(function (a) { return card(a); }).join('') : '<p class="activity-empty">Isi kondisi di atas, lalu pilih Cari kegiatan. Syarat biaya, waktu, peserta, lokasi, dan alat tetap berlaku.</p>') + '</section>';
    } else if (page === 'wishlist') {
      const list = (MH.state.activityWishlist || []).map(getActivity).filter(Boolean);
      content += list.length ? list.map(function (a) { return card(a); }).join('') : '<p class="activity-empty">Wishlist masih kosong. Simpan kegiatan dari hasil rekomendasi untuk melihatnya di sini.</p>';
    } else {
      const list = MH.state.activityHistory || [];
      content += list.length ? list.map(function (h) { const a = getActivity(h.activityId); return a ? card(a, h) : ''; }).join('') : '<p class="activity-empty">Belum ada riwayat. Mulai kegiatan dari rekomendasi untuk mencatatnya di sini.</p>';
    }
    root.innerHTML = content;
    bind(root);
  }
  function bind(root) {
    const form = root.querySelector('#activity-form');
    function runSearch(surpriseMode) {
      const f = savePrefs(form);
      loading = true; failure = ''; current = []; render();
      window.setTimeout(function () {
        try { current = recommend(f, surpriseMode); }
        catch (err) { failure = 'Periksa ulang kondisi atau muat ulang halaman.'; console.error('[Ngapain yh Gweh] Rekomendasi gagal:', err); }
        loading = false; render();
      }, 0);
    }
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); runSearch(false); });
    const surprise = root.querySelector('#activity-surprise');
    if (surprise) surprise.addEventListener('click', function () { runSearch(true); });
    const clear = root.querySelector('#activity-clear-data');
    if (clear) clear.addEventListener('click', function () { MH.confirm({ title: 'Hapus data kegiatan?', message: 'Wishlist, riwayat, dan kondisi terakhir Ngapain yh Gweh akan dihapus dari perangkat ini.', confirmLabel: 'Hapus data kegiatan', danger: true, onConfirm: function () { MH.state.activityPrefs = {}; MH.state.activityWishlist = []; MH.state.activityHistory = []; current = []; MH.save(); render(); } }); });
    root.querySelectorAll('[data-activity-page]').forEach(function (b) { b.addEventListener('click', function () { page = b.dataset.activityPage; render(); }); });
    root.querySelectorAll('[data-activity-save]').forEach(function (b) { b.addEventListener('click', function () { toggleSave(b.dataset.activitySave); render(); }); });
    root.querySelectorAll('[data-activity-start]').forEach(function (b) { b.addEventListener('click', function () { addHistory(b.dataset.activityStart, 'in_progress'); MH.toast('Aktivitas dicatat mulai.', 'success'); render(); }); });
    root.querySelectorAll('[data-activity-skip]').forEach(function (b) { b.addEventListener('click', function () { addHistory(b.dataset.activitySkip, 'skipped'); render(); }); });
    root.querySelectorAll('[data-history-status]').forEach(function (s) { s.addEventListener('change', function () { updateHistory(s.dataset.historyStatus, s.value); }); });
    root.querySelectorAll('[data-history-feedback]').forEach(function (s) { s.addEventListener('change', function () { const h = (MH.state.activityHistory || []).find(function (x) { return x.id === s.dataset.historyFeedback; }); if (h) { h.feedback = s.value; MH.save(); } }); });
  }
  views.activities = { init: function () {}, render: render };
})();
