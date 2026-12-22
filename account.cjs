const { createHash, randomBytes, timingSafeEqual } = require('node:crypto');
const { get, all, run, available } = require('./database.cjs');

const day = 24 * 60 * 60;
const sessionKey = token => createHash('sha256').update(token).digest('hex');

const derive = require('node:util').promisify(require('node:crypto').scrypt);
let pending = 0;
const attempts = [];

const { rankUnlocks } = require('./profile.js');

async function statistics(name) {
  // Group pre-mode rounds with Standard without rewriting historical records.
  const rows = await all(
    "SELECT COALESCE(mode, 'standard') AS mode, role_name, count(*) AS played, sum(won) AS wins, sum(stars) AS stars, " +
    "count(game_won) AS games, sum(game_won) AS victories FROM round_results WHERE username=? GROUP BY COALESCE(mode, 'standard'), role_name",
    name.toLowerCase());
  const stats = { played: 0, wins: 0, stars: 0, modes: {} };
  for (const row of rows) {
    const played = Number(row.played), wins = Number(row.wins), stars = Number(row.stars);
    const games = Number(row.games), gameWins = Number(row.victories);
    stats.played += played;
    stats.wins += wins;
    stats.stars += stars;
    if (row.mode === 'imposter') {
      const roles = stats.modes.imposter ??= {};
      roles[row.role_name] = { games, gameWins };
    } else {
      stats.modes[row.mode] = { played, wins, stars, games, gameWins };
    }
  }
  return stats;
}

async function recordRound(name, data, send) {
  if (data?.name !== name) return send(403);
  const { roundId, stars, best, mode = 'standard', gameWon = null, role = null } = data;
  if (!['standard', 'reverse', 'imposter'].includes(mode) ||
      (gameWon !== null && typeof gameWon !== 'boolean') ||
      (mode === 'imposter' ? !['impostor', 'innocent'].includes(role) || gameWon === null || best !== 0 : role !== null)) {
    return send(400);
  }
  if (typeof roundId !== 'string' || !/^[a-f0-9-]{36}$/i.test(roundId) ||
      !Number.isInteger(stars) || !Number.isInteger(best) || stars < 0 || stars > best || best > 45) {
    return send(400);
  }
  const won = Number(best > 0 && stars === best);
  await run('INSERT INTO round_results (username, round_id, stars, won, mode, game_won, role_name) VALUES (?, ?, ?, ?, ?, ?, ?) ' +
    'ON CONFLICT(username, round_id) DO NOTHING', name.toLowerCase(), roundId, stars, won, mode,
    gameWon === null ? null : Number(gameWon), role);
  return send(200, await statistics(name));
}

async function profile(name) {
  const saved = await get('SELECT nickname, color, title, avatar_id, name_style FROM profiles WHERE username=?', name.toLowerCase());
  const stats = await statistics(name);
  const owner = process.env.DATABASE_URL
    ? (await get('SELECT is_owner FROM local_accounts WHERE username=?', name.toLowerCase()))?.is_owner === true
    : name === 'Linus';
  const { titles, styles } = rankUnlocks(stats, owner);
  const preferred = saved?.name_style ?? (titles.includes('Owner') ? 'owner' : 'solid');
  return {
    stats, styles, nameStyle: styles.includes(preferred) ? preferred : 'solid',
    name, nickname: saved?.nickname ?? name, color: saved?.color ?? '#fff6e6', titles,
    title: titles.includes(saved?.title) ? saved.title : !saved && owner ? 'Owner' : '',
    avatar: saved?.avatar_id ? '/api/avatar/' + saved.avatar_id : ''
  };
}

function jpegBytes(value, limit) {
  const prefix = 'data:image/jpeg;base64,';
  if (typeof value !== 'string' || value.length > limit || !value.startsWith(prefix + '/9j/')) return null;
  const bytes = Buffer.from(value.slice(prefix.length), 'base64');
  return bytes.at(-2) === 255 && bytes.at(-1) === 217 ? bytes : null;
}

async function saveProfile(name, data, send) {
  const current = await profile(name);
  if (data?.name !== name) return send(409, { error: 'Account changed. Reopen your profile.' });
  const { color, title, avatar, nameStyle = current.nameStyle } = data;
  if (!current.styles.includes(nameStyle)) return send(400, { error: 'This name style is locked.' });
  const nickname = typeof data.nickname === 'string' && data.nickname.trim().normalize('NFC');
  if (!nickname || nickname.length > 20 || /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(nickname)) {
    return send(400, { error: 'Enter a nickname with 1–20 characters.' });
  }
  if (typeof color !== 'string' || !/^#[a-f0-9]{6}$/i.test(color) ||
      (title !== '' && !current.titles.includes(title))) return send(400, { error: 'Choose an available title and name color.' });
  let photo = null;
  let large = null;
  let avatarId = null;
  if (avatar && avatar !== current.avatar) {
    photo = jpegBytes(avatar, 65536);
    if (data.largeAvatar) large = jpegBytes(data.largeAvatar, 8 * 1024 * 1024);
    if (!photo || (data.largeAvatar && !large)) {
      return send(400, { error: 'Choose a new picture and try again.' });
    }
    avatarId = randomBytes(16).toString('hex');
  }
  const username = name.toLowerCase();
  if (avatar && avatar === current.avatar) {
    await run('UPDATE profiles SET nickname=?,color=?,title=?,name_style=? WHERE username=?', nickname, color, title, nameStyle, username);
  } else {
    await run('INSERT INTO profiles (username,nickname,color,title,name_style,avatar_id,avatar,avatar_large) VALUES (?,?,?,?,?,?,?,?) ' +
      'ON CONFLICT(username) DO UPDATE SET nickname=excluded.nickname, color=excluded.color, title=excluded.title, ' +
      'name_style=excluded.name_style, avatar_id=excluded.avatar_id, avatar=excluded.avatar, avatar_large=excluded.avatar_large', username, nickname, color, title, nameStyle, avatarId, photo, large);
  }
  return send(200, await profile(name));
}

async function readJson(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) return null;
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { return null; }
}

async function authenticate(req, send, login) {
  const data = await readJson(req, 4096);
  const { action, name, password } = data || {};
  if (!['register', 'login'].includes(action) || typeof name !== 'string' || typeof password !== 'string') return send(400);
  const displayName = name.trim().normalize('NFC');
  if (displayName.length > 20 || !/^[\p{L}\p{N}_. -]{1,20}$/u.test(displayName)) {
    return send(400, { error: 'Use 1–20 letters, numbers, spaces, dots, underscores or hyphens.' });
  }
  if (password.length < 8 || password.length > 128) {
    return send(400, { error: 'Use 8–128 characters for your password.' });
  }

  // Bound concurrent scrypt memory use.
  const now = Date.now();
  while (attempts.length && attempts[0] <= now - 60000) attempts.shift();
  if (pending >= 2 || attempts.length >= 15) return send(429, { error: 'Too many attempts. Try again in a minute.' });
  attempts.push(now);
  pending++;
  try {
    const username = displayName.toLowerCase();
    const account = await get('SELECT * FROM local_accounts WHERE username = ?', username);
    const salt = account?.salt ?? randomBytes(16);
    const hash = await derive(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 });
    if (action === 'register') {
      if (process.env.DATABASE_URL && username === 'linus') return send(409, { error: 'This account name is reserved. Choose another name, then set your nickname in Profile.' });
      const result = await run('INSERT INTO local_accounts (username, display_name, salt, password_hash) VALUES (?, ?, ?, ?) ON CONFLICT(username) DO NOTHING', username, displayName, salt, hash);
      if (!result) return send(409, { error: 'This name is taken. Try another or sign in.' });
      return login(displayName);
    }
    if (!account || !timingSafeEqual(hash, account.password_hash)) {
      return send(401, { error: 'Incorrect name or password.' });
    }
    return login(account.display_name, data.stayLoggedIn === true);
  } finally {
    pending--;
  }
}

async function sessionFor(req) {
  const id = req.headers.cookie?.match(/(?:^|;\s*)aux_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  const key = id && sessionKey(id);
  const session = key && available && await get('SELECT display_name AS name, expires FROM sessions ' +
    'JOIN local_accounts USING (username) WHERE token_hash = ?', key);
  return { key, name: session?.expires > Date.now() ? session.name : null };
}

module.exports = async function account(req, res, origin) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const send = (status, data = {}) => res.writeHead(status).end(JSON.stringify(data));
  if (req.headers['x-aux-clash'] !== 'account') return send(403);
  if (req.method !== 'GET' && req.headers.origin !== origin) return send(403);
  if (req.url === '/api/account/import-linus') {
    if (origin !== 'https://aux-clash.onrender.com' || req.method !== 'POST' ||
        !process.env.DATABASE_URL || Date.now() > 1797979295089) return send(403);
    const data = await readJson(req, 1024);
    if (typeof data?.record !== 'string' || typeof data.signature !== 'string') return send(400);
    const record = Buffer.from(data.record, 'base64');
    const publicKey = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAvCmno4j4lPqnYbVJhFCFgNlLHM2UgMtZIJ5tyKXLDVA=
-----END PUBLIC KEY-----`;
    if (record.length !== 80 || !require('node:crypto').verify(null, record, publicKey,
      Buffer.from(data.signature, 'base64'))) return send(403);
    const added = await run('INSERT INTO local_accounts (username,display_name,salt,password_hash,is_owner) ' +
      'VALUES (?,?,?,?,TRUE) ON CONFLICT(username) DO NOTHING', 'linus', 'Linus', record.subarray(0,16), record.subarray(16));
    if (!added) return send(409);
    const stored = await get('SELECT salt,password_hash FROM local_accounts WHERE username=?', 'linus');
    const verified = timingSafeEqual(record, Buffer.concat([stored.salt, stored.password_hash]));
    return send(201, { verified, owner: (await profile('Linus')).titles.includes('Owner') });
  }
  if (!available) return req.method === 'GET' ? send(200, { name: null })
    : send(503, { error: 'Accounts are unavailable. You can play as a guest.' });
  const { key, name } = await sessionFor(req);
  const revoke = async () => {
    if (key) await run('DELETE FROM sessions WHERE token_hash = ?', key);
  };
  const cookie = (value, seconds) => res.setHeader('Set-Cookie',
    'aux_session=' + value + '; Path=/api/account; HttpOnly; SameSite=Strict' + (origin.startsWith('https:') ? '; Secure' : '') +
    (seconds === undefined ? '' : '; Max-Age=' + seconds));
  if (req.method === 'GET') {
    return send(200, name ? await profile(name) : { name: null });
  }

  if (req.method === 'DELETE') {
    await revoke();
    cookie('', 0);
    return send(200);
  }
  try {
    if (req.method === 'PATCH' || req.method === 'PUT') {
      if (!name) return send(401, { error: 'Please sign in again.' });
      if (req.method === 'PATCH') return recordRound(name, await readJson(req, 1024), send);
      const data = await readJson(req, 9 * 1024 * 1024);
      if (!data) return send(400, { error: 'Invalid profile data.' });
      return saveProfile(name, data, send);
    }
    if (req.method !== 'POST') return send(405);
    return await authenticate(req, send, async (name, remember) => {
      const next = randomBytes(32).toString('hex');
      const lifetime = remember ? 30 * day : day;
      await revoke();
      await run('DELETE FROM sessions WHERE expires <= ?', Date.now());
      await run('INSERT INTO sessions (token_hash, username, expires) VALUES (?, ?, ?)', sessionKey(next), name.toLowerCase(), Date.now() + lifetime * 1000);
      cookie(next, remember ? lifetime : undefined);
      return send(200, await profile(name));
    });
  } catch (error) {
    console.error('Account request failed', error.code || error.name);
    return send(503, { error: 'Account service temporarily unavailable. Please try again.' });
  }
};

module.exports.sessionFor = sessionFor;
module.exports.readJson = readJson;

module.exports.avatar = async function avatar(id, res, full) {
  const sql = full ? 'SELECT COALESCE(avatar_large, avatar) AS avatar FROM profiles WHERE avatar_id=?'
    : 'SELECT avatar FROM profiles WHERE avatar_id=?';
  const row = await get(sql, id);
  if (!row) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox", 'Cache-Control': 'private, max-age=3600' });
  res.end(row.avatar);
};
