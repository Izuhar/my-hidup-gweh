'use strict';
const MH = { uid: function (p) { return p + '-' + Math.random().toString(36).slice(2); } };
global.window = { MH: MH };
require('../js/store.js');
require('../js/vision-generator.js');
let pass = 0, fail = 0;
function test(name, fn) { try { fn(); console.log('  ✓', name); pass++; } catch (e) { console.error('  ✗', name, '—', e.message); fail++; } }
function assert(value, message) { if (!value) throw new Error(message || 'assertion failed'); }

test('description generator creates a complete editable draft', function () {
  const draft = MH.visionGenerator.generateFromDescription('Gweh mau lulus kuliah. Gweh ingin lebih sehat dengan olahraga rutin. Gweh mulai menabung.', 2026);
  assert(draft.items.length >= 6, 'includes title, motto, goals, categories and sticker');
  assert(draft.items.some(function (i) { return i.content.indexOf('lulus kuliah') !== -1; }), 'keeps user goal words');
  assert(draft.items.some(function (i) { return i.type === 'category-tag' && i.content === 'Pendidikan'; }), 'classifies education');
  assert(draft.wordOfYear && draft.motto, 'suggests word and motto');
});

test('description generator rejects empty description', function () {
  let threw = false;
  try { MH.visionGenerator.generateFromDescription('   ', 2026); } catch (e) { threw = true; }
  assert(threw, 'empty input rejected');
});

test('goal generator uses active goals and skips completed goals', function () {
  const draft = MH.visionGenerator.generateFromGoals([
    { title: 'Lulus kuliah', category: 'Kuliah', status: 'active' },
    { title: 'Lari tiga kali seminggu', category: 'Kesehatan', status: 'active' },
    { title: 'Selesai lama', status: 'done' }
  ], 2026);
  assert(draft.items.some(function (i) { return i.content === 'Lulus kuliah'; }), 'active goal included');
  assert(!draft.items.some(function (i) { return i.content === 'Selesai lama'; }), 'completed goal skipped');
  assert(draft.categories.indexOf('Pendidikan') !== -1, 'goal category mapped');
});

test('goal generator rejects when no active goals', function () {
  let threw = false;
  try { MH.visionGenerator.generateFromGoals([{ title: 'Done', status: 'done' }], 2026); } catch (e) { threw = true; }
  assert(threw, 'empty active goal list rejected');
});

console.log('\n' + (fail === 0 ? '✅' : '❌') + ' ' + pass + ' passed, ' + fail + ' failed\n');
if (fail > 0) process.exit(1);
