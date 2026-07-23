/**
 * 诂论 Gulun — 二十四节气诗词
 * 节气盘可视化 · 节气诗词浏览 · AI 赋诗
 */
(function(){
'use strict';

var Gulun = window.Gulun;
var escHtml = Gulun.escHtml;
var ce = Gulun.ce;

/* ========== 节气数据 ========== */
var SOLAR_TERMS = [
  // 春季
  {id:'li-chun',name:'立春',nameEn:'Start of Spring',pinyin:'Lì Chūn',season:'spring',index:1,dateRange:'2月3-5日',longitude:315,description:'立春是二十四节气之首，太阳到达黄经315°，标志着春季的开始。东风解冻，蛰虫始振，鱼陟负冰——阳气初生，万物复苏，大地从寒冬中醒来。',significance:'东风解冻 · 万物复苏',poemIds:[null]},
  {id:'yu-shui',name:'雨水',nameEn:'Rain Water',pinyin:'Yǔ Shuǐ',season:'spring',index:2,dateRange:'2月18-20日',longitude:330,description:'雨水节气，太阳到达黄经330°，冰雪消融，春雨润物。好雨知时节，当春乃发生——降水由雪转雨，草木萌动，大地回春的气息愈发浓郁。',significance:'冰雪消融 · 春雨润物',poemIds:[null]},
  {id:'jing-zhe',name:'惊蛰',nameEn:'Awakening of Insects',pinyin:'Jīng Zhé',season:'spring',index:3,dateRange:'3月5-7日',longitude:345,description:'惊蛰时节，太阳到达黄经345°，春雷始鸣，惊醒蛰伏于地下冬眠的昆虫。桃始华，仓庚鸣，鹰化为鸠——雷声是春天最有力的宣告。',significance:'春雷乍动 · 蛰虫惊醒',poemIds:[null]},
  {id:'chun-fen',name:'春分',nameEn:'Spring Equinox',pinyin:'Chūn Fēn',season:'spring',index:4,dateRange:'3月20-22日',longitude:0,description:'春分日太阳直射赤道，昼夜等长。玄鸟至，雷乃发声，始电——春色平分，阴阳相半，是春意最浓的时节，也是农耕播种的关键节点。',significance:'昼夜平分 · 春色正中',poemIds:[54]},
  {id:'qing-ming',name:'清明',nameEn:'Clear and Bright',pinyin:'Qīng Míng',season:'spring',index:5,dateRange:'4月4-6日',longitude:15,description:'清明既是节气又是传统节日，万物皆洁齐而清明。桐始华，田鼠化为鴽，虹始见——踏青祭祖，慎终追远，在追思中感受生命的流转与延续。',significance:'天清地明 · 慎终追远',poemIds:[51]},
  {id:'gu-yu',name:'谷雨',nameEn:'Grain Rain',pinyin:'Gǔ Yǔ',season:'spring',index:6,dateRange:'4月19-21日',longitude:30,description:'谷雨是春季最后一个节气，雨生百谷。萍始生，鸣鸠拂其羽，戴胜降于桑——春雨滋润万物，是播种移苗的最佳时节，也是牡丹盛开的季节。',significance:'雨生百谷 · 春将尽矣',poemIds:[null]},
  // 夏季
  {id:'li-xia',name:'立夏',nameEn:'Start of Summer',pinyin:'Lì Xià',season:'summer',index:7,dateRange:'5月5-7日',longitude:45,description:'立夏，太阳到达黄经45°，夏季开始。蝼蝈鸣，蚯蚓出，王瓜生——万物至此皆长大，绿树阴浓夏日长，生命进入最蓬勃的阶段。',significance:'万物繁茂 · 夏之始也',poemIds:[null]},
  {id:'xiao-man',name:'小满',nameEn:'Grain Buds',pinyin:'Xiǎo Mǎn',season:'summer',index:8,dateRange:'5月20-22日',longitude:60,description:'小满者，物致于此小得盈满。苦菜秀，靡草死，麦秋至——夏熟作物的籽粒开始灌浆饱满但尚未成熟，是小满未满，恰是最好。',significance:'小得盈满 · 麦穗初齐',poemIds:[null]},
  {id:'mang-zhong',name:'芒种',nameEn:'Grain in Ear',pinyin:'Máng Zhòng',season:'summer',index:9,dateRange:'6月5-7日',longitude:75,description:'芒种意为有芒之谷可稼种，是农事最繁忙的时节。螳螂生，鵙始鸣，反舌无声——既要收割又要播种，一分耕耘一分收获。',significance:'忙种忙收 · 耕耘有时',poemIds:[57]},
  {id:'xia-zhi',name:'夏至',nameEn:'Summer Solstice',pinyin:'Xià Zhì',season:'summer',index:10,dateRange:'6月20-22日',longitude:90,description:'夏至日太阳直射北回归线，白昼最长。鹿角解，蝉始鸣，半夏生——阳极阴生，万物繁盛至极，此后的每一天，阳光都在悄然缩短。',significance:'昼长至极 · 阳极阴生',poemIds:[null]},
  {id:'xiao-shu',name:'小暑',nameEn:'Minor Heat',pinyin:'Xiǎo Shǔ',season:'summer',index:11,dateRange:'7月6-8日',longitude:105,description:'小暑，暑为炎热之意，小暑即天气开始炎热但尚未极热。温风至，蟋蟀居宇，鹰始鸷——盛夏的序幕拉开，万物在热浪中积蓄力量。',significance:'暑气渐盛 · 伏天将至',poemIds:[null]},
  {id:'da-shu',name:'大暑',nameEn:'Major Heat',pinyin:'Dà Shǔ',season:'summer',index:12,dateRange:'7月22-24日',longitude:120,description:'大暑是一年中最热的时期。腐草为萤，土润溽暑，大雨时行——万物在极致的热烈中走向成熟，是夏天最后的狂欢。',significance:'炎炎至极 · 夏之将尽',poemIds:[null]},
  // 秋季
  {id:'li-qiu',name:'立秋',nameEn:'Start of Autumn',pinyin:'Lì Qiū',season:'autumn',index:13,dateRange:'8月7-9日',longitude:135,description:'立秋，太阳到达黄经135°，秋季开始。凉风至，白露降，寒蝉鸣——虽然暑气未消，但秋风已悄然潜入每一个夜晚，万物开始从繁茂走向成熟。',significance:'凉风至 · 秋之始也',poemIds:[52]},
  {id:'chu-shu',name:'处暑',nameEn:'End of Heat',pinyin:'Chǔ Shǔ',season:'autumn',index:14,dateRange:'8月22-24日',longitude:150,description:'处暑，意为"出暑"，炎热离开。鹰乃祭鸟，天地始肃，禾乃登——暑气消散，天高云淡，秋意渐浓，是收获的前奏。',significance:'暑气消散 · 秋意渐浓',poemIds:[null]},
  {id:'bai-lu',name:'白露',nameEn:'White Dew',pinyin:'Bái Lù',season:'autumn',index:15,dateRange:'9月7-9日',longitude:165,description:'白露，天气转凉，露珠凝白。鸿雁来，玄鸟归，群鸟养羞——蒹葭苍苍，白露为霜，这是秋天最富有诗意的节气。',significance:'露凝而白 · 秋色渐深',poemIds:[55]},
  {id:'qiu-fen',name:'秋分',nameEn:'Autumn Equinox',pinyin:'Qiū Fēn',season:'autumn',index:16,dateRange:'9月22-24日',longitude:180,description:'秋分日太阳直射赤道，昼夜再次等长。雷始收声，蛰虫坯户，水始涸——秋色平分，阴阳相半，是收获与感恩的季节。',significance:'昼夜平分 · 秋色正中',poemIds:[null]},
  {id:'han-lu',name:'寒露',nameEn:'Cold Dew',pinyin:'Hán Lù',season:'autumn',index:17,dateRange:'10月7-9日',longitude:195,description:'寒露，气温更低，露水更冷，即将凝结成霜。鸿雁来宾，雀入大水为蛤，菊有黄华——秋已深，寒意渐浓，菊花傲霜怒放。',significance:'露寒而凝 · 秋菊傲霜',poemIds:[null]},
  {id:'shuang-jiang',name:'霜降',nameEn:'Frost Descent',pinyin:'Shuāng Jiàng',season:'autumn',index:18,dateRange:'10月23-24日',longitude:210,description:'霜降是秋季最后一个节气，天气渐冷，初霜出现。豺乃祭兽，草木黄落，蛰虫咸俯——月落乌啼霜满天，秋意已尽，冬之将至。',significance:'气肃而凝 · 露结为霜',poemIds:[58]},
  // 冬季
  {id:'li-dong',name:'立冬',nameEn:'Start of Winter',pinyin:'Lì Dōng',season:'winter',index:19,dateRange:'11月7-8日',longitude:225,description:'立冬，太阳到达黄经225°，冬季开始。水始冰，地始冻，雉入大水为蜃——万物收藏，天地闭蓄，一年的轮回进入最后的篇章。',significance:'水始冰 · 冬之始也',poemIds:[null]},
  {id:'xiao-xue',name:'小雪',nameEn:'Minor Snow',pinyin:'Xiǎo Xuě',season:'winter',index:20,dateRange:'11月22-23日',longitude:240,description:'小雪，天气寒冷，降水形式由雨变为雪但量不大。虹藏不见，天气上升，闭塞而成冬——初雪轻飘，天地渐白，冬意愈发浓郁。',significance:'虹藏不见 · 初雪轻飘',poemIds:[null]},
  {id:'da-xue',name:'大雪',nameEn:'Major Snow',pinyin:'Dà Xuě',season:'winter',index:21,dateRange:'12月6-8日',longitude:255,description:'大雪时节，降雪量增大，天地苍茫。鹖鴠不鸣，虎始交，荔挺出——千山鸟飞绝，万径人踪灭，白雪覆盖的世界纯静而庄严。',significance:'天地苍茫 · 白雪皑皑',poemIds:[56]},
  {id:'dong-zhi',name:'冬至',nameEn:'Winter Solstice',pinyin:'Dōng Zhì',season:'winter',index:22,dateRange:'12月21-23日',longitude:270,description:'冬至日太阳直射南回归线，白昼最短。蚯蚓结，麋角解，水泉动——阴极阳生，一阳来复，冬至大如年，是希望与团圆的节气。',significance:'阴极阳生 · 一阳来复',poemIds:[53]},
  {id:'xiao-han',name:'小寒',nameEn:'Minor Cold',pinyin:'Xiǎo Hán',season:'winter',index:23,dateRange:'1月5-7日',longitude:285,description:'小寒，天气寒冷但尚未至极。雁北乡，鹊始巢，雉始鸲——三九严寒，却也是阳气悄然萌动之时，梅花在冰雪中绽放第一缕芬芳。',significance:'严寒初至 · 梅报春信',poemIds:[null]},
  {id:'da-han',name:'大寒',nameEn:'Major Cold',pinyin:'Dà Hán',season:'winter',index:24,dateRange:'1月20-21日',longitude:300,description:'大寒是一年中最冷的时期，也是二十四节气中的最后一个。鸡始乳，征鸟厉疾，水泽腹坚——极寒之中孕育着春的希望，一个新的轮回即将开始。',significance:'寒极必暖 · 周而复始',poemIds:[null]}
];

/* ========== 季节配置 ========== */
var SEASON_CONFIG = {
  spring: {color:'#6B8E23',lightColor:'#E8F0DC',label:'春 Spring',icon:'🌸',gradient:['#6B8E23','#8FBC8F']},
  summer: {color:'#C41E3A',lightColor:'#FCE4E8',label:'夏 Summer',icon:'☀️',gradient:['#C41E3A','#E85D75']},
  autumn: {color:'#C4A35A',lightColor:'#F5ECD7',label:'秋 Autumn',icon:'🍂',gradient:['#C4A35A','#D4B896']},
  winter: {color:'#4682B4',lightColor:'#E0ECF4',label:'冬 Winter',icon:'❄️',gradient:['#4682B4','#87CEEB']}
};

/* ========== 状态 ========== */
var activeTermId = null;
var filterSeason = null;

/* ========== 获取节气诗词 ========== */
function getPoemsForTerm(term) {
  if (!term.poemIds || term.poemIds.length === 0) return [];
  var poems = [];
  for (var i = 0; i < term.poemIds.length; i++) {
    var pid = term.poemIds[i];
    if (pid === null) continue;
    var poem = getPoemById(pid);
    if (poem) poems.push(poem);
  }
  // 检查 AI 缓存的诗词
  var cached = getCachedAIPoem(term.id);
  if (cached) poems.push(cached);
  return poems;
}

function getCachedAIPoem(termId) {
  try {
    var raw = localStorage.getItem('gulun_st_poem_' + termId);
    if (raw) return JSON.parse(raw);
  } catch(e) { /* ignore */ }
  return null;
}

function setCachedAIPoem(termId, poem) {
  try {
    localStorage.setItem('gulun_st_poem_' + termId, JSON.stringify(poem));
  } catch(e) { /* ignore */ }
}

function hasPoem(term) {
  var hasCurated = term.poemIds && term.poemIds.some(function(id) { return id !== null; });
  var hasCached = !!getCachedAIPoem(term.id);
  return hasCurated || hasCached;
}

/* ========== AI 诗词生成 ========== */
function generateSolarTermPoem(term, callback) {
  var config = Gulun.loadConfig();
  if (!config.apiKey) {
    callback({error:'请先配置 AI API 密钥。在 AI赋诗 页面设置您的 DeepSeek API Key。'});
    return;
  }

  var prompt = '你是一位精通中国古典诗词的学者。请为二十四节气中的「' + term.name + '」创作诗词。\n\n节气信息：\n- 时间：' + term.dateRange + '\n- 含义：' + term.significance + '\n- 描述：' + term.description + '\n\n要求：\n1. 创作一首七言绝句（四句，每句七字），严格押韵\n2. 体现该节气的自然特征和文化内涵\n3. 提供许渊冲风格的英文翻译\n4. 提供100字以内的简短赏析\n\n请以如下JSON格式回复（只返回JSON，不要其他文字）：\n{\n  "title": "诗题",\n  "poet": "AI·诂论",\n  "original": "诗句（七言绝句）",\n  "translation": "English translation",\n  "analysis": "赏析文字（100字以内）"\n}';

  fetch(config.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + config.apiKey
    },
    body: JSON.stringify({
      model: config.model || 'deepseek-chat',
      messages: [
        {role:'system',content:'你是精通中国古典诗词的学者，擅长创作符合传统格律的诗词。你只返回JSON，从不添加额外解释。'},
        {role:'user',content:prompt}
      ],
      temperature: 0.8,
      max_tokens: 2048
    })
  }).then(function(res) {
    if (!res.ok) throw new Error('API 请求失败: ' + res.status);
    return res.json();
  }).then(function(data) {
    var content = data.choices && data.choices[0] && data.choices[0].message.content;
    if (!content) throw new Error('AI 返回为空');
    // 提取 JSON
    var jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('无法解析AI返回的JSON');
    var poem = JSON.parse(jsonMatch[0]);
    poem.source = 'ai';
    poem.termId = term.id;
    setCachedAIPoem(term.id, poem);
    callback(null, poem);
  }).catch(function(e) {
    callback({error:e.message || 'AI 生成失败，请稍后重试'});
  });
}

/* ========== SVG 节气盘 ========== */
function renderWheel(container, activeId) {
  var svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 500 500');
  svg.setAttribute('class','st-wheel-svg');
  svg.setAttribute('aria-label','二十四节气盘');

  var cx = 250, cy = 250;
  var outerR = 210, innerR = 130;

  // 背景圆环
  var bgRing = document.createElementNS('http://www.w3.org/2000/svg','circle');
  bgRing.setAttribute('cx',cx);
  bgRing.setAttribute('cy',cy);
  bgRing.setAttribute('r',outerR);
  bgRing.setAttribute('fill','none');
  bgRing.setAttribute('stroke','var(--border)');
  bgRing.setAttribute('stroke-width','1');
  svg.appendChild(bgRing);

  // 绘制24段弧形
  for (var i = 0; i < SOLAR_TERMS.length; i++) {
    var term = SOLAR_TERMS[i];
    // 节气盘从立春(315°)开始，顺时针旋转
    var startAngle = (term.longitude - 90) * Math.PI / 180;
    var endAngle = startAngle + (15 * Math.PI / 180);
    var seg = term.longitude;

    var x1 = cx + outerR * Math.cos(startAngle);
    var y1 = cy + outerR * Math.sin(startAngle);
    var x2 = cx + outerR * Math.cos(endAngle);
    var y2 = cy + outerR * Math.sin(endAngle);
    var x3 = cx + innerR * Math.cos(endAngle);
    var y3 = cy + innerR * Math.sin(endAngle);
    var x4 = cx + innerR * Math.cos(startAngle);
    var y4 = cy + innerR * Math.sin(startAngle);

    var largeArc = 0; // 15度总是小弧
    var path = document.createElementNS('http://www.w3.org/2000/svg','path');
    var d = 'M' + x1 + ' ' + y1 +
            ' A' + outerR + ' ' + outerR + ' 0 ' + largeArc + ' 1 ' + x2 + ' ' + y2 +
            ' L' + x3 + ' ' + y3 +
            ' A' + innerR + ' ' + innerR + ' 0 ' + largeArc + ' 0 ' + x4 + ' ' + y4 +
            ' Z';
    path.setAttribute('d',d);
    path.setAttribute('fill',SEASON_CONFIG[term.season].color);
    path.setAttribute('opacity',activeId === term.id ? '1' : '0.75');
    path.setAttribute('stroke','#fff');
    path.setAttribute('stroke-width','1');
    path.setAttribute('class','st-wheel-segment' + (activeId === term.id ? ' active' : ''));
    path.setAttribute('data-term-id',term.id);
    path.setAttribute('cursor','pointer');

    // title 用于 hover 提示
    var title = document.createElementNS('http://www.w3.org/2000/svg','title');
    title.textContent = term.name + ' ' + term.nameEn + ' · ' + term.dateRange;
    path.appendChild(title);

    path.addEventListener('click',function(t){return function(){selectTerm(t.id);};}(term));
    svg.appendChild(path);
  }

  // 内圆背景
  var innerCircle = document.createElementNS('http://www.w3.org/2000/svg','circle');
  innerCircle.setAttribute('cx',cx);
  innerCircle.setAttribute('cy',cy);
  innerCircle.setAttribute('r',innerR);
  innerCircle.setAttribute('fill','var(--cream)');
  innerCircle.setAttribute('stroke','var(--border)');
  innerCircle.setAttribute('stroke-width','1');
  svg.appendChild(innerCircle);

  // 中心文字
  var centerText = document.createElementNS('http://www.w3.org/2000/svg','text');
  centerText.setAttribute('x',cx);
  centerText.setAttribute('y',cy + 8);
  centerText.setAttribute('text-anchor','middle');
  centerText.setAttribute('class','st-wheel-center-text');
  centerText.setAttribute('font-family','\'Noto Serif SC\', serif');
  centerText.setAttribute('font-size','2.5rem');
  centerText.setAttribute('fill','var(--primary)');
  centerText.textContent = '节';
  svg.appendChild(centerText);

  // 节气名称标签（在圆环中间位置）
  for (var j = 0; j < SOLAR_TERMS.length; j++) {
    var t = SOLAR_TERMS[j];
    var midAngle = ((t.longitude + 7.5) - 90) * Math.PI / 180;
    var labelR = (outerR + innerR) / 2;
    var lx = cx + labelR * Math.cos(midAngle);
    var ly = cy + labelR * Math.sin(midAngle);

    var label = document.createElementNS('http://www.w3.org/2000/svg','text');
    label.setAttribute('x',lx);
    label.setAttribute('y',ly + 4);
    label.setAttribute('text-anchor','middle');
    label.setAttribute('class','st-wheel-label');
    label.setAttribute('font-size','10');
    label.setAttribute('fill','#fff');
    label.setAttribute('font-family','\'Noto Sans SC\', sans-serif');
    label.setAttribute('font-weight','600');
    label.setAttribute('pointer-events','none');
    label.setAttribute('style','text-shadow:0 1px 2px rgba(0,0,0,0.3)');
    label.textContent = t.name;
    svg.appendChild(label);
  }

  container.innerHTML = '';
  container.appendChild(svg);
}

/* ========== 详情面板 ========== */
function renderDetail(container, term) {
  if (!term) {
    container.innerHTML = '<div style="text-align:center;padding:60px 20px;color:var(--text-light)"><div style="font-size:3rem;margin-bottom:16px">🌾</div><p>点击节气盘上的节气<br>查看详情与诗词</p></div>';
    return;
  }

  var seasonCfg = SEASON_CONFIG[term.season];
  var poems = getPoemsForTerm(term);
  var termIndex = SOLAR_TERMS.indexOf(term);
  var prevTerm = termIndex > 0 ? SOLAR_TERMS[termIndex - 1] : SOLAR_TERMS[23];
  var nextTerm = termIndex < 23 ? SOLAR_TERMS[termIndex + 1] : SOLAR_TERMS[0];

  var html = '';

  // 节气头部
  html += '<div class="st-detail-header">';
  html += '  <span class="st-detail-badge" style="background:' + seasonCfg.lightColor + ';color:' + seasonCfg.color + '">' + seasonCfg.icon + ' ' + seasonCfg.label + '</span>';
  html += '  <h2 class="st-detail-name">' + escHtml(term.name) + '</h2>';
  html += '  <p class="st-detail-name-en">' + escHtml(term.nameEn) + '</p>';
  html += '  <p class="st-detail-pinyin">' + escHtml(term.pinyin) + '</p>';
  html += '  <span class="st-detail-date">📅 ' + escHtml(term.dateRange) + '</span>';
  html += '</div>';

  // 节气描述
  html += '<div class="st-detail-body">';
  html += '  <p class="st-detail-desc">' + escHtml(term.description) + '</p>';
  html += '  <div class="st-detail-significance" style="border-left-color:' + seasonCfg.color + '">';
  html += '    <strong>节气要义</strong><br>' + escHtml(term.significance);
  html += '  </div>';

  // 诗词区域
  html += '<div class="st-poems-section">';
  if (poems.length > 0) {
    for (var i = 0; i < poems.length; i++) {
      var poem = poems[i];
      var isAI = poem.source === 'ai';
      html += '<div class="st-poem-card">';
      html += '  <div class="st-poem-card-header">';
      html += '    <h4 class="st-poem-card-title">' + escHtml(poem.title) + (isAI ? ' <span style="font-size:.7rem;background:var(--accent);color:#fff;padding:2px 8px;border-radius:100px;vertical-align:middle">AI 创作</span>' : '') + '</h4>';
      html += '    <p class="st-poem-card-poet">' + escHtml(poem.poet) + ' · ' + escHtml(poem.dynasty || '') + '</p>';
      html += '  </div>';
      html += '  <div class="st-poem-tabs">';
      html += '    <button class="st-poem-tab active" onclick="window._stSwitchPoemTab(this,\'original\')">📜 原文</button>';
      html += '    <button class="st-poem-tab" onclick="window._stSwitchPoemTab(this,\'translation\')">🌐 英译</button>';
      html += '    <button class="st-poem-tab" onclick="window._stSwitchPoemTab(this,\'analysis\')">🔍 赏析</button>';
      html += '  </div>';
      html += '  <div class="st-poem-tab-content active" data-tab="original"><pre class="st-poem-text">' + escHtml(poem.original) + '</pre></div>';
      html += '  <div class="st-poem-tab-content" data-tab="translation"><pre class="st-poem-text">' + escHtml(poem.translation || '') + '</pre></div>';
      html += '  <div class="st-poem-tab-content" data-tab="analysis"><div class="st-poem-analysis">' + (poem.analysis || '暂无赏析') + '</div></div>';
      html += '</div>';
    }
  } else {
    // 无诗词，显示 AI 生成按钮
    html += '<div class="st-no-poem">';
    html += '  <p>📭 此节气暂无收录诗词</p>';
    html += '  <p style="font-size:.8rem;color:var(--text-light);margin-bottom:16px">AI 可为您创作一首专属此节气的诗词</p>';
    html += '  <button class="st-generate-btn" id="st-generate-btn" onclick="window._stGeneratePoem(\'' + term.id + '\')">✨ AI 赋诗</button>';
    html += '  <div class="st-generate-msg" id="st-generate-msg"></div>';
    html += '</div>';
  }
  html += '</div>'; // st-poems-section

  html += '</div>'; // st-detail-body

  // 前后导航
  html += '<div class="st-detail-nav">';
  html += '  <button class="st-detail-nav-btn" onclick="window._stSelectTerm(\'' + prevTerm.id + '\')">← ' + escHtml(prevTerm.name) + '</button>';
  html += '  <button class="st-detail-nav-btn" onclick="window._stSelectTerm(\'' + nextTerm.id + '\')">' + escHtml(nextTerm.name) + ' →</button>';
  html += '</div>';

  container.innerHTML = html;
}

/* ========== 全部节气网格 ========== */
function renderAllTermsGrid(container, filter) {
  var terms = filter ? SOLAR_TERMS.filter(function(t){return t.season === filter;}) : SOLAR_TERMS;
  container.innerHTML = '';

  for (var i = 0; i < terms.length; i++) {
    var t = terms[i];
    var cfg = SEASON_CONFIG[t.season];
    var card = ce('div','st-grid-card');
    card.style.borderLeftColor = cfg.color;
    card.setAttribute('data-term-id',t.id);

    var poemIndicator = hasPoem(t) ? '<span class="st-grid-poem-indicator">📜 有诗</span>' : '';

    card.innerHTML = ''
      + '<span class="st-grid-season-dot" style="background:' + cfg.color + '"></span>'
      + '<span class="st-grid-season-label" style="color:' + cfg.color + '">' + cfg.icon + '</span>'
      + '<div class="st-grid-card-name">' + escHtml(t.name) + '</div>'
      + '<div class="st-grid-card-name-en">' + escHtml(t.nameEn) + '</div>'
      + '<div class="st-grid-card-date">📅 ' + escHtml(t.dateRange) + '</div>'
      + poemIndicator;
    card.addEventListener('click',function(term){return function(){selectTerm(term.id);};}(t));
    container.appendChild(card);
  }
}

/* ========== 季节筛选标签 ========== */
function renderSeasonTabs(container, activeSeason) {
  var seasons = ['spring','summer','autumn','winter'];
  container.innerHTML = '';
  for (var i = 0; i < seasons.length; i++) {
    var s = seasons[i];
    var cfg = SEASON_CONFIG[s];
    var btn = ce('button','st-season-tab ' + s);
    btn.textContent = cfg.icon + ' ' + cfg.label;
    btn.setAttribute('data-season',s);
    if (activeSeason === s) btn.classList.add('active');
    btn.addEventListener('click',function(season){return function(){
      filterSeason = (filterSeason === season) ? null : season;
      selectTerm(null);
      renderAllTermsGrid(document.getElementById('st-grid'),filterSeason);
      renderSeasonTabs(document.getElementById('st-season-tabs'),filterSeason);
      // 滚动到网格
      document.getElementById('st-grid').scrollIntoView({behavior:'smooth'});
    };}(s));
    container.appendChild(btn);
  }
}

/* ========== 选择节气 ========== */
window._stSelectTerm = function(termId) {
  selectTerm(termId);
};

function selectTerm(termId) {
  activeTermId = termId;
  var term = termId ? SOLAR_TERMS.find(function(t){return t.id === termId;}) : null;
  renderWheel(document.getElementById('st-wheel-wrap'),termId);
  renderDetail(document.getElementById('st-detail-panel'),term);
  if (term) {
    document.getElementById('st-detail-panel').scrollIntoView({behavior:'smooth',block:'start'});
  }
}

/* ========== AI 生成诗词 ========== */
window._stGeneratePoem = function(termId) {
  var term = SOLAR_TERMS.find(function(t){return t.id === termId;});
  if (!term) return;
  var btn = document.getElementById('st-generate-btn');
  var msg = document.getElementById('st-generate-msg');
  if (!btn || !msg) return;

  btn.disabled = true;
  btn.textContent = '⏳ AI 正在创作...';
  msg.textContent = '';

  generateSolarTermPoem(term, function(err, poem) {
    if (err) {
      btn.disabled = false;
      btn.textContent = '✨ AI 赋诗';
      msg.textContent = '⚠️ ' + err.error;
      msg.style.color = 'var(--accent)';
      return;
    }
    // 刷新详情面板
    renderDetail(document.getElementById('st-detail-panel'),term);
    // 刷新网格中的诗词指示器
    renderAllTermsGrid(document.getElementById('st-grid'),filterSeason);
  });
};

/* ========== 诗词 Tab 切换 ========== */
window._stSwitchPoemTab = function(btn, tabName) {
  var card = btn.closest('.st-poem-card');
  if (!card) return;
  card.querySelectorAll('.st-poem-tab').forEach(function(t){t.classList.remove('active');});
  btn.classList.add('active');
  card.querySelectorAll('.st-poem-tab-content').forEach(function(p){p.classList.remove('active');});
  var target = card.querySelector('.st-poem-tab-content[data-tab="' + tabName + '"]');
  if (target) target.classList.add('active');
};

/* ========== 主导出函数 ========== */
window.renderSolarTerms = function() {
  var app = document.getElementById('app');
  app.innerHTML = '';

  // 初始化状态
  filterSeason = null;
  // 根据当前日期自动选择最近的节气
  if (!activeTermId) {
    activeTermId = getCurrentTermId();
  }

  app.appendChild(Gulun.Nav('solar-terms'));

  // Hero
  var hero = ce('section','st-hero');
  hero.innerHTML = ''
    + '<div class="st-hero-content">'
    + '  <h1 class="st-hero-title">二十四节气</h1>'
    + '  <p class="st-hero-subtitle">The 24 Solar Terms</p>'
    + '  <p class="st-hero-desc">节气流转，诗意永恒<br>以诗为眼，感受中国人独有的时间美学</p>'
    + '</div>';
  app.appendChild(hero);

  // 主布局：节气盘 + 详情面板
  var main = ce('section','st-main-section');
  main.innerHTML = '<div class="st-main-layout">'
    + '<div class="st-wheel-col"><div id="st-wheel-wrap" class="st-wheel-wrap"></div></div>'
    + '<div class="st-detail-col"><div id="st-detail-panel" class="st-detail"></div></div>'
    + '</div>';
  app.appendChild(main);

  // 渲染节气盘
  var activeTerm = activeTermId ? SOLAR_TERMS.find(function(t){return t.id === activeTermId;}) : null;
  renderWheel(document.getElementById('st-wheel-wrap'),activeTermId);
  renderDetail(document.getElementById('st-detail-panel'),activeTerm);

  // 季节筛选标签
  var tabsWrap = ce('div','st-tabs-section');
  tabsWrap.innerHTML = '<div id="st-season-tabs" class="st-season-tabs"></div>';
  app.appendChild(tabsWrap);
  renderSeasonTabs(document.getElementById('st-season-tabs'),filterSeason);

  // 全部节气网格
  var gridSection = ce('section','st-grid-section');
  gridSection.innerHTML = ''
    + '<div class="st-grid-header">'
    + '  <h2 class="st-grid-title">全部节气</h2>'
    + '  <p class="st-grid-subtitle">All 24 Solar Terms</p>'
    + '</div>'
    + '<div id="st-grid" class="st-grid"></div>';
  app.appendChild(gridSection);
  renderAllTermsGrid(document.getElementById('st-grid'),filterSeason);

  app.appendChild(Gulun.Footer());

  // 绑定键盘导航
  document.addEventListener('keydown',handleWheelKeyboard);
};

/* ========== 根据当前日期获取最近节气 ========== */
function getCurrentTermId() {
  var now = new Date();
  var month = now.getMonth() + 1;
  var day = now.getDate();
  // 简化的节气日期映射（公历近似值）
  var termDates = [
    {id:'xiao-han',m:1,d:5},{id:'da-han',m:1,d:20},
    {id:'li-chun',m:2,d:3},{id:'yu-shui',m:2,d:18},
    {id:'jing-zhe',m:3,d:5},{id:'chun-fen',m:3,d:20},
    {id:'qing-ming',m:4,d:4},{id:'gu-yu',m:4,d:19},
    {id:'li-xia',m:5,d:5},{id:'xiao-man',m:5,d:20},
    {id:'mang-zhong',m:6,d:5},{id:'xia-zhi',m:6,d:21},
    {id:'xiao-shu',m:7,d:6},{id:'da-shu',m:7,d:22},
    {id:'li-qiu',m:8,d:7},{id:'chu-shu',m:8,d:22},
    {id:'bai-lu',m:9,d:7},{id:'qiu-fen',m:9,d:22},
    {id:'han-lu',m:10,d:7},{id:'shuang-jiang',m:10,d:23},
    {id:'li-dong',m:11,d:7},{id:'xiao-xue',m:11,d:22},
    {id:'da-xue',m:12,d:6},{id:'dong-zhi',m:12,d:21}
  ];
  // 找到当前日期之后的第一个节气，如果已过当年最后一个则返回小寒
  for (var i = 0; i < termDates.length; i++) {
    var td = termDates[i];
    if (month < td.m || (month === td.m && day <= td.d)) {
      return td.id;
    }
  }
  return 'xiao-han'; // 次年第一个
}

/* ========== 键盘导航 ========== */
function handleWheelKeyboard(e) {
  if (!activeTermId) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault();
    var idx = SOLAR_TERMS.findIndex(function(t){return t.id === activeTermId;});
    var prev = idx > 0 ? SOLAR_TERMS[idx - 1] : SOLAR_TERMS[23];
    selectTerm(prev.id);
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault();
    var idx2 = SOLAR_TERMS.findIndex(function(t){return t.id === activeTermId;});
    var next = idx2 < 23 ? SOLAR_TERMS[idx2 + 1] : SOLAR_TERMS[0];
    selectTerm(next.id);
  }
}

})();
