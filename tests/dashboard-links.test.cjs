'use strict';
const MH = { uid: function (p) { return p + '-' + Math.random().toString(36).slice(2); } };
global.window = { MH: MH };
require('../js/store.js');
let pass = 0, fail = 0;
function test(name, fn) { try { fn(); console.log('  ✓', name); pass++; } catch (e) { console.error('  ✗', name, '—', e.message); fail++; } }
function assert(value, message) { if (!value) throw new Error(message || 'assertion failed'); }

test('v6 data migrates to v7 without dropping quick notes', function () {
  const state = MH.normalizeState({ schemaVersion: 6, quickNotes: [{ text: 'Pindah data' }] });
  assert(state.schemaVersion === 7, 'schema v7');
  assert(state.quickNotes.length === 1, 'existing note kept');
  assert(state.quickNotes[0].text === 'Pindah data', 'note body kept');
});

test('quick note normalization trims empty text and caps length', function () {
  const state = MH.normalizeState({ quickNotes: [{ text: '   ' }, { text: ' x '.repeat(400) }] });
  assert(state.quickNotes.length === 1, 'empty note dropped');
  assert(state.quickNotes[0].text.length <= 500, 'text capped at 500 characters');
});

test('linked habit completions contribute to automatic goal progress', function () {
  MH.state = MH.defaultState();
  const today = MH.today();
  const habitId = 'habit-linked';
  MH.state.habits.push({ id: habitId, name: 'Belajar Inggris', targetCount: 3, status: 'active', createdAt: new Date().toISOString() });
  MH.state.habitLogs.push({ id: 'log-1', habitId: habitId, date: today, note: '' });
  const goal = { id: 'goal-eng', title: 'Belajar bahasa Inggris', startDate: today, targetDate: '', status: 'active', progressMode: 'auto', linkedHabits: [habitId], milestones: [] };
  const progress = MH.goalProgress(goal);
  assert(progress.percent === 33, '1 of 3 expected sessions gives 33%');
  assert(progress.detail.indexOf('habit') !== -1, 'progress detail identifies habit sessions');
});

test('linked task completion continues to contribute to goal progress', function () {
  MH.state = MH.defaultState();
  MH.state.tasks.push({ id: 'task-1', goalId: 'goal-1', status: 'done', deletedAt: null });
  MH.state.tasks.push({ id: 'task-2', goalId: 'goal-1', status: 'todo', deletedAt: null });
  const progress = MH.goalProgress({ id: 'goal-1', status: 'active', progressMode: 'auto', milestones: [], linkedHabits: [] });
  assert(progress.percent === 50, '1 of 2 linked tasks is 50%');
  assert(progress.detail === '1 dari 2 tugas selesai', 'existing task detail preserved');
});

console.log('\n' + (fail === 0 ? '✅' : '❌') + ' ' + pass + ' passed, ' + fail + ' failed\n');
if (fail > 0) process.exit(1);
