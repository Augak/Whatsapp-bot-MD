const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const dataDir = path.resolve(process.env.DATA_DIR || './data');
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'kastine.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    display_name TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS sessions (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    phone TEXT,
    node_id TEXT,
    status TEXT NOT NULL DEFAULT 'disconnected',
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = {
  db,
  dataDir,
  getUserByTokenHash(hash) {
    return db.prepare('SELECT id, display_name FROM users WHERE token_hash = ?').get(hash);
  },
  createUser(user) {
    db.prepare('INSERT INTO users (id, display_name, token_hash) VALUES (?, ?, ?)')
      .run(user.id, user.displayName, user.tokenHash);
    db.prepare('INSERT INTO sessions (user_id) VALUES (?)').run(user.id);
  },
  getSession(userId) {
    return db.prepare('SELECT * FROM sessions WHERE user_id = ?').get(userId);
  },
  updateSession(userId, patch) {
    const current = this.getSession(userId);
    const next = { ...current, ...patch };
    db.prepare(`UPDATE sessions SET phone = ?, node_id = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ?`).run(next.phone || null, next.node_id || null, next.status, userId);
  }
};
