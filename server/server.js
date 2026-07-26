/**
 * 诂论 Gulun — 诗词社区 API 服务器（增强版）
 *
 * 参考 GitHub 开源项目:
 * - helmet (helmetjs/helmet) — 安全 HTTP 头
 * - compression (expressjs/compression) — gzip 压缩
 * - pino (pinojs/pino) — 结构化高性能日志
 * - express-rate-limit (express-rate-limit/express-rate-limit) — 健壮限流
 * - nodemailer (nodemailer/nodemailer) — 邮件发送
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');
const { db, stmts, listPoems, listVideos } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'gulun_poetry_community_secret_2026';
const TOKEN_EXPIRY = '7d';
const BCRYPT_ROUNDS = 10;

// ============ 结构化日志 (pino) ============
const logger = require('pino')({
  level: process.env.LOG_LEVEL || 'info',
  transport: process.env.NODE_ENV !== 'production'
    ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'HH:MM:ss' } }
    : undefined
});

// ============ 安全头 (helmet) ============
app.use(helmet({
  contentSecurityPolicy: false, // SPA 内联脚本较多，暂关闭 CSP
  crossOriginEmbedderPolicy: false,
}));

// ============ 压缩 (compression) — gzip 所有 JSON/文本响应 ============
app.use(compression({
  level: 6,
  threshold: 1024, // 小于1KB不压缩
}));

// ============ CORS ============
const ALLOWED_ORIGINS = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
  : true;
app.use(cors({ origin: ALLOWED_ORIGINS }));

// ============ 请求体限制 ============
app.use(express.json({ limit: '100kb' }));

// ============ 静态文件服务 ============
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ============ 请求日志 ============
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    if (res.statusCode >= 400) {
      logger.warn({ method: req.method, path: req.path, status: res.statusCode, ms }, 'request completed');
    } else if (process.env.NODE_ENV !== 'production') {
      logger.info({ method: req.method, path: req.path, status: res.statusCode, ms }, 'request');
    }
  });
  next();
});

// ============ 速率限制 (express-rate-limit) ============
const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: '请求过于频繁，请稍后再试' },
  keyGenerator: (req) => req.ip || req.connection.remoteAddress,
});

const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: '操作过于频繁，请稍后再试' },
});

const postLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: '发表过于频繁，请稍后再试' },
});

// 全局应用一般限流
app.use('/api/', generalLimiter);

// ============ 输入净化 ============
function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, 5000);
}

function validateLen(str, min, max) {
  if (typeof str !== 'string') return false;
  const len = str.trim().length;
  return len >= min && len <= max;
}

const ALLOWED_SORTS = ['newest', 'oldest', 'popular'];

// ============ 认证中间件 ============
function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: '请先登录' });
  }
  try {
    const token = header.split(' ')[1];
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ error: '登录已过期，请重新登录' });
  }
}

function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      const token = header.split(' ')[1];
      req.user = jwt.verify(token, JWT_SECRET);
    } catch (e) { /* ignore expired tokens */ }
  }
  next();
}

// ============ 邮件发送器 (nodemailer) ============
let mailTransporter = null;
if (process.env.SMTP_HOST) {
  mailTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  logger.info('邮件服务已配置: ' + process.env.SMTP_HOST);
} else {
  logger.warn('未配置 SMTP，邮件功能不可用。设置 SMTP_HOST 环境变量启用。');
}

async function sendEmail(to, subject, html) {
  if (!mailTransporter) {
    logger.warn('邮件未发送（SMTP未配置）: ' + to);
    return false;
  }
  try {
    await mailTransporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });
    logger.info('邮件已发送: ' + to);
    return true;
  } catch (e) {
    logger.error('邮件发送失败: ' + e.message);
    return false;
  }
}

// ============ Multer 视频上传 ============
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads', 'videos');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.mp4';
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + ext);
  }
});

const upload = multer({
  storage: videoStorage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
    if (allowed.includes(file.mimetype)) { cb(null, true); }
    else { cb(new Error('仅支持 MP4 / WebM / OGG / MOV 视频格式')); }
  }
});

// ============ 用户 API ============
app.post('/api/auth/register', authLimiter, async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password || username.length < 2 || password.length < 4) {
      return res.status(400).json({ error: '请填写用户名、邮箱和密码（密码至少4位）' });
    }
    if (username.length > 20 || email.length > 100) {
      return res.status(400).json({ error: '用户名最多20字，邮箱最多100字符' });
    }
    if (password.length > 128) return res.status(400).json({ error: '密码最多128位' });
    if (!/^[\w一-鿿]{2,20}$/.test(username)) {
      return res.status(400).json({ error: '用户名只能包含中英文、数字和下划线' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: '请输入有效的邮箱地址' });
    }

    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingEmail) return res.status(409).json({ error: '该邮箱已被注册' });

    const existing = stmts.getUserByUsername.get(username, username);
    if (existing) return res.status(409).json({ error: '用户名已被使用' });

    const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const result = stmts.createUser.run(username, email, hash, '');
    const token = jwt.sign({ id: result.lastInsertRowid, username, email }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

    logger.info({ username, email }, '新用户注册');
    res.json({ token, user: { id: result.lastInsertRowid, username, email } });
  } catch (e) {
    logger.error({ err: e.message }, '注册错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { login, password } = req.body;
    if (!login || !password) {
      return res.status(400).json({ error: '请输入邮箱/用户名和密码' });
    }
    const user = stmts.getUserByUsername.get(login, login);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: '邮箱/用户名或密码错误' });
    }
    const token = jwt.sign({ id: user.id, username: user.username, email: user.email }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
    logger.info({ username: user.username }, '用户登录');
    res.json({ token, user: { id: user.id, username: user.username, email: user.email, bio: user.bio } });
  } catch (e) {
    logger.error({ err: e.message }, '登录错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.get('/api/auth/me', authRequired, (req, res) => {
  const user = stmts.getUserById.get(req.user.id);
  res.json(user);
});

app.put('/api/auth/profile', authRequired, (req, res) => {
  try {
    const bio = sanitize(req.body.bio || '');
    if (bio.length > 500) return res.status(400).json({ error: '简介最多500字' });
    db.prepare('UPDATE users SET bio = ? WHERE id = ?').run(bio, req.user.id);
    res.json({ ok: true, bio });
  } catch (e) {
    res.status(500).json({ error: '更新失败' });
  }
});

app.get('/api/auth/stats', authRequired, (req, res) => {
  try {
    const poemCount = db.prepare('SELECT COUNT(*) AS c FROM poems WHERE user_id = ?').get(req.user.id).c;
    const totalVotes = db.prepare(`
      SELECT COALESCE(SUM(v.value), 0) AS score FROM votes v
      JOIN poems p ON v.poem_id = p.id WHERE p.user_id = ?
    `).get(req.user.id).score;
    const commentCount = db.prepare(`
      SELECT COUNT(*) AS c FROM comments c
      JOIN poems p ON c.poem_id = p.id WHERE p.user_id = ?
    `).get(req.user.id).c;
    res.json({ poemCount, totalVotes, commentCount });
  } catch (e) {
    res.status(500).json({ error: '获取统计失败' });
  }
});

app.get('/api/users/:id', (req, res) => {
  try {
    const user = stmts.getUserById.get(req.params.id);
    if (!user) return res.status(404).json({ error: '用户不存在' });
    const poems = db.prepare(`
      SELECT p.*, COALESCE(vs.score, 0) AS score,
        (SELECT COUNT(*) FROM comments WHERE poem_id = p.id) AS comment_count
      FROM poems p
      LEFT JOIN (SELECT poem_id, SUM(value) AS score FROM votes GROUP BY poem_id) vs ON p.id = vs.poem_id
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC LIMIT 50
    `).all(req.params.id);
    res.json({ user, poems });
  } catch (e) {
    res.status(500).json({ error: '获取用户信息失败' });
  }
});

// ============ 诗词 API ============
app.get('/api/poems', (req, res) => {
  try {
    const sort = ALLOWED_SORTS.includes(req.query.sort) ? req.query.sort : 'newest';
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(Math.max(1, parseInt(req.query.limit) || 20), 50);
    const offset = (page - 1) * limit;
    const poems = listPoems(sort, limit, offset);
    const total = db.prepare('SELECT COUNT(*) AS count FROM poems').get().count;
    res.json({ poems, page, limit, total, totalPages: Math.ceil(total / limit), hasMore: offset + limit < total });
  } catch (e) {
    logger.error({ err: e.message }, '获取诗词列表错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.get('/api/poems/mine', authRequired, (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 20;
    const offset = (page - 1) * limit;
    const poems = stmts.getUserPoems.all(req.user.id, limit, offset);
    res.json({ poems, page });
  } catch (e) {
    logger.error({ err: e.message }, '获取我的诗词错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.get('/api/poems/:id', optionalAuth, (req, res) => {
  try {
    const poemId = parseInt(req.params.id);
    if (isNaN(poemId)) return res.status(400).json({ error: '无效的诗词ID' });
    const poem = stmts.getPoemById.get(poemId);
    if (!poem) return res.status(404).json({ error: '诗词不存在' });
    const comments = stmts.getComments.all(poem.id);
    let userVote = 0;
    if (req.user) {
      const vote = stmts.getUserVote.get(req.user.id, poem.id);
      if (vote) userVote = vote.value;
    }
    res.json({ poem, comments, userVote });
  } catch (e) {
    logger.error({ err: e.message }, '获取诗词详情错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.post('/api/poems', postLimiter, authRequired, (req, res) => {
  try {
    const title = sanitize(req.body.title);
    const content = sanitize(req.body.content);
    const style = sanitize(req.body.style) || '其他';
    const emotion = sanitize(req.body.emotion) || '';
    if (!title || !content) return res.status(400).json({ error: '诗题和内容不能为空' });
    if (title.length > 100) return res.status(400).json({ error: '诗题最多100字' });
    if (content.length > 2000) return res.status(400).json({ error: '内容最多2000字' });
    const result = stmts.createPoem.run(req.user.id, title, content, style, emotion);
    logger.info({ userId: req.user.id, poemId: result.lastInsertRowid }, '新诗词发表');
    res.json({ id: result.lastInsertRowid, message: '发表成功！' });
  } catch (e) {
    logger.error({ err: e.message }, '发表诗词错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.delete('/api/poems/:id', authRequired, (req, res) => {
  try {
    const poemId = parseInt(req.params.id);
    if (isNaN(poemId)) return res.status(400).json({ error: '无效的诗词ID' });
    const poem = stmts.getPoemById.get(poemId);
    if (!poem) return res.status(404).json({ error: '诗词不存在' });
    if (poem.user_id !== req.user.id) return res.status(403).json({ error: '只能删除自己的作品' });
    stmts.deletePoem.run(poemId, req.user.id);
    res.json({ message: '已删除' });
  } catch (e) {
    logger.error({ err: e.message }, '删除诗词错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// ============ 投票 API ============
app.post('/api/poems/:id/vote', authRequired, (req, res) => {
  try {
    const poemId = parseInt(req.params.id);
    if (isNaN(poemId)) return res.status(400).json({ error: '无效的诗词ID' });
    const value = parseInt(req.body.value);
    if (value !== 1 && value !== -1) return res.status(400).json({ error: '投票值无效' });
    const poem = stmts.getPoemById.get(poemId);
    if (!poem) return res.status(404).json({ error: '诗词不存在' });
    if (poem.user_id === req.user.id) return res.status(400).json({ error: '不能给自己的作品投票' });
    stmts.upsertVote.run(req.user.id, poem.id, value, value);
    const score = stmts.getVoteScore.get(poem.id);
    res.json({ score: score.score });
  } catch (e) {
    logger.error({ err: e.message }, '投票错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// ============ 评论 API ============
app.post('/api/poems/:id/comments', authRequired, (req, res) => {
  try {
    const poemId = parseInt(req.params.id);
    if (isNaN(poemId)) return res.status(400).json({ error: '无效的诗词ID' });
    const content = sanitize(req.body.content);
    if (!content) return res.status(400).json({ error: '评论不能为空' });
    if (content.length > 500) return res.status(400).json({ error: '评论最多500字' });
    const poem = stmts.getPoemById.get(poemId);
    if (!poem) return res.status(404).json({ error: '诗词不存在' });
    const result = stmts.createComment.run(req.user.id, poem.id, content);
    res.json({ id: result.lastInsertRowid, message: '评论成功！' });
  } catch (e) {
    logger.error({ err: e.message }, '评论错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.delete('/api/comments/:id', authRequired, (req, res) => {
  try {
    const commentId = parseInt(req.params.id);
    if (isNaN(commentId)) return res.status(400).json({ error: '无效的评论ID' });
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(commentId);
    if (!comment) return res.status(404).json({ error: '评论不存在' });
    if (comment.user_id !== req.user.id) return res.status(403).json({ error: '只能删除自己的评论' });
    stmts.deleteComment.run(commentId, req.user.id);
    res.json({ message: '已删除' });
  } catch (e) {
    logger.error({ err: e.message }, '删除评论错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// ============ 视频 API ============
app.get('/api/videos', (req, res) => {
  try {
    const sort = ALLOWED_SORTS.includes(req.query.sort) ? req.query.sort : 'newest';
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(Math.max(1, parseInt(req.query.limit) || 12), 50);
    const offset = (page - 1) * limit;
    const videos = listVideos(sort, limit, offset);
    const total = db.prepare('SELECT COUNT(*) AS count FROM videos').get().count;
    res.json({ videos, page, limit, total, totalPages: Math.ceil(total / limit), hasMore: offset + limit < total });
  } catch (e) {
    logger.error({ err: e.message }, '获取视频列表错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.get('/api/videos/mine', authRequired, (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 12;
    const offset = (page - 1) * limit;
    const videos = stmts.getUserVideos.all(req.user.id, limit, offset);
    res.json({ videos, page });
  } catch (e) {
    logger.error({ err: e.message }, '获取我的视频错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.get('/api/videos/:id', optionalAuth, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: '无效的视频ID' });
    const video = stmts.getVideoById.get(id);
    if (!video) return res.status(404).json({ error: '视频不存在' });
    res.json({ video });
  } catch (e) {
    logger.error({ err: e.message }, '获取视频详情错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.post('/api/videos/upload', authRequired, postLimiter, (req, res) => {
  upload.single('video')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: '视频文件不能超过100MB' });
        return res.status(400).json({ error: '上传失败：' + err.message });
      }
      return res.status(400).json({ error: err.message });
    }
    try {
      const title = sanitize(req.body.title);
      const description = sanitize(req.body.description || '');
      if (!req.file) return res.status(400).json({ error: '请选择视频文件' });
      if (!title) return res.status(400).json({ error: '请输入视频标题' });
      if (title.length > 100) return res.status(400).json({ error: '标题最多100字' });
      if (description.length > 1000) return res.status(400).json({ error: '描述最多1000字' });
      const result = stmts.createVideo.run(req.user.id, title, description, req.file.filename, req.file.originalname, req.file.size);
      logger.info({ userId: req.user.id, videoId: result.lastInsertRowid }, '新视频上传');
      res.json({ id: result.lastInsertRowid, filename: req.file.filename, message: '视频上传成功！' });
    } catch (e) {
      logger.error({ err: e.message }, '上传视频错误');
      if (req.file && req.file.path) { try { fs.unlinkSync(req.file.path); } catch (_) {} }
      res.status(500).json({ error: '服务器内部错误' });
    }
  });
});

app.delete('/api/videos/:id', authRequired, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: '无效的视频ID' });
    const video = stmts.getVideoById.get(id);
    if (!video) return res.status(404).json({ error: '视频不存在' });
    if (video.user_id !== req.user.id) return res.status(403).json({ error: '只能删除自己的视频' });
    const filepath = path.join(UPLOADS_DIR, video.filename);
    try { fs.unlinkSync(filepath); } catch (_) {}
    stmts.deleteVideo.run(id, req.user.id);
    res.json({ message: '已删除' });
  } catch (e) {
    logger.error({ err: e.message }, '删除视频错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.post('/api/videos/:id/like', authRequired, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: '无效的视频ID' });
    const video = stmts.getVideoById.get(id);
    if (!video) return res.status(404).json({ error: '视频不存在' });
    stmts.likeVideo.run(id);
    const updated = stmts.getVideoById.get(id);
    res.json({ likes: updated.likes });
  } catch (e) {
    logger.error({ err: e.message }, '点赞视频错误');
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// ============ 订阅 API（含邮件通知） ============
app.post('/api/subscribe', (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: '请输入有效的邮箱地址' });
    }
    if (email.length > 200) return res.status(400).json({ error: '邮箱地址过长' });
    stmts.subscribe.run(email);
    db.prepare('UPDATE subscribers SET active = 1 WHERE email = ?').run(email);
    logger.info({ email }, '新订阅');
    // 发送欢迎邮件
    sendEmail(email, '欢迎订阅诂论 Gulun 每日诗词',
      '<div style="max-width:600px;margin:0 auto;font-family:Georgia,serif">'
      + '<h2 style="color:#2C3E2D">诂论 Gulun</h2>'
      + '<p>感谢订阅！每天早上8点，一首精选诗词将送抵你的邮箱。</p>'
      + '<p style="color:#8B7355">以诗为桥，连接古今，跨越语言。</p>'
      + '<p style="font-size:12px;color:#999">如需退订，请访问网站底部链接。</p>'
      + '</div>'
    );
    res.json({ ok: true, message: '订阅成功！' });
  } catch (e) {
    logger.error({ err: e.message }, '订阅错误');
    res.status(500).json({ error: '订阅失败' });
  }
});

app.post('/api/unsubscribe', (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email) return res.status(400).json({ error: '请输入邮箱地址' });
    stmts.unsubscribe.run(email);
    res.json({ ok: true, message: '已退订' });
  } catch (e) {
    res.status(500).json({ error: '操作失败' });
  }
});

app.get('/api/subscribers/count', (req, res) => {
  const count = db.prepare('SELECT COUNT(*) AS c FROM subscribers WHERE active = 1').get().c;
  res.json({ count });
});

// 发送每日诗词（管理员调用或 cron）
app.post('/api/admin/send-daily-poem', authRequired, async (req, res) => {
  try {
    const poem = db.prepare(`
      SELECT p.*, u.username AS author_name FROM poems p
      JOIN users u ON p.user_id = u.id
      ORDER BY RANDOM() LIMIT 1
    `).get();
    if (!poem) return res.status(404).json({ error: '暂无诗词' });

    const subscribers = stmts.getActiveSubscribers.all();
    let sent = 0;
    for (const sub of subscribers) {
      const html = '<div style="max-width:600px;margin:0 auto;font-family:Georgia,serif">'
        + '<h2 style="color:#2C3E2D">' + poem.title + '</h2>'
        + '<p style="color:#8B7355">' + poem.author_name + '</p>'
        + '<pre style="white-space:pre-wrap;font-size:16px;line-height:2">' + poem.content + '</pre>'
        + '<p style="font-size:12px;color:#999"><a href="http://124.221.112.71">诂论 Gulun</a> · 每日诗词</p>'
        + '</div>';
      if (await sendEmail(sub.email, '每日诗词: ' + poem.title, html)) sent++;
    }
    logger.info({ poemId: poem.id, sent, total: subscribers.length }, '每日诗词发送完成');
    res.json({ sent, total: subscribers.length, poem: poem.title });
  } catch (e) {
    logger.error({ err: e.message }, '发送每日诗词错误');
    res.status(500).json({ error: '发送失败' });
  }
});

// ============ 健康检查（增强版） ============
app.get('/api/health', (req, res) => {
  let dbStatus = 'ok';
  try { db.prepare('SELECT 1').get(); } catch (e) { dbStatus = 'error: ' + e.message; }
  res.json({
    status: 'ok',
    time: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    db: dbStatus,
    smtp: !!mailTransporter,
    memory: Math.round(process.memoryUsage().rss / 1024 / 1024) + 'MB',
  });
});

// ============ 数据库备份 ============
app.get('/api/admin/backup', authRequired, (req, res) => {
  try {
    const dbPath = path.join(__dirname, 'gulun.db');
    const backupPath = path.join(__dirname, 'gulun-backup-' + Date.now() + '.db');
    db.backup(backupPath).then(() => {
      res.download(backupPath, 'gulun-backup.db', () => {
        try { fs.unlinkSync(backupPath); } catch (_) {}
      });
    }).catch((e) => {
      logger.error({ err: e.message }, '备份失败');
      res.status(500).json({ error: '备份失败' });
    });
  } catch (e) {
    res.status(500).json({ error: '备份失败' });
  }
});

// ============ 404 ============
app.use((req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

// ============ 全局错误处理 ============
app.use((err, req, res, next) => {
  logger.error({ err: err.message, stack: err.stack }, '未捕获错误');
  res.status(500).json({ error: '服务器内部错误' });
});

// ============ 优雅关闭 (Graceful Shutdown) ============
function gracefulShutdown(signal) {
  logger.info(signal + ' 收到，正在优雅关闭...');
  // 关闭 Express 服务器
  server.close(() => {
    logger.info('HTTP 服务器已关闭');
    // 关闭数据库
    try { db.close(); logger.info('数据库已关闭'); } catch (e) {}
    process.exit(0);
  });
  // 10秒超时强制退出
  setTimeout(() => {
    logger.error('强制退出（超时）');
    process.exit(1);
  }, 10000);
}

const server = app.listen(PORT, () => {
  const usingDefaultSecret = JWT_SECRET === 'gulun_poetry_community_secret_2026';
  logger.info('');
  logger.info('🏔️  诂论 Gulun 诗词社区服务器已启动');
  logger.info('📡  http://localhost:' + PORT);
  logger.info('🔒  JWT_SECRET: ' + (usingDefaultSecret ? '⚠️  使用默认值（不安全）' : '✅ 已自定义'));
  logger.info('📧  SMTP: ' + (mailTransporter ? '✅ 已配置' : '⚠️  未配置'));
  logger.info('🗜️  Gzip 压缩: ✅');
  logger.info('🛡️  安全头 (helmet): ✅');
  logger.info('');
});

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
  logger.error({ err: reason }, '未处理的 Promise 拒绝');
});
