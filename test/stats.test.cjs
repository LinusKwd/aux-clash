const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../account.js'), 'utf8');
const records = vm.runInNewContext(source.slice(source.indexOf('function accountResults(')) + '\naccountResults');

test('round winner can lose a game and ties at the top share the game win', () => {
  const accounts = { a: 'Alice', b: 'Ben' };
  const songs = [{ owner: { id: 'a' }, score: 2 }, { owner: { id: 'b' }, score: 4 }];
  const scores = [{ owner: { id: 'a' }, score: 9 }, { owner: { id: 'b' }, score: 6 }];
  const series = { scores, number: 1, total: 2 };
  const result = { series, songs, raters: ['a', 'b'] };
  const read = () => [...records(result, accounts)];
  assert.equal(read()[0].gameWon, undefined);
  series.number++;
  assert.deepEqual(read().map(r => r.gameWon), [true, false]);
  assert.equal(read()[1].stars, 4);
  series.reverse = true;
  scores[1].score = 9;
  assert.equal(read()[0].mode, 'reverse');
  assert.deepEqual(read().map(r => r.gameWon), [true, true]);
  scores.forEach(entry => { entry.score = 0; });
  assert.deepEqual(read().map(r => r.gameWon), [false, false]);
});

test('eliminated Innocents receive the team result', () => {
  const series = { scores: ['a', 'b', 'c', 'd'].map(id => ({ owner: { id } })) };
  const result = { series, raters: ['a', 'b', 'c'], imposterId: 'b', outcome: { winner: 'Innocents' } };
  const entries = [...records(result, { b: 'Ben', d: 'Dee' })];
  assert.equal(entries[0].gameWon, false);
  assert.equal(entries[1].role, 'innocent');
  assert.equal(entries[1].gameWon, true);
});
