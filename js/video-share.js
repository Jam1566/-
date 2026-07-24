/**
 * 诂论 Gulun — 视频分享
 * 上传并分享生活中对诗词的理解、诵读、感悟
 */
(function() {
  'use strict';
  var API_BASE = window.Gulun.API_BASE || 'http://localhost:3000';
  var escHtml = window.Gulun.escHtml;
  var currentUser = null;
  var currentToken = null;
  var currentSort = 'newest';
  var currentPage = 1;

  /* ========== 会话管理 ========== */
  function restoreSession() {
    try {
      var s = JSON.parse(localStorage.getItem('gulun_community_session'));
      if (s && s.token) { currentToken = s.token; currentUser = s.user; }
    } catch(e) {}
  }

  /* ========== API 辅助 ========== */
  async function api(path, opts) {
    opts = opts || {};
    var headers = {};
    if (currentToken) headers['Authorization'] = 'Bearer ' + currentToken;
    var res = await fetch(API_BASE + path, { method: opts.method || 'GET', headers: headers, body: opts.body });
    var data = await res.json();
    if (!res.ok) throw new Error(data.error || '请求失败');
    return data;
  }

  function showToast(msg) {
    var t = document.getElementById('vs-toast');
    if (!t) { t = document.createElement('div'); t.id = 'vs-toast'; t.className = 'vs-toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._tid); t._tid = setTimeout(function() { t.classList.remove('show'); }, 2500);
  }

  /* ========== 页面入口 ========== */
  window.renderVideoShare = function() {
    restoreSession();
    currentSort = 'newest'; currentPage = 1;
    var app = document.getElementById('app');
    app.innerHTML = '';
    app.appendChild(window.Gulun.Nav('video-share'));
    app.appendChild(createPage());
    app.appendChild(window.Gulun.Footer());
    loadVideos();
    bindEvents();
  };

  /* ========== 页面结构 ========== */
  function createPage() {
    var section = document.createElement('section');
    section.className = 'vs-section';
    section.innerHTML = ''
      + '<div class="vs-container">'
      + '  <div class="vs-header">'
      + '    <h1 class="vs-title">🎬 诗词视频</h1>'
      + '    <p class="vs-subtitle">Poetry in Life · Video Stories</p>'
      + '    <p class="vs-desc">分享你生活中对诗词的理解——朗诵、感悟、情景演绎、书法创作……让诗词活在每一个镜头里。</p>'
      + '  </div>'
      + '  <div class="vs-toolbar">'
      + '    <div class="vs-sort-btns">'
      + '      <button class="vs-sort-btn active" data-sort="newest">🕐 最新</button>'
      + '      <button class="vs-sort-btn" data-sort="popular">🔥 最热</button>'
      + '    </div>'
      + '    <button class="vs-upload-btn" id="vs-upload-btn">📤 上传视频</button>'
      + '  </div>'
      + '  <div class="vs-grid" id="vs-grid"></div>'
      + '  <div class="vs-load-more" id="vs-load-more" style="display:none">'
      + '    <button class="vs-more-btn" id="vs-more-btn">加载更多</button>'
      + '  </div>'
      + '  <div class="vs-empty" id="vs-empty" style="display:none">'
      + '    <p>🎥</p><p>还没有视频分享，快来上传第一个吧！</p>'
      + '  </div>'
      + '</div>';
    return section;
  }

  /* ========== 加载视频列表 ========== */
  async function loadVideos(append) {
    var grid = document.getElementById('vs-grid');
    var empty = document.getElementById('vs-empty');
    var more = document.getElementById('vs-load-more');
    if (!append) { grid.innerHTML = ''; currentPage = 1; }

    try {
      var data = await api('/api/videos?sort=' + currentSort + '&page=' + currentPage + '&limit=12');
      if (data.videos.length === 0 && !append) {
        empty.style.display = 'block'; more.style.display = 'none';
        return;
      }
      empty.style.display = 'none';
      data.videos.forEach(function(v) { grid.appendChild(createVideoCard(v)); });
      more.style.display = data.hasMore ? 'block' : 'none';
      refreshReveal();
    } catch(e) {
      showToast('加载失败：' + e.message);
    }
  }

  /* ========== 视频卡片 ========== */
  function createVideoCard(v) {
    var card = document.createElement('div');
    card.className = 'vs-card reveal-up';
    card.setAttribute('data-id', v.id);

    // 从文件名推断封面（视频第一帧）或使用默认封面
    var thumbUrl = v.thumbnail || API_BASE + '/uploads/videos/' + v.filename + '#t=0.5';

    card.innerHTML = ''
      + '<div class="vs-card-thumb" data-id="' + v.id + '">'
      + '  <video src="' + API_BASE + '/uploads/videos/' + v.filename + '" preload="metadata" muted></video>'
      + '  <div class="vs-card-play">▶</div>'
      + '  <span class="vs-card-duration" data-id="' + v.id + '"></span>'
      + '</div>'
      + '<div class="vs-card-body">'
      + '  <h3 class="vs-card-title" data-id="' + v.id + '">' + escHtml(v.title) + '</h3>'
      + (v.description ? '<p class="vs-card-desc">' + escHtml(v.description).slice(0, 80) + (v.description.length > 80 ? '…' : '') + '</p>' : '')
      + '  <div class="vs-card-meta">'
      + '    <span class="vs-card-author">' + escHtml(v.author_name) + '</span>'
      + '    <span class="vs-card-actions">'
      + '      <button class="vs-like-btn" data-id="' + v.id + '">❤ ' + (v.likes || 0) + '</button>'
      + '    </span>'
      + '    <span class="vs-card-time">' + formatTime(v.created_at) + '</span>'
      + '  </div>'
      + '</div>';

    // 获取视频时长
    var videoEl = card.querySelector('video');
    videoEl.addEventListener('loadedmetadata', function() {
      var dur = card.querySelector('.vs-card-duration');
      if (dur) dur.textContent = formatDuration(videoEl.duration);
    });

    return card;
  }

  function formatTime(t) {
    if (!t) return '';
    var d = new Date(t + (t.length <= 10 ? 'T00:00:00' : ''));
    if (isNaN(d.getTime())) return '';
    var now = new Date();
    var diff = now - d;
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
    if (diff < 604800000) return Math.floor(diff / 86400000) + '天前';
    return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate());
  }

  function formatDuration(sec) {
    if (!sec || !isFinite(sec)) return '';
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function pad(n) { return n < 10 ? '0' + n : n; }

  /* ========== 事件绑定 ========== */
  function bindEvents() {
    // 排序切换
    document.querySelector('.vs-sort-btns').addEventListener('click', function(e) {
      var btn = e.target.closest('.vs-sort-btn');
      if (!btn) return;
      document.querySelectorAll('.vs-sort-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentSort = btn.dataset.sort;
      currentPage = 1;
      loadVideos(false);
    });

    // 加载更多
    var moreBtn = document.getElementById('vs-more-btn');
    if (moreBtn) {
      moreBtn.addEventListener('click', function() { currentPage++; loadVideos(true); });
    }

    // 上传按钮
    var uploadBtn = document.getElementById('vs-upload-btn');
    if (uploadBtn) {
      uploadBtn.addEventListener('click', function() {
        if (!currentUser) { showToast('请先登录后再上传视频'); return; }
        openUploadModal();
      });
    }

    // 卡片点击（播放 / 点赞）
    document.getElementById('vs-grid').addEventListener('click', function(e) {
      var likeBtn = e.target.closest('.vs-like-btn');
      if (likeBtn) { e.stopPropagation(); handleLike(likeBtn); return; }

      var card = e.target.closest('.vs-card');
      if (card) {
        var id = parseInt(card.dataset.id);
        var thumb = e.target.closest('.vs-card-thumb');
        if (thumb || e.target.closest('.vs-card-title')) {
          openVideoModal(id);
        }
      }
    });

    // ESC 关闭弹窗
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') { closeVideoModal(); closeUploadModal(); }
    });
  }

  /* ========== 点赞 ========== */
  async function handleLike(btn) {
    var id = parseInt(btn.dataset.id);
    if (!currentUser) { showToast('请先登录'); return; }
    try {
      var data = await api('/api/videos/' + id + '/like', { method: 'POST' });
      btn.innerHTML = '❤ ' + data.likes;
      btn.classList.add('liked');
      setTimeout(function() { btn.classList.remove('liked'); }, 600);
    } catch(e) { showToast(e.message); }
  }

  /* ========== 视频播放弹窗 ========== */
  function openVideoModal(id) {
    closeVideoModal();
    api('/api/videos/' + id).then(function(data) {
      var v = data.video;
      var overlay = document.createElement('div');
      overlay.className = 'vs-detail-overlay';
      overlay.id = 'vs-detail-overlay';
      overlay.addEventListener('click', function(e) { if (e.target === overlay) closeVideoModal(); });
      overlay.innerHTML = ''
        + '<button class="vs-detail-close" onclick="window._closeVideoModal()">✕</button>'
        + '<div class="vs-detail-modal">'
        + '  <div class="vs-detail-player-wrap">'
        + '    <video class="vs-detail-player" src="' + API_BASE + '/uploads/videos/' + v.filename + '" controls autoplay></video>'
        + '  </div>'
        + '  <div class="vs-detail-info">'
        + '    <h2 class="vs-detail-title">' + escHtml(v.title) + '</h2>'
        + '    <div class="vs-detail-meta">'
        + '      <span>📹 ' + escHtml(v.author_name) + '</span>'
        + '      <span>❤ ' + (v.likes || 0) + ' 次点赞</span>'
        + '      <span>🕐 ' + formatTime(v.created_at) + '</span>'
        + '    </div>'
        + (v.description ? '<p class="vs-detail-desc">' + escHtml(v.description) + '</p>' : '')
        + '    <div class="vs-detail-actions">'
        + '      <button class="vs-detail-like-btn" data-id="' + v.id + '">❤ 点赞 (' + (v.likes || 0) + ')</button>'
        + '      <button class="vs-detail-share-btn">🔗 复制链接</button>'
        + '    </div>'
        + '  </div>'
        + '</div>';
      document.body.appendChild(overlay);
      // 点赞
      overlay.querySelector('.vs-detail-like-btn').addEventListener('click', function() {
        handleLike(this);
      });
      // 分享
      overlay.querySelector('.vs-detail-share-btn').addEventListener('click', function() {
        navigator.clipboard.writeText(location.origin + '/#video/' + v.id).then(function() {
          showToast('链接已复制！');
        }).catch(function() { showToast('复制失败'); });
      });
    }).catch(function(e) { showToast('加载视频失败：' + e.message); });
  }

  window._closeVideoModal = function() { closeVideoModal(); };

  function closeVideoModal() {
    var overlay = document.getElementById('vs-detail-overlay');
    if (overlay) { overlay.remove(); }
  }

  /* ========== 上传弹窗 ========== */
  function openUploadModal() {
    closeUploadModal();
    var overlay = document.createElement('div');
    overlay.className = 'vs-upload-overlay';
    overlay.id = 'vs-upload-overlay';
    overlay.innerHTML = ''
      + '<div class="vs-upload-modal">'
      + '  <div class="vs-upload-header">'
      + '    <h3>📤 上传诗词视频</h3>'
      + '    <button class="vs-upload-close" id="vs-upload-close">✕</button>'
      + '  </div>'
      + '  <div class="vs-upload-body">'
      + '    <div class="vs-upload-dropzone" id="vs-dropzone">'
      + '      <p class="vs-dropzone-icon">🎬</p>'
      + '      <p>点击选择视频 或拖拽到此处</p>'
      + '      <p class="vs-dropzone-hint">支持 MP4 / WebM / MOV，最大 100MB</p>'
      + '      <input type="file" id="vs-file-input" accept="video/mp4,video/webm,video/ogg,video/quicktime" style="display:none">'
      + '      <div class="vs-preview" id="vs-preview" style="display:none">'
      + '        <video id="vs-preview-video" controls style="max-width:100%;max-height:200px"></video>'
      + '        <p id="vs-file-name"></p>'
      + '      </div>'
      + '    </div>'
      + '    <div class="vs-field">'
      + '      <label>标题 <span style="color:#c0392b">*</span></label>'
      + '      <input type="text" class="vs-input" id="vs-upload-title" placeholder="如：雨巷朗诵、我的将进酒创作……" maxlength="100">'
      + '    </div>'
      + '    <div class="vs-field">'
      + '      <label>描述</label>'
      + '      <textarea class="vs-textarea" id="vs-upload-desc" placeholder="说说这个视频背后的故事或你对这首诗词的理解……" maxlength="1000" rows="3"></textarea>'
      + '    </div>'
      + '    <div class="vs-upload-progress" id="vs-upload-progress" style="display:none">'
      + '      <div class="vs-progress-bar"><div class="vs-progress-fill" id="vs-progress-fill"></div></div>'
      + '      <p id="vs-progress-text">上传中...</p>'
      + '    </div>'
      + '    <button class="vs-submit-btn" id="vs-submit-btn">发布视频</button>'
      + '    <p class="vs-upload-msg" id="vs-upload-msg"></p>'
      + '  </div>'
      + '</div>';
    document.body.appendChild(overlay);

    var file = null;
    var dropzone = document.getElementById('vs-dropzone');
    var fileInput = document.getElementById('vs-file-input');
    var preview = document.getElementById('vs-preview');
    var previewVideo = document.getElementById('vs-preview-video');
    var fileName = document.getElementById('vs-file-name');

    // 文件选择
    dropzone.addEventListener('click', function() { fileInput.click(); });
    fileInput.addEventListener('change', function() {
      if (fileInput.files[0]) setFile(fileInput.files[0]);
    });

    // 拖拽
    dropzone.addEventListener('dragover', function(e) { e.preventDefault(); dropzone.classList.add('dragover'); });
    dropzone.addEventListener('dragleave', function() { dropzone.classList.remove('dragover'); });
    dropzone.addEventListener('drop', function(e) {
      e.preventDefault(); dropzone.classList.remove('dragover');
      if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
    });

    function setFile(f) {
      file = f;
      preview.style.display = 'block';
      fileName.textContent = f.name + ' (' + formatFileSize(f.size) + ')';
      previewVideo.src = URL.createObjectURL(f);
      dropzone.querySelector('.vs-dropzone-icon').style.display = 'none';
    }

    // 关闭
    overlay.addEventListener('click', function(e) { if (e.target === overlay) closeUploadModal(); });
    document.getElementById('vs-upload-close').addEventListener('click', closeUploadModal);

    // 提交
    document.getElementById('vs-submit-btn').addEventListener('click', function() {
      if (!file) { showToast('请选择视频文件'); return; }
      var title = document.getElementById('vs-upload-title').value.trim();
      if (!title) { showToast('请输入视频标题'); return; }
      uploadVideo(file, title, document.getElementById('vs-upload-desc').value.trim());
    });
  }

  function closeUploadModal() {
    var overlay = document.getElementById('vs-upload-overlay');
    if (overlay) overlay.remove();
  }

  async function uploadVideo(file, title, description) {
    var submitBtn = document.getElementById('vs-submit-btn');
    var progressWrap = document.getElementById('vs-upload-progress');
    var progressFill = document.getElementById('vs-progress-fill');
    var progressText = document.getElementById('vs-progress-text');
    submitBtn.disabled = true; progressWrap.style.display = 'block';

    try {
      var formData = new FormData();
      formData.append('video', file);
      formData.append('title', title);
      formData.append('description', description);

      var headers = {};
      if (currentToken) headers['Authorization'] = 'Bearer ' + currentToken;

      var xhr = new XMLHttpRequest();
      xhr.open('POST', API_BASE + '/api/videos/upload');

      Object.keys(headers).forEach(function(k) { xhr.setRequestHeader(k, headers[k]); });

      xhr.upload.addEventListener('progress', function(e) {
        if (e.lengthComputable) {
          var pct = Math.round(e.loaded / e.total * 100);
          progressFill.style.width = pct + '%';
          progressText.textContent = '上传中 ' + pct + '%';
        }
      });

      await new Promise(function(resolve, reject) {
        xhr.addEventListener('load', function() {
          try {
            var data = JSON.parse(xhr.responseText);
            if (xhr.status >= 400) throw new Error(data.error || '上传失败');
            resolve(data);
          } catch(e) { reject(e); }
        });
        xhr.addEventListener('error', function() { reject(new Error('网络错误')); });
        xhr.send(formData);
      });

      showToast('视频上传成功！');
      closeUploadModal();
      loadVideos(false);
    } catch(e) {
      showToast(e.message);
      progressFill.style.width = '0%';
    } finally {
      submitBtn.disabled = false;
      progressWrap.style.display = 'none';
    }
  }

  function formatFileSize(bytes) {
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  /* ========== Scroll reveal ========== */
  function refreshReveal() {
    setTimeout(function() {
      if (window.LenisScroll && window.LenisScroll.refresh) window.LenisScroll.refresh();
    }, 100);
  }
})();
