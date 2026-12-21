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
  for (const path of ['/', '/health', '/game.html', '/lobby.html', '/game.js', '/style.css']) {
    assert.equal((await request(path)).status, 200);
  }
  for (const path of ['/.env', '/accounts.sqlite', '/server.cjs', '/.git/config']) {
    assert.equal((await request(path)).status, 404);
  }
  assert.equal((await request('/', 'GET', null, {host: 'other.example'})).status, 403);
  assert.equal((await request('/api/account')).json().name, null);
  assert.equal((await request('/api/account', 'POST', {})).status, 503);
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
    assert.deepEqual((await request(path, 'PATCH', round)).json(), { played: 1, wins: 1, stars: 3 });
  }
  assert.equal((await request(path, 'DELETE')).status, 200);
  assert.equal((await request(path)).json().name, null);
  assert.equal((await request(path, 'POST', { ...user, action: 'login' })).json().nickname, 'Player');
});
