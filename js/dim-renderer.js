/**
 * 诂论 Gulun — 通用维度页面渲染器
 * 消除 myth/patriot/art/artifact 四个页面的代码克隆
 */
(function(){
'use strict';
var Gulun = window.Gulun, escHtml = Gulun.escHtml;

/* ========== 通用渲染 ========== */
window.Gulun.renderDimPage = function(config) {
  // config: {title, titleEn, descLines, descEnLines, dims:[{id,name,nameEn,icon,color,desc,descEn,poemIds}], cssPrefix}
  var app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(Gulun.Nav(config.activeNav || ''));

  // Hero
  var hero = document.createElement('section');
  hero.className = 'dim-hero';
  var descHtml = config.descLines.map(function(l){return '<p class="dim-hero-desc">'+escHtml(l)+'</p>';}).join('');
  var descEnHtml = config.descEnLines.map(function(l){return '<p class="dim-hero-desc-en">'+escHtml(l)+'</p>';}).join('');
  hero.innerHTML = '<div class="dim-hero-content"><h1 class="dim-hero-title">'+escHtml(config.title)+'</h1><p class="dim-hero-subtitle">'+escHtml(config.titleEn)+'</p>'+descHtml+descEnHtml+'</div>';
  app.appendChild(hero);

  // Intro
  if (config.introZh || config.introEn) {
    var intro = document.createElement('section');
    intro.className = 'dim-intro';
    intro.innerHTML = '<div class="dim-intro-inner">'+
      (config.introZh ? '<div class="dim-intro-cn">'+config.introZh+'</div>' : '')+
      (config.introEn ? '<div class="dim-intro-en">'+config.introEn+'</div>' : '')+
      '</div>';
    app.appendChild(intro);
  }

  // Dimensions
  var main = document.createElement('div');
  main.className = 'dim-main';
  for (var i = 0; i < config.dims.length; i++) {
    main.appendChild(renderDimSection(config.dims[i], i, config.cssPrefix));
  }
  app.appendChild(main);
  app.appendChild(Gulun.Footer());
};

function renderDimSection(dim, idx, prefix) {
  var section = document.createElement('section');
  section.className = 'dim-section';
  var poems = [];
  for (var i = 0; i < dim.poemIds.length; i++) {
    var p = getPoemById(dim.poemIds[i]);
    if (p) poems.push(p);
  }

  var cardsHtml = '';
  for (var j = 0; j < poems.length; j++) {
    var po = poems[j];
    cardsHtml += '<div class="dim-poem-card"><h4 class="dim-poem-card-title">'+escHtml(po.title)+'</h4><p class="dim-poem-card-poet">'+escHtml(po.poet)+' · '+escHtml(po.dynasty||'')+'</p><div class="dim-poem-tabs"><button class="dim-poem-tab active" onclick="window._dimSwitchTab(this,\'original\')">📜 原文</button><button class="dim-poem-tab" onclick="window._dimSwitchTab(this,\'translation\')">🌐 英译</button><button class="dim-poem-tab" onclick="window._dimSwitchTab(this,\'analysis\')">🔍 赏析</button></div><div class="dim-poem-tab-content active" data-tab="original"><pre class="dim-poem-text">'+escHtml(po.original)+'</pre></div><div class="dim-poem-tab-content" data-tab="translation"><pre class="dim-poem-text">'+escHtml(po.translation||'')+'</pre></div><div class="dim-poem-tab-content" data-tab="analysis"><div class="dim-poem-analysis">'+(po.analysis||'')+'</div></div></div>';
  }

  section.innerHTML = '<div class="dim-inner"><div class="dim-header"><span class="dim-icon">'+escHtml(dim.icon)+'</span><div class="dim-header-text"><h2 class="dim-name" style="color:'+(dim.color||'var(--primary)')+'">'+escHtml(dim.name)+'</h2><p class="dim-name-en">'+escHtml(dim.nameEn)+'</p>'+(dim.tagline?'<p class="dim-tagline">'+escHtml(dim.tagline)+'</p>':'')+'</div></div><div class="dim-desc"><div class="dim-desc-cn">'+escHtml(dim.desc)+'</div><div class="dim-desc-en">'+escHtml(dim.descEn)+'</div></div><div class="dim-poems-label">📜 '+poems.length+' 首</div><div class="dim-poems-list">'+cardsHtml+'</div></div>';
  return section;
}

/* Tab switching */
window._dimSwitchTab = function(btn, tabName) {
  var card = btn.closest('.dim-poem-card');
  if (!card) return;
  card.querySelectorAll('.dim-poem-tab').forEach(function(t){t.classList.remove('active');});
  btn.classList.add('active');
  card.querySelectorAll('.dim-poem-tab-content').forEach(function(p){p.classList.remove('active');});
  var target = card.querySelector('.dim-poem-tab-content[data-tab="'+tabName+'"]');
  if (target) target.classList.add('active');
};

})();
