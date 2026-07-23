/**
 * 诂论 Gulun — AI 赋诗生成器
 * 输入意象与情感，调用 AI API 生成中国古典诗词
 */
(function() {
  'use strict';
  var loadConfig = window.Gulun.loadConfig;
  var escHtml = window.Gulun.escHtml;

  /* ========== 默认配置 ========== */
  var DEFAULT_CONFIG = {
    endpoint: 'https://api.deepseek.com/v1/chat/completions',
    model: 'deepseek-chat',
    apiKey: ''
  };

  var IMAGERY_SUGGESTIONS = [
    '明月','江水','孤舟','落花','秋风','远山','归雁','残阳',
    '烟雨','寒梅','竹林','清泉','古道','长亭','暮云','霜钟',
    '垂柳','渔火','雪山','松风','鹤影','星河','扁舟','黄叶',
    '春草','夜雨','晓风','残烛','断桥','寒鸦','暮鼓','晨钟'
  ];

  var EMOTIONS = [
    { key: 'haofang', label: '豪放', desc: '气势磅礴，意气风发' },
    { key: 'wanyue', label: '婉约', desc: '含蓄柔美，细腻深婉' },
    { key: 'beishang', label: '悲伤', desc: '沉痛哀婉，悲从中来' },
    { key: 'xiyue', label: '喜悦', desc: '欢欣明快，心旷神怡' },
    { key: 'sixiang', label: '思乡', desc: '羁旅漂泊，望断天涯' },
    { key: 'xianshi', label: '闲适', desc: '悠然自得，山水田园' },
    { key: 'aiguo', label: '爱国', desc: '忧国忧民，壮怀激烈' },
    { key: 'zheli', label: '哲理', desc: '人生感悟，禅意深远' }
  ];

  var STYLES = [
    { key: 'wuyan_jueju', label: '五言绝句', hint: '四句，每句五字' },
    { key: 'qiyan_jueju', label: '七言绝句', hint: '四句，每句七字' },
    { key: 'wuyan_lvshi', label: '五言律诗', hint: '八句，每句五字' },
    { key: 'qiyan_lvshi', label: '七言律诗', hint: '八句，每句七字' },
    { key: 'ci', label: '词', hint: '宋词风格，有词牌名' },
    { key: 'any', label: '不限', hint: 'AI 自行选择最佳形式' }
  ];

  var POET_STYLES = [
    { key: 'any', label: '不限', desc: 'AI 自由发挥', icon: '🎭' },
    { key: 'libai', label: '李白', desc: '豪放飘逸，想象奇绝', icon: '🍷' },
    { key: 'dufu', label: '杜甫', desc: '沉郁顿挫，忧国忧民', icon: '🏔️' },
    { key: 'wangwei', label: '王维', desc: '诗中有画，禅意空灵', icon: '🖌️' },
    { key: 'baijuyi', label: '白居易', desc: '平易流畅，通俗深远', icon: '🌸' },
    { key: 'lishangyin', label: '李商隐', desc: '含蓄隐晦，辞藻华美', icon: '🦋' },
    { key: 'su-shi', label: '苏轼', desc: '豪迈旷达，哲理深邃', icon: '🌊' },
    { key: 'liqingzhao', label: '李清照', desc: '婉约细腻，情深意切', icon: '🍂' },
    { key: 'taoyuanming', label: '陶渊明', desc: '田园隐逸，淡泊自然', icon: '🌿' }
  ];

  /* ========== 配置管理 ========== */

  function saveConfig(config) {
    try {
      localStorage.setItem('gulun_ai_config', JSON.stringify(config));
    } catch (e) { /* ignore */ }
  }

  /* ========== 渲染页面 ========== */
  window.renderAIGenerator = function() {
    var config = loadConfig();
    var app = document.getElementById('app');
    app.innerHTML = '';

    app.appendChild(window.Gulun.Nav('ai-generator'));
    app.appendChild(createPage(config));
    app.appendChild(window.Gulun.Footer());
    bindEvents(config);
  };

  function createNav() {
    var nav = document.createElement('nav');
    nav.className = 'nav';
    nav.innerHTML = ''
      + '<div class="nav-inner">'
      + '  <a href="#home" class="nav-brand">诂论<sup>Gulun</sup></a>'
      + '  <a href="#immersion" class="nav-immersion-link" title="沉浸式诗词体验">✨ 诗境</a>'+ '  <ul class="nav-links">'
      + '    <li><a href="#home">诗海寻珍</a></li>'
      + '    <li><a href="#ai-generator" class="active">AI赋诗</a></li>'
      + '    <li><a href="#couplet">楹联</a></li>'
      + '    <li><a href="#poet-map">诗人行迹</a></li>'
      + '    <li><a href="#poet-network">诗云星图</a></li>'
      + '    <li><a href="#poetry-history">诗词源流</a></li>'
      + '    <li><a href="#community">诗词社区</a></li>'
      + '    <li><a href="#about">关于诂论</a></li>'
      + '  </ul>'
      + '  <button class="theme-toggle" id="theme-toggle" title="切换暗色模式" aria-label="切换暗色模式">🌙</button>'
      + '</div>';

    // 暗色模式切换
    setTimeout(function() {
      var themeToggle = document.getElementById('theme-toggle');
      if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
        updateThemeIcon();
      }
    }, 0);

    return nav;
  }

  function toggleTheme() {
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
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var isDark = document.body.getAttribute('data-theme') === 'dark';
    btn.textContent = isDark ? '☀️' : '🌙';
    btn.title = isDark ? '切换亮色模式' : '切换暗色模式';
  }

  function createFooter() {
    var f = document.createElement('footer');
    f.className = 'footer';
    f.innerHTML = ''
      + '<div class="footer-brand">诂论 Gulun</div>'
      + '<ul class="footer-links">'
      + '  <li><a href="#home">诗海寻珍</a></li>'
      + '  <li><a href="#ai-generator">AI赋诗</a></li>'
      + '  <li><a href="#couplet">楹联</a></li>'
      + '  <li><a href="#poet-map">诗人行迹</a></li>'
      + '  <li><a href="#poet-network">诗云星图</a></li>'
      + '  <li><a href="#poetry-history">诗词源流</a></li>'
      + '  <li><a href="#community">诗词社区</a></li>'
      + '  <li><a href="#about">关于诂论</a></li>'
      + '</ul>'
      + '<p class="footer-copy">© 2026 诂论 Gulun · AI 赋诗由 DeepSeek / OpenAI 驱动</p>';
    return f;
  }

  function createPage(config) {
    var section = document.createElement('section');
    section.className = 'ai-section';

    // 选取意象标签
    var imageryTagsHtml = IMAGERY_SUGGESTIONS.map(function(img) {
      return '<span class="ai-imagery-tag" data-imagery="' + img + '">' + img + '</span>';
    }).join('');

    // 情感选择
    var emotionRadiosHtml = EMOTIONS.map(function(em) {
      return ''
        + '<label class="ai-emotion-chip" data-emotion="' + em.key + '">'
        + '  <input type="radio" name="ai-emotion" value="' + em.key + '">'
        + '  <span class="ai-emotion-label">' + em.label + '</span>'
        + '  <span class="ai-emotion-desc">' + em.desc + '</span>'
        + '</label>';
    }).join('');

    // 诗人风格选择
    var poetRadiosHtml = POET_STYLES.map(function(pt, i) {
      var checked = i === 0 ? ' checked' : '';
      return ''
        + '<label class="ai-poet-chip" data-poet="' + pt.key + '">'
        + '  <input type="radio" name="ai-poet" value="' + pt.key + '"' + checked + '>'
        + '  <span class="ai-poet-icon">' + pt.icon + '</span>'
        + '  <span class="ai-poet-label">' + pt.label + '</span>'
        + '  <span class="ai-poet-desc">' + pt.desc + '</span>'
        + '</label>';
    }).join('');

    // 诗体选择
    var styleRadiosHtml = STYLES.map(function(st, i) {
      var checked = i === STYLES.length - 1 ? ' checked' : '';
      return ''
        + '<label class="ai-style-chip" data-style="' + st.key + '">'
        + '  <input type="radio" name="ai-style" value="' + st.key + '"' + checked + '>'
        + '  <span class="ai-style-label">' + st.label + '</span>'
        + '  <span class="ai-style-hint">' + st.hint + '</span>'
        + '</label>';
    }).join('');

    var hasKey = config.apiKey && config.apiKey.length > 10;

    section.innerHTML = ''
      + '<div class="ai-container">'
      // Header
      + '  <div class="ai-header">'
      + '    <h1 class="ai-title">AI 赋诗</h1>'
      + '    <p class="ai-subtitle">以意象为墨，情感为韵，AI 为你即兴赋诗</p>'
      + '  </div>'

      // 步骤1: 意象输入
      + '  <div class="ai-card">'
      + '    <div class="ai-card-header">'
      + '      <span class="ai-step">①</span>'
      + '      <span class="ai-card-title">选择意象 Imagery</span>'
      + '    </div>'
      + '    <p class="ai-card-desc">选择或输入你想融入诗中的意象，可多选</p>'
      + '    <div class="ai-imagery-selected" id="ai-selected-tags"></div>'
      + '    <div class="ai-imagery-suggestions">' + imageryTagsHtml + '</div>'
      + '    <div class="ai-custom-input-wrap">'
      + '      <input type="text" class="ai-custom-input" id="ai-custom-imagery" placeholder="输入自定义意象，按回车添加…">'
      + '    </div>'
      + '  </div>'

      // 步骤2: 情感
      + '  <div class="ai-card">'
      + '    <div class="ai-card-header">'
      + '      <span class="ai-step">②</span>'
      + '      <span class="ai-card-title">选择情感基调 Emotion</span>'
      + '    </div>'
      + '    <p class="ai-card-desc">决定诗词的整体情绪氛围</p>'
      + '    <div class="ai-emotion-grid">' + emotionRadiosHtml + '</div>'
      + '  </div>'

      // 步骤3: 诗人风格
      + '  <div class="ai-card">'
      + '    <div class="ai-card-header">'
      + '      <span class="ai-step">③</span>'
      + '      <span class="ai-card-title">选择诗人笔风 Poet Style</span>'
      + '    </div>'
      + '    <p class="ai-card-desc">学习特定诗人的风格与气韵</p>'
      + '    <div class="ai-poet-grid">' + poetRadiosHtml + '</div>'
      + '  </div>'

      // 步骤4: 诗体
      + '  <div class="ai-card">'
      + '    <div class="ai-card-header">'
      + '      <span class="ai-step">④</span>'
      + '      <span class="ai-card-title">选择诗体 Style</span>'
      + '    </div>'
      + '    <p class="ai-card-desc">决定诗词的格律形式</p>'
      + '    <div class="ai-style-grid">' + styleRadiosHtml + '</div>'
      + '  </div>'

      // 生成按钮
      + '  <div class="ai-generate-wrap">'
      + '    <button class="ai-generate-btn" id="ai-generate-btn">'
      + '      <span class="ai-btn-icon">🪄</span>'
      + '      <span>生成诗词</span>'
      + '    </button>'
      + '  </div>'

      // 结果区域
      + '  <div class="ai-result" id="ai-result" style="display:none">'
      + '    <div class="ai-result-header">'
      + '      <span class="ai-result-badge">AI 生成</span>'
      + '      <div class="ai-result-actions">'
      + '        <button class="ai-action-btn" id="ai-copy-btn" title="复制诗词">📋 复制</button>'
      + '        <button class="ai-action-btn" id="ai-retry-btn" title="重新生成">🔄 重试</button>'
      + '      </div>'
      + '    </div>'
      + '    <div class="ai-poem-display" id="ai-poem-display"></div>'
      + '  </div>'

      // 加载状态
      + '  <div class="ai-loading" id="ai-loading" style="display:none">'
      + '    <div class="ai-loading-spinner"></div>'
      + '    <p class="ai-loading-text">AI 正在构思诗词中…</p>'
      + '    <p class="ai-loading-sub">这可能需要 5-15 秒</p>'
      + '  </div>'

      // 历史记录
      + '  <div class="ai-history" id="ai-history">'
      + '    <div class="ai-history-header">'
      + '      <h3>📝 生成历史</h3>'
      + '      <button class="ai-history-clear-btn" id="ai-history-clear" title="清空历史">清空</button>'
      + '    </div>'
      + '    <div class="ai-history-list" id="ai-history-list"></div>'
      + '  </div>'

      // API 设置区域
      + '  <div class="ai-settings" id="ai-settings">'
      + '    <div class="ai-settings-header" id="ai-settings-toggle">'
      + '      <span>⚙️ API 设置</span>'
      + '      <span class="ai-settings-arrow">▼</span>'
      + '    </div>'
      + '    <div class="ai-settings-body" id="ai-settings-body" style="display:none">'
      + '      <div class="ai-settings-info">'
      + '        <p>诂论 AI 赋诗使用 OpenAI 兼容 API。推荐使用 <strong>DeepSeek</strong>（国内可用，中文极佳，价格低廉）。'
      + '        <a href="https://platform.deepseek.com/" target="_blank">获取 DeepSeek API Key →</a></p>'
      + '      </div>'
      + '      <div class="ai-field">'
      + '        <label class="ai-label">API Key</label>'
      + '        <input type="password" class="ai-input" id="ai-apikey" placeholder="sk-…" value="' + escAttr(config.apiKey) + '">'
      + '      </div>'
      + '      <div class="ai-field">'
      + '        <label class="ai-label">API Endpoint</label>'
      + '        <input type="text" class="ai-input" id="ai-endpoint" placeholder="https://api.deepseek.com/v1/chat/completions" value="' + escAttr(config.endpoint) + '">'
      + '      </div>'
      + '      <div class="ai-field">'
      + '        <label class="ai-label">Model</label>'
      + '        <input type="text" class="ai-input" id="ai-model" placeholder="deepseek-chat" value="' + escAttr(config.model) + '">'
      + '      </div>'
      + '      <button class="ai-save-btn" id="ai-save-config">保存配置</button>'
      + '      <p class="ai-settings-note">配置保存在浏览器本地，不会上传到任何服务器。</p>'
      + '    </div>'
      + (hasKey ? '' : '    <div class="ai-key-warning" id="ai-key-warning">⚠️ 请先配置 API Key 再生成诗词</div>')
      + '  </div>'

      + '</div>'; // ai-container

    return section;
  }

  function escAttr(str) {
    return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ========== 事件绑定 ========== */
  function bindEvents(config) {
    var selectedImageries = [];

    // 意象标签点击
    var tags = document.querySelectorAll('.ai-imagery-tag');
    tags.forEach(function(tag) {
      tag.addEventListener('click', function() {
        var img = this.getAttribute('data-imagery');
        if (selectedImageries.indexOf(img) >= 0) {
          selectedImageries = selectedImageries.filter(function(i) { return i !== img; });
          this.classList.remove('active');
        } else {
          if (selectedImageries.length < 8) {
            selectedImageries.push(img);
            this.classList.add('active');
          }
        }
        updateSelectedTags();
      });
    });

    // 自定义意象输入
    var customInput = document.getElementById('ai-custom-imagery');
    if (customInput) {
      customInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          var val = this.value.trim();
          if (val && selectedImageries.indexOf(val) < 0 && selectedImageries.length < 8) {
            selectedImageries.push(val);
            this.value = '';
            updateSelectedTags();
          }
        }
      });
    }

    function updateSelectedTags() {
      var container = document.getElementById('ai-selected-tags');
      if (!container) return;
      if (selectedImageries.length === 0) {
        container.innerHTML = '<span class="ai-no-selection">尚未选择意象</span>';
      } else {
        container.innerHTML = selectedImageries.map(function(img) {
          return '<span class="ai-selected-tag">' + escHtml(img) + '<button class="ai-tag-remove" data-imagery="' + escAttr(img) + '">×</button></span>';
        }).join('');
        // 绑定移除按钮
        container.querySelectorAll('.ai-tag-remove').forEach(function(btn) {
          btn.addEventListener('click', function(e) {
            e.stopPropagation();
            var img = this.getAttribute('data-imagery');
            selectedImageries = selectedImageries.filter(function(i) { return i !== img; });
            // 同步取消建议区标签高亮
            document.querySelectorAll('.ai-imagery-tag').forEach(function(t) {
              if (t.getAttribute('data-imagery') === img) t.classList.remove('active');
            });
            updateSelectedTags();
          });
        });
      }
    }

    // 情感/诗体 chip 选中样式
    document.querySelectorAll('.ai-emotion-chip input').forEach(function(radio) {
      radio.addEventListener('change', function() {
        document.querySelectorAll('.ai-emotion-chip').forEach(function(c) { c.classList.remove('checked'); });
        if (this.checked) this.closest('.ai-emotion-chip').classList.add('checked');
      });
    });
    document.querySelectorAll('.ai-style-chip input').forEach(function(radio) {
      radio.addEventListener('change', function() {
        document.querySelectorAll('.ai-style-chip').forEach(function(c) { c.classList.remove('checked'); });
        if (this.checked) this.closest('.ai-style-chip').classList.add('checked');
      });
    });
    document.querySelectorAll('.ai-poet-chip input').forEach(function(radio) {
      radio.addEventListener('change', function() {
        document.querySelectorAll('.ai-poet-chip').forEach(function(c) { c.classList.remove('checked'); });
        if (this.checked) this.closest('.ai-poet-chip').classList.add('checked');
      });
    });

    // 生成按钮
    var genBtn = document.getElementById('ai-generate-btn');
    if (genBtn) {
      genBtn.addEventListener('click', function() {
        handleGenerate(selectedImageries);
      });
    }

    // API 设置折叠
    var settingsToggle = document.getElementById('ai-settings-toggle');
    var settingsBody = document.getElementById('ai-settings-body');
    if (settingsToggle && settingsBody) {
      settingsToggle.addEventListener('click', function() {
        var isOpen = settingsBody.style.display !== 'none';
        settingsBody.style.display = isOpen ? 'none' : 'block';
        settingsToggle.querySelector('.ai-settings-arrow').textContent = isOpen ? '▼' : '▲';
      });
    }

    // 保存配置
    var saveBtn = document.getElementById('ai-save-config');
    if (saveBtn) {
      saveBtn.addEventListener('click', function() {
        var newConfig = {
          apiKey: document.getElementById('ai-apikey').value.trim(),
          endpoint: document.getElementById('ai-endpoint').value.trim(),
          model: document.getElementById('ai-model').value.trim()
        };
        saveConfig(newConfig);
        var warning = document.getElementById('ai-key-warning');
        if (warning) {
          warning.style.display = (newConfig.apiKey.length > 10) ? 'none' : '';
        }
        showToast('配置已保存 ✓');
      });
    }

    // 复制按钮
    var copyBtn = document.getElementById('ai-copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function() {
        var poemDiv = document.getElementById('ai-poem-display');
        if (!poemDiv) return;
        var text = poemDiv.innerText;
        navigator.clipboard.writeText(text).then(function() {
          showToast('诗词已复制到剪贴板 ✓');
        }).catch(function() {
          showToast('复制失败，请手动选择复制');
        });
      });
    }

    // 重试按钮
    var retryBtn = document.getElementById('ai-retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', function() {
        handleGenerate(selectedImageries);
      });
    }

    // 历史记录清空按钮
    var clearHistoryBtn = document.getElementById('ai-history-clear');
    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener('click', clearAllHistory);
    }

    // 渲染历史列表
    renderHistoryList();
  }

  /* ========== 调用 AI API ========== */
  function handleGenerate(imageries) {
    var config = loadConfig();

    if (!config.apiKey || config.apiKey.length < 10) {
      var settingsBody = document.getElementById('ai-settings-body');
      if (settingsBody) settingsBody.style.display = 'block';
      var apikeyInput = document.getElementById('ai-apikey');
      if (apikeyInput) apikeyInput.focus();
      showToast('请先配置 API Key ⚠️');
      return;
    }

    if (imageries.length === 0) {
      showToast('请至少选择一个意象 ⚠️');
      return;
    }

    // 获取情感
    var emotionRadio = document.querySelector('input[name="ai-emotion"]:checked');
    var emotion = emotionRadio ? emotionRadio.value : null;
    if (!emotion) {
      showToast('请选择情感基调 ⚠️');
      return;
    }
    var emotionLabel = document.querySelector('input[name="ai-emotion"]:checked + .ai-emotion-label');
    var emotionText = emotionLabel ? emotionLabel.textContent : emotion;

    // 获取诗人风格
    var poetRadio = document.querySelector('input[name="ai-poet"]:checked');
    var poetStyle = poetRadio ? poetRadio.value : 'any';
    var poetLabel = document.querySelector('input[name="ai-poet"]:checked + .ai-poet-icon');
    var poetData = null;
    if (poetStyle !== 'any') {
      poetData = POET_STYLES.find(function(p) { return p.key === poetStyle; });
    }

    // 获取诗体
    var styleRadio = document.querySelector('input[name="ai-style"]:checked');
    var style = styleRadio ? styleRadio.value : 'any';
    var styleLabel = document.querySelector('input[name="ai-style"]:checked + .ai-style-label');
    var styleText = styleLabel ? styleLabel.textContent : '不限';

    // 显示加载
    var loadingEl = document.getElementById('ai-loading');
    var resultEl = document.getElementById('ai-result');
    var genBtn = document.getElementById('ai-generate-btn');
    if (loadingEl) loadingEl.style.display = '';
    if (resultEl) resultEl.style.display = 'none';
    if (genBtn) genBtn.disabled = true;

    // 构建系统提示词（大幅优化）
    var imageryList = imageries.join('、');

    var poetGuidance = '';
    if (poetData) {
      poetGuidance = '\n【重要：诗人风格要求】请模仿' + poetData.label + '的诗风创作——' + poetData.desc + '。'
        + '你需要深入理解该诗人的用词习惯、意象偏好、情感表达方式和整体气韵，让诗词读起来就像该诗人亲笔所作。';
    }

    var systemPrompt = '你是一位精通中国古典诗词的诗人、学者与翻译家。你的任务是根据用户指定的意象、情感、诗体和诗人风格，创作一首高质量的中国古典诗词，并提供典雅优美的英文翻译与中文赏析。'
      + '\n\n【诗词创作要求】'
      + '\n1. 格律严谨：严格遵循指定的诗体格式。五言/七言绝句必须4句，五言/七言律诗必须8句（含颔联、颈联对仗），词需标注词牌名并符合该词牌的句式和平仄。'
      + '\n2. 意象鲜明：将用户指定的意象自然融入诗词中，意象之间要有内在关联，不可生硬堆砌。每个意象都要为整体意境服务。'
      + '\n3. 情感真挚：诗词的情感表达要细腻动人，避免空洞的口号式表达。通过具体的景物描写来传达情感（借景抒情、托物言志）。'
      + '\n4. 语言优美：用词典雅精准，适当使用修辞手法（比喻、拟人、对偶、用典），让诗词具有古典韵味。避免使用现代词汇或过于白话的表达。'
      + '\n5. 整体统一：诗词的意象、情感、语言风格要协调统一，形成一个完整的艺术境界。'
      + poetGuidance
      + '\n\n【英文翻译要求】'
      + '\n1. 参考许渊冲先生的"意美、音美、形美"三美原则。'
      + '\n2. 保留原诗的核心意象和意境，不要逐字死译，要传达诗的精神。'
      + '\n3. 英文需有诗歌的节奏感和韵律美，尽量押韵或使用无韵诗（blank verse）。'
      + '\n4. 每行英文大致对应中文原句，便于对照阅读。'
      + '\n5. translatorNote 用英文写一句简短的翻译策略说明（如：Uses free verse to capture the ethereal mood）。'
      + '\n\n【赏析要求】'
      + '\n1. analysis 用中文写120-200字的赏析。'
      + '\n2. 赏析要具体：点名使用了哪些意象、意象之间如何组合、表达了什么情感、运用了什么手法。'
      + '\n3. 如果有模仿特定诗人风格，请在赏析中指出风格传承关系。'
      + '\n4. 避免空洞的套话（如"意境深远""语言优美"），要具体分析。'
      + '\n\n【输出格式】只返回一个 JSON 对象，格式如下（不要包含```json```标记，只返回纯JSON）：'
      + '\n{"title":"诗题","titleEn":"English Title","poem":"诗词正文，每句换行，不加注释","translation":"英文翻译，每行对应中文，换行分隔","translatorNote":"One English sentence explaining the translation approach","analysis":"120-200字中文赏析"}';

    var userPrompt = '请创作一首中国古典诗词。\n'
      + '意象：' + imageryList + '\n'
      + '情感基调：' + emotionText + '\n'
      + (poetData ? '诗人风格：模仿' + poetData.label + '（' + poetData.desc + '）\n' : '')
      + '诗体：' + styleText + '\n'
      + '请直接返回 JSON，不要有其他内容。';

    // 保存生成参数（用于结果展示）
    var genParams = {
      imageries: imageries,
      emotion: emotionText,
      poetStyle: poetData ? poetData.label : '不限',
      style: styleText
    };

    // 调用 API
    callAI(config, systemPrompt, userPrompt)
      .then(function(result) {
        if (loadingEl) loadingEl.style.display = 'none';
        if (genBtn) genBtn.disabled = false;

        if (result) {
          if (resultEl) resultEl.style.display = '';
          // 附加生成参数
          result._genParams = genParams;
          displayResult(result);
          // 保存到历史
          saveToHistory(result, genParams);
        } else {
          showToast('生成失败，请检查 API 配置后重试 ⚠️');
        }
      })
      .catch(function(err) {
        if (loadingEl) loadingEl.style.display = 'none';
        if (genBtn) genBtn.disabled = false;
        console.error('AI Poem Generation Error:', err);
        showToast('生成出错：' + (err.message || '网络错误') + ' ⚠️');
      });
  }

  function callAI(config, systemPrompt, userPrompt) {
    // 构建请求体（不使用 response_format，改为在 prompt 中要求 JSON，兼容更多 API）
    var body = {
      model: config.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.85,
      max_tokens: 2500
    };

    // DeepSeek / OpenAI 兼容的 response_format
    if (config.model.indexOf('deepseek') >= 0) {
      body.response_format = { type: 'json_object' };
    }

    return fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + config.apiKey
      },
      body: JSON.stringify(body)
    })
    .then(function(res) {
      if (!res.ok) {
        return res.text().then(function(body) {
          var msg;
          try {
            var err = JSON.parse(body);
            msg = err.error && err.error.message ? err.error.message : body;
          } catch (e) {
            msg = body.slice(0, 200);
          }
          throw new Error(msg);
        });
      }
      return res.json();
    })
    .then(function(data) {
      var content = data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : null;
      if (!content) throw new Error('API 返回格式异常');

      // 增强的 JSON 解析
      return parseAIJson(content);
    });
  }

  /* ========== 增强的 JSON 解析 ========== */
  function parseAIJson(content) {
    // 1. 尝试直接解析
    try {
      return JSON.parse(content.trim());
    } catch (e) { /* continue */ }

    // 2. 清理 markdown 代码块
    var cleaned = content
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/g, '')
      .trim();

    // 尝试找到 JSON 对象的起始和结束
    var startIdx = cleaned.indexOf('{');
    var endIdx = cleaned.lastIndexOf('}');
    if (startIdx >= 0 && endIdx > startIdx) {
      try {
        return JSON.parse(cleaned.slice(startIdx, endIdx + 1));
      } catch (e) { /* continue */ }
    }

    // 3. 尝试修复常见 JSON 错误
    try {
      var fixed = cleaned
        .slice(startIdx >= 0 ? startIdx : 0, endIdx >= 0 ? endIdx + 1 : cleaned.length)
        .replace(/,\s*}/g, '}')       // 移除尾部多余逗号
        .replace(/,\s*]/g, ']')       // 移除数组尾部多余逗号
        .replace(/\n/g, '\\n')        // 转义换行符
        .replace(/\r/g, '')
        .replace(/\\n\s*"/g, '\\n"')  // 清理换行转义
        .replace(/"\s*\\n/g, '"\\n');
      // 恢复字符串内的真实换行（poem, translation, analysis 字段中）
      fixed = fixed.replace(/\\\\n/g, '\\n');
      return JSON.parse(fixed);
    } catch (e) { /* continue */ }

    // 4. 智能提取：用正则提取各字段
    var result = {};
    var fields = ['title', 'titleEn', 'poem', 'translation', 'translatorNote', 'analysis'];
    fields.forEach(function(field) {
      var re = new RegExp('"' + field + '"\\s*:\\s*"([^"]*(?:\\\\.[^"]*)*)"', 's');
      var match = cleaned.match(re);
      if (match) {
        result[field] = match[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
      }
    });

    if (result.title || result.poem) {
      if (!result.title) result.title = 'AI 赋诗';
      if (!result.titleEn) result.titleEn = 'AI Generated Poem';
      if (!result.poem) result.poem = cleaned;
      return result;
    }

    // 5. 最终降级：展示原始内容
    return {
      title: 'AI 赋诗',
      titleEn: 'AI Generated Poem',
      poem: content.replace(/```json\s*/gi, '').replace(/```/g, '').trim(),
      analysis: '（AI 返回了非标准格式，以上为原始输出内容）'
    };
  }

  /* ========== 显示结果 ========== */
  function displayResult(result) {
    var container = document.getElementById('ai-poem-display');
    if (!container) return;

    var hasTranslation = result.translation && result.translation.trim().length > 0;
    var genParams = result._genParams || {};
    var poemLines = (result.poem || '').trim().split('\n').filter(function(l) { return l.trim(); });

    // 生成参数标签
    var paramTags = [];
    if (genParams.imageries) paramTags.push('🖼️ ' + genParams.imageries.join(' · '));
    if (genParams.emotion) paramTags.push('💭 ' + genParams.emotion);
    if (genParams.poetStyle && genParams.poetStyle !== '不限') paramTags.push('✒️ ' + genParams.poetStyle + '风格');
    if (genParams.style) paramTags.push('📐 ' + genParams.style);

    container.innerHTML = ''
      // 参数标签行
      + '<div class="ai-result-params">' + paramTags.map(function(t) {
          return '<span class="ai-result-param-tag">' + escHtml(t) + '</span>';
        }).join('') + '</div>'

      // 标题
      + '<h3 class="ai-result-title">《' + escHtml(result.title || '无题') + '》</h3>'
      + (result.titleEn ? '<p class="ai-result-title-en">' + escHtml(result.titleEn) + '</p>' : '')

      // 标签页导航
      + '<div class="ai-result-tabs">'
      + '  <button class="ai-result-tab active" onclick="window.switchAIResultTab(\'original\',this)">📜 原典</button>'
      + (hasTranslation ? '  <button class="ai-result-tab" onclick="window.switchAIResultTab(\'translation\',this)">🌐 英译</button>' : '')
      + '  <button class="ai-result-tab" onclick="window.switchAIResultTab(\'analysis\',this)">📖 赏析</button>'
      + '</div>'

      // 原典面板
      + '<div class="ai-result-panel active" id="ai-panel-original">'
      + '  <div class="ai-result-poem">'
      +     poemLines.map(function(line, i) {
            return '<span class="ai-poem-line" style="animation-delay:' + (i * 0.08) + 's">' + escHtml(line) + '</span>';
          }).join('\n')
      + '  </div>'
      + '</div>'

      // 翻译面板
      + (hasTranslation ? ''
        + '<div class="ai-result-panel" id="ai-panel-translation" style="display:none">'
        + '  <div class="ai-result-translation">' + escHtml(result.translation || '').replace(/\n/g, '<br>') + '</div>'
        + (result.translatorNote ? '<p class="ai-result-translator-note">💡 ' + escHtml(result.translatorNote) + '</p>' : '')
        + '</div>'
        : '')

      // 赏析面板
      + '<div class="ai-result-panel" id="ai-panel-analysis" style="display:none">'
      + '  <div class="ai-result-analysis"><p>' + escHtml(result.analysis || '（暂无赏析）') + '</p></div>'
      + '</div>';

    // 更新结果头部徽章
    var badge = document.querySelector('.ai-result-badge');
    if (badge) {
      var timeStr = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      badge.textContent = 'AI 生成 · ' + timeStr;
    }

    // 滚动到结果（带偏移避免被nav遮挡）
    var resultEl = document.getElementById('ai-result');
    if (resultEl) {
      var top = resultEl.getBoundingClientRect().top + window.pageYOffset - 100;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }

  // 标签页切换（增强版）
  window.switchAIResultTab = function(name, btn) {
    var resultEl = btn.closest('.ai-result');
    if (!resultEl) return;
    resultEl.querySelectorAll('.ai-result-tab').forEach(function(t) { t.classList.remove('active'); });
    btn.classList.add('active');
    resultEl.querySelectorAll('.ai-result-panel').forEach(function(p) { p.style.display = 'none'; });
    var panel = resultEl.querySelector('#ai-panel-' + name);
    if (panel) {
      panel.style.display = '';
      panel.style.animation = 'ai-fadeIn .35s ease';
    }
  };

  /* ========== 历史记录管理 ========== */
  var HISTORY_MAX = 10;
  var HISTORY_KEY = 'gulun_ai_history';

  function loadHistory() {
    try {
      var raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveToHistory(result, genParams) {
    var history = loadHistory();
    // 去重：如果与最近一条相同则跳过
    if (history.length > 0) {
      var last = history[0];
      if (last.title === result.title && last.poem === result.poem) return;
    }

    var entry = {
      id: Date.now(),
      time: new Date().toISOString(),
      title: result.title || '无题',
      titleEn: result.titleEn || '',
      poem: result.poem || '',
      translation: result.translation || '',
      translatorNote: result.translatorNote || '',
      analysis: result.analysis || '',
      genParams: genParams
    };

    history.unshift(entry);
    if (history.length > HISTORY_MAX) {
      history = history.slice(0, HISTORY_MAX);
    }

    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) { /* storage full */ }

    renderHistoryList();
  }

  function renderHistoryList() {
    var container = document.getElementById('ai-history-list');
    if (!container) return;

    var history = loadHistory();
    if (history.length === 0) {
      container.innerHTML = '<p class="ai-history-empty">还没有生成记录，开始你的第一首诗吧 ✨</p>';
      return;
    }

    container.innerHTML = history.map(function(entry, index) {
      var time = new Date(entry.time);
      var timeStr = time.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
        + ' ' + time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      var preview = entry.poem.replace(/\n/g, ' ').slice(0, 40) + '…';
      var poetTag = entry.genParams && entry.genParams.poetStyle && entry.genParams.poetStyle !== '不限'
        ? '<span class="ai-history-poet">' + escHtml(entry.genParams.poetStyle) + '</span>'
        : '';

      return ''
        + '<div class="ai-history-item" data-history-id="' + entry.id + '">'
        + '  <div class="ai-history-item-header">'
        + '    <span class="ai-history-item-title">《' + escHtml(entry.title) + '》</span>'
        +     poetTag
        + '    <span class="ai-history-item-time">' + timeStr + '</span>'
        + '  </div>'
        + '  <div class="ai-history-item-preview">' + escHtml(preview) + '</div>'
        + '  <div class="ai-history-item-actions">'
        + '    <button class="ai-history-load-btn" data-id="' + entry.id + '">📖 查看</button>'
        + '    <button class="ai-history-del-btn" data-id="' + entry.id + '">🗑️</button>'
        + '  </div>'
        + '</div>';
    }).join('');

    // 绑定事件
    container.querySelectorAll('.ai-history-load-btn').forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        var id = parseInt(this.getAttribute('data-id'));
        var entry = history.find(function(h) { return h.id === id; });
        if (entry) {
          entry._genParams = entry.genParams;
          var resultEl = document.getElementById('ai-result');
          if (resultEl) resultEl.style.display = '';
          displayResult(entry);
          // 滚动到顶部
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    container.querySelectorAll('.ai-history-del-btn').forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        var id = parseInt(this.getAttribute('data-id'));
        deleteHistoryItem(id);
      });
    });

    // 点击卡片查看
    container.querySelectorAll('.ai-history-item').forEach(function(item) {
      item.addEventListener('click', function() {
        var id = parseInt(this.getAttribute('data-history-id'));
        var entry = history.find(function(h) { return h.id === id; });
        if (entry) {
          entry._genParams = entry.genParams;
          var resultEl = document.getElementById('ai-result');
          if (resultEl) resultEl.style.display = '';
          displayResult(entry);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  function deleteHistoryItem(id) {
    var history = loadHistory();
    history = history.filter(function(h) { return h.id !== id; });
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) { /* ignore */ }
    renderHistoryList();
  }

  function clearAllHistory() {
    if (confirm('确定要清空所有生成历史吗？此操作不可恢复。')) {
      localStorage.removeItem(HISTORY_KEY);
      renderHistoryList();
      showToast('历史记录已清空');
    }
  }

  /* ========== 工具函数 ========== */

  function showToast(msg) {
    var existing = document.querySelector('.ai-toast');
    if (existing) existing.remove();
    var toast = document.createElement('div');
    toast.className = 'ai-toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(function() {
      toast.classList.add('show');
    }, 10);
    setTimeout(function() {
      toast.classList.remove('show');
      setTimeout(function() { toast.remove(); }, 400);
    }, 2500);
  }

})();
