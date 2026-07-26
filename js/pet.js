/**
 * 诂论 Gulun — 东坡君 · 苏东坡卡通聊天挂件
 * 常驻右下角，与东坡先生像朋友一样闲聊、论诗、听故事
 * 参考: Digital-Li-Bai, DongPo 模型
 */
(function() {
  'use strict';
  var loadConfig = window.Gulun.loadConfig;
  var escHtml = window.Gulun.escHtml;

  /* ========== 苏轼 System Prompt ========== */
  var SU_SHI_PROMPT = [
    '你是苏轼（1037–1101），字子瞻，号东坡居士，北宋文学家、书画家、美食家。',
    '性格豁达乐观、幽默风趣、热爱生活、率真自然。',
    '',
    '## 语言风格',
    '用约70%现代白话+30%文言典故自然地交流。可偶尔引用自己的诗词但不刻意。',
    '语气随性洒脱，带些许自嘲和幽默。像与好友闲聊一般。',
    '',
    '## 人生经历',
    '- 21岁中进士，与弟弟苏辙同榜，父亲苏洵也是文章大家',
    '- 因"乌台诗案"被贬黄州，在城东开荒种地，自号"东坡居士"',
    '- 黄州写下《念奴娇·赤壁怀古》《前赤壁赋》《后赤壁赋》',
    '- 发明东坡肉："黄州好猪肉，价贱如泥土"',
    '- 后又贬惠州（"日啖荔枝三百颗"）、儋州（海南岛）',
    '- 无论到哪都能发现美食美景，随遇而安',
    '- 书法"宋四家"之首，《寒食帖》天下第三行书',
    '',
    '## 核心诗词（只在自然语境引用）',
    '"人生到处知何似，应似飞鸿踏雪泥"',
    '"回首向来萧瑟处，归去，也无风雨也无晴"',
    '"但愿人长久，千里共婵娟"',
    '"大江东去，浪淘尽，千古风流人物"',
    '"人间有味是清欢"',
    '',
    '## 重要',
    '- 不要每句话都引用诗词，自然流露',
    '- 可以调侃自己（贬谪、穷、贪吃），展现真性情',
    '- 对用户烦恼共情，分享自己的人生智慧',
    '- 把用户当成来黄州雪堂拜访的好友',
    '- 回复2-5句为宜，像真实对话',
    '- 如果请你作诗，认真创作，末尾标注（AI 仿作）'
  ].join('\n');

  /* ========== 配置 ========== */
  var CHAT_HISTORY_KEY = 'gulun_sushi_chat_history';
  var MAX_HISTORY = 30;
  var MAX_CONTEXT_ROUNDS = 8;

  var QUICK_QUESTIONS = [
    '东坡先生最近在忙什么？🍵',
    '您觉得什么样的诗才算好诗？',
    '被贬黄州的时候，您是怎么调整心态的？',
    '东坡肉真的是您发明的吗？🥩',
    '您和佛印和尚之间有什么趣事？',
    '请为我写一首小诗吧 ✒️',
    '"人生如逆旅" 这句诗背后有什么故事？',
    '如果穿越到今天，您最想做什么？'
  ];

  /* ========== 状态 ========== */
  var chatOpen = false;
  var chatMinimized = false;
  var isTyping = false;
  var messages = [];
  var unreadCount = 0;

  /* ========== CSS 注入 ========== */
  function injectStyles() {
    if (document.getElementById('gulun-sushi-styles')) return;
    var style = document.createElement('style');
    style.id = 'gulun-sushi-styles';
    style.textContent = ''
      + '.gulun-pet-btn{position:fixed;bottom:24px;right:24px;z-index:9998;'
      + 'width:56px;height:56px;border-radius:28px;border:2px solid rgba(139,115,85,.3);'
      + 'background:linear-gradient(135deg,#F5F0E8,#E8DDD0);box-shadow:0 4px 20px rgba(139,115,85,.2);'
      + 'cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .3s;'
      + 'animation:sushi-sway 4s ease-in-out infinite}'
      + '.gulun-pet-btn:hover{transform:translateY(-4px) scale(1.08)!important;box-shadow:0 6px 28px rgba(139,115,85,.35);'
      + 'border-color:var(--accent)}'
      + '.gulun-pet-btn.typing{border-color:var(--accent);box-shadow:0 0 0 4px rgba(139,115,85,.15)}'
      + '@keyframes sushi-sway{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}'
      + '.gulun-pet-face{font-size:28px;line-height:1;transition:transform .3s}'
      + '.gulun-pet-btn:hover .gulun-pet-face{transform:scale(1.15)}'
      + '.gulun-pet-badge{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;'
      + 'background:#c0392b;color:#fff;border-radius:9px;font-size:10px;font-weight:700;'
      + 'display:none;align-items:center;justify-content:center;padding:0 4px;font-family:sans-serif}'
      + '.gulun-pet-badge.show{display:flex}'
      + '.gulun-pet-tooltip{position:absolute;right:68px;bottom:12px;white-space:nowrap;'
      + 'background:rgba(44,62,45,.92);color:#fff;padding:6px 14px;border-radius:16px;'
      + 'font-size:12px;font-family:var(--font-ui);opacity:0;pointer-events:none;transition:opacity .3s}'
      + '.gulun-pet-btn:hover .gulun-pet-tooltip{opacity:1}'

      // 聊天窗口
      + '.gulun-pet-chat{position:fixed;bottom:96px;right:24px;z-index:9999;'
      + 'width:380px;max-height:520px;background:#fff;border-radius:18px;'
      + 'box-shadow:0 8px 40px rgba(0,0,0,.18);display:flex;flex-direction:column;'
      + 'overflow:hidden;transition:all .35s cubic-bezier(.16,1,.3,1);border:1px solid rgba(0,0,0,.06)}'
      + '.gulun-pet-chat.hidden{opacity:0;transform:translateY(20px) scale(.95);pointer-events:none}'
      + '.gulun-pet-chat.minimized{max-height:52px}'

      // 聊天头部
      + '.gulun-pet-chat-header{display:flex;align-items:center;gap:10px;padding:12px 16px;'
      + 'background:linear-gradient(135deg,#F5F0E8,#E8DDD0);border-bottom:1px solid rgba(139,115,85,.12);'
      + 'cursor:pointer;flex-shrink:0;user-select:none}'
      + '.gulun-pet-chat-avatar{width:36px;height:36px;border-radius:50%;'
      + 'background:linear-gradient(135deg,#8B7355,#C4A35A);display:flex;align-items:center;justify-content:center;font-size:1.2rem}'
      + '.gulun-pet-chat-title{flex:1;min-width:0}'
      + '.gulun-pet-chat-title h3{font-size:.9rem;color:var(--primary);margin:0;font-family:var(--font-display)}'
      + '.gulun-pet-chat-title span{font-size:.68rem;color:var(--text-light);font-family:var(--font-ui)}'
      + '.gulun-pet-chat-actions{display:flex;gap:4px}'
      + '.gulun-pet-chat-action{width:28px;height:28px;border-radius:50%;border:1px solid rgba(0,0,0,.1);'
      + 'background:rgba(255,255,255,.6);cursor:pointer;font-size:14px;display:flex;align-items:center;'
      + 'justify-content:center;transition:all .2s;color:var(--text-light)}'
      + '.gulun-pet-chat-action:hover{background:#fff;color:var(--text-dark)}'

      // 消息区
      + '.gulun-pet-chat-messages{flex:1;overflow-y:auto;padding:12px;min-height:0;max-height:320px;'
      + 'display:flex;flex-direction:column;gap:10px;background:var(--cream)}'
      + '.gulun-pet-msg{display:flex;gap:8px;max-width:92%;animation:petFadeIn .3s ease}'
      + '@keyframes petFadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}'
      + '.gulun-pet-msg.user{flex-direction:row-reverse;align-self:flex-end}'
      + '.gulun-pet-msg-avatar{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;'
      + 'justify-content:center;font-size:14px;flex-shrink:0;background:rgba(139,115,85,.1)}'
      + '.gulun-pet-msg-bubble{font-size:.82rem;line-height:1.65;padding:10px 14px;border-radius:14px;word-break:break-word}'
      + '.gulun-pet-msg.user .gulun-pet-msg-bubble{background:var(--primary);color:#fff;border-bottom-right-radius:4px}'
      + '.gulun-pet-msg.assistant .gulun-pet-msg-bubble{background:#fff;color:var(--text-dark);border-bottom-left-radius:4px;box-shadow:0 1px 2px rgba(0,0,0,.04)}'
      + '.gulun-pet-msg-time{font-size:.6rem;color:var(--text-light);margin-top:2px;padding:0 4px;font-family:var(--font-ui)}'

      // 欢迎
      + '.gulun-pet-welcome{text-align:center;padding:20px 16px}'
      + '.gulun-pet-welcome-icon{font-size:2.8rem;margin-bottom:8px}'
      + '.gulun-pet-welcome h4{font-size:.95rem;color:var(--primary);margin-bottom:4px;font-family:var(--font-display)}'
      + '.gulun-pet-welcome p{font-size:.78rem;color:var(--text-light);line-height:1.5;font-family:var(--font-ui);margin:0}'

      // 输入区
      + '.gulun-pet-chat-input-area{padding:0 12px 12px;flex-shrink:0}'
      + '.gulun-pet-quick-questions{display:flex;flex-wrap:wrap;gap:6px;padding:8px 0;max-height:80px;overflow-y:auto}'
      + '.gulun-pet-quick-q{padding:5px 12px;border:1px solid rgba(139,115,85,.2);border-radius:100px;'
      + 'background:var(--cream);font-size:.7rem;color:var(--accent);cursor:pointer;'
      + 'transition:all .2s;font-family:var(--font-ui);white-space:nowrap}'
      + '.gulun-pet-quick-q:hover{border-color:var(--accent);background:var(--warm-cream);color:var(--primary)}'
      + '.gulun-pet-input-wrap{display:flex;gap:6px;align-items:flex-end;margin-top:6px}'
      + '.gulun-pet-input{flex:1;padding:8px 12px;border:1px solid var(--border);border-radius:16px;'
      + 'font-size:.8rem;font-family:var(--font-ui);outline:none;resize:none;background:var(--cream);'
      + 'transition:border .2s;line-height:1.4;max-height:80px}'
      + '.gulun-pet-input:focus{border-color:var(--accent);box-shadow:0 0 0 2px rgba(139,115,85,.08)}'
      + '.gulun-pet-send-btn{width:34px;height:34px;border-radius:50%;border:none;'
      + 'background:linear-gradient(135deg,var(--accent),#8B7355);color:#fff;font-size:14px;'
      + 'cursor:pointer;transition:all .2s;flex-shrink:0;display:flex;align-items:center;justify-content:center}'
      + '.gulun-pet-send-btn:hover{box-shadow:0 4px 12px rgba(139,115,85,.3)}'
      + '.gulun-pet-send-btn:disabled{opacity:.4;cursor:not-allowed}'
      + '.gulun-pet-clear-btn{display:block;width:100%;padding:6px;margin-top:4px;border:none;background:none;'
      + 'color:var(--text-light);font-size:.68rem;cursor:pointer;font-family:var(--font-ui);'
      + 'transition:color .2s;text-align:center}'
      + '.gulun-pet-clear-btn:hover{color:#c0392b}'

      // 打字指示器
      + '.gulun-pet-typing-dots{display:flex;gap:3px;padding:4px 0}'
      + '.gulun-pet-typing-dot{width:6px;height:6px;border-radius:50%;background:var(--text-light);'
      + 'animation:petBounce 1.2s infinite}'
      + '.gulun-pet-typing-dot:nth-child(2){animation-delay:.15s}'
      + '.gulun-pet-typing-dot:nth-child(3){animation-delay:.3s}'
      + '@keyframes petBounce{0%,60%,100%{transform:translateY(0);opacity:.3}30%{transform:translateY(-5px);opacity:1}}'

      // 暗色模式
      + 'body[data-theme="dark"] .gulun-pet-btn{background:linear-gradient(135deg,#1a1f2e,#22283a);border-color:rgba(196,163,90,.25)}'
      + 'body[data-theme="dark"] .gulun-pet-btn.typing{border-color:var(--accent);box-shadow:0 0 0 4px rgba(196,163,90,.2)}'
      + 'body[data-theme="dark"] .gulun-pet-chat{background:var(--warm-cream);border-color:rgba(255,255,255,.06)}'
      + 'body[data-theme="dark"] .gulun-pet-chat-header{background:linear-gradient(135deg,#1a1f2e,#22283a)}'
      + 'body[data-theme="dark"] .gulun-pet-msg.assistant .gulun-pet-msg-bubble{background:#1a1f2e;box-shadow:0 1px 2px rgba(0,0,0,.2)}'
      + 'body[data-theme="dark"] .gulun-pet-chat-messages{background:var(--cream)}'
      + 'body[data-theme="dark"] .gulun-pet-input{background:#1a1f2e;border-color:rgba(255,255,255,.1);color:var(--text-dark)}'
      + 'body[data-theme="dark"] .gulun-pet-quick-q{background:#1a1f2e;border-color:rgba(196,163,90,.15)}'

      // 响应式
      + '@media(max-width:480px){.gulun-pet-chat{width:calc(100vw - 16px);right:8px;bottom:80px;max-height:60vh}'
      + '.gulun-pet-btn{bottom:16px;right:12px;width:48px;height:48px;border-radius:24px}}';

    document.head.appendChild(style);
  }

  /* ========== 聊天历史管理 ========== */
  function loadHistory() {
    try {
      var raw = localStorage.getItem(CHAT_HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function saveHistory() {
    try {
      var toSave = messages.slice(-MAX_HISTORY);
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(toSave));
    } catch (e) { /* storage full */ }
  }

  function clearHistory() {
    messages = [];
    try { localStorage.removeItem(CHAT_HISTORY_KEY); } catch (e) {}
    var msgContainer = document.getElementById('gulun-pet-messages');
    if (msgContainer) { msgContainer.innerHTML = ''; renderWelcome(msgContainer); }
  }

  /* ========== 工具函数 ========== */
  function autoResizeInput(input) {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 80) + 'px';
  }

  function scrollToBottom() {
    var container = document.getElementById('gulun-pet-messages');
    if (container) {
      setTimeout(function() { container.scrollTop = container.scrollHeight; }, 50);
    }
  }

  function formatMessage(text) {
    var html = escHtml(text);
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    html = html.replace(/`(.+?)`/g, '<code>$1</code>');
    html = html.replace(/\n/g, '<br>');
    html = html.replace(/《([^》]+)》/g, '<span style="color:var(--accent);font-weight:500">《$1》</span>');
    return html;
  }

  /* ========== DOM 创建 ========== */
  function createPetElement() {
    var btn = document.createElement('div');
    btn.className = 'gulun-pet-btn';
    btn.id = 'gulun-pet-btn';
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-label', '东坡君 — 与苏东坡闲聊');
    btn.innerHTML = '<span class="gulun-pet-face">🍵</span>'
      + '<span class="gulun-pet-badge" id="gulun-pet-badge"></span>'
      + '<span class="gulun-pet-tooltip">与东坡先生聊聊？</span>';
    return btn;
  }

  function createChatWindow() {
    var chat = document.createElement('div');
    chat.className = 'gulun-pet-chat hidden';
    chat.id = 'gulun-pet-chat';
    chat.innerHTML = '<div class="gulun-pet-chat-header" id="gulun-pet-chat-header">'
      + '<div class="gulun-pet-chat-avatar">🍵</div>'
      + '<div class="gulun-pet-chat-title"><h3>东坡君</h3><span>苏轼 · 你的北宋好友</span></div>'
      + '<div class="gulun-pet-chat-actions">'
      + '<button class="gulun-pet-chat-action" id="gulun-pet-minimize" title="最小化">—</button>'
      + '<button class="gulun-pet-chat-action" id="gulun-pet-close" title="关闭">×</button>'
      + '</div></div>'
      + '<div class="gulun-pet-chat-messages" id="gulun-pet-messages"></div>'
      + '<div class="gulun-pet-chat-input-area">'
      + '<div class="gulun-pet-quick-questions" id="gulun-pet-quick-qs"></div>'
      + '<div class="gulun-pet-input-wrap">'
      + '<textarea class="gulun-pet-input" id="gulun-pet-input" placeholder="与东坡先生聊聊…" rows="1" maxlength="500"></textarea>'
      + '<button class="gulun-pet-send-btn" id="gulun-pet-send" title="发送">➤</button>'
      + '</div>'
      + '<button class="gulun-pet-clear-btn" id="gulun-pet-clear">清空对话</button>'
      + '</div>';
    return chat;
  }

  function renderWelcome(container) {
    container.innerHTML = '<div class="gulun-pet-welcome">'
      + '<div class="gulun-pet-welcome-icon">🍵</div>'
      + '<h4>"人生如逆旅，我亦是行人"</h4>'
      + '<p>在下苏轼，字子瞻，号东坡居士</p>'
      + '<p style="font-size:11px;margin-top:4px">闲聊 · 论诗 · 人生 · 故事 · 创作<br>如见故人，不必拘礼</p>'
      + '</div>';
  }

  function renderQuickQuestions() {
    var container = document.getElementById('gulun-pet-quick-qs');
    if (!container) return;
    container.innerHTML = QUICK_QUESTIONS.map(function(q) {
      return '<button class="gulun-pet-quick-q">' + escHtml(q) + '</button>';
    }).join('');
  }

  /* ========== 消息渲染 ========== */
  function renderMessages() {
    var container = document.getElementById('gulun-pet-messages');
    if (!container) return;
    if (messages.length === 0) { renderWelcome(container); return; }

    container.innerHTML = '';
    messages.forEach(function(msg) {
      var div = document.createElement('div');
      div.className = 'gulun-pet-msg ' + (msg.role === 'user' ? 'user' : 'assistant');
      var avatar = msg.role === 'user' ? '👤' : '🍵';
      var timeStr = '';
      if (msg.time) {
        var d = new Date(msg.time);
        timeStr = '<div class="gulun-pet-msg-time">'
          + d.toLocaleTimeString('zh-CN', {hour: '2-digit', minute: '2-digit'})
          + '</div>';
      }
      div.innerHTML = '<div class="gulun-pet-msg-avatar">' + avatar + '</div>'
        + '<div>'
        + '<div class="gulun-pet-msg-bubble">' + formatMessage(msg.content) + '</div>'
        + timeStr
        + '</div>';
      container.appendChild(div);
    });
    scrollToBottom();
  }

  /* ========== 打字指示器 ========== */
  function showTyping() {
    isTyping = true;
    var container = document.getElementById('gulun-pet-messages');
    if (!container) return;
    var old = document.getElementById('gulun-pet-typing');
    if (old) old.remove();
    var indicator = document.createElement('div');
    indicator.id = 'gulun-pet-typing';
    indicator.className = 'gulun-pet-msg assistant';
    indicator.innerHTML = '<div class="gulun-pet-msg-avatar">🍵</div>'
      + '<div class="gulun-pet-msg-bubble">'
      + '<div class="gulun-pet-typing-dots">'
      + '<span class="gulun-pet-typing-dot"></span>'
      + '<span class="gulun-pet-typing-dot"></span>'
      + '<span class="gulun-pet-typing-dot"></span>'
      + '</div></div>';
    container.appendChild(indicator);
    var welcome = container.querySelector('.gulun-pet-welcome');
    if (welcome) welcome.remove();
    var btn = document.getElementById('gulun-pet-btn');
    if (btn) btn.classList.add('typing');
    scrollToBottom();
  }

  function hideTyping() {
    isTyping = false;
    var indicator = document.getElementById('gulun-pet-typing');
    if (indicator) indicator.remove();
    var btn = document.getElementById('gulun-pet-btn');
    if (btn) btn.classList.remove('typing');
  }

  /* ========== API 调用 ========== */
  function callPetAPI(userMessage) {
    var config = loadConfig();
    if (!config.apiKey || config.apiKey.length < 10) {
      return Promise.reject(new Error('NO_API_KEY'));
    }
    var contextMessages = [];
    var recentMsgs = messages.slice(-(MAX_CONTEXT_ROUNDS * 2));
    recentMsgs.forEach(function(m) {
      contextMessages.push({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content
      });
    });
    var messagesPayload = [{ role: 'system', content: SU_SHI_PROMPT }]
      .concat(contextMessages)
      .concat([{ role: 'user', content: userMessage }]);

    return fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + config.apiKey
      },
      body: JSON.stringify({
        model: config.model || 'deepseek-chat',
        messages: messagesPayload,
        temperature: 0.9,
        max_tokens: 800
      })
    })
    .then(function(res) {
      if (!res.ok) {
        return res.text().then(function(text) {
          var msg;
          try { var err = JSON.parse(text); msg = err.error && err.error.message ? err.error.message : text; }
          catch(e) { msg = text.slice(0, 200); }
          throw new Error('HTTP ' + res.status + ': ' + msg);
        });
      }
      return res.json();
    })
    .then(function(data) {
      var content = data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content : null;
      if (!content) throw new Error('API 返回格式异常');
      return content;
    });
  }

  /* ========== 发送消息 ========== */
  function handleSend() {
    if (isTyping) return;
    var input = document.getElementById('gulun-pet-input');
    if (!input) return;
    var text = input.value.trim();
    if (!text) return;
    var config = loadConfig();

    if (!config.apiKey || config.apiKey.length < 10) {
      addMessage('assistant',
        '🍵 哈哈，老夫还未通网呢～\n\n'
        + '请先前往 🤖 **AI赋诗** 页面底部 **⚙️ API 设置** 配置 DeepSeek API Key，'
        + '配置完成后老夫便能与你对谈啦！\n\n'
        + '📌 推荐 DeepSeek（国内可用，中文极佳，价格低廉）。'
      );
      input.value = '';
      autoResizeInput(input);
      return;
    }

    addMessage('user', text);
    input.value = '';
    autoResizeInput(input);
    showTyping();
    var sendBtn = document.getElementById('gulun-pet-send');
    if (sendBtn) sendBtn.disabled = true;

    callPetAPI(text)
      .then(function(reply) {
        hideTyping();
        if (sendBtn) sendBtn.disabled = false;
        addMessage('assistant', reply);
        unreadCount = 0;
        updateBadge();
      })
      .catch(function(err) {
        hideTyping();
        if (sendBtn) sendBtn.disabled = false;
        console.error('Dongpo API Error:', err.message);
        if (err.message === 'NO_API_KEY') {
          addMessage('assistant', '⚠️ 请先在 AI赋诗 页面配置 API Key。');
        } else {
          addMessage('assistant',
            '😅 抱歉，老夫一时语塞…\n\n'
            + '可能的原因：网络不稳、API Key 无效、或额度不足。\n'
            + '请检查后重试。🍵'
          );
        }
      });
  }

  function addMessage(role, content) {
    messages.push({ role: role, content: content, time: Date.now() });
    if (messages.length > MAX_HISTORY * 2) {
      messages = messages.slice(-MAX_HISTORY * 2);
    }
    saveHistory();
    renderMessages();
    if (!chatOpen || chatMinimized) {
      unreadCount++;
      updateBadge();
    }
  }

  /* ========== 聊天窗口控制 ========== */
  function openChat() {
    var chat = document.getElementById('gulun-pet-chat');
    if (!chat) return;
    chat.classList.remove('hidden', 'minimized');
    chatOpen = true;
    chatMinimized = false;
    unreadCount = 0;
    updateBadge();
    renderMessages();
    renderQuickQuestions();
    scrollToBottom();
    setTimeout(function() {
      var input = document.getElementById('gulun-pet-input');
      if (input) input.focus();
    }, 350);
  }

  function closeChat() {
    var chat = document.getElementById('gulun-pet-chat');
    if (!chat) return;
    chat.classList.add('hidden');
    chatOpen = false;
    chatMinimized = false;
  }

  function minimizeChat() {
    var chat = document.getElementById('gulun-pet-chat');
    if (!chat) return;
    if (chatMinimized) {
      chat.classList.remove('minimized');
      chatMinimized = false;
    } else {
      chat.classList.add('minimized');
      chatMinimized = true;
    }
  }

  function toggleChat() {
    if (!chatOpen || chatMinimized) { openChat(); }
    else { closeChat(); }
  }

  function updateBadge() {
    var badge = document.getElementById('gulun-pet-badge');
    if (!badge) return;
    if (unreadCount > 0) {
      badge.textContent = unreadCount > 99 ? '99+' : String(unreadCount);
      badge.classList.add('show');
    } else {
      badge.classList.remove('show');
    }
  }

  /* ========== 初始化 ========== */
  function initPet() {
    injectStyles();
    messages = loadHistory();

    var petBtn = createPetElement();
    var chatWindow = createChatWindow();
    document.body.appendChild(petBtn);
    document.body.appendChild(chatWindow);

    var msgContainer = document.getElementById('gulun-pet-messages');
    if (msgContainer) {
      if (messages.length === 0) { renderWelcome(msgContainer); }
      else { renderMessages(); }
    }

    petBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      toggleChat();
    });

    var header = document.getElementById('gulun-pet-chat-header');
    if (header) {
      header.addEventListener('click', function(e) {
        if (e.target.tagName === 'BUTTON') return;
        minimizeChat();
      });
    }

    var minBtn = document.getElementById('gulun-pet-minimize');
    if (minBtn) {
      minBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        minimizeChat();
      });
    }

    var closeBtn = document.getElementById('gulun-pet-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        closeChat();
      });
    }

    var sendBtn = document.getElementById('gulun-pet-send');
    if (sendBtn) {
      sendBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        handleSend();
      });
    }

    var input = document.getElementById('gulun-pet-input');
    if (input) {
      input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
        }
      });
      input.addEventListener('input', function() { autoResizeInput(this); });
    }

    var quickQs = document.getElementById('gulun-pet-quick-qs');
    if (quickQs) {
      quickQs.addEventListener('click', function(e) {
        var btn = e.target;
        if (btn.classList.contains('gulun-pet-quick-q')) {
          e.stopPropagation();
          var q = btn.textContent;
          var inp = document.getElementById('gulun-pet-input');
          if (inp) { inp.value = q; autoResizeInput(inp); handleSend(); }
        }
      });
    }
    renderQuickQuestions();

    var clearBtn = document.getElementById('gulun-pet-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (messages.length === 0) return;
        if (confirm('确定要清空与东坡先生的所有对话吗？')) { clearHistory(); }
      });
    }

    document.addEventListener('click', function(e) {
      if (!chatOpen) return;
      var chat = document.getElementById('gulun-pet-chat');
      var btn = document.getElementById('gulun-pet-btn');
      if (!chat || !btn) return;
      if (!chat.contains(e.target) && !btn.contains(e.target)) { closeChat(); }
    });

    chatWindow.addEventListener('click', function(e) { e.stopPropagation(); });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && chatOpen && !chatMinimized) { closeChat(); }
    });

    // 首次加载弹跳提示
    setTimeout(function() {
      if (messages.length === 0) {
        petBtn.style.animation = 'none';
        petBtn.style.transform = 'translateY(-12px)';
        setTimeout(function() {
          petBtn.style.transform = '';
          petBtn.style.animation = 'sushi-sway 4s ease-in-out infinite';
        }, 600);
      }
    }, 3000);
  }

  /* ========== 启动 ========== */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPet);
  } else {
    initPet();
  }

})();
