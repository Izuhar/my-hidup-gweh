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
    const palette = selectedCats.indexOf('Hubungan') !== -1 || selectedCats.indexOf('Kesehatan') !== -1
      ? ['#F5D8D8', '#F8E8D9', '#FFF9EF', '#EBC4CF']
      : ['#E5E9D5', '#F4E5B7', '#FFF9EF', '#E6D8C8'];
    const items = [
      item('text', String(year) + ' · ' + String(title || 'Visi Gweh').toLocaleUpperCase('id-ID'), { w: 82, h: 13, fontSize: 26, fontWeight: 'bold', color: '#28594F' }),
      item('quote', '“' + theme.motto + '”', { w: 68, h: 12, fontSize: 16, color: '#514943', bgColor: palette[2] })
    ];
    cleaned.forEach(function (text, index) {
      items.push(item('text', text, {
        w: 39,
        h: Math.max(12, Math.min(18, 10 + Math.ceil(text.length / 32) * 3)),
        fontSize: 14,
        fontWeight: index === 0 ? 'bold' : 'normal',
        bgColor: palette[index % palette.length],
        rotate: index % 2 ? 1.5 : -1.5
      }));
    });
    selectedCats.forEach(function (category) {
      items.push(item('category-tag', category, { w: 26, h: 8, fontSize: 12, bgColor: palette[1] }));
    });
    items.push(item('sticker', '✿', { w: 12, h: 12, fontSize: 34 }));
    items.push(item('sticker', '♡', { w: 10, h: 10, fontSize: 30 }));
    items.push(item('sticker', '✦', { w: 10, h: 10, fontSize: 28 }));
    layoutScrapbook(items);
    return { wordOfYear: theme.word, motto: theme.motto, categories: selectedCats, items: items };
  }

  function layoutScrapbook(items) {
    const title = items[0];
    const quote = items[1];
    if (title) Object.assign(title, { x: 9, y: 5, w: 82, h: 13, rotate: -2, zIndex: 10 });
    if (quote) Object.assign(quote, { x: 17, y: 19, w: 66, h: 10, rotate: 1.5, zIndex: 9 });

    const cardSlots = [
      { x: 6, y: 35, w: 42, h: 12, r: -2 }, { x: 53, y: 33, w: 41, h: 14, r: 2 },
      { x: 9, y: 51, w: 39, h: 12, r: 1.5 }, { x: 54, y: 50, w: 40, h: 13, r: -1 },
      { x: 5, y: 68, w: 42, h: 12, r: -1.5 }, { x: 54, y: 67, w: 40, h: 13, r: 2 },
      { x: 14, y: 84, w: 70, h: 10, r: -1 }
    ];
    const tagSlots = [
      { x: 5, y: 30, r: -3 }, { x: 67, y: 29, r: 2 }, { x: 8, y: 47, r: 2 },
      { x: 67, y: 46, r: -2 }, { x: 5, y: 64, r: -2 }, { x: 67, y: 63, r: 3 }
    ];
    const stickerSlots = [
      { x: 82, y: 13, r: 10 }, { x: 2, y: 83, r: -8 }, { x: 83, y: 83, r: 6 }
    ];
    let cardIndex = 0, tagIndex = 0, stickerIndex = 0, imageIndex = 0;
    items.slice(2).forEach(function (entry) {
      if (entry.type === 'text') {
        const slot = cardSlots[cardIndex % cardSlots.length];
        Object.assign(entry, { x: slot.x, y: slot.y, w: slot.w, h: slot.h, rotate: slot.r, zIndex: 5 + cardIndex });
        cardIndex++;
      } else if (entry.type === 'category-tag') {
        const slot = tagSlots[tagIndex % tagSlots.length];
        Object.assign(entry, { x: slot.x, y: slot.y, w: 26, h: 7, rotate: slot.r, zIndex: 12 + tagIndex });
        tagIndex++;
      } else if (entry.type === 'sticker') {
        const slot = stickerSlots[stickerIndex % stickerSlots.length];
        Object.assign(entry, { x: slot.x, y: slot.y, w: 12, h: 12, rotate: slot.r, zIndex: 15 + stickerIndex });
        stickerIndex++;
      } else if (entry.type === 'image') {
        const photoSlots = [
          { x: 54, y: 25, w: 37, h: 19, r: 3 }, { x: 7, y: 61, w: 35, h: 19, r: -3 },
          { x: 58, y: 78, w: 34, h: 17, r: 2 }, { x: 8, y: 20, w: 32, h: 17, r: -2 }
        ];
        const slot = photoSlots[imageIndex % photoSlots.length];
        Object.assign(entry, { x: slot.x, y: slot.y, w: slot.w, h: slot.h, rotate: slot.r, zIndex: 3 + imageIndex });
        imageIndex++;
      }
    });
    return items;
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
    layoutScrapbook: layoutScrapbook,
    classify: classify
  };
})();
