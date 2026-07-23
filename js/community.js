/**
 * 诂论 Gulun — 诗词社区
 * 登录注册 · 发表诗词 · 投票 · 评论
 */
(function() {
  'use strict';

  const API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:3000' : '';

  // ========== 状态 ==========
  let currentUser = null;
  let currentToken = null;
  let currentSort = 'newest';
  let currentPage = 1;
  let loginCallback = null;  // 登录后回调

  // 从 localStorage 恢复登录态
  function restoreSession() {
    try {
      const saved = localStorage.getItem('gulun_community_session');
      if (saved) {
        const session = JSON.parse(saved);
        currentToken = session.token;
        currentUser = session.user;
        return true;
      }
    } catch (e) { /* ignore */ }
    return false;
  }

  function saveSession() {
    try {
      localStorage.setItem('gulun_community_session', JSON.stringify({
        token: currentToken,
        user: currentUser
      }));
    } catch (e) { /* ignore */ }
  }

  function clearSession() {
    currentToken = null;
    currentUser = null;
    try { localStorage.removeItem('gulun_community_session'); } catch (e) { /* ignore */ }
  }

  // ========== API 辅助 ==========
  async function api(path, options) {
    options = options || {};
    const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    if (currentToken) {
      headers['Authorization'] = 'Bearer ' + currentToken;
    }
    const res = await fetch(API_BASE + path, {
      method: options.method || 'GET',
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || '请求失败');
    }
    return data;
  }

  // ========== 页面渲染 ==========
  window.renderCommunity = function() {
    restoreSession();
    currentSort = 'newest';
    currentPage = 1;

    const app = document.getElementById('app');
    app.innerHTML = '';

    // 复用 app.js 中的共享导航和页脚组件
    app.appendChild(window.Gulun.Nav('community'));
    app.appendChild(createCommPage());
    app.appendChild(window.Gulun.Footer());

    // 加载诗词列表
    loadPoems();

    // 绑定事件
    bindCommEvents();
  };

  function createCommPage() {
    const section = document.createElement('section');
    section.className = 'comm-section';

    const userBarHtml = currentUser
      ? '<div class="comm-user-bar">'
        + '  <span class="comm-user-info">👤 ' + escHtml(currentUser.username) + '</span>'
        + '  <button class="comm-btn comm-btn-sm" id="comm-logout-btn">退出登录</button>'
        + '</div>'
      : '<div class="comm-user-bar">'
        + '  <span class="comm-user-hint">📝 登录后可以发表诗词、投票和评论</span>'
        + '  <button class="comm-btn comm-btn-primary comm-btn-sm" id="comm-login-btn">登录 / 注册</button>'
        + '</div>';

    section.innerHTML = ''
      + '<div class="comm-container">'
      + '  <div class="comm-header">'
      + '    <h1 class="comm-title">诗词社区</h1>'
      + '    <p class="comm-subtitle">Poetry Community · 以诗会友</p>'
      + '  </div>'

      // 用户状态栏
      + '  <div id="comm-user-bar-wrap">' + userBarHtml + '</div>'

      // 发表诗词（仅登录后显示）
      + (currentUser ? ''
        + '<div class="comm-post-card" id="comm-post-card">'
        + '  <div class="comm-post-title">📝 发表新作</div>'
        + '  <input type="text" class="comm-input" id="comm-post-title" placeholder="诗题…" maxlength="100">'
        + '  <textarea class="comm-textarea" id="comm-post-content" placeholder="诗词内容…" maxlength="2000"></textarea>'
        + '  <div class="comm-post-row">'
        + '    <select class="comm-select" id="comm-post-style">'
        + '      <option value="其他">诗体：不限</option>'
        + '      <option value="五言绝句">五言绝句</option>'
        + '      <option value="七言绝句">七言绝句</option>'
        + '      <option value="五言律诗">五言律诗</option>'
        + '      <option value="七言律诗">七言律诗</option>'
        + '      <option value="词">词</option>'
        + '      <option value="古体">古体</option>'
        + '      <option value="其他">其他</option>'
        + '    </select>'
        + '    <button class="comm-btn comm-btn-primary" id="comm-submit-btn">发表</button>'
        + '  </div>'
        + '  <div class="comm-post-msg" id="comm-post-msg"></div>'
        + '</div>'
        : '')

      // 排序栏
      + '  <div class="comm-sort-bar">'
      + '    <button class="comm-sort-btn active" data-sort="newest">🕐 最新</button>'
      + '    <button class="comm-sort-btn" data-sort="popular">🔥 热门</button>'
      + '    <button class="comm-sort-btn" data-sort="oldest">📜 最早</button>'
      + (currentUser ? '<button class="comm-sort-btn" data-sort="mine">📂 我的作品</button>' : '')
      + '  </div>'

      // 诗词列表
      + '  <div class="comm-poem-list" id="comm-poem-list">'
      + '    <div class="comm-loading">加载中…</div>'
      + '  </div>'

      + '</div>'; // comm-container

    return section;
  }

  // ========== 加载诗词列表 ==========
  async function loadPoems() {
    const listEl = document.getElementById('comm-poem-list');
    if (!listEl) return;

    listEl.innerHTML = '<div class="comm-loading">加载中…</div>';

    try {
      let poems;
      if (currentSort === 'mine' && currentUser) {
        const data = await api('/api/poems/mine?page=' + currentPage);
        poems = data.poems;
      } else {
        const data = await api('/api/poems?sort=' + currentSort + '&page=' + currentPage);
        poems = data.poems;
      }

      if (!poems || poems.length === 0) {
        listEl.innerHTML = '<div class="comm-empty">📭 还没有诗词作品<br><span style="font-size:.8rem">成为第一个发表的人吧！</span></div>';
        return;
      }

      listEl.innerHTML = poems.map(function(p) { return renderPoemCard(p); }).join('');
    } catch (e) {
      listEl.innerHTML = '<div class="comm-empty">⚠️ 加载失败，请确认后端服务已启动<br><span style="font-size:.8rem">' + escHtml(e.message) + '</span></div>';
    }
  }

  function renderPoemCard(poem) {
    const score = poem.score || 0;
    return ''
      + '<div class="comm-poem-card" data-id="' + poem.id + '">'
      + '  <div class="comm-poem-votes">'
      + '    <button class="comm-vote-btn comm-vote-up" data-id="' + poem.id + '" data-value="1" title="点赞">▲</button>'
      + '    <span class="comm-vote-score comm-vote-score-lg">' + score + '</span>'
      + '    <button class="comm-vote-btn comm-vote-down" data-id="' + poem.id + '" data-value="-1" title="踩">▼</button>'
      + '  </div>'
      + '  <div class="comm-poem-body">'
      + '    <div class="comm-poem-title-sm" data-id="' + poem.id + '">' + escHtml(poem.title) + '</div>'
      + '    <div class="comm-poem-content-sm">' + escHtml(poem.content) + '</div>'
      + '    <div class="comm-poem-meta">'
      + '      <span>' + escHtml(poem.author_name || '佚名') + '</span>'
      + '      <span>' + escHtml(poem.style || '其他') + '</span>'
      + '      <span class="comm-poem-time">' + formatTime(poem.created_at) + '</span>'
      + '      <button class="comm-detail-btn" data-id="' + poem.id + '">查看详情 →</button>'
      + '    </div>'
      + '  </div>'
      + '</div>';
  }

  // ========== 事件绑定 ==========
  function bindCommEvents() {
    // 暗色模式切换（复用 app.js 共享逻辑）
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', window.Gulun.toggleTheme);
      // 初始化图标（Nav 组件中已通过 setTimeout 设置了图标，这里做兜底）
      const isDark = window.Gulun.isDarkMode();
      themeToggle.textContent = isDark ? '☀️' : '🌙';
    }

    // 登录按钮
    const loginBtn = document.getElementById('comm-login-btn');
    if (loginBtn) {
      loginBtn.addEventListener('click', showLoginModal);
    }

    // 退出按钮
    const logoutBtn = document.getElementById('comm-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function() {
        clearSession();
        window.renderCommunity();
      });
    }

    // 排序按钮
    document.querySelectorAll('.comm-sort-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        document.querySelectorAll('.comm-sort-btn').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        currentSort = btn.dataset.sort;
        currentPage = 1;
        loadPoems();
      });
    });

    // 发表按钮
    const submitBtn = document.getElementById('comm-submit-btn');
    if (submitBtn) {
      submitBtn.addEventListener('click', handleSubmit);
    }

    // 投票按钮（委托）
    document.getElementById('comm-poem-list').addEventListener('click', function(e) {
      const voteBtn = e.target.closest('.comm-vote-btn');
      if (voteBtn) {
        handleVote(voteBtn.dataset.id, parseInt(voteBtn.dataset.value));
        return;
      }

      const detailBtn = e.target.closest('.comm-detail-btn');
      if (detailBtn) {
        showPoemDetail(detailBtn.dataset.id);
        return;
      }

      const titleEl = e.target.closest('.comm-poem-title-sm');
      if (titleEl) {
        showPoemDetail(titleEl.dataset.id);
        return;
      }
    });

    // 键盘关闭模态框
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        closeCommDetail();
        closeLoginModal();
      }
    });
  }

  // ========== 发表诗词 ==========
  async function handleSubmit() {
    if (!currentUser) {
      showToast('请先登录');
      return;
    }

    const titleEl = document.getElementById('comm-post-title');
    const contentEl = document.getElementById('comm-post-content');
    const styleEl = document.getElementById('comm-post-style');
    const msgEl = document.getElementById('comm-post-msg');
    const btn = document.getElementById('comm-submit-btn');

    const title = titleEl.value.trim();
    const content = contentEl.value.trim();
    if (!title || !content) {
      msgEl.textContent = '请填写诗题和内容';
      return;
    }

    btn.disabled = true;
    btn.textContent = '发表中…';
    msgEl.textContent = '';

    try {
      await api('/api/poems', {
        method: 'POST',
        body: {
          title: title,
          content: content,
          style: styleEl.value,
          emotion: ''
        }
      });
      titleEl.value = '';
      contentEl.value = '';
      msgEl.textContent = '发表成功！';
      showToast('发表成功！');
      loadPoems();
    } catch (e) {
      msgEl.textContent = '发表失败：' + e.message;
    } finally {
      btn.disabled = false;
      btn.textContent = '发表';
    }
  }

  // ========== 投票 ==========
  async function handleVote(poemId, value) {
    if (!currentUser) {
      showToast('请先登录再投票');
      return;
    }

    try {
      const data = await api('/api/poems/' + poemId + '/vote', {
        method: 'POST',
        body: { value: value }
      });
      // 更新分数显示
      const card = document.querySelector('.comm-poem-card[data-id="' + poemId + '"]');
      if (card) {
        const scoreEl = card.querySelector('.comm-vote-score');
        if (scoreEl) scoreEl.textContent = data.score;
      }
      showToast(value === 1 ? '已点赞 👍' : '已踩 👎');
    } catch (e) {
      showToast(e.message);
    }
  }

  // ========== 诗词详情 ==========
  async function showPoemDetail(poemId) {
    // 创建模态框
    let overlay = document.getElementById('comm-detail-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'comm-detail-overlay';
      overlay.className = 'comm-detail-overlay';
      overlay.addEventListener('click', function(e) {
        if (e.target === overlay) closeCommDetail();
      });
      document.body.appendChild(overlay);
    }

    overlay.innerHTML = '<div class="comm-detail-loading">加载中…</div>';
    overlay.style.display = 'flex';

    try {
      const data = await api('/api/poems/' + poemId);
      overlay.innerHTML = ''
        + '<button class="comm-detail-close" onclick="window._closeCommDetail()">×</button>'
        + '<div class="comm-detail-modal">'
        + '  <div class="comm-detail-header">'
        + '    <h2 class="comm-detail-title">' + escHtml(data.poem.title) + '</h2>'
        + '    <p class="comm-detail-author">' + escHtml(data.poem.author_name || '佚名') + ' · ' + escHtml(data.poem.style || '') + ' · ' + formatTime(data.poem.created_at) + '</p>'
        + '  </div>'
        + '  <div class="comm-detail-body">'
        + '    <div class="comm-detail-poem">' + escHtml(data.poem.content) + '</div>'

        // 投票区
        + '    <div class="comm-detail-actions">'
        + '      <button class="comm-btn comm-btn-sm" onclick="window._commVoteDetail(' + poemId + ',1)">👍 赞</button>'
        + '      <span class="comm-vote-score">' + (data.poem.score || 0) + '</span>'
        + '      <button class="comm-btn comm-btn-sm" onclick="window._commVoteDetail(' + poemId + ',-1)">👎 踩</button>'
        + '    </div>'

        // 评论区
        + '    <div class="comm-comments-section">'
        + '      <h4>💬 评论 (' + (data.comments ? data.comments.length : 0) + ')</h4>'
        + '      <div class="comm-comments-list">'
        +        (data.comments && data.comments.length > 0
          ? data.comments.map(function(c) {
              return '<div class="comm-comment">'
                + '<span class="comm-comment-user">' + escHtml(c.author_name) + '</span>'
                + '<span class="comm-comment-time">' + formatTime(c.created_at) + '</span>'
                + '<div class="comm-comment-text">' + escHtml(c.content) + '</div>'
                + '</div>';
            }).join('')
          : '<div class="comm-no-comments">暂无评论，来写第一条吧</div>')
        + '      </div>'
        + (currentUser
          ? '<div class="comm-comment-form">'
            + '<input type="text" class="comm-input" id="comm-comment-input" placeholder="写下你的评论…" maxlength="500">'
            + '<button class="comm-btn comm-btn-primary comm-btn-sm" onclick="window._commAddComment(' + poemId + ')">发送</button>'
            + '</div>'
          : '<p class="comm-login-to-comment"><a href="javascript:void(0)" onclick="window._commShowLogin()">登录</a>后可以发表评论</p>')
        + '    </div>'
        + '  </div>'
        + '</div>';
    } catch (e) {
      overlay.innerHTML = '<div class="comm-detail-loading">加载失败：' + escHtml(e.message) + '<br><button class="comm-btn comm-btn-sm" onclick="window._closeCommDetail()">关闭</button></div>';
    }
  }

  // 暴露到全局
  window._closeCommDetail = function() {
    const overlay = document.getElementById('comm-detail-overlay');
    if (overlay) overlay.style.display = 'none';
  };

  window._commVoteDetail = async function(poemId, value) {
    if (!currentUser) { showToast('请先登录'); return; }
    try {
      const data = await api('/api/poems/' + poemId + '/vote', { method: 'POST', body: { value: value } });
      showPoemDetail(poemId);  // 刷新
      showToast(value === 1 ? '已点赞 👍' : '已踩 👎');
    } catch (e) { showToast(e.message); }
  };

  window._commAddComment = async function(poemId) {
    const input = document.getElementById('comm-comment-input');
    if (!input) return;
    const content = input.value.trim();
    if (!content) { showToast('请输入评论内容'); return; }
    try {
      await api('/api/poems/' + poemId + '/comments', { method: 'POST', body: { content: content } });
      input.value = '';
      showPoemDetail(poemId);  // 刷新
      showToast('评论成功！');
    } catch (e) { showToast(e.message); }
  };

  window._commShowLogin = function() {
    closeCommDetail();
    showLoginModal();
  };

  // ========== 登录模态框 ==========
  function showLoginModal() {
    let overlay = document.getElementById('comm-login-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'comm-login-overlay';
      overlay.className = 'comm-login-overlay';
      overlay.addEventListener('click', function(e) {
        if (e.target === overlay) closeLoginModal();
      });
      document.body.appendChild(overlay);
    }

    overlay.innerHTML = ''
      + '<div class="comm-login-modal">'
      + '  <div class="comm-login-title">登录 / 注册</div>'
      + '  <p class="comm-login-sub">首次使用将自动注册新账号</p>'
      + '  <input type="text" class="comm-input" id="comm-login-username" placeholder="用户名（2-20字）" maxlength="20">'
      + '  <input type="email" class="comm-input" id="comm-login-email" placeholder="邮箱（用于注册和登录）" style="margin-top:8px">'
      + '  <input type="password" class="comm-input" id="comm-login-password" placeholder="密码（至少4位）" style="margin-top:8px">'
      + '  <p class="comm-login-hint" style="font-size:.75rem;color:var(--text-light);margin-top:4px">已有账号可只填邮箱+密码登录</p>'
      + '  <div class="comm-login-btns">'
      + '    <button class="comm-btn" onclick="window._closeLoginModal()">取消</button>'
      + '    <button class="comm-btn comm-btn-primary" id="comm-login-submit">登录 / 注册</button>'
      + '  </div>'
      + '  <div class="comm-login-msg" id="comm-login-msg"></div>'
      + '</div>';
    overlay.style.display = 'flex';

    document.getElementById('comm-login-submit').addEventListener('click', handleLogin);
    document.getElementById('comm-login-password').addEventListener('keydown', function(e) {
      if (e.key === 'Enter') handleLogin();
    });
  }

  window._closeLoginModal = closeLoginModal;
  function closeLoginModal() {
    const overlay = document.getElementById('comm-login-overlay');
    if (overlay) overlay.style.display = 'none';
  }

  async function handleLogin() {
    var loginEl = document.getElementById('comm-login-username');
    var emailEl = document.getElementById('comm-login-email');
    var passwordEl = document.getElementById('comm-login-password');
    var msgEl = document.getElementById('comm-login-msg');
    var btn = document.getElementById('comm-login-submit');

    var loginVal = loginEl.value.trim();
    var emailVal = emailEl.value.trim();
    var password = passwordEl.value;
    var username = loginVal; // 用户名 = 输入的用户名

    if (password.length < 4) {
      msgEl.textContent = '密码至少4位';
      return;
    }

    btn.disabled = true;
    btn.textContent = '处理中…';
    msgEl.textContent = '';

    try {
      var data;
      // 先尝试登录（支持邮箱或用户名）
      try {
        var loginId = emailVal || loginVal; // 优先用邮箱登录
        if (!loginId) { msgEl.textContent = '请输入邮箱或用户名'; btn.disabled = false; btn.textContent = '登录 / 注册'; return; }
        data = await fetch(API_BASE + '/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ login: loginId, password: password })
        }).then(function(r) { return r.json(); });
        if (!data.token) throw new Error(data.error || '登录失败');
      } catch (e) {
        // 登录失败，尝试注册（需要邮箱+用户名）
        if (!emailVal || !loginVal) {
          msgEl.textContent = '新用户注册需要填写用户名和邮箱';
          btn.disabled = false;
          btn.textContent = '登录 / 注册';
          return;
        }
        data = await fetch(API_BASE + '/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: loginVal, email: emailVal, password: password })
        }).then(function(r) { return r.json(); });
        if (!data.token) throw new Error(data.error || '注册失败');
      }

      if (data.token) {
        currentToken = data.token;
        currentUser = data.user;
        // 确保 email 保存在 user 中
        if (!currentUser.email && data.user.email) currentUser.email = data.user.email;
        saveSession();
        closeLoginModal();
        showToast('欢迎回来，' + currentUser.username + '！');
        window.renderCommunity();  // 刷新页面
      }
    } catch (e) {
      msgEl.textContent = e.message;
    } finally {
      btn.disabled = false;
      btn.textContent = '登录 / 注册';
    }
  }

  // ========== 工具函数 ==========
  function showToast(msg) {
    let toast = document.getElementById('comm-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'comm-toast';
      toast.className = 'comm-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function() {
      toast.classList.remove('show');
    }, 2500);
  }

  // escHtml 统一使用 window.Gulun.escHtml（DOM-based，更完整）
  function escHtml(str) {
    return window.Gulun.escHtml(str);
  }

  function formatTime(dateStr) {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr + (dateStr.endsWith('Z') ? '' : 'Z'));
      if (isNaN(d.getTime())) return dateStr;
      const now = new Date();
      const diff = now - d;
      if (diff < 60000) return '刚刚';
      if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
      if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
      if (diff < 604800000) return Math.floor(diff / 86400000) + '天前';
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    } catch (e) {
      return dateStr;
    }
  }

})();
