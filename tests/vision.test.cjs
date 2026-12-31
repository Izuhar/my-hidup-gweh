'use strict';
/* Tests untuk Vision Gweh - schema normalization */

// Minimal MH mock
const MH = { uid: function (p) { return p + '-' + Math.random().toString(36).slice(2); } };
global.window = { MH: MH };

// Load store (IIFE will run and populate MH)
require('../js/store.js');

let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); console.log('  ✓', name); pass++; }
  catch (e) { console.error('  ✗', name, '—', e.message); fail++; }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || 'assertion failed'); }

// ── normalizeVisionItem ──
test('normalizeVisionItem: default shape', function () {
  const item = MH.normalizeVisionItem({});
  assert(item.type === 'text', 'default type text');
  assert(item.content === '', 'default content empty');
  assert(typeof item.id === 'string' && item.id.startsWith('vi'), 'id prefix vi');
  assert(item.w === 20, 'default w 20');
  assert(item.h === 20, 'default h 20');
  assert(item.zIndex === 1, 'default zIndex 1');
});

test('normalizeVisionItem: bad type falls back to text', function () {
  const item = MH.normalizeVisionItem({ type: 'unknown-type', content: 'hello' });
  assert(item.type === 'text', 'bad type -> text');
  assert(item.content === 'hello', 'content preserved');
});

test('normalizeVisionItem: valid types preserved', function () {
  ['image', 'quote', 'sticker', 'category-tag'].forEach(function (t) {
    const item = MH.normalizeVisionItem({ type: t });
    assert(item.type === t, 'type ' + t + ' preserved');
  });
});

// ── normalizeVisionBoard ──
test('normalizeVisionBoard: default shape', function () {
  const board = MH.normalizeVisionBoard({});
  assert(typeof board.id === 'string' && board.id.startsWith('vb'), 'id prefix vb');
  assert(typeof board.year === 'number', 'year is number');
  assert(board.title === 'Vision Gweh', 'default title');
  assert(Array.isArray(board.items), 'items array');
  assert(Array.isArray(board.monthlyPlans), 'monthlyPlans array');
  assert(Array.isArray(board.categories), 'categories array');
  assert(board.archived === false, 'archived false');
});

test('normalizeVisionBoard: items normalized', function () {
  const board = MH.normalizeVisionBoard({ items: [{ type: 'text', content: 'hi' }] });
  assert(board.items.length === 1, 'one item');
  assert(board.items[0].type === 'text', 'item type preserved');
  assert(board.items[0].content === 'hi', 'item content preserved');
});

// ── normalizeMonthPlan ──
test('normalizeMonthPlan: valid', function () {
  const p = MH.normalizeMonthPlan({ month: 3, theme: 'Growth', focus: 'Health', checklist: [{ text: 'Exercise' }] });
  assert(p.month === 3, 'month 3');
  assert(p.theme === 'Growth', 'theme');
  assert(p.checklist.length === 1, 'checklist length');
  assert(typeof p.checklist[0].id === 'string', 'checklist id assigned');
  assert(p.checklist[0].done === false, 'checklist done false');
});

test('normalizeMonthPlan: bad month falls back to 1', function () {
  const p = MH.normalizeMonthPlan({ month: 999 });
  assert(p.month === 1, 'bad month -> 1');
});

// ── Schema migration v5 → v6 ──
test('migration v5 -> v7 adds Vision boards and quick notes', function () {
  const rawV5 = {
    schemaVersion: 5, version: 2,
    tasks: [], habits: [], habitLogs: [], habitSkips: {}, moodEntries: [], goals: [],
    transactions: [], budgets: [], savingGoals: [], wallets: [], weeklyReviews: {},
    activityPrefs: {}, activityWishlist: [], activityHistory: []
  };
  const state = MH.normalizeState(rawV5);
  assert(state.schemaVersion === 7, 'schema bumped to 7');
  assert(Array.isArray(state.visionBoards), 'visionBoards array');
  assert(state.visionBoards.length === 0, 'empty after migration');
  assert(Array.isArray(state.quickNotes), 'quickNotes array added');
});

test('migration preserves existing visionBoards', function () {
  const board = { id: 'vb-test', year: 2025, title: 'Test Board', items: [], monthlyPlans: [], categories: [] };
  const rawV5 = { schemaVersion: 5, visionBoards: [board] };
  const state = MH.normalizeState(rawV5);
  assert(state.visionBoards.length === 1, 'one board preserved');
  assert(state.visionBoards[0].title === 'Test Board', 'title preserved');
});

test('defaultState includes visionBoards and vision modulesEnabled', function () {
  const s = MH.defaultState();
  assert(Array.isArray(s.visionBoards), 'visionBoards in defaultState');
  assert(Array.isArray(s.quickNotes), 'quickNotes in defaultState');
  assert(s.prefs.modulesEnabled.vision === true, 'vision module enabled by default');
});

console.log('\n' + (fail === 0 ? '✅' : '❌') + ' ' + pass + ' passed, ' + fail + ' failed\n');
if (fail > 0) process.exit(1);
