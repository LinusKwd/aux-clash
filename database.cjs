const path = require('node:path');
const postgres = Boolean(process.env.DATABASE_URL);
const hosted = process.env.RENDER === 'true' || Boolean(process.env.RENDER_EXTERNAL_HOSTNAME);
const available = postgres || !hosted;
let db, ready;

async function initialize() {
  if (!available) throw new Error('DATABASE_URL missing');
  if (!db) {
    if (postgres) {
      const { Pool } = require('pg');
      const url = new URL(process.env.DATABASE_URL);
      if (hosted) url.searchParams.set('sslmode', 'verify-full');
      db = new Pool({ connectionString: url.href, max: 4, connectionTimeoutMillis: 8000 });
      db.on('error', () => console.error('Idle database connection lost'));
    } else {
      const { DatabaseSync } = require('node:sqlite');
      db = new DatabaseSync(process.env.NODE_ENV === 'test' ? ':memory:' : path.join(__dirname, 'accounts.sqlite'));
    }
  }
  const bytes = postgres ? 'BYTEA' : 'BLOB';
  const schema = `
    CREATE TABLE IF NOT EXISTS local_accounts (
      username TEXT PRIMARY KEY, display_name TEXT NOT NULL, salt ${bytes} NOT NULL, password_hash ${bytes} NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, username TEXT NOT NULL REFERENCES local_accounts(username) ON DELETE CASCADE,
      expires BIGINT NOT NULL);
    CREATE TABLE IF NOT EXISTS round_results (
      username TEXT NOT NULL REFERENCES local_accounts(username) ON DELETE CASCADE,
      round_id TEXT NOT NULL, stars INTEGER NOT NULL, won INTEGER NOT NULL, PRIMARY KEY(username, round_id));
    CREATE TABLE IF NOT EXISTS profiles (
      username TEXT PRIMARY KEY REFERENCES local_accounts(username) ON DELETE CASCADE,
      nickname TEXT NOT NULL, color TEXT NOT NULL, title TEXT NOT NULL, avatar_id TEXT UNIQUE,
      avatar ${bytes}, name_style TEXT, avatar_large ${bytes});`;
  const resultColumns = { mode: 'TEXT', game_won: 'INTEGER', role_name: 'TEXT' };
  if (postgres) {
    await db.query(schema);
    await db.query('ALTER TABLE local_accounts ADD COLUMN IF NOT EXISTS is_owner BOOLEAN NOT NULL DEFAULT FALSE');
    await db.query('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS name_style TEXT, ADD COLUMN IF NOT EXISTS avatar_large BYTEA');
    for (const [name, type] of Object.entries(resultColumns)) {
      await db.query('ALTER TABLE round_results ADD COLUMN IF NOT EXISTS ' + name + ' ' + type);
    }
    return;
  }
  db.exec(schema);
  const results = db.prepare('PRAGMA table_info(round_results)').all();
  for (const [name, type] of Object.entries(resultColumns)) {
    if (!results.some(column => column.name === name)) db.exec('ALTER TABLE round_results ADD COLUMN ' + name + ' ' + type);
  }
  const columns = db.prepare('PRAGMA table_info(profiles)').all();
  for (const [name, type] of [['name_style', 'TEXT'], ['avatar_large', 'BLOB']]) {
    if (!columns.some(column => column.name === name)) db.exec('ALTER TABLE profiles ADD COLUMN ' + name + ' ' + type);
  }
}

async function query(sql, params, read) {
  ready ??= initialize().catch(error => { ready = null; throw error; });
  await ready;
  if (postgres) {
    let index = 0;
    const result = await db.query(sql.replace(/\?/g, () => '$' + ++index), params);
    return read === 'all' ? result.rows : read ? result.rows[0] : result.rowCount;
  }
  const statement = db.prepare(sql);
  return read === 'all' ? statement.all(...params) : read ? statement.get(...params) : statement.run(...params).changes;
}

module.exports = {
  available,
  all: (sql, ...params) => query(sql, params, 'all'),
  get: (sql, ...params) => query(sql, params, true),
  run: (sql, ...params) => query(sql, params, false)
};
