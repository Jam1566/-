/**
 * 诂论 Gulun — 登录 / 注册页面
 */
(function() {
  'use strict';

  var API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:3000' : '';

  /* ================================================================
     页面渲染
     ================================================================ */
  window.renderLogin = function() {
    // 检查是否已登录
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem('gulun_community_session') || 'null'); } catch(e) {}
    if (saved && saved.token && saved.user) {
      // 已登录 → 显示用户信息
      renderLoggedIn(saved.user);
      return;
    }

    var app = document.getElementById('app');
    app.innerHTML = '';

    app.appendChild(window.Gulun.Nav('login'));
    app.appendChild(createLoginPage());
    app.appendChild(window.Gulun.Footer());
    bindEvents();
  };

  function renderLoggedIn(user) {
    var app = document.getElementById('app');
    app.innerHTML = '';
    app.appendChild(window.Gulun.Nav('login'));

    var section = document.createElement('section');
    section.className = 'login-section';
    section.innerHTML = ''
      + '<div class="login-container">'
      + '  <div class="login-card" style="text-align:center">'
      + '    <div style="font-size:4rem;margin-bottom:16px">👋</div>'
      + '    <h2 style="color:var(--primary);margin-bottom:8px">欢迎回来，' + escH(user.username) + '</h2>'
      + '    <p style="color:var(--text-light);margin-bottom:24px">' + escH(user.email || '') + '</p>'
      + '    <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">'
      + '      <a href="#community" class="btn btn-primary">💬 诗词社区</a>'
      + '      <a href="#profile" class="btn btn-outline">👤 个人空间</a>'
      + '      <button class="btn btn-outline" onclick="window._doLogout()" style="cursor:pointer">🚪 退出登录</button>'
      + '    </div>'
      + '  </div>'
      + '</div>';
    app.appendChild(section);
    app.appendChild(window.Gulun.Footer());
  }

  function createLoginPage() {
    var section = document.createElement('section');
    section.className = 'login-section';
    section.innerHTML = ''
      + '<div class="login-container">'

      // 登录表单
      + '  <div class="login-card" id="login-card">'
      + '    <div class="login-card-header">'
      + '      <h2>🔑 登录</h2>'
      + '      <p>已有账号？输入邮箱和密码登录</p>'
      + '    </div>'
      + '    <div class="login-form">'
      + '      <label class="login-label">邮箱 / 用户名</label>'
      + '      <input type="text" class="login-input" id="login-login" placeholder="输入邮箱或用户名" autocomplete="email">'
      + '      <label class="login-label" style="margin-top:12px">密码</label>'
      + '      <input type="password" class="login-input" id="login-password" placeholder="输入密码" autocomplete="current-password">'
      + '      <button class="login-btn login-btn-primary" id="login-submit-btn">登 录</button>'
      + '      <div class="login-msg" id="login-msg"></div>'
      + '    </div>'
      + '    <div class="login-switch">'
      + '      还没有账号？<a href="javascript:void(0)" id="login-switch-reg">立即注册 →</a>'
      + '    </div>'
      + '  </div>'

      // 注册表单（默认隐藏）
      + '  <div class="login-card" id="reg-card" style="display:none">'
      + '    <div class="login-card-header">'
      + '      <h2>📝 注册</h2>'
      + '      <p>创建账号，加入诗词社区</p>'
      + '    </div>'
      + '    <div class="login-form">'
      + '      <label class="login-label">用户名</label>'
      + '      <input type="text" class="login-input" id="reg-username" placeholder="2-20字，中英文均可" maxlength="20">'
      + '      <label class="login-label" style="margin-top:12px">邮箱</label>'
      + '      <input type="email" class="login-input" id="reg-email" placeholder="用于登录和找回密码" autocomplete="email">'
      + '      <label class="login-label" style="margin-top:12px">密码</label>'
      + '      <input type="password" class="login-input" id="reg-password" placeholder="至少4位" autocomplete="new-password">'
      + '      <button class="login-btn login-btn-primary" id="reg-submit-btn">注 册</button>'
      + '      <div class="login-msg" id="reg-msg"></div>'
      + '    </div>'
      + '    <div class="login-switch">'
      + '      已有账号？<a href="javascript:void(0)" id="login-switch-login">返回登录 →</a>'
      + '    </div>'
      + '  </div>'

      + '</div>';
    return section;
  }

  function escH(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  /* ================================================================
     事件绑定
     ================================================================ */
  function bindEvents() {
    // 切换登录/注册
    var switchReg = document.getElementById('login-switch-reg');
    var switchLogin = document.getElementById('login-switch-login');
    var loginCard = document.getElementById('login-card');
    var regCard = document.getElementById('reg-card');

    if (switchReg) switchReg.addEventListener('click', function(e) {
      e.preventDefault();
      loginCard.style.display = 'none';
      regCard.style.display = 'block';
      clearMsg();
    });
    if (switchLogin) switchLogin.addEventListener('click', function(e) {
      e.preventDefault();
      regCard.style.display = 'none';
      loginCard.style.display = 'block';
      clearMsg();
    });

    // 登录提交
    var loginBtn = document.getElementById('login-submit-btn');
    if (loginBtn) loginBtn.addEventListener('click', doLogin);
    var loginPw = document.getElementById('login-password');
    if (loginPw) loginPw.addEventListener('keydown', function(e) { if (e.key === 'Enter') doLogin(); });

    // 注册提交
    var regBtn = document.getElementById('reg-submit-btn');
    if (regBtn) regBtn.addEventListener('click', doRegister);
    var regPw = document.getElementById('reg-password');
    if (regPw) regPw.addEventListener('keydown', function(e) { if (e.key === 'Enter') doRegister(); });
  }

  function clearMsg() {
    var lm = document.getElementById('login-msg');
    var rm = document.getElementById('reg-msg');
    if (lm) lm.textContent = '';
    if (rm) rm.textContent = '';
  }

  async function doLogin() {
    var loginVal = document.getElementById('login-login').value.trim();
    var password = document.getElementById('login-password').value;
    var msgEl = document.getElementById('login-msg');
    var btn = document.getElementById('login-submit-btn');

    if (!loginVal || password.length < 4) {
      msgEl.textContent = '请输入邮箱/用户名和密码（密码至少4位）';
      return;
    }
    btn.disabled = true; btn.textContent = '登录中…'; msgEl.textContent = '';

    try {
      var res = await fetch(API_BASE + '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: loginVal, password: password })
      });
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || '登录失败');

      saveSession(data.token, data.user);
      showToast('欢迎回来，' + data.user.username + '！');
      setTimeout(function() { window.renderLogin(); }, 500);
    } catch (e) {
      msgEl.textContent = e.message;
    } finally {
      btn.disabled = false; btn.textContent = '登 录';
    }
  }

  async function doRegister() {
    var username = document.getElementById('reg-username').value.trim();
    var email = document.getElementById('reg-email').value.trim();
    var password = document.getElementById('reg-password').value;
    var msgEl = document.getElementById('reg-msg');
    var btn = document.getElementById('reg-submit-btn');

    if (username.length < 2) { msgEl.textContent = '用户名至少2字'; return; }
    if (!email || !email.includes('@')) { msgEl.textContent = '请输入有效的邮箱地址'; return; }
    if (password.length < 4) { msgEl.textContent = '密码至少4位'; return; }

    btn.disabled = true; btn.textContent = '注册中…'; msgEl.textContent = '';

    try {
      var res = await fetch(API_BASE + '/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username, email: email, password: password })
      });
      var data = await res.json();
      if (!res.ok) throw new Error(data.error || '注册失败');

      saveSession(data.token, data.user);
      showToast('注册成功！欢迎，' + data.user.username + '！');
      setTimeout(function() { window.renderLogin(); }, 500);
    } catch (e) {
      msgEl.textContent = e.message;
    } finally {
      btn.disabled = false; btn.textContent = '注 册';
    }
  }

  function saveSession(token, user) {
    try {
      localStorage.setItem('gulun_community_session', JSON.stringify({ token: token, user: user }));
    } catch(e) {}
  }

  function showToast(msg) {
    var toast = document.getElementById('login-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'login-toast';
      toast.style.cssText = 'position:fixed;bottom:32px;left:50%;transform:translateX(-50%);background:var(--text-dark);color:#fff;padding:12px 28px;border-radius:100px;font-size:.88rem;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,.25);transition:all .3s;opacity:0;pointer-events:none';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = '1';
    clearTimeout(toast._t);
    toast._t = setTimeout(function() { toast.style.opacity = '0'; }, 2000);
  }

  // 全局退出
  window._doLogout = function() {
    localStorage.removeItem('gulun_community_session');
    window.renderLogin();
  };

})();
