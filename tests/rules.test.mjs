// The coaching rules, tested without a browser. Run with: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const rules = scripts.find(s => s.includes('function advise('));
const { advise, adviseGrip, easeToday, platesFor } = new Function(rules + ';return{advise,adviseGrip,easeToday,platesFor}')();

const TODAY = '2026-12-27';
const row = { type: 'plate', step: 2.5, start: 5.4, repMin: 8, repMax: 12, sets: 3, joints: ['shoulder'] };
const day = (d, kg, reps, rir = 2, pain = 0, grip) => ({ day: d, sets: reps.map(r => ({ kg, reps: r, rir, pain, ...(grip ? { grip } : {}) })) });
const go = (hist, limits = {}, m = {}) => advise({ ...row, ...m }, hist, limits, TODAY);

test('goes up about 5% when every set tops the range', () => {
  const a = go([day('2026-12-24', 60, [12, 12, 12])]);
  assert.equal(a.dir, 'up'); assert.equal(a.kg, 62.5);
});
test('adds reps before weight when the range is not filled', () => {
  const a = go([day('2026-12-24', 60, [10, 9, 8])]);
  assert.deepEqual([a.dir, a.kg, a.reps], ['hold', 60, 9]);
});
test('a joint on go easy needs two good sessions', () => {
  const one = [day('2026-12-24', 60, [12, 12, 12])];
  assert.equal(go(one, { shoulder: 'easy' }).dir, 'hold');
  assert.equal(go([day('2026-12-21', 60, [12, 12, 12]), ...one], { shoulder: 'easy' }).dir, 'up');
});
test('a joint on rest holds the exercise whatever the history says', () => {
  assert.equal(go([day('2026-12-24', 60, [12, 12, 12])], { shoulder: 'rest' }).dir, 'stop');
});
test('a niggle never leads to more weight', () => {
  for (const reps of [[12, 12, 12], [15, 15, 15]]) assert.notEqual(go([day('2026-12-24', 60, reps, 4, 1)]).dir, 'up');
});
test('sharp pain restarts at least 20% lighter', () => {
  const a = go([day('2026-12-24', 60, [12, 12, 12], 2, 2)]);
  assert.equal(a.dir, 'down'); assert.ok(a.kg <= 48);
});
test('time away eases back in', () => {
  assert.equal(go([day('2026-12-10', 60, [12, 12, 12])]).kg, 55);
  assert.equal(go([day('2026-11-20', 60, [12, 12, 12])]).kg, 47.5);
});
test('a sore-ish joint today pauses the increase only', () => {
  const m = { ...row }, a = go([day('2026-12-24', 60, [12, 12, 12])]), b = easeToday(m, a, { shoulder: 1 });
  assert.deepEqual([b.dir, b.kg], ['hold', 60]);
});
test('a new grip starts lighter than the old one', () => {
  const a = adviseGrip(row, [day('2026-12-24', 60, [10, 10, 10], 2, 0, 'wide')], {}, TODAY, 'neutral', 'wide');
  assert.equal(a.dir, 'start'); assert.ok(a.kg < 60);
});
test('assisted machines go up by removing help', () => {
  const a = go([day('2026-12-24', 40, [12, 12, 12])], {}, { type: 'assist', step: 5, start: 0 });
  assert.deepEqual([a.dir, a.kg], ['up', 35]);
});
test('dumbbells never jump more than 10% unless extra reps were earned first', () => {
  for (let kg = 5; kg <= 60; kg += 2.5) {
    const a = go([day('2026-12-24', kg, [12, 12, 12])], {}, { type: 'dumbbell', start: 0 });
    if (a.dir === 'up') assert.ok((a.kg - kg) / kg <= 0.1001, `${kg} to ${a.kg}`);
  }
});
test('plates add up on each side', () => {
  const { out, left } = platesFor(62.5, 2, [25, 20, 15, 10, 5, 2.5, 1.25]);
  assert.equal(left, 0); assert.equal(out.reduce((a, b) => a + b, 0), 31.25);
});
test('1.25 kg a side is taken without extra reps, even on a light machine', () => {
  const a = go([day('2026-12-24', 10, [12, 12, 12])]);
  assert.deepEqual([a.dir, a.kg], ['up', 12.5]);
});
test('rotating exercises does not count as time away', () => {
  const h = [day('2026-12-10', 60, [10, 10, 10])];
  assert.equal(go(h).dir, 'down');
  assert.equal(go(h, {}, { fresh: 3 }).dir, 'hold');
  assert.equal(go(h, {}, { fresh: 3 }).kg, 60);
});
