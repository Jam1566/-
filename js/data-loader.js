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
   搜索（在索引中，支持拼音首字母）
   ================================================================ */
/* 拼音首字母映射（常见诗人姓氏 + 朝代） */
var PINYIN_INITIALS = {
  '李白':'lb','杜甫':'df','白居易':'bjy','王维':'ww','孟浩然':'mhr',
  '苏轼':'ss','李清照':'lqz','陆游':'ly','辛弃疾':'xqj','陶渊明':'tym',
  '屈原':'qy','杜牧':'dm','李商隐':'lsy','王安石':'was','欧阳修':'oyx',
  '柳宗元':'lzy','韩愈':'hy','刘禹锡':'lyx','王昌龄':'wcl','王之涣':'wzh',
  '李贺':'lh','贾岛':'jd','孟郊':'mj','韦应物':'wyw','刘长卿':'lzq',
  '秦观':'qg','周邦彦':'zby','姜夔':'jk','晏殊':'ys','柳永':'ly2',
  '范仲淹':'fzy','岳飞':'yf','文天祥':'wtx','杨万里':'ywl','范成大':'fcd',
  '谢灵运':'xly','鲍照':'bz','庾信':'yx','陈子昂':'cza','王勃':'wb',
  '骆宾王':'lbw','卢照邻':'lzl','贺知章':'hzz','张九龄':'zjl','王翰':'wh',
  '崔颢':'ch','高适':'gs','岑参':'cs','元稹':'yz','温庭筠':'wty',
  '韦庄':'wz','皮日休':'prx','罗隐':'ly3','寒山':'hs','王建':'wj',
  '张继':'zj','刘翰':'lh2','林则徐':'lzx','郑板桥':'zbq','王冕':'wm',
  '黄庭坚':'htj','卢仝':'lt','郭震':'gz','李群玉':'lqy','曹操':'cc',
  '曹植':'cz','曹丕':'cp','阮籍':'rj','嵇康':'jk2',
  '唐':'t','宋':'s','元':'y','明':'m','清':'q','汉':'h',
  '先秦':'xq','东晋':'dj','三国·魏':'sgw','北朝':'bc','魏晋':'wj2','五代':'wd'
};

function _pinyinMatch(text, query) {
  if (!text || !query) return false;
  // 精确中文匹配
  if (text.toLowerCase().indexOf(query) !== -1) return true;
  // 拼音首字母匹配
  var initials = PINYIN_INITIALS[text];
  if (initials && initials.indexOf(query) !== -1) return true;
  return false;
}

function searchIndex(query) {
  if (!_index || !_index.length) return [];
  var q = query.toLowerCase().trim();
  if (!q) return [];

  return _index.filter(function(p) {
    return _pinyinMatch(p.t || '', q)
        || _pinyinMatch(p.p || '', q)
        || _pinyinMatch(p.d || '', q);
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
