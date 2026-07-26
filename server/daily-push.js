/**
 * 诂论 Gulun — 每日诗词推送脚本
 * 用法: node server/daily-push.js
 * 建议 crontab: 0 8 * * * cd /path/to/my-website && node server/daily-push.js
 *
 * 需要配置环境变量:
 *   SMTP_HOST      - SMTP 服务器地址 (如 smtp.163.com)
 *   SMTP_PORT      - SMTP 端口 (如 465)
 *   SMTP_USER      - 发件邮箱
 *   SMTP_PASS      - 邮箱密码/授权码
 *   SMTP_FROM      - 发件人显示名称
 *   GULUN_URL      - 网站地址 (如 https://gulun.cloud)
 */

var fs = require('fs');
var path = require('path');
var https = require('https');
var db = require('./db').db;

// 配置
var SMTP_HOST = process.env.SMTP_HOST || '';
var SMTP_PORT = parseInt(process.env.SMTP_PORT || '465');
var SMTP_USER = process.env.SMTP_USER || '';
var SMTP_PASS = process.env.SMTP_PASS || '';
var SMTP_FROM = process.env.SMTP_FROM || '诂论 Gulun';
var GULUN_URL = process.env.GULUN_URL || 'https://gulun.cloud';

// 当日推荐诗词 ID（可以先写几首经典的备选）
var FEATURED_POEM_IDS = [1, 2, 11, 12, 31, 51, 60, 56, 80, 84, 2010, 2016, 2028, 2036];

// 从本地 JSON 数据中随机选诗
function pickRandomPoem() {
  // 从多个分卷中随机选一首
  var volFiles = ['tang-1.json', 'tang-2.json', 'tang-3.json', 'song.json', 'pre-qin.json'];
  var volFile = volFiles[Math.floor(Math.random() * volFiles.length)];
  var volPath = path.join(__dirname, '..', 'js', 'data', 'dynasties', volFile);

  try {
    var poems = JSON.parse(fs.readFileSync(volPath, 'utf8'));
    var poem = poems[Math.floor(Math.random() * poems.length)];
    return {
      title: poem.title || poem.t || '无题',
      poet: poem.poet || poem.p || '佚名',
      dynasty: poem.dynasty || poem.d || '未知',
      original: (poem.original || '').substring(0, 400),
      id: poem.id || poem.i
    };
  } catch (e) {
    // fallback
    return {
      title: '静夜思',
      poet: '李白',
      dynasty: '唐',
      original: '床前明月光，\n疑是地上霜。\n举头望明月，\n低头思故乡。',
      id: 1
    };
  }
}

// 构建邮件 HTML
function buildEmailHTML(poem) {
  return `<!DOCTYPE html>
<html lang="zh">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#FAF8F5;font-family:Georgia,serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F5;padding:40px 0">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.06)">

  <!-- Header -->
  <tr><td style="background:#2C3E2D;padding:28px 32px;text-align:center">
    <span style="color:#C4A35A;font-size:1.6rem;font-weight:700;letter-spacing:4px">诂论 Gulun</span>
    <p style="color:#e0d5c0;font-size:.85rem;margin:6px 0 0">每日诗词 · 以诗为桥</p>
  </td></tr>

  <!-- Poem -->
  <tr><td style="padding:32px">
    <p style="color:#C4A35A;font-size:.75rem;text-align:center;letter-spacing:3px;margin:0 0 20px">✦ 今日诗词 ✦</p>
    <h2 style="color:#2C3E2D;text-align:center;font-size:1.6rem;margin:0 0 4px">${poem.title}</h2>
    <p style="color:#8B7355;text-align:center;font-size:.85rem;margin:0 0 20px">${poem.dynasty} · ${poem.poet}</p>
    <div style="background:#FAF8F5;border-radius:8px;padding:24px;text-align:center;font-size:1.1rem;line-height:2.4;color:#2C3E2D;white-space:pre-line;border-left:3px solid #C4A35A">${poem.original}</div>
    <div style="text-align:center;margin-top:24px">
      <a href="${GULUN_URL}/#poem/${poem.id}" style="display:inline-block;background:#2C3E2D;color:#fff;text-decoration:none;padding:12px 36px;border-radius:24px;font-size:.9rem">阅读赏析 →</a>
    </div>
  </td></tr>

  <!-- Footer -->
  <tr><td style="background:#FAF8F5;padding:20px 32px;text-align:center">
    <p style="color:#8B7355;font-size:.75rem;margin:0">诂论 Gulun · 中英双语诗词赏析</p>
    <p style="color:#aaa;font-size:.7rem;margin:4px 0 0">
      如不想收到每日推送，请<a href="${GULUN_URL}/#unsubscribe" style="color:#C4A35A">退订</a>
    </p>
  </td></tr>

</table>
</td></tr></table>
</body></html>`;
}

// 发送邮件 (使用 SMTP)
function sendEmail(to, subject, html) {
  return new Promise(function(resolve, reject) {
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
      console.log('[模拟发送] 收件人:', to, '| 主题:', subject);
      console.log('[模拟] 如果没有配置 SMTP 环境变量，请设置:');
      console.log('  SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM');
      return resolve({ simulated: true });
    }

    // 简单的 SMTP 发送——使用 Node.js 内置 net 模块
    // 生产环境建议使用 nodemailer 包
    var net = require('net');
    var tls = require('tls');

    // 生产环境不应跳过 TLS 验证。如遇自签证书问题，请配置正确的 CA 而非禁用验证。
    var rejectUnauth = process.env.NODE_ENV === 'production' ? true : false;
    var socket = tls.connect(SMTP_PORT, SMTP_HOST, { rejectUnauthorized: rejectUnauth }, function() {
      var cmd = function(c, expect) {
        return new Promise(function(ok, fail) {
          socket.write(c + '\r\n');
          var buf = '';
          var onData = function(d) { buf += d.toString(); if (buf.indexOf('\r\n') !== -1) { socket.removeListener('data', onData); ok(buf); } };
          socket.on('data', onData);
          setTimeout(function() { fail(new Error('SMTP timeout for: ' + c)); }, 10000);
        });
      };

      var email = [
        'EHLO gulun.cloud',
        'AUTH LOGIN',
        Buffer.from(SMTP_USER).toString('base64'),
        Buffer.from(SMTP_PASS).toString('base64'),
        'MAIL FROM:<' + SMTP_USER + '>',
        'RCPT TO:<' + to + '>',
        'DATA',
        'From: ' + SMTP_FROM + ' <' + SMTP_USER + '>',
        'To: <' + to + '>',
        'Subject: =?UTF-8?B?' + Buffer.from(subject, 'utf8').toString('base64') + '?=',
        'Content-Type: text/html; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
        '',
        Buffer.from(html, 'utf8').toString('base64'),
        '.',
        'QUIT'
      ].join('\r\n');

      // 简化：直接发送
      socket.write(email + '\r\n', function() {
        setTimeout(function() { socket.end(); resolve({ sent: true }); }, 2000);
      });
    });

    socket.on('error', function(e) { reject(e); });
  });
}

// 主流程
async function main() {
  console.log('[诂论] 每日诗词推送启动...');

  // 获取所有活跃订阅者
  var subscribers = db.prepare('SELECT email FROM subscribers WHERE active = 1').all();
  if (!subscribers.length) {
    console.log('[诂论] 暂无订阅者，跳过推送');
    return;
  }
  console.log('[诂论] 订阅者数量:', subscribers.length);

  // 选取今日诗词
  var poem = pickRandomPoem();
  console.log('[诂论] 今日诗词:', poem.title, '-', poem.poet);

  // 构建邮件
  var html = buildEmailHTML(poem);
  var subject = '📜 ' + poem.title + ' — ' + poem.poet + ' · 诂论每日诗词';

  // 逐封发送
  var success = 0, fail = 0;
  for (var i = 0; i < subscribers.length; i++) {
    try {
      console.log('[诂论] 发送至:', subscribers[i].email);
      await sendEmail(subscribers[i].email, subject, html);
      success++;
    } catch (e) {
      console.error('[诂论] 发送失败:', subscribers[i].email, e.message);
      fail++;
    }
    // 控制频率
    if (i < subscribers.length - 1) await new Promise(function(r) { setTimeout(r, 2000); });
  }

  console.log('[诂论] 推送完成: 成功', success, '失败', fail);
}

main().catch(function(e) { console.error('[诂论] 推送异常:', e); process.exit(1); });
