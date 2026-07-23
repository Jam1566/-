/**
 * 诂论 Gulun — 个人空间
 * 用户主页 · 作品展示 · 编辑资料
 */
(function() {
  'use strict';

  var API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:3000' : '';

  var currentUser = null;
  var currentToken = null;

  function restoreSession() {
    try {
      var saved = localStorage.getItem('gulun_community_session');
      if (saved) {
        var session = JSON.parse(saved);
        currentToken = session.token;
        currentUser = session.user;
        return true;
      }
    } catch (e) {}
    return false;
  }

  function escHtml(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  async function api(path, options) {
    options = options || {};
    var headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    if (currentToken) headers['Authorization'] = 'Bearer ' + currentToken;
    var res = await fetch(API_BASE + path, {
      method: options.method || 'GET',
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    var data = await res.json();
    if (!res.ok) throw new Error(data.error || '请求失败');
    return data;
  }

  /* ================================================================
     页面渲染
     ================================================================ */
  window.renderProfile = function() {
    restoreSession();
    var app = document.getElementById('app');
    app.innerHTML = '';

    app.appendChild(window.Gulun.Nav('profile'));
    app.appendChild(createProfilePage());
    app.appendChild(window.Gulun.Footer());

    loadProfileData();
  };

  function createProfilePage() {
    var section = document.createElement('section');
    section.className = 'profile-section';

    if (!currentUser) {
      section.innerHTML = ''
        + '<div class="profile-container">'
        + '  <div class="profile-login-prompt">'
        + '    <div style="font-size:4rem;margin-bottom:16px">🔒</div>'
        + '    <h2>请先登录</h2>'
        + '    <p>登录后可以查看和管理你的个人空间</p>'
        + '    <a href="#community" class="btn btn-primary" style="margin-top:20px">前往社区登录</a>'
        + '  </div>'
        + '</div>';
      return section;
    }

    section.innerHTML = ''
      + '<div class="profile-container">'
      // 用户信息头部
      + '  <div class="profile-header" id="profile-header">'
      + '    <div class="profile-avatar">' + (currentUser.username || '?').charAt(0).toUpperCase() + '</div>'
      + '    <div class="profile-info">'
      + '      <h2 class="profile-username">' + escHtml(currentUser.username) + '</h2>'
      + '      <p class="profile-email" style="font-size:.85rem;color:var(--text-light);margin-bottom:8px">' + escHtml(currentUser.email || '') + '</p>'
      + '      <p class="profile-bio" id="profile-bio-text">加载中...</p>'
      + '      <div class="profile-stats" id="profile-stats">'
      + '        <div class="profile-stat"><span class="profile-stat-num">-</span> 作品</div>'
      + '        <div class="profile-stat"><span class="profile-stat-num">-</span> 获赞</div>'
      + '        <div class="profile-stat"><span class="profile-stat-num">-</span> 评论</div>'
      + '      </div>'
      + '      <button class="profile-edit-btn" id="profile-edit-btn">✏️ 编辑简介</button>'
      + '    </div>'
      + '  </div>'
      // 编辑简介（默认隐藏）
      + '  <div class="profile-edit-panel" id="profile-edit-panel" style="display:none">'
      + '    <textarea class="profile-edit-textarea" id="profile-edit-bio" placeholder="写一段简介..." maxlength="500"></textarea>'
      + '    <div style="display:flex;gap:8px;margin-top:8px">'
      + '      <button class="comm-btn comm-btn-primary comm-btn-sm" id="profile-save-btn">保存</button>'
      + '      <button class="comm-btn comm-btn-sm" id="profile-cancel-btn">取消</button>'
      + '    </div>'
      + '  </div>'
      // 作品列表
      + '  <div class="profile-works-section">'
      + '    <h3 class="profile-works-title">📜 我的作品</h3>'
      + '    <div class="profile-works-list" id="profile-works-list">'
      + '      <div class="comm-loading">加载中...</div>'
      + '    </div>'
      + '  </div>'
      + '</div>';

    return section;
  }

  /* ================================================================
     加载数据
     ================================================================ */
  async function loadProfileData() {
    if (!currentUser) return;

    try {
      // 并行加载用户信息、统计和作品
      var results = await Promise.allSettled([
        api('/api/auth/me'),
        api('/api/auth/stats'),
        api('/api/poems/mine?page=1&limit=50')
      ]);

      // 用户详情
      if (results[0].status === 'fulfilled') {
        var user = results[0].value;
        var bioEl = document.getElementById('profile-bio-text');
        if (bioEl) bioEl.textContent = user.bio || '这个人很懒，还没写简介...';
        // 填充编辑框
        var editBio = document.getElementById('profile-edit-bio');
        if (editBio) editBio.value = user.bio || '';
      }

      // 统计数据
      if (results[1].status === 'fulfilled') {
        var stats = results[1].value;
        var nums = document.querySelectorAll('.profile-stat-num');
        if (nums[0]) nums[0].textContent = stats.poemCount || 0;
        if (nums[1]) nums[1].textContent = stats.totalVotes || 0;
        if (nums[2]) nums[2].textContent = stats.commentCount || 0;
      }

      // 作品列表
      if (results[2].status === 'fulfilled') {
        renderWorks(results[2].value.poems || []);
      }
    } catch (e) {
      var listEl = document.getElementById('profile-works-list');
      if (listEl) listEl.innerHTML = '<div class="comm-empty">加载失败：' + escHtml(e.message) + '</div>';
    }
  }

  function renderWorks(poems) {
    var listEl = document.getElementById('profile-works-list');
    if (!listEl) return;

    if (!poems.length) {
      listEl.innerHTML = '<div class="comm-empty">📭 还没有作品<br><a href="#community" style="color:var(--accent)">去社区发表第一首诗 →</a></div>';
      return;
    }

    listEl.innerHTML = poems.map(function(p) {
      var date = p.created_at ? new Date(p.created_at).toLocaleDateString('zh-CN') : '';
      return ''
        + '<div class="profile-work-card">'
        + '  <div class="profile-work-header">'
        + '    <span class="profile-work-title">' + escHtml(p.title) + '</span>'
        + '    <span class="profile-work-style">' + escHtml(p.style || '') + '</span>'
        + '  </div>'
        + '  <div class="profile-work-content">' + escHtml((p.content || '').substring(0, 200)) + (p.content && p.content.length > 200 ? '...' : '') + '</div>'
        + '  <div class="profile-work-meta">'
        + '    <span>📅 ' + date + '</span>'
        + '    <span>👍 ' + (p.score || 0) + '</span>'
        + '    <span>💬 ' + (p.comment_count || 0) + '</span>'
        + '  </div>'
        + '</div>';
    }).join('');
  }

  /* ================================================================
     事件绑定
     ================================================================ */
  function bindProfileEvents() {
    var editBtn = document.getElementById('profile-edit-btn');
    var editPanel = document.getElementById('profile-edit-panel');
    var saveBtn = document.getElementById('profile-save-btn');
    var cancelBtn = document.getElementById('profile-cancel-btn');

    if (editBtn && editPanel) {
      editBtn.addEventListener('click', function() {
        editPanel.style.display = 'block';
        editBtn.style.display = 'none';
      });
    }

    if (cancelBtn && editPanel && editBtn) {
      cancelBtn.addEventListener('click', function() {
        editPanel.style.display = 'none';
        editBtn.style.display = 'inline-block';
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', async function() {
        var bio = document.getElementById('profile-edit-bio').value.trim();
        try {
          await api('/api/auth/profile', { method: 'PUT', body: { bio: bio } });
          var bioEl = document.getElementById('profile-bio-text');
          if (bioEl) bioEl.textContent = bio || '这个人很懒，还没写简介...';
          editPanel.style.display = 'none';
          editBtn.style.display = 'inline-block';
        } catch (e) {
          alert('保存失败：' + e.message);
        }
      });
    }
  }

  // 延迟绑定事件（等DOM渲染完成）
  var _initTimer = null;
  function initEvents() {
    clearTimeout(_initTimer);
    _initTimer = setTimeout(bindProfileEvents, 200);
  }

  // 在loadProfileData完成后调用
  var origLoad = loadProfileData;
  loadProfileData = function() {
    var result = origLoad();
    initEvents();
    return result;
  };

})();
