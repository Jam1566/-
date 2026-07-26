/**
 * 诂论 Gulun — SPA 应用逻辑
 */
(function(){
'use strict';

/* ========== Global State ========== */
/* ========== Dark Mode ========== */
function initDarkMode() {
  const saved = localStorage.getItem('gulun_dark_mode');
  if (saved === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
  }
  updateThemeIcon();
}

function toggleDarkMode() {
  if (document.body.getAttribute('data-theme') === 'dark') {
    document.body.removeAttribute('data-theme');
    localStorage.setItem('gulun_dark_mode', 'light');
  } else {
    document.body.setAttribute('data-theme', 'dark');
    localStorage.setItem('gulun_dark_mode', 'dark');
  }
  updateThemeIcon();
}

function updateThemeIcon() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const isDark = document.body.getAttribute('data-theme') === 'dark';
  btn.textContent = isDark ? '☀️' : '🌙';
  btn.title = isDark ? '切换亮色模式' : '切换暗色模式';
}

/* ========== Back to Top ========== */
function initBackToTop() {
  const btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.innerHTML = '↑';
  btn.title = '返回顶部';
  btn.setAttribute('aria-label', '返回顶部');
  btn.addEventListener('click', function() {
    if (window.__lenis) {
      window.__lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  document.body.appendChild(btn);

  let ticking = false;
  window.addEventListener('scroll', function() {
    if (!ticking) {
      requestAnimationFrame(function() {
        if (window.scrollY > 400) {
          btn.classList.add('visible');
        } else {
          btn.classList.remove('visible');
        }
        ticking = false;
      });
      ticking = true;
    }
  });
}

/* ========== Reading Progress Bar ========== */
function initReadingProgress() {
  var bar = document.createElement('div');
  bar.className = 'reading-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  var ticking = false;
  window.addEventListener('scroll', function() {
    if (!ticking) {
      requestAnimationFrame(function() {
        var scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        var scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        var progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
        bar.style.width = progress + '%';
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ========== Route ========== */
/* 懒加载映射：hash → [renderFn, scriptFile] */
const LAZY_ROUTES = {
  'ai-generator':     ['renderAIGenerator',     'js/ai-poem.js'],
  'poetry-history':   ['renderPoetryHistory',   'js/poetry-history.js'],
  'shijing':          ['renderShijing',         'js/shijing.js'],
  'modern-poetry':    ['renderModernPoetry',    'js/modern-poetry.js'],
  'community':        ['renderCommunity',       'js/community.js'],
  'couplet':          ['renderCouplet',         'js/couplet.js'],

  'immersion':        ['renderImmersion',       'js/immersion.js'],
  'solar-terms':      ['renderSolarTerms',      'js/solar-terms.js'],
  'myth-poetry':      ['renderMythPoetry',      'js/myth-poetry.js'],
  'patriot-poetry':   ['renderPatriotPoetry',   'js/patriot-poetry.js'],
  'art-poetry':       ['renderArtPoetry',       'js/art-poetry.js'],
  'artifact-poetry':  ['renderArtifactPoetry',  'js/artifact-poetry.js'],
  'privacy':          ['renderPrivacy',         'js/legal.js'],
  'terms':            ['renderTerms',           'js/legal.js'],
  'login':            ['renderLogin',           'js/login.js'],
  'profile':          ['renderProfile',         'js/profile.js'],
  'video-share':      ['renderVideoShare',      'js/video-share.js'],
};

const loadedScripts = {};
function loadScript(src) {
  if (loadedScripts[src]) return loadedScripts[src];
  loadedScripts[src] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Failed to load '+src));
    document.head.appendChild(s);
  });
  return loadedScripts[src];
}

const Router = {
  init() {
    window.addEventListener('hashchange', () => this.route());
    if (!location.hash) location.hash = '#home';
    this.route();
  },
  async route() {
    const h = location.hash.replace('#', '');
    if (h === 'home' || h === 'explore') await renderHome();
    else if (h === 'about') renderAbout();
    else if (LAZY_ROUTES[h]) {
      // 懒加载：首次访问时动态加载JS，后续访问直接从缓存执行
      const [fnName, script] = LAZY_ROUTES[h];
      try {
        if (!window[fnName]) await loadScript(script);
        window[fnName]();
      } catch(e) {
        console.error('Failed to load module:', h, e);
        document.getElementById('app').innerHTML = '<div style="text-align:center;padding:80px 20px"><p>⚠️ 页面加载失败</p><p style="font-size:.8rem;color:var(--text-light)">请检查网络连接后刷新重试</p></div>';
      }
    }
    else if (h.startsWith('poem/')) {
      const id = parseInt(h.split('/')[1]);
      var p = await getPoemById(id);
      // Fallback: try DataLoader
      if (!p && window.DataLoader && window.DataLoader.getPoemById) {
        try { p = await window.DataLoader.getPoemById(id); } catch(e) {}
      }
      if (p) openModal(p);
      else render404();
    }
    else render404();
  }
};

/* ========== 404 页面 ========== */
function render404() {
  var app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(Nav(''));

  var section = document.createElement('section');
  section.className = 'error-section';
  section.innerHTML = ''
    + '<div class="error-container">'
    + '<div class="error-code">404</div>'
    + '<h2 class="error-title">此诗已佚</h2>'
    + '<p class="error-desc">如同太多散落于历史长河的篇章，<br>这一页也未能留存至今。<br>或许你可以回到首页，继续探寻那些传世之作。</p>'
    + '<a href="#home" class="btn btn-primary">← 返回首页</a>'
    + '</div>';

  app.appendChild(section);
  app.appendChild(Footer());
}

/* ========== Render Home ========== */
async function renderHome() {
  const app = document.getElementById('app');
  const groups = getPoetGroups();

  app.innerHTML = '';
  app.appendChild(Nav('home'));

  // Hero
  const hero = ce('section', 'hero');
  hero.innerHTML = `
    <div class="hero-content">
      <span class="hero-badge" data-parallax-speed="0.3">中英双语 · 中国古典诗词</span>
      <h1 class="hero-title" data-parallax-speed="0.6">以诗为桥<br>连接古今，<em>跨越语言</em></h1>
      <p class="hero-subtitle" data-parallax-speed="0.4">Poetry as a bridge — connecting past and present, crossing languages</p>
      <p class="hero-desc" data-parallax-speed="0.25">多位诗人 · 105首名作 · 权威英译 · 深度评析<br>精选李白、杜甫、白居易、寒山、李清照及更多诗人代表作</p>
      <div class="hero-buttons" data-parallax-speed="0.2">
        <a href="#home" class="btn btn-primary">开始探索</a>
        <a href="#about" class="btn btn-outline">关于诂论</a>
      </div>
    </div>`;
  app.appendChild(hero);

  // Featured section
  const feat = ce('section', 'featured-section');
  feat.innerHTML = `
    <div class="container">
      <div class="section-header fishtail">
        <h2 class="section-title">精选诗词</h2>
        <p class="section-subtitle">Featured Poems · Classical Masterpieces</p>
      </div>`;

  // Dynasty filters
  var currentDynasty = null;
  const dynastyFilters = ce('div', 'dynasty-filters');

  // 从旧数据获取朝代计数
  var dynasties = (typeof getDynasties === 'function') ? getDynasties() : {};
  // 从DataLoader索引补充计数
  if (window.DataLoader && window.DataLoader.getIndex && window.DataLoader.getIndex()) {
    var idx = window.DataLoader.getIndex();
    idx.forEach(function(p) {
      var d = p.d;
      if (d) dynasties[d] = (dynasties[d] || 0) + 1;
    });
  }
  var allDynastyCount = (typeof getAllPoems === 'function') ? getAllPoems().length : 105;
  if (window.DataLoader && window.DataLoader.getIndex) {
    var idxAll = window.DataLoader.getIndex();
    if (idxAll) allDynastyCount = Math.max(allDynastyCount, idxAll.length);
  }

  var allDynBtn = ce('button', 'dynasty-filter active');
  allDynBtn.textContent = '全部 (' + allDynastyCount + ')';
  allDynBtn.onclick = async function() {
    currentDynasty = null;
    document.querySelectorAll('.dynasty-filter').forEach(function(b) { b.classList.remove('active'); });
    allDynBtn.classList.add('active');
    document.querySelectorAll('.poet-filter').forEach(function(b) { b.classList.remove('active'); });
    var firstPf = document.querySelector('.poet-filter');
    if (firstPf) firstPf.classList.add('active');
    await renderPoetCards(document.getElementById('poet-cards'), null);
    refreshReveal();
  };
  dynastyFilters.appendChild(allDynBtn);

  var dynastyOrder = ['先秦','汉','三国·魏','东晋','北朝','唐','宋','元','明','清'];
  dynastyOrder.forEach(function(dyn) {
    if (dynasties[dyn]) {
      var btn = ce('button', 'dynasty-filter');
      btn.textContent = dyn + ' (' + dynasties[dyn] + ')';
      btn.onclick = async function() {
        currentDynasty = dyn;
        document.querySelectorAll('.dynasty-filter').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        document.querySelectorAll('.poet-filter').forEach(function(b) { b.classList.remove('active'); });
        await renderPoetCardsByDynasty(document.getElementById('poet-cards'), dyn);
        refreshReveal();
      };
      dynastyFilters.appendChild(btn);
    }
  });
  feat.appendChild(dynastyFilters);

  // Poet filters
  const filters = ce('div', 'poet-filters');
  const btnAll = ce('button', 'poet-filter active');
  btnAll.textContent = '全部诗人 (' + (typeof getAllPoems === 'function' ? getAllPoems().length : '105') + ')';
  btnAll.onclick = () => filterPoet(null, btnAll);
  filters.appendChild(btnAll);

  groups.forEach(g => {
    const count = getPoemsByPoet(g.poet).length;
    const btn = ce('button', 'poet-filter');
    btn.textContent = g.poet + ' (' + count + ')';
    btn.onclick = () => filterPoet(g.poet, btn);
    filters.appendChild(btn);
  });
  feat.appendChild(filters);

  // Poet cards
  const poetCards = ce('div');
  poetCards.id = 'poet-cards';
  await renderPoetCards(poetCards, null);
  feat.appendChild(poetCards);

  const cont2 = ce('div', 'container');
  cont2.appendChild(feat);
  app.appendChild(cont2);

  // Features
  const features = ce('section', 'features-section');
  features.innerHTML = `
    <div class="container">
      <div class="section-header">
        <h2 class="section-title">为何选择诂论</h2>
        <p class="section-subtitle">Why Gulun</p>
      </div>
      <div class="features-grid">
        <div class="feature-card reveal reveal-up" data-magnetic="3">
          <div class="feature-icon" data-float="0.6" data-float-phase="0">📖</div>
          <h4 class="feature-title">原典鉴赏</h4>
          <p class="feature-desc">呈现每首诗词原文，保留古典韵律之美</p>
        </div>
        <div class="feature-card reveal reveal-up" data-magnetic="3">
          <div class="feature-icon" data-float="0.6" data-float-phase="1.5">🌐</div>
          <h4 class="feature-title">权威英译</h4>
          <p class="feature-desc">许渊冲、Arthur Waley、Gary Snyder 等大师译作</p>
        </div>
        <div class="feature-card reveal reveal-up" data-magnetic="3">
          <div class="feature-icon" data-float="0.6" data-float-phase="3">🔍</div>
          <h4 class="feature-title">学术评析</h4>
          <p class="feature-desc">参考历代诗话，从意象、典故、历史多维度深度解读</p>
        </div>
      </div>
    </div>`;
  app.appendChild(features);

  // Subscribe — 每日诗词推送
  const subscribeSection = ce('section', 'subscribe-section');
  subscribeSection.innerHTML = `
    <div class="container" style="max-width:600px">
      <div class="subscribe-card">
        <div class="subscribe-icon">📬</div>
        <h3 class="subscribe-title">每日诗词推送</h3>
        <p class="subscribe-desc">每天早上8点，一首精选诗词送抵你的邮箱。<br>开启有诗相伴的每一天。</p>
        <div class="subscribe-form">
          <input type="email" class="subscribe-input" id="subscribe-email" placeholder="输入你的邮箱地址" autocomplete="email">
          <button class="subscribe-btn" id="subscribe-btn">免费订阅</button>
        </div>
        <p class="subscribe-msg" id="subscribe-msg"></p>
        <p class="subscribe-count" id="subscribe-count" style="font-size:.75rem;color:var(--text-light);margin-top:8px"></p>
      </div>
    </div>`;
  app.appendChild(subscribeSection);

  // Community Teaser — 投票诗词讨论
  const commTeaser = ce('section', 'comm-teaser-section');
  commTeaser.innerHTML = `
    <div class="container">
      <div class="section-header">
        <h2 class="section-title">🗳️ 诗词讨论</h2>
        <p class="section-subtitle">Poetry Community · 以诗会友</p>
      </div>
      <div class="comm-teaser-grid">
        <div class="comm-teaser-card reveal reveal-up">
          <div class="comm-teaser-icon">📝</div>
          <h4>发表诗作</h4>
          <p>展示你的原创诗词，让诗友们品评交流</p>
        </div>
        <div class="comm-teaser-card reveal reveal-up">
          <div class="comm-teaser-icon">👍</div>
          <h4>投票支持</h4>
          <p>为你喜欢的诗词投上一票，让好诗被更多人看见</p>
        </div>
        <div class="comm-teaser-card reveal reveal-up">
          <div class="comm-teaser-icon">💬</div>
          <h4>评论互动</h4>
          <p>与诗友深度讨论，分享你的见解与感悟</p>
        </div>
      </div>
      <div style="text-align:center;margin-top:32px">
        <a href="#community" class="btn btn-primary" style="font-size:1rem;padding:16px 48px">进入诗词社区 →</a>
      </div>
    </div>`;
  app.appendChild(commTeaser);

  // Videos
  app.appendChild(renderVideos());

  app.appendChild(Footer());
  refreshReveal();
}

async function renderPoetCards(container, filterPoetName) {
  container.innerHTML = '';

  // 获取所有诗词并按搜索关键词过滤
  const allPoems = await getAllPoems();
  let filteredPoems = allPoems;

  // 如果再按诗人过滤
  if (filterPoetName) {
    filteredPoems = filteredPoems.filter(p => p.poet === filterPoetName);
  }

  // 按诗人分组
  const poetMap = new Map();
  filteredPoems.forEach(p => {
    if (!poetMap.has(p.poet)) {
      poetMap.set(p.poet, []);
    }
    poetMap.get(p.poet).push(p);
  });

  // 按诗人顺序排序
  const groups = getPoetGroups().filter(g => poetMap.has(g.poet));

  if (groups.length === 0) {
    container.innerHTML = '<div style="text-align:center;padding:60px 20px;color:var(--text-light)"><div style="font-size:4rem;margin-bottom:16px">📭</div><p>未找到匹配的诗词</p><p style="font-size:.85rem;margin-top:8px">尝试其他关键词</p></div>';
    return;
  }

  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    const card = ce('div', 'poet-card reveal reveal-up');
    const poems = poetMap.get(g.poet);
    const poetData = poems[0];

    // 构建时间线数据
    const yearsStr = poetData.poetYears || '';
    const yearsMatch = yearsStr.match(/(\d+)\D+(\d+)/);
    let timelineHtml = '';
    if (yearsMatch) {
      const born = yearsMatch[1];
      const died = yearsMatch[2];
      const midYear = Math.floor((parseInt(born) + parseInt(died)) / 2);
      timelineHtml = `
        <div class="poet-timeline">
          <div class="poet-timeline-item">
            <span class="poet-timeline-label">生</span>${born}年 · ${poetData.dynasty}
          </div>
          <div class="poet-timeline-item">
            <span class="poet-timeline-label">盛年</span>约${midYear}年 · 创作高峰
          </div>
          <div class="poet-timeline-item">
            <span class="poet-timeline-label">卒</span>${died}年 · ${poetData.poetTitle}
          </div>
        </div>`;
    }

    card.innerHTML = `
      <div class="poet-info-sticky" data-reveal="left">
        <div class="poet-number">${String(i + 1).padStart(2, '0')}</div>
        <h3 class="poet-name">${g.poet}<br><span style="font-size:1rem;font-weight:400;color:var(--secondary)">${g.poetEn}</span></h3>
        <p class="poet-meta">${poetData.poetYears} · ${poetData.poetTitle} · ${poetData.dynasty}</p>
        <p class="poet-desc">${poetData.poetStyle}</p>
        ${timelineHtml}
      </div>
      <div class="poems-grid reveal">
        ${poems.map((p, pi) => `
          <div class="poem-mini" data-seal="${p.poet.charAt(0)}" data-magnetic="4" data-reveal="up" data-reveal-delay="${pi * 60}" onclick="location.hash='poem/${p.id}'">
            <div class="poem-mini-title">${p.title}</div>
            <div class="poem-mini-title-en">${p.titleEn}</div>
            <div class="poem-mini-line">${p.original.split('\n')[0]}</div>
            <div class="poem-mini-view">阅读赏析 →</div>
          </div>
        `).join('')}
      </div>`;
    container.appendChild(card);
  }
}



async function filterPoet(poet, btn) {
  document.querySelectorAll('.poet-filter').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else document.querySelector('.poet-filter').classList.add('active');
  await renderPoetCards(document.getElementById('poet-cards'), poet);
  refreshReveal();
}

async function renderPoetCardsByDynasty(container, dynasty) {
  container.innerHTML = '<div style="text-align:center;padding:80px 20px"><div class="app-loader-spinner" style="margin:0 auto 16px"></div><p style="color:var(--text-light)">加载中...</p></div>';

  var poems = [];

  // 先尝试旧数据
  if (typeof getPoemsByDynasty === 'function') {
    var oldData = getPoemsByDynasty(dynasty);
    if (oldData && oldData.length) {
      poems = oldData;
    }
  }

  // 从DataLoader异步加载更多
  if (window.DataLoader && window.DataLoader.loadDynastyVolume) {
    try {
      var loadedPoems = await window.DataLoader.loadDynastyVolume(dynasty);
      if (loadedPoems && loadedPoems.length) {
        // 合并新旧数据（去重）
        var seenIds = {};
        poems.forEach(function(p, pi) {
      var pid = p.id || p.i;
      var title = p.title || p.t || '';
      var firstLine = (p.original || '').split('\n')[0] || '';
      if (firstLine.length > 30) firstLine = firstLine.substring(0, 30) + '...'; seenIds[p.id] = true; });
        loadedPoems.forEach(function(p) {
          if (!seenIds[p.id]) { poems.push(p); seenIds[p.id] = true; }
        });
      }
    } catch(e) {
      console.warn('DataLoader fallback for dynasty:', dynasty, e);
    }
  }

  container.innerHTML = '';

  if (!poems.length) {
    container.innerHTML = '<div style="text-align:center;padding:60px 20px;color:var(--text-light)"><p>暂无该朝代诗词</p></div>';
    return;
  }

  // 按诗人分组，限制显示前50个诗人
  var poetMap = new Map();
  poems.forEach(function(p) {
    if (!poetMap.has(p.poet)) poetMap.set(p.poet, []);
    poetMap.get(p.poet).push(p);
  });

  // 排序：按诗词数量降序
  var poetNames = Array.from(poetMap.keys());
  poetNames.sort(function(a, b) { return poetMap.get(b).length - poetMap.get(a).length; });
  // 最多显示前60位诗人
  if (poetNames.length > 60) poetNames = poetNames.slice(0, 60);

  // 显示计数
  var countEl = document.createElement('div');
  countEl.style.cssText = 'text-align:center;padding:8px 0 24px;font-size:.85rem;color:var(--accent);letter-spacing:1px';
  countEl.textContent = dynasty + ' · ' + poems.length + ' 首诗 · ' + poetMap.size + ' 位诗人';
  container.parentNode.insertBefore(countEl, container);

  poetNames.forEach(function(poet, i) {
    var poetPoems = poetMap.get(poet);
    var card = document.createElement('div');
    card.className = 'poet-card';

    var infoHTML = ''
      + '<div class="poet-info-sticky" data-reveal="left">'
      + '<div class="poet-number">' + String(i + 1).padStart(2, '0') + '</div>'
      + '<div class="poet-name">' + poet + '</div>';
    if (poetPoems[0].dynasty || poetPoems[0].d) {
      var dyn = poetPoems[0].dynasty || poetPoems[0].d;
      infoHTML += '<div class="poet-meta">' + dyn + ' · ' + (poetPoems[0].poetTitle || poetPoems[0].poetYears || '') + '</div>';
    }
    infoHTML += '<div class="poet-desc">共 ' + poetPoems.length + ' 首</div>';
    infoHTML += '</div>';
    card.innerHTML = infoHTML;

    var grid = document.createElement('div');
    grid.className = 'poems-grid';
    // 每位诗人最多显示50首 — 先用字符串累积再一次性设置 innerHTML
    var displayPoems = poetPoems.slice(0, 50);
    var gridHTML = '';
    for (var pi = 0; pi < displayPoems.length; pi++) {
      var p = displayPoems[pi];
      var firstLine = (p.original || '').split('\n')[0];
      if (firstLine.length > 30) firstLine = firstLine.substring(0, 30) + '...';
      gridHTML += ''
        + '<div class="poem-mini" data-seal="' + (p.poet || '诗').charAt(0) + '" data-magnetic="4" data-reveal="up" data-reveal-delay="' + (pi * 30) + '" onclick="location.hash=\'#poem/' + (p.id || p.i) + '\'">'
        + '<div class="poem-mini-title">' + (p.title || p.t || '') + '</div>'
        + '<div class="poem-mini-title-en">' + (p.titleEn || '') + '</div>'
        + '<div class="poem-mini-line">' + firstLine + '</div>'
        + '<div class="poem-mini-view">阅读赏析 →</div>'
        + '</div>';
    }
    if (poetPoems.length > 50) {
      gridHTML += '<div class="poem-mini" style="display:flex;align-items:center;justify-content:center;color:var(--text-light);font-size:.85rem">... 还有 ' + (poetPoems.length - 50) + ' 首</div>';
    }
    grid.innerHTML = gridHTML;
    card.appendChild(grid);
    container.appendChild(card);
  });

  refreshReveal();
  initMagneticAndReveal();
}

function initMagneticAndReveal() {
  // 重新初始化磁力悬浮和滚动揭示
  if (window.LenisScroll && window.LenisScroll.refresh) {
    setTimeout(function() { window.LenisScroll.refresh(); }, 200);
  }
}

/* ========== Video Showcase ========== */
function renderVideos() {
  // 视频数据：{ title, desc, url, posterGradient }
  var videos = [
    {
      title: '🎬 杜甫：中国最伟大的诗人',
      desc: 'BBC × CCTV 联合制作 · 伊恩·麦克莱恩爵士（甘道夫）英文朗诵 · 重走诗圣漂泊之路',
      url: 'https://www.bilibili.com/video/BV1aD4y1Q76v/',
      gradient: 'linear-gradient(135deg, #2C3E2D 0%, #4A5D4A 40%, #8B7355 100%)',
      icon: '🎬'
    },
    {
      title: '🎨 中国唱诗班 · 相思',
      desc: '王维《相思》· 国风手绘动画 · B站9.9分 · 红豆生南国，春来发几枝 · 全网播放破亿',
      url: 'https://www.bilibili.com/video/av303501615',
      gradient: 'linear-gradient(135deg, #8B2500 0%, #CD5C5C 50%, #DEB887 100%)',
      icon: '🎨'
    },
    {
      title: '🎨 中国唱诗班 · 全集',
      desc: '元日 · 相思 · 游子吟 · 饮湖上初晴后雨 · 夜思 · 咏梅，国画演绎古典诗词之美',
      url: 'https://www.bilibili.com/video/BV1Ww411g7xq/',
      gradient: 'linear-gradient(135deg, #1a3a5c 0%, #4a7c9e 50%, #c4a35a 100%)',
      icon: '📜'
    },
    {
      title: '📖 如何阅读中国诗歌（双语）',
      desc: '岭南大学蔡宗齐教授 · 中英双语讲解唐诗意境与音韵 · 全球播放超250万次',
      url: 'https://search.bilibili.com/all?keyword=如何阅读中国诗歌 唐诗 双语 蔡宗齐',
      gradient: 'linear-gradient(135deg, #4a1a2e 0%, #6b3a5b 50%, #c4a35a 100%)',
      icon: '📖'
    }
  ];

  var cardsHtml = videos.map(function(v) {
    return ''
      + '<a href="' + v.url + '" target="_blank" rel="noopener" class="video-card">'
      + '  <div class="video-thumb" style="background:' + v.gradient + '">'
      + '    <div class="video-thumb-icon">' + v.icon + '</div>'
      + '    <div class="video-play-overlay">'
      + '      <span class="video-play-btn">▶</span>'
      + '      <span class="video-play-text">点击观看</span>'
      + '    </div>'
      + '  </div>'
      + '  <div class="video-info">'
      + '    <h4 class="video-title">' + v.title + '</h4>'
      + '    <p class="video-desc">' + v.desc + '</p>'
      + '  </div>'
      + '</a>';
  }).join('');

  var section = ce('section', 'videos-section');
  section.innerHTML = ''
    + '<div class="container">'
    + '  <div class="section-header">'
    + '    <h2 class="section-title">诗词映像</h2>'
    + '    <p class="section-subtitle">Poetry in Motion · 点击卡片观看精彩视频</p>'
    + '  </div>'
    + '  <div class="videos-grid">'
    +     cardsHtml
    + '  </div>'
    + '</div>';
  return section;
}

/* ========== TTS Reading (播音腔) ========== */
let ttsSpeaking = false;

// 播音腔优选语音列表（按优先级排列）
// 标准普通话 + 庄重/清晰音色，适合古典诗词朗读
const BROADCAST_VOICE_PATTERNS = [
  // Chrome/Edge (Windows): 专业播音风格
  'Microsoft Yunyang',   // 云扬 — 新闻播音男声
  'Microsoft Xiaoxiao',  // 晓晓 — 清晰女声
  'Microsoft Yunxi',     // 云希 — 男声
  'Microsoft Xiaohan',   // 晓涵 — 温柔女声
  'Microsoft Yunjian',   // 云健 — 运动风格男声
  // macOS/iOS: 优质中文女声
  'Tingting',            // 婷婷 — 标准普通话，接近播音腔 ⭐
  'Sin-ji',              // 粤语转普通话
  // 通用回退
  'zh-CN',
  'zh',
];

function pickBestVoice() {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  // 1. 精确匹配优选语音
  for (var i = 0; i < BROADCAST_VOICE_PATTERNS.length; i++) {
    var pattern = BROADCAST_VOICE_PATTERNS[i];
    var match = voices.find(function(v) {
      return v.name.indexOf(pattern) !== -1 && v.lang.startsWith('zh-CN');
    });
    if (match) return match;
  }

  // 2. 次选：任何 zh-CN 语音（优先女声）
  var zhCNVoices = voices.filter(function(v) { return v.lang.startsWith('zh-CN'); });
  if (zhCNVoices.length) {
    var female = zhCNVoices.find(function(v) {
      return v.name.indexOf('女') !== -1 || v.name.indexOf('Female') !== -1
        || v.name.indexOf('Xiao') !== -1 || v.name.indexOf('Ting') !== -1
        || v.name.indexOf('Hui') !== -1 || v.name.indexOf('Yao') !== -1;
    });
    return female || zhCNVoices[0];
  }

  // 3. 再次：任何中文语音
  var anyZh = voices.find(function(v) { return v.lang.startsWith('zh'); });
  return anyZh || null;
}

function handleTTS(text, btn) {
  if (!('speechSynthesis' in window)) return;

  if (ttsSpeaking) {
    window.speechSynthesis.cancel();
    ttsSpeaking = false;
    btn.textContent = '🔊 朗读';
    btn.classList.remove('speaking');
    return;
  }

  window.speechSynthesis.cancel(); // 取消任何现有朗读
  var utterance = new SpeechSynthesisUtterance(text);

  // 选择最佳播音腔语音
  var bestVoice = pickBestVoice();
  if (bestVoice) utterance.voice = bestVoice;
  utterance.lang = 'zh-CN';
  // 播音腔参数：稍慢、字正腔圆、略低音更庄重
  utterance.rate = 0.72;    // 古典诗词匀速朗读，字字清晰
  utterance.pitch = 0.92;   // 略低于自然音高，更沉稳庄重
  utterance.volume = 1;

  utterance.onstart = function() {
    ttsSpeaking = true;
    btn.textContent = '⏸️ 暂停';
    btn.classList.add('speaking');
  };

  utterance.onend = utterance.onerror = function() {
    ttsSpeaking = false;
    btn.textContent = '🔊 朗读';
    btn.classList.remove('speaking');
  };

  window.speechSynthesis.speak(utterance);
}

// 预加载语音列表（需在用户首次交互后）
if ('speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = function() {
    window.speechSynthesis.getVoices();
  };
}

/* ========== Share ========== */
function copyShareLink(poemId, btn) {
  const url = location.origin + location.pathname + '#poem/' + poemId;
  navigator.clipboard.writeText(url).then(function() {
    const original = btn.textContent;
    btn.textContent = '✓ 已复制！';
    btn.style.color = 'var(--primary)';
    setTimeout(function() {
      btn.textContent = original;
      btn.style.color = '';
    }, 2000);
  }).catch(function() {
    // fallback
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    btn.textContent = '✓ 已复制！';
    setTimeout(function() { btn.textContent = '📋 复制链接'; }, 2000);
  });
}

function copySharePoem(poem, btn) {
  const text = '【' + poem.title + '】\n' + poem.poet + ' · ' + poem.dynasty + '\n\n' + poem.original;
  navigator.clipboard.writeText(text).then(function() {
    const original = btn.textContent;
    btn.textContent = '✓ 已复制！';
    btn.style.color = 'var(--primary)';
    setTimeout(function() {
      btn.textContent = original;
      btn.style.color = '';
    }, 2000);
  }).catch(function() {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    btn.textContent = '✓ 已复制！';
    setTimeout(function() { btn.textContent = '📋 复制诗词'; }, 2000);
  });
}

/* ========== Modal ========== */
function openModal(poem) {
  const overlay = document.getElementById('modal-overlay');
  const hasTTS = 'speechSynthesis' in window;
  var id = poem.id || poem.i;

  var hasTranslation = poem.translation || poem.translation === '' ? !!poem.translation : false;
  var hasAnalysis = poem.analysis || poem.analysis === '' ? !!poem.analysis : false;

  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">${poem.title || poem.t || ''}</h2>
        <p class="modal-title-en">${poem.titleEn || ''}</p>
        <p class="modal-meta">${poem.dynasty || poem.d || ''} · ${poem.poet || poem.p || ''} ${poem.poetEn ? '(' + poem.poetEn + ')' : ''} · ${poem.poetYears || ''} · ${poem.poetTitle || ''}</p>
        ${poem.poetStyle ? '<p style="font-size:.8rem;color:var(--accent);margin-top:4px">' + poem.poetStyle + '</p>' : ''}
        <div class="share-btns">
          <button class="share-btn" onclick="window._copyShareLink(${id}, this)">📋 复制链接</button>
          <button class="share-btn" onclick="window._copySharePoem(${id}, this)">📜 复制诗词</button>
        </div>
      </div>
      <div class="modal-body">
        <div class="original-block">
          <div class="original-label">
            ✦ 原典 Original ✦
            ${hasTTS ? '<button class="tts-btn" id="tts-btn">🔊 朗读</button>' : ''}
            <button class="tts-btn vertical-toggle-btn" id="vertical-toggle" title="切换竖排/横排">📜 竖排</button>
          </div>
          <div class="original-text" id="original-text">${poem.original || ''}</div>
        </div>

        ${hasTranslation ? `
        <div class="modal-tabs">
          <button class="modal-tab active" onclick="switchModalTab('translation',this)">🌐 雅致英译</button>
          <button class="modal-tab" onclick="switchModalTab('analysis',this)">🔍 情感评析</button>
        </div>

        <div class="tab-panel active" id="tab-translation">
          <div class="translation-text">${poem.translation}</div>
          ${poem.translator ? '<p class="translator">译者：' + poem.translator + '</p>' : ''}
        </div>

        <div class="tab-panel" id="tab-analysis">
          <div class="analysis-text">${poem.analysis || ''}</div>
        </div>
        ` : `
        <div style="text-align:center;padding:40px 20px;color:var(--text-light);font-family:var(--font-ui)">
          <div style="font-size:3rem;margin-bottom:12px">📜</div>
          <p style="font-size:1rem;color:var(--primary);margin-bottom:8px">翻译和评析正在准备中</p>
          <p style="font-size:.85rem">我们正在为这首诗准备英文翻译和深度评析。<br>敬请期待！</p>
        </div>
        `}
      </div>
    </div>`;
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  if (window.__lenis) window.__lenis.lock();

  // 绑定TTS事件
  if (hasTTS) {
    const ttsBtn = document.getElementById('tts-btn');
    const originalText = document.getElementById('original-text');
    if (ttsBtn && originalText) {
      ttsBtn.addEventListener('click', function() {
        handleTTS(originalText.textContent, ttsBtn);
      });
    }
  }
  // 竖排/横排切换
  var vtBtn = document.getElementById('vertical-toggle');
  var origText = document.getElementById('original-text');
  if (vtBtn && origText) {
    vtBtn.addEventListener('click', function() {
      var isVert = origText.classList.toggle('vertical');
      vtBtn.textContent = isVert ? '📖 横排' : '📜 竖排';
    });
  }
}

// 全局分享函数
window._copyShareLink = copyShareLink;
window._copySharePoem = async function(id, btn) {
  var poem = await getPoemById(id);
  if (!poem && window.DataLoader && window.DataLoader.getPoemById) {
    try { poem = await window.DataLoader.getPoemById(id); } catch(e) {}
  }
  if (poem) copySharePoem(poem, btn);
};

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  document.body.style.overflow = '';
  if (window.__lenis) window.__lenis.unlock();
  // 停止朗读
  if (ttsSpeaking) {
    window.speechSynthesis.cancel();
    ttsSpeaking = false;
  }
  history.replaceState(null, '', '#home');
}

window.switchModalTab = function(name, btn) {
  document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
};

/* ========== About ========== */
function renderAbout() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(Nav('about'));

  const about = ce('section', 'about-section');
  about.innerHTML = `
    <div class="about-content">
      <h2>关于诂论</h2>

      <h3>🎋 初心的萌芽</h3>
      <p>诂论的诞生，并非一时兴起，而是源于生命中几段深刻的记忆。</p>
      <p>小时候，父亲闲暇时总爱哼几句自己编的诗句。虽然受限于文化水平，他的诗往往平仄不通，甚至带着几分滑稽，但他念诗时眉飞色舞、陶醉其中的神情，却是我童年最温暖的画面。那时我便想：如果父亲能掌握更多的词汇，如果他的灵感能被修饰得更完美，该有多好。这份小小的遗憾，在我心中埋下了一颗关于诗词的种子。</p>

      <h3>📖 种子的发芽</h3>
      <p>这颗种子在学生时代悄然发芽。语文课上，那些流传千年的古诗词深深震撼了我。读到"大漠孤烟直，长河落日圆"，仿佛真的看见了边疆的壮阔；读到"慈母手中线，游子身上衣"，又忍不住红了眼眶。我第一次真切地感受到，文字竟有如此巨大的力量，能跨越时空，让今人与古人产生强烈的情感共鸣。从那时起，我便渴望能有一个平台，让更多人体会到这种灵魂共振的快乐。</p>

      <h3>🚀 时代的召唤</h3>
      <p>如今，站在人工智能飞速发展的时代路口，我看见了未来的无限可能。在AI提效的时代，人们将从繁琐的劳动中解放出来，拥有更多时间去思考价值与美。我坚信，中国诗词必将迎来属于它的全民热潮——不仅国人会重新拾起这份雅趣，那些优美的韵律与意境，也必将吸引外国友人的目光。中国古典诗词是人类文学史上最灿烂的遗产之一，从李白的豪放到杜甫的沉郁，从王维的禅意到李清照的婉约——每一首诗都是一个完整的世界。而语言的障碍让这些瑰宝难以被世界看到。诂论的使命，就是用最好的翻译和最深入的赏析，让中国诗歌真正走向世界。</p>

      <h3>📜 「诂论」二字</h3>
      <p>「诂」，是用通俗的语言解释古代的文字——用今语解古语；「论」，是探讨、分析与传播。诂论 Gulun ——不只是翻译，而是「解诂」，让千年前的诗句在今天依然鲜活。我希望"诂论"不仅能弥补父亲当年的遗憾，让普通人也能轻松领略诗词之美；更能成为一座桥梁，将中国古代诗词的魅力翻译成世界通用的语言，传递给每一个热爱美的人。这就是我的初心——简单，却坚定。</p>

      <h3>🌍 翻译来源</h3>
      <p>本网站收录的英文翻译主要出自：许渊冲（Xu Yuanchong）、Arthur Waley（亚瑟·韦利）、Burton Watson（伯顿·华兹生）、Gary Snyder（加里·斯奈德）、Red Pine（赤松/比尔·波特）、Stephen Owen（宇文所安）等权威译者。</p>

      <h3>🔍 评析依据</h3>
      <p>情感评析参考了严羽《沧浪诗话》、胡应麟《诗薮》、沈德潜《唐诗别裁》、王国维《人间词话》、陈廷焯《白雨斋词话》、仇兆鳌《杜诗详注》等历代诗评著作。</p>

      <h3>🤝 诂论公益招募</h3>
      <p style="background:var(--warm-cream);border-radius:var(--radius);padding:24px;line-height:2;border-left:4px solid var(--primary)">
        <strong>一起做件有意义的小事。</strong><br><br>
        我想把诂论建成一个<strong>完全免费</strong>的双语诗词网站。<br><br>
        在AI提效的未来，诗词将是人类珍贵的精神角落。<br><br>
        现在，我诚邀技术、翻译、设计领域的志愿者伙伴加入。<br>
        没有工资，没有KPI，只有一群热爱诗词的人，用业余时间，为文化传承做点实事。<br><br>
        期待同频的你。<br>
        📮 邮箱：<a href="mailto:gulunzx@163.com" style="color:var(--accent);font-weight:600">gulunzx@163.com</a>
      </p>
    </div>`;
  app.appendChild(about);
  app.appendChild(Footer());
}

/* ========== Shared Components ========== */
/* ========== Mobile Nav Toggle ========== */
function initMobileNav() {
  const hamburger = document.querySelector('.nav-hamburger');
  const navLinks = document.querySelector('.nav-links');
  const overlay = document.querySelector('.nav-mobile-overlay');
  if (!hamburger || !navLinks) return;

  function openNav() {
    hamburger.classList.add('active');
    navLinks.classList.add('active');
    if (overlay) overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (window.__lenis) window.__lenis.lock();
  }

  function closeNav() {
    hamburger.classList.remove('active');
    navLinks.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
    if (window.__lenis) window.__lenis.unlock();
  }

  hamburger.addEventListener('click', function(e) {
    e.stopPropagation();
    if (navLinks.classList.contains('active')) {
      closeNav();
    } else {
      openNav();
    }
  });

  if (overlay) {
    overlay.addEventListener('click', closeNav);
  }

  // Close on link click
  navLinks.querySelectorAll('a').forEach(function(link) {
    link.addEventListener('click', function() {
      // Small delay to let hash change happen first
      setTimeout(closeNav, 150);
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && navLinks.classList.contains('active')) {
      closeNav();
    }
  });
}

function Nav(active) {
  const nav = ce('nav', 'nav');
  nav.innerHTML = `
    <div class="nav-inner">
      <a href="#home" class="nav-brand">诂论<sup>Gulun</sup></a>
      <a href="#immersion" class="nav-immersion-link" title="沉浸式诗词体验">✨ 诗境</a>
      <ul class="nav-links">
        <li><a href="#home" class="${active==='home'?'active':''}">诗海寻珍</a></li>
                <li><a href="#shijing" class="${active==='shijing'?'active':''}">📜 诗经</a></li>
        <li><a href="#solar-terms" class="${active==='solar-terms'?'active':''}">🌾 节气诗词</a></li>
        <li><a href="#myth-poetry" class="${active==='myth-poetry'?'active':''}">🏛️ 神话与诗</a></li>
        <li><a href="#patriot-poetry" class="${active==='patriot-poetry'?'active':''}">🏔️ 家国情怀</a></li>
        <li><a href="#art-poetry" class="${active==='art-poetry'?'active':''}">🎨 书画诗词</a></li>
        <li><a href="#artifact-poetry" class="${active==='artifact-poetry'?'active':''}">🏺 器物诗词</a></li>
        <li><a href="#ai-generator" class="${active==='ai-generator'?'active':''}">🤖 AI赋诗</a></li>
        <li><a href="#couplet" class="${active==='couplet'?'active':''}">🏮 楹联</a></li>
        <li><a href="#poetry-history" class="${active==='poetry-history'?'active':''}">📚 诗词源流</a></li>
        <li><a href="#modern-poetry" class="${active==='modern-poetry'?'active':''}">🎵 诗律新声</a></li>
        <li><a href="#community" class="${active==='community'?'active':''}">💬 诗词社区</a></li>
        <li><a href="#video-share" class="${active==='video-share'?'active':''}">🎬 视频分享</a></li>
        <li><a href="#login" class="${active==='login'?'active':''}">🔑 登录</a></li>
        <li><a href="#profile" class="${active==='profile'?'active':''}" id="nav-profile-link" style="color:var(--accent);font-weight:600">👤 个人空间</a></li>
        <li><a href="#about" class="${active==='about'?'active':''}">📖 关于诂论</a></li>
      </ul>
      <div class="nav-actions">
        <div class="nav-search">
          <input type="text" class="nav-search-input" id="nav-search-input" placeholder="搜索诗词或诗人…" autocomplete="off">
          <button class="nav-search-clear" id="nav-search-clear" aria-label="清除搜索">✕</button>
          <span class="nav-search-icon">🔍</span>
        </div>
        <button class="theme-toggle-btn" id="theme-toggle" title="切换暗色模式" aria-label="切换暗色模式">🌙</button>
        <!-- 汉堡菜单（仅移动端显示） -->
        <button class="nav-hamburger" id="nav-hamburger" aria-label="菜单" title="菜单">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
    <!-- 移动端菜单遮罩层 -->
    <div class="nav-mobile-overlay"></div>`;

  // Delay to allow DOM to attach
  setTimeout(function() {
    var btn = document.getElementById('theme-toggle');
    if (btn && !btn._bound) {
      btn._bound = true;
      btn.addEventListener('click', toggleDarkMode);
      updateThemeIcon();
    }
    initMobileNav();
    initNavSearch();
  }, 0);

  return nav;
}

/* ========== Nav Search ========== */
var _searchController = null; // AbortController for cancelling in-flight searches

function initNavSearch() {
  var input = document.getElementById('nav-search-input');
  var clearBtn = document.getElementById('nav-search-clear');
  if (!input) return;

  var debounceTimer;
  input.addEventListener('input', function() {
    clearTimeout(debounceTimer);
    // 取消上一次未完成的搜索
    if (_searchController) { _searchController.abort(); _searchController = null; }
    debounceTimer = setTimeout(function() {
      try {
        var query = input.value.trim().toLowerCase();
        document.querySelectorAll('.dynasty-filter').forEach(function(b) { b.classList.remove('active'); });
        var firstDynBtn = document.querySelector('.dynasty-filter');
        if (firstDynBtn) firstDynBtn.classList.add('active');
        _searchController = new AbortController();
        filterPoetCards(query);
      } catch(e) { console.warn('Search input error:', e); }
    }, 300);
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', function() {
      try {
        input.value = '';
        filterPoetCards('');
        input.focus();
      } catch(e) { console.warn('Search clear error:', e); }
    });
  }

  // 回车键跳转到搜索结果
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && input.value.trim()) {
      try { filterPoetCards(input.value.trim().toLowerCase()); } catch(e) {}
    }
  });
}

/* ========== Search/Filter Logic ========== */
async function filterPoetCards(query) {
  var poetCards = document.getElementById('poet-cards');
  if (!poetCards) return; // 不在首页

  // 清理之前的搜索计数
  var countEl = document.getElementById('search-count');
  if (countEl) { countEl.remove(); }

  // 高亮辅助函数
  function highlight(text, q) {
    if (!q || !text) return text;
    var escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\\\$&');
    return text.replace(new RegExp('(' + escaped + ')', 'gi'), '<mark style=\"background:rgba(196,163,90,.3);color:inherit;padding:0 2px;border-radius:2px\">\$1</mark>');
  }

  if (!query) {
    await renderPoetCards(poetCards, null);
    resetFilterButtons();
    return;
  }

  // 搜索所有诗词（标题/诗人/内容）
  // 1. 搜索旧数据 (data-core.js + dynasty-poems)
  var matched = [];
  try {
    if (typeof getAllPoems === 'function') {
      var allOld = getAllPoems();
      for (var i = 0; i < allOld.length; i++) {
        var p = allOld[i];
        if ((p.title && p.title.toLowerCase().indexOf(query) !== -1)
            || (p.poet && p.poet.toLowerCase().indexOf(query) !== -1)
            || (p.original && p.original.toLowerCase().indexOf(query) !== -1)
            || (p.titleEn && p.titleEn.toLowerCase().indexOf(query) !== -1)
            || (p.poetEn && p.poetEn.toLowerCase().indexOf(query) !== -1)) {
          matched.push(p);
        }
      }
    }
  } catch(e) { console.warn('Search old data error:', e); }

  // 2. 搜索 DataLoader 索引（新数据）
  var seenIds = {};
  for (var j = 0; j < matched.length; j++) { seenIds[matched[j].id] = true; }
  try {
    if (window.DataLoader && window.DataLoader.search) {
      var newMatches = window.DataLoader.search(query);
      for (var k = 0; k < newMatches.length; k++) {
        var np = newMatches[k];
        if (!seenIds[np.i]) {
          matched.push({ id: np.i, title: np.t, poet: np.p, dynasty: np.d, original: '', titleEn: '', translation: '', analysis: '' });
          seenIds[np.i] = true;
        }
      }
    }
  } catch(e) { console.warn('Search DataLoader error:', e); }

  var totalFound = matched.length;
  if (matched.length > 200) matched = matched.slice(0, 200);

  if (matched.length === 0) {
    poetCards.innerHTML = '<div style="text-align:center;padding:60px 20px;color:var(--text-light)"><div style="font-size:4rem;margin-bottom:16px">📭</div><p>未找到匹配的诗词</p><p style="font-size:.85rem;margin-top:8px">尝试其他关键词</p></div>';
    return;
  }

  // 显示搜索结果计数
  var countEl = document.getElementById('search-count');
  if (countEl) countEl.textContent = '找到 ' + totalFound + ' 首' + (totalFound > 200 ? '（仅显示前200首）' : '');
  else {
    countEl = document.createElement('div');
    countEl.id = 'search-count';
    countEl.style.cssText = 'text-align:center;padding:12px 0 24px;font-size:.85rem;color:var(--accent);letter-spacing:1px';
    countEl.textContent = '找到 ' + totalFound + ' 首' + (totalFound > 200 ? '（仅显示前200首）' : '');
    poetCards.parentNode.insertBefore(countEl, poetCards);
  }

  // 按诗人分组显示
  var groups = {};
  matched.forEach(function(p) {
    var poetName = p.poet || p.p || '佚名';
    if (!groups[poetName]) groups[poetName] = [];
    groups[poetName].push(p);
  });

  poetCards.innerHTML = '';
  Object.keys(groups).forEach(function(poetName) {
    var poems = groups[poetName];
    var card = document.createElement('div');
    card.className = 'poet-card';

    var infoHTML = ''
      + '<div class="poet-info-sticky">'
      + '<div class="poet-number">' + String(poems.length).padStart(2, '0') + '</div>'
      + '<div class="poet-name">' + poetName + '</div>';
    if (poems[0].dynasty || poems[0].d) {
      infoHTML += '<div class="poet-meta">' + (poems[0].dynasty || poems[0].d || '') + '</div>';
    }
    infoHTML += '</div>';
    card.innerHTML = infoHTML;

    var grid = document.createElement('div');
    grid.className = 'poems-grid';
    var gridHTML = '';
    for (var pi = 0; pi < poems.length; pi++) {
      var p = poems[pi];
      var poemId = p.id || p.i;
      var poemTitle = p.title || p.t || '';
      var poemFirstLine = (p.original || '').split('\n')[0] || '';
      if (poemFirstLine.length > 30) poemFirstLine = poemFirstLine.substring(0, 30) + '...';
      gridHTML += ''
        + '<div class="poem-mini" data-seal="' + poetName.charAt(0) + '" data-magnetic="4" data-reveal="up" data-reveal-delay="' + (pi * 30) + '" onclick="location.hash=\'#poem/' + poemId + '\'">'
        + '<div class="poem-mini-title">' + (query ? highlight(poemTitle, query) : poemTitle) + '</div>'
        + '<div class="poem-mini-title-en">' + (p.titleEn || '') + '</div>'
        + '<div class="poem-mini-line">' + (query ? highlight(poemFirstLine, query) : poemFirstLine) + '</div>'
        + '<div class="poem-mini-view">阅读赏析 →</div>'
        + '</div>';
    }
    grid.innerHTML = gridHTML;

    card.appendChild(grid);
    poetCards.appendChild(card);
  });

  resetFilterButtons();
}

function resetFilterButtons() {
  var filterBtns = document.querySelectorAll('.poet-filter');
  filterBtns.forEach(function(btn) {
    btn.classList.remove('active');
  });
  if (filterBtns.length) filterBtns[0].classList.add('active');
}

function Footer() {
  const f = ce('footer', 'footer');
  f.innerHTML = `
    <div class="footer-brand">诂论 Gulun</div>
    <ul class="footer-links">
      <li><a href="#home">诗海寻珍</a></li>
      <li><a href="#shijing">诗经</a></li>
      <li><a href="#solar-terms">🌾 节气诗词</a></li>
      <li><a href="#myth-poetry">🏛️ 神话与诗</a></li>
      <li><a href="#patriot-poetry">🏔️ 家国情怀</a></li>
      <li><a href="#art-poetry">🎨 书画诗词</a></li>
      <li><a href="#artifact-poetry">🏺 器物诗词</a></li>
      <li><a href="#ai-generator">AI赋诗</a></li>
      <li><a href="#couplet">楹联</a></li>
      <li><a href="#poetry-history">诗词源流</a></li>
      <li><a href="#modern-poetry">诗律新声</a></li>
      <li><a href="#community">诗词社区</a></li>
      <li><a href="#profile">个人空间</a></li>
      <li><a href="#about">关于诂论</a></li>
    </ul>
    <p class="footer-copy">© 2026 诂论 Gulun · 多位诗人 · 105首名作 · 以诗为桥</p>
    <p class="footer-legal">
      <a href="#privacy">隐私政策</a> · <a href="#terms">用户协议</a>
    </p>
    <p class="footer-icp">
      <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">蜀ICP备XXXXXXXX号</a>
    </p>`;
  return f;
}
function ce(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

/* ========== PageShell 统一页面框架 ========== */
function PageShell(activeNav, bodyHTML) {
  var app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(Nav(activeNav));
  var wrapper = document.createElement('div');
  wrapper.innerHTML = bodyHTML;
  app.appendChild(wrapper.firstElementChild || wrapper);
  app.appendChild(Footer());
  refreshReveal();
}

/* ========== Scroll Reveal (Intersection Observer) ========== */
var revealObserver;

function initScrollReveal() {
  if (!('IntersectionObserver' in window)) {
    // 不支持时直接显示所有
    document.querySelectorAll('.reveal').forEach(function(el) {
      el.classList.add('revealed');
    });
    return;
  }

  revealObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  document.querySelectorAll('.reveal').forEach(function(el) {
    revealObserver.observe(el);
  });
}

// 在每次路由切换后重新绑定
function refreshReveal() {
  setTimeout(initScrollReveal, 100);
}

/* ========== Init ========== */
document.addEventListener('DOMContentLoaded', function() {
  // 初始化 DataLoader（预加载搜索索引）
  if (window.DataLoader && window.DataLoader.init) {
    window.DataLoader.init().catch(function() {});
  }

  // 初始化暗色模式
  initDarkMode();

  // 初始化返回顶部按钮
  initBackToTop();

  // 初始化阅读进度条
  initReadingProgress();

  // 初始化滚动渐入动画
  initScrollReveal();

  // 导航栏滚动阴影
  var navScrollTicking = false;
  window.addEventListener('scroll', function() {
    if (!navScrollTicking) {
      requestAnimationFrame(function() {
        var navEl = document.querySelector('.nav');
        if (navEl) {
          navEl.classList.toggle('scrolled', window.scrollY > 10);
        }
        navScrollTicking = false;
      });
      navScrollTicking = true;
    }
  }, { passive: true });

  // Create modal overlay
  const overlay = ce('div', 'modal-overlay');
  overlay.id = 'modal-overlay';
  overlay.addEventListener('click', function(e) {
    if (e.target === this) closeModal();
  });

  const closeBtn = ce('button', 'modal-close');
  closeBtn.innerHTML = '×';
  closeBtn.onclick = closeModal;
  overlay.appendChild(closeBtn);

  document.body.appendChild(overlay);

  // 全局键盘快捷键
  document.addEventListener('keydown', function(e) {
    // Esc — 关闭弹窗
    if (e.key === 'Escape') closeModal();
    // / — 聚焦搜索框（不在输入框中时）
    if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
      var activeEl = document.activeElement;
      if (!activeEl || activeEl.tagName === 'BODY' || activeEl === document.body) {
        e.preventDefault();
        var searchInput = document.getElementById('nav-search-input');
        if (searchInput) { searchInput.focus(); searchInput.select(); }
      }
    }
  });

  Router.init();

  // 绑定订阅事件（延迟执行，等DOM渲染完）
  setTimeout(initSubscribeForm, 500);
});

var API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:3000' : '';

function initSubscribeForm() {
  var emailInput = document.getElementById('subscribe-email');
  var btn = document.getElementById('subscribe-btn');
  var msgEl = document.getElementById('subscribe-msg');
  var countEl = document.getElementById('subscribe-count');
  if (!emailInput || !btn) return;

  // 加载订阅人数
  fetch(API_BASE + '/api/subscribers/count')
    .then(function(r) { return r.json(); })
    .then(function(d) { if (countEl && d.count) countEl.textContent = '已有 ' + d.count + ' 人订阅'; })
    .catch(function() {});

  btn.addEventListener('click', function() {
    var email = emailInput.value.trim();
    if (!email || !email.includes('@')) {
      if (msgEl) { msgEl.textContent = '请输入有效的邮箱地址'; msgEl.style.color = '#c0392b'; }
      return;
    }
    btn.disabled = true;
    btn.textContent = '订阅中…';
    if (msgEl) msgEl.textContent = '';

    fetch(API_BASE + '/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email })
    })
    .then(function(r) { return r.json(); })
    .then(function(d) {
      if (msgEl) { msgEl.textContent = d.message || '✓ 订阅成功！每天早上8点查收诗词'; msgEl.style.color = 'var(--primary)'; }
      emailInput.value = '';
      // 刷新人数
      fetch(API_BASE + '/api/subscribers/count')
        .then(function(r) { return r.json(); })
        .then(function(d2) { if (countEl && d2.count) countEl.textContent = '已有 ' + d2.count + ' 人订阅'; })
        .catch(function() {});
    })
    .catch(function(e) {
      if (msgEl) { msgEl.textContent = '订阅失败，请稍后重试'; msgEl.style.color = '#c0392b'; }
    })
    .finally(function() {
      btn.disabled = false;
      btn.textContent = '免费订阅';
    });
  });

  // 回车提交
  emailInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') btn.click();
  });
}

/* ========== Shared Utilities (exported to window.Gulun) ========== */
window.Gulun = {
  // 共享组件（避免各模块重复实现）
  Nav: Nav,
  Footer: Footer,
  ce: ce,

  // Three.js 全局共享加载器（去重，支持多模块调用）
  _threeLoading: false,
  _threeLoaded: false,
  _threeCallbacks: [],
  loadThreeJS: function(callback) {
    if (window.Gulun._threeLoaded && typeof THREE !== 'undefined') {
      callback(); return;
    }
    window.Gulun._threeCallbacks.push(callback);
    if (window.Gulun._threeLoading) return; // 正在加载中，等加载完统一回调
    window.Gulun._threeLoading = true;
    var script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/three@0.150.0/build/three.min.js';
    script.async = true;
    script.onload = function() {
      window.Gulun._threeLoaded = true;
      window.Gulun._threeLoading = false;
      var cbs = window.Gulun._threeCallbacks;
      window.Gulun._threeCallbacks = [];
      cbs.forEach(function(cb) { cb(); });
    };
    script.onerror = function() {
      console.warn('Three.js 加载失败，3D 功能不可用');
      window.Gulun._threeLoading = false;
      window.Gulun._threeCallbacks = [];
    };
    document.head.appendChild(script);
  },

  // HTML 转义
  escHtml: function(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  },

  // 读取 AI API 配置
  loadConfig: function() {
    try {
      var saved = localStorage.getItem('gulun_ai_config');
      if (saved) {
        var parsed = JSON.parse(saved);
        return {
          endpoint: parsed.endpoint || 'https://api.deepseek.com/v1/chat/completions',
          model: parsed.model || 'deepseek-chat',
          apiKey: parsed.apiKey || ''
        };
      }
    } catch (e) { /* ignore */ }
    return {
      endpoint: 'https://api.deepseek.com/v1/chat/completions',
      model: 'deepseek-chat',
      apiKey: ''
    };
  },

  // 暗色模式切换
  toggleTheme: function() {
    var isDark = document.body.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.body.removeAttribute('data-theme');
      localStorage.setItem('gulun_dark_mode', 'light');
    } else {
      document.body.setAttribute('data-theme', 'dark');
      localStorage.setItem('gulun_dark_mode', 'dark');
    }
    return !isDark;
  },

  // 获取当前主题
  isDarkMode: function() {
    return document.body.getAttribute('data-theme') === 'dark';
  },

  // 动态注入 CSS
  injectStyles: function(id, css) {
    var old = document.getElementById(id);
    if (old) old.remove();
    var style = document.createElement('style');
    style.id = id;
    style.textContent = css;
    document.head.appendChild(style);
  }
};

})();
