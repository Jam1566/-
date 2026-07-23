/**
 * 诂论 Gulun — 诗律新声 · 音律课堂 & 现代诗赏析
 * 音律课堂（平仄/押韵/对仗/词牌/节奏 + 标注工具）
 * 现代诗佳作赏析（14位诗人 · 20+首代表作）
 * 古今对话（多维对比）
 */
(function() {
  'use strict';
  var escHtml = window.Gulun.escHtml;

  /* ==================================================================
     平仄字典 — 覆盖常用汉字（平水韵）
     平声 = 0 · 仄声 = 1 · 多音 = -1
     ================================================================== */
  var PINGZE_MAP = {};

  // 平声字（阴平 + 阳平）
  var PING_CHARS = ''
    + '一二三四五六七八九十百千万亿零'
    + '东南西北中上下左右前后高深长远宽窄'
    + '天地山河江川湖海洋风花星云雷雨雪霜冰露霞霓虹辉芒'
    + '春秋冬朝昏晴明新年时今昨来归去来留停'
    + '人身心头眉眸光颜容神情怀思心愁忧欢悲怜哀'
    + '言声名功恩情缘文章诗词歌吟书篇章篇'
    + '家国城乡村庄城门楼台亭园林田间园庭宫房屋'
    + '红花青黄白银金朱蓝丹碧芳华香清幽芳芬'
    + '松梅兰竹荷桃梨杨柳桑榆梧桐枫桂樱'
    + '孤单独凄凉悲伤离分逢重逢遥疏稀'
    + '幽闲灵虚空晶莹玲珑清新柔和平安宁祥祯'
    + '初临终先原始根基根源渊源头端'
    + '能难何如无疑堪怜劳辞还垂横斜弯圆平齐匀浓深真全奇雄'
    + '升浮飞行游腾移流沉悬提携推敲斟'
    + '才华贤能英豪雄魁伦常纲伦'
    + '多繁丰饶充盈盈余全部完全齐周'
    + '消倾倾听推相相连连接依依然稀存'
    + '开开门关关爱爱护护保护保卫卫'
    + '征程途途中途心中心中长生生命命运运气'
    + '庭除阶阶梯台台栏杆栏宫殿阁房屋堂'
    + '江湖波涛浪潮汐流深沉渊潭溪泉'
    + '梳妆梳洗梳洗妆扮妆打扮容颜妆';

  // 仄声字（上声 + 去声 + 入声）
  var ZE_CHARS = ''
    + '月日落雪色白玉草木竹石壁翠锦绣'
    + '古道老马瘦影断雁泪眼望想念记忆'
    + '夜半晚暮尽梦醒酒醉语笔墨纸砚'
    + '水火上土雨露草木鸟兽虎凤蝶燕'
    + '远近冷暖厚薄善恶美丑苦乐喜怒'
    + '万载代世事岁月昼夜旦夕刻秒'
    + '去了见说问道看听取记忆念读写'
    + '在坐立卧起坐举首背影径迹步履'
    + '不有大是小似若比照对向共并'
    + '只此那每各自彼此谁何几许若干'
    + '更最太过于已正再又却且但尚'
    + '恐怕畏惧震惊愤怒怨恨爱慕羡妒'
    + '漫漫步散散步静静坐独自独自白'
    + '故故事故里故园胜胜地胜名胜迹'
    + '劲草劲风劲旅劲敌照耀照射照'
    + '碧碧空碧海碧波碧绿寂寂寞寂静'
    + '浩荡浩浩渺浩浩瀚黯淡淡淡泊雅'
    + '锦绣锦瑟锦缎翠翠柏翠微翠绿'
    + '信信息信信件讯消息号号令令牌'
    + '处处所处困境境界界线限制制度'
    + '变化变变化幻梦幻想像想想象象'
    + '意志志向向往往复回复答复答应'
    + '照照亮照照看照照顾照料料理理'
    + '树木树叶树林木木木材材料质地';

  (function initMap() {
    var i;
    for (i = 0; i < PING_CHARS.length; i++) {
      var c = PING_CHARS.charAt(i);
      if (!PINGZE_MAP[c]) PINGZE_MAP[c] = 0;
    }
    for (i = 0; i < ZE_CHARS.length; i++) {
      var c2 = ZE_CHARS.charAt(i);
      if (!PINGZE_MAP[c2]) PINGZE_MAP[c2] = 1;
    }
    ['为', '了', '得', '着', '将', '教', '相', '思', '看', '听', '过', '长', '重', '更', '行', '当', '兴', '中', '间', '空', '调', '弹', '传', '和', '旋', '好', '难', '忘', '纵', '横', '乘', '从', '应', '要', '还'].forEach(function(ch) {
      if (PINGZE_MAP[ch] === undefined) PINGZE_MAP[ch] = -1;
    });
  })();

  /* ==================================================================
     现代诗人与代表作数据（14位诗人）
     ================================================================== */
  var MODERN_POETS = [
    {
      name: '徐志摩', nameEn: 'Xu Zhimo', years: '1897–1931', style: '新月派 · 浪漫唯美',
      desc: '中国现代诗歌史上最具浪漫气质的诗人。新月派代表，诗风轻盈飘逸，善于捕捉瞬间灵感与情思，语言优美如音乐。曾留学剑桥，深受英国浪漫主义诗歌影响。1931年因飞机失事英年早逝，年仅34岁。',
      descEn: 'The most romantic figure in modern Chinese poetry. A leading voice of the Crescent Moon School, his verse is light and graceful, capturing fleeting inspiration with musical beauty. He studied at Cambridge and was deeply influenced by English Romantic poetry. He died tragically in a plane crash at age 34.',
      poems: [
        { title: '再别康桥', titleEn: 'Saying Good-bye to Cambridge Again', text: '轻轻的我走了，\n正如我轻轻的来；\n我轻轻的招手，\n作别西天的云彩。\n\n那河畔的金柳，\n是夕阳中的新娘；\n波光里的艳影，\n在我的心头荡漾。\n\n软泥上的青荇，\n油油的在水底招摇；\n在康河的柔波里，\n我甘心做一条水草！\n\n那榆荫下的一潭，\n不是清泉，是天上虹；\n揉碎在浮藻间，\n沉淀着彩虹似的梦。\n\n寻梦？撑一支长篙，\n向青草更青处漫溯；\n满载一船星辉，\n在星辉斑斓里放歌。\n\n但我不能放歌，\n悄悄是别离的笙箫；\n夏虫也为我沉默，\n沉默是今晚的康桥！\n\n悄悄的我走了，\n正如我悄悄的来；\n我挥一挥衣袖，\n不带走一片云彩。',
          translation: 'Very quietly I take my leave\nAs quietly as I came here;\nQuietly I wave good-bye\nTo the rosy clouds in the western sky.\n\nThe golden willows by the riverside\nAre young brides in the setting sun;\nTheir reflections on the shimmering waves\nAlways linger in the depth of my heart.\n\nThe floating heart growing in the sludge\nSways leisurely under the water;\nIn the gentle waves of Cambridge\nI would be a water plant!\n\nThat pool under the shade of elm trees\nHolds not water but the rainbow from the sky;\nShattered to pieces among the duckweeds\nIs the sediment of a rainbow-like dream.\n\nTo seek a dream? Just to pole a boat upstream\nTo where the green grass is more verdant;\nOr to have the boat fully loaded with starlight\nAnd sing aloud in the splendor of starlight.\n\nBut I cannot sing aloud\nQuietness is my farewell music;\nEven summer insects keep silence for me\nSilent is Cambridge tonight!\n\nVery quietly I take my leave\nAs quietly as I came here;\nGently I flick my sleeves\nNot even a wisp of cloud will I bring away.',
          analysis: '中国现代诗最经典之作。全诗以"轻轻的""悄悄的"首尾呼应，形成回环往复的音乐美。康桥景物——金柳、青荇、柔波——被赋予深情的人格化色彩。"彩虹似的梦"将现实与梦幻融为一体，节奏如流水般舒缓从容，代表了新月派"诗化人生"的最高境界。',
          analysisEn: 'The most celebrated poem in modern Chinese literature. The repetition of "quietly" creates a musical, wave-like rhythm. Cambridge scenes — golden willows, green water-plants, gentle ripples — are imbued with tender personification. The "rainbow-like dream" merges reality with reverie. The flowing, unhurried cadence embodies the Crescent Moon School\'s ideal of "poeticized life."' },
        { title: '偶然', titleEn: 'Chance', text: '我是天空里的一片云，\n偶尔投影在你的波心——\n你不必讶异，\n更无须欢喜——\n在转瞬间消灭了踪影。\n\n你我相逢在黑夜的海上，\n你有你的，我有我的，方向；\n你记得也好，\n最好你忘掉，\n在这交会时互放的光亮！',
          translation: 'I am a cloud in the sky,\nA chance shadow on the wave of your heart.\nDo not be surprised,\nOr too elated;\nIn an instant I shall vanish without trace.\n\nWe meet on the sea of the dark night,\nYou on your way, I on mine.\nRemember if you will,\nOr, better still, forget\nThe light exchanged in this encounter.',
          analysis: '短小精悍的哲理抒情诗。以"云"与"波心""海上相逢"为喻，写人生中短暂的相遇与必然的分离。"你有你的，我有我的，方向"道出个体生命的独立与孤独。结尾豁达而温柔——与其执着离别之痛，不如记住交汇时的光亮。体现新月派"理性节制情感"的美学追求。',
          analysisEn: 'A compact philosophical lyric. Using metaphors of a cloud\'s reflection and a chance meeting at sea, it captures the brevity of encounters and the inevitability of parting. The closing lines are generous and tender — better to remember the light exchanged than to dwell on the pain of separation. Epitomizes the Crescent Moon School\'s aesthetic of "reason tempering emotion."' }
      ]
    },
    {
      name: '闻一多', nameEn: 'Wen Yiduo', years: '1899–1946', style: '新月派 · 格律诗人',
      desc: '新月派理论家与代表诗人。倡导新诗"三美"理论——音乐美、绘画美、建筑美。诗风沉郁雄浑，充满爱国主义激情。代表作《死水》以完美的格律形式容纳深刻的社会批判。1946年在昆明被暗杀。',
      descEn: 'Theorist and leading poet of the Crescent Moon School. He championed the "Three Beauties" of new poetry — musical beauty, pictorial beauty, and architectural beauty. His verse is somber and powerful, charged with patriotic fervor. He was assassinated in Kunming in 1946.',
      poems: [
        { title: '死水（节选）', titleEn: 'Dead Water (excerpt)', text: '这是一沟绝望的死水，\n清风吹不起半点漪沦。\n不如多扔些破铜烂铁，\n爽性泼你的剩菜残羹。\n\n也许铜的要绿成翡翠，\n铁罐上锈出几瓣桃花；\n再让油腻织一层罗绮，\n霉菌给他蒸出些云霞。\n\n让死水酵成一沟绿酒，\n漂满了珍珠似的白沫；\n小珠们笑声变成大珠，\n又被偷酒的花蚊咬破。',
          translation: 'Here is a ditch of hopelessly dead water;\nNo breeze can raise a single ripple on it.\nMight as well throw in some rusty metal scraps\nAnd slop in your leftovers and greasy soup.\n\nPerhaps the copper will green into jade,\nAnd tin cans rust out a few peach blossoms;\nLet grease then weave a layer of silk gauze,\nAnd mold steam it up into some evening clouds.\n\nLet the dead water ferment into a ditch of green wine,\nFloating with pearl-white foam;\nThe small pearls\' laughter becomes large pearls,\nOnly to be bitten through by wine-stealing gnats.',
          analysis: '闻一多代表作，以完美的"建筑美"（每节四行，每行九字）写腐朽与美的反讽。将"破铜烂铁""剩菜残羹"比作"翡翠""桃花"，以华丽的意象包装丑陋的现实——这正是对旧中国的深刻批判。每一节的韵脚整齐（ABAB），表现了新月派对格律的极致追求。',
          analysisEn: 'Wen\'s masterpiece achieves perfect "architectural beauty" (four lines per stanza, nine characters per line) while crafting an irony of decay and beauty. Rusty scraps are transformed into "jade" and "peach blossoms" — gorgeous imagery wrapping ugly reality, a searing critique of old China. Each stanza maintains strict ABAB rhyme, exemplifying the Crescent Moon School\'s devotion to formal discipline.' }
      ]
    },
    {
      name: '戴望舒', nameEn: 'Dai Wangshu', years: '1905–1950', style: '现代派 · 雨巷诗人',
      desc: '现代派代表诗人，被誉为"雨巷诗人"。其诗将中国古典诗词的意境与西方象征主义手法融合，语言婉转迷离，意境朦胧优美。代表作《雨巷》是中国现代诗中最著名的篇章之一。',
      descEn: 'A leading Modernist poet, known as the "Rainy Alley Poet." His work fuses classical Chinese poetic moods with Western Symbolist techniques, creating verse of haunting beauty and misty atmosphere. "Rainy Alley" is among the most famous poems in modern Chinese literature.',
      poems: [
        { title: '雨巷', titleEn: 'Rainy Alley', text: '撑着油纸伞，独自\n彷徨在悠长、悠长\n又寂寥的雨巷，\n我希望逢着\n一个丁香一样的\n结着愁怨的姑娘。\n\n她是有\n丁香一样的颜色，\n丁香一样的芬芳，\n丁香一样的忧愁，\n在雨中哀怨，\n哀怨又彷徨；\n\n她彷徨在这寂寥的雨巷，\n撑着油纸伞\n像我一样，\n像我一样地\n默默彳亍着，\n冷漠，凄清，又惆怅。',
          translation: 'Alone holding an oil-paper umbrella,\nI wander along a long\nSolitary rainy alley,\nHoping to encounter\nA girl like a bouquet of lilacs\nGnawed by anxiety and resentment.\n\nA girl\nThe color of lilacs,\nThe fragrance of lilacs,\nThe sadness of lilacs,\nSorrowful in the rain,\nSorrowful and uncertain;\n\nShe wanders in this solitary rainy alley,\nHolding an oil-paper umbrella\nJust like me,\nJust like me —\nSilently walking,\nIndifferent, lonely, and melancholy.',
          analysis: '中国现代诗"音乐美"的极致之作。全诗以"彷徨""悠长""雨巷""丁香"等意象反复回环，形成一唱三叹的韵律感。"彳亍"（chì chù）这样罕见的古词被重新激活，赋予全诗幽深的古典韵味。诗中的"丁香姑娘"是理想与美的象征。',
          analysisEn: 'A pinnacle of "musical beauty" in modern Chinese poetry. The recurrence of "wandering," "long," "rainy alley," and "lilacs" creates an incantatory rhythm. The rare archaic term chìchù (to walk slowly) is revived, lending the poem a deep classical resonance. The "lilac girl" has become an icon of elusive beauty and longing in Chinese literary imagination.' }
      ]
    },
    {
      name: '卞之琳', nameEn: 'Bian Zhilin', years: '1910–2000', style: '现代派 · 哲思诗人',
      desc: '现代派重要诗人，诗风凝练含蓄，善于在日常场景中提炼哲学意蕴。其诗"小处见大，近处见远"，语言极度精炼。名句"你在桥上看风景，看风景的人在楼上看你"成为中国现代诗中最广为引用的哲理诗句。',
      descEn: 'A major Modernist poet renowned for condensed, understated verse that extracts philosophical depth from everyday scenes. His poetry "sees the large in the small, the distant in the near." The lines "You stand on the bridge watching the scenery / The scenery-watcher upstairs watches you" are among the most quoted in modern Chinese poetry.',
      poems: [
        { title: '断章', titleEn: 'Fragment', text: '你站在桥上看风景，\n看风景的人在楼上看你。\n\n明月装饰了你的窗子，\n你装饰了别人的梦。',
          translation: 'You stand on the bridge watching the scenery;\nThe scenery-watcher upstairs watches you.\n\nThe bright moon adorns your window;\nYou adorn another\'s dream.',
          analysis: '中国现代诗中最短却最富哲理的作品之一。仅四句，构建了两组"看"的关系——桥与楼、窗与梦，形成相互映照的视角迷宫。"装饰"一词将被动化为主动，暗示每个人既是主体也是客体。诗的开放性使它可以被无限解读：相对性、爱情、存在、审美……这正是伟大的诗歌的特质。',
          analysisEn: 'One of the shortest yet most philosophically rich works in modern Chinese verse. In just four lines, it constructs two gazes — bridge and tower, window and dream — creating a labyrinth of reflected perspectives. The word "adorn" transforms passivity into agency, suggesting we are all both subject and object. Its openness invites infinite interpretation: relativity, love, existence, aesthetics... the hallmark of truly great poetry.' }
      ]
    },
    {
      name: '艾青', nameEn: 'Ai Qing', years: '1910–1996', style: '七月派 · 土地诗人',
      desc: '中国现代诗最具影响力的诗人之一。诗风深沉博大，以"土地"和"太阳"为核心意象，将个人命运与民族苦难熔铸一体。代表作《我爱这土地》以短短十行写尽对祖国的深爱。曾获诺贝尔文学奖提名。',
      descEn: 'One of the most influential voices in modern Chinese poetry. His verse is deep and expansive, built around the core images of "land" and "sun," fusing personal fate with national suffering. He was nominated for the Nobel Prize in Literature.',
      poems: [
        { title: '我爱这土地', titleEn: 'I Love This Land', text: '假如我是一只鸟，\n我也应该用嘶哑的喉咙歌唱：\n这被暴风雨所打击着的土地，\n这永远汹涌着我们的悲愤的河流，\n这无止息地吹刮着的激怒的风，\n和那来自林间的无比温柔的黎明……\n——然后我死了，\n连羽毛也腐烂在土地里面。\n\n为什么我的眼里常含泪水？\n因为我对这土地爱得深沉……',
          translation: 'If I were a bird,\nI would sing with my hoarse throat:\nOf this land battered by storms,\nOf this river forever surging with our grief,\nOf these indignant winds ceaselessly blowing,\nAnd of the tenderest dawn from the woods...\n—Then I shall die,\nAnd even my feathers shall rot in the earth.\n\nWhy do my eyes always brim with tears?\nBecause I love this land so deeply...',
          analysis: '凝练而震撼的爱国主义诗篇。"嘶哑的喉咙"暗示了苦难的深重，"暴风雨""悲愤的河流""激怒的风"构成了一幅动荡的图景。结尾两句以平实的设问将全诗收束——"为什么我的眼里常含泪水？/因为我对这土地爱得深沉"——成为传诵至今的经典名句。',
          analysisEn: 'A condensed yet deeply moving patriotic poem. The "hoarse throat" suggests profound suffering; the storm, surging river, and indignant wind paint a landscape of turmoil. The closing couplet — "Why do my eyes always brim with tears? / Because I love this land so deeply" — has become one of the most quoted lines in modern Chinese poetry.' }
      ]
    },
    {
      name: '郑愁予', nameEn: 'Zheng Chouyu', years: '1933–', style: '现代派 · 浪子诗人',
      desc: '台湾现代诗代表诗人。诗风兼具古典的婉约与现代的冷峻，善于在短小的篇幅中营造深远的意境。名作《错误》以"我打江南走过"起笔，被誉为"现代抒情诗的绝唱"。',
      descEn: 'A leading voice of modern Taiwanese poetry. His verse combines classical elegance with modern coolness, creating vast emotional landscapes within compact forms. "Mistake" is widely regarded as the consummate modern Chinese lyric.',
      poems: [
        { title: '错误', titleEn: 'Mistake', text: '我打江南走过\n那等在季节里的容颜如莲花的开落\n\n东风不来，三月的柳絮不飞\n你的心如小小的寂寞的城\n恰若青石的街道向晚\n跫音不响，三月的春帷不揭\n你的心是小小的窗扉紧掩\n\n我达达的马蹄是美丽的错误\n我不是归人，是个过客……',
          translation: 'I passed through Jiangnan —\nThe face waiting at the turn of seasons, like a lotus, blooms and fades.\n\nWithout the east wind, the March willow catkins do not fly.\nYour heart is like a small, lonely town,\nLike streets of bluestone fading into dusk.\nWhen footfalls are silent, March curtains do not lift.\nYour heart is a small casement window tightly shut.\n\nThe clatter of my horse\'s hooves is a beautiful mistake —\nI am not the one returning... only a passerby.',
          analysis: '以古典意象写现代情思的典范之作。"江南""莲花""东风""柳絮""青石街道""春帷""马蹄"——这些古典诗词中最常见的意象被重新编织，写出了"等待"与"错过"的永恒主题。结尾"美丽的错误"是一个悖论式的修辞，将全诗的情感张力推向高潮。"我不是归人，是个过客"成为现代汉语中最令人心碎的诗句之一。',
          analysisEn: 'A masterpiece that reweaves classical imagery into a modern meditation on waiting and missed connection. Jiangnan, lotus, east wind, willow catkins, bluestone streets, horse hooves — familiar classical tropes are made new. The closing paradox "beautiful mistake" compresses immense emotional tension into two words. "I am not the one returning... only a passerby" is among the most heartrending lines in modern Chinese.' }
      ]
    },
    {
      name: '海子', nameEn: 'Hai Zi', years: '1964–1989', style: '先锋诗派 · 麦地诗人',
      desc: '当代最具影响力的诗人之一。原名查海生，15岁考入北京大学法律系。其诗充满麦地、太阳、大海等原生意象，语言纯净热烈，在理想与现实的撕裂中迸发出惊人的诗意力量。1989年于山海关卧轨辞世。',
      descEn: 'One of the most influential contemporary Chinese poets. Born Zha Haisheng, he entered Peking University at 15. His poetry is filled with primal images — wheat fields, the sun, the sea — rendered in pure, fervent language. The tension between idealism and reality gives his verse astonishing power. He died by suicide at Shanhaiguan in 1989.',
      poems: [
        { title: '面朝大海，春暖花开', titleEn: 'Facing the Sea, with Spring Blossoms', text: '从明天起，做一个幸福的人\n喂马，劈柴，周游世界\n从明天起，关心粮食和蔬菜\n我有一所房子，面朝大海，春暖花开\n\n从明天起，和每一个亲人通信\n告诉他们我的幸福\n那幸福的闪电告诉我的\n我将告诉每一个人\n\n给每一条河每一座山取一个温暖的名字\n陌生人，我也为你祝福\n愿你有一个灿烂的前程\n愿你有情人终成眷属\n愿你在尘世获得幸福\n我只愿面朝大海，春暖花开',
          translation: 'From tomorrow on, I will be a happy man;\nGrooming, chopping, and traveling all over the world.\nFrom tomorrow on, I will care for food and vegetables.\nI have a house, facing the sea, with spring blossoms.\n\nFrom tomorrow on, I will write to each of my dear ones,\nTelling them of my happiness.\nWhat the lightning of bliss has told me,\nI will spread it to each of them.\n\nI will give each river and each mountain a warm name.\nStranger, I will also give you my well-wishing:\nMay you have a brilliant future!\nMay you lovers eventually become spouses!\nMay you enjoy happiness in this earthly world!\nI only wish to face the sea, with spring blossoms.',
          analysis: '海子最广为人知的作品。表面是温暖的祝福，实则蕴含深沉的孤独——"从明天起"的反复暗示着"今天"的不幸。"面朝大海，春暖花开"以超现实的幸福图景与"我只愿"的孤绝形成强烈反差。这首诗将海子的理想主义与悲剧意识完美融合。',
          analysisEn: 'Hai Zi\'s most famous poem. Beneath its warm surface of blessing lies deep loneliness — the repeated "from tomorrow on" implies the unhappiness of "today." The surreal vision of happiness contrasts sharply with the solitary "I only wish," fusing his idealism with tragic consciousness.' }
      ]
    },
    {
      name: '北岛', nameEn: 'Bei Dao', years: '1949–', style: '朦胧诗派 · 理性冷峻',
      desc: '朦胧诗派代表诗人，中国当代最具国际影响力的诗人之一。诗风冷峻深沉，语言锋利如刀，善于用鲜明的意象表达对历史与存在的思考。曾获诺贝尔文学奖提名。代表作《回答》是中国当代诗歌的里程碑。',
      descEn: 'A leading Misty Poet and one of the most internationally influential contemporary Chinese poets. His verse is cold, sharp, and penetrating, using stark imagery to probe history and existence. He has been nominated for the Nobel Prize in Literature. "The Answer" is a landmark of contemporary Chinese poetry.',
      poems: [
        { title: '回答', titleEn: 'The Answer', text: '卑鄙是卑鄙者的通行证，\n高尚是高尚者的墓志铭。\n看吧，在那镀金的天空中，\n飘满了死者弯曲的倒影。\n\n冰川纪过去了，\n为什么到处都是冰凌？\n好望角发现了，\n为什么死海里千帆相竞？\n\n我来到这个世界上，\n只带着纸、绳索和身影，\n为了在审判之前，\n宣读那些被判决的声音：\n\n告诉你吧，世界，\n我——不——相——信！\n纵使你脚下有一千名挑战者，\n那就把我算做第一千零一名。\n\n我不相信天是蓝的，\n我不相信雷的回声，\n我不相信梦是假的，\n我不相信死无报应。\n\n如果海洋注定要决堤，\n就让所有的苦水都注入我心中；\n如果陆地注定要上升，\n就让人类重新选择生存的峰顶。\n\n新的转机和闪闪的星斗，\n正在缀满没有遮拦的天空，\n那是五千年的象形文字，\n那是未来人们凝视的眼睛。',
          translation: 'Baseness is the passport of the base;\nHonor is the epitaph of the honorable.\nLook — in that gilded sky,\nFloat the twisted reflections of the dead.\n\nThe ice age is over,\nWhy is there ice everywhere?\nThe Cape of Good Hope has been discovered,\nWhy do a thousand sails compete in the Dead Sea?\n\nI came into this world\nWith only paper, rope, and shadow,\nTo proclaim before the trial\nThe voices that have been judged:\n\nLet me tell you, world,\nI — do — not — believe!\nIf a thousand challengers lie beneath your feet,\nCount me as the thousand-and-first.\n\nI do not believe the sky is blue;\nI do not believe in thunder\'s echoes;\nI do not believe that dreams are false;\nI do not believe death has no revenge.\n\nIf the sea is destined to breach its dikes,\nLet all the bitter waters pour into my heart;\nIf the land is destined to rise,\nLet humanity choose anew the peak of existence.\n\nA new turn, and glittering stars,\nAdorn the unobstructed sky:\nThey are the pictographs of five thousand years,\nThey are the watchful eyes of future generations.',
          analysis: '中国当代诗歌的里程碑。开篇两句以悖论式的警句揭示了历史的荒诞。"我不相信"的呐喊是觉醒者向世界的宣言。诗中的意象——镀金的天空、死者弯曲的倒影、冰凌——构成冷峻压抑的精神空间。结尾转向希望："新的转机和闪闪的星斗"，以五千年文明为依托，预言了新的可能。',
          analysisEn: 'A landmark of contemporary Chinese poetry. The opening couplet, with its paradoxical epigram, exposes historical absurdity. The cry "I do not believe!" is the manifesto of an awakened consciousness. The imagery — gilded sky, twisted reflections of the dead, ice — creates a cold, oppressive spiritual space. The ending turns toward hope, anchored in five millennia of civilization.' }
      ]
    },
    {
      name: '顾城', nameEn: 'Gu Cheng', years: '1956–1993', style: '朦胧诗派 · 童话诗人',
      desc: '朦胧诗派代表诗人，被誉为"童话诗人"。以未泯的童心看世界，诗风纯净透明，意象空灵天真。经典诗句"黑夜给了我黑色的眼睛，我却用它寻找光明"影响了几代人。1993年在新西兰辞世。',
      descEn: 'A leading Misty Poet, celebrated as the "Fairy-Tale Poet." He saw the world through an unblemished childlike lens; his verse is pure, transparent, and ethereal. His iconic couplet "The dark night gave me dark eyes / Yet I use them to seek light" has inspired generations. He died in New Zealand in 1993.',
      poems: [
        { title: '一代人', titleEn: 'A Generation', text: '黑夜给了我黑色的眼睛，\n我却用它寻找光明。',
          translation: 'The dark night gave me dark eyes;\nYet I use them to seek light.',
          analysis: '中国当代诗最短小却最震撼的作品之一。仅两句，以"黑"的双重含义（黑暗的时代/身体的特征）完成了从宿命到反抗的精神飞跃。这是一个时代的集体寓言。',
          analysisEn: 'One of the shortest yet most powerful works in contemporary Chinese poetry. In just two lines, the dual meaning of "dark" — the darkness of the era and the physical trait — completes a spiritual leap from fate to defiance. It is the collective allegory of a generation.' },
        { title: '门前', titleEn: 'In Front of the Door', text: '我多么希望，有一个门口\n早晨，阳光照在草上\n\n我们站着\n扶着自己的门扇\n门很低，但太阳是明亮的\n\n草在结它的种子\n风在摇它的叶子\n我们站着，不说话\n就十分美好',
          translation: 'How I long for a doorway\nWhere morning sunlight falls on the grass.\n\nWe stand,\nLeaning on our door.\nThe door is low, but the sun is bright.\n\nThe grass is setting its seeds;\nThe wind is rocking its leaves.\nWe stand, silent —\nAnd that is enough.',
          analysis: '顾城最温暖的诗篇。"草在结它的种子/风在摇它的叶子/我们站着，不说话/就十分美好"——以最朴素的语言写出了最深的幸福。',
          analysisEn: 'Gu Cheng\'s warmest poem. "The grass is setting its seeds; / The wind is rocking its leaves. / We stand, silent — / And that is enough" — the simplest language captures the deepest happiness. The door symbolizes safety and belonging; the entire scene radiates quiet contentment.' }
      ]
    },
    {
      name: '舒婷', nameEn: 'Shu Ting', years: '1952–', style: '朦胧诗派 · 温婉坚韧',
      desc: '朦胧诗派代表诗人，以女性特有的敏感与温婉书写爱情与理想。其诗在朦胧中见清晰，在温柔中见坚韧。《致橡树》是当代最广为传诵的爱情诗之一。',
      descEn: 'A leading Misty Poet who writes about love and ideals with feminine sensitivity and warmth. Her poetry finds clarity within obscurity and resilience within tenderness. "To the Oak" is one of the most widely recited love poems in contemporary China.',
      poems: [
        { title: '致橡树', titleEn: 'To the Oak', text: '我如果爱你——\n绝不像攀援的凌霄花，\n借你的高枝炫耀自己；\n我如果爱你——\n绝不学痴情的鸟儿，\n为绿荫重复单调的歌曲；\n也不止像泉源，\n常年送来清凉的慰藉；\n也不止像险峰，\n增加你的高度，衬托你的威仪。\n甚至日光，\n甚至春雨。\n\n不，这些都还不够！\n我必须是你近旁的一株木棉，\n作为树的形象和你站在一起。\n根，紧握在地下，\n叶，相触在云里。\n每一阵风过，\n我们都互相致意，\n但没有人，\n听懂我们的言语。\n\n你有你的铜枝铁干，\n像刀，像剑，也像戟；\n我有我红硕的花朵，\n像沉重的叹息，\n又像英勇的火炬。\n\n我们分担寒潮、风雷、霹雳；\n我们共享雾霭、流岚、虹霓。\n仿佛永远分离，\n却又终身相依。\n这才是伟大的爱情，\n坚贞就在这里：\n爱——\n不仅爱你伟岸的身躯，\n也爱你坚持的位置，\n足下的土地。',
          translation: 'If I love you —\nI will never be a clinging trumpet creeper,\nUsing your high branches to show off myself;\nIf I love you —\nI will never be a spoony bird,\nRepeating a monotonous song for green shade;\nNor be like a spring,\nBringing cool solace all year long;\nNor be like a steep peak,\nIncreasing your height, reflecting your eminence.\nEven sunlight,\nEven spring rain.\n\nNo, all these are not enough!\nI must be a kapok tree beside you,\nStanding with you as the image of a tree.\nRoots, clenched underground;\nLeaves, touching in the clouds.\nWith each gust of wind,\nWe greet each other,\nBut no one\nUnderstands our words.\n\nYou have your bronze branches and iron trunk,\nLike knives, like swords, like halberds;\nI have my crimson flowers,\nLike heavy sighs,\nAnd like heroic torches.\n\nWe share cold waves, storms, and thunderbolts;\nWe share mist, haze, and rainbows.\nSeemingly always apart,\nYet also forever interdependent.\nThis is the great love;\nLoyalty rests here:\nLove —\nNot only your towering body,\nBut also the position you hold,\nThe earth beneath your feet.',
          analysis: '中国当代最经典的情诗之一。以橡树和木棉两个意象，表达了女性在爱情中追求平等与独立的姿态——不依附、不攀援，而是"作为树的形象和你站在一起"。全诗以"否定的否定"展开：先澄清爱不是依附，再正面描绘理想爱情的图景——"分担寒潮"与"共享虹霓"的并肩而立。',
          analysisEn: 'One of the most iconic love poems in contemporary China. Through the paired images of oak and kapok, it articulates a woman\'s pursuit of equality and independence in love — not clinging, not climbing, but "standing with you as the image of a tree." The poem unfolds through "negation of negation": first clarifying what love is not, then painting the ideal — standing side by side, "sharing cold waves" and "sharing rainbows."' }
      ]
    },
    {
      name: '余光中', nameEn: 'Yu Guangzhong', years: '1928–2017', style: '蓝星诗社 · 乡愁诗人',
      desc: '台湾诗坛巨擘，被誉为"乡愁诗人"。诗风兼收古典与现代，常在诗中融入中国古典意象，语言精炼而意境宏阔。代表作《乡愁》以四段递进的结构写尽民族之痛。',
      descEn: 'A titan of Taiwanese poetry, celebrated as the "Poet of Nostalgia." His verse bridges classical and modern, weaving classical Chinese imagery into concise, expansive language. His masterpiece "Nostalgia" uses a four-stage progression to distill a nation\'s pain.',
      poems: [
        { title: '乡愁', titleEn: 'Nostalgia', text: '小时候，\n乡愁是一枚小小的邮票，\n我在这头，\n母亲在那头。\n\n长大后，\n乡愁是一张窄窄的船票，\n我在这头，\n新娘在那头。\n\n后来啊，\n乡愁是一方矮矮的坟墓，\n我在外头，\n母亲在里头。\n\n而现在，\n乡愁是一湾浅浅的海峡，\n我在这头，\n大陆在那头。',
          translation: 'When I was a child,\nNostalgia was a tiny stamp,\nI on this side,\nMother on the other.\n\nWhen I grew up,\nNostalgia was a narrow boat ticket,\nI on this side,\nMy bride on the other.\n\nLater on,\nNostalgia was a low, low grave,\nI on the outside,\nMother on the inside.\n\nAnd now,\nNostalgia is a shallow strait,\nI on this side,\nThe mainland on the other.',
          analysis: '以四个时间节点（小时候→长大后→后来→现在）和四个意象（邮票→船票→坟墓→海峡）层层递进，将个人情感升华为民族情感。从母子之情到夫妻之情，再到生死之别，最后落脚于家国之思。',
          analysisEn: 'Through four temporal stages (child → adult → later → now) and four images (stamp → boat ticket → grave → strait), personal emotion is elevated into national sentiment. From mother-son love to conjugal love, to the separation of death, and finally to the longing for the motherland — each stanza intensifies the emotional scope. The language is deceptively simple; its structural power generates immense emotional impact.' }
      ]
    },
    {
      name: '木心', nameEn: 'Mu Xin', years: '1927–2011', style: '独行派 · 文白交融',
      desc: '画家、文学家、诗人。其诗将中国古典诗词的凝练与西方现代文学的哲思熔于一炉，语言简古而意蕴悠长。《从前慢》以寥寥数语写尽一个时代的节奏与温度。',
      descEn: 'Painter, writer, and poet. His verse fuses the concision of classical Chinese poetry with the philosophical depth of Western modernism, in language at once archaic and timeless. "Slow Were the Old Days" captures an era\'s rhythm and warmth in just a few lines.',
      poems: [
        { title: '从前慢', titleEn: 'Slow Were the Old Days', text: '记得早先少年时\n大家诚诚恳恳\n说一句 是一句\n\n清早上火车站\n长街黑暗无行人\n卖豆浆的小店冒着热气\n\n从前的日色变得慢\n车，马，邮件都慢\n一生只够爱一个人\n\n从前的锁也好看\n钥匙精美有样子\n你锁了 人家就懂了',
          translation: 'I remember, in the days of my youth,\nPeople were sincere and earnest;\nA word spoken was a word kept.\n\nEarly morning at the train station,\nThe long street dark and empty,\nThe soybean-milk shop steaming with warmth.\n\nIn the old days, the sun moved slowly;\nCarts, horses, and mail all moved slowly —\nA lifetime was only enough to love one person.\n\nThe locks of old were beautiful too;\nKeys were finely crafted, with character.\nYou locked it — and people understood.',
          analysis: '以朴素的语言描绘了一个慢节奏时代的日常切片——火车站的清晨、冒着热气的豆浆店、慢悠悠的邮件。核心句"一生只够爱一个人"感动了无数读者，成为对快餐式情感的含蓄反拨。最后的"你锁了 人家就懂了"以锁与钥匙写人际信任——从前的关系简单而坚固。',
          analysisEn: 'In plain, tender language, it sketches vignettes of a slower era — a train station at dawn, a steaming soy-milk shop, unhurried mail. The central line "A lifetime was only enough to love one person" has moved countless readers as an implicit critique of disposable relationships. The final line — "You locked it — and people understood" — uses lock and key to evoke a world where trust was simple and bonds were solid.' }
      ]
    },
    {
      name: '食指', nameEn: 'Shi Zhi', years: '1948–', style: '地下诗歌 · 信念之诗',
      desc: '本名郭路生，中国当代诗歌的先驱者。"文革"期间以手抄本形式广泛流传，其诗在黑暗中坚守理想与尊严。《相信未来》以朴素的信念照亮了整整一代人。',
      descEn: 'Born Guo Lusheng, a pioneer of contemporary Chinese poetry. His poems circulated in handwritten copies during the Cultural Revolution, upholding ideals and dignity in darkness. "Believe in the Future" illuminated an entire generation with its simple faith.',
      poems: [
        { title: '相信未来', titleEn: 'Believe in the Future', text: '当蜘蛛网无情地查封了我的炉台\n当灰烬的余烟叹息着贫困的悲哀\n我依然固执地铺平失望的灰烬\n用美丽的雪花写下：相信未来\n\n当我的紫葡萄化为深秋的露水\n当我的鲜花依偎在别人的情怀\n我依然固执地用凝霜的枯藤\n在凄凉的大地上写下：相信未来\n\n我要用手指那涌向天边的排浪\n我要用手掌那托起太阳的大海\n摇曳着曙光那枝温暖漂亮的笔杆\n用孩子的笔体写下：相信未来\n\n我之所以坚定地相信未来\n是我相信未来人们的眼睛\n她有拨开历史风尘的睫毛\n她有看透岁月篇章的瞳孔',
          translation: 'When cobwebs mercilessly seal my stove,\nWhen the dying smoke of ashes sighs the sorrow of poverty,\nI still stubbornly smooth out the ashes of disappointment\nAnd write with beautiful snowflakes: Believe in the Future.\n\nWhen my purple grapes turn into late-autumn dew,\nWhen my flowers nestle in others\' arms,\nI still stubbornly use frost-covered withered vines\nTo write on the bleak earth: Believe in the Future.\n\nI want to point my finger at the waves surging to the horizon,\nI want to hold up the sea that cradles the sun,\nWaving the warm, beautiful pen-shaft of dawn,\nTo write in a child\'s handwriting: Believe in the Future.\n\nThe reason I firmly believe in the future\nIs that I believe in the eyes of future people —\nThey have eyelashes that brush away the dust of history,\nThey have pupils that see through the pages of time.',
          analysis: '在"文革"最黑暗的时期写成，是当代最富感染力的诗歌之一。以"蜘蛛网""灰烬""凝霜的枯藤"等残破意象为背景，反复宣告"相信未来"的信念。结尾从个人信念上升到对人类理性的坚信。',
          analysisEn: 'Written during the darkest period of the Cultural Revolution, this is one of the most stirring poems in contemporary Chinese literature. Against a backdrop of broken images — cobwebs, ashes, frost-covered withered vines — the refrain "Believe in the Future" is insistently proclaimed. The ending elevates personal faith into trust in human reason — "the eyes of future people" with "eyelashes that brush away the dust of history."' }
      ]
    },
    {
      name: '张枣', nameEn: 'Zhang Zao', years: '1962–2010', style: '后朦胧派 · 古典现代',
      desc: '后朦胧诗派代表诗人，以精准的语言和古典意象见长。其诗在现代感受中注入唐宋诗词的气韵，被誉为"用现代汉语重新发明了古典"。',
      descEn: 'A leading post-Misty poet known for precision of language and classical imagery. His verse infuses modern sensibilities with the spirit of Tang and Song poetry — hailed as "reinventing the classical in modern Chinese."',
      poems: [
        { title: '镜中', titleEn: 'In the Mirror', text: '只要想起一生中后悔的事\n梅花便落了下来\n比如看她游泳到河的另一岸\n比如登上一株松木梯子\n危险的事固然美丽\n不如看她骑马归来\n面颊温暖\n羞惭。低下头，回答着皇帝\n一面镜子永远等候她\n让她坐到镜中常坐的地方\n望着窗外，只要想起一生中后悔的事\n梅花便落满了南山',
          translation: 'Whenever I think of things I regret in this life,\nPlum blossoms begin to fall.\nLike watching her swim to the other bank,\nLike climbing a pinewood ladder.\nDangerous things are certainly beautiful,\nBut not as beautiful as seeing her ride back on horseback,\nCheeks warm,\nShyly lowering her head, answering the emperor.\nA mirror waits for her forever,\nLetting her sit where she always sits in the mirror,\nGazing out the window. Whenever I think of things I regret in this life,\nPlum blossoms cover the southern hills.',
          analysis: '当代最令人惊艳的短诗之一。开篇"只要想起一生中后悔的事/梅花便落了下来"将抽象的后悔化为具象的落梅，意境凄美。"镜中"既是真实空间也是诗的空间。"梅花便落满了南山"以古典意象收束，将个人的悔恨升华为天地间的诗意。',
          analysisEn: 'One of the most stunning short poems in contemporary Chinese. The opening — "Whenever I think of things I regret in this life, / Plum blossoms begin to fall" — transforms abstract regret into the tangible falling of plum blossoms, a scene of exquisite melancholy. "In the Mirror" is both real space and poetic space. The closing line, "Plum blossoms cover the southern hills," uses classical imagery to elevate personal remorse into universal poetry.' }
      ]
    }
  ];

  /* ==================================================================
     古今对话数据（扩展版）
     ================================================================== */
  var COMPARISONS = [
    {
      title: '格律与自由 — 古典的束缚 vs 现代的释放',
      classical: '古典诗词遵循严格的格律——五言七言、平仄交替、偶句押韵、对仗工整。杜甫"星垂平野阔，月涌大江流"在十个字中完成了天地之间的壮阔书写，每个字的位置都由平仄和对仗精确决定。这种"戴着镣铐跳舞"的创作方式，反而催生了汉语最精妙的语言艺术。',
      modern: '现代诗从格律的桎梏中解放出来，以自由的形式表达自由的灵魂。海子"面朝大海，春暖花开"没有任何格律约束，却以内在的情感节奏创造了独特的韵律。没有固定的字数、韵脚、平仄规则，节奏完全由情感驱动。但自由也意味着更大的责任——没有了外在格律的支撑，内在的"诗性"变得更加重要。'
    },
    {
      title: '意象的传承 — 明月还是那轮明月',
      classical: '古典诗词发展出一套精密的意象体系：明月寄相思、杨柳喻离别、鸿雁传书信、梅花表高洁。这些意象经过千年的反复使用和不断深化，承载了极为丰富的文化内涵。一个"月"字，就能唤起从张若虚"海上生明月"到苏轼"明月几时有"的无数联想。',
      modern: '现代诗继承并扩展了古典意象。北岛的"镀金的天空"、海子的"麦地"、顾城的"黑夜"、郑愁予的"莲花"——这些意象既保留了汉语的原生质感，又被赋予全新的现代含义。现代诗人的任务是在古典意象的基础上创造属于这个时代的"新意象"——如海子的"麦地"已成为当代诗歌中最具辨识度的个人化意象。'
    },
    {
      title: '音乐性的演变 — 从押韵到内在节奏',
      classical: '中国古典诗词是"歌"的延伸——从《诗经》的"弦诗三百，歌诗三百"到唐宋的词（曲子词），诗歌与音乐密不可分。李白"君不见黄河之水天上来，奔流到海不复回"中，"君不见"的重复和平仄交替创造了雷霆万钧的气势。押韵、平仄、对仗构成了汉语诗歌独特的"音律之美"。',
      modern: '现代诗不再依赖押韵和平仄来制造音乐性，而是通过"内在节奏"——句子的长短、呼吸的停顿、词语的重复——来创造韵律。徐志摩《再别康桥》以"轻轻的""悄悄的"反复形成波浪般的回环节奏。戴望舒《雨巷》以"彷徨""悠长"的重复营造出一唱三叹的音乐感。现代诗的音乐性更加隐秘，却同样动人心魄。'
    },
    {
      title: '爱情书写 — 含蓄蕴藉 vs 直抒胸臆',
      classical: '中国古典爱情诗以含蓄为美。李商隐"春蚕到死丝方尽，蜡炬成灰泪始干"以蚕丝和蜡泪隐喻至死不渝的爱；李清照"此情无计可消除，才下眉头，却上心头"以细腻的心理描写传达相思之苦。古典诗人极少直说"我爱你"，而是借物抒情、托物言志，给读者留下无限遐想空间。',
      modern: '现代诗的爱情表达更加直接和多样化。舒婷《致橡树》以"我必须是你近旁的一株木棉，作为树的形象和你站在一起"表达了女性对独立平等的爱情追求；木心"一生只够爱一个人"以朴素的语言写出了爱情的珍贵。现代诗人不再恪守含蓄的教条，可热烈可直接，也可以冷峻理性——爱情的表达方式变得前所未有的丰富。'
    }
  ];

  /* ==================================================================
     入声字表数据
     ================================================================== */
  var RU_SHENG = {
    '一屋': '屋木竹目服福禄熟谷肉鹿腹陆轴牧伏宿读犊牍渎椟黩复粥肃育六缩哭幅斛仆畜蓄叔淑菽独卜沐速祝麓镞蹙筑穆睦覆鹜曲',
    '二沃': '沃俗玉足曲粟烛属录辱狱绿毒局欲束鹄蜀促触续督赎浴酷瞩躅褥旭欲渌逯告',
    '三觉': '觉角桷岳乐捉朔数卓啄琢剥驳雹璞朴壳浊擢濯幄喔药渥握渥',
    '四质': '质日笔出室疾术一乙吉密蜜必七失悉谧栗漆膝疾嫉弼佶拮茁',
    '五物': '物佛拂屈郁掘崛弗黻绂勿熨',
    '六月': '月骨发越谒没伐罚窟歇突忽勃蹶阀筏核蝎',
    '七曷': '曷达末阔活脱夺豁割葛渴拨跋撮抹秣掇',
    '八黠': '黠札拔猾八察杀刹轧刮刷滑挖',
    '九屑': '屑节雪绝列烈结穴说血舌洁别缺裂热决铁灭折拙切悦辙诀泄咽杰彻哲鳖截',
    '十药': '药薄恶略作乐落阁鹤爵弱约脚雀幕洛壑索郭博错跃若缚酌托削铎灼凿络鹊度诺橐漠钥著虐掠获泊乐霍'
  };

  /* ==================================================================
     注入 CSS
     ================================================================== */
  function injectStyles() {
    var css = [
      '.mp-section{padding:80px 20px 60px;max-width:1100px;margin:0 auto}',
      '.mp-hero{text-align:center;margin-bottom:48px}',
      '.mp-hero h1{font-size:2.2rem;color:var(--primary);font-family:"Noto Serif SC",serif;margin-bottom:8px}',
      '.mp-hero p{font-size:1rem;color:var(--text-light);font-family:"Noto Sans SC",sans-serif}',
      '.mp-tabs{display:flex;justify-content:center;gap:8px;margin-bottom:40px;flex-wrap:wrap}',
      '.mp-tab{padding:12px 28px;border-radius:100px;border:2px solid var(--primary);background:transparent;color:var(--primary);cursor:pointer;font-size:.95rem;font-weight:600;font-family:"Noto Sans SC",sans-serif;transition:all .25s}',
      '.mp-tab:hover{background:rgba(44,62,45,.06)}',
      '.mp-tab.active{background:var(--primary);color:#fff}',
      '.mp-panel{display:none;animation:mpFadeIn .35s ease}',
      '.mp-panel.active{display:block}',
      '@keyframes mpFadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}',
      '.mp-card{background:#fff;border-radius:16px;padding:32px;margin-bottom:24px;border:1px solid var(--border);box-shadow:var(--shadow)}',
      '.mp-card h2{font-size:1.4rem;color:var(--primary);margin:0 0 16px;font-family:"Noto Serif SC",serif}',
      '.mp-card h3{font-size:1.1rem;color:var(--secondary);margin:20px 0 10px;font-family:"Noto Serif SC",serif}',
      '.mp-card h4{font-size:1rem;color:var(--text-dark);margin:16px 0 8px}',
      '.mp-card p{font-size:.95rem;line-height:2;color:var(--text-dark);margin:0 0 12px}',
      '.mp-card ul{margin:8px 0 16px 20px;line-height:2}',
      '.mp-card li{font-size:.93rem;color:var(--text-dark)}',
      '.mp-prosody-table{width:100%;border-collapse:collapse;margin:16px 0;font-size:.88rem}',
      '.mp-prosody-table th{background:var(--primary);color:#fff;padding:10px 14px;font-size:.9rem;font-family:"Noto Sans SC",sans-serif;text-align:center}',
      '.mp-prosody-table td{padding:10px 14px;text-align:center;border:1px solid var(--border);font-size:.88rem;font-family:"Noto Sans SC",sans-serif}',
      '.mp-prosody-table tr:nth-child(even) td{background:var(--warm-cream)}',
      '.mp-ru-table td{font-size:.82rem;line-height:2;padding:8px 10px}',
      '.mp-pingze-input{width:100%;padding:14px 18px;border-radius:12px;border:2px solid var(--border);font-size:1.1rem;font-family:"Noto Serif SC",serif;outline:none;transition:border-color .2s;resize:vertical;min-height:60px;line-height:1.8}',
      '.mp-pingze-input:focus{border-color:var(--primary)}',
      '.mp-pingze-result{margin-top:16px;min-height:40px;line-height:2.2;font-size:1.15rem;font-family:"Noto Serif SC",serif}',
      '.mp-pingze-char{display:inline-block;padding:2px 6px;margin:2px;border-radius:4px;font-weight:600}',
      '.mp-pingze-char.ping{background:#d4edda;color:#155724}',
      '.mp-pingze-char.ze{background:#f8d7da;color:#721c24}',
      '.mp-pingze-char.unknown{background:#f0f0f0;color:#999}',
      '.mp-pingze-char.multi{background:#fff3cd;color:#856404}',
      '.mp-poet-card{background:#fff;border-radius:16px;padding:28px 32px;margin-bottom:20px;border:1px solid var(--border);box-shadow:var(--shadow)}',
      '.mp-poet-header{display:flex;align-items:baseline;gap:12px;margin-bottom:10px;flex-wrap:wrap}',
      '.mp-poet-name{font-size:1.3rem;color:var(--primary);font-weight:700;font-family:"Noto Serif SC",serif}',
      '.mp-poet-years{font-size:.85rem;color:var(--text-light);font-family:"Noto Sans SC",sans-serif}',
      '.mp-poet-style{font-size:.8rem;color:var(--accent);font-weight:600;font-family:"Noto Sans SC",sans-serif}',
      '.mp-poet-desc{font-size:.9rem;color:var(--text-dark);line-height:1.9;margin-bottom:16px}',
      '.mp-poem-block{background:var(--warm-cream);border-radius:12px;padding:20px 24px;margin-bottom:12px;border-left:4px solid var(--primary)}',
      '.mp-poem-title{font-size:1rem;font-weight:700;color:var(--primary);margin-bottom:10px;font-family:"Noto Serif SC",serif}',
      '.mp-poem-text{font-size:.93rem;font-family:"Noto Serif SC",serif;line-height:2;white-space:pre-line}',
      '.mp-poem-translation{font-size:.9rem;font-family:"Lora","Playfair Display",serif;font-style:italic;line-height:1.9;white-space:normal;margin-top:12px;padding-top:12px;border-top:1px dashed var(--border);color:var(--secondary)}',
      '.mp-poem-analysis{font-size:.85rem;color:var(--text-light);line-height:1.8;margin-top:8px;font-family:"Noto Sans SC",sans-serif}',
      '.mp-compare-grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:16px}',
      '.mp-compare-side{background:var(--warm-cream);border-radius:12px;padding:20px}',
      '.mp-compare-side.classical{border-left:4px solid var(--accent)}',
      '.mp-compare-side.modern{border-left:4px solid var(--primary)}',
      '.mp-compare-side h4{font-size:.95rem;color:var(--primary);margin:0 0 10px;font-family:"Noto Serif SC",serif}',
      '.mp-rhythm-demo{font-family:"Noto Serif SC",serif;font-size:1.2rem;line-height:2.5;text-align:center;padding:20px;background:var(--warm-cream);border-radius:12px}',
      '.mp-rhythm-demo .pause{color:var(--accent);font-weight:700}',
      '.mp-pattern-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:12px}',
      '.mp-pattern-card{background:var(--warm-cream);border-radius:12px;padding:16px 20px;text-align:center;font-family:"Noto Serif SC",serif}',
      '.mp-pattern-card .formula{font-size:1.1rem;font-weight:700;color:var(--primary);margin-bottom:6px}',
      '.mp-pattern-card .example{font-size:.85rem;color:var(--text-dark);line-height:1.8}',
      '.mp-pattern-card .label{font-size:.75rem;color:var(--text-light);margin-top:4px}',
      '.mp-ru-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-top:12px}',
      '.mp-ru-group{background:var(--warm-cream);border-radius:10px;padding:12px 14px}',
      '.mp-ru-group h4{font-size:.85rem;color:var(--primary);margin:0 0 6px}',
      '.mp-ru-group p{font-size:.82rem;color:var(--text-dark);line-height:1.7;margin:0;word-break:break-all}',
      '.mp-timeline{position:relative;padding-left:28px;border-left:3px solid var(--primary);margin:16px 0}',
      '.mp-timeline-item{position:relative;margin-bottom:18px}',
      '.mp-timeline-item::before{content:"";position:absolute;left:-35px;top:6px;width:12px;height:12px;border-radius:50%;background:var(--primary);border:2px solid #fff;box-shadow:0 0 0 2px var(--primary)}',
      '.mp-timeline-era{font-weight:700;color:var(--primary);font-size:.9rem}',
      '.mp-timeline-desc{font-size:.85rem;color:var(--text-dark);line-height:1.7}',
      'body[data-theme="dark"] .mp-card{background:#16213e}',
      'body[data-theme="dark"] .mp-poet-card{background:#16213e}',
      'body[data-theme="dark"] .mp-poem-block{background:#1a1a2e}',
      'body[data-theme="dark"] .mp-poem-translation{color:#b0c0b0;border-top-color:rgba(255,255,255,.1)}',
      'body[data-theme="dark"] .mp-compare-side{background:#1a1a2e}',
      'body[data-theme="dark"] .mp-rhythm-demo{background:#1a1a2e}',
      'body[data-theme="dark"] .mp-pattern-card{background:#1a1a2e}',
      'body[data-theme="dark"] .mp-ru-group{background:#1a1a2e}',
      'body[data-theme="dark"] .mp-pingze-input{background:#1a1a2e;color:#e0e0e0;border-color:rgba(255,255,255,.12)}',
      'body[data-theme="dark"] .mp-pingze-char.ping{background:rgba(107,158,117,.25);color:#8fc99a}',
      'body[data-theme="dark"] .mp-pingze-char.ze{background:rgba(231,76,60,.25);color:#f0908b}',
      'body[data-theme="dark"] .mp-pingze-char.unknown{background:rgba(255,255,255,.06);color:#888}',
      'body[data-theme="dark"] .mp-pingze-char.multi{background:rgba(255,193,7,.15);color:#ffc107}',
      'body[data-theme="dark"] .mp-prosody-table tr:nth-child(even) td{background:#1a1a2e}',
      'body[data-theme="dark"] .mp-timeline-item::before{background:var(--primary);border-color:#16213e;box-shadow:0 0 0 2px var(--primary)}',
      '@media (max-width:768px){.mp-hero h1{font-size:1.6rem}.mp-card{padding:20px}.mp-poet-card{padding:20px}.mp-tab{padding:10px 18px;font-size:.85rem}.mp-compare-grid{grid-template-columns:1fr}.mp-pattern-grid{grid-template-columns:1fr}}'
    ].join('\n');
    window.Gulun.injectStyles('gulun-modern-poetry-styles', css);
  }

  /* ==================================================================
     平仄标注工具
     ================================================================== */
  function getPingzeClass(ch) {
    var pz = PINGZE_MAP[ch];
    if (pz === 0) return 'ping';
    if (pz === 1) return 'ze';
    if (pz === -1) return 'multi';
    return 'unknown';
  }

  function getPingzeLabel(ch) {
    var pz = PINGZE_MAP[ch];
    if (pz === 0) return '平'; // 平
    if (pz === 1) return '仄'; // 仄
    if (pz === -1) return '?';
    return '?';
  }

  function renderPingzeResult(text) {
    var result = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === '\n') result += '<br>';
      else if (/\s/.test(ch)) result += ' ';
      else if (/[一-鿿]/.test(ch)) {
        var cls = getPingzeClass(ch);
        result += '<span class="mp-pingze-char ' + cls + '">' + ch + '<small> ' + getPingzeLabel(ch) + '</small></span>';
      }
      else result += '<span style="opacity:.5">' + ch + '</span>';
    }
    return result;
  }

  /* ==================================================================
     Tab 1: 音律课堂（扩展版）
     ================================================================== */
  function renderProsodyTab() {
    var html = '';

    // — 平仄基础 —
    html += '<div class="mp-card">';
    html += '<h2>\u{1F4D6} 什么是平仄？</h2>';
    html += '<p>平仄是中国古典诗词最基本的声律规则。它将汉语的四声分为两大类：</p>';
    html += '<table class="mp-prosody-table"><thead><tr><th>声调分类</th><th>中古四声</th><th>现代四声</th><th>特征</th><th>例字</th></tr></thead><tbody>';
    html += '<tr><td><strong>平声</strong></td><td>平声</td><td>阴平（第一声）<br>阳平（第二声）</td><td>发音平直或上扬<br>音长较长</td><td>春 chūn<br>来 lái</td></tr>';
    html += '<tr><td><strong>仄声</strong></td><td>上声<br>去声<br>入声</td><td>上声（第三声）<br>去声（第四声）<br>（入声已消失）</td><td>发音不平直<br>音长较短</td><td>好 hǎo<br>去 qù<br>白 bái（古入声）</td></tr>';
    html += '</tbody></table>';
    html += '<p style="font-size:.85rem;color:var(--text-light)">\u{1F4A1} 入声是古汉语的声调，短促急收，现已消失，但在写传统诗词时仍须作为仄声处理。常见入声字：白、石、竹、月、日、雪、不、一、七、八、十。</p>';
    html += '</div>';

    // — 近体诗四种平仄格式 —
    html += '<div class="mp-card">';
    html += '<h2>\u{1F4DC} 近体诗平仄格式</h2>';
    html += '<p>律诗的平仄有四种基本格式，分别为五言和七言的“起承转合”变化。其核心规则是：<strong>本句内平仄相间，对句间平仄相对</strong>。以下以七言为例：</p>';
    html += '<div class="mp-pattern-grid">';

    html += '<div class="mp-pattern-card">';
    html += '<div class="label">格式一：平起式（首句入韵）</div>';
    html += '<div class="formula">平平仄仄仄平平</div>';
    html += '<div class="example">两个黄鹂鸣翠柳</div>';
    html += '<div class="formula">仄仄平平仄仄平</div>';
    html += '<div class="example">一行白鹭上青天</div>';
    html += '</div>';

    html += '<div class="mp-pattern-card">';
    html += '<div class="label">格式二：仄起式（首句入韵）</div>';
    html += '<div class="formula">仄仄平平仄仄平</div>';
    html += '<div class="example">风急天高猿啸哀</div>';
    html += '<div class="formula">平平仄仄仄平平</div>';
    html += '<div class="example">渚清沙白鸟飞回</div>';
    html += '</div>';

    html += '<div class="mp-pattern-card">';
    html += '<div class="label">格式三：平起式（首句不入韵）</div>';
    html += '<div class="formula">平平仄仄平平仄</div>';
    html += '<div class="example">山水幽居秋日近</div>';
    html += '<div class="formula">仄仄平平仄仄平</div>';
    html += '<div class="example">王孫自可留踪迹</div>';
    html += '</div>';

    html += '<div class="mp-pattern-card">';
    html += '<div class="label">格式四：仄起式（首句不入韵）</div>';
    html += '<div class="formula">仄仄平平平仄仄</div>';
    html += '<div class="example">花落家童未扫甘</div>';
    html += '<div class="formula">平平仄仄仄平平</div>';
    html += '<div class="example">一枝红杏出墙头</div>';
    html += '</div>';

    html += '</div>';
    html += '<p style="font-size:.82rem;color:var(--text-light);margin-top:10px">\u{1F4A1} “一三五不论，二四六分明”——近体诗的关键是每句的第二个字和最后一个字。对丈的两句必须平仄相反。缺笔“春””风””花”等平声字可在某些位置互替。</p>';
    html += '</div>';

    // — 对仗艺术 —
    html += '<div class="mp-card">';
    html += '<h2>\u{1F58C} 对丈艺术</h2>';
    html += '<p>对丈是近体诗的核心技巧之一，要求律诗的颈联和颌联两联严格对丈。对丈的基本要求是：</p>';
    html += '<ul>';
    html += '<li><strong>平仄相对</strong>：出句与对句相同位置的字平仄相反。例如“白”（仄）对“青”（平）。</li>';
    html += '<li><strong>词性相同</strong>：名词对名词、动词对动词、形容词对形容词。“黄””白””青””翠”都是形容词。</li>';
    html += '<li><strong>结构相同</strong>：微观对微观、宏大对宏大。“两个黄鹂”对“一行白鹭”，数量词对数量词。</li>';
    html += '<li><strong>意义相关</strong>：可以是相似、相反或相补充的关系。“黄鹂””白鹭”都是鸟、“翠柳””青天”都是自然景物。</li>';
    html += '</ul>';
    html += '<h3>经典对丈赏析</h3>';
    html += '<div class="mp-rhythm-demo">';
    html += '<strong>杜甫《登高》颈联：</strong><br>';
    html += '无边<span style="color:var(--primary)">落木</span>萧萧<span style="color:#e74c3c">下</span>，<br>';
    html += '不尽<span style="color:var(--primary)">长江</span>滚滚<span style="color:#e74c3c">来</span>。<br>';
    html += '<small style="color:var(--text-light)">“无边”对“不尽”（形容词），“落木”对“长江”（名词），“下”（仄）对“来”（平）。</small>';
    html += '</div>';
    html += '</div>';

    // — 押韵 —
    html += '<div class="mp-card">';
    html += '<h2>\u{1F3B5} 押韵规则</h2>';
    html += '<h3>基本规则</h3>';
    html += '<ul><li><strong>偶句押韵</strong>：律诗的二、四、六、八句必须押韵，首句可押可不押。</li><li><strong>一韵到底</strong>：近体诗要求全诗用同一个韵部的字，不能中途换韵。</li><li><strong>平声韵</strong>：近体诗通常押平声韵，仄韵诗较少见。</li></ul>';
    html += '<h3>韵书</h3>';
    html += '<p>古人作诗依据韵书，最常见的是<strong>《平水韵》</strong>（106韵部）和<strong>《词林正韵》</strong>（用于填词）。现代也有<strong>《中华新韵》</strong>（18韵部）和<strong>《中华通韵》</strong>（16韵部），适合初学者和新诗爱好者使用。</p>';
    html += '<div class="mp-rhythm-demo">';
    html += '<strong>例：李白《静夜思》</strong><br>';
    html += '床前明月<span style="color:var(--primary);font-weight:700">光</span>（guāng — 平）<br>';
    html += '疑是地上<span style="color:var(--primary);font-weight:700">霜</span>（shuāng — 平）<br>';
    html += '举头望明月，<br>';
    html += '低头思故<span style="color:var(--primary);font-weight:700">乡</span>（xiāng — 平）<br>';
    html += '<small style="color:var(--text-light)">光、霜、乡押同一韵（平水韵“七阳”部），首句入韵。</small>';
    html += '</div>';
    html += '</div>';

    // — 节奏 —
    html += '<div class="mp-card">';
    html += '<h2>\u{1F941} 诗歌的节奏</h2>';
    html += '<p>汉语诗歌的节奏由<strong>音步（顿）</strong>决定。每个音步包含一定数量的音节，最后一个音节通常重读或延长。</p>';
    html += '<h3>五言诗的节奏</h3>';
    html += '<div class="mp-rhythm-demo">床前<span class="pause">｜</span>明月光<br>疑是<span class="pause">｜</span>地上霜<br><small>2-3 节奏型（最常见的五言节奏）</small></div>';
    html += '<h3>七言诗的节奏</h3>';
    html += '<div class="mp-rhythm-demo">两个<span class="pause">｜</span>黄鹂<span class="pause">｜</span>鸣翠柳<br>一行<span class="pause">｜</span>白鹭<span class="pause">｜</span>上青天<br><small>2-2-3 节奏型（最常见的七言节奏）</small></div>';
    html += '<h3>词的长短句节奏</h3>';
    html += '<p>词的句式多变，从一字句到十一字句不等。长短交错的句式打破了诗的整齐节奏，产生了更丰富多变的音乐性——李清照“寻寻觅觅，冷冷清清，凄凄惨惨戚戚”以七个叠词起句，创造了宋词中最动人的节奏之一。</p>';
    html += '</div>';

    // — 词牌简介 —
    html += '<div class="mp-card">';
    html += '<h2>\u{1F3BC} 词牌简介</h2>';
    html += '<p>词牌是词的音乐性标志，每个词牌有固定的句式、字数和平仄要求。填词就是“依声填词”——按照词牌的规范填写。以下是几个经典词牌：</p>';
    html += '<table class="mp-prosody-table"><thead><tr><th>词牌</th><th>别名</th><th>字数</th><th>特点</th><th>代表作</th></tr></thead><tbody>';
    html += '<tr><td><strong>如梦令</strong></td><td>意难忘、江神子</td><td>33字</td><td>小令，韵律紧凑</td><td>李清照《如梦令·常记溪亭日暮》</td></tr>';
    html += '<tr><td><strong>流溪沙</strong></td><td>—</td><td>48字</td><td>双调，全词六句韵</td><td>李珈《流溪沙·簇簇衣巾落枣花》</td></tr>';
    html += '<tr><td><strong>鹧鸪天</strong></td><td>思佳客</td><td>55字</td><td>前后阙各三平韵</td><td>晏安《鹧鸪天·彩袖殷勤捧玉钟》</td></tr>';
    html += '<tr><td><strong>蝶恋花</strong></td><td>凤栖梧</td><td>60字</td><td>前后阙各四仄韵</td><td>柳永《蝶恋花·伴倚危楼风细细》</td></tr>';
    html += '<tr><td><strong>江城子</strong></td><td>江神子</td><td>70字</td><td>上下片各七句，平韵</td><td>苏轾《江城子·密州出猎》</td></tr>';
    html += '<tr><td><strong>水调歌头</strong></td><td>元会曲</td><td>95字</td><td>长调，浩大开阔</td><td>苏轾《水调歌头·明月几时有》</td></tr>';
    html += '</tbody></table>';
    html += '</div>';

    // — 常见入声字表 —
    html += '<div class="mp-card">';
    html += '<h2>\u{1F4D1} 常见入声字表</h2>';
    html += '<p>入声字在现代普通话中已经消失，但在写传统诗词时必须作为<strong>仄声</strong>处理。以下是常用入声字，依《平水韵》入声韵部分类：</p>';
    html += '<div class="mp-ru-grid">';
    var ruKeys = Object.keys(RU_SHENG);
    for (var r = 0; r < ruKeys.length; r++) {
      var key = ruKeys[r];
      html += '<div class="mp-ru-group"><h4>' + key + '</h4><p>' + RU_SHENG[key] + '</p></div>';
    }
    html += '</div>';
    html += '</div>';

    // — 平仄标注工具 —
    html += '<div class="mp-card">';
    html += '<h2>\u{1F6E0}️ 平仄标注工具</h2>';
    html += '<p style="margin-bottom:12px">输入任意诗句，自动标注平仄（基于《平水韵》常用字表）：</p>';
    html += '<textarea class="mp-pingze-input" id="mp-pingze-input" placeholder="在此输入诗句，例如：&#10;两个黄鹂鸣翠柳&#10;一行白鹭上青天"></textarea>';
    html += '<div class="mp-pingze-result" id="mp-pingze-result"></div>';
    html += '<p style="font-size:.75rem;color:var(--text-light);margin-top:8px">';
    html += '<span class="mp-pingze-char ping">平</span> 平声 · ';
    html += '<span class="mp-pingze-char ze">仄</span> 仄声 · ';
    html += '<span class="mp-pingze-char multi">?</span> 多音字 · ';
    html += '<span class="mp-pingze-char unknown">?</span> 未收录</p>';
    html += '</div>';

    return html;
  }

  /* ==================================================================
     Tab 2: 现代诗赏析（扩展版 — 14位诗人）
     ================================================================== */
  function renderModernPoetryTab() {
    var html = '';

    // 流派时间线
    html += '<div class="mp-card">';
    html += '<h2>\u{1F30A} 中国现代诗流派发展</h2>';
    html += '<div class="mp-timeline">';
    html += '<div class="mp-timeline-item"><div class="mp-timeline-era">1917 年 · 新文化运动</div><div class="mp-timeline-desc">胡适《尝试集》打响白话诗第一枪，刘半农、沈伊默等探索新诗形式。</div></div>';
    html += '<div class="mp-timeline-item"><div class="mp-timeline-era">1920s · 新月派</div><div class="mp-timeline-desc">闻一多提出“三美”理论（音乐美、绘画美、建筑美），徐志摩、朱湘等创作大量格律新诗。</div></div>';
    html += '<div class="mp-timeline-item"><div class="mp-timeline-era">1930s · 现代派</div><div class="mp-timeline-desc">戴望舒、卞之琳等将象征主义与中国古典意境融合，创作了《雨巷》《断章》等经典。</div></div>';
    html += '<div class="mp-timeline-item"><div class="mp-timeline-era">1940s · 七月派 & 九叶派</div><div class="mp-timeline-desc">艾青、穆旦等以“土地”为核心意象，写出民族苦难。九叶派诗人融合西方现代主义手法。</div></div>';
    html += '<div class="mp-timeline-item"><div class="mp-timeline-era">1950-70s · 地下诗歌</div><div class="mp-timeline-desc">食指、北岛、多多等在“文革”期间以手抄本形式写作，在黑暗中坚守诗歌的尊严。</div></div>';
    html += '<div class="mp-timeline-item"><div class="mp-timeline-era">1980s · 朦胧诗派</div><div class="mp-timeline-desc">北岛、顾城、舒婷等以新的诗歌语言震动了中国诗坛，“朦胧”成为当代诗歌的代名词。</div></div>';
    html += '<div class="mp-timeline-item"><div class="mp-timeline-era">1990s- · 后朦胧 / 第三代</div><div class="mp-timeline-desc">海子、张枣、西川等在更个人化的方向上探索，中国现代诗进入多元化时代。</div></div>';
    html += '</div>';
    html += '<p style="font-size:.9rem;margin-top:12px">以下精选14位现当代诗人的代表作，他们用现代汉语重新定义了“诗”——在自由的形式中，汉语的诗性被释放到了前所未有的深度。</p>';
    html += '</div>';

    MODERN_POETS.forEach(function(poet) {
      html += '<div class="mp-poet-card">';
      html += '<div class="mp-poet-header">';
      html += '<span class="mp-poet-name">' + escHtml(poet.name) + '</span>';
      html += '<span class="mp-poet-years">' + escHtml(poet.years) + '</span>';
      html += '<span class="mp-poet-style">' + escHtml(poet.style) + '</span>';
      html += '</div>';
      html += '<p class="mp-poet-desc">' + escHtml(poet.desc) + '</p>';

      poet.poems.forEach(function(poem) {
        html += '<div class="mp-poem-block">';
        html += '<div class="mp-poem-title">《' + escHtml(poem.title) + '》<br><span style="font-size:.82rem;font-family:\'Playfair Display\',\'Lora\',serif;font-style:italic;color:var(--secondary);font-weight:400">' + escHtml(poem.titleEn) + '</span></div>';
        html += '<div class="mp-poem-text">' + escHtml(poem.text) + '</div>';
        if (poem.translation) {
          html += '<div class="mp-poem-translation">' + escHtml(poem.translation).replace(/\n/g, '<br>') + '</div>';
        }
        html += '<div class="mp-poem-analysis">\u{1F4AC} ' + escHtml(poem.analysis) + '</div>';
        if (poem.analysisEn) {
          html += '<div class="mp-poem-analysis" style="font-family:\'Lora\',\'Playfair Display\',serif;font-style:italic;font-size:.82rem">\u{1F1EC}\u{1F1E7} ' + escHtml(poem.analysisEn) + '</div>';
        }
        html += '</div>';
      });

      html += '</div>';
    });

    return html;
  }

  /* ==================================================================
     Tab 3: 古今对话（扩展版）
     ================================================================== */
  function renderComparisonTab() {
    var html = '<div class="mp-card">';
    html += '<h2>\u{1F3DB}️ 古典与现代的对话</h2>';
    html += '<p>中国诗歌从《诗经》到今天，走过了三千多年的历程。从四言到五言七言，从诗到词曲，从格律到自由——每一次形式的变革，都是对“诗是什么”的重新回答。古典与现代不是断裂，而是延续与创新。</p>';
    html += '</div>';

    COMPARISONS.forEach(function(comp) {
      html += '<div class="mp-card">';
      html += '<h2>' + escHtml(comp.title) + '</h2>';
      html += '<div class="mp-compare-grid">';
      html += '<div class="mp-compare-side classical"><h4>\u{1F3FA} 古典传统</h4><p>' + escHtml(comp.classical) + '</p></div>';
      html += '<div class="mp-compare-side modern"><h4>✨ 现代创新</h4><p>' + escHtml(comp.modern) + '</p></div>';
      html += '</div></div>';
    });

    html += '<div class="mp-card">';
    html += '<h2>\u{1F31F} 结语：诗心不变</h2>';
    html += '<p>无论形式如何变化，诗歌的核心始终不变——<strong>以最精炼的语言，表达最深刻的情感与思想</strong>。</p>';
    html += '<p>古典诗词以格律锻造出汉语最精妙的形式美，现代诗以自由释放了汉语的无限可能。一个成熟的诗歌读者，应当既能欣赏杜甫“星垂平野阔，月涌大江流”的雄浑格律，也能感受海子“面朝大海，春暖花开”的纯真理想。</p>';
    html += '<p style="font-size:.85rem;color:var(--text-light)">《文心雕龙·明诗》云：“诗者，持也，持人情性。”三千年来，诗的形式变了，但“持人情性”的诗心——从未改变。</p>';
    html += '</div>';

    return html;
  }

  /* ==================================================================
     主渲染函数
     ================================================================== */
  window.renderModernPoetry = function() {
    injectStyles();

    var app = document.getElementById('app');
    app.innerHTML = '';

    app.appendChild(window.Gulun.Nav('modern-poetry'));

    var main = document.createElement('div');
    main.className = 'mp-section';
    main.innerHTML = '<div class="mp-hero">'
      + '<h1>\u{1F3B5} 诗律新声</h1>'
      + '<p>音律课堂 · 现代诗赏析 · 古今对话 — Prosody & Modern Chinese Poetry</p>'
      + '</div>'
      + '<div class="mp-tabs">'
      + '<button class="mp-tab active" data-tab="prosody">\u{1F4D6} 音律课堂</button>'
      + '<button class="mp-tab" data-tab="modern">\u{1F4DC} 现代诗赏析</button>'
      + '<button class="mp-tab" data-tab="comparison">\u{1F3DB}️ 古今对话</button>'
      + '</div>'
      + '<div class="mp-panel active" id="mp-panel-prosody"></div>'
      + '<div class="mp-panel" id="mp-panel-modern"></div>'
      + '<div class="mp-panel" id="mp-panel-comparison"></div>';
    app.appendChild(main);

    document.getElementById('mp-panel-prosody').innerHTML = renderProsodyTab();
    document.getElementById('mp-panel-modern').innerHTML = renderModernPoetryTab();
    document.getElementById('mp-panel-comparison').innerHTML = renderComparisonTab();

    var pingzeInput = document.getElementById('mp-pingze-input');
    if (pingzeInput) {
      pingzeInput.addEventListener('input', function() {
        var result = document.getElementById('mp-pingze-result');
        if (result) result.innerHTML = renderPingzeResult(this.value);
      });
    }

    var tabs = main.querySelectorAll('.mp-tab');
    tabs.forEach(function(tab) {
      tab.addEventListener('click', function() {
        var target = this.getAttribute('data-tab');
        tabs.forEach(function(t) { t.classList.remove('active'); });
        this.classList.add('active');
        main.querySelectorAll('.mp-panel').forEach(function(p) { p.classList.remove('active'); });
        var panel = document.getElementById('mp-panel-' + target);
        if (panel) panel.classList.add('active');
      });
    });

    app.appendChild(window.Gulun.Footer());
  };

  /* ==================================================================
     共享组件
     ================================================================== */
  function createNav() {
    var nav = document.createElement('nav');
    nav.className = 'nav';
    nav.innerHTML = '<div class="nav-inner">'
      + '<a href="#home" class="nav-brand">诂论<sup>Gulun</sup></a>'
      + '<a href="#immersion" class="nav-immersion-link" title="沉浸式诗词体验">✨ 诗境</a>'+ '<ul class="nav-links">'
      + '<li><a href="#home">诗海寻珍</a></li>'
      + '<li><a href="#ai-generator">AI赋诗</a></li>'
      + '<li><a href="#couplet">楹联</a></li>'
      + '<li><a href="#poet-map">诗人行迹</a></li>'
      + '<li><a href="#poet-network">诗云星图</a></li>'
      + '<li><a href="#poetry-history">诗词源流</a></li>'
      + '<li><a href="#modern-poetry" class="active">诗律新声</a></li>'
      + '<li><a href="#community">诗词社区</a></li>'
      + '<li><a href="#about">关于诂论</a></li>'
      + '</ul>'
      + '<button class="theme-toggle" id="mp-theme-toggle" title="切换暗色模式">\u{1F319}</button>'
      + '</div>';

    setTimeout(function() {
      var btn = document.getElementById('mp-theme-toggle');
      if (!btn) return;
      var isDark = document.body.getAttribute('data-theme') === 'dark';
      btn.textContent = isDark ? '☀️' : '\u{1F319}';
      btn.addEventListener('click', function() {
        var isDark = window.Gulun.toggleTheme();
        btn.textContent = isDark ? '☀️' : '🌙';
        btn.title = isDark ? '切换亮色模式' : '切换暗色模式';
      });
    }, 0);

    return nav;
  }

  function createFooter() {
    var f = document.createElement('footer');
    f.className = 'footer';
    f.innerHTML = '<div class="footer-brand">诂论 Gulun</div>'
      + '<ul class="footer-links">'
      + '<li><a href="#home">诗海寻珍</a></li>'
      + '<li><a href="#ai-generator">AI赋诗</a></li>'
      + '<li><a href="#couplet">楹联</a></li>'
      + '<li><a href="#poet-map">诗人行迹</a></li>'
      + '<li><a href="#poet-network">诗云星图</a></li>'
      + '<li><a href="#poetry-history">诗词源流</a></li>'
      + '<li><a href="#modern-poetry">诗律新声</a></li>'
      + '<li><a href="#community">诗词社区</a></li>'
      + '<li><a href="#about">关于诂论</a></li>'
      + '</ul>'
      + '<p class="footer-copy">© 2026 诂论 Gulun · 以诗为橋 · 音律之美 · 现代之声</p>';
    return f;
  }

})();
