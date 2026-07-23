/**
 * 诂论 Gulun — Lenis 平滑滚动 + 滚动驱动动画
 * 参考: Apple, Awwwards 等网站的滚动体验最佳实践
 */
(function(){
'use strict';

/* ================================================================
   Lenis 平滑滚动引擎（内联精简版）
   基于 @studio-freight/lenis 核心逻辑重写
   ================================================================ */
var Lenis = (function() {
  function __lenis(opts) {
    opts = opts || {};
    this.wrapper = opts.wrapper || window;
    this.content = opts.content || document.documentElement;
    this.duration = opts.duration || 1.2;
    this.easing = opts.easing || function(t) { return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; }; // easeInOutCubic
    this.direction = opts.direction || 'vertical';
    this.smoothWheel = opts.smoothWheel !== false;
    this.smoothTouch = opts.smoothTouch || false;
    this.lerp = opts.lerp || 0.1;
    this.infinite = opts.infinite || false;

    // State
    this.targetScroll = 0;
    this.animatedScroll = 0;
    this.velocity = 0;
    this.isStopped = false;
    this.isLocked = false;
    this.lastTouchY = 0;
    this.maxScroll = 0;

    this._onRaf = this._onRaf.bind(this);
    this._onVirtualScroll = this._onVirtualScroll.bind(this);
    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onResize = this._onResize.bind(this);

    this._init();
    return this;
  }

  __lenis.prototype._init = function() {
    this._updateMaxScroll();
    this._bindEvents();
    this._startRaf();
  };

  __lenis.prototype._updateMaxScroll = function() {
    this.maxScroll = Math.max(0, document.body.scrollHeight - window.innerHeight);
    if (this.animatedScroll > this.maxScroll) {
      this.targetScroll = this.animatedScroll = this.maxScroll;
    }
  };

  __lenis.prototype._bindEvents = function() {
    window.addEventListener('wheel', this._onVirtualScroll, { passive: false });
    window.addEventListener('touchstart', this._onTouchStart, { passive: false });
    window.addEventListener('touchmove', this._onTouchMove, { passive: false });
    window.addEventListener('resize', this._onResize);
    // Observe DOM changes to update maxScroll
    if (window.ResizeObserver) {
      var self = this;
      this._ro = new ResizeObserver(function() { self._updateMaxScroll(); });
      this._ro.observe(document.body);
    }
  };

  __lenis.prototype._unbindEvents = function() {
    window.removeEventListener('wheel', this._onVirtualScroll);
    window.removeEventListener('touchstart', this._onTouchStart);
    window.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('resize', this._onResize);
    if (this._ro) this._ro.disconnect();
  };

  __lenis.prototype._onVirtualScroll = function(e) {
    if (this.isLocked) return;
    if (e.ctrlKey || e.metaKey) return; // allow pinch zoom

    var deltaY = e.deltaY;
    // Normalize scroll delta across browsers
    if (e.deltaMode === 1) deltaY *= 40; // LINE mode
    else if (e.deltaMode === 2) deltaY *= 800; // PAGE mode

    // Adaptive scroll multiplier based on velocity
    var absDelta = Math.abs(deltaY);
    var multiplier = 1;
    if (absDelta > 100) multiplier = 1.5;
    else if (absDelta < 20) multiplier = 0.8;

    this.targetScroll += deltaY * multiplier;
    this.targetScroll = Math.max(0, Math.min(this.targetScroll, this.maxScroll));

    if (this.smoothWheel) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  __lenis.prototype._onTouchStart = function(e) {
    this.lastTouchY = e.touches ? e.touches[0].clientY : e.clientY;
  };

  __lenis.prototype._onTouchMove = function(e) {
    if (this.isLocked) return;
    var touchY = e.touches ? e.touches[0].clientY : e.clientY;
    var deltaY = this.lastTouchY - touchY;
    this.lastTouchY = touchY;
    this.targetScroll += deltaY * 1.2;
    this.targetScroll = Math.max(0, Math.min(this.targetScroll, this.maxScroll));
    if (this.smoothTouch) {
      e.preventDefault();
    }
  };

  __lenis.prototype._onResize = function() {
    this._updateMaxScroll();
  };

  __lenis.prototype._onRaf = function(time) {
    if (this.isStopped) {
      this._rafId = requestAnimationFrame(this._onRaf);
      return;
    }

    // Lerp towards target
    var diff = this.targetScroll - this.animatedScroll;
    this.velocity = diff * 0.15; // for parallax use
    this.animatedScroll += diff * this.lerp;

    // Snap if very close
    if (Math.abs(diff) < 0.08) {
      this.animatedScroll = this.targetScroll;
      this.velocity = 0;
    }

    // Apply scroll to wrapper
    this.wrapper.scrollTo(0, this.animatedScroll);

    // Dispatch scroll event for other listeners
    if (this._lastEmitted !== Math.round(this.animatedScroll)) {
      this._lastEmitted = Math.round(this.animatedScroll);
    }

    this._rafId = requestAnimationFrame(this._onRaf);
  };

  __lenis.prototype._startRaf = function() {
    this._rafId = requestAnimationFrame(this._onRaf);
  };

  __lenis.prototype.stop = function() {
    this.isStopped = true;
  };

  __lenis.prototype.start = function() {
    this.isStopped = false;
  };

  __lenis.prototype.scrollTo = function(target, opts) {
    opts = opts || {};
    this.targetScroll = Math.max(0, Math.min(target, this.maxScroll));
    if (opts.immediate) {
      this.animatedScroll = this.targetScroll;
    }
  };

  __lenis.prototype.destroy = function() {
    this.stop();
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._unbindEvents();
  };

  __lenis.prototype.lock = function() { this.isLocked = true; };
  __lenis.prototype.unlock = function() { this.isLocked = false; };

  return __lenis;
})();

/* ================================================================
   初始化 Lenis
   ================================================================ */
var lenis = new Lenis({
  duration: 1.2,
  lerp: 0.08,       // 平滑系数，越小越丝滑
  smoothWheel: true,
  smoothTouch: false // 移动端保持原生滚动
});

// Expose to window for external use
window.__lenis = lenis;

// 给 html 添加 lenis class
document.documentElement.classList.add('lenis', 'lenis-smooth');

/* ================================================================
   滚动驱动动画引擎
   ================================================================ */

// --- Parallax elements (data-parallax-speed) ---
var parallaxEls = [];
function collectParallaxEls() {
  parallaxEls = [];
  var els = document.querySelectorAll('[data-parallax-speed]');
  for (var i = 0; i < els.length; i++) {
    parallaxEls.push({
      el: els[i],
      speed: parseFloat(els[i].getAttribute('data-parallax-speed')) || 0.5
    });
  }
}

function updateParallax() {
  for (var i = 0; i < parallaxEls.length; i++) {
    var p = parallaxEls[i];
    var rect = p.el.getBoundingClientRect();
    var center = rect.top + rect.height / 2;
    var vh = window.innerHeight;
    // Only process visible elements
    if (rect.bottom < -200 || rect.top > vh + 200) continue;

    var progress = (center - vh / 2) / (vh / 2); // -1 to 1
    var offset = progress * 60 * p.speed;
    p.el.style.transform = 'translateY(' + offset + 'px) translateZ(0)';
  }
}

// --- Reveal elements on scroll (data-reveal) ---
function initScrollReveal() {
  var reveals = document.querySelectorAll('[data-reveal]');
  if (!reveals.length) return;

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        var el = entry.target;
        var delay = el.getAttribute('data-reveal-delay') || 0;
        setTimeout(function() {
          el.classList.add('revealed');
        }, delay);
        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  reveals.forEach(function(el) {
    observer.observe(el);
  });
}

// --- Magnetic hover on poem cards ---
function initMagneticHover() {
  var cards = document.querySelectorAll('[data-magnetic]');
  cards.forEach(function(card) {
    card.addEventListener('mousemove', function(e) {
      var rect = card.getBoundingClientRect();
      var x = e.clientX - rect.left - rect.width / 2;
      var y = e.clientY - rect.top - rect.height / 2;
      var strength = parseFloat(card.getAttribute('data-magnetic')) || 8;
      card.style.transform = 'perspective(600px) rotateY(' + (x / rect.width * strength) + 'deg) rotateX(' + (-y / rect.height * strength) + 'deg) translateY(-2px)';
    });
    card.addEventListener('mouseleave', function() {
      card.style.transform = 'perspective(600px) rotateY(0deg) rotateX(0deg) translateY(0)';
    });
  });
}

// --- Counter animation ---
function animateCounters() {
  var counters = document.querySelectorAll('[data-count]');
  counters.forEach(function(counter) {
    var target = parseInt(counter.getAttribute('data-count'));
    var duration = parseInt(counter.getAttribute('data-count-duration')) || 1500;
    var start = 0;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      // easeOutExpo
      var eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      counter.textContent = Math.floor(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        counter.textContent = target;
      }
    }

    var obs = new IntersectionObserver(function(entries) {
      if (entries[0].isIntersecting) {
        requestAnimationFrame(step);
        obs.unobserve(counter);
      }
    }, { threshold: 0.5 });
    obs.observe(counter);
  });
}

// --- Float animation on scroll (subtle floating) ---
function updateFloatElements() {
  var floats = document.querySelectorAll('[data-float]');
  var scrollY = window.scrollY;
  floats.forEach(function(el) {
    var speed = parseFloat(el.getAttribute('data-float')) || 0.5;
    var offset = Math.sin(scrollY * 0.002 + parseFloat(el.getAttribute('data-float-phase') || 0)) * 15 * speed;
    el.style.transform = 'translateY(' + offset + 'px)';
  });
}

/* ================================================================
   全局动画循环（RAF）
   ================================================================ */
var rafTicking = false;
function globalTick() {
  updateParallax();
  if (!rafTicking) {
    rafTicking = true;
    requestAnimationFrame(function() {
      rafTicking = false;
    });
  }
}

// Hook into Lenis scroll position changes
var origOnRaf = lenis._onRaf;
lenis._onRaf = function(time) {
  origOnRaf.call(lenis, time);
  globalTick();
};

/* ================================================================
   页面切换过渡增强
   ================================================================ */

// 监听 hash 变化做过渡
var transitioning = false;
var origRoute = (window.Router && window.Router.route) ? window.Router.route.bind(window.Router) : null;

function enhancePageTransitions() {
  // 页面切换时滚动到顶部
  window.addEventListener('hashchange', function() {
    if (!transitioning) {
      transitioning = true;
      // 延迟让 DOM 更新
      setTimeout(function() {
        lenis.scrollTo(0, { immediate: true });
        collectParallaxEls();
        initScrollReveal();
        initMagneticHover();
        animateCounters();
        transitioning = false;
      }, 150);
    }
  });
}

/* ================================================================
   Navigation scroll shadow
   ================================================================ */
function updateNavShadow() {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var scrollY = lenis ? lenis.animatedScroll : window.scrollY;
  if (scrollY > 10) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
}

// Override to include Lenis scroll
var origTick = globalTick;
globalTick = function() {
  origTick();
  updateNavShadow();
};

/* ================================================================
   init
   ================================================================ */
function init() {
  collectParallaxEls();
  initScrollReveal();
  initMagneticHover();
  animateCounters();
  enhancePageTransitions();
  updateNavShadow();

  // 在每次 DOM 变化后重新收集元素
  if (window.MutationObserver) {
    var mo = new MutationObserver(function() {
      setTimeout(function() {
        collectParallaxEls();
        initScrollReveal();
        initMagneticHover();
      }, 200);
    });
    mo.observe(document.getElementById('app') || document.body, {
      childList: true,
      subtree: true
    });
  }
}

// 在 DOM 就绪后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// 暴露公共 API
window.LenisScroll = {
  lenis: lenis,
  refresh: function() {
    lenis._updateMaxScroll();
    collectParallaxEls();
    initScrollReveal();
    initMagneticHover();
  },
  scrollTo: function(target, immediate) {
    lenis.scrollTo(target, { immediate: !!immediate });
  },
  lock: function() { lenis.lock(); },
  unlock: function() { lenis.unlock(); }
};

})();
