const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../account.js'), 'utf8');
function room(entries) {
  const localStorage = { getItem: key => entries[key] ?? null };
  return vm.runInNewContext(source.slice(0, source.indexOf('const accountSession =')) +
    '\naccountInLobby', { localStorage });
}

test('host account is unique per room, even without a public streamer profile', () => {
  const taken = room({ 'aux-name-ABC123-1-account': 'alice' });
  assert.equal(taken('ABC123', 'ALICE'), true);
  assert.equal(taken('ABC123', 'Alice', 1), false);
  assert.equal(taken('ABC123', 'Bob'), false);
  assert.equal(taken('ABC123', null), false);
  assert.equal(taken('DEF456', 'Alice'), false);
});

test('only occupied guest seats reserve an account, independently of nicknames', () => {
  const storage = {
    'aux-seat-ABC123-10': 'player',
    'aux-name-ABC123-10': 'Alice',
    'aux-name-ABC123-10-profile': JSON.stringify({ name: 'Bob' })
  };
  const taken = room(storage);
  assert.equal(taken('ABC123', 'alice'), false);
  assert.equal(taken('ABC123', 'bob'), true);
  assert.equal(taken('ABC123', 'bob', 10), false);
  delete storage['aux-seat-ABC123-10'];
  assert.equal(taken('ABC123', 'bob'), false);
});
