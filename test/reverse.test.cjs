const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('Reverse draws 100 distinct songs per cycle, including after reload', () => {
  const source = fs.readFileSync(require.resolve('../reverse-songs.js'), 'utf8');
  const draw = vm.runInNewContext(source + '\ndrawReverseSong');
  let series = {};
  let previous;
  for (let cycle = 0; cycle < 2; cycle++) {
    const ids = new Set();
    for (let i = 0; i < 100; i++) {
      if (i === 50) series = JSON.parse(JSON.stringify(series));
      const song = draw(series, previous);
      assert.match(song.id, /^[\w-]{11}$/);
      assert.ok(song.title && song.artist && song.theme);
      assert.notEqual(song.id, previous);
      ids.add(song.id);
      previous = song.id;
    }
    assert.equal(ids.size, 100);
    assert.equal(series.remainingTracks.length, 0);
  }
});
