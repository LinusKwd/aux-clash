const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const read = file => fs.readFileSync(require.resolve('../' + file), 'utf8');
const source = read('game.js').split('const game = document')[0];
const { promptCatalog, botPick, botClipStart, samples } = vm.runInNewContext(
  read('reverse-songs.js') + '\n' + source + '\n({promptCatalog, botPick, botClipStart, samples})'
);

test('every prompt has a full rotation of distinct, playable bot suggestions', () => {
  for (const [prompt, tags, , titles] of promptCatalog) {
    assert.ok(titles.length >= 5, prompt);
    const series = {};
    const picks = titles.map(() => botPick(prompt, [], series));
    assert.deepEqual(new Set(picks.map(song => song.title)), new Set(titles), prompt);
    assert.equal(new Set(series.botHistory).size, titles.length, prompt);
    for (const song of picks) {
      assert.match(song.id, /^[A-Za-z0-9_-]{11}$/);
      for (const seconds of [5, 30, 60, 90, 120]) {
        const start = botClipStart(song, tags.split(' '), seconds);
        assert.ok(Number.isInteger(start) && start >= 0, song.title);
        if (tags.startsWith('intro ')) assert.equal(start, 0);
        if (tags.startsWith('guitar ')) assert.ok(start >= 150);
      }
    }
    assert.equal(botPick(prompt, [], series).id, picks[0].id);
  }
});

test('a fresh game remembers the rotation for each prompt in the same browser', () => {
  const history = new Map();
  const store = { getItem: key => history.get(key), setItem: (key, value) => history.set(key, value) };
  assert.equal(promptCatalog.find(([prompt]) => prompt === 'The greatest song of all time')[3].length, 10);
  for (const [prompt, , , titles] of promptCatalog) {
    const ids = titles.map(() => botPick(prompt, [], {}, store).id);
    assert.equal(new Set(ids).size, titles.length, prompt);
    assert.notEqual(botPick(prompt, [], {}, store).id, ids.at(-1), prompt);
  }
});

test('the bot avoids player picks, alternate uploads and recently played artists', () => {
  const prompt = 'A song for a late-night drive';
  const series = { botHistory: ['34Na4j8AVgA'] }; // Starboy by The Weeknd
  const songs = [
    { id: 'alternate', title: 'Kavinsky - Nightcall (Lyrics)', artist: 'Lyrics' },
    { id: 'dX3k_QDnzHE' },
    { id: '8GW6sLrK40k' }
  ];
  assert.equal(botPick(prompt, songs, series).title, 'Butterfly Effect');
  assert.equal(botPick(prompt, songs, series).title, 'Blinding Lights');
});

test('demo songs remain searchable without becoming fallback picks for unrelated prompts', () => {
  const legacy = new Set(samples.filter(song => /Cartoon|TheFatRat|Tobu|EH!DE|Janji|Warriyo|Elektronomia|Lost Sky/.test(song.artist)).map(song => song.title));
  assert.ok(legacy.has('My Heart'));
  for (const [prompt, , , titles] of promptCatalog) {
    assert.ok(titles.every(title => !legacy.has(title)), prompt);
  }
  assert.equal(botPick('Unknown prompt', [], {}), null);
});
