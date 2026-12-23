const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../game.js'), 'utf8');

function game() {
  function element() {
    return {
      children: [], dataset: {}, hidden: true, querySelector: element, style: { setProperty() {} },
      classList: { add() {}, remove() {}, toggle() {} },
      append(child) { this.children.push(child); },
      replaceChildren() { this.children = []; },
      setAttribute() {}, reset() {}, close() {}
    };
  }
  const localStorage = {
    room: 'waiting',
    getItem(key) { return this[key] ?? null; },
    setItem(key, value) { this[key] = value; },
    removeItem(key) { delete this[key]; }
  };
  let serial = 0;
  let now = 10000;
  const callbacks = [];
  const sounds = [];
  const context = {
    Date: { now: () => now }, tick(ms) { now += ms; },
    localStorage, roomStore: localStorage, onlineRooms: false, sessionStorage: { ...localStorage },
    lobbyKey: 'room', guestSeats: [2, 3, 4], capacity: 4, seatPrefix: 'seat',
    seatProfile: i => ({ name: 'Player ' + i }), hosting: true, playerId: 'host', playerName: 'Host',
    document: { querySelector: element, createElement: element },
    window: { addEventListener(type, handler) { this[type] = handler; }, scrollTo() {} },
    seat: 1, lobbySettings: [], namePrefix: 'name', renderPlayers() {},
    callbacks, setTimeout(fn, ms) {
      if (ms === 1200) fn();
      else callbacks.push({ fn, ms });
    },
    history: { replaceState() {} }, location: { protocol: 'file:', pathname: '/' },
    start: element(), waiting: element(), settings: element(), playerProfile: element(),
    gameMode: { value: 'imposter' }, roundCount: { value: 2 },
    durationSelect: { value: 60 }, clipDurationSelect: { value: 30 },
    crypto: { randomUUID: () => String(++serial) }, reduceEffects: () => true,
    createPlayback: () => ({ stop() {}, show() {} }), clipRange: () => '', displayPlayerName() {},
    formatTime: String, setInterval() {}, clearInterval() {}, clearTimeout() {},
    sounds, playDrumroll(duration, remaining, kind) { sounds.push(kind); return () => {}; },
    preferences: {}, accountSession: { ready: new Promise(() => {}), queueResults() {} }
  };
  return vm.runInNewContext(source + `
    findSongs = () => {};
    ({ ballotWinner, rolePrompt, start, next, localStorage, displayLobby, updateCount, window,
       tick, callbacks, preferences, scheduleClock, prompts, drawClue, roleCard, suspects, skipClip, clipVoteKey, clipVotes,
       sounds, gameEnd, backToLobby, playAgain, hostWait, leaveGame, deduction,
       useRoomClock(clock) { onlineRooms = true; roomStore.now = clock; },
       asGuest() { hosting = false; playerId = 'a'; displayLobby(); },
       updateBallot, ballotKey, get state() { return round; } })
  `, context);
}

test('an Impostor guest with a slow device clock sees the role, hint and picker on time', async () => {
  const g = startGame();
  g.localStorage.room = JSON.stringify({ ...g.state, imposterId: 'a' });
  let elapsed = 0;
  const clock = await vm.runInNewContext(fs.readFileSync(require.resolve('../rooms.js'), 'utf8') + `
    (async () => {
      const room = new SharedRoom();
      room.syncClock(await roomRequest({}));
      return () => room.now();
    })()
  `, {
    location: { protocol: 'https:' }, performance: { now: () => elapsed },
    AbortSignal, fetch: async () => ({ ok: true, json: async () => ({ serverTime: 10000 }) })
  });
  g.tick(-120000);
  g.useRoomClock(clock);
  g.asGuest();
  assert.equal(g.roleCard.dataset.kind, 'sealed');
  for (const [delay, kind] of [[800, 'bluff'], [2200, 'clue'], [3500, null]]) {
    const timer = g.callbacks.pop();
    assert.equal(timer.ms, delay);
    elapsed += delay;
    timer.fn();
    if (kind) assert.equal(g.roleCard.dataset.kind, kind);
    else assert.equal(g.roleCard.hidden, true);
  }
});

test('switching performance mode reduces clock updates and preserves the deadline', () => {
  const g = game();
  let updates = 0;
  g.scheduleClock(() => updates++, 12550, 100);
  g.preferences.performanceMode = true;
  for (const delay of [100, 450, 1000, 1000]) {
    const callback = g.callbacks.shift();
    assert.equal(callback.ms, delay);
    g.tick(delay);
    callback.fn();
  }
  assert.equal(updates, 4);
  assert.equal(g.callbacks.length, 0);
});

test('only a unique lead over all other players and skip ejects a player', () => {
  const { ballotWinner } = game();
  assert.equal(ballotWinner(['a', 'b', 'skip', 'a']), 'a');
  assert.equal(ballotWinner(['a', 'b', 'skip', 'skip']), 'skip');
  assert.equal(ballotWinner(['a', 'a', 'b', 'b']), 'skip');
  assert.equal(ballotWinner(['a', 'skip', 'a', 'skip']), 'skip');
  assert.equal(ballotWinner([]), 'skip');
});

test('a departing player returns the host to a disabled lobby', () => {
  const g = game();
  Object.assign(g.localStorage, { seat2: 'a', seat3: 'b' });
  g.start.onclick();
  delete g.localStorage.seat3;
  g.window.storage({ key: 'seat3', newValue: null });
  assert.equal(g.localStorage.room, 'waiting');
  assert.equal(g.start.disabled, true);
});

test('all prompts provide five different clues before repeating', () => {
  const g = game();
  for (const prompt of g.prompts) {
    const clues = Array.from({ length: 5 }, () => g.drawClue(prompt));
    assert.equal(new Set(clues).size, 5);
    assert.notEqual(g.drawClue(prompt), clues[4]);
  }
});

function startGame(four = false) {
  const g = game();
  const store = g.localStorage;
  store.seat2 = 'a';
  g.displayLobby();
  assert.equal(g.start.disabled, true);
  g.start.onclick();
  assert.equal(store.room, 'waiting');
  store.seat3 = 'b';
  if (four) store.seat4 = 'c';
  g.displayLobby();
  assert.equal(g.start.disabled, false);
  g.start.onclick();
  assert.equal(g.state.series.againstBot, false);
  assert.equal(g.roleCard.dataset.kind, 'sealed');
  g.play = votes => {
    const { raters, id, imposterId, prompt, pickStartsAt, deadline } = g.state;
    assert.equal(deadline - pickStartsAt, 60000);
    g.tick(800);
    g.displayLobby();
    if (raters.includes('host')) assert.equal(g.roleCard.dataset.kind, imposterId === 'host' ? 'bluff' : 'innocent');
    g.tick(2200);
    g.displayLobby();
    if (raters.includes('host')) assert.equal(g.roleCard.dataset.kind, 'clue');
    g.tick(3500);
    g.displayLobby();
    for (const voter of raters) {
      assert.equal(g.rolePrompt(g.state, voter).includes(prompt), voter !== imposterId);
      store['aux-pick-' + id + '-' + voter] = JSON.stringify({ title: voter });
    }
    g.updateCount();
    assert.equal(g.state.songs.length, raters.length);
    const needed = raters.length === 4 ? 3 : 2;
    for (let i = 0; i < raters.length; i++) {
      assert.equal(g.next.hidden, true);
      g.next.onclick();
      assert.equal(g.state.index, i);
      assert.equal(g.skipClip.hidden, !raters.includes('host'));
      assert.equal(g.clipVotes.textContent, '0 / ' + needed + ' votes needed · 60%');
      g.skipClip.onclick();
      if (raters.includes('host')) {
        assert.equal(g.state.index, i);
        assert.equal(store[g.clipVoteKey('host')], 'skip');
        g.skipClip.onclick();
      }
      assert.equal(store.getItem(g.clipVoteKey('host')), null);
      for (let j = 0; j < needed; j++) {
        assert.equal(g.state.index, i);
        assert.ok(!g.state.ballotEnds);
        const key = g.clipVoteKey(raters[j]);
        if (raters[j] === 'host') g.skipClip.onclick();
        else {
          store.setItem(key, 'skip');
          g.window.storage({ key, newValue: 'skip' });
        }
      }
    }
    assert.ok(g.state.ballotEnds);
    if (!raters.includes('host')) assert.ok(g.suspects.children.every(row => row.disabled));
    raters.forEach((voter, i) => { store[g.ballotKey(voter)] = votes[i]; });
    g.updateBallot();
    assert.equal(g.roleCard.hidden, false);
    assert.equal(g.next.hidden, true);
    const { elected, winner, revealAt, winnerAt } = g.state.outcome;
    if (elected === 'skip') {
      assert.equal(g.sounds.length, 0);
      assert.equal(g.roleCard.dataset.kind, 'skip');
      g.tick(winnerAt - revealAt);
    } else {
      assert.equal(g.roleCard.dataset.kind, 'ejected');
      assert.equal(g.sounds.pop(), elected === imposterId ? 'correct' : 'miss');
      g.tick(1750);
      g.displayLobby();
      assert.equal(g.roleCard.dataset.kind, elected === imposterId ? 'caught' : 'miss');
      g.tick(winnerAt - revealAt - 1750);
    }
    if (winner) {
      g.displayLobby();
      assert.equal(g.roleCard.dataset.kind, 'victory');
      assert.equal(g.next.hidden, true);
      assert.equal(g.gameEnd.hidden, false);
      assert.equal(g.playAgain.hidden, false);
      assert.equal(g.backToLobby.hidden, false);
      g.tick(30000);
    }
    g.displayLobby();
    assert.equal(g.roleCard.hidden, !winner);
    assert.equal(g.deduction.hidden, Boolean(winner));
    return g.state.outcome.winner;
  };
  return g;
}

test('skips rotate clues and count toward the survival limit', () => {
  const g = startGame();
  const first = g.state;
  assert.equal(g.play(['a', 'b', 'skip']), null);
  g.next.onclick();
  assert.equal(g.state.series.number, 2);
  assert.equal(g.state.imposterId, first.imposterId);
  assert.equal(g.state.prompt, first.prompt);
  assert.notEqual(g.state.hint, first.hint);
  assert.equal(g.play(['skip', 'skip', 'a']), 'Impostor');
  g.backToLobby.onclick();
  assert.equal(g.localStorage.room, 'waiting');
});

test('guests wait on the victory screen until the host returns everyone to the lobby', () => {
  const g = startGame();
  const target = g.state.imposterId;
  g.play([target, target, 'skip']);
  g.asGuest();
  assert.equal(g.roleCard.dataset.kind, 'victory');
  assert.ok(g.playAgain.hidden && g.backToLobby.hidden);
  assert.ok(!g.hostWait.hidden && !g.leaveGame.hidden);
  g.playAgain.onclick();
  g.backToLobby.onclick();
  assert.equal(g.state.outcome.winner, 'Innocents');
  g.localStorage.room = 'waiting';
  g.window.storage({ key: 'room', newValue: 'waiting' });
  assert.equal(g.state, null);
  assert.ok(g.gameEnd.hidden);
});

test('two survivors end the game early', () => {
  const g = startGame();
  const innocent = g.state.raters.find(id => id !== g.state.imposterId);
  assert.equal(g.play([innocent, innocent, 'skip']), 'Impostor');
});

test('eliminated host spectates and the final vote can still catch the Impostor', () => {
  const g = startGame(true);
  const state = g.state;
  state.imposterId = 'a';
  g.localStorage.room = JSON.stringify(state);
  assert.equal(g.play(['host', 'host', 'b', 'skip']), null);
  g.next.onclick();
  assert.equal(g.state.raters.includes('host'), false);
  assert.equal(g.state.imposterId, 'a');
  assert.notEqual(g.state.prompt, state.prompt);
  assert.equal(g.play(['a', 'a', 'skip']), 'Innocents');
  const last = g.state;
  g.playAgain.onclick();
  assert.notEqual(g.state.id, last.id);
  assert.equal(g.state.series.number, 1);
  assert.equal(g.state.series.total, 2);
  assert.equal(g.state.series.scores.length, 0);
  assert.equal(g.state.raters.length, 4);
  assert.ok(g.state.raters.includes('host'));
  assert.ok(g.gameEnd.hidden);
});
