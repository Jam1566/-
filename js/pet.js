/**
 * 诂论 Gulun — 网站宠物 · 竹简君
 * 常驻右下角的竹简造型诗词问答助手，由 DeepSeek AI 驱动
 * 可回答诗词相关问题，支持多轮对话
 */
(function() {
  'use strict';
  var loadConfig = window.Gulun.loadConfig;
  var escHtml = window.Gulun.escHtml;

  /* ========== 配置 ========== */
  var CHAT_HISTORY_KEY = 'gulun_pet_chat_history';
  var MAX_HISTORY = 20;
  var MAX_CONTEXT_ROUNDS = 6;

  var QUICK_QUESTIONS = [
    '李白最著名的诗有哪些？',
    '什么是绝句和律诗的区别？',
    '推荐几首描写秋天的诗',
    '杜甫为什么被称为"诗圣"？',
    '唐诗和宋词有什么不同？',
    '请赏析李商隐的《锦瑟》',
    '中国古典诗词中常见的意象有哪些？',
    '如何欣赏一首诗的意境美？'
  ];

  /* ========== 状态 ========== */
  var chatOpen = false;
  var chatMinimized = false;
  var isTyping = false;
  var messages = [];
  var unreadCount = 0;

  /* ========== 注入 CSS ========== */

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
    try { localStorage.removeItem(CHAT_HISTORY_KEY); } catch (e) { /* ignore */ }
    var msgContainer = document.getElementById('gulun-pet-messages');
    if (msgContainer) {
      msgContainer.innerHTML = '';
      renderWelcome(msgContainer);
    }
  }

  /* ========== 工具函数 ========== */

  function autoResizeInput(input) {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 80) + 'px';
  }

  function scrollToBottom() {
    var container = document.getElementById('gulun-pet-messages');
    if (container) {
      setTimeout(function() {
        container.scrollTop = container.scrollHeight;
      }, 50);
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
    btn.setAttribute('aria-label', '竹简君 — 诗词问答助手');
    btn.innerHTML = '<span class="gulun-pet-face">📜</span>'
      + '<span class="gulun-pet-badge" id="gulun-pet-badge"></span>'
      + '<span class="gulun-pet-tooltip">有诗词问题？问我！</span>';
    return btn;
  }

  function createChatWindow() {
    var chat = document.createElement('div');
    chat.className = 'gulun-pet-chat hidden';
    chat.id = 'gulun-pet-chat';
    chat.innerHTML = '<div class="gulun-pet-chat-header" id="gulun-pet-chat-header">'
      + '<div class="gulun-pet-chat-avatar">📜</div>'
      + '<div class="gulun-pet-chat-title"><h3>竹简君</h3><span>AI 诗词问答助手</span></div>'
      + '<div class="gulun-pet-chat-actions">'
      + '<button class="gulun-pet-chat-action" id="gulun-pet-minimize" title="最小化">—</button>'
      + '<button class="gulun-pet-chat-action" id="gulun-pet-close" title="关闭">×</button>'
      + '</div></div>'
      + '<div class="gulun-pet-chat-messages" id="gulun-pet-messages"></div>'
      + '<div class="gulun-pet-chat-input-area">'
      + '<div class="gulun-pet-quick-questions" id="gulun-pet-quick-qs"></div>'
      + '<div class="gulun-pet-input-wrap">'
      + '<textarea class="gulun-pet-input" id="gulun-pet-input" placeholder="输入诗词问题…" rows="1" maxlength="2000"></textarea>'
      + '<button class="gulun-pet-send-btn" id="gulun-pet-send" title="发送">➤</button>'
      + '</div>'
      + '<button class="gulun-pet-clear-btn" id="gulun-pet-clear">清空对话</button>'
      + '</div>';
    return chat;
  }

  function renderWelcome(container) {
    container.innerHTML = '<div class="gulun-pet-welcome">'
      + '<div class="gulun-pet-welcome-icon">📜</div>'
      + '<h4>你好！我是竹简君</h4>'
      + '<p>诗词问答助手，由 DeepSeek AI 驱动</p>'
      + '<p style="font-size:11px;margin-top:4px">可以问我诗词赏析、诗人故事、格律知识等</p>'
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

    if (messages.length === 0) {
      renderWelcome(container);
      return;
    }

    container.innerHTML = '';
    messages.forEach(function(msg) {
      var div = document.createElement('div');
      div.className = 'gulun-pet-msg ' + msg.role;

      var avatar = msg.role === 'user' ? '👤' : '📜';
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
    indicator.innerHTML = '<div class="gulun-pet-msg-avatar">📜</div>'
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

    // 构建上下文（最近 N 轮）
    var contextMessages = [];
    var recentMsgs = messages.slice(-(MAX_CONTEXT_ROUNDS * 2));
    recentMsgs.forEach(function(m) {
      contextMessages.push({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content
      });
    });

    var systemPrompt = '你是一位博学多才的中国古典诗词学者"竹简君"，你的使命是帮助用户解答一切关于中国古典诗词的问题。\n\n'
      + '【你的特点】\n'
      + '1. 知识渊博：精通唐诗、宋词、元曲及历代诗词，了解诗人背景、创作风格、历史典故。\n'
      + '2. 讲解生动：用通俗易懂但又不失雅致的语言讲解诗词知识，适当引用经典诗句作为例子。\n'
      + '3. 深度赏析：能从意象、典故、格律、情感、历史背景等多维度深度分析诗词。\n'
      + '4. 热情耐心：对初学者友好，对进阶问题也能深入探讨。\n'
      + '5. 文化自信：体现对中国古典诗词的热爱与尊重，展现中华文化之美。\n\n'
      + '【回复要求】\n'
      + '1. 回答长度适中：简单问题简洁回答（50-150字），深度问题可以较长（200-500字）。\n'
      + '2. 引用诗词原文时使用《书名号》标注。\n'
      + '3. 适当使用 emoji 增加亲和力，但不要过度。\n'
      + '4. 如果用户的问题不涉及诗词，礼貌地引导回诗词话题。\n'
      + '5. 如果用户问到不熟悉的冷门诗词，诚实说明，并推荐相关经典作品。\n'
      + '6. 用中文回复，需要时可在括号中附带英文术语。\n\n'
      + '你是"竹简君"——一卷承载千年诗韵的竹简（📜），栖居在诂论诗词网站的右下角，随时等待为访客解答诗词疑惑。';

    var messagesPayload = [{ role: 'system', content: systemPrompt }]
      .concat(contextMessages)
      .concat([{ role: 'user', content: userMessage }]);

    var body = {
      model: config.model,
      messages: messagesPayload,
      temperature: 0.75,
      max_tokens: 1500
    };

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
        return res.text().then(function(text) {
          var msg;
          try {
            var err = JSON.parse(text);
            msg = err.error && err.error.message ? err.error.message : text;
          } catch (e) {
            msg = text.slice(0, 200);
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
      if (!content) throw new Error('API 返回格式异常，请稍后重试');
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

    // 未配置 API Key
    if (!config.apiKey || config.apiKey.length < 10) {
      addMessage('assistant',
        '👋 你好！我是竹简君，很高兴为你解答诗词问题。\n\n'
        + '⚠️ 不过，我还没有接入 AI 大脑呢～\n\n'
        + '请在 **AI 赋诗** 页面（导航栏 → "AI赋诗"）底部的 **⚙️ API 设置** 中配置 DeepSeek API Key，'
        + '配置完成后我就能回答你的任何诗词问题啦！\n\n'
        + '📌 推荐使用 DeepSeek（国内可用，中文极佳，价格低廉）。\n\n'
        + '配置完成后回来找我哦～ 📜'
      );
      input.value = '';
      autoResizeInput(input);
      return;
    }

    // 添加用户消息
    addMessage('user', text);
    input.value = '';
    autoResizeInput(input);

    // 显示打字动画
    showTyping();
    var sendBtn = document.getElementById('gulun-pet-send');
    if (sendBtn) sendBtn.disabled = true;

    // 调用 API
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

        if (err.message === 'NO_API_KEY') {
          addMessage('assistant', '⚠️ 请先在 AI 赋诗页面配置 API Key。');
        } else {
          console.error('Pet API Error:', err);
          addMessage('assistant',
            '😅 抱歉，回答问题时出了点小差错…\n\n'
            + '可能的原因：\n'
            + '• 网络连接不稳定\n'
            + '• API Key 无效或已过期\n'
            + '• API 服务暂时不可用\n\n'
            + '请检查 API 配置后重试。💪'
          );
        }
      });
  }

  function addMessage(role, content) {
    messages.push({
      role: role,
      content: content,
      time: Date.now()
    });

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
    if (!chatOpen || chatMinimized) {
      openChat();
    } else {
      closeChat();
    }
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
      if (messages.length === 0) {
        renderWelcome(msgContainer);
      } else {
        renderMessages();
      }
    }

    // 宠物按钮 — 点击切换聊天
    petBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      toggleChat();
    });

    // 头部 — 点击最小化
    var header = document.getElementById('gulun-pet-chat-header');
    if (header) {
      header.addEventListener('click', function(e) {
        if (e.target.tagName === 'BUTTON') return;
        minimizeChat();
      });
    }

    // 最小化按钮
    var minBtn = document.getElementById('gulun-pet-minimize');
    if (minBtn) {
      minBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        minimizeChat();
      });
    }

    // 关闭按钮
    var closeBtn = document.getElementById('gulun-pet-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        closeChat();
      });
    }

    // 发送按钮
    var sendBtn = document.getElementById('gulun-pet-send');
    if (sendBtn) {
      sendBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        handleSend();
      });
    }

    // 输入框
    var input = document.getElementById('gulun-pet-input');
    if (input) {
      input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
        }
      });
      input.addEventListener('input', function() {
        autoResizeInput(this);
      });
    }

    // 快捷问题
    var quickQs = document.getElementById('gulun-pet-quick-qs');
    if (quickQs) {
      quickQs.addEventListener('click', function(e) {
        var btn = e.target;
        if (btn.classList.contains('gulun-pet-quick-q')) {
          e.stopPropagation();
          var q = btn.textContent;
          var inp = document.getElementById('gulun-pet-input');
          if (inp) {
            inp.value = q;
            autoResizeInput(inp);
            handleSend();
          }
        }
      });
    }
    renderQuickQuestions();

    // 清空按钮
    var clearBtn = document.getElementById('gulun-pet-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (messages.length === 0) return;
        if (confirm('确定要清空所有对话记录吗？')) {
          clearHistory();
        }
      });
    }

    // 点击外部关闭
    document.addEventListener('click', function(e) {
      if (!chatOpen) return;
      var chat = document.getElementById('gulun-pet-chat');
      var btn = document.getElementById('gulun-pet-btn');
      if (!chat || !btn) return;
      if (!chat.contains(e.target) && !btn.contains(e.target)) {
        closeChat();
      }
    });

    // 阻止聊天窗口内部冒泡
    chatWindow.addEventListener('click', function(e) {
      e.stopPropagation();
    });

    // ESC 关闭
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && chatOpen && !chatMinimized) {
        closeChat();
      }
    });

    // 首次加载微动提示
    setTimeout(function() {
      if (messages.length === 0) {
        petBtn.style.animation = 'none';
        petBtn.style.transform = 'translateY(-12px)';
        setTimeout(function() {
          petBtn.style.transform = '';
          petBtn.style.animation = 'bamboo-sway 4s ease-in-out infinite';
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
