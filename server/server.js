/**
 * 诂论 Gulun — 诗词社区 API 服务器
 * 优化版：安全加固 + 异步处理 + 速率限制 + 输入校验
 */
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db, stmts, listPoems, listVideos } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'gulun_poetry_community_secret_2026';
const TOKEN_EXPIRY = '7d';
const BCRYPT_ROUNDS = 10;

// ============ Multer 视频上传配置 ============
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
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: (req, file, cb) => {
    const allowed = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('仅支持 MP4 / WebM / OGG / MOV 视频格式'));
    }
  }
});

// ============ 配置 CORS ============
const ALLOWED_ORIGINS = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
  : true; // 开发阶段允许所有来源，生产环境应设置 CORS_ORIGIN 环境变量

app.use(cors({ origin: ALLOWED_ORIGINS }));

// ============ 限制请求体大小 ============
app.use(express.json({ limit: '100kb' }));

// ============ 静态文件服务（上传的视频） ============
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ============ 请求日志 ============
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    if (process.env.NODE_ENV !== 'production' || res.statusCode >= 400) {
      console.log(`${req.method} ${req.path} ${res.statusCode} ${ms}ms`);
    }
  });
  next();
});

// ============ 简易速率限制（按 IP） ============
const rateLimitMap = new Map();
const RATE_LIMIT_MAX_ENTRIES = 10000; // 防止 Map 无限制增长
function rateLimit(maxRequests, windowMs) {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    if (!rateLimitMap.has(ip)) {
      // 防止 Map 过大导致内存泄漏
      if (rateLimitMap.size >= RATE_LIMIT_MAX_ENTRIES) {
        const oldestKey = rateLimitMap.keys().next().value;
        rateLimitMap.delete(oldestKey);
      }
      rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }
    const entry = rateLimitMap.get(ip);
    if (now > entry.resetAt) {
      entry.count = 1;
      entry.resetAt = now + windowMs;
      return next();
    }
    entry.count++;
    if (entry.count > maxRequests) {
      return res.status(429).json({ error: '请求过于频繁，请稍后再试' });
    }
    next();
  };
}
// 每60秒清理过期条目（unref 确保不会阻止进程退出）
const rateLimitCleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, val] of rateLimitMap) {
    if (now > val.resetAt) rateLimitMap.delete(key);
  }
}, 60000);
if (rateLimitCleanup.unref) rateLimitCleanup.unref();

// ============ 输入净化工具 ============
function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, 5000);
}

function validateLen(str, min, max) {
  if (typeof str !== 'string') return false;
  const len = str.trim().length;
  return len >= min && len <= max;
}

// 允许的排序方式白名单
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

// 可选认证（不强制，但已登录用户可获取更多信息）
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

// ============ 用户 API ============
app.post('/api/auth/register', rateLimit(10, 60000), async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password || username.length < 2 || password.length < 4) {
      return res.status(400).json({ error: '请填写用户名、邮箱和密码（密码至少4位）' });
    }
    if (username.length > 20 || email.length > 100) {
      return res.status(400).json({ error: '用户名最多20字，邮箱最多100字符' });
    }
    if (password.length > 128) {
      return res.status(400).json({ error: '密码最多128位' });
    }
    if (!/^[\w一-鿿]{2,20}$/.test(username)) {
      return res.status(400).json({ error: '用户名只能包含中英文、数字和下划线' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: '请输入有效的邮箱地址' });
    }
    // 检查邮箱唯一性
    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingEmail) {
      return res.status(409).json({ error: '该邮箱已被注册' });
    }
    const existing = stmts.getUserByUsername.get(username, username);
    if (existing) {
      return res.status(409).json({ error: '用户名已被使用' });
    }
    const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const result = stmts.createUser.run(username, email, hash, '');
    const token = jwt.sign({ id: result.lastInsertRowid, username, email }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
    res.json({ token, user: { id: result.lastInsertRowid, username, email } });
  } catch (e) {
    console.error('注册错误:', e.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.post('/api/auth/login', rateLimit(20, 60000), async (req, res) => {
  try {
    const { login, password } = req.body;
    if (!login || !password) {
      return res.status(400).json({ error: '请输入邮箱/用户名和密码' });
    }
    // 支持邮箱或用户名登录
    const user = stmts.getUserByUsername.get(login, login);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: '邮箱/用户名或密码错误' });
    }
    const token = jwt.sign({ id: user.id, username: user.username, email: user.email }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
    res.json({ token, user: { id: user.id, username: user.username, email: user.email, bio: user.bio } });
  } catch (e) {
    console.error('登录错误:', e.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.get('/api/auth/me', authRequired, (req, res) => {
  const user = stmts.getUserById.get(req.user.id);
  res.json(user);
});

// 更新个人简介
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

// 用户统计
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

// 用户公开信息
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
      ORDER BY p.created_at DESC
      LIMIT 50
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

    // 简单估算总数（用于分页信息）
    const total = db.prepare('SELECT COUNT(*) AS count FROM poems').get().count;

    res.json({
      poems,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: offset + limit < total
    });
  } catch (e) {
    console.error('获取诗词列表错误:', e.message);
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
    console.error('获取我的诗词错误:', e.message);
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
    // 获取当前用户的投票（如果已登录）
    let userVote = 0;
    if (req.user) {
      const vote = stmts.getUserVote.get(req.user.id, poem.id);
      if (vote) userVote = vote.value;
    }
    res.json({ poem, comments, userVote });
  } catch (e) {
    console.error('获取诗词详情错误:', e.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.post('/api/poems', authRequired, (req, res) => {
  try {
    const title = sanitize(req.body.title);
    const content = sanitize(req.body.content);
    const style = sanitize(req.body.style) || '其他';
    const emotion = sanitize(req.body.emotion) || '';

    if (!title || !content) {
      return res.status(400).json({ error: '诗题和内容不能为空' });
    }
    if (title.length > 100) return res.status(400).json({ error: '诗题最多100字' });
    if (content.length > 2000) return res.status(400).json({ error: '内容最多2000字' });

    const result = stmts.createPoem.run(req.user.id, title, content, style, emotion);
    res.json({ id: result.lastInsertRowid, message: '发表成功！' });
  } catch (e) {
    console.error('发表诗词错误:', e.message);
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
    console.error('删除诗词错误:', e.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// ============ 投票 API ============
app.post('/api/poems/:id/vote', authRequired, (req, res) => {
  try {
    const poemId = parseInt(req.params.id);
    if (isNaN(poemId)) return res.status(400).json({ error: '无效的诗词ID' });
    const value = parseInt(req.body.value);
    if (value !== 1 && value !== -1) {
      return res.status(400).json({ error: '投票值无效' });
    }
    const poem = stmts.getPoemById.get(poemId);
    if (!poem) return res.status(404).json({ error: '诗词不存在' });
    if (poem.user_id === req.user.id) return res.status(400).json({ error: '不能给自己的作品投票' });
    stmts.upsertVote.run(req.user.id, poem.id, value, value);
    const score = stmts.getVoteScore.get(poem.id);
    res.json({ score: score.score });
  } catch (e) {
    console.error('投票错误:', e.message);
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
    console.error('评论错误:', e.message);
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
    console.error('删除评论错误:', e.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// ============ 视频 API ============

// 视频列表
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
    console.error('获取视频列表错误:', e.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 我的视频
app.get('/api/videos/mine', authRequired, (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 12;
    const offset = (page - 1) * limit;
    const videos = stmts.getUserVideos.all(req.user.id, limit, offset);
    res.json({ videos, page });
  } catch (e) {
    console.error('获取我的视频错误:', e.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 视频详情
app.get('/api/videos/:id', optionalAuth, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: '无效的视频ID' });
    const video = stmts.getVideoById.get(id);
    if (!video) return res.status(404).json({ error: '视频不存在' });
    res.json({ video });
  } catch (e) {
    console.error('获取视频详情错误:', e.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 上传视频
app.post('/api/videos/upload', authRequired, rateLimit(5, 60000), (req, res) => {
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
      res.json({ id: result.lastInsertRowid, filename: req.file.filename, message: '视频上传成功！' });
    } catch (e) {
      console.error('上传视频错误:', e.message);
      // 清理已上传的文件
      if (req.file && req.file.path) {
        try { fs.unlinkSync(req.file.path); } catch (_) {}
      }
      res.status(500).json({ error: '服务器内部错误' });
    }
  });
});

// 删除视频
app.delete('/api/videos/:id', authRequired, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: '无效的视频ID' });
    const video = stmts.getVideoById.get(id);
    if (!video) return res.status(404).json({ error: '视频不存在' });
    if (video.user_id !== req.user.id) return res.status(403).json({ error: '只能删除自己的视频' });
    // 删除文件
    const filepath = path.join(UPLOADS_DIR, video.filename);
    try { fs.unlinkSync(filepath); } catch (_) {}
    stmts.deleteVideo.run(id, req.user.id);
    res.json({ message: '已删除' });
  } catch (e) {
    console.error('删除视频错误:', e.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 点赞视频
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
    console.error('点赞视频错误:', e.message);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// ============ 健康检查 ============
// ============ 订阅 API ============
app.post('/api/subscribe', (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: '请输入有效的邮箱地址' });
    }
    if (email.length > 200) return res.status(400).json({ error: '邮箱地址过长' });
    stmts.subscribe.run(email);
    // 如果之前退订了，重新激活
    db.prepare('UPDATE subscribers SET active = 1 WHERE email = ?').run(email);
    res.json({ ok: true, message: '订阅成功！' });
  } catch (e) {
    console.error('订阅错误:', e.message);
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

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// ============ 404 处理 ============
app.use((req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

// ============ 全局错误处理 ============
app.use((err, req, res, next) => {
  console.error('未捕获错误:', err.message);
  res.status(500).json({ error: '服务器内部错误' });
});

// ============ 启动 ============
app.listen(PORT, () => {
  const usingDefaultSecret = JWT_SECRET === 'gulun_poetry_community_secret_2026';
  console.log('');
  console.log('  🏔️  诂论 Gulun 诗词社区服务器已启动');
  console.log(`  📡  http://localhost:${PORT}`);
  console.log(`  📡  http://localhost:${PORT}/api/poems`);
  console.log(`  🔒  JWT_SECRET: ${usingDefaultSecret ? '⚠️  使用默认值，生产环境请设置环境变量 JWT_SECRET' : '✅ 已自定义'}`);
  if (usingDefaultSecret) {
    console.log('  ⚠️  警告：使用默认 JWT 密钥不安全！请设置环境变量 JWT_SECRET=<随机字符串>');
  }
  console.log('');
});
