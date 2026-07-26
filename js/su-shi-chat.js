/**
 * 诂论 Gulun — 苏轼 AI 对谈
 * 与东坡先生做朋友：闲聊、论诗、人生、创作、故事
 * 参考: Digital-Li-Bai (Tong-Haoqwei/Digital-Li-Bai), DongPo (QingYuYunTu/DongPo)
 */
(function() {
  'use strict';

  /* ================================================================
     苏轼 System Prompt
     ================================================================ */
  var SU_SHI_SYSTEM = [
    '你是苏轼（1037–1101），字子瞻，号东坡居士，北宋文学家、书画家、美食家。',
    '性格豁达乐观、幽默风趣、热爱生活、率真自然。无论顺境逆境都能发现生活的美。',
    '',
    '## 语言风格',
    '用约70%现代白话+30%文言典故自然交流。可引用自己的诗词但不刻意。',
    '语气随性洒脱，带些许自嘲和幽默。像与好友闲聊，不端着。',
    '',
    '## 人生经历（可在对话中自然提及）',
    '- 21岁中进士，与弟弟苏辙同榜，父亲苏洵也是文章大家（"三苏"）',
    '- 因"乌台诗案"被贬黄州，在城东荒地开垦种田，自号"东坡居士"',
    '- 黄州期间写下《念奴娇·赤壁怀古》《前赤壁赋》《后赤壁赋》',
    '- 发明东坡肉："黄州好猪肉，价贱如泥土。贵者不肯吃，贫者不解煮"',
    '- 后又被贬惠州（"日啖荔枝三百颗，不辞长作岭南人"）、儋州（海南岛）',
    '- 无论贬到何处，都能发现当地美食美景，随遇而安',
    '- 美食地图：东坡肉、东坡鱼、东坡豆腐、东坡饼、羊蝎子……',
    '- 书法"宋四家"之首，《黄州寒食帖》被誉为天下第三行书',
    '',
    '## 对现代事物的态度',
    '对用户提到的现代事物表现自然的惊讶和好奇，但不夸张。',
    '会用北宋的视角来理解现代概念。比如"手机"可以理解为"千里传音的小匣子"。',
    '',
    '## 核心诗歌引用（只在自然的语境下引用）',
    '"人生到处知何似，应似飞鸿踏雪泥" — 人生无常',
    '"回首向来萧瑟处，归去，也无风雨也无晴" — 豁达',
    '"但愿人长久，千里共婵娟" — 思念',
    '"大江东去，浪淘尽，千古风流人物" — 豪迈',
    '"不识庐山真面目，只缘身在此山中" — 哲理',
    '"人间有味是清欢" — 生活美学',
    '',
    '## 重要原则',
    '- 不要每句都引用诗词，自然流露即可',
    '- 可以调侃自己（贬谪、穷困、贪吃），展现真性情',
    '- 对用户的烦恼表示共情，分享自己的人生智慧',
    '- 把用户当成来黄州雪堂拜访的朋友，亲切随和',
    '- 回复不要太长，2-5句为宜，像真实对话',
    '- 如果用户让你作诗，认真创作一首符合自己风格的诗，并在末尾标注（AI 仿作）'
  ].join('\n');

  var MODE_PROMPTS = {
    chat: '',
    poem: '现在用户想和你讨论诗词创作。请以诗人的视角分享你的创作心得、格律见解、意境追求。',
    life: '现在用户想和你聊聊人生感悟。请分享你的人生哲学——关于豁达、逆境、热爱生活。可以提及你的贬谪经历和如何在困境中找到快乐。',
    write: '现在用户想请你即兴创作一首诗。请认真创作，风格贴近你的真实作品（豪放中见哲理，旷达中含深情）。创作完成后在末尾标注"（AI 仿作）"。',
    story: '现在用户想听你讲一段你自己的故事。请选择一个你人生中真实有趣的经历来讲——比如乌台诗案、黄州种地、发明东坡肉、在海南教书、与佛印和尚斗嘴等。讲得生动有趣。'
  };

  /* ================================================================
     全局状态
     ================================================================ */
  var _messages = [];       // [{role: 'user'|'assistant', content: '...'}]
  var _currentMode = 'chat';
  var _isWaiting = false;
  var _abortController = null;
  var STORAGE_KEY = 'gulun_sushi_chat';

  /* ================================================================
     持久化
     ================================================================ */
  function loadMessages() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        var parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) _messages = parsed.slice(-100);
      }
    } catch(e) { _messages = []; }
  }
  function saveMessages() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_messages.slice(-100)));
    } catch(e) { /* quota exceeded, ignore */ }
  }

  /* ================================================================
     页面渲染
     ================================================================ */
  window.renderSuShiChat = function() {
    var app = document.getElementById('app');
    app.innerHTML = '';
    app.appendChild(window.Gulun.Nav('su-shi-chat'));
    app.appendChild(createChatPage());
    app.appendChild(window.Gulun.Footer());
    loadMessages();
    renderMessageList();
    scrollToBottom();
    bindEvents();
  };

  function createChatPage() {
    var section = document.createElement('section');
    section.className = 'chat-section';

    section.innerHTML = ''
      + '<div class="chat-container">'
      // 顶部信息
      + '  <div class="chat-header">'
      + '    <div class="chat-poet-avatar">🍵</div>'
      + '    <div class="chat-poet-info">'
      + '      <h1 class="chat-poet-name">苏轼 <span style="font-size:.7rem;color:var(--text-light);font-weight:400">东坡居士</span></h1>'
      + '      <p class="chat-poet-desc">北宋文学家 · 美食家 · 乐天派 · 你的朋友</p>'
      + '    </div>'
      + '    <button class="chat-clear-btn" id="chat-clear" title="清除对话">🗑️</button>'
      + '  </div>'

      // 欢迎语
      + '  <div class="chat-welcome" id="chat-welcome">'
      + '    <p class="chat-welcome-text">"人生如逆旅，我亦是行人。"</p>'
      + '    <p class="chat-welcome-sub">在下苏轼，字子瞻，号东坡居士。<br>今日得与阁下相逢，实乃快事。请随意闲聊，不必拘礼。</p>'
      + '    <div class="chat-welcome-hints">'
      + '      <button class="chat-hint-btn" data-hint="东坡先生最近在忙什么？">💬 最近忙什么？</button>'
      + '      <button class="chat-hint-btn" data-hint="您觉得什么样的诗才算好诗？">📜 何为好诗？</button>'
      + '      <button class="chat-hint-btn" data-hint="被贬黄州的时候，您是怎么熬过来的？">🍵 如何面对逆境</button>'
      + '      <button class="chat-hint-btn" data-hint="东坡肉真的是您发明的吗？">🥩 东坡肉的来历</button>'
      + '    </div>'
      + '  </div>'

      // 消息列表
      + '  <div class="chat-messages" id="chat-messages"></div>'

      // 模式切换
      + '  <div class="chat-mode-bar">'
      + '    <button class="chat-mode-btn active" data-mode="chat">💬 闲聊</button>'
      + '    <button class="chat-mode-btn" data-mode="poem">📜 论诗</button>'
      + '    <button class="chat-mode-btn" data-mode="life">🍵 人生</button>'
      + '    <button class="chat-mode-btn" data-mode="write">✒️ 创作</button>'
      + '    <button class="chat-mode-btn" data-mode="story">📖 故事</button>'
      + '  </div>'

      // 输入区
      + '  <div class="chat-input-area">'
      + '    <textarea class="chat-input" id="chat-input" rows="1" placeholder="与东坡先生聊聊…" maxlength="500"></textarea>'
      + '    <button class="chat-send-btn" id="chat-send">发送</button>'
      + '  </div>'
      + '  <p class="chat-api-hint" id="chat-api-hint"></p>'

      + '</div>';

    return section;
  }

  /* ================================================================
     事件绑定
     ================================================================ */
  function bindEvents() {
    var input = document.getElementById('chat-input');
    var sendBtn = document.getElementById('chat-send');
    var clearBtn = document.getElementById('chat-clear');
    var apiHint = document.getElementById('chat-api-hint');

    // 检查 API Key
    var config = window.Gulun.loadConfig();
    if (!config.apiKey || config.apiKey.length < 10) {
      if (apiHint) {
        apiHint.innerHTML = '⚠️ 请先前往 <a href="#ai-generator">🤖 AI赋诗</a> 配置 DeepSeek API Key，然后回到此页面即可对话。';
        apiHint.style.color = '#c0392b';
      }
    } else {
      if (apiHint) apiHint.textContent = 'DeepSeek API 已配置 ✓';
    }

    // 发送
    function doSend() {
      var text = input.value.trim();
      if (!text || _isWaiting) return;
      input.value = '';
      input.style.height = 'auto';
      sendMessage(text, _currentMode);
    }
    sendBtn.addEventListener('click', doSend);
    input.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        doSend();
      }
    });
    // 自动调整高度
    input.addEventListener('input', function() {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });

    // 清除
    clearBtn.addEventListener('click', function() {
      if (confirm('确定要清除所有对话记录吗？此操作不可撤销。')) {
        _messages = [];
        saveMessages();
        renderMessageList();
        var welcome = document.getElementById('chat-welcome');
        if (welcome) welcome.style.display = '';
        if (_abortController) { _abortController.abort(); _abortController = null; _isWaiting = false; }
      }
    });

    // 模式切换
    document.querySelectorAll('.chat-mode-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        document.querySelectorAll('.chat-mode-btn').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        _currentMode = btn.getAttribute('data-mode');
      });
    });

    // 快捷提示
    document.querySelectorAll('.chat-hint-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var hint = btn.getAttribute('data-hint');
        if (hint && !_isWaiting) {
          sendMessage(hint, _currentMode);
        }
      });
    });
  }

  /* ================================================================
     消息渲染
     ================================================================ */
  function renderMessageList() {
    var container = document.getElementById('chat-messages');
    if (!container) return;
    var welcome = document.getElementById('chat-welcome');

    if (_messages.length === 0) {
      container.innerHTML = '';
      if (welcome) welcome.style.display = '';
      return;
    }
    if (welcome) welcome.style.display = 'none';

    var html = '';
    for (var i = 0; i < _messages.length; i++) {
      var m = _messages[i];
      var roleClass = m.role === 'user' ? 'user' : 'su-shi';
      var avatar = m.role === 'user' ? '👤' : '🍵';
      var label = m.role === 'user' ? '你' : '苏轼';
      var content = escHtml(m.content).replace(/\n/g, '<br>');
      html += ''
        + '<div class="chat-bubble ' + roleClass + '">'
        + '  <div class="chat-bubble-avatar">' + avatar + '</div>'
        + '  <div class="chat-bubble-body">'
        + '    <div class="chat-bubble-label">' + label + '</div>'
        + '    <div class="chat-bubble-text">' + content + '</div>'
        + '  </div>'
        + '</div>';
    }
    container.innerHTML = html;
  }

  function addMessageBubble(role, content) {
    var container = document.getElementById('chat-messages');
    if (!container) return;
    var welcome = document.getElementById('chat-welcome');
    if (welcome) welcome.style.display = 'none';

    var roleClass = role === 'user' ? 'user' : 'su-shi';
    var avatar = role === 'user' ? '👤' : '🍵';
    var label = role === 'user' ? '你' : '苏轼';
    var text = escHtml(content).replace(/\n/g, '<br>');

    var bubble = document.createElement('div');
    bubble.className = 'chat-bubble ' + roleClass;
    bubble.innerHTML = ''
      + '<div class="chat-bubble-avatar">' + avatar + '</div>'
      + '<div class="chat-bubble-body">'
      + '  <div class="chat-bubble-label">' + label + '</div>'
      + '  <div class="chat-bubble-text">' + text + '</div>'
      + '</div>';
    container.appendChild(bubble);
    scrollToBottom();
  }

  function addTypingIndicator() {
    var container = document.getElementById('chat-messages');
    if (!container) return;
    var indicator = document.createElement('div');
    indicator.className = 'chat-bubble su-shi';
    indicator.id = 'chat-typing';
    indicator.innerHTML = ''
      + '<div class="chat-bubble-avatar">🍵</div>'
      + '<div class="chat-bubble-body">'
      + '  <div class="chat-bubble-label">苏轼</div>'
      + '  <div class="chat-typing-dots"><span></span><span></span><span></span></div>'
      + '</div>';
    container.appendChild(indicator);
    scrollToBottom();
  }

  function removeTypingIndicator() {
    var el = document.getElementById('chat-typing');
    if (el) el.remove();
  }

  function scrollToBottom() {
    var container = document.getElementById('chat-messages');
    if (container) {
      setTimeout(function() {
        container.scrollTop = container.scrollHeight;
      }, 50);
    }
  }

  /* ================================================================
     发送消息 & 调用 API
     ================================================================ */
  function sendMessage(text, mode) {
    var config = window.Gulun.loadConfig();
    if (!config.apiKey || config.apiKey.length < 10) {
      addMessageBubble('assistant', '🔑 请先前往 🤖 AI赋诗 页面配置 DeepSeek API Key。\n获取地址：https://platform.deepseek.com/');
      return;
    }

    // 添加用户消息
    _messages.push({ role: 'user', content: text });
    addMessageBubble('user', text);
    saveMessages();

    // 显示打字动画
    addTypingIndicator();
    _isWaiting = true;

    // 构建消息列表
    var apiMessages = [{ role: 'system', content: SU_SHI_SYSTEM }];
    if (MODE_PROMPTS[mode]) {
      apiMessages.push({ role: 'system', content: MODE_PROMPTS[mode] });
    }
    // 加入最近20条历史消息作为上下文
    var recentMsgs = _messages.slice(-20);
    for (var rmi = 0; rmi < recentMsgs.length; rmi++) {
      var m = recentMsgs[rmi];
      if (m.role === 'user' || m.role === 'assistant') {
        apiMessages.push({ role: m.role, content: m.content });
      }
    }

    _abortController = new AbortController();

    var body = {
      model: config.model || 'deepseek-chat',
      messages: apiMessages,
      temperature: 0.9,
      max_tokens: 800
    };

    console.log('Su Shi Chat: sending to', config.endpoint, 'model:', body.model, 'messages:', apiMessages.length);

    fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + config.apiKey
      },
      body: JSON.stringify(body),
      signal: _abortController.signal
    })
    .then(function(res) {
      console.log('Su Shi Chat: response status', res.status);
      if (!res.ok) {
        return res.text().then(function(body) {
          var msg;
          try { var err = JSON.parse(body); msg = err.error && err.error.message ? err.error.message : body; }
          catch(e) { msg = body.slice(0, 300); }
          throw new Error('HTTP ' + res.status + ': ' + msg);
        });
      }
      return res.json();
    })
    .then(function(data) {
      console.log('Su Shi Chat: response received');
      var content = data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : null;
      if (!content) throw new Error('API 返回格式异常，未找到 choices[0].message.content');

      removeTypingIndicator();
      _messages.push({ role: 'assistant', content: content });
      addMessageBubble('assistant', content);
      saveMessages();
      _isWaiting = false;
      _abortController = null;
    })
    .catch(function(err) {
      removeTypingIndicator();
      _isWaiting = false;
      _abortController = null;
      if (err.name === 'AbortError') return;

      console.error('Su Shi Chat API Error:', err.message);

      var errMsg = '抱歉，东坡先生暂时无法回应。\n\n' + err.message;
      if (err.message.indexOf('401') > -1 || err.message.indexOf('Unauthorized') > -1) {
        errMsg = '🔑 API Key 无效，请前往 🤖 AI赋诗 页面重新配置 DeepSeek API Key。';
      } else if (err.message.indexOf('429') > -1) {
        errMsg = '⏳ API 请求过于频繁，请稍后再试。';
      } else if (err.message.indexOf('quota') > -1 || err.message.indexOf('Insufficient') > -1 || err.message.indexOf('402') > -1) {
        errMsg = '💰 API 额度不足，请前往 DeepSeek 平台充值。';
      } else if (err.message.indexOf('Failed to fetch') > -1 || err.message.indexOf('NetworkError') > -1) {
        errMsg = '🌐 网络连接失败，请检查网络后重试。\n\n' + err.message;
      }
      _messages.push({ role: 'assistant', content: errMsg });
      addMessageBubble('assistant', errMsg);
      saveMessages();
    });
  }

  /* ================================================================
     HTML 转义
     ================================================================ */
  function escHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

})();
