/**
 * 诂论 Gulun — SQLite 数据库模块
 * 管理 users、poems、votes、comments 表
 */
const Database = require('better-sqlite3');
const path = require('path');

// 创建/连接数据库
const db = new Database(path.join(__dirname, 'gulun.db'));

// 开启 WAL 模式，提升并发性能
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ============ 建表 ============
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    bio TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS poems (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    style TEXT DEFAULT '其他',
    emotion TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    poem_id INTEGER NOT NULL,
    value INTEGER NOT NULL CHECK(value IN (-1, 1)),
    UNIQUE(user_id, poem_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (poem_id) REFERENCES poems(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    poem_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (poem_id) REFERENCES poems(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    file_size INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// 兼容旧数据库
try { db.exec('ALTER TABLE subscribers ADD COLUMN active INTEGER DEFAULT 1'); } catch(e) {}

// ============ 性能索引 ============
// 这些 CREATE INDEX IF NOT EXISTS 是幂等的，重复执行不会报错
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_poems_created_at ON poems(created_at);
  CREATE INDEX IF NOT EXISTS idx_poems_user_id ON poems(user_id);
  CREATE INDEX IF NOT EXISTS idx_votes_poem_id ON votes(poem_id);
  CREATE INDEX IF NOT EXISTS idx_comments_poem_id ON comments(poem_id);
  CREATE INDEX IF NOT EXISTS idx_comments_created_at ON comments(created_at);
  CREATE INDEX IF NOT EXISTS idx_videos_created_at ON videos(created_at);
  CREATE INDEX IF NOT EXISTS idx_videos_user_id ON videos(user_id);
`);

// 兼容旧数据库：补充 email 列
try { db.exec('ALTER TABLE users ADD COLUMN email TEXT'); } catch(e) { /* 列已存在则忽略 */ }

// ============ 预编译语句 ============
const stmts = {
  // 用户
  getUserByUsername: db.prepare('SELECT * FROM users WHERE username = ? OR email = ?'),
  getUserById: db.prepare('SELECT id, username, email, bio, created_at FROM users WHERE id = ?'),
  createUser: db.prepare('INSERT INTO users (username, email, password_hash, bio) VALUES (?, ?, ?, ?)'),

  // 诗词
  getPoemById: db.prepare(`
    SELECT p.*, u.username AS author_name
    FROM poems p JOIN users u ON p.user_id = u.id
    WHERE p.id = ?
  `),
  createPoem: db.prepare('INSERT INTO poems (user_id, title, content, style, emotion) VALUES (?, ?, ?, ?, ?)'),
  deletePoem: db.prepare('DELETE FROM poems WHERE id = ? AND user_id = ?'),
  getUserPoems: db.prepare(`
    SELECT p.*, u.username AS author_name
    FROM poems p JOIN users u ON p.user_id = u.id
    WHERE p.user_id = ?
    ORDER BY p.created_at DESC
    LIMIT ? OFFSET ?
  `),

  // 投票
  upsertVote: db.prepare(`
    INSERT INTO votes (user_id, poem_id, value) VALUES (?, ?, ?)
    ON CONFLICT(user_id, poem_id) DO UPDATE SET value = ?
  `),
  getVoteScore: db.prepare('SELECT COALESCE(SUM(value), 0) AS score FROM votes WHERE poem_id = ?'),
  getUserVote: db.prepare('SELECT value FROM votes WHERE user_id = ? AND poem_id = ?'),

  // 评论
  getComments: db.prepare(`
    SELECT c.*, u.username AS author_name
    FROM comments c JOIN users u ON c.user_id = u.id
    WHERE c.poem_id = ?
    ORDER BY c.created_at ASC
  `),
  createComment: db.prepare('INSERT INTO comments (user_id, poem_id, content) VALUES (?, ?, ?)'),
  deleteComment: db.prepare('DELETE FROM comments WHERE id = ? AND user_id = ?'),

  // 订阅
  subscribe: db.prepare('INSERT OR IGNORE INTO subscribers (email) VALUES (?)'),
  unsubscribe: db.prepare('UPDATE subscribers SET active = 0 WHERE email = ?'),
  getActiveSubscribers: db.prepare('SELECT email FROM subscribers WHERE active = 1'),

  // 视频
  createVideo: db.prepare('INSERT INTO videos (user_id, title, description, filename, original_name, file_size) VALUES (?, ?, ?, ?, ?, ?)'),
  getVideoById: db.prepare(`
    SELECT v.*, u.username AS author_name
    FROM videos v JOIN users u ON v.user_id = u.id
    WHERE v.id = ?
  `),
  deleteVideo: db.prepare('DELETE FROM videos WHERE id = ? AND user_id = ?'),
  getUserVideos: db.prepare(`
    SELECT v.*, u.username AS author_name
    FROM videos v JOIN users u ON v.user_id = u.id
    WHERE v.user_id = ?
    ORDER BY v.created_at DESC
    LIMIT ? OFFSET ?
  `),
  likeVideo: db.prepare('UPDATE videos SET likes = likes + 1 WHERE id = ?'),
};

// ============ 列表查询（动态排序） ============
const ALLOWED_SORTS = ['newest', 'oldest', 'popular'];

function listPoems(sort, limit, offset) {
  // 白名单校验：仅允许预定义的排序方式，防止 SQL 注入
  const safeSort = ALLOWED_SORTS.includes(sort) ? sort : 'newest';
  const sortMap = {
    newest:  'ORDER BY p.created_at DESC',
    oldest:  'ORDER BY p.created_at ASC',
    popular: 'ORDER BY COALESCE(vs.score, 0) DESC, p.created_at DESC',
  };
  const orderClause = sortMap[safeSort];

  const rows = db.prepare(`
    SELECT p.*, u.username AS author_name, COALESCE(vs.score, 0) AS score
    FROM poems p
    JOIN users u ON p.user_id = u.id
    LEFT JOIN (SELECT poem_id, SUM(value) AS score FROM votes GROUP BY poem_id) vs
      ON p.id = vs.poem_id
    ${orderClause}
    LIMIT ? OFFSET ?
  `).all(limit, offset);

  return rows;
}

function listVideos(sort, limit, offset) {
  const safeSort = ALLOWED_SORTS.includes(sort) ? sort : 'newest';
  const sortMap = {
    newest:  'ORDER BY v.created_at DESC',
    oldest:  'ORDER BY v.created_at ASC',
    popular: 'ORDER BY v.likes DESC, v.created_at DESC',
  };
  const orderClause = sortMap[safeSort];

  return db.prepare(`
    SELECT v.*, u.username AS author_name
    FROM videos v
    JOIN users u ON v.user_id = u.id
    ${orderClause}
    LIMIT ? OFFSET ?
  `).all(limit, offset);
}

module.exports = { db, stmts, listPoems, listVideos };
