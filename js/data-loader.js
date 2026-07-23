/**
 * 诂论 Gulun — 数据加载器
 * 按需加载朝代分卷 JSON，提供搜索和 ID 查询
 */
(function(){
'use strict';

/* ================================================================
   全局状态
   ================================================================ */
var _index = null;          // 搜索索引数组
var _volumes = {};          // 已加载的分卷缓存 { 'tang': [...], 'song': [...] }
var _volumeMap = {};        // ID → 卷名映射
var _loadingVolumes = {};   // 正在加载中的卷 { 'tang': [callback1, ...] }
var _indexPromise = null;   // 索引加载 Promise

/* ================================================================
   卷定义 — 一个朝代可能对应多个卷文件
   ================================================================ */
var DYNASTY_VOLUMES = {
  '先秦':   ['pre-qin.json'],
  '汉':     ['han-weijin.json'],
  '三国·魏': ['han-weijin.json'],
  '东晋':   ['han-weijin.json'],
  '北朝':   ['han-weijin.json'],
  '魏晋':   ['han-weijin.json'],
  '五代':   ['han-weijin.json'],
  '唐':     ['tang-1.json', 'tang-2.json', 'tang-3.json'],
  '宋':     ['song.json'],
  '元':     ['yuan-ming.json'],
  '明':     ['yuan-ming.json'],
  '清':     ['qing.json']
};

var VOLUME_FILES = ['pre-qin.json','han-weijin.json','tang.json','song.json','yuan-ming.json','qing.json'];

/* ================================================================
   加载搜索索引
   ================================================================ */
function loadIndex() {
  if (_index) return Promise.resolve(_index);
  if (_indexPromise) return _indexPromise;

  _indexPromise = fetch('js/data/index.json')
    .then(function(r) {
      if (!r.ok) throw new Error('Index fetch failed: ' + r.status);
      return r.json();
    })
    .then(function(data) {
      _index = data;
      // 构建 ID → 卷映射
      data.forEach(function(p) {
        _volumeMap[p.i] = p.f;
      });
      return _index;
    })
    .catch(function(err) {
      console.warn('Failed to load search index, falling back to getAllPoems:', err);
      _index = []; // fallback to empty index
      _indexPromise = null;
      return _index;
    });

  return _indexPromise;
}

/* ================================================================
   搜索（在索引中）
   ================================================================ */
function searchIndex(query) {
  if (!_index || !_index.length) return [];
  var q = query.toLowerCase().trim();
  if (!q) return [];

  return _index.filter(function(p) {
    return (p.t && p.t.toLowerCase().indexOf(q) !== -1)
        || (p.p && p.p.toLowerCase().indexOf(q) !== -1)
        || (p.d && p.d.toLowerCase().indexOf(q) !== -1);
  });
}

/* ================================================================
   加载分卷
   ================================================================ */
function loadVolume(volumeFile) {
  // 缓存命中
  if (_volumes[volumeFile]) return Promise.resolve(_volumes[volumeFile]);

  // 正在加载中
  if (_loadingVolumes[volumeFile]) {
    return new Promise(function(resolve) {
      _loadingVolumes[volumeFile].push(resolve);
    });
  }

  _loadingVolumes[volumeFile] = [];

  return fetch('js/data/dynasties/' + volumeFile)
    .then(function(r) {
      if (!r.ok) throw new Error('Volume fetch failed: ' + volumeFile);
      return r.json();
    })
    .then(function(data) {
      _volumes[volumeFile] = data;
      // 更新 ID→卷映射
      data.forEach(function(p) {
        _volumeMap[p.id || p.i] = volumeFile;
      });
      // 通知等待中的回调
      var callbacks = _loadingVolumes[volumeFile] || [];
      callbacks.forEach(function(cb) { cb(data); });
      _loadingVolumes[volumeFile] = null;
      return data;
    })
    .catch(function(err) {
      console.error('Failed to load volume:', volumeFile, err);
      _loadingVolumes[volumeFile] = null;
      return [];
    });
}

/* ================================================================
   根据朝代加载对应分卷
   ================================================================ */
function loadDynastyVolume(dynasty) {
  var volFiles = DYNASTY_VOLUMES[dynasty];
  if (!volFiles || !volFiles.length) {
    return Promise.resolve([]);
  }
  // 加载该朝代对应的所有卷文件
  return Promise.all(volFiles.map(function(vf) { return loadVolume(vf); }))
    .then(function(results) {
      // 合并所有卷中属于该朝代的诗
      var all = [];
      results.forEach(function(poems) {
        poems.forEach(function(p) {
          if ((p.dynasty || p.d) === dynasty) all.push(p);
        });
      });
      return all;
    });
}

/* ================================================================
   根据 ID 获取单首诗
   ================================================================ */
function getPoemByIdAsync(id) {
  // 先检查旧数据
  if (typeof getPoemById === 'function') {
    var old = getPoemById(id);
    if (old) return Promise.resolve(old);
  }

  // 检查索引
  var volFile = _volumeMap[id];
  if (!volFile) {
    // 索引未加载，先加载索引
    return loadIndex().then(function() {
      volFile = _volumeMap[id];
      if (!volFile) return null;
      return loadVolume(volFile).then(function(poems) {
        return poems.find(function(p) { return (p.id || p.i) === id; }) || null;
      });
    });
  }

  // 检查是否已加载该卷
  if (_volumes[volFile]) {
    var found = _volumes[volFile].find(function(p) { return (p.id || p.i) === id; });
    if (found) return Promise.resolve(found);
  }

  return loadVolume(volFile).then(function(poems) {
    return poems.find(function(p) { return (p.id || p.i) === id; }) || null;
  });
}

/* ================================================================
   获取某朝代所有诗词（按需加载）
   ================================================================ */
function getPoemsByDynastyAsync(dynasty) {
  return loadDynastyVolume(dynasty);
}

/* ================================================================
   初始化：预加载索引
   ================================================================ */
function initLoader() {
  return loadIndex();
}

/* ================================================================
   暴露 API
   ================================================================ */
window.DataLoader = {
  init: initLoader,
  search: searchIndex,
  loadVolume: loadVolume,
  loadDynastyVolume: loadDynastyVolume,
  getPoemById: getPoemByIdAsync,
  getPoemsByDynasty: getPoemsByDynastyAsync,
  getIndex: function() { return _index; },
  isVolumeLoaded: function(f) { return !!_volumes[f]; },
  getVolumeFiles: function(dynasty) { return DYNASTY_VOLUMES[dynasty] || []; }
};

})();
