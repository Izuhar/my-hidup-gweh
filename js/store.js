/* my hidup gweh: data store, helpers, persistence */
(function () {
  'use strict';
  const MH = (window.MH = window.MH || {});
  const STORAGE_KEY = 'my_hidup_gweh_state';

  const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const DAY_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  MH.DAY_NAMES = DAY_NAMES;
  MH.DAY_SHORT = DAY_SHORT;
  MH.MONTH_NAMES = MONTH_NAMES;
  MH.MONTH_SHORT = MONTH_SHORT;

  MH.MOODS = [
    { value: 'very-good', label: 'Sangat Baik', short: 'Sangat baik', emoji: '😄', tone: 'mint', level: 5 },
    { value: 'good', label: 'Baik', short: 'Baik', emoji: '🙂', tone: 'sage', level: 4 },
    { value: 'neutral', label: 'Biasa', short: 'Biasa', emoji: '😐', tone: 'butter', level: 3 },
    { value: 'low', label: 'Rendah', short: 'Rendah', emoji: '😔', tone: 'peach', level: 2 },
    { value: 'very-low', label: 'Sangat Rendah', short: 'Sangat rendah', emoji: '😢', tone: 'lavender', level: 1 }
  ];

  MH.EMOTION_TAGS = ['Senang', 'Tenang', 'Bersemangat', 'Bersyukur', 'Cemas', 'Lelah', 'Kecewa', 'Bingung', 'Marah', 'Bangga'];
  MH.CONTEXT_TAGS = ['Kuliah', 'Kerja', 'Keluarga', 'Teman', 'Kesehatan', 'Keuangan', 'Pribadi', 'Istirahat'];
  MH.TASK_CATEGORIES = ['Pribadi', 'Kuliah', 'Kerja', 'Rumah', 'Kesehatan', 'Keuangan', 'Sosial'];
  MH.PRIORITIES = [
    { value: 'low', label: 'Rendah' },
    { value: 'medium', label: 'Sedang' },
    { value: 'high', label: 'Tinggi' },
    { value: 'urgent', label: 'Mendesak' }
  ];
  MH.PRIORITY_LABELS = { low: 'Rendah', medium: 'Sedang', high: 'Tinggi', urgent: 'Mendesak' };
  MH.TASK_STATUS = [
    { value: 'todo', label: 'Belum mulai' },
    { value: 'in-progress', label: 'Dikerjakan' },
    { value: 'done', label: 'Selesai' },
    { value: 'archived', label: 'Diarsipkan' }
  ];
  MH.STATUS_LABELS = { todo: 'Belum mulai', 'in-progress': 'Dikerjakan', done: 'Selesai', archived: 'Diarsipkan' };
  MH.GOAL_CATEGORIES = ['Pribadi', 'Kuliah', 'Kerja', 'Kesehatan', 'Keuangan', 'Keterampilan', 'Sosial'];
  MH.HABIT_ICONS = ['leaf', 'heart', 'note', 'clock', 'wallet', 'target', 'smile', 'repeat', 'flag', 'check'];
  MH.HABIT_COLORS = [
    { value: 'mint', label: 'Mint' },
    { value: 'lavender', label: 'Lavender' },
    { value: 'peach', label: 'Persik' },
    { value: 'butter', label: 'Kuning lembut' },
    { value: 'slate', label: 'Biru keabu' }
  ];
  MH.ACCENTS = [
    { value: 'brand', label: 'Hijau pinus' },
    { value: 'blue', label: 'Biru teduh' },
    { value: 'plum', label: 'Ungu tua' },
    { value: 'clay', label: 'Terakota' }
  ];
  MH.MODULES = [
    { id: 'tasks', label: 'Tugas Gweh', hash: '#tasks', icon: 'check', desc: 'Daftar tugas, subtugas, dan tenggat.' },
    { id: 'money', label: 'Uang Gweh', hash: '#money', icon: 'wallet', desc: 'Transaksi, anggaran, dan target tabungan.' },
    { id: 'habits', label: 'Habit Gweh', hash: '#habits', icon: 'repeat', desc: 'Kebiasaan mingguan yang fleksibel.' },
    { id: 'mood', label: 'Mood Gweh', hash: '#mood', icon: 'smile', desc: 'Check-in suasana hati dan jurnal singkat.' },
    { id: 'goals', label: 'Target Gweh', hash: '#goals', icon: 'target', desc: 'Target jangka panjang dan milestone.' },
    { id: 'review', label: 'Review Mingguan', hash: '#review', icon: 'calendar', desc: 'Rangkuman data dan refleksi mingguan.' },
    { id: 'activities', label: 'Ngapain yh Gweh', hash: '#activities', icon: 'smile', desc: 'Cari kegiatan yang cocok dengan kondisi saat ini.' },
    { id: 'vision', label: 'Vision Gweh', hash: '#vision', icon: 'target', desc: 'Vision board tahunan, Word of the Year, dan rencana bulanan.' }
  ];

  /* ---------- Date helpers ---------- */
  function pad(n) { return String(n).padStart(2, '0'); }

  MH.dateStr = function (d) {
    const dt = d instanceof Date ? d : new Date();
    return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
  };
  MH.parseDate = function (s) {
    if (!s) return new Date();
    const p = String(s).split('-').map(Number);
    if (p.length < 3 || isNaN(p[0])) return new Date();
    return new Date(p[0], p[1] - 1, p[2]);
  };
  MH.today = function () { return MH.dateStr(new Date()); };
  MH.addDays = function (s, n) {
    const d = MH.parseDate(s);
    d.setDate(d.getDate() + n);
    return MH.dateStr(d);
  };
  MH.addMonths = function (s, months, anchorDay) {
    const base = MH.parseDate(s || MH.today());
    const mIdx = base.getMonth() + months;
    const year = base.getFullYear() + Math.floor(mIdx / 12);
    const month = ((mIdx % 12) + 12) % 12;
    const days = new Date(year, month + 1, 0).getDate();
    const pref = Number(anchorDay);
    const rawDay = pref >= 1 && pref <= 31 ? pref : base.getDate();
    return year + '-' + pad(month + 1) + '-' + pad(Math.min(rawDay, days));
  };
  MH.nowTime = function () {
    const d = new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  };
  MH.weekday = function (s) { return MH.parseDate(s).getDay(); };
  MH.weekStartDay = function () {
    const v = MH.state && MH.state.prefs ? Number(MH.state.prefs.weekStartDay) : 1;
    return isNaN(v) ? 1 : v;
  };
  MH.startOfWeek = function (s, startDay) {
    const target = startDay == null ? MH.weekStartDay() : startDay;
    const d = MH.parseDate(s || MH.today());
    const diff = (d.getDay() - target + 7) % 7;
    d.setDate(d.getDate() - diff);
    return MH.dateStr(d);
  };
  MH.endOfWeek = function (s, startDay) {
    return MH.addDays(MH.startOfWeek(s, startDay), 6);
  };
  MH.weekDates = function (weekStart) {
    const out = [];
    for (let i = 0; i < 7; i++) out.push(MH.addDays(weekStart, i));
    return out;
  };
  MH.monthKey = function (s) { return String(s || MH.today()).slice(0, 7); };
  MH.daysInMonth = function (key) {
    const p = String(key).split('-').map(Number);
    return new Date(p[0], p[1], 0).getDate();
  };
  MH.monthLabel = function (key) {
    const p = String(key).split('-').map(Number);
    return MONTH_NAMES[p[1] - 1] + ' ' + p[0];
  };
  MH.shiftMonth = function (key, delta) {
    const p = String(key).split('-').map(Number);
    const d = new Date(p[0], p[1] - 1 + delta, 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  };
  MH.dayName = function (s, short) {
    const i = MH.weekday(s);
    return short ? DAY_SHORT[i] : DAY_NAMES[i];
  };
  MH.formatDate = function (s, style) {
    if (!s) return '';
    const mode = style || (MH.state && MH.state.prefs ? MH.state.prefs.dateFormat : 'long');
    const d = MH.parseDate(s);
    if (mode === 'iso') return s;
    if (mode === 'short') return d.getDate() + ' ' + MONTH_SHORT[d.getMonth()] + ' ' + d.getFullYear();
    return DAY_NAMES[d.getDay()] + ', ' + d.getDate() + ' ' + MONTH_NAMES[d.getMonth()] + ' ' + d.getFullYear();
  };
  MH.relativeDay = function (s) {
    if (!s) return '';
    const t = MH.today();
    const diff = Math.round((MH.parseDate(s) - MH.parseDate(t)) / 86400000);
    if (diff === 0) return 'Hari ini';
    if (diff === 1) return 'Besok';
    if (diff === -1) return 'Kemarin';
    return MH.formatDate(s, 'short');
  };

  /* ---------- Number & format helpers ---------- */
  MH.rupiah = function (n) {
    const v = Math.round(Number(n) || 0);
    const cur = (MH.state && MH.state.prefs && MH.state.prefs.currency) || 'IDR';
    const prefix = { IDR: 'Rp', USD: '$', SGD: 'S$' }[cur] || 'Rp';
    return prefix + v.toLocaleString('id-ID');
  };
  MH.num = function (n) {
    return (Number(n) || 0).toLocaleString('id-ID');
  };
  MH.clamp = function (n, min, max) { return Math.min(Math.max(n, min), max); };
  MH.pct = function (part, total) {
    if (!total || total <= 0) return 0;
    return MH.clamp(Math.round((part / total) * 100), 0, 100);
  };
  MH.parseAmount = function (value) {
    const digits = String(value == null ? '' : value).replace(/\D/g, '');
    if (!digits) return 0;
    const n = parseInt(digits, 10);
    return isFinite(n) ? n : 0;
  };
  MH.formatAmountInput = function (n) {
    if (n == null || n === '') return '';
    const num = Number(n);
    if (!isFinite(num)) return '';
    return num.toLocaleString('id-ID');
  };

  /* ---------- Schema versioning ---------- */
  // Naikkan SCHEMA_VERSION setiap kali normalizeState berubah secara incompatible.
  // runMigrations() dijalankan saat load — migrasi berjalan berurutan, idempotent.
  var SCHEMA_VERSION = 7;

  function runMigrations(raw) {
    if (!raw || typeof raw !== 'object') return raw;
    var v = Number(raw.schemaVersion || raw.version || 1);

    // v1 → v2: tidak ada perubahan skema, hanya bump version
    if (v < 2) {
      raw = Object.assign({}, raw, { version: 2 });
      v = 2;
    }

    // v2 → v3: tambahkan habitSkips jika belum ada; pastikan savingGoals array
    if (v < 3) {
      if (!raw.habitSkips || typeof raw.habitSkips !== 'object' || Array.isArray(raw.habitSkips)) {
        raw = Object.assign({}, raw, { habitSkips: {} });
      }
      if (!Array.isArray(raw.savingGoals)) {
        raw = Object.assign({}, raw, { savingGoals: [] });
      }
      raw = Object.assign({}, raw, { schemaVersion: 3 });
      v = 3;
    }

    // v3 → v4: tambahkan wallets array jika belum ada
    if (v < 4) {
      if (!Array.isArray(raw.wallets)) {
        raw = Object.assign({}, raw, { wallets: [] });
      }
      raw = Object.assign({}, raw, { schemaVersion: 4 });
      v = 4;
    }

    // v4 → v5: data personal Ngapain yh Gweh
    if (v < 5) {
      raw = Object.assign({}, raw, { activityPrefs: {}, activityWishlist: [], activityHistory: [] });
      raw = Object.assign({}, raw, { schemaVersion: 5 });
      v = 5;
    }

    // v5 → v6: Vision Gweh boards
    if (v < 6) {
      if (!Array.isArray(raw.visionBoards)) {
        raw = Object.assign({}, raw, { visionBoards: [] });
      }
      raw = Object.assign({}, raw, { schemaVersion: 6 });
      v = 6;
    }

    // v6 → v7: catatan cepat
    if (v < 7) {
      if (!Array.isArray(raw.quickNotes)) raw = Object.assign({}, raw, { quickNotes: [] });
      raw = Object.assign({}, raw, { schemaVersion: 7 });
      v = 7;
    }

    return raw;
  }

  /* ---------- Default state ---------- */
  function defaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      version: 2,
      profile: { name: '' },
      prefs: {
        theme: 'system',
        accent: 'brand',
        weekStartDay: 1,
        dateFormat: 'long',
        currency: 'IDR',
        notifications: { taskReminder: true, habitReminder: false, budgetAlert: true },
        modulesEnabled: { tasks: true, money: true, habits: true, mood: true, goals: true, review: true, activities: true, vision: true },
        dashboardWidgets: { stats: true, agenda: true, money: true, habits: true, mood: true, goals: true, recommendations: true, notes: true }
      },
      categories: {
        expense: ['Makan & Minum', 'Transportasi', 'Kos & Sewa', 'Tagihan', 'Belanja', 'Hiburan', 'Kesehatan', 'Pendidikan', 'Lainnya'],
        income: ['Uang Saku', 'Gaji', 'Freelance', 'Hadiah', 'Lainnya']
      },
      tasks: [],
      habits: [],
      habitLogs: [],
      habitSkips: {},
      moodEntries: [],
      goals: [],
      transactions: [],
      budgets: [],
      savingGoals: [],
      wallets: [],
      weeklyReviews: {},
      activityPrefs: {},
      activityWishlist: [],
      activityHistory: [],
      visionBoards: [],
      quickNotes: []
    };
  }
  MH.defaultState = defaultState;

  /* ---------- Normalization / migration ---------- */
  function normalizeTask(t) {
    const statusMap = { 'To Do': 'todo', 'In Progress': 'in-progress', 'Done': 'done', 'Archived': 'archived' };
    let status = t.status || (t.isCompleted ? 'done' : 'todo');
    status = statusMap[status] || status;
    if (['todo', 'in-progress', 'done', 'archived'].indexOf(status) === -1) status = 'todo';
    const prio = String(t.priority || 'medium').toLowerCase();
    return {
      id: t.id || MH.uid('task'),
      title: String(t.title || 'Tanpa judul'),
      description: String(t.description || ''),
      category: t.category || 'Pribadi',
      priority: MH.PRIORITY_LABELS[prio] ? prio : 'medium',
      status: status,
      dueDate: t.dueDate || '',
      reminderAt: t.reminderAt || '',
      recurrence: t.recurrence || 'none',
      recurrenceParent: t.recurrenceParent || '',
      recurrenceDay: (Number(t.recurrenceDay) >= 1 && Number(t.recurrenceDay) <= 31)
        ? Number(t.recurrenceDay)
        : (/^\d{4}-\d{2}-\d{2}$/.test(String(t.dueDate || '')) ? MH.parseDate(t.dueDate).getDate() : 0),
      goalId: t.goalId || '',
      notes: String(t.notes || ''),
      subtasks: Array.isArray(t.subtasks) ? t.subtasks.map(function (s) {
        return { id: s.id || MH.uid('sub'), title: String(s.title || ''), done: Boolean(s.done) };
      }) : [],
      createdAt: t.createdAt || new Date().toISOString(),
      updatedAt: t.updatedAt || t.createdAt || new Date().toISOString(),
      completedAt: t.completedAt || null,
      deletedAt: t.deletedAt || null
    };
  }

  function normalizeHabit(h) {
    const days = Array.isArray(h.activeDays) && h.activeDays.length && typeof h.activeDays[0] === 'number'
      ? h.activeDays
      : [1, 2, 3, 4, 5, 6, 0];
    return {
      id: h.id || MH.uid('habit'),
      name: String(h.name || 'Habit'),
      icon: MH.HABIT_ICONS.indexOf(h.icon) !== -1 ? h.icon : 'leaf',
      color: ['mint', 'lavender', 'peach', 'butter', 'slate'].indexOf(h.color) !== -1 ? h.color : 'mint',
      category: h.category || 'Pribadi',
      targetCount: Math.max(1, Number(h.targetCount || h.frequency || 3) || 3),
      activeDays: days,
      reminderTime: h.reminderTime || '',
      note: String(h.note || h.description || ''),
      status: (h.status === 'archived' || h.status === 'paused') ? h.status : 'active',
      createdAt: h.createdAt || new Date().toISOString()
    };
  }

  function normalizeMood(m) {
    return {
      id: m.id || MH.uid('mood'),
      mood: m.mood || 'neutral',
      date: m.date || m.entryDate || MH.today(),
      emotionTags: Array.isArray(m.emotionTags) ? m.emotionTags : [],
      contextTags: Array.isArray(m.contextTags) ? m.contextTags : [],
      journalText: String(m.journalText || ''),
      createdAt: m.createdAt || new Date().toISOString()
    };
  }

  function normalizeGoal(g) {
    const st = g.status === 'done' || g.status === 'archived' ? g.status : 'active';
    return {
      id: g.id || MH.uid('goal'),
      title: String(g.title || 'Target'),
      description: String(g.description || ''),
      category: g.category || 'Pribadi',
      startDate: g.startDate || MH.today(),
      targetDate: g.targetDate || '',
      progressMode: g.progressMode === 'manual' ? 'manual' : 'auto',
      targetValue: Number(g.targetValue != null ? g.targetValue : g.target_value) || 0,
      currentValue: Number(g.currentValue != null ? g.currentValue : g.current_value) || 0,
      unit: g.unit || '',
      status: st,
      milestones: Array.isArray(g.milestones) ? g.milestones.map(function (m) {
        return { id: m.id || MH.uid('ms'), title: String(m.title || ''), done: Boolean(m.done) };
      }) : [],
      linkedHabits: Array.isArray(g.linkedHabits) ? g.linkedHabits : [],
      createdAt: g.createdAt || new Date().toISOString(),
      updatedAt: g.updatedAt || new Date().toISOString()
    };
  }

  function normalizeTx(t) {
    return {
      id: t.id || MH.uid('tx'),
      type: t.type === 'income' ? 'income' : 'expense',
      amount: Math.max(0, Math.round(Number(t.amount) || 0)),
      category: t.category || (t.type === 'income' ? 'Lainnya' : 'Lainnya'),
      account: String(t.account || ''),
      note: String(t.note || ''),
      date: t.date || t.transactionDate || MH.today(),
      createdAt: t.createdAt || new Date().toISOString()
    };
  }

  function normalizeQuickNote(note) {
    if (!note || typeof note !== 'object') return null;
    const text = String(note.text || '').trim().slice(0, 500);
    if (!text) return null;
    return {
      id: note.id || MH.uid('note'),
      text: text,
      date: note.date || MH.today(),
      createdAt: note.createdAt || new Date().toISOString(),
      updatedAt: note.updatedAt || note.createdAt || new Date().toISOString()
    };
  }

  function normalizeVisionItem(item) {
    if (!item || typeof item !== 'object') return null;
    return {
      id: item.id || MH.uid('vi'),
      type: ['image', 'text', 'quote', 'sticker', 'category-tag'].indexOf(item.type) !== -1 ? item.type : 'text',
      content: String(item.content || ''),
      x: Number(item.x) || 0,
      y: Number(item.y) || 0,
      w: Number(item.w) || 20,
      h: Number(item.h) || 20,
      rotate: Number(item.rotate) || 0,
      fontSize: Number(item.fontSize) || 16,
      fontWeight: String(item.fontWeight || 'normal'),
      color: String(item.color || '#252B28'),
      bgColor: String(item.bgColor || 'transparent'),
      category: String(item.category || ''),
      zIndex: Number(item.zIndex) || 1,
      createdAt: item.createdAt || new Date().toISOString()
    };
  }

  function normalizeMonthPlan(m) {
    if (!m || typeof m !== 'object') return null;
    return {
      month: Number(m.month) >= 1 && Number(m.month) <= 12 ? Number(m.month) : 1,
      theme: String(m.theme || ''),
      focus: String(m.focus || ''),
      checklist: Array.isArray(m.checklist) ? m.checklist.map(function (c) {
        return { id: c.id || MH.uid('mc'), text: String(c.text || ''), done: Boolean(c.done) };
      }) : []
    };
  }

  function normalizeVisionBoard(b) {
    if (!b || typeof b !== 'object') return null;
    return {
      id: b.id || MH.uid('vb'),
      year: Number(b.year) || new Date().getFullYear(),
      title: String(b.title || 'Vision Gweh'),
      wordOfYear: String(b.wordOfYear || ''),
      motto: String(b.motto || ''),
      thingsToFight: String(b.thingsToFight || ''),
      thingsToLeave: String(b.thingsToLeave || ''),
      thingsToKeep: String(b.thingsToKeep || ''),
      categories: Array.isArray(b.categories) ? b.categories : [],
      items: Array.isArray(b.items) ? b.items.map(normalizeVisionItem).filter(Boolean) : [],
      monthlyPlans: Array.isArray(b.monthlyPlans) ? b.monthlyPlans.map(normalizeMonthPlan).filter(Boolean) : [],
      archived: Boolean(b.archived),
      createdAt: b.createdAt || new Date().toISOString(),
      updatedAt: b.updatedAt || b.createdAt || new Date().toISOString()
    };
  }

  MH.normalizeVisionBoard = normalizeVisionBoard;
  MH.normalizeVisionItem = normalizeVisionItem;
  MH.normalizeMonthPlan = normalizeMonthPlan;

  function normalizeState(raw) {
    raw = runMigrations(raw);
    const base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    const s = Object.assign({}, base, raw);
    s.schemaVersion = SCHEMA_VERSION;
    s.version = 2;
    s.profile = Object.assign({ name: '' }, raw.profile || {});
    s.prefs = Object.assign({}, base.prefs, raw.prefs || {});
    s.prefs.notifications = Object.assign({}, base.prefs.notifications, (raw.prefs && raw.prefs.notifications) || {});
    s.prefs.modulesEnabled = Object.assign({}, base.prefs.modulesEnabled, (raw.prefs && raw.prefs.modulesEnabled) || {});
    s.prefs.dashboardWidgets = Object.assign({}, base.prefs.dashboardWidgets, (raw.prefs && raw.prefs.dashboardWidgets) || {});
    if (['light', 'dark', 'system'].indexOf(s.prefs.theme) === -1) s.prefs.theme = 'system';
    if (['brand', 'blue', 'plum', 'clay'].indexOf(s.prefs.accent) === -1) s.prefs.accent = 'brand';
    s.prefs.weekStartDay = MH.clamp(Number(s.prefs.weekStartDay) || 0, 0, 6);
    if (['long', 'short', 'iso'].indexOf(s.prefs.dateFormat) === -1) s.prefs.dateFormat = 'long';
    s.categories = {
      expense: (raw.categories && Array.isArray(raw.categories.expense) && raw.categories.expense.length ? raw.categories.expense : base.categories.expense).slice(),
      income: (raw.categories && Array.isArray(raw.categories.income) && raw.categories.income.length ? raw.categories.income : base.categories.income).slice()
    };
    s.tasks = (Array.isArray(raw.tasks) ? raw.tasks : []).map(normalizeTask);
    s.habits = (Array.isArray(raw.habits) ? raw.habits : []).map(normalizeHabit);
    s.moodEntries = (Array.isArray(raw.moodEntries) ? raw.moodEntries : []).map(normalizeMood);
    s.goals = (Array.isArray(raw.goals) ? raw.goals : []).map(normalizeGoal);
    s.transactions = (Array.isArray(raw.transactions) ? raw.transactions : []).map(normalizeTx);
    s.budgets = (Array.isArray(raw.budgets) ? raw.budgets : []).map(function (b) {
      return { id: b.id || MH.uid('bud'), month: b.month || 'all', category: b.category || 'Semua', amount: Math.max(0, Number(b.amount) || 0) };
    });
    s.savingGoals = (Array.isArray(raw.savingGoals) ? raw.savingGoals : []).map(function (g) {
      return {
        id: g.id || MH.uid('save'),
        title: String(g.title || 'Tabungan'),
        targetAmount: Math.max(0, Number(g.targetAmount) || 0),
        savedAmount: Math.max(0, Number(g.savedAmount) || 0),
        targetDate: g.targetDate || '',
        goalId: g.goalId || '',
        archived: Boolean(g.archived),
        createdAt: g.createdAt || new Date().toISOString()
      };
    });
    s.wallets = (Array.isArray(raw.wallets) ? raw.wallets : []).map(function (w) {
      return {
        id: w.id || MH.uid('wlt'),
        name: String(w.name || 'Wallet'),
        type: ['tunai', 'bank', 'e-wallet', 'tabungan', 'lainnya'].indexOf(w.type) !== -1 ? w.type : 'lainnya',
        createdAt: w.createdAt || new Date().toISOString()
      };
    });
    s.habitLogs = [];
    const seenLog = {};
    (Array.isArray(raw.habitLogs) ? raw.habitLogs : []).forEach(function (l) {
      if (!l || !l.habitId || !l.date) return;
      const key = l.habitId + '|' + l.date;
      if (seenLog[key]) return;
      seenLog[key] = true;
      s.habitLogs.push({ id: l.id || MH.uid('log'), habitId: l.habitId, date: l.date, note: String(l.note || '') });
    });
    // Migrate legacy "isCompletedToday" on habits into today's log
    (Array.isArray(raw.habits) ? raw.habits : []).forEach(function (h) {
      if (h && h.isCompletedToday && h.id) {
        const key = h.id + '|' + MH.today();
        if (!seenLog[key]) {
          seenLog[key] = true;
          s.habitLogs.push({ id: MH.uid('log'), habitId: h.id, date: MH.today(), note: '' });
        }
      }
    });
    s.habitSkips = {};
    if (raw.habitSkips && typeof raw.habitSkips === 'object' && !Array.isArray(raw.habitSkips)) {
      Object.keys(raw.habitSkips).forEach(function (hid) {
        const arr = raw.habitSkips[hid];
        if (!Array.isArray(arr)) return;
        const clean = [];
        const seen = {};
        arr.forEach(function (ws) {
          if (typeof ws !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(ws) || seen[ws]) return;
          seen[ws] = true;
          clean.push(ws);
        });
        if (clean.length) s.habitSkips[hid] = clean.sort();
      });
    }
    s.weeklyReviews = raw.weeklyReviews && typeof raw.weeklyReviews === 'object' ? raw.weeklyReviews : {};
    s.activityPrefs = Object.assign({}, base.activityPrefs, raw.activityPrefs || {});
    s.activityWishlist = Array.isArray(raw.activityWishlist) ? raw.activityWishlist.filter(function (id, i, all) { return typeof id === 'string' && all.indexOf(id) === i; }) : [];
    s.activityHistory = (Array.isArray(raw.activityHistory) ? raw.activityHistory : []).filter(function (h) { return h && typeof h.activityId === 'string' && ['in_progress', 'completed', 'skipped', 'abandoned'].indexOf(h.status) !== -1; }).map(function (h) { return { id: String(h.id || MH.uid('activity')), activityId: h.activityId, status: h.status, createdAt: h.createdAt || new Date().toISOString(), updatedAt: h.updatedAt || '', feedback: String(h.feedback || '') }; });
    s.visionBoards = (Array.isArray(raw.visionBoards) ? raw.visionBoards : []).map(normalizeVisionBoard);
    s.quickNotes = (Array.isArray(raw.quickNotes) ? raw.quickNotes : []).map(normalizeQuickNote).filter(Boolean);
    return s;
  }
  MH.normalizeState = normalizeState;

  /* ---------- Persistence ---------- */
  MH.state = defaultState();

  MH.load = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return normalizeState(JSON.parse(raw));
    } catch (err) {
      console.warn('[my hidup gweh] Gagal membaca data lokal:', err);
      return defaultState();
    }
  };

  MH.save = function (silent) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(MH.state));
      MH.lastSavedAt = new Date();
      if (!silent) document.dispatchEvent(new CustomEvent('mh:change'));
      return true;
    } catch (err) {
      console.error('[my hidup gweh] Gagal menyimpan data:', err);
      if (MH.toast) MH.toast('Gagal menyimpan ke penyimpanan lokal. Cek ruang penyimpanan browser.', 'error');
      return false;
    }
  };

  MH.replaceState = function (obj) {
    MH.state = normalizeState(obj);
    MH.save();
    document.dispatchEvent(new CustomEvent('mh:state-replaced'));
  };

  /* ---------- Download helpers ---------- */
  MH.downloadFile = function (filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  };

  MH.csvCell = function (value) {
    const s = String(value == null ? '' : value);
    if (/[",\n;]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  };

  MH.toCsv = function (rows) {
    return rows.map(function (r) { return r.map(MH.csvCell).join(','); }).join('\r\n');
  };

  /* ---------- Cross-module helpers ---------- */
  MH.activeTasks = function () {
    return MH.state.tasks.filter(function (t) { return !t.deletedAt && t.status !== 'archived'; });
  };
  MH.activeHabits = function () {
    return MH.state.habits.filter(function (h) { return h.status === 'active'; });
  };
  MH.pausedHabits = function () {
    return MH.state.habits.filter(function (h) { return h.status === 'paused'; });
  };
  MH.isHabitDone = function (habitId, date) {
    return MH.state.habitLogs.some(function (l) { return l.habitId === habitId && l.date === date; });
  };
  MH.toggleHabitLog = function (habitId, date) {
    const idx = MH.state.habitLogs.findIndex(function (l) { return l.habitId === habitId && l.date === date; });
    if (idx >= 0) {
      MH.state.habitLogs.splice(idx, 1);
      return false;
    }
    MH.state.habitLogs.push({ id: MH.uid('log'), habitId: habitId, date: date, note: '' });
    return true;
  };
  MH.habitDoneCount = function (habitId, fromDate, toDate) {
    return MH.state.habitLogs.filter(function (l) {
      return l.habitId === habitId && l.date >= fromDate && l.date <= toDate;
    }).length;
  };
  MH.habitSkipLimit = 1;
  MH.habitSkipsFor = function (habitId) {
    if (!MH.state.habitSkips || typeof MH.state.habitSkips !== 'object') return [];
    const list = MH.state.habitSkips[habitId];
    return Array.isArray(list) ? list : [];
  };
  MH.isHabitWeekSkipped = function (habitId, weekStart) {
    return MH.habitSkipsFor(habitId).indexOf(weekStart) !== -1;
  };
  MH.habitSkipInfo = function (habitId, monthKey) {
    const mk = monthKey || MH.monthKey(MH.today());
    const usedWeeks = MH.habitSkipsFor(habitId).filter(function (ws) { return MH.monthKey(ws) === mk; });
    const limit = MH.habitSkipLimit;
    return {
      month: mk,
      used: usedWeeks.length,
      limit: limit,
      remaining: Math.max(0, limit - usedWeeks.length),
      weeks: usedWeeks
    };
  };
  MH.toggleHabitSkip = function (habitId, weekStart) {
    MH.state.habitSkips = MH.state.habitSkips || {};
    const list = MH.habitSkipsFor(habitId).slice();
    const idx = list.indexOf(weekStart);
    if (idx !== -1) {
      list.splice(idx, 1);
      if (list.length) MH.state.habitSkips[habitId] = list;
      else delete MH.state.habitSkips[habitId];
      return { ok: true, skipped: false };
    }
    const info = MH.habitSkipInfo(habitId, MH.monthKey(weekStart));
    if (info.remaining <= 0) {
      return { ok: false, skipped: false, reason: 'limit' };
    }
    list.push(weekStart);
    list.sort();
    MH.state.habitSkips[habitId] = list;
    return { ok: true, skipped: true };
  };
  MH.habitStreak = function (habit) {
    if (!habit || !habit.id) return { weeks: 0, skippedUsedInStreak: 0, currentMet: false, currentSkipped: false };
    const thisWeek = MH.startOfWeek(MH.today());
    const target = Math.max(1, Number(habit.targetCount) || 1);
    let streak = 0;
    let skippedCount = 0;
    let currentMet = false;
    let currentSkipped = false;
    for (let i = 0; i < 520; i++) {
      const ws = MH.addDays(thisWeek, -7 * i);
      const we = MH.addDays(ws, 6);
      const done = MH.habitDoneCount(habit.id, ws, we);
      const met = done >= target;
      const skipped = MH.isHabitWeekSkipped(habit.id, ws);
      if (i === 0) {
        currentMet = met;
        currentSkipped = skipped;
        if (met || skipped) {
          streak++;
          if (!met && skipped) skippedCount++;
        }
        continue;
      }
      if (met || skipped) {
        streak++;
        if (!met && skipped) skippedCount++;
      } else {
        break;
      }
    }
    return { weeks: streak, skippedUsedInStreak: skippedCount, currentMet: currentMet, currentSkipped: currentSkipped };
  };
  MH.maybeCompleteRecurring = function (task, wasDone) {
    if (!task || !task.recurrence || task.recurrence === 'none') return false;
    if (wasDone || task.status !== 'done') return false;
    const base = task.dueDate || MH.today();
    const validDue = /^\d{4}-\d{2}-\d{2}$/.test(String(task.dueDate || ''));
    const anchor = (Number(task.recurrenceDay) >= 1 && Number(task.recurrenceDay) <= 31)
      ? Number(task.recurrenceDay)
      : (validDue ? MH.parseDate(task.dueDate).getDate() : MH.parseDate(base).getDate());
    let nextDate = base;
    if (task.recurrence === 'daily') nextDate = MH.addDays(base, 1);
    else if (task.recurrence === 'weekly') nextDate = MH.addDays(base, 7);
    else if (task.recurrence === 'monthly') nextDate = MH.addMonths(base, 1, anchor);
    const exists = MH.state.tasks.some(function (x) { return x.recurrenceParent === task.id && !x.deletedAt; });
    if (exists) return false;
    const now = new Date().toISOString();
    const copy = Object.assign({}, task, {
      id: MH.uid('task'),
      status: 'todo',
      dueDate: nextDate,
      reminderAt: '',
      subtasks: (task.subtasks || []).map(function (s) { return { id: MH.uid('sub'), title: s.title, done: false }; }),
      createdAt: now,
      updatedAt: now,
      completedAt: null,
      deletedAt: null,
      recurrenceParent: task.id,
      recurrenceDay: task.recurrence === 'monthly' ? anchor : MH.parseDate(nextDate).getDate()
    });
    MH.state.tasks.push(copy);
    MH.toast('Tugas berulang berikutnya dijadwalkan ' + MH.formatDate(nextDate, 'short') + '.', 'success');
    return true;
  };
  MH.monthTransactions = function (monthKey) {
    return MH.state.transactions.filter(function (t) { return MH.monthKey(t.date) === monthKey; });
  };
  MH.monthTotals = function (monthKey) {
    const txs = MH.monthTransactions(monthKey);
    let income = 0;
    let expense = 0;
    txs.forEach(function (t) {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    });
    return { income: income, expense: expense, balance: income - expense };
  };
  MH.budgetFor = function (monthKey, category) {
    const list = MH.state.budgets.filter(function (b) { return b.category === category && (b.month === monthKey || b.month === 'all'); });
    if (!list.length) return null;
    // specific month wins over 'all'
    const exact = list.find(function (b) { return b.month === monthKey; });
    return (exact || list[0]).amount;
  };
  MH.goalProgress = function (goal) {
    const tasks = MH.state.tasks.filter(function (t) { return t.goalId === goal.id && !t.deletedAt && t.status !== 'archived'; });
    if (goal.progressMode === 'manual') {
      if (goal.targetValue > 0) return { percent: MH.pct(goal.currentValue, goal.targetValue), detail: MH.num(goal.currentValue) + ' / ' + MH.num(goal.targetValue) + (goal.unit ? ' ' + goal.unit : '') };
      return { percent: goal.currentValue > 0 ? 100 : 0, detail: 'Progres manual' };
    }
    const ms = goal.milestones || [];
    const doneMs = ms.filter(function (m) { return m.done; }).length;
    const doneTasks = tasks.filter(function (t) { return t.status === 'done'; }).length;
    const linkedHabits = (goal.linkedHabits || []).map(function (id) {
      return MH.state.habits.find(function (h) { return h.id === id && h.status === 'active'; });
    }).filter(Boolean);
    let habitExpected = 0;
    let habitDone = 0;
    const today = MH.today();
    const goalStart = goal.startDate || today;
    const endDate = goal.targetDate && goal.targetDate < today ? goal.targetDate : today;
    linkedHabits.forEach(function (habit) {
      const createdDate = String(habit.createdAt || goalStart).slice(0, 10);
      const fromDate = createdDate > goalStart ? createdDate : goalStart;
      if (fromDate > endDate) return;
      const days = Math.floor((MH.parseDate(endDate) - MH.parseDate(fromDate)) / 86400000) + 1;
      const weeks = Math.max(1, Math.ceil(days / 7));
      habitExpected += Math.max(1, Number(habit.targetCount) || 1) * weeks;
      habitDone += MH.habitDoneCount(habit.id, fromDate, endDate);
    });
    const total = ms.length + tasks.length + habitExpected;
    const done = doneMs + doneTasks + habitDone;
    if (total > 0) {
      const detail = habitExpected
        ? done + ' / ' + total + ' langkah dan sesi habit'
        : done + ' dari ' + total + ' ' + (ms.length ? 'langkah selesai' : 'tugas selesai');
      return { percent: MH.pct(done, total), detail: detail };
    }
    if (goal.targetValue > 0) return { percent: MH.pct(goal.currentValue, goal.targetValue), detail: MH.num(goal.currentValue) + ' / ' + MH.num(goal.targetValue) + (goal.unit ? ' ' + goal.unit : '') };
    return { percent: goal.status === 'done' ? 100 : 0, detail: 'Belum ada langkah tertaut' };
  };
})();
