const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');

async function setup(t, hosted) {
  process.env.NODE_ENV = 'test';
  process.env.PORT = '5500';
  process.env.RENDER = String(hosted);
  process.env.RENDER_EXTERNAL_HOSTNAME = hosted ? 'demo.onrender.com' : '';
  delete process.env.DATABASE_URL;
  for (const file of ['server', 'account', 'database']) {
    delete require.cache[require.resolve('../' + file + '.cjs')];
  }
  const server = require('../server.cjs');
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const host = hosted ? 'demo.onrender.com' : 'localhost:5500';
  const origin = (hosted ? 'https://' : 'http://') + host;
  let cookie = '';
  return (path, method = 'GET', body, extra) => new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1', port: server.address().port, path, method,
      headers: { host, origin, cookie, 'x-aux-clash': 'account', ...extra }
    }, async res => {
      const data = await res.setEncoding('utf8').toArray();
      const token = res.headers['set-cookie']?.[0];
      if (token) cookie = token.split(';')[0];
      resolve({ status: res.statusCode, json: () => JSON.parse(data.join('')), token });
    });
    req.on('error', reject);
    req.end(JSON.stringify(body));
  });
}

test('Render serves pages and guest mode without exposing private files', async t => {
  const request = await setup(t, true);
  for (const path of ['/', '/health', '/game.html', '/lobby.html', '/game.js', '/profile.js', '/reverse-songs.js', '/style.css']) {
    assert.equal((await request(path)).status, 200);
  }
  for (const path of ['/.env', '/accounts.sqlite', '/server.cjs', '/.git/config']) {
    assert.equal((await request(path)).status, 404);
  }
  assert.equal((await request('/', 'GET', undefined, {host: 'other.example'})).status, 403);
  assert.equal((await request('/api/account')).json().name, null);
  assert.equal((await request('/api/account', 'POST', {})).status, 503);
});

test('online rooms synchronize independent guests, restrict writes and resume a seat', async t => {
  const request = await setup(t, true);
  const path = '/api/account/rooms';
  const code = 'ABC123';
  const room = (action, data = {}, headers = {}) => request(path, 'POST', { code, action, ...data },
    { 'x-aux-clash': 'room', ...headers });
  assert.equal((await room('create', {}, {origin:'https://other.example'})).status, 403);
  assert.equal((await room('join')).status, 404);
  const host = (await room('create')).json();
  assert.equal(host.seat, 1);
  assert.equal((await room('find')).json().code, null);
  const settings = { 'aux-visibility-ABC123': 'public' };
  await room('sync', { token: host.token, changes: settings });
  assert.equal((await room('find')).json().code, code);
  const guest = (await room('join')).json();
  assert.equal(guest.seat, 2);
  assert.equal(JSON.stringify(guest).includes(host.token), false);
  assert.equal((await room('sync', {token: guest.token, changes: settings})).status, 400);
  assert.equal((await room('sync', {token: guest.token, changes: {'aux-name-ABC123-2': 'Guest'}})).status, 200);
  const snapshot = (await room('sync', {token: host.token})).json();
  assert.equal(snapshot.state['aux-name-ABC123-2'], 'Guest');
  assert.equal(snapshot.state['aux-seat-ABC123-2'], guest.id);
  const round = { id: crypto.randomUUID(), hostId: host.id };
  const key = 'aux-lobby-ABC123';
  const changes = { [key]: JSON.stringify(round) };
  assert.equal((await room('sync', {token: guest.token, changes})).status, 400);
  assert.equal((await room('sync', {token: host.token, changes})).status, 200);
  assert.equal((await room('find')).json().code, null);
  const resumed = (await room('resume', {token: guest.token})).json();
  assert.equal(resumed.id, guest.id);
  assert.equal(resumed.state[key], changes[key]);
  assert.equal((await room('leave', {token: guest.token})).status, 410);
  const vote = 'aux-vote-' + round.id + '-' + guest.id;
  assert.equal((await room('sync', {token: resumed.token, changes: {[vote]:'keep'}})).status, 200);
  assert.equal((await room('sync', {token: host.token})).json().state[vote], 'keep');
  await room('leave', {token: host.token});
  assert.equal((await room('sync', {token: resumed.token})).status, 404);
});

test('online membership follows the signed-in account across separate sessions', async t => {
  const request = await setup(t, false);
  const user = { name:'RoomTest', password:'only-for-tests' };
  const login = action => request('/api/account', 'POST', { ...user, action }, { cookie:'' });
  const room = (action, data = {}) => request('/api/account/rooms', 'POST',
    { action, code:'TEST01', ...data }, { 'x-aux-clash':'room' });
  assert.equal((await login('register')).status, 200);
  const host = (await room('create')).json();
  assert.equal((await login('login')).status, 200);
  assert.equal((await room('join')).status, 409);
  assert.equal((await room('create', {code:'TEST02'})).status, 200);
  await room('leave', {token:host.token});
  assert.equal((await room('create')).status, 200);
});

test('account, profile, round deduplication and logout', async t => {
  const request = await setup(t, false);
  const path = '/api/account';
  const user = { name: 'TestPlayer', password: 'local-test-only', action: 'register' };
  assert.equal((await request(path, 'POST', user, { origin: 'https://other.example' })).status, 403);
  const signup = await request(path, 'POST', user);
  assert.equal(signup.status, 200);
  assert.match(signup.token, /HttpOnly/);
  assert.equal((await request(path, 'PUT', { ...signup.json(), nickname: 'Player' })).json().nickname, 'Player');
  const round = { name: user.name, roundId: crypto.randomUUID(), best: 3, stars: 3 };
  for (let i = 0; i < 2; i++) {
    const stats = (await request(path, 'PATCH', round)).json();
    assert.deepEqual(stats.modes.standard, { played: 1, wins: 1, stars: 3, games: 0, gameWins: 0 });
  }
  const record = async values => (await request(path, 'PATCH', { ...round, roundId: crypto.randomUUID(), ...values })).json();
  await record({ mode: 'standard' });
  const final = { mode: 'standard', stars: 1, gameWon: true, roundId: crypto.randomUUID() };
  await record(final);
  await record(final);
  await record({ mode: 'reverse', gameWon: false });
  await record({ mode: 'imposter', best: 0, stars: 0, role: 'impostor', gameWon: true });
  const { modes } = await record({ mode: 'imposter', best: 0, stars: 0, role: 'innocent', gameWon: false });
  assert.deepEqual(modes.standard, { played: 3, wins: 2, stars: 7, games: 1, gameWins: 1 });
  assert.deepEqual(modes.reverse, { played: 1, wins: 1, stars: 3, games: 1, gameWins: 0 });
  assert.deepEqual(modes.imposter.impostor, { games: 1, gameWins: 1 });
  assert.deepEqual(modes.imposter.innocent, { games: 1, gameWins: 0 });
  assert.equal((await request(path, 'PATCH', { ...round, mode: 'imposter' })).status, 400);
  assert.equal((await request(path, 'DELETE')).status, 200);
  assert.equal((await request(path)).json().name, null);
  assert.equal((await request(path, 'POST', { ...user, action: 'login' })).json().nickname, 'Player');
});

test('pre-mode results merge into Standard without inventing full games', async t => {
  const request = await setup(t, false);
  const path = '/api/account';
  const name = 'ReturningPlayer';
  assert.equal((await request(path, 'POST', { name, password: 'local-test-only', action: 'register' })).status, 200);
  const { run } = require('../database.cjs');
  for (let i = 0; i < 18; i++) {
    await run('INSERT INTO round_results (username, round_id, stars, won) VALUES (?, ?, ?, ?)',
      name.toLowerCase(), crypto.randomUUID(), i < 11 ? 5 : 4, Number(i < 12));
  }
  const before = (await request(path)).json().stats;
  assert.deepEqual((await request(path)).json().titles, ['First Spin', 'Crate Digger', 'Hook Magnet']);
  assert.deepEqual(before.modes, { standard: { played: 18, wins: 12, stars: 83, games: 0, gameWins: 0 } });
  for (const mode of ['reverse', 'standard']) {
    const body = { name, roundId: crypto.randomUUID(), mode, stars: 3, best: 3, gameWon: true };
    for (let i = 0; i < 2; i++) assert.equal((await request(path, 'PATCH', body)).status, 200);
  }
  const after = (await request(path)).json().stats;
  assert.deepEqual(after.modes.standard, { played: 19, wins: 13, stars: 86, games: 1, gameWins: 1 });
  assert.deepEqual(after.modes.reverse, { played: 1, wins: 1, stars: 3, games: 1, gameWins: 1 });
});

test('hosted owner privileges follow the database flag and cannot be set by profile edits', async t => {
  const request = await setup(t, false);
  const path = '/api/account';
  const { run } = require('../database.cjs');
  await run('ALTER TABLE local_accounts ADD COLUMN is_owner BOOLEAN NOT NULL DEFAULT FALSE');
  // Use the PostgreSQL role branch with SQLite as a test database.
  process.env.DATABASE_URL = 'test';
  t.after(() => { delete process.env.DATABASE_URL; });
  const credentials = { name: 'HostedUser', password: 'local-test-only' };
  assert.equal((await request(path, 'POST', { ...credentials, name:'Linus', action:'register' })).status, 409);
  const ordinary = (await request(path, 'POST', { ...credentials, action:'register' })).json();
  assert.equal(ordinary.titles.includes('Owner'), false);
  assert.equal((await request(path, 'PUT', { ...ordinary, is_owner:true, title:'Owner' })).status, 400);
  await run('UPDATE local_accounts SET is_owner=TRUE WHERE username=?', 'hosteduser');
  const owner = (await request(path, 'POST', { ...credentials, action:'login' })).json();
  assert.equal(owner.title, 'Owner');
  assert.equal(owner.titles.length, 11);
  assert.equal(owner.nameStyle, 'owner');
  await run('UPDATE local_accounts SET is_owner=FALSE WHERE username=?', 'hosteduser');
  assert.equal((await request(path)).json().titles.includes('Owner'), false);
});

test('local Owner can equip all titles and colors after reload without changing stats', async t => {
  const request = await setup(t, false);
  const path = '/api/account';
  const { auxRanks } = require('../profile.js');
  const signup = await request(path, 'POST', { name: 'Linus', password: 'local-test-only', action: 'register' });
  assert.equal(signup.status, 200);
  const owner = (await request(path)).json();
  assert.equal(owner.title, 'Owner');
  assert.equal(owner.titles.length, 11);
  assert.equal(owner.stats.played, 0);
  for (const rank of auxRanks) {
    const choice = { ...owner, title: rank.title, nameStyle: rank.style };
    assert.equal((await request(path, 'PUT', choice)).status, 200);
    const restored = (await request(path)).json();
    assert.equal(restored.title, rank.title);
    assert.equal(restored.nameStyle, rank.style);
    assert.deepEqual(restored.titles, owner.titles);
    assert.deepEqual(restored.stats, owner.stats);
  }
});

test('AUX Legend and gold require 100 full game wins across modes and can be worn separately', async t => {
  const request = await setup(t, false);
  const path = '/api/account';
  const name = 'MusicFan';
  const signup = await request(path, 'POST', { name, password: 'local-test-only', action: 'register' });
  const user = signup.json();
  assert.deepEqual(user.titles, []);
  const { run } = require('../database.cjs');
  for (let i = 0; i < 99; i++) {
    const mode = i < 50 ? 'standard' : i < 90 ? 'reverse' : 'imposter';
    const role = i < 90 ? null : i < 94 ? 'impostor' : 'innocent';
    await run('INSERT INTO round_results (username, round_id, stars, won, mode, role_name, game_won) VALUES (?, ?, ?, ?, ?, ?, 1)',
      name.toLowerCase(), crypto.randomUUID(), role ? 0 : 6, role ? 0 : 1, mode, role);
  }
  const before = (await request(path)).json();
  assert.equal(before.titles.length, 9);
  assert.equal((await request(path, 'PUT', { ...user, title: 'AUX Legend' })).status, 400);
  assert.equal((await request(path, 'PUT', { ...user, nameStyle: 'gold' })).status, 400);
  await request(path, 'PATCH', { name, roundId: crypto.randomUUID(), mode: 'standard', stars: 1, best: 1, gameWon: true });
  const unlocked = (await request(path)).json();
  assert.equal(unlocked.titles.length, 10);
  assert.ok(unlocked.styles.includes('gold'));
  assert.equal((await request(path, 'PUT', { ...user, title: 'AUX Legend', nameStyle: 'gold' })).status, 200);
  assert.equal((await request(path)).json().title, 'AUX Legend');
  assert.equal((await request(path, 'PUT', { ...user, title: '', nameStyle: 'gold' })).status, 200);
  assert.equal((await request(path)).json().nameStyle, 'gold');
  assert.equal((await request(path, 'PUT', { ...user, title: 'Owner' })).status, 400);
});
