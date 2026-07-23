/**
 * 诂论 Gulun — 诗词数据构建脚本
 * 从 chinese-poetry npm 包提取数据，按朝代分卷，生成搜索索引
 * 用法: node scripts/build-poems.js
 */
var fs = require('fs');
var path = require('path');

var DATA_DIR = path.join(__dirname, '..', 'js', 'data', 'dynasties');
var INDEX_FILE = path.join(__dirname, '..', 'js', 'data', 'index.json');
var NPM_DIR = path.join(__dirname, '..', 'node_modules', 'chinese-poetry', 'dist');

// 确保输出目录存在
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// 著名诗人白名单（唐代）
var FAMOUS_TANG_POETS = new Set([
  '李白', '杜甫', '白居易', '王维', '孟浩然', '王昌龄', '李商隐', '杜牧',
  '刘禹锡', '柳宗元', '韩愈', '岑参', '高适', '王之涣', '王勃', '陈子昂',
  '孟郊', '贾岛', '李贺', '元稹', '张九龄', '韦应物', '刘长卿', '崔颢',
  '张继', '常建', '温庭筠', '罗隐', '皮日休', '陆龟蒙', '骆宾王', '卢照邻',
  '杨炯', '宋之问', '沈佺期', '贺知章', '张若虚', '崔涂', '郑谷', '司空图',
  '李绅', '张籍', '李颀', '綦毋潜', '丘为', '祖咏', '崔曙', '皇甫冉',
  '元结', '钱起', '韩翃', '戴叔伦', '卢纶', '李益', '司空曙', '张祜',
  '朱庆馀', '许浑', '马戴', '方干', '曹松', '秦韬玉', '杜荀鹤',
  '鱼玄机', '薛涛', '李冶', '刘采春'
]);

// 唐代诗人姓名映射（处理别名）
var TANG_NAME_MAP = {
  '太宗皇帝': '李世民',
  '玄宗皇帝': '李隆基',
  '上官昭容': '上官婉儿',
};

// 著名宋代词人
var FAMOUS_SONG_POETS = new Set([
  '苏轼', '辛弃疾', '李清照', '柳永', '欧阳修', '晏殊', '晏几道',
  '秦观', '周邦彦', '姜夔', '陆游', '范仲淹', '王安石', '岳飞',
  '文天祥', '张先', '贺铸', '吴文英', '史达祖', '蒋捷', '刘克庄',
  '张炎', '王沂孙', '周密', '陈亮', '刘过', '朱淑真', '唐婉',
  '李煜', '冯延巳', '温庭筠', '韦庄'
]);

// 额外著名诗人（非唐代）
var FAMOUS_OTHER = new Set([
  '陶渊明', '曹操', '曹植', '曹丕', '谢灵运', '谢朓', '鲍照',
  '庾信', '阮籍', '嵇康', '左思', '陆机', '潘岳', '王粲',
  '屈原', '宋玉', '司马相如', '扬雄', '张衡', '蔡琰',
  '于谦', '唐寅', '文徵明', '杨慎', '郑板桥', '袁枚', '纳兰性德',
  '龚自珍', '黄遵宪', '林则徐', '赵翼', '查慎行', '王士禛', '钱谦益',
  '马致远', '关汉卿', '白朴', '张养浩', '郑光祖', '王实甫', '汤显祖',
  '高启', '刘基', '杨基', '袁凯', '陈维崧', '朱彝尊', '顾贞观',
  '高鼎', '林升', '朱熹', '杨万里', '范成大', '叶绍翁', '翁卷'
]);

// 朝代映射
function mapDynasty(author, source) {
  // 根据来源推断朝代
  if (source === 'shijing') return '先秦';
  if (source === 'chuci') return '先秦';
  if (source === 'songci') {
    // 五代词人归入宋
    if (['李煜', '冯延巳', '温庭筠', '韦庄'].indexOf(author) !== -1) return '五代';
    return '宋';
  }
  if (source === 'tang') return '唐';
  if (source === 'yuanqu') return '元';
  if (source === 'caocao') return '三国·魏';
  if (source === 'nalan') return '清';
  return '未知';
}

// 收集统计数据
var stats = { total: 0, byDynasty: {} };
var allPoems = [];
var nextId = 3001;

// ============ 处理唐诗 ============
console.log('Processing Tang poems...');
var tangDir = path.join(NPM_DIR, 'quantangshi');
var tangFiles = fs.readdirSync(tangDir).filter(function(f) {
  return f.startsWith('poet.tang.') && f.endsWith('.json');
});

var tangCount = 0;
tangFiles.forEach(function(file) {
  var poems = JSON.parse(fs.readFileSync(path.join(tangDir, file), 'utf8'));
  poems.forEach(function(p) {
    var author = p.author || '佚名';
    if (FAMOUS_TANG_POETS.has(author) || TANG_NAME_MAP[author]) {
      var name = TANG_NAME_MAP[author] || author;
      allPoems.push({
        id: nextId++,
        title: (p.title || '').trim(),
        poet: name,
        dynasty: '唐',
        original: (p.paragraphs || []).join('\n'),
        titleEn: '',
        translation: '',
        analysis: '',
        translator: '',
        poetEn: '',
        poetYears: '',
        poetTitle: '',
        poetStyle: ''
      });
      tangCount++;
    }
  });
});
console.log('  Selected:', tangCount, 'Tang poems from', tangFiles.length, 'files');

// ============ 处理宋词 ============
console.log('Processing Song ci...');
var ciDir = path.join(NPM_DIR, 'songci');
var ciFiles = fs.readdirSync(ciDir).filter(function(f) { return f.endsWith('.json'); });

var songCount = 0;
ciFiles.forEach(function(file) {
  try {
    var data = JSON.parse(fs.readFileSync(path.join(ciDir, file), 'utf8'));
    // ci files can have nested structure
    var poems = [];
    if (Array.isArray(data)) {
      poems = data;
    } else if (data.contents) {
      poems = data.contents;
    } else if (typeof data === 'object') {
      // Some ci files group by author
      Object.keys(data).forEach(function(key) {
        var val = data[key];
        if (Array.isArray(val)) poems = poems.concat(val);
      });
    }
    poems.forEach(function(p) {
      var author = p.author || p.poet || '佚名';
      if (FAMOUS_SONG_POETS.has(author)) {
        var dynasty = '宋';
        if (['李煜', '冯延巳'].indexOf(author) !== -1) dynasty = '五代';
        if (['温庭筠', '韦庄'].indexOf(author) !== -1) dynasty = '唐';
        allPoems.push({
          id: nextId++,
          title: (p.title || p.rhythmic || '').trim(),
          poet: author,
          dynasty: dynasty,
          original: (p.paragraphs || []).join('\n'),
          titleEn: '',
          translation: '',
          analysis: '',
          translator: '',
          poetEn: '',
          poetYears: '',
          poetTitle: '',
          poetStyle: ''
        });
        songCount++;
      }
    });
  } catch(e) {
    console.error('  Error reading', file, e.message);
  }
});
console.log('  Selected:', songCount, 'Song ci from', ciFiles.length, 'files');

// ============ 处理诗经 ============
console.log('Processing Shijing...');
try {
  var shijing = JSON.parse(fs.readFileSync(path.join(NPM_DIR, 'shijing', 'shijing.json'), 'utf8'));
  shijing.forEach(function(p) {
    var content = '';
    if (typeof p.content === 'string') content = p.content;
    else if (Array.isArray(p.content)) content = p.content.join('\n');
    else if (Array.isArray(p.paragraphs)) content = p.paragraphs.join('\n');
    allPoems.push({
      id: nextId++,
      title: (p.title || p.chapter || '').trim(),
      poet: '佚名',
      dynasty: '先秦',
      original: content.trim(),
      poetTitle: '诗经',
      titleEn: '', translation: '', analysis: '', translator: '',
      poetEn: '', poetYears: '', poetStyle: ''
    });
  });
  console.log('  Selected:', shijing.length, 'Shijing poems');
} catch(e) {
  console.log('  Skipping Shijing:', e.message);
}

// ============ 处理楚辞 ============
console.log('Processing Chuci...');
try {
  var chuci = JSON.parse(fs.readFileSync(path.join(NPM_DIR, 'chuci', 'chuci.json'), 'utf8'));
  chuci.forEach(function(p) {
    var content = '';
    if (typeof p.content === 'string') content = p.content;
    else if (Array.isArray(p.content)) content = p.content.join('\n');
    else if (Array.isArray(p.paragraphs)) content = p.paragraphs.join('\n');
    allPoems.push({
      id: nextId++,
      title: (p.title || '').trim(),
      poet: (p.author || '屈原').trim(),
      dynasty: '先秦',
      original: content.trim(),
      poetTitle: '楚辞',
      titleEn: '', translation: '', analysis: '', translator: '',
      poetEn: '', poetYears: '', poetStyle: ''
    });
  });
  console.log('  Selected:', chuci.length, 'Chuci poems');
} catch(e) {
  console.log('  Skipping Chuci:', e.message);
}

// ============ 处理曹操诗集 ============
console.log('Processing Cao Cao poems...');
try {
  var ccDir = path.join(NPM_DIR, 'caocaoshiji');
  var ccFiles = fs.readdirSync(ccDir).filter(function(f) { return f.endsWith('.json'); });
  ccFiles.forEach(function(file) {
    var poems = JSON.parse(fs.readFileSync(path.join(ccDir, file), 'utf8'));
    if (!Array.isArray(poems)) poems = [poems];
    poems.forEach(function(p) {
      allPoems.push({
        id: nextId++,
        title: (p.title || '').trim(),
        poet: p.author || '曹操',
        dynasty: '三国·魏',
        original: (p.paragraphs || []).join('\n'),
        titleEn: '', translation: '', analysis: '', translator: '',
        poetEn: '', poetYears: '', poetTitle: '', poetStyle: ''
      });
    });
  });
  console.log('  Selected:', ccFiles.length, 'Cao Cao poem files');
} catch(e) {
  console.log('  Skipping Caocao:', e.message);
}

// ============ 处理元曲 ============
console.log('Processing Yuanqu...');
try {
  var yq = JSON.parse(fs.readFileSync(path.join(NPM_DIR, 'yuanqu', 'yuanqu.json'), 'utf8'));
  var yqCount = 0;
  yq.forEach(function(p) {
    var author = p.author || '佚名';
    if (FAMOUS_OTHER.has(author) || ['马致远', '关汉卿', '白朴', '张养浩', '郑光祖', '王实甫', '张可久', '乔吉', '贯云石', '徐再思'].indexOf(author) !== -1) {
      allPoems.push({
        id: nextId++,
        title: (p.title || '').trim(),
        poet: author,
        dynasty: '元',
        original: (p.paragraphs || []).join('\n'),
        titleEn: '', translation: '', analysis: '', translator: '',
        poetEn: '', poetYears: '', poetTitle: '', poetStyle: ''
      });
      yqCount++;
    }
  });
  console.log('  Selected:', yqCount, 'Yuanqu');
} catch(e) {
  console.log('  Skipping Yuanqu:', e.message);
}

// ============ 处理纳兰性德 ============
console.log('Processing Nalan Xingde...');
try {
  var nlDir = path.join(NPM_DIR, 'nalanxingde');
  var nlFiles = fs.readdirSync(nlDir).filter(function(f) { return f.endsWith('.json'); });
  nlFiles.forEach(function(file) {
    var poems = JSON.parse(fs.readFileSync(path.join(nlDir, file), 'utf8'));
    if (!Array.isArray(poems)) poems = [poems];
    poems.forEach(function(p) {
      allPoems.push({
        id: nextId++,
        title: (p.title || '').trim(),
        poet: '纳兰性德',
        dynasty: '清',
        original: (p.paragraphs || []).join('\n'),
        titleEn: '', translation: '', analysis: '', translator: '',
        poetEn: '', poetYears: '', poetTitle: '', poetStyle: ''
      });
    });
  });
  console.log('  Selected:', nlFiles.length, 'Nalan files');
} catch(e) {
  console.log('  Skipping Nalan:', e.message);
}

// ============ 处理蒙学（三字经、百家姓等） ============
console.log('Processing Mengxue...');
try {
  var mxDir = path.join(NPM_DIR, 'mengxue');
  var mxFiles = fs.readdirSync(mxDir).filter(function(f) { return f.endsWith('.json'); });
  mxFiles.forEach(function(file) {
    var poems = JSON.parse(fs.readFileSync(path.join(mxDir, file), 'utf8'));
    if (!Array.isArray(poems)) poems = [poems];
    poems.forEach(function(p) {
      allPoems.push({
        id: nextId++,
        title: (p.title || file.replace('.json','')).trim(),
        poet: '佚名',
        dynasty: '宋',
        original: (p.paragraphs || p.content || '').join ? (p.paragraphs || [p.content||'']).join('\n') : String(p.content||''),
        titleEn: '', translation: '', analysis: '', translator: '',
        poetEn: '', poetYears: '', poetTitle: '蒙学', poetStyle: ''
      });
    });
  });
  console.log('  Selected:', mxFiles.length, 'Mengxue files');
} catch(e) {
  console.log('  Skipping Mengxue:', e.message);
}

// ================================================================
// 按朝代分卷
// ================================================================
console.log('\n=== Organizing by dynasty ===');

var dynastyMap = {};
allPoems.forEach(function(p) {
  var d = p.dynasty;
  if (!dynastyMap[d]) dynastyMap[d] = [];
  dynastyMap[d].push(p);
});

// 朝代归类到文件
var volumeGroups = {
  'pre-qin.json':      ['先秦'],
  'han-weijin.json':   ['汉', '三国·魏', '东晋', '北朝', '魏晋', '五代'],
  'tang-1.json':       [], // Will be filled by splitting Tang poems
  'tang-2.json':       [],
  'tang-3.json':       [],
  'song.json':         ['宋'],
  'yuan-ming.json':    ['元', '明'],
  'qing.json':         ['清']
};

// 拆分唐诗为3个卷（每卷约3000-3500首）
var tangPoems = dynastyMap['唐'] || [];
var tangChunkSize = Math.ceil(tangPoems.length / 3);
for (var tc = 0; tc < 3; tc++) {
  var chunk = tangPoems.slice(tc * tangChunkSize, (tc + 1) * tangChunkSize);
  var volFile = 'tang-' + (tc + 1) + '.json';
  var outPath = path.join(DATA_DIR, volFile);
  fs.writeFileSync(outPath, JSON.stringify(chunk));
  var sizeKB = (fs.statSync(outPath).size / 1024).toFixed(1);
  console.log('  ' + volFile + ': ' + chunk.length + ' poems (' + sizeKB + ' KB)');
}

Object.keys(volumeGroups).forEach(function(volFile) {
  if (volFile.startsWith('tang-')) return; // Already handled
  var dyns = volumeGroups[volFile];
  var poems = [];
  dyns.forEach(function(d) {
    if (dynastyMap[d]) poems = poems.concat(dynastyMap[d]);
  });

  if (poems.length === 0) {
    // 如果有旧数据，保留
    var existingPath = path.join(DATA_DIR, volFile);
    if (fs.existsSync(existingPath)) {
      console.log('  ' + volFile + ': keeping existing (' + JSON.parse(fs.readFileSync(existingPath,'utf8')).length + ' poems)');
    } else {
      console.log('  ' + volFile + ': empty, skipping');
    }
    return;
  }

  var outPath = path.join(DATA_DIR, volFile);
  fs.writeFileSync(outPath, JSON.stringify(poems));
  var sizeKB = (fs.statSync(outPath).size / 1024).toFixed(1);
  console.log('  ' + volFile + ': ' + poems.length + ' poems (' + sizeKB + ' KB)');
});

// ================================================================
// 生成搜索索引
// ================================================================
console.log('\nGenerating search index...');
var tangIdx = 0;
var index = allPoems.map(function(p) {
  var volFile;
  if (p.dynasty === '唐') {
    if (tangIdx < tangChunkSize) volFile = 'tang-1.json';
    else if (tangIdx < tangChunkSize * 2) volFile = 'tang-2.json';
    else volFile = 'tang-3.json';
    tangIdx++;
  } else {
    volFile = findVolumeFile(p.dynasty);
  }
  return {
    i: p.id,
    t: p.title,
    p: p.poet,
    d: p.dynasty,
    f: volFile
  };
});

function findVolumeFile(dynasty, poemIndex) {
  if (dynasty === '唐') {
    // Split tang poems across 3 files
    if (poemIndex < tangChunkSize) return 'tang-1.json';
    if (poemIndex < tangChunkSize * 2) return 'tang-2.json';
    return 'tang-3.json';
  }
  var found = null;
  Object.keys(volumeGroups).forEach(function(volFile) {
    if (volumeGroups[volFile].indexOf(dynasty) !== -1) found = volFile;
  });
  return found || 'unknown.json';
}

fs.writeFileSync(INDEX_FILE, JSON.stringify(index));
console.log('Index: ' + index.length + ' entries');

// ================================================================
// 报告
// ================================================================
console.log('\n=== Summary ===');
console.log('Total poems:', allPoems.length);
Object.keys(dynastyMap).sort().forEach(function(d) {
  console.log('  ' + d + ': ' + dynastyMap[d].length);
});

// 清理 npm 包
console.log('\nDone! You can now run: npm uninstall chinese-poetry');
