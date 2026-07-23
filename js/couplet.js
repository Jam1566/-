/**
 * 诂论 Gulun — 楹联生成器
 * 出上联，AI 对下联 + 横批
 * 复用 ai-poem 的 API 配置（localStorage gulun_ai_config）
 */
(function() {
  'use strict';
  var loadConfig = window.Gulun.loadConfig;

  /* ========== 默认配置（与 ai-poem.js 共享 gulun_ai_config） ========== */
  var DEFAULT_CONFIG = {
    endpoint: 'https://api.deepseek.com/v1/chat/completions',
    model: 'deepseek-chat',
    apiKey: ''
  };

  /* ========== 楹联类型与风格 ========== */
  var COUPLET_TYPES = [
    { key: 'chunlian', label: '春联', desc: '春节贺岁，喜庆吉祥', icon: '🧧' },
    { key: 'yinglian', label: '楹联', desc: '亭台楼阁，书斋雅室', icon: '🏛️' },
    { key: 'zenglian', label: '赠联', desc: '馈赠亲友，以联寄情', icon: '🎁' },
    { key: 'zishoulian', label: '自寿联', desc: '抒怀言志，人生感悟', icon: '🖋️' }
  ];

  var COUPLET_THEMES = [
    { key: 'xiqing', label: '喜庆', desc: '欢欣鼓舞，喜气洋洋' },
    { key: 'haomai', label: '豪迈', desc: '气势磅礴，慷慨激昂' },
    { key: 'wanyue', label: '婉约', desc: '含蓄柔美，细腻深情' },
    { key: 'zheli', label: '哲理', desc: '人生智慧，禅意深远' },
    { key: 'shanshui', label: '山水', desc: '寄情山水，田园风光' },
    { key: 'yashizhi', label: '雅致', desc: '文人雅趣，书香墨韵' }
  ];

  var WORD_COUNTS = [
    { key: '5', label: '五言', hint: '每联五字' },
    { key: '7', label: '七言', hint: '每联七字' },
    { key: '9', label: '九言', hint: '每联九字' },
    { key: '11', label: '十一言', hint: '每联十一字' },
    { key: 'auto', label: '自由', hint: 'AI 自定字数' }
  ];

  /* ========== 页面渲染 ========== */
  window.renderCouplet = function() {
    var config = loadConfig();
    var app = document.getElementById('app');
    app.innerHTML = '';

    app.appendChild(window.Gulun.Nav('couplet'));
    app.appendChild(createCoupletPage(config));
    app.appendChild(window.Gulun.Footer());
    bindCoupletEvents(config);
  };

  function createCoupletPage(config) {
    var section = document.createElement('section');
    section.className = 'cpl-section';

    // 类型选择
    var typeRadiosHtml = COUPLET_TYPES.map(function(t) {
      return ''
        + '<label class="cpl-type-chip" data-type="' + t.key + '">'
        + '  <input type="radio" name="cpl-type" value="' + t.key + '">'
        + '  <span class="cpl-type-icon">' + t.icon + '</span>'
        + '  <span class="cpl-type-label">' + t.label + '</span>'
        + '  <span class="cpl-type-desc">' + t.desc + '</span>'
        + '</label>';
    }).join('');

    // 主题选择
    var themeRadiosHtml = COUPLET_THEMES.map(function(t) {
      return ''
        + '<label class="cpl-theme-chip" data-theme="' + t.key + '">'
        + '  <input type="radio" name="cpl-theme" value="' + t.key + '">'
        + '  <span class="cpl-theme-label">' + t.label + '</span>'
        + '  <span class="cpl-theme-desc">' + t.desc + '</span>'
        + '</label>';
    }).join('');

    // 字数选择
    var wordCountHtml = WORD_COUNTS.map(function(w) {
      return ''
        + '<label class="cpl-words-chip" data-words="' + w.key + '">'
        + '  <input type="radio" name="cpl-words" value="' + w.key + '">'
        + '  <span class="cpl-words-label">' + w.label + '</span>'
        + '  <span class="cpl-words-hint">' + w.hint + '</span>'
        + '</label>';
    }).join('');

    var hasKey = config.apiKey && config.apiKey.length > 10;

    section.innerHTML = ''
      + '<div class="cpl-container">'

      // Header
      + '  <div class="cpl-header">'
      + '    <h1 class="cpl-title">楹联</h1>'
      + '    <p class="cpl-subtitle">Chinese Couplets · 出上联，AI 对下联</p>'
      + '  </div>'
      + '  <div class="cpl-intro">'
      + '    <div class="cpl-intro-cn">'
      + '      <h3>📜 何为楹联</h3>'
      + '      <p>楹联，又称对联、对子，是悬挂或粘贴于门楹、厅堂两侧的对仗语句，为中国特有的文学艺术形式。一副完整的楹联由上联、下联和横批三部分组成，讲究<strong>字数相等、结构对称、平仄相对、意义相关</strong>——上下联在视觉与音韵上互为镜像，形成一种极致的对称之美。</p>'
      + '      <p>楹联起源于五代后蜀主孟昶的"新年纳余庆，嘉节号长春"，至明清两代达于鼎盛。从皇宫庙宇到寻常百姓家，从节庆春联到书斋雅对，楹联渗透进中国人生活的方方面面。它既是文学的最小单位——寥寥数字中包含着对仗、平仄、用典、炼字的所有功夫；又是民俗的载体——春联贺岁、婚联祝福、挽联寄哀，记录着人生每一个重要时刻。</p>'
      + '      <p>楹联之美，在于<strong>对仗中的创造</strong>。上下联不是机械的重复，而是在对称框架中寻找出人意料的呼应："春风入户阖家暖"对"福气盈门万事兴"，"青山不墨千秋画"对"流水无弦万古琴"——自然、人事、哲理，皆在两行之间流转生辉。</p>'
      + '    </div>'
      + '    <div class="cpl-intro-en">'
      + '      <h3>📜 What Are Chinese Couplets</h3>'
      + '      <p>Chinese couplets (<em>duìlián</em> 对联), also known as antithetical couplets, are a unique literary form consisting of two lines of verse displayed on either side of a doorway or hung in halls and studies. A complete couplet includes the <strong>first line</strong> (上联), the <strong>second line</strong> (下联), and a <strong>horizontal banner</strong> (横批). The two lines must observe strict rules: <strong>equal length, parallel structure, contrasting tones, and related meaning</strong> — creating a mirrored symmetry that is both visual and auditory.</p>'
      + '      <p>The origin of Chinese couplets dates back to the Five Dynasties period (907–960 CE), when Meng Chang, ruler of the Later Shu, inscribed the first recorded couplet on his palace gate. By the Ming and Qing dynasties, couplets had flourished across every stratum of society — from imperial halls to village homes, from festive Spring Festival scrolls to scholars\' studio inscriptions. A couplet is the smallest complete unit of Chinese literature, condensing parallelism, tonal prosody, classical allusion, and the art of word-choice into a handful of characters. It is also a vessel of folk culture — marking every milestone of life: Spring Festival blessings, wedding congratulations, and elegiac remembrance.</p>'
      + '      <p>The beauty of the couplet lies in <strong>creativity within constraint</strong>. The second line does not mechanically mirror the first — it responds to it with unexpected resonance: "Spring breeze enters the home, warming the whole family" meets "Fortune fills the hall, blessing every endeavor"; "Green hills are an inkless scroll painted through the ages" meets "Flowing streams are stringless music played for eternity." Nature, humanity, and philosophy flow between two lines, luminous and alive.</p>'
      + '    </div>'
      + '    <div class="cpl-intro-structure">'
      + '      <div class="cpl-structure-item">'
      + '        <span class="cpl-structure-icon">📐</span>'
      + '        <strong>字数相等</strong> Equal Length'
      + '        <p>上下联字数必须完全相同，五言对五言，七言对七言</p>'
      + '      </div>'
      + '      <div class="cpl-structure-item">'
      + '        <span class="cpl-structure-icon">⚖️</span>'
      + '        <strong>结构对称</strong> Structural Symmetry'
      + '        <p>名词对名词，动词对动词，虚实相对，句法呼应</p>'
      + '      </div>'
      + '      <div class="cpl-structure-item">'
      + '        <span class="cpl-structure-icon">🎵</span>'
      + '        <strong>平仄相对</strong> Tonal Contrast'
      + '        <p>平声（阴平、阳平）与仄声（上、去、入）交替相对，形成音韵之美</p>'
      + '      </div>'
      + '      <div class="cpl-structure-item">'
      + '        <span class="cpl-structure-icon">🔗</span>'
      + '        <strong>意义相关</strong> Semantic Unity'
      + '        <p>上下联内容呼应，或相衬、或对照、或承接，构成完整意境</p>'
      + '      </div>'
      + '    </div>'
      + '  </div>'

      // 步骤1: 楹联类型
      + '  <div class="ai-card">'
      + '    <div class="ai-card-header">'
      + '      <span class="ai-step">①</span>'
      + '      <span class="ai-card-title">选择楹联类型</span>'
      + '    </div>'
      + '    <p class="ai-card-desc">春联贺岁、楹联雅赏、赠联寄情——选你所愿</p>'
      + '    <div class="cpl-type-grid">' + typeRadiosHtml + '</div>'
      + '  </div>'

      // 步骤2: 输入上联
      + '  <div class="ai-card">'
      + '    <div class="ai-card-header">'
      + '      <span class="ai-step">②</span>'
      + '      <span class="ai-card-title">出上联</span>'
      + '    </div>'
      + '    <p class="ai-card-desc">输入你的上联，也可以留空让 AI 替你创作一整副对联</p>'
      + '    <textarea class="cpl-textarea" id="cpl-first-line" placeholder="输入上联…&#10;&#10;例如：春风入户阖家暖&#10;或留空，让 AI 从零创作" maxlength="200" rows="3"></textarea>'
      + '    <div class="cpl-examples" id="cpl-examples">'
      + '      <span class="cpl-examples-label">💡 试试这些：</span>'
      + '      <button class="cpl-example-btn" data-example="春风入户阖家暖">春风入户阖家暖</button>'
      + '      <button class="cpl-example-btn" data-example="青山不墨千秋画">青山不墨千秋画</button>'
      + '      <button class="cpl-example-btn" data-example="一帘烟雨诗千首">一帘烟雨诗千首</button>'
      + '    </div>'
      + '  </div>'

      // 步骤3: 主题风格
      + '  <div class="ai-card">'
      + '    <div class="ai-card-header">'
      + '      <span class="ai-step">③</span>'
      + '      <span class="ai-card-title">选择主题风格</span>'
      + '    </div>'
      + '    <p class="ai-card-desc">决定楹联的整体风格和情感倾向</p>'
      + '    <div class="cpl-theme-grid">' + themeRadiosHtml + '</div>'
      + '  </div>'

      // 步骤4: 字数
      + '  <div class="ai-card">'
      + '    <div class="ai-card-header">'
      + '      <span class="ai-step">④</span>'
      + '      <span class="ai-card-title">字数</span>'
      + '    </div>'
      + '    <p class="ai-card-desc">选择对联字数，或让 AI 自由决定</p>'
      + '    <div class="cpl-words-grid">' + wordCountHtml + '</div>'
      + '  </div>'

      // 生成按钮
      + '  <div class="ai-generate-wrap">'
      + '    <button class="ai-generate-btn" id="cpl-generate-btn">'
      + '      <span class="ai-btn-icon">🪄</span>'
      + '      <span>生成下联</span>'
      + '    </button>'
      + '  </div>'

      // 加载状态
      + '  <div class="ai-loading" id="cpl-loading" style="display:none">'
      + '    <div class="ai-loading-spinner"></div>'
      + '    <p class="ai-loading-text">AI 正在推敲下联中…</p>'
      + '    <p class="ai-loading-sub">讲究平仄对仗，这需要一点时间</p>'
      + '  </div>'

      // 结果区域
      + '  <div class="cpl-result" id="cpl-result" style="display:none">'
      + '    <div class="ai-result-header">'
      + '      <span class="ai-result-badge">AI 生成</span>'
      + '      <div class="ai-result-actions">'
      + '        <button class="ai-action-btn" id="cpl-copy-full" title="复制完整对联">📋 复制对联</button>'
      + '        <button class="ai-action-btn" id="cpl-retry-btn" title="重新生成">🔄 重试</button>'
      + '      </div>'
      + '    </div>'
      + '    <div class="cpl-display" id="cpl-display"></div>'
      + '  </div>'

      // API 设置（与 ai-poem 共享）
      + '  <div class="ai-settings" id="cpl-settings">'
      + '    <div class="ai-settings-header" id="cpl-settings-toggle">'
      + '      <span>⚙️ API 设置</span>'
      + '      <span class="ai-settings-arrow">▼</span>'
      + '    </div>'
      + '    <div class="ai-settings-body" id="cpl-settings-body" style="display:none">'
      + '      <div class="ai-settings-info">'
      + '        <p>诂论楹联使用 OpenAI 兼容 API。推荐 <strong>DeepSeek</strong>（中文极佳，价格低廉）。与 AI 赋诗共享同一 API 配置。'
      + '        <a href="https://platform.deepseek.com/" target="_blank">获取 DeepSeek API Key →</a></p>'
      + '      </div>'
      + '      <div class="ai-field">'
      + '        <label class="ai-label">API Key</label>'
      + '        <input type="password" class="ai-input" id="cpl-apikey" placeholder="sk-…" value="' + escAttr(config.apiKey) + '">'
      + '      </div>'
      + '      <div class="ai-field">'
      + '        <label class="ai-label">API Endpoint</label>'
      + '        <input type="text" class="ai-input" id="cpl-endpoint" placeholder="https://api.deepseek.com/v1/chat/completions" value="' + escAttr(config.endpoint) + '">'
      + '      </div>'
      + '      <div class="ai-field">'
      + '        <label class="ai-label">Model</label>'
      + '        <input type="text" class="ai-input" id="cpl-model" placeholder="deepseek-chat" value="' + escAttr(config.model) + '">'
      + '      </div>'
      + '      <button class="ai-save-btn" id="cpl-save-config">保存配置</button>'
      + '      <p class="ai-settings-note">配置保存在浏览器本地，与 AI 赋诗共享。</p>'
      + '    </div>'
      + (hasKey ? '' : '    <div class="ai-key-warning" id="cpl-key-warning">⚠️ 请先配置 API Key 再生成楹联</div>')
      + '  </div>'

      + '</div>'; // cpl-container

    return section;
  }

  /* ========== 事件绑定 ========== */
  function bindCoupletEvents(config) {
    // 类型选择（默认选中春联）
    var typeRadios = document.querySelectorAll('input[name="cpl-type"]');
    if (typeRadios.length > 0) typeRadios[0].checked = true;
    document.querySelectorAll('.cpl-type-chip').forEach(function(chip) {
      chip.addEventListener('click', function() {
        var radio = this.querySelector('input');
        if (radio) radio.checked = true;
        document.querySelectorAll('.cpl-type-chip').forEach(function(c) { c.classList.remove('checked'); });
        this.classList.add('checked');
      });
    });
    // 初始高亮
    var firstType = document.querySelector('.cpl-type-chip');
    if (firstType) firstType.classList.add('checked');

    // 主题选择（默认选中喜庆）
    var themeRadios = document.querySelectorAll('input[name="cpl-theme"]');
    if (themeRadios.length > 0) themeRadios[0].checked = true;
    document.querySelectorAll('.cpl-theme-chip').forEach(function(chip) {
      chip.addEventListener('click', function() {
        var radio = this.querySelector('input');
        if (radio) radio.checked = true;
        document.querySelectorAll('.cpl-theme-chip').forEach(function(c) { c.classList.remove('checked'); });
        this.classList.add('checked');
      });
    });
    var firstTheme = document.querySelector('.cpl-theme-chip');
    if (firstTheme) firstTheme.classList.add('checked');

    // 字数选择（默认选中自由）
    document.querySelectorAll('input[name="cpl-words"]').forEach(function(r, i) {
      if (i === document.querySelectorAll('input[name="cpl-words"]').length - 1) r.checked = true;
    });
    document.querySelectorAll('.cpl-words-chip').forEach(function(chip) {
      chip.addEventListener('click', function() {
        var radio = this.querySelector('input');
        if (radio) radio.checked = true;
        document.querySelectorAll('.cpl-words-chip').forEach(function(c) { c.classList.remove('checked'); });
        this.classList.add('checked');
      });
    });
    var lastWords = document.querySelectorAll('.cpl-words-chip');
    if (lastWords.length > 0) lastWords[lastWords.length - 1].classList.add('checked');

    // 示例按钮
    document.querySelectorAll('.cpl-example-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var textarea = document.getElementById('cpl-first-line');
        if (textarea) textarea.value = this.getAttribute('data-example');
      });
    });

    // API 设置折叠
    var settingsToggle = document.getElementById('cpl-settings-toggle');
    var settingsBody = document.getElementById('cpl-settings-body');
    if (settingsToggle && settingsBody) {
      settingsToggle.addEventListener('click', function() {
        var isOpen = settingsBody.style.display !== 'none';
        settingsBody.style.display = isOpen ? 'none' : '';
        settingsToggle.querySelector('.ai-settings-arrow').textContent = isOpen ? '▼' : '▲';
      });
    }

    // 保存 API 配置
    var saveBtn = document.getElementById('cpl-save-config');
    if (saveBtn) {
      saveBtn.addEventListener('click', function() {
        var newConfig = {
          endpoint: document.getElementById('cpl-endpoint').value.trim() || DEFAULT_CONFIG.endpoint,
          model: document.getElementById('cpl-model').value.trim() || DEFAULT_CONFIG.model,
          apiKey: document.getElementById('cpl-apikey').value.trim()
        };
        localStorage.setItem('gulun_ai_config', JSON.stringify(newConfig));
        config = newConfig;
        // 更新 key warning
        var warning = document.getElementById('cpl-key-warning');
        if (warning) {
          warning.style.display = (newConfig.apiKey && newConfig.apiKey.length > 10) ? 'none' : '';
        }
        showToast('配置已保存 ✓');
      });
    }

    // 生成按钮
    var genBtn = document.getElementById('cpl-generate-btn');
    if (genBtn) {
      genBtn.addEventListener('click', function() { generateCouplet(config); });
    }

    // 重试按钮
    var retryBtn = document.getElementById('cpl-retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', function() { generateCouplet(config); });
    }

    // 复制按钮
    var copyBtn = document.getElementById('cpl-copy-full');
    if (copyBtn) {
      copyBtn.addEventListener('click', function() {
        var firstLine = document.getElementById('cpl-first-line').value.trim();
        var display = document.getElementById('cpl-display');
        var secondLine = display ? display.querySelector('.cpl-second-line-text') : null;
        var hengpi = display ? display.querySelector('.cpl-hengpi-text') : null;

        var text = '';
        if (hengpi) text += '【横批】' + hengpi.textContent.trim() + '\n\n';
        text += '上联：' + (firstLine || '(AI 创作)') + '\n';
        if (secondLine) text += '下联：' + secondLine.textContent.trim();
        copyText(text, copyBtn);
      });
    }

    // 暗色模式
    var themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      var isDark = document.body.getAttribute('data-theme') === 'dark';
      themeToggle.textContent = isDark ? '☀️' : '🌙';
      themeToggle.addEventListener('click', function() {
        var nowDark = document.body.getAttribute('data-theme') === 'dark';
        if (nowDark) {
          document.body.removeAttribute('data-theme');
          localStorage.setItem('gulun_dark_mode', 'light');
          themeToggle.textContent = '🌙';
        } else {
          document.body.setAttribute('data-theme', 'dark');
          localStorage.setItem('gulun_dark_mode', 'dark');
          themeToggle.textContent = '☀️';
        }
      });
    }
  }

  /* ========== AI 对联生成 ========== */
  function generateCouplet(config) {
    if (!config.apiKey || config.apiKey.length < 10) {
      showToast('请先在下方 ⚙️ API 设置中配置 API Key ⚠️');
      // 展开设置
      var settingsBody = document.getElementById('cpl-settings-body');
      if (settingsBody) settingsBody.style.display = '';
      return;
    }

    var firstLine = document.getElementById('cpl-first-line').value.trim();

    // 获取类型
    var typeRadio = document.querySelector('input[name="cpl-type"]:checked');
    var typeLabel = typeRadio ? typeRadio.closest('.cpl-type-chip').querySelector('.cpl-type-label') : null;
    var typeText = typeLabel ? typeLabel.textContent : '春联';

    // 获取主题
    var themeRadio = document.querySelector('input[name="cpl-theme"]:checked');
    var themeLabel = themeRadio ? themeRadio.closest('.cpl-theme-chip').querySelector('.cpl-theme-label') : null;
    var themeText = themeLabel ? themeLabel.textContent : '喜庆';

    // 获取字数
    var wordsRadio = document.querySelector('input[name="cpl-words"]:checked');
    var wordsVal = wordsRadio ? wordsRadio.value : 'auto';

    // 显示加载状态
    var loadingEl = document.getElementById('cpl-loading');
    var resultEl = document.getElementById('cpl-result');
    var genBtn = document.getElementById('cpl-generate-btn');
    if (loadingEl) loadingEl.style.display = '';
    if (resultEl) resultEl.style.display = 'none';
    if (genBtn) genBtn.disabled = true;

    // 构建提示词
    var systemPrompt = '你是一位中国楹联大师，精通对联的平仄、对仗、用典和意境营造。'
      + '你擅长创作各种类型的对联：春联、楹联、赠联、自寿联等。'
      + '你需要根据用户提供的上联（或要求），生成一副完整的对联。'
      + '对联要求：'
      + '① 上下联字数相等，结构对称；'
      + '② 上下联平仄相对（上联仄声收尾，下联平声收尾）；'
      + '③ 上下联词性对仗工整（名词对名词、动词对动词等）；'
      + '④ 意义相关，意境和谐；'
      + '⑤ 横批四字，点明主题。'
      + '你只返回 JSON，格式为：'
      + '{"firstLine":"上联（如果用户提供了上联就返回用户的上联原文，否则AI创作上联）",'
      + '"secondLine":"下联",'
      + '"hengpi":"四字横批",'
      + '"analysis":"80-150字赏析，解析平仄对仗、用典、意境"}'
      + '注意：只输出 JSON，不要有其他内容。';

    var userPrompt = '请创作一副对联。\n'
      + '类型：' + typeText + '\n'
      + '主题风格：' + themeText + '\n'
      + '字数要求：' + (wordsVal === 'auto' ? '自由决定' : wordsVal + '言（每联' + wordsVal + '字）') + '\n';

    if (firstLine) {
      userPrompt += '上联（用户给出）：' + firstLine + '\n'
        + '请据此对出下联和横批。上联请原样返回。\n';
    } else {
      userPrompt += '上联：请AI自行创作上联。\n';
    }

    userPrompt += '请直接返回 JSON，不要有其他内容。';

    // 调用 API
    callCoupletAPI(config, systemPrompt, userPrompt)
      .then(function(result) {
        if (loadingEl) loadingEl.style.display = 'none';
        if (genBtn) genBtn.disabled = false;
        if (result && result.secondLine) {
          if (resultEl) resultEl.style.display = '';
          displayCoupletResult(result, firstLine);
        } else {
          showToast('生成失败，请检查 API 配置后重试 ⚠️');
        }
      })
      .catch(function(err) {
        if (loadingEl) loadingEl.style.display = 'none';
        if (genBtn) genBtn.disabled = false;
        console.error('Couplet Generation Error:', err);
        showToast('生成出错：' + (err.message || '网络错误') + ' ⚠️');
      });
  }

  function callCoupletAPI(config, systemPrompt, userPrompt) {
    return fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + config.apiKey
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.8,
        max_tokens: 1024,
        response_format: (config.model === 'deepseek-chat' || config.model.indexOf('deepseek') >= 0) ? undefined : { type: 'json_object' }
      })
    })
    .then(function(res) {
      if (!res.ok) {
        return res.json().then(function(e) {
          throw new Error(e.error && e.error.message ? e.error.message : 'HTTP ' + res.status);
        });
      }
      return res.json();
    })
    .then(function(data) {
      var content = data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : null;
      if (!content) throw new Error('API 返回为空');
      // 尝试解析 JSON（可能被 markdown 包裹）
      content = content.trim();
      if (content.startsWith('```')) {
        content = content.replace(/^```[a-z]*\n?/i, '').replace(/\n?```$/i, '');
      }
      return JSON.parse(content);
    });
  }

  function displayCoupletResult(result, userFirstLine) {
    var display = document.getElementById('cpl-display');
    if (!display) return;

    var firstLine = result.firstLine || userFirstLine || '(AI 创作)';
    var secondLine = result.secondLine || '';
    var hengpi = result.hengpi || '';
    var analysis = result.analysis || '';

    display.innerHTML = ''
      // 横批
      + (hengpi ? '<div class="cpl-hengpi"><span class="cpl-hengpi-label">横 批</span><span class="cpl-hengpi-text">' + escHtml(hengpi) + '</span></div>' : '')

      // 对联主体
      + '<div class="cpl-couplet-box">'
      + '  <div class="cpl-line cpl-first-line">'
      + '    <span class="cpl-line-label">上联</span>'
      + '    <span class="cpl-line-text cpl-second-line-text">' + escHtml(firstLine) + '</span>'
      + '  </div>'
      + '  <div class="cpl-line cpl-second-line">'
      + '    <span class="cpl-line-label">下联</span>'
      + '    <span class="cpl-line-text">' + escHtml(secondLine) + '</span>'
      + '  </div>'
      + '</div>'

      // 赏析
      + (analysis ? '<div class="cpl-analysis"><h4>🔍 赏析</h4><p>' + escHtml(analysis) + '</p></div>' : '');
  }

  /* ========== 工具函数 ========== */
  function escHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function escAttr(str) {
    return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function copyText(text, btn) {
    navigator.clipboard.writeText(text).then(function() {
      var original = btn.textContent;
      btn.textContent = '✓ 已复制！';
      btn.style.color = 'var(--primary)';
      setTimeout(function() { btn.textContent = original; btn.style.color = ''; }, 2000);
    }).catch(function() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      btn.textContent = '✓ 已复制！';
      setTimeout(function() { btn.textContent = '📋 复制对联'; }, 2000);
    });
  }

  function showToast(msg) {
    var toast = document.getElementById('cpl-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cpl-toast';
      toast.className = 'ai-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function() { toast.classList.remove('show'); }, 2500);
  }

})();
