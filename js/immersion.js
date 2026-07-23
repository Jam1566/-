/**
 * 诂论 Gulun — 诗境 · 沉浸式诗词体验
 * Canvas全屏 · 水墨粒子 · 诗意氛围 · 自动轮播
 */
(function() {
  'use strict';

  /* ==================================================================
     精选诗作数据（每位诗人3首代表作）
     ================================================================== */
  var POEMS = [
    { poet:'李白', poetEn:'Li Bai', color:'#f0a060', bg:'#1a0e06', accent:'#e8c890',
      title:'将进酒', titleEn:'Bringing in the Wine',
      text:'君不见黄河之水天上来\n奔流到海不复回\n君不见高堂明镜悲白发\n朝如青丝暮成雪\n人生得意须尽欢\n莫使金樽空对月\n天生我材必有用\n千金散尽还复来',
      trans:'Do you not see the Yellow River come from the sky,\nRushing into the sea and never come back?\nDo you not see the mirrors bright in chambers high\nGrieve over your snow-white hair though once silk-black?\nWhen hopes are won, O drink your fill in high delight,\nAnd never leave your wine-cup empty in moonlight!\nHeaven has made us talents, we\'re not made in vain.\nA thousand gold coins spent, more will turn up again.',
      effect:'golden_sparks' },
    { poet:'李白', poetEn:'Li Bai', color:'#f0a060', bg:'#140c04', accent:'#e8c890',
      title:'静夜思', titleEn:'Quiet Night Thought',
      text:'床前明月光\n疑是地上霜\n举头望明月\n低头思故乡',
      trans:'Before my bed a pool of light —\nCan it be hoar-frost on the ground?\nLooking up, I find the moon bright;\nBowing, in homesickness I\'m drowned.',
      effect:'moonlight' },
    { poet:'李白', poetEn:'Li Bai', color:'#f0a060', bg:'#0c0a14', accent:'#c8d8f0',
      title:'早发白帝城', titleEn:'Leaving the White Emperor City at Dawn',
      text:'朝辞白帝彩云间\n千里江陵一日还\n两岸猿声啼不住\n轻舟已过万重山',
      trans:'Leaving at dawn the White Emperor crowned with cloud,\nI\'ve sailed a thousand li through canyons in a day.\nWith monkeys\' sad adieus the riverbanks are loud;\nMy skiff has left ten thousand mountains far away.',
      effect:'mist' },
    { poet:'杜甫', poetEn:'Du Fu', color:'#78b878', bg:'#060e08', accent:'#b8d8b0',
      title:'春望', titleEn:'Spring View',
      text:'国破山河在\n城春草木深\n感时花溅泪\n恨别鸟惊心\n烽火连三月\n家书抵万金\n白头搔更短\n浑欲不胜簪',
      trans:'The nation shattered, hills and rivers remain;\nCity in spring, grass and trees grow deep.\nMoved by the times, flowers shed tears;\nHating separation, birds alarm the heart.\nBeacon fires three months on end,\nA letter from home worth ten thousand in gold.',
      effect:'falling_petals' },
    { poet:'杜甫', poetEn:'Du Fu', color:'#78b878', bg:'#0a0e06', accent:'#c8d0a0',
      title:'登高', titleEn:'On the Height',
      text:'风急天高猿啸哀\n渚清沙白鸟飞回\n无边落木萧萧下\n不尽长江滚滚来\n万里悲秋常作客\n百年多病独登台',
      trans:'The wind so swift, the sky so wide, apes wail and cry;\nWater so clear and beach so white, birds wheel and fly.\nThe boundless forest sheds its leaves shower by shower;\nThe endless river rolls its waves hour after hour.',
      effect:'falling_leaves' },
    { poet:'杜甫', poetEn:'Du Fu', color:'#78b878', bg:'#080e0c', accent:'#a0d0c8',
      title:'春夜喜雨', titleEn:'Happy Rain on a Spring Night',
      text:'好雨知时节\n当春乃发生\n随风潜入夜\n润物细无声\n野径云俱黑\n江船火独明\n晓看红湿处\n花重锦官城',
      trans:'Good rain knows its time right;\nIt will fall when comes spring.\nWith wind it steals in night;\nMute, it moistens each thing.',
      effect:'rain' },
    { poet:'白居易', poetEn:'Bai Juyi', color:'#d0a060', bg:'#100e06', accent:'#e8d0a0',
      title:'琵琶行（节选）', titleEn:'Song of the Pipa (Excerpt)',
      text:'大弦嘈嘈如急雨\n小弦切切如私语\n嘈嘈切切错杂弹\n大珠小珠落玉盘\n同是天涯沦落人\n相逢何必曾相识',
      trans:'The thick strings loudly thrummed like the pattering rain;\nThe fine strings softly tinkled in a murmuring strain.\nWhen mingling loud and soft notes were together played,\n\'Twas like large and small pearls dropping on a plate of jade.\nBoth of us in misfortune go from shore to shore.\nMeeting now, need we have known each other before?',
      effect:'ink_drops' },
    { poet:'白居易', poetEn:'Bai Juyi', color:'#d0a060', bg:'#0a0808', accent:'#e0b878',
      title:'长恨歌（节选）', titleEn:'The Everlasting Regret (Excerpt)',
      text:'在天愿作比翼鸟\n在地愿为连理枝\n天长地久有时尽\n此恨绵绵无绝期',
      trans:'On high, we\'d be two lovebirds flying wing to wing;\nOn earth, two trees with branches twined from spring to spring.\nThe boundless sky and endless earth may pass away,\nBut this vow unfulfilled will be regretted for aye.',
      effect:'fireflies' },
    { poet:'白居易', poetEn:'Bai Juyi', color:'#d0a060', bg:'#0c0a06', accent:'#f0d8b0',
      title:'赋得古原草送别', titleEn:'Grass on the Ancient Plain',
      text:'离离原上草\n一岁一枯荣\n野火烧不尽\n春风吹又生\n远芳侵古道\n晴翠接荒城\n又送王孙去\n萋萋满别情',
      trans:'Wild grasses spread over ancient plain;\nWith spring and fall they come and go.\nWildfire can\'t burn them up; again\nThey rise when vernal breezes blow.',
      effect:'swaying_grass' },
    { poet:'王维', poetEn:'Wang Wei', color:'#78c0a8', bg:'#060e0c', accent:'#a0e0c8',
      title:'山居秋暝', titleEn:'Autumn Evening in the Mountains',
      text:'空山新雨后\n天气晚来秋\n明月松间照\n清泉石上流\n竹喧归浣女\n莲动下渔舟\n随意春芳歇\n王孙自可留',
      trans:'After fresh rain in mountains bare\nAutumn permeates evening air.\nAmong pine-trees bright moonbeams peer;\nOver crystal stones flows water clear.\nBamboos whisper of washer-maids;\nLotus stirs when fishing boat wades.\nThough fragrant spring may pass away,\nStill here\'s the place for you to stay.',
      effect:'mountain_mist' },
    { poet:'王维', poetEn:'Wang Wei', color:'#78c0a8', bg:'#080c10', accent:'#b0d0e0',
      title:'鹿柴', titleEn:'The Deer Enclosure',
      text:'空山不见人\n但闻人语响\n返景入深林\n复照青苔上',
      trans:'I see no one in mountains deep\nBut hear a voice in the ravine.\nReturning sunlight through the woods\nShines now on mossy patches green.',
      effect:'sunbeams' },
    { poet:'王维', poetEn:'Wang Wei', color:'#78c0a8', bg:'#0a0c08', accent:'#c8e0b8',
      title:'竹里馆', titleEn:'The Bamboo Hut',
      text:'独坐幽篁里\n弹琴复长啸\n深林人不知\n明月来相照',
      trans:'Sitting among bamboos alone,\nI play my lute and croon carefree.\nIn the deep woods where I\'m unknown,\nOnly the bright moon peeps at me.',
      effect:'bamboo_leaves' },
    { poet:'李清照', poetEn:'Li Qingzhao', color:'#e898a0', bg:'#0e0608', accent:'#f0c0c8',
      title:'声声慢', titleEn:'Slow, Slow Song',
      text:'寻寻觅觅\n冷冷清清\n凄凄惨惨戚戚\n梧桐更兼细雨\n到黄昏\n点点滴滴\n这次第\n怎一个愁字了得',
      trans:'I look for what I miss;\nI know not what it is.\nI feel so sad, so drear,\nSo lonely, without cheer.\nOn the plane trees a fine rain drizzles\nAs twilight grizzles.\nOh, what can I do with a grief\nBeyond belief!',
      effect:'drizzle' },
    { poet:'李清照', poetEn:'Li Qingzhao', color:'#e898a0', bg:'#0c0608', accent:'#e8b0c0',
      title:'一剪梅', titleEn:'A Twig of Mume Blossoms',
      text:'红藕香残玉簟秋\n轻解罗裳\n独上兰舟\n云中谁寄锦书来\n雁字回时\n月满西楼\n花自飘零水自流\n一种相思\n两处闲愁',
      trans:'Fragrant lotus blooms fade, autumn chills mat of jade.\nMy silk robe doffed, I float\nAlone in orchid boat.\nWho in the cloud would bring me letters in brocade?\nWhen swans come back in flight,\nMy bower is steeped in moonlight.\nAs fallen flowers drift and water runs its way,\nOne longing leaves no traces\nBut overflows two places.',
      effect:'drifting_petals' },
    { poet:'李清照', poetEn:'Li Qingzhao', color:'#e898a0', bg:'#0a080c', accent:'#d8c0e8',
      title:'夏日绝句', titleEn:'A Summer Quatrain',
      text:'生当作人杰\n死亦为鬼雄\n至今思项羽\n不肯过江东',
      trans:'Be man of men while you\'re alive;\nBe soul of souls e\'en though you\'re dead!\nThink of Xiang Yu who\'d not survive\nHis men, whose blood for him was shed.',
      effect:'heroic_glow' },
    { poet:'寒山', poetEn:'Han Shan', color:'#90b8a0', bg:'#060e0a', accent:'#b8d8c8',
      title:'寒山道', titleEn:'Cold Mountain Path',
      text:'杳杳寒山道\n落落冷涧滨\n啾啾常有鸟\n寂寂更无人\n淅淅风吹面\n纷纷雪积身\n朝朝不见日\n岁岁不知春',
      trans:'Long, long the pathway to Cold Hill;\nDrear, drear the waterside so chill.\nChirp, chirp, I often hear the bird;\nMute, mute, nobody says a word.\nGust by gust winds caress my face;\nFlake on flake snow covers my trace.\nFrom day to day the sun won\'t swing;\nFrom year to year I know no spring.',
      effect:'mountain_mist' },
    { poet:'寒山', poetEn:'Han Shan', color:'#90b8a0', bg:'#080c0a', accent:'#c8e0d0',
      title:'寒山诗', titleEn:'Cold Mountain Poem',
      text:'吾心似秋月\n碧潭清皎洁\n无物堪比伦\n教我如何说',
      trans:'My heart is like the autumn moon,\nPerfectly bright in the deep green pool.\nNothing can compare with it —\nHow can I explain this to you?',
      effect:'moonlight' },
    { poet:'寒山', poetEn:'Han Shan', color:'#90b8a0', bg:'#0a0e08', accent:'#d0e8d8',
      title:'寒山问拾得', titleEn:'Han Shan Asked Shide',
      text:'世间有人谤我\n欺我辱我笑我\n轻我贱我恶我\n骗我如何处之\n只要忍他让他\n由他避他耐他\n敬他不要理他\n再待几年你且看他',
      trans:'If someone slanders me, bullies me,\nInsults me, laughs at me,\nDespises me, humiliates me —\nJust bear it, let him be,\nAvoid him, endure him,\nRespect him, ignore him —\nWait a few years, then look at him again.',
      effect:'fireflies' }
  ];

  /* ==================================================================
     全局状态
     ================================================================== */
  var canvas, ctx, animFrame;
  var W, H, dpr;
  var currentPoemIdx = 0;
  var autoAdvance = true;
  var autoTimer = null;
  var AUTO_DELAY = 12000;
  var transitionAlpha = 0;
  var isTransitioning = false;
  var particles = [];
  var time = 0;
  var charReveal = 0;        // 逐字显示进度 (0~1)
  var charRevealSpeed = 0.015; // 每帧揭示速度
  var crossfadeAlpha = 1;    // 交叉淡化
  var mouseX = W/2, mouseY = H/2;
  var showUI = true;
  var uiFade = 1;
  var hideUITimer = null;
  var columnGlow = -1;       // 当前高亮列

  /* ==================================================================
     页面渲染
     ================================================================== */
  window.renderImmersion = function() {
    var app = document.getElementById('app');
    app.innerHTML = ''
      + '<div class="imm-canvas-wrap">'
      + '  <canvas id="imm-canvas"></canvas>'
      + '  <div class="imm-ui" id="imm-ui">'
      + '    <button class="imm-nav-btn imm-prev" id="imm-prev">〈</button>'
      + '    <div class="imm-center">'
      + '      <button class="imm-nav-btn imm-autoplay" id="imm-autoplay" title="暂停自动播放">⏯</button>'
      + '    </div>'
      + '    <button class="imm-nav-btn imm-next" id="imm-next">〉</button>'
      + '  </div>'
      + '  <div class="imm-top-bar" id="imm-top-bar">'
      + '    <a href="#home" class="imm-back">← 返回</a>'
      + '    <span class="imm-title-text">诗 境</span>'
      + '    <span class="imm-counter" id="imm-counter">1 / ' + POEMS.length + '</span>'
      + '  </div>'
      + '  <div class="imm-hint" id="imm-hint">点击左右箭头漫游 · 或静待诗意流转</div>'
      + '</div>';

    initCanvas();
    bindEvents();
    respawnParticles();
    animate();

    // 几秒后隐藏提示
    setTimeout(function() {
      var hint = document.getElementById('imm-hint');
      if (hint) hint.style.opacity = '0';
    }, 8000);

    // 隐藏鼠标后的UI
    resetHideUITimer();
  };

  /* ==================================================================
     Canvas初始化
     ================================================================== */
  function initCanvas() {
    canvas = document.getElementById('imm-canvas');
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    resize();
    window.addEventListener('resize', function() {
      clearTimeout(canvas._rsTimer);
      canvas._rsTimer = setTimeout(resize, 200);
    });
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    respawnParticles();
  }

  /* ==================================================================
     事件
     ================================================================== */
  function bindEvents() {
    var prev = document.getElementById('imm-prev');
    var next = document.getElementById('imm-next');
    var auto = document.getElementById('imm-autoplay');

    if (prev) prev.addEventListener('click', function(e) { e.stopPropagation(); prevPoem(); });
    if (next) next.addEventListener('click', function(e) { e.stopPropagation(); nextPoem(); });
    if (auto) auto.addEventListener('click', function(e) {
      e.stopPropagation();
      autoAdvance = !autoAdvance;
      auto.textContent = autoAdvance ? '⏯' : '▶';
      if (autoAdvance) resetAutoTimer();
      else clearTimeout(autoTimer);
    });

    // 键盘
    document.addEventListener('keydown', function(e) {
      if (location.hash !== '#immersion') return;
      if (e.key === 'ArrowLeft') prevPoem();
      if (e.key === 'ArrowRight') nextPoem();
      if (e.key === ' ') { e.preventDefault(); autoAdvance = !autoAdvance;
        if (auto) auto.textContent = autoAdvance ? '⏯' : '▶'; }
      if (e.key === 'Escape') location.hash = '#home';
    });

    // 触摸滑动
    var touchStartX = 0;
    canvas.addEventListener('touchstart', function(e) { touchStartX = e.touches[0].clientX; });
    canvas.addEventListener('touchend', function(e) {
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) { if (dx > 0) prevPoem(); else nextPoem(); }
    });

    // 鼠标移动
    canvas.addEventListener('mousemove', function(e) {
      mouseX = e.clientX; mouseY = e.clientY;
      resetHideUITimer();
    });

    // 点击空白区域
    canvas.addEventListener('click', function(e) {
      if (e.clientX > W * 0.6) nextPoem();
      else if (e.clientX < W * 0.3) prevPoem();
    });
  }

  function resetHideUITimer() {
    showUI = true; uiFade = 1;
    clearTimeout(hideUITimer);
    hideUITimer = setTimeout(function() { showUI = false; }, 4000);
  }

  /* ==================================================================
     诗词导航
     ================================================================== */
  function nextPoem() {
    if (isTransitioning) return;
    isTransitioning = true; transitionAlpha = 0; charReveal = 0; crossfadeAlpha = 0; columnGlow = -1;
    currentPoemIdx = (currentPoemIdx + 1) % POEMS.length;
    respawnParticles();
    updateCounter();
    resetAutoTimer();
    setTimeout(function() { isTransitioning = false; }, 800);
  }

  function prevPoem() {
    if (isTransitioning) return;
    isTransitioning = true; transitionAlpha = 0; charReveal = 0; crossfadeAlpha = 0; columnGlow = -1;
    currentPoemIdx = (currentPoemIdx - 1 + POEMS.length) % POEMS.length;
    respawnParticles();
    updateCounter();
    resetAutoTimer();
    setTimeout(function() { isTransitioning = false; }, 800);
  }

  function resetAutoTimer() {
    clearTimeout(autoTimer);
    if (autoAdvance) autoTimer = setTimeout(nextPoem, AUTO_DELAY);
  }

  function updateCounter() {
    var el = document.getElementById('imm-counter');
    if (el) el.textContent = (currentPoemIdx + 1) + ' / ' + POEMS.length;
  }

  /* ==================================================================
     粒子系统
     ================================================================== */
  function respawnParticles() {
    var poem = POEMS[currentPoemIdx];
    particles = [];
    var count = poem.effect === 'rain' || poem.effect === 'drizzle' ? 220
      : poem.effect === 'golden_sparks' ? 150
      : poem.effect === 'falling_leaves' ? 90
      : poem.effect === 'fireflies' ? 70 : 120;

    for (var i = 0; i < count; i++) {
      // 初始爆发：粒子从中心向外扩散
      var angle = Math.random() * Math.PI * 2;
      var speed = 1 + Math.random() * 4;
      particles.push({
        x: W/2 + (Math.random() - 0.5) * W * 0.3,
        y: H/2 + (Math.random() - 0.5) * H * 0.3,
        vx: Math.cos(angle) * speed * 0.5,
        vy: Math.sin(angle) * speed * 0.3 - 1,
        r: 0.5 + Math.random() * 3,
        alpha: 0.2 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        life: 1,
        decay: 0.0008 + Math.random() * 0.004
      });
    }
  }

  function updateParticles() {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.y += p.vy;
      p.x += p.vx + Math.sin(time * 0.02 + p.phase) * 0.3;

      if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; p.life = 1; }
      if (p.x < -20) p.x = W + 20;
      if (p.x > W + 20) p.x = -20;

      p.life -= p.decay;
      if (p.life < 0) { p.y = -20; p.x = Math.random() * W; p.life = 1; }
    }
  }

  function drawParticles(poem) {
    var isRain = poem.effect === 'rain' || poem.effect === 'drizzle';
    var isSparks = poem.effect === 'golden_sparks';
    var isFireflies = poem.effect === 'fireflies';
    var isPetals = poem.effect === 'falling_petals' || poem.effect === 'drifting_petals';
    var isLeaves = poem.effect === 'falling_leaves';
    var isMist = poem.effect === 'mist' || poem.effect === 'mountain_mist';
    var isInk = poem.effect === 'ink_drops';

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var alpha = p.alpha * p.life;

      if (isRain) {
        ctx.fillStyle = 'rgba(200,220,240,' + (alpha * 0.7) + ')';
        ctx.fillRect(p.x, p.y, 0.5, 8 + p.r * 4);
      } else if (isSparks) {
        ctx.fillStyle = 'rgba(240,200,100,' + alpha + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = 'rgba(255,230,160,' + (alpha*0.4) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r*2.5, 0, Math.PI*2); ctx.fill();
      } else if (isFireflies) {
        var flicker = 0.6 + 0.4 * Math.sin(time * 0.04 + p.phase);
        ctx.fillStyle = 'rgba(240,230,180,' + (alpha * flicker) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.5, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = 'rgba(255,250,220,' + (alpha * flicker * 0.3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI*2); ctx.fill();
      } else if (isPetals) {
        ctx.fillStyle = 'rgba(240,180,180,' + alpha + ')';
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(time * 0.01 + p.phase);
        ctx.fillRect(-p.r, -p.r*0.6, p.r*2, p.r*1.2); ctx.restore();
      } else if (isLeaves) {
        ctx.fillStyle = 'rgba(180,160,100,' + alpha + ')';
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(time*0.015 + p.phase);
        ctx.fillRect(-p.r*1.5, -p.r*0.7, p.r*3, p.r*1.4); ctx.restore();
      } else if (isMist) {
        ctx.fillStyle = 'rgba(180,200,210,' + (alpha * 0.4) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 6, 0, Math.PI*2); ctx.fill();
      } else if (isInk) {
        ctx.fillStyle = 'rgba(60,50,40,' + alpha + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = 'rgba(40,30,20,' + (alpha * 0.5) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 8, 0, Math.PI*2); ctx.fill();
      } else {
        // 默认：微光粒子
        ctx.fillStyle = 'rgba(200,200,220,' + alpha + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
      }
    }
  }

  /* ==================================================================
     渲染循环
     ================================================================== */
  function animate() {
    time++;
    var poem = POEMS[currentPoemIdx];

    // UI淡入淡出
    if (showUI) uiFade = Math.min(1, uiFade + 0.04);
    else uiFade = Math.max(0, uiFade - 0.02);

    var ui = document.getElementById('imm-ui');
    var topBar = document.getElementById('imm-top-bar');
    if (ui) ui.style.opacity = uiFade;
    if (topBar) topBar.style.opacity = uiFade;

    // 过渡与逐字揭示
    if (isTransitioning) {
      transitionAlpha = Math.min(1, transitionAlpha + 0.025);
      if (transitionAlpha > 0.6) crossfadeAlpha = Math.min(1, crossfadeAlpha + 0.04);
    } else {
      crossfadeAlpha = 1;
      charReveal = Math.min(1, charReveal + charRevealSpeed);
      columnGlow = Math.floor(charReveal * 100); // 正在揭示的列
    }

    ctx.clearRect(0, 0, W, H);

    // 背景呼吸（微妙亮度波动）
    var breathe = 1 + Math.sin(time * 0.003) * 0.04;
    var bgGrad = ctx.createRadialGradient(W/2, H*0.35, 10, W/2, H/2, Math.max(W, H)*1.2);
    bgGrad.addColorStop(0, poem.bg);
    bgGrad.addColorStop(0.6, '#04080e');
    bgGrad.addColorStop(1, '#010204');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 微弱星点（随呼吸闪烁）
    var st = 42;
    for (var si = 0; si < 80; si++) {
      st = (st * 16807) % 2147483647;
      var starTwinkle = 0.5 + 0.5 * Math.sin(time * 0.02 + si * 0.7);
      ctx.fillStyle = 'rgba(255,255,255,' + ((0.06 + (st%25)/100) * starTwinkle) + ')';
      ctx.fillRect(st % W, (st * 7) % H, 0.4, 0.4);
    }

    // 粒子
    updateParticles();
    drawParticles(poem);

    // 电影遮幅（上下暗边）
    var vignetteH = H * 0.04;
    var vigTop = ctx.createLinearGradient(0, 0, 0, vignetteH);
    vigTop.addColorStop(0, 'rgba(0,0,0,0.7)'); vigTop.addColorStop(1, 'transparent');
    ctx.fillStyle = vigTop; ctx.fillRect(0, 0, W, vignetteH);
    var vigBot = ctx.createLinearGradient(0, H - vignetteH, 0, H);
    vigBot.addColorStop(0, 'transparent'); vigBot.addColorStop(1, 'rgba(0,0,0,0.7)');
    ctx.fillStyle = vigBot; ctx.fillRect(0, H - vignetteH, W, vignetteH);

    // 四角暗角
    var cornerR = Math.max(W, H) * 1.1;
    var vignette = ctx.createRadialGradient(W/2, H/2, Math.min(W, H) * 0.55, W/2, H/2, cornerR);
    vignette.addColorStop(0, 'transparent');
    vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);

    // 过渡层
    var transAlpha = isTransitioning ? (1 - transitionAlpha) * 0.7 : 0;
    if (transAlpha > 0.001) {
      ctx.fillStyle = 'rgba(2,2,8,' + transAlpha + ')';
      ctx.fillRect(0, 0, W, H);
    }

    // 诗词文字
    var textAlpha = isTransitioning ? crossfadeAlpha : Math.min(1, charReveal * 1.5);
    drawPoemText(poem, Math.min(1, textAlpha));

    animFrame = requestAnimationFrame(animate);
  }

  function drawPoemText(poem, alpha) {
    var cx = W / 2, cy = H / 2;
    var lines = poem.text.split('\n');
    var engLines = poem.trans.split('\n');
    var isMobile = W < 768;
    var totalAlpha = alpha * (1 - Math.max(0, (isTransitioning ? (1 - transitionAlpha) : 0)));

    if (isMobile) {
      // ============ 移动端：居中横排 ============
      var lineH = Math.min(38, (H * 0.55) / Math.max(lines.length, 1));
      var totalH = lines.length * lineH;
      var startY = Math.max(H * 0.08, cy - totalH / 2 - 30);
      var fontSz = Math.min(24, lineH * 0.72);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (var i = 0; i < lines.length; i++) {
        var py = startY + i * lineH + lineH / 2;
        // 逐行淡入
        var lineAnimAlpha = charReveal < 1 ? Math.max(0, Math.min(1, (charReveal * 1.3 - i / Math.max(lines.length,1)) * 2.5)) : 1;
        if (lineAnimAlpha < 0.05) continue;
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 6;
        ctx.font = 'bold ' + fontSz + 'px "Noto Serif SC",serif';
        ctx.fillStyle = 'rgba(240,235,220,' + (totalAlpha * lineAnimAlpha) + ')';
        ctx.fillText(lines[i], cx, py);
      }
      ctx.shadowBlur = 0;
      ctx.textBaseline = 'alphabetic';

      // 标题行
      var titleY = startY - 20;
      if (titleY < 40) titleY = 50;
      ctx.font = 'bold 22px "Noto Serif SC",serif';
      ctx.fillStyle = 'rgba(255,255,255,' + (totalAlpha * 0.9) + ')';
      ctx.fillText(poem.title, cx, titleY);
      ctx.font = 'italic 12px "Playfair Display",serif';
      ctx.fillStyle = 'rgba(200,180,150,' + (totalAlpha * 0.55) + ')';
      ctx.fillText(poem.titleEn + '  —  ' + poem.poet, cx, titleY + 24);

      // 英文翻译
      var engY = startY + totalH + 20;
      var engLineH = Math.min(18, (H - engY - 30) / Math.min(engLines.length, 4));
      ctx.font = Math.min(12, engLineH * 0.75) + 'px "Lora",Georgia,serif';
      ctx.fillStyle = 'rgba(180,160,130,' + (totalAlpha * 0.55) + ')';
      for (var j = 0; j < Math.min(engLines.length, 4); j++) {
        ctx.fillText(engLines[j], cx, engY + j * engLineH);
      }

    } else {
      // ============ 桌面端：传统竖排，从右到左 ============
      // 将所有字的字符展平（去掉换行，每个字独立）
      var allChars = [];
      for (var i = 0; i < lines.length; i++) {
        var chars = lines[i].replace(/\s/g, '').split('');
        for (var k = 0; k < chars.length; k++) allChars.push(chars[k]);
        allChars.push(' '); // 行间加空
      }

      var charsPerCol = Math.min(10, Math.max(6, Math.floor(H * 0.65 / 52)));
      var colCount = Math.ceil(allChars.length / charsPerCol);
      var charSize = Math.min(38, (H * 0.6) / charsPerCol);
      var colGap = charSize * 1.35; // 列间距
      var charGap = charSize * 1.45; // 字间距（纵向）

      var totalW = colCount * colGap;
      // 列数组：从右到左排列
      var columns = [];
      for (var c = 0; c < colCount; c++) {
        var colChars = allChars.slice(c * charsPerCol, (c + 1) * charsPerCol);
        columns.push(colChars);
      }

      var startX = cx - totalW / 2 + colGap / 2;
      var topY = Math.max(H * 0.06, cy - (charsPerCol * charGap) / 2);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // 总字符数用于逐字动画
      var totalDrawCols = 0;
      for (var col = columns.length - 1; col >= 0; col--) { totalDrawCols += columns[col].length; }

      // 绘制竖排的每一列
      var drawnCols = 0;
      var globalCharIdx = 0;
      for (var col = columns.length - 1; col >= 0; col--) {
        var colX = startX + drawnCols * colGap;
        if (colX < -20 || colX > W + 20) { drawnCols++; continue; }
        var colChars = columns[col];

        // 当前列是否在揭示中
        var colRevealStart = globalCharIdx / Math.max(totalDrawCols, 1);
        var colGlowAlpha = (columnGlow >= globalCharIdx && columnGlow < globalCharIdx + colChars.length) ? 0.06 : 0;

        // 列背景光
        if (colGlowAlpha > 0.001) {
          var colCY = topY + (colChars.length * charGap) / 2;
          var cglow = ctx.createRadialGradient(colX, colCY, charSize*0.3, colX, colCY, charSize*2.5);
          cglow.addColorStop(0, poem.accent + '33');
          cglow.addColorStop(1, 'transparent');
          ctx.fillStyle = cglow;
          ctx.fillRect(colX - charSize, topY - 10, charSize*2, colChars.length * charGap + 20);
        }

        for (var r = 0; r < colChars.length; r++) {
          var charY = topY + r * charGap;
          if (charY < -20 || charY > H + 20) { globalCharIdx++; continue; }
          if (colChars[r] === ' ') { globalCharIdx++; continue; }

          // 逐字淡入
          var charAnimAlpha = 1;
          if (charReveal < 1) {
            var charProgress = globalCharIdx / Math.max(totalDrawCols, 1);
            charAnimAlpha = Math.max(0, Math.min(1, (charReveal * 1.3 - charProgress) * 2.5));
          }

          if (charAnimAlpha > 0.01) {
            ctx.shadowColor = 'rgba(0,0,0,0.6)';
            ctx.shadowBlur = 5;
            ctx.font = charSize + 'px "Noto Serif SC",serif';
            ctx.fillStyle = poem.accent;
            ctx.globalAlpha = totalAlpha * charAnimAlpha;
            ctx.fillText(colChars[r], colX, charY);
          }
          globalCharIdx++;
        }
        drawnCols++;
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.textBaseline = 'alphabetic';

      // === 右侧信息区：标题+诗人 ===
      var infoX = Math.min(startX + drawnCols * colGap + 30, W - 100);
      infoX = Math.max(infoX, W * 0.55);
      var infoY = topY + 20;

      ctx.textAlign = 'left';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 4;

      // 诗题
      ctx.font = 'bold ' + Math.min(36, charSize * 0.95) + 'px "Noto Serif SC",serif';
      ctx.fillStyle = 'rgba(255,255,255,' + (totalAlpha * 0.92) + ')';
      ctx.fillText(poem.title, infoX, infoY);

      // 英文标题
      ctx.font = 'italic ' + Math.min(16, charSize * 0.4) + 'px "Playfair Display",serif';
      ctx.fillStyle = 'rgba(200,180,150,' + (totalAlpha * 0.6) + ')';
      ctx.fillText(poem.titleEn, infoX, infoY + 40);

      // 诗人
      ctx.font = Math.min(18, charSize * 0.45) + 'px "Noto Sans SC",sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,' + (totalAlpha * 0.7) + ')';
      ctx.fillText(poem.poet, infoX, infoY + 68);
      ctx.font = 'italic ' + Math.min(14, charSize * 0.35) + 'px "Playfair Display",serif';
      ctx.fillStyle = 'rgba(200,180,150,' + (totalAlpha * 0.5) + ')';
      ctx.fillText(poem.poetEn, infoX, infoY + 92);
      ctx.shadowBlur = 0;

      // === 英文翻译（左下角） ===
      var maxEngLines = Math.min(engLines.length, 4);
      var engFont = Math.min(14, charSize * 0.35);
      var engGap = engFont * 1.8;
      var engTotalH = maxEngLines * engGap;
      var engX = Math.max(30, startX - 40);
      var engY = Math.max(H * 0.62, topY + charsPerCol * charGap + 30);
      if (engY + engTotalH > H - 20) engY = H - engTotalH - 30;

      ctx.textAlign = 'left';
      ctx.font = 'italic ' + engFont + 'px "Lora",Georgia,serif';
      ctx.fillStyle = 'rgba(180,160,130,' + (totalAlpha * 0.55) + ')';
      for (var j = 0; j < maxEngLines; j++) {
        ctx.fillText(engLines[j], engX, engY + j * engGap);
      }
    }
  }

  /* ==================================================================
     清理
     ================================================================== */
  window.addEventListener('hashchange', function() {
    if (location.hash !== '#immersion' && animFrame) {
      cancelAnimationFrame(animFrame);
      animFrame = null;
      clearTimeout(autoTimer);
      clearTimeout(hideUITimer);
    }
  });

})();
