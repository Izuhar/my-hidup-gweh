/* my hidup gweh: local-only Vision Gweh draft generator */
(function () {
  'use strict';
  const MH = window.MH;
  const CATEGORIES = [
    { label: 'Pendidikan', words: ['kuliah', 'sekolah', 'belajar', 'lulus', 'beasiswa', 'ujian', 'kelas', 'kursus'] },
    { label: 'Karier', words: ['kerja', 'karier', 'karir', 'pekerjaan', 'usaha', 'bisnis', 'promosi', 'freelance'] },
    { label: 'Keuangan', words: ['uang', 'tabung', 'tabungan', 'dana', 'investasi', 'utang', 'gaji', 'finansial'] },
    { label: 'Kesehatan', words: ['sehat', 'olahraga', 'gym', 'lari', 'tidur', 'makan', 'mental', 'berat badan'] },
    { label: 'Hubungan', words: ['keluarga', 'teman', 'pasangan', 'hubungan', 'cinta', 'sosial'] },
    { label: 'Travel & Pengalaman', words: ['travel', 'liburan', 'jalan-jalan', 'wisata', 'negara', 'perjalanan'] },
    { label: 'Kreativitas', words: ['tulis', 'menulis', 'musik', 'foto', 'seni', 'gambar', 'kreatif', 'konten'] },
    { label: 'Spiritualitas', words: ['doa', 'ibadah', 'spiritual', 'agama', 'bersyukur'] },
    { label: 'Pertumbuhan Diri', words: ['berkembang', 'disiplin', 'konsisten', 'skill', 'keterampilan', 'baca', 'percaya diri'] }
  ];

  function escText(value) { return String(value || '').trim(); }
  function item(type, content, options) {
    const opts = options || {};
    return MH.normalizeVisionItem(Object.assign({
      type: type,
      content: content,
      x: 8,
      y: 8,
      w: type === 'sticker' ? 12 : 36,
      h: type === 'sticker' ? 12 : 16,
      rotate: 0,
      fontSize: type === 'sticker' ? 34 : 16,
      color: '#252B28',
      bgColor: 'transparent',
      zIndex: 1
    }, opts));
  }

  function classify(text) {
    const value = String(text || '').toLocaleLowerCase('id-ID');
    const hits = CATEGORIES.filter(function (cat) {
      return cat.words.some(function (word) { return value.indexOf(word) !== -1; });
    }).map(function (cat) { return cat.label; });
    return hits.length ? hits : ['Pertumbuhan Diri'];
  }

  function splitDescription(description) {
    const lines = String(description || '').split(/[\n.!?;]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (lines.length > 1) return lines.slice(0, 8);
    const whole = String(description || '').trim();
    if (whole.length <= 100) return whole ? [whole] : [];
    const chunks = whole.split(/,| dan /i).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 8; });
    return chunks.length > 1 ? chunks.slice(0, 8) : [whole.slice(0, 150)];
  }

  function chooseTheme(texts) {
    const all = texts.join(' ').toLocaleLowerCase('id-ID');
    if (/sehat|olahraga|mental|tidur/.test(all)) return { word: 'Seimbang', motto: 'Rawat diri, satu langkah setiap hari.' };
    if (/belajar|kuliah|lulus|skill|berkembang/.test(all)) return { word: 'Bertumbuh', motto: 'Terus belajar, terus bertumbuh.' };
    if (/tabung|uang|investasi|dana|keuangan/.test(all)) return { word: 'Terarah', motto: 'Pilih langkah kecil yang mendekatkan ke tujuan.' };
    if (/berani|takut|coba|mulai/.test(all)) return { word: 'Berani', motto: 'Mulai dulu; berkembang sambil jalan.' };
    if (/kerja|karier|usaha|bisnis/.test(all)) return { word: 'Fokus', motto: 'Kerjakan yang penting dengan konsisten.' };
    return { word: 'Bertumbuh', motto: 'Pelan-pelan, tetap bergerak ke arah yang gweh pilih.' };
  }

  function makeDraft(title, texts, year, categories) {
    const cleaned = texts.map(escText).filter(Boolean).slice(0, 8);
    if (!cleaned.length) throw new Error('Belum ada isi visi yang bisa dibuat.');
    const theme = chooseTheme(cleaned);
    const found = [];
    cleaned.forEach(function (text) {
      classify(text).forEach(function (cat) { if (found.indexOf(cat) === -1) found.push(cat); });
    });
    const selectedCats = (categories && categories.length ? categories : found).slice(0, 6);
    const items = [
      item('text', String(year) + ' · ' + title, { w: 62, h: 13, fontSize: 24, fontWeight: 'bold', color: '#28594F' }),
      item('quote', '“' + theme.motto + '”', { w: 68, h: 13, fontSize: 16, color: '#514943' })
    ];
    cleaned.forEach(function (text, index) {
      items.push(item('text', text, {
        w: 37,
        h: Math.max(13, Math.min(22, 10 + Math.ceil(text.length / 26) * 4)),
        fontSize: 14,
        fontWeight: index === 0 ? 'bold' : 'normal',
        bgColor: index % 2 ? '#F1E6D5' : '#FFFDF8',
        rotate: index % 2 ? 1 : -1
      }));
    });
    selectedCats.forEach(function (category) {
      items.push(item('category-tag', category, { w: 28, h: 9, fontSize: 12, bgColor: '#E8DCC8' }));
    });
    items.push(item('sticker', '🌱', { w: 12, h: 12, fontSize: 34 }));
    return { wordOfYear: theme.word, motto: theme.motto, categories: selectedCats, items: items };
  }

  function generateFromDescription(description, year) {
    const texts = splitDescription(description);
    if (!texts.length) throw new Error('Tulis dulu visi atau target yang ingin kamu capai.');
    return makeDraft('Visi Gweh', texts, year);
  }

  function generateFromGoals(goals, year) {
    const active = (Array.isArray(goals) ? goals : []).filter(function (goal) {
      return goal && !goal.deletedAt && goal.status !== 'done' && goal.status !== 'archived' && escText(goal.title);
    }).slice(0, 8);
    if (!active.length) throw new Error('Belum ada target aktif di Target Gweh. Tambahkan target dulu atau pilih sumber deskripsi.');
    const texts = active.map(function (goal) { return escText(goal.title); });
    const cats = [];
    active.forEach(function (goal) {
      const mapped = goal.category === 'Kuliah' ? 'Pendidikan' : goal.category === 'Kerja' ? 'Karier' : goal.category === 'Kesehatan' ? 'Kesehatan' : goal.category === 'Keuangan' ? 'Keuangan' : classify(goal.title)[0];
      if (cats.indexOf(mapped) === -1) cats.push(mapped);
    });
    return makeDraft('Target Gweh', texts, year, cats);
  }

  MH.visionGenerator = {
    generateFromDescription: generateFromDescription,
    generateFromGoals: generateFromGoals,
    classify: classify
  };
})();
