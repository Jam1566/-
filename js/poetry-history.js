/**
 * 诂论 Gulun — 中国诗词发展史
 * 双线索：时间线（3D 螺旋纪元）+ 空间线（3D 地理分布图）
 * Three.js 驱动
 */
(function() {
  'use strict';

  // 注意：Three.js 在需要时才动态加载（initTimeline3D / createSpatialMap3D 内处理）
  // 不要在此处 return，否则整个模块的 render 函数都不会注册

  /* ==================================================================
     数据层
     ================================================================== */

  // 时间线数据：历代诗词发展（丰富版）
  var TIMELINE_DATA = [
    {
      era: '先秦', period: 'Pre-Qin · 11C–221 BCE', color: '#8B4513',
      works: '《诗经》《楚辞》', poets: '屈原、宋玉',
      desc: '中国诗歌的两大源头：《诗经》的现实主义传统与《楚辞》的浪漫主义精神，共同奠定了中国诗歌的基本范式。',
      detail: '《诗经》305篇，分风、雅、颂三类，以四言为主，赋比兴手法成熟。《楚辞》以屈原《离骚》为代表，开创了个人抒情诗传统，香草美人之喻影响深远。',
      historicalBg: '周王室推行"采诗"制度，派遣行人在民间收集歌谣以观民风。诗与礼乐结合，成为贵族教育"六艺"的核心内容。战国时期，楚国在相对独立的文化环境中孕育了以屈原为代表的楚辞文学，其瑰丽想象与中原《诗经》的质朴写实形成鲜明对比。',
      literaryFeatures: '四言为主，重章叠句；赋、比、兴三种表现手法成熟；诗乐舞一体；楚辞句法参差、想象奇幻、辞藻华丽。',
      poetDetails: '屈原（约前340–前278）：名平，字原，楚国贵族。因遭谗言被放逐，行吟泽畔，最终自沉汨罗江。其《离骚》是中国古代最长的政治抒情诗，以"香草美人"隐喻高洁品格，开创了中国浪漫主义诗歌传统。宋玉：屈原之后楚国最重要的辞赋家，以《九辩》最为著名，开启了中国文学"悲秋"主题。',
      notablePoems: '《关雎》"关关雎鸠，在河之洲。窈窕淑女，君子好逑。"\n《蒹葭》"蒹葭苍苍，白露为霜。所谓伊人，在水一方。"\n《离骚》"路漫漫其修远兮，吾将上下而求索。"',
      influence: '《诗经》的"风雅"精神成为中国诗歌现实主义传统的源头；屈原的"发愤以抒情"为后世文人提供了在逆境中创作的范式。"诗言志"的观念自此确立。',
      mapDynasty: -1
    },
    {
      era: '两汉', period: 'Han · 206 BCE–220 CE', color: '#B8860B',
      works: '乐府诗、《古诗十九首》', poets: '司马相如、佚名文人',
      desc: '汉乐府"感于哀乐，缘事而发"，五言诗逐渐成熟。《古诗十九首》被誉为"五言之冠冕"。',
      detail: '乐府诗继承《诗经》写实精神，语言朴素自然。《古诗十九首》标志文人五言诗的成熟，以游子思妇为主题，情真意切，意境深远。',
      historicalBg: '汉武帝设立乐府机构，大规模采集民间歌谣，使民歌进入宫廷和文人视野。丝绸之路的开通带来了异域音乐文化，丰富了乐府诗的题材和形式。东汉末年社会动荡，文人阶层兴起，个体生命意识的觉醒催生了《古诗十九首》这样的文人五言诗杰作。',
      literaryFeatures: '"感于哀乐，缘事而发"的写实精神；叙事性增强，出现了《孔雀东南飞》等长篇叙事诗；五言诗从民歌形式走向文人创作；语言质朴自然，不假雕饰。',
      poetDetails: '司马相如（约前179–前118）：字长卿，汉赋大家，其《长门赋》以诗意的赋体写宫怨，影响深远。汉乐府诗多为民歌，作者佚名，但《古诗十九首》体现了东汉末年文人五言诗的最高水准，钟嵘《诗品》评其为"惊心动魄，一字千金"。',
      notablePoems: '《上邪》"上邪！我欲与君相知，长命无绝衰。山无陵，江水为竭，冬雷震震，夏雨雪，天地合，乃敢与君绝！"\n《行行重行行》"行行重行行，与君生别离。相去万余里，各在天一涯。"\n《孔雀东南飞》"君当作磐石，妾当作蒲苇。蒲苇纫如丝，磐石无转移。"',
      influence: '乐府诗开创了中国叙事诗传统，影响了后世杜甫、白居易等人的新乐府运动。《古诗十九首》确立了五言诗的基本格律范式，被刘勰誉为"五言之冠冕"。',
      mapDynasty: 0
    },
    {
      era: '魏晋', period: 'Wei-Jin · 220–420', color: '#6B8E23',
      works: '建安风骨、田园诗', poets: '曹操、曹植、陶渊明',
      desc: '建安风骨慷慨悲凉，正始玄言诗寄意遥深。陶渊明以田园诗开创了中国隐逸诗的传统。',
      detail: '曹操"对酒当歌，人生几何"悲凉慷慨；曹植"捐躯赴国难，视死忽如归"骨气奇高；陶渊明"采菊东篱下，悠然见南山"以平淡语言写深邃境界。',
      historicalBg: '东汉末年军阀混战，建安年间（196–220）曹操在邺城聚集了大批文人，形成了以"三曹""建安七子"为核心的文人集团。魏晋易代之际，司马氏专权，文人在政治高压下转向玄学清谈和山水隐逸。陶渊明在晋宋之际辞官归隐，开创了田园诗的新天地。',
      literaryFeatures: '建安风骨：慷慨悲凉，刚健有力；正始玄言：哲理入诗，寄意遥深；太康诗风：繁缛工丽，追求辞藻；田园诗：以平淡自然的语言写田园生活的宁静与自由。',
      poetDetails: '曹操（155–220）：政治家、军事家兼诗人，其诗悲凉慷慨，以《短歌行》《观沧海》最为著名。曹植（192–232）：字子建，建安文学最高成就的代表，谢灵运称"天下才共一石，曹子建独得八斗"。陶渊明（约365–427）：字元亮，被誉为"隐逸诗人之宗"，开创了中国田园诗派，其"不为五斗米折腰"的精神成为后世文人的精神坐标。',
      notablePoems: '曹操《观沧海》"东临碣石，以观沧海。水何澹澹，山岛竦峙。"\n曹植《七步诗》"煮豆燃豆萁，豆在釜中泣。本是同根生，相煎何太急。"\n陶渊明《饮酒》"采菊东篱下，悠然见南山。山气日夕佳，飞鸟相与还。"',
      influence: '"建安风骨"成为后世评价诗歌刚健风格的标尺。陶渊明开创的田园诗传统影响了王维、孟浩然、韦应物等唐代诗人，其人格魅力更成为中国文人精神世界的重要支柱。',
      mapDynasty: -1
    },
    {
      era: '南北朝', period: 'S. & N. Dynasties · 420–589', color: '#556B2F',
      works: '山水诗、永明体', poets: '谢灵运、谢朓、鲍照',
      desc: '谢灵运开创山水诗派，将自然山水作为独立的审美对象。永明体注重声律，为唐诗格律奠定基础。',
      detail: '谢灵运"池塘生春草，园柳变鸣禽"以工笔写自然；鲍照"泻水置平地，各自东西南北流"开七言歌行先声。声律说的兴起为律诗的形成准备了条件。',
      historicalBg: '南北朝长期分裂，南方相对稳定，文人寄情山水，推动了山水诗的大发展。齐梁时期，沈约等人提出"四声八病"说，永明体诗歌注重声律对偶。北朝文学以质朴刚健为特色，民歌《敕勒歌》《木兰诗》展现了北方民族的雄浑气象。',
      literaryFeatures: '山水诗将自然作为独立的审美对象，工笔描摹；永明体注重四声，追求音律和谐；宫体诗辞藻艳丽；北朝民歌质朴雄浑，语言刚健。',
      poetDetails: '谢灵运（385–433）：东晋名将谢玄之孙，大量创作山水诗，扭转了玄言诗风，被尊为"山水诗派之祖"。谢朓（464–499）：与谢灵运并称"大小谢"，其诗清新流丽，李白一生服膺，称"一生低首谢宣城"。鲍照（约414–466）：以乐府诗见长，开七言歌行之先声，对李白影响极大。',
      notablePoems: '谢灵运《登池上楼》"池塘生春草，园柳变鸣禽。"\n谢朓《晚登三山还望京邑》"余霞散成绮，澄江静如练。"\n北朝民歌《敕勒歌》"天苍苍，野茫茫，风吹草低见牛羊。"',
      influence: '山水诗传统直接影响了唐代王维、孟浩然；永明体为唐代律诗的形成提供了声律基础；南北诗风的融合在唐代最终完成，成就了盛唐诗歌的全面繁荣。',
      mapDynasty: -1
    },
    {
      era: '唐代', period: 'Tang · 618–907', color: '#C4A35A',
      works: '唐诗三百首、律诗绝句', poets: '李白、杜甫、白居易、王维',
      desc: '中国诗歌的黄金时代！李白之豪放、杜甫之沉郁、王维之禅意、白居易之通俗，群星璀璨，光照千古。',
      detail: '初唐四杰革新诗风；盛唐山水田园与边塞诗双峰并峙；李白以天马行空的想象力成为浪漫主义巅峰，杜甫以诗史笔法成为现实主义高峰；中唐元白新乐府运动；晚唐李商隐以朦胧美开创新境。唐诗各体兼备，格律精严，是中国诗歌不可逾越的高峰。',
      historicalBg: '唐朝国力强盛，疆域辽阔，科举取士以诗赋为重要标准，极大地促进了诗歌的繁荣。丝绸之路的畅通带来了多元文化的交融。安史之乱（755–763）是唐朝由盛转衰的转折点，也深刻改变了诗歌的情感基调——从盛唐的昂扬豪迈转向中晚唐的沉郁深婉。',
      literaryFeatures: '各体兼备（五绝、七绝、五律、七律、排律、歌行、乐府）；格律精严，声韵和谐；风格流派众多（山水田园、边塞、新乐府、韩孟、元白、温李等）；"意境"理论成熟。',
      poetDetails: '李白（701–762）：字太白，号青莲居士，"诗仙"。以天马行空的想象力和豪放不羁的人格魅力成为中国浪漫主义诗歌的巅峰。杜甫（712–770）：字子美，"诗圣"。以"诗史"之笔写尽安史之乱前后的社会现实，将个人命运与国家命运熔铸一体。王维（701–761）：字摩诘，"诗佛"。山水田园诗派的集大成者，苏轼评其"诗中有画，画中有诗"。白居易（772–846）：字乐天，倡"文章合为时而著，歌诗合为事而作"，新乐府运动领袖，其诗以平易通俗却情真意切著称。',
      notablePoems: '李白《静夜思》"床前明月光，疑是地上霜。举头望明月，低头思故乡。"\n杜甫《春望》"国破山河在，城春草木深。感时花溅泪，恨别鸟惊心。"\n王维《山居秋暝》"空山新雨后，天气晚来秋。明月松间照，清泉石上流。"\n白居易《琵琶行》"同是天涯沦落人，相逢何必曾相识。"',
      influence: '唐诗是中国古典诗歌的最高峰，对后世乃至整个东亚汉文化圈（日本、韩国、越南）产生了不可估量的影响。其格律形式、意象体系和抒情方式成为中国诗歌不可逾越的典范。',
      mapDynasty: 1
    },
    {
      era: '宋代', period: 'Song · 960–1279', color: '#2E8B57',
      works: '宋词三百首、江西诗派', poets: '苏轼、李清照、辛弃疾、陆游',
      desc: '词成为宋代文学的代表。苏轼以诗为词，开豪放一派；李清照以女性之笔写婉约之极致；辛弃疾横绝六合，扫空万古。',
      detail: '柳永大力发展慢词；苏轼"大江东去"开豪放词风；周邦彦格律精严；李清照"寻寻觅觅"写尽南渡之痛；辛弃疾以词为檄文；姜夔以清空骚雅自立。宋诗以苏轼、黄庭坚为宗，尚理趣，开江西诗派。',
      historicalBg: '宋代重文轻武，科举制度进一步完善，士大夫阶层空前壮大。城市经济繁荣，市民文化兴起，勾栏瓦舍中的歌妓演唱推动了词的普及。靖康之变（1127）后宋室南渡，词风从婉约转向悲壮。南宋偏安江南，辛弃疾、陆游等人的爱国词作慷慨悲凉。',
      literaryFeatures: '词为宋代文学代表，分婉约、豪放两派；慢词成熟，音律精严；以诗为词，以文为词的变革拓宽了词的表现力；宋诗尚理趣，以议论为诗，开江西诗派。',
      poetDetails: '苏轼（1037–1101）：字子瞻，号东坡。以诗为词，开豪放一派；诗文书画俱为一代宗师，其人生境界"一蓑烟雨任平生"成为中国文人的理想人格。李清照（1084–约1155）：号易安居士，婉约词宗，南渡后词风转为沉郁悲凉，以女性声音写下了中国词史上最深婉动人的篇章。辛弃疾（1140–1207）：字幼安，号稼轩。以词为檄文，横绝六合，扫空万古，将豪放词推向了前所未有的高度。陆游（1125–1210）：字务观，号放翁，一生作诗近万首，临终《示儿》诗"王师北定中原日，家祭无忘告乃翁"震撼千古。',
      notablePoems: '苏轼《水调歌头》"明月几时有？把酒问青天。不知天上宫阙，今夕是何年。"\n李清照《声声慢》"寻寻觅觅，冷冷清清，凄凄惨惨戚戚。"\n辛弃疾《破阵子》"醉里挑灯看剑，梦回吹角连营。八百里分麾下炙，五十弦翻塞外声。"\n陆游《示儿》"死去元知万事空，但悲不见九州同。王师北定中原日，家祭无忘告乃翁。"',
      influence: '宋词与唐诗并称中国文学双璧。苏轼的"以诗为词"解放了词体；辛弃疾的爱国词成为民族精神的重要载体；李清照的女性书写为后世女性文学树立了不可逾越的标杆。',
      mapDynasty: 2
    },
    {
      era: '元代', period: 'Yuan · 1271–1368', color: '#4682B4',
      works: '散曲、杂剧', poets: '关汉卿、马致远、张养浩',
      desc: '散曲在元代取代诗词成为主流。马致远《天净沙·秋思》被誉为"秋思之祖"，以极简笔墨写无尽苍凉。',
      detail: '散曲分小令和套数，语言通俗活泼，大量使用口语衬字。关汉卿、白朴、马致远、郑光祖并称"元曲四大家"。散曲的兴起反映市民文化的繁荣。',
      historicalBg: '元朝是蒙古族建立的统一王朝，科举制度曾长期中断，汉族文人的仕途受阻，转向民间文艺创作。城市商业繁荣，市民阶层壮大，为元曲的繁荣提供了社会基础。多民族文化的交融使元曲的语言更加鲜活生动。',
      literaryFeatures: '散曲分小令和套数，大量使用口语衬字，语言通俗活泼；不避俚俗，以"蒜酪味""蛤蜊味"为审美追求；题材广泛，从市井生活到历史兴亡，无所不包。',
      poetDetails: '关汉卿（约1220–约1300）：元曲四大家之首，《窦娥冤》是中国古典悲剧的典范。马致远（约1250–1321）：《天净沙·秋思》仅28字，"枯藤老树昏鸦，小桥流水人家，古道西风瘦马。夕阳西下，断肠人在天涯"，被誉为"秋思之祖"。张养浩（1270–1329）：《山坡羊·潼关怀古》"兴，百姓苦；亡，百姓苦"，以散曲写历史兴亡之叹，格局开阔。',
      notablePoems: '马致远《天净沙·秋思》"枯藤老树昏鸦，小桥流水人家，古道西风瘦马。夕阳西下，断肠人在天涯。"\n张养浩《山坡羊》"峰峦如聚，波涛如怒，山河表里潼关路。望西都，意踌躇。伤心秦汉经行处，宫阙万间都做了土。兴，百姓苦；亡，百姓苦。"',
      influence: '元曲以俗为美的审美取向打破了传统诗词的雅言垄断，为后世戏曲和民间文学的发展开辟了道路。其口语化的语言实验对现代白话诗也有启示意义。',
      mapDynasty: 3
    },
    {
      era: '明清', period: 'Ming-Qing · 1368–1912', color: '#708090',
      works: '诗词复兴、性灵派', poets: '高启、纳兰性德、龚自珍',
      desc: '明清诗词在复古与创新之间徘徊。纳兰性德以满族贵公子之身写尽人间深情，被誉为"北宋以来，一人而已"。',
      detail: '明代前后七子倡"文必秦汉，诗必盛唐"；杨慎、唐寅各有特色；清代纳兰性德以自然之眼观物，以自然之舌言情；袁枚倡"性灵说"；龚自珍"九州生气恃风雷"呼唤变革，开近代诗歌先声。',
      historicalBg: '明朝恢复汉族统治，文化上呈现复古倾向。清朝为满族统治，一方面大兴文字狱，另一方面又鼓励学术考据，对文人创作产生了复杂影响。城市商业经济的繁荣带来了市民文学的兴盛。晚清面对内忧外患，诗歌成为启蒙与变革的武器。',
      literaryFeatures: '明代前后七子倡复古，公安派、竟陵派主张性灵；清代诗词各派争鸣（神韵、格调、肌理、性灵）；纳兰词以"自然"为宗，被誉为"北宋以来，一人而已"；龚自珍开近代诗风。',
      poetDetails: '高启（1336–1374）：明初最杰出的诗人，其诗雄健清新。纳兰性德（1655–1685）：原名成德，字容若，满洲正黄旗人，大学士明珠之子。以自然之眼观物，以自然之舌言情，在其短暂的生命中写下了中国词史上最动人的爱情篇章之一。袁枚（1716–1797）：倡"性灵说"，主张诗歌要表达真情实感，反对模拟复古。龚自珍（1792–1841）："九州生气恃风雷，万马齐喑究可哀"，呼唤变革的呐喊开启了近代诗歌的新篇章。',
      notablePoems: '纳兰性德《木兰花令》"人生若只如初见，何事秋风悲画扇。"\n袁枚《苔》"白日不到处，青春恰自来。苔花如米小，也学牡丹开。"\n龚自珍《己亥杂诗》"九州生气恃风雷，万马齐喑究可哀。我劝天公重抖擞，不拘一格降人才。"',
      influence: '明清诗词在总结前人成就的基础上，形成了各具特色的诗歌理论和流派。纳兰词的影响经久不衰；龚自珍的变革精神直接影响了近代维新派和革命派诗人。',
      mapDynasty: 5
    },
    {
      era: '近现代', period: 'Modern · 1912–Present', color: '#CD853F',
      works: '新诗、旧体诗词', poets: '闻一多、徐志摩、余光中',
      desc: '五四新文化运动催生了白话新诗。同时旧体诗词继续传承，毛泽东、鲁迅等均有杰出旧体诗词创作。',
      detail: '胡适《尝试集》开新诗先河；郭沫若《女神》以狂飙突进的浪漫主义震撼文坛；徐志摩、闻一多新月派追求格律美；艾青、戴望舒各领风骚；余光中以现代诗笔写古典乡愁。古典诗词传统在现代语境中继续焕发新的生命力。',
      historicalBg: '五四新文化运动（1919年前后）以"提倡白话文、反对文言文"为旗帜，胡适的《尝试集》标志着白话新诗的诞生。抗日战争和解放战争时期，诗歌成为鼓舞民族精神的重要武器。1949年后，中国大陆、台湾、香港的诗歌发展走上了不同的道路，形成了多元并存的格局。',
      literaryFeatures: '白话入诗，打破古典格律束缚；新月派追求"三美"（音乐美、绘画美、建筑美）；现代派以象征和意象手法拓展诗歌的表现力；台湾现代诗以"横的移植"与"纵的继承"两条线索发展。',
      poetDetails: '徐志摩（1897–1931）：新月派代表诗人，《再别康桥》以轻盈的语言写无尽的离愁。闻一多（1899–1946）：倡"三美"理论，其《死水》以严整的格律包裹炽热的爱国情怀。余光中（1928–2017）：以现代诗笔写古典乡愁，《乡愁》一诗成为全球华人的共同记忆。毛泽东（1893–1976）：旧体诗词的现代大家，《沁园春·雪》以磅礴气势写历史沧桑。',
      notablePoems: '徐志摩《再别康桥》"轻轻的我走了，正如我轻轻的来；我轻轻的招手，作别西天的云彩。"\n余光中《乡愁》"小时候，乡愁是一枚小小的邮票，我在这头，母亲在那头。"\n毛泽东《沁园春·雪》"江山如此多娇，引无数英雄竞折腰。"',
      influence: '新诗打破了古典格律的束缚，为中国诗歌开辟了全新的表达空间。同时旧体诗词的传统并未断裂，在现代语境中持续焕发新的生命力。古典与现代的双重脉络共同构成了当代中国诗歌的丰富面貌。',
      mapDynasty: -1
    }
  ];

  // 空间线数据：诗词地理分布
  var SPATIAL_DATA = [
    { region: '长安/关中', regionEn: 'Chang\'an · Guanzhong', x: 0.35, y: 0.38, color: '#C4A35A',
      poets: '李白、杜甫、王维、杜牧', desc: '唐代的政治文化中心，长安是唐诗最集中的诞生地。曲江流饮，乐游原登高，无数诗人在此留下了不朽篇章。' },
    { region: '江南', regionEn: 'Jiangnan · South of Yangtze', x: 0.65, y: 0.52, color: '#2E8B57',
      poets: '白居易、苏轼、李清照、柳永', desc: '"上有天堂，下有苏杭"。江南的烟雨朦胧、小桥流水滋养了婉约词风，是中国文人最深的乡愁符号。' },
    { region: '巴蜀', regionEn: 'Bashu · Sichuan Basin', x: 0.3, y: 0.55, color: '#8B7355',
      poets: '李白、杜甫、苏轼、陈子昂', desc: '天府之国，险峻的蜀道与灵秀的峨眉孕育了浪漫奇绝的诗风。李白由此走出，杜甫在此筑草堂。' },
    { region: '荆楚', regionEn: 'Jingchu · Hubei-Hunan', x: 0.5, y: 0.55, color: '#4682B4',
      poets: '屈原、孟浩然、杜甫', desc: '云梦泽畔，洞庭湖滨。《楚辞》的浪漫主义传统在这片土地上延续千年。屈原行吟泽畔，开个人抒情先河。' },
    { region: '中原', regionEn: 'Central Plains · Henan', x: 0.48, y: 0.35, color: '#B8860B',
      poets: '杜甫、白居易、韩愈、李商隐', desc: '中华文明的摇篮，洛阳纸贵、邺下风流。无数文人在中原大地留下了深沉厚重的诗篇。' },
    { region: '齐鲁', regionEn: 'Qilu · Shandong', x: 0.6, y: 0.28, color: '#6B8E23',
      poets: '孔子编《诗》、李清照、辛弃疾', desc: '孔孟故里，《诗经》在此编订。李清照与辛弃疾两位词坛巨匠皆为济南人，人称"济南二安"。' },
    { region: '边塞', regionEn: 'Frontier · Northwest', x: 0.18, y: 0.2, color: '#CD853F',
      poets: '岑参、高适、王昌龄、王之涣', desc: '大漠孤烟、长河落日。边塞诗派以雄浑悲壮的笔触写尽戍边将士的豪情与乡愁，是盛唐气象的标志性表达。' },
    { region: '岭南', regionEn: 'Lingnan · South China', x: 0.45, y: 0.7, color: '#556B2F',
      poets: '韩愈、苏轼', desc: '古代贬谪之地，却也因此成为诗歌传播的重要节点。韩愈贬潮州、苏轼贬惠州与儋州，将中原文化播撒至南疆。' }
  ];

  // 疆域数据：各朝代在3D地形上的近似轮廓（terrain coords: x=-3.5~3.5, z=-3~3）
  var TERRITORY_DATA = [
    {
      dynasty: '汉', dynastyEn: 'Han · 206 BCE–220 CE', color: '#B8860B',
      capital: { name: '长安', x: 0.15, z: 0.1 },
      // 汉朝疆域：含西域都护府、南越、朝鲜四郡
      outline: [
        [-0.6,-2.0],[0.3,-2.2],[1.2,-1.8],[2.3,-0.8],[2.5,0.2],
        [1.8,1.2],[1.0,1.8],[0.0,1.8],[-1.0,1.6],[-1.8,1.0],
        [-2.5,0.0],[-2.2,-1.0],[-1.5,-1.8]
      ],
      poetryCenters: ['长安','洛阳','成都','长沙']
    },
    {
      dynasty: '唐', dynastyEn: 'Tang · 618–907', color: '#C4A35A',
      capital: { name: '长安', x: 0.15, z: 0.1 },
      // 唐朝疆域：西达中亚，北至贝加尔湖，东含朝鲜半岛
      outline: [
        [-1.5,-1.5],[-0.5,-2.5],[0.5,-2.5],[1.5,-2.0],[2.5,-1.2],
        [2.8,0.0],[2.2,1.2],[1.2,2.0],[0.0,2.0],[-1.0,1.8],
        [-2.2,1.0],[-2.8,0.0],[-2.5,-1.0]
      ],
      poetryCenters: ['长安','洛阳','成都','襄阳','扬州','凉州']
    },
    {
      dynasty: '宋', dynastyEn: 'Song · 960–1279', color: '#2E8B57',
      capital: { name: '汴京→临安', x: 1.0, z: 0.6 },
      // 宋朝疆域：失燕云十六州及西域，偏安南方
      outline: [
        [0.0,-1.5],[1.0,-1.2],[2.0,-0.8],[2.5,0.0],
        [2.2,1.2],[1.2,2.0],[0.0,2.0],[-1.0,1.5],[-1.8,0.5],
        [-2.0,-0.5],[-1.2,-1.2]
      ],
      poetryCenters: ['汴京','临安','成都','苏州','扬州']
    },
    {
      dynasty: '元', dynastyEn: 'Yuan · 1271–1368', color: '#4682B4',
      capital: { name: '大都', x: 0.4, z: -0.3 },
      // 元朝疆域：空前辽阔，含蒙古高原、西藏、云南
      outline: [
        [-1.0,-2.5],[0.5,-2.8],[2.0,-2.5],[3.0,-1.5],
        [3.0,0.0],[2.5,1.2],[1.5,2.2],[0.0,2.5],[-1.5,2.2],
        [-2.5,1.5],[-3.0,0.0],[-2.8,-1.0],[-2.0,-2.0]
      ],
      poetryCenters: ['大都','杭州','济南','成都']
    },
    {
      dynasty: '明', dynastyEn: 'Ming · 1368–1644', color: '#CD853F',
      capital: { name: '南京→北京', x: 0.5, z: -0.2 },
      // 明朝疆域：较元收缩，稳定控制汉地十八省
      outline: [
        [-0.5,-2.0],[0.5,-2.0],[1.5,-1.8],[2.5,-1.0],
        [2.5,0.2],[2.0,1.2],[1.0,1.8],[0.0,1.8],[-1.0,1.5],
        [-2.0,0.8],[-2.5,-0.2],[-2.0,-1.2],[-1.2,-1.8]
      ],
      poetryCenters: ['北京','南京','苏州','杭州','成都']
    },
    {
      dynasty: '清', dynastyEn: 'Qing · 1644–1912', color: '#708090',
      capital: { name: '北京', x: 0.4, z: -0.3 },
      // 清朝疆域：含蒙古、新疆、西藏、台湾
      outline: [
        [-1.5,-2.2],[-0.5,-2.8],[1.0,-2.8],[2.5,-2.2],
        [3.0,-1.0],[3.0,0.5],[2.5,1.5],[1.5,2.2],[0.0,2.5],
        [-1.5,2.2],[-2.8,1.2],[-3.0,0.0],[-2.8,-1.2],[-2.2,-2.0]
      ],
      poetryCenters: ['北京','苏州','杭州','广州','成都']
    }
  ];

  // 各朝代诗词中心卡片数据（每个朝代4-6张卡片）
  var DYNASTY_SPATIAL_CARDS = {
    0: [ // 汉
      { region: '长安', regionEn: 'Chang\'an', color: '#B8860B', poets: '司马相如、司马迁、班固',
        desc: '西汉都城，丝绸之路的起点。汉赋在此繁荣，乐府诗在此采编。司马迁在此著《史记》，被鲁迅誉为"史家之绝唱，无韵之《离骚》"。长乐未央，大汉气象，尽在此城。',
        detail: '长安作为汉代政治文化中心，乐府机构设于宫廷，广泛采集民间歌谣。《汉书·艺文志》记载乐府采诗"感于哀乐，缘事而发"。汉武帝在柏梁台与群臣联句赋诗，开创了君臣唱和的传统。' },
      { region: '洛阳', regionEn: 'Luoyang', color: '#D4A030', poets: '张衡、蔡邕、曹植',
        desc: '东汉都城，全国文化学术中心。太学鼎盛，文人荟萃。张衡在此创作《二京赋》，蔡邕以飞白书与诗歌名世。"洛阳纸贵"的典故即源于此城的文化繁荣。',
        detail: '东汉洛阳太学生多达三万余人，经学与文学在此交汇。张衡不仅以天文学闻名，其《归田赋》更开东汉抒情小赋之先声，为魏晋文学的先驱。' },
      { region: '蜀中', regionEn: 'Shu · Sichuan', color: '#CD853F', poets: '司马相如、扬雄、王褒',
        desc: '古蜀文化独具特色。司马相如以琴挑文君的故事成为千古佳话；扬雄以《方言》《法言》名世，其赋作与司马相如并称"扬马"。蜀中才子辈出，成为汉赋重镇。',
        detail: '司马相如以《子虚赋》《上林赋》创造了汉赋"铺张扬厉"的宏大气象。扬雄晚年悔其少作，称赋为"雕虫小技"，但其赋学理论对后世影响深远。' },
      { region: '荆楚', regionEn: 'Jingchu', color: '#8F6B3A', poets: '屈原（追慕）、刘向',
        desc: '楚文化的余韵在汉代延续。刘向整理《楚辞》，使屈原的作品得以完整保存流传。楚地民间歌谣与巫风传统持续滋养着南方文学。',
        detail: '汉代楚地文学继承屈原传统，《楚辞》的编纂使这一宝贵遗产得以传世。楚歌楚舞在汉宫中盛行，汉高祖刘邦的《大风歌》即用楚歌体。' }
    ],
    1: [ // 唐
      { region: '长安', regionEn: 'Chang\'an', color: '#C4A35A', poets: '李白、杜甫、王维、白居易',
        desc: '大唐帝都，世界性大都市，唐诗最集中的诞生地。曲江流饮，乐游原登高，大雁塔题名——无数诗人在这里留下了光照千古的诗篇。长安三万里，是唐诗最辉煌的地理坐标。',
        detail: '唐代长安人口超过百万，是当时世界上最大的城市。曲江池是诗人们春秋佳日聚会酬唱的胜地，雁塔题名是进士及第后的荣耀仪式。李白在此供奉翰林，杜甫在此献三大礼赋，王维在此经营辋川别业——长安的每一个角落都有诗的故事。',
        notablePoems: '王维《渭城曲》"渭城朝雨浥轻尘，客舍青青柳色新。劝君更尽一杯酒，西出阳关无故人。"\n李白《子夜吴歌》"长安一片月，万户捣衣声。"' },
      { region: '洛阳', regionEn: 'Luoyang', color: '#D4A860', poets: '杜甫、白居易、刘禹锡、李贺',
        desc: '东都洛阳，与长安并称"两京"。杜甫在此度过少年时代，白居易晚年定居香山，刘禹锡在此赏牡丹。"唯有牡丹真国色，花开时节动京城"——洛阳牡丹与诗歌互相成就。',
        detail: '洛阳在唐代为东都，地位仅次于长安。白居易晚年隐居洛阳香山寺，号"香山居士"，在此创作了大量闲适诗。刘禹锡的《赏牡丹》一诗使洛阳牡丹名扬天下。杜甫少年时曾在洛阳受到李邕的赏识。' },
      { region: '成都', regionEn: 'Chengdu', color: '#8B7355', poets: '杜甫、李白、薛涛、陈子昂',
        desc: '"花重锦官城"——杜甫在此筑草堂，写下了他一生中最宁静的诗篇。李白少年时在此生活读书，陈子昂为蜀中才子北上长安。天府之国的安逸与灵秀，为唐诗注入了独特的蜀地气质。',
        detail: '杜甫在安史之乱后流寓成都，在浣花溪畔建草堂，四年间创作了240余首诗，包括《春夜喜雨》《茅屋为秋风所破歌》等名篇。薛涛是唐代最著名的女诗人之一，其"薛涛笺"以精美的诗笺传世。' },
      { region: '襄阳', regionEn: 'Xiangyang', color: '#6B8E6B', poets: '孟浩然、杜甫（祖籍）、皮日休',
        desc: '山水田园诗派的发源地。孟浩然隐居鹿门山，"春眠不觉晓，处处闻啼鸟"写尽襄阳的安逸闲适。王维、李白先后前来拜访，使之成为盛唐山水诗的地理象征。',
        detail: '襄阳地处汉水中游，山水秀美。孟浩然终身不仕，在此过着"绿树村边合，青山郭外斜"的田园生活。李白慕名来访，作《赠孟浩然》"吾爱孟夫子，风流天下闻"。' },
      { region: '凉州/西域', regionEn: 'Liangzhou · Western Regions', color: '#CD853F', poets: '岑参、高适、王昌龄、王之涣',
        desc: '丝绸之路上的诗歌走廊。边塞诗派在此诞生，大漠孤烟、长河落日的雄浑景象震撼了盛唐诗坛。"羌笛何须怨杨柳，春风不度玉门关"——边塞诗是盛唐气象最苍凉壮阔的表达。',
        detail: '凉州（今甘肃武威）是唐代丝绸之路的重要枢纽。岑参两度出塞，以"忽如一夜春风来，千树万树梨花开"写边塞雪景，将苦寒之地化为诗意奇观。王昌龄以"秦时明月汉时关"写尽了千年征戍的悲壮。' }
    ],
    2: [ // 宋
      { region: '汴京', regionEn: 'Bianjing · Kaifeng', color: '#2E8B57', poets: '柳永、周邦彦、李清照（早年）',
        desc: '北宋都城，当时世界最繁华的都市。《清明上河图》描绘了汴河两岸的盛况，勾栏瓦舍中的歌妓演唱推动了宋词的广泛传播。柳永"凡有井水处，即能歌柳词"——汴京是宋词商业化的摇篮。',
        detail: '汴京在北宋时期是全世界最大的城市，人口超过百万。城市中遍布勾栏瓦舍，歌妓以演唱新词招揽顾客，词人的作品因此得以迅速传播。柳永长期流连于汴京的歌楼酒肆，"忍把浮名，换了浅斟低唱"正是因为这种商业化机制。' },
      { region: '临安', regionEn: 'Lin\'an · Hangzhou', color: '#3A9E6A', poets: '陆游、辛弃疾、姜夔、吴文英',
        desc: '南宋都城，"山外青山楼外楼，西湖歌舞几时休"。南渡后大批词人汇聚于此，将国破之痛与江南风光交织，创造出深婉沉郁的南宋词风。西湖的烟雨成为了中国文学最深的愁绪符号。',
        detail: '临安在南宋时期是全世界最富庶的城市。西湖的湖光山色为词人提供了无尽的灵感，但"直把杭州作汴州"的偏安心态也引发了爱国词人的深切忧虑。姜夔以清空骚雅的词风将西湖之美写到了极致。' },
      { region: '苏州', regionEn: 'Suzhou', color: '#4AA07A', poets: '范成大、贺铸、吴文英',
        desc: '"上有天堂，下有苏杭"。苏州园林与运河文化滋养了宋词的精致美学。范成大退居石湖，以田园诗记录江南农家生活，与陆游、杨万里、尤袤并称"南宋四大家"。',
        detail: '苏州在宋代是江南的经济文化重镇。范成大晚年退居石湖，创作了《四时田园杂兴》六十首，以细腻的笔触描绘了江南农家的四季生活，被誉为"中国古代田园诗的集大成者"。' },
      { region: '济南', regionEn: 'Jinan', color: '#3A8A6A', poets: '李清照、辛弃疾',
        desc: '"济南二安"——李清照（号易安）与辛弃疾（字幼安）的故乡。两位词坛巨匠皆出于此，婉约与豪放并立，李清照以女性之笔写词国最深沉之悲，辛弃疾以武将之笔写家国最激越之愤。',
        detail: '济南趵突泉畔，李清照在此度过了幸福的少女时代。南渡后，她以"寻寻觅觅，冷冷清清"写尽国破家亡之痛。辛弃疾生于金人占领的济南，少年起义南归，一生以恢复中原为志，其词"横绝六合，扫空万古"。' }
    ],
    3: [ // 元
      { region: '大都', regionEn: 'Dadu · Beijing', color: '#4682B4', poets: '关汉卿、马致远、王实甫',
        desc: '元朝都城，多元文化交融的国际大都市。关汉卿在此创作《窦娥冤》；马致远的散曲在此唱响。蒙古、色目、汉人文化在大都碰撞融合，催生了元曲这一全新的文学形式。',
        detail: '大都（今北京）在元代是全世界最大的城市之一。元曲的繁荣与大都的商业文化密切相关。关汉卿"我是个蒸不烂、煮不熟、捶不扁、炒不爆、响当当一粒铜豌豆"的自我宣言，代表了元代文人独立不羁的精神。' },
      { region: '杭州', regionEn: 'Hangzhou', color: '#5A98C8', poets: '张养浩、白朴、乔吉',
        desc: '南宋旧都，江南文化的最后堡垒。马可·波罗笔下的"天城"。元杂剧在杭州形成了与大都分庭抗礼的南方戏剧中心，南北曲风在此交汇融合。',
        detail: '杭州在元代虽不再是都城，但仍是江南的经济文化中心。白朴以《梧桐雨》写唐明皇与杨贵妃的爱情悲剧，开元代历史剧之先河。南北曲风的融合使杭州成为元曲的双子星之一。' },
      { region: '平阳', regionEn: 'Pingyang · Shanxi', color: '#6088B0', poets: '郑光祖、石君宝、李潜夫',
        desc: '山西平阳是元杂剧的重要发源地之一。大量优秀杂剧作家出自平阳，与大都、杭州鼎足而三。平阳的民间戏曲传统为元杂剧提供了深厚的群众基础。',
        detail: '平阳（今山西临汾）地区在元代是戏曲重镇。郑光祖以《倩女离魂》将爱情剧推向了新的艺术高度，与关汉卿、白朴、马致远并称"元曲四大家"。平阳保存了大量金元时期的戏曲文物。' },
      { region: '济南', regionEn: 'Jinan', color: '#5080B8', poets: '张养浩、杜仁杰、刘敏中',
        desc: '元代济南文风鼎盛。张养浩辞官归隐济南，以散曲写历史兴亡与民生疾苦。"兴，百姓苦；亡，百姓苦"成为元曲中最深沉的人道主义呐喊。',
        detail: '张养浩是元代散曲大家，他的《山坡羊·潼关怀古》以简练的语言揭示了历代王朝兴亡背后百姓的永恒苦难。晚年归隐济南云庄，以散曲写田园生活与历史反思。' }
    ],
    4: [ // 明
      { region: '南京', regionEn: 'Nanjing', color: '#CD853F', poets: '高启、刘基、宋濂',
        desc: '明朝开国都城，"江南佳丽地，金陵帝王州"。台城烟柳，秦淮灯影，无数文人墨客在此唱和流连。明初文坛领袖高启以"吴中四杰"之首名动天下，为明代诗歌开篇。',
        detail: '南京在明初作为都城，汇聚了全国最优秀的文人。高启的诗雄健清新，但因卷入政治风波被处死，成为明代文字狱的第一位大诗人牺牲者。秦淮河畔的繁华与文人气韵成为南京永恒的文化符号。' },
      { region: '苏州', regionEn: 'Suzhou', color: '#D49850', poets: '唐寅、文徵明、祝允明、徐祯卿',
        desc: '"吴中四才子"的故乡。唐寅（唐伯虎）以"别人笑我太疯癫，我笑他人看不穿"的不羁精神成为明代文人的文化偶像。苏州园林与诗画结合，创造了独特的江南文人审美。',
        detail: '苏州在明代是江南文化的核心。唐寅科举案后被贬，从此放浪形骸，以诗画自娱，其人生经历已成为中国文化中的传奇。文徵明以诗书画三绝名世，代表了明代文人艺术的最高成就。' },
      { region: '北京', regionEn: 'Beijing', color: '#C08030', poets: '李东阳、何景明、李梦阳',
        desc: '永乐迁都后北京成为全国文化中心。前七子以李梦阳、何景明为首，倡"文必秦汉，诗必盛唐"的复古运动，在京城掀起了一场声势浩大的文学革新。',
        detail: '明代北京作为都城，文人学士汇聚。前七子的复古运动虽然最终走向模拟僵化，但其对诗歌格调的重视推动了明代诗学理论的发展。李东阳以茶陵派领袖身份在京城诗坛举足轻重。' },
      { region: '云南', regionEn: 'Yunnan', color: '#B87840', poets: '杨慎、李元阳',
        desc: '杨慎因"大礼议"事件被贬云南三十余年，在此创作了大量诗词。"滚滚长江东逝水，浪花淘尽英雄"即写于贬所。他以一人之力将中原文化播撒至西南边疆。',
        detail: '杨慎是明代最有才学的文人之一，被贬云南后在逆境中著述丰富，其《临江仙》"滚滚长江东逝水"被罗贯中引为《三国演义》开篇词，千古传诵。他在云南培养了大批本地文人，推动了西南地区的文化发展。' }
    ],
    5: [ // 清
      { region: '北京', regionEn: 'Beijing', color: '#708090', poets: '纳兰性德、曹雪芹、纪晓岚',
        desc: '清代全国文化中心。纳兰性德以满族贵公子之身，以自然之眼观物，以自然之舌言情，写下了中国词史上最动人的爱情篇章。"人生若只如初见"成为中国文化中对爱情最经典的诠释。',
        detail: '纳兰性德（1655–1685），满洲正黄旗人，大学士明珠之子。他以其短暂的一生创作了300余首词，"北宋以来，一人而已"的美誉流传至今。其词以"真"为最突出的特色——真挚、真纯、真切。' },
      { region: '苏州', regionEn: 'Suzhou', color: '#8090A0', poets: '袁枚、沈德潜、赵翼',
        desc: '袁枚辞官后隐居南京随园，倡"性灵说"，主张诗歌要表达真情实感。"白日不到处，青春恰自来。苔花如米小，也学牡丹开"正是性灵诗学的最佳体现。苏州的文人雅集延续了明清江南的文化繁荣。',
        detail: '袁枚是清代性灵派的领袖，其《随园诗话》系统阐述了"诗写性情"的理论。沈德潜倡"格调说"，强调诗歌的教化功能。赵翼"李杜诗篇万口传，至今已觉不新鲜。江山代有才人出，各领风骚数百年"以通达的历史眼光看文学演变。' },
      { region: '杭州', regionEn: 'Hangzhou', color: '#788898', poets: '厉鹗、龚自珍、黄景仁',
        desc: '龚自珍生于杭州书香世家，以"九州生气恃风雷，万马齐喑究可哀"呼唤时代变革，被柳亚子誉为"三百年来第一流"。其诗开近代诗歌之先声，启蒙了后来的维新诗人和革命诗人。',
        detail: '龚自珍（1792–1841）是中国古代最后一位大诗人，也是近代第一位大诗人。他的《己亥杂诗》315首，以组诗形式记录了一个时代的衰败与个人的忧愤，"落红不是无情物，化作春泥更护花"代表了他的精神境界。' },
      { region: '广州', regionEn: 'Guangzhou', color: '#687880', poets: '屈大均、陈恭尹、梁佩兰',
        desc: '"岭南三大家"的故乡。广州在清代成为中西文化交汇的前沿，诗歌也呈现出独特的岭南特色——清新刚健，不事雕琢。鸦片战争后，广州诗人最早感受到了时代的巨变。',
        detail: '屈大均是明末清初的遗民诗人，"岭南三大家"之首。梁佩兰晚年入仕清朝，代表了明清易代之际文人的复杂心态。广州作为通商口岸，较早接触到西方文化，为近代诗歌变革埋下了伏笔。' }
    ]
  };

  // 当前空间线显示的朝代索引
  var currentSpatialDynasty = 2; // 默认唐

  function renderSpatialCards(dynastyIdx) {
    var container = document.getElementById('history-spatial-cards');
    if (!container) return;
    var cards = DYNASTY_SPATIAL_CARDS[dynastyIdx] || DYNASTY_SPATIAL_CARDS[2];
    var territory = TERRITORY_DATA[dynastyIdx];

    container.innerHTML = ''
      + '<h2 class="history-section-title">🗺️ ' + territory.dynasty + '代诗词版图 · ' + territory.dynastyEn + '</h2>'
      + '<p style="text-align:center;color:var(--text-light);font-size:.85rem;margin-bottom:24px;font-family:\'Noto Sans SC\',sans-serif">点击卡片查看详情</p>'
      + '<div class="hs-cards-grid">'
      + cards.map(function(d, i) {
          return ''
            + '<div class="hs-card hs-card-clickable" data-dynasty="' + dynastyIdx + '" data-card="' + i + '">'
            + '  <div class="hs-card-marker" style="background:' + d.color + '"></div>'
            + '  <div class="hs-card-content">'
            + '    <div class="hs-card-region">' + d.region + '<span class="hs-card-region-en">' + d.regionEn + '</span></div>'
            + '    <div class="hs-card-poets">✒ ' + d.poets + '</div>'
            + '    <p class="hs-card-desc">' + d.desc + '</p>'
            + '    <span class="ht-card-expand">点击查看详情 →</span>'
            + '  </div>'
            + '</div>';
        }).join('')
      + '</div>';

    // 绑定卡片点击
    container.querySelectorAll('.hs-card-clickable').forEach(function(card) {
      card.addEventListener('click', function() {
        var dIdx = parseInt(this.getAttribute('data-dynasty'));
        var cIdx = parseInt(this.getAttribute('data-card'));
        openSpatialDetailModal(dIdx, cIdx);
      });
      card.style.cursor = 'pointer';
    });
  }

  // 空间卡片详情弹窗
  function openSpatialDetailModal(dynastyIdx, cardIdx) {
    var cards = DYNASTY_SPATIAL_CARDS[dynastyIdx];
    if (!cards) return;
    var d = cards[cardIdx];
    if (!d) return;
    var territory = TERRITORY_DATA[dynastyIdx];

    var oldOverlay = document.querySelector('.ht-detail-overlay');
    if (oldOverlay) oldOverlay.remove();

    var overlay = document.createElement('div');
    overlay.className = 'ht-detail-overlay';

    overlay.innerHTML = ''
      + '<div class="ht-detail-modal">'
      + '  <button class="ht-detail-close">×</button>'
      + '  <div class="ht-detail-hero" style="background:linear-gradient(135deg,' + d.color + '22 0%,' + d.color + '08 100%);border-left:5px solid ' + d.color + '">'
      + '    <div class="ht-detail-era">' + d.region + '</div>'
      + '    <div class="ht-detail-period">' + d.regionEn + ' · ' + territory.dynasty + '代</div>'
      + '    <div class="ht-detail-tags"><span class="ht-detail-tag">✒ ' + d.poets + '</span></div>'
      + '  </div>'
      + '  <div class="ht-detail-body">'
      + '    <div class="ht-detail-section"><h3 class="ht-detail-section-title">📖 地域概述</h3><p class="ht-detail-p">' + d.desc + '</p></div>'
      + '    <div class="ht-detail-section"><h3 class="ht-detail-section-title">🏛 历史背景</h3><p class="ht-detail-p">' + d.detail + '</p></div>'
      + (d.notablePoems ? '<div class="ht-detail-section"><h3 class="ht-detail-section-title">📝 代表诗作</h3><div class="ht-detail-poems">' + d.notablePoems.replace(/\n/g, '<br>') + '</div></div>' : '')
      + '  </div>'
      + '</div>';

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    var closeBtn = overlay.querySelector('.ht-detail-close');
    closeBtn.onclick = closeDetailModal;
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) closeDetailModal();
    });
    document.addEventListener('keydown', function escHandler(e) {
      if (e.key === 'Escape') { closeDetailModal(); document.removeEventListener('keydown', escHandler); }
    });
  }

  /* ==================================================================
     页面渲染
     ================================================================== */
  window.renderPoetryHistory = function() {
    var app = document.getElementById('app');
    app.innerHTML = '';
    app.appendChild(window.Gulun.Nav('poetry-history'));
    app.appendChild(createHistoryPage());
    app.appendChild(window.Gulun.Footer());

    // 默认渲染时间线
    initTimeline3D();
    bindHistoryEvents();
  };

  function createHistoryNav() {
    var nav = document.createElement('nav');
    nav.className = 'nav';
    nav.innerHTML = ''
      + '<div class="nav-inner">'
      + '  <a href="#home" class="nav-brand">诂论<sup>Gulun</sup></a>'
      + '  <ul class="nav-links">'
      + '    <li><a href="#home">诗海寻珍</a></li>'
      + '    <li><a href="#ai-generator">AI赋诗</a></li>'
      + '    <li><a href="#couplet">楹联</a></li>'
      + '    <li><a href="#poet-map">诗人行迹</a></li>'
      + '    <li><a href="#poet-network">诗云星图</a></li>'
      + '    <li><a href="#poetry-history" class="active">诗词源流</a></li>'
      + '    <li><a href="#community">诗词社区</a></li>'
      + '    <li><a href="#about">关于诂论</a></li>'
      + '  </ul>'
      + '</div>';
    return nav;
  }

  function createHistoryFooter() {
    var f = document.createElement('footer');
    f.className = 'footer';
    f.innerHTML = ''
      + '<div class="footer-brand">诂论 Gulun</div>'
      + '<ul class="footer-links">'
      + '  <li><a href="#home">诗海寻珍</a></li>'
      + '  <li><a href="#ai-generator">AI赋诗</a></li>'
      + '  <li><a href="#couplet">楹联</a></li>'
      + '  <li><a href="#poet-map">诗人行迹</a></li>'
      + '  <li><a href="#poet-network">诗云星图</a></li>'
      + '  <li><a href="#poetry-history">诗词源流</a></li>'
      + '  <li><a href="#community">诗词社区</a></li>'
      + '  <li><a href="#about">关于诂论</a></li>'
      + '</ul>'
      + '<p class="footer-copy">© 2026 诂论 Gulun · 千年诗脉，源远流长</p>';
    return f;
  }

  function createHistoryPage() {
    var section = document.createElement('section');
    section.className = 'history-section';

    // 时间线节点简介 HTML
    var timelineCardsHtml = TIMELINE_DATA.map(function(d, i) {
      return ''
        + '<div class="ht-card" data-era="' + d.era + '" data-index="' + i + '">'
        + '  <div class="ht-card-dot" style="background:' + d.color + '"></div>'
        + '  <div class="ht-card-content">'
        + '    <div class="ht-card-era">' + d.era + '<span class="ht-card-period">' + d.period + '</span></div>'
        + '    <div class="ht-card-works">📜 ' + d.works + '</div>'
        + '    <div class="ht-card-poets">✒ ' + d.poets + '</div>'
        + '    <p class="ht-card-desc">' + d.desc + '</p>'
        + '    <div class="ht-card-features">' + (d.literaryFeatures ? d.literaryFeatures.slice(0, 60) + '…' : d.detail.slice(0, 60) + '…') + '</div>'
        + '    <span class="ht-card-expand">点击查看详情 →</span>'
        + '  </div>'
        + '</div>';
    }).join('');

    section.innerHTML = ''
      + '<div class="history-container">'
      // Header
      + '  <div class="history-header">'
      + '    <h1 class="history-title">中国诗词发展源流</h1>'
      + '    <p class="history-subtitle">History of Chinese Poetry · 纵贯三千年 · 横跨九万里</p>'
      + '  </div>'

      // Tab 切换
      + '  <div class="history-tabs">'
      + '    <button class="history-tab active" data-view="timeline">⏳ 时间线 <span class="history-tab-en">Timeline</span></button>'
      + '    <button class="history-tab" data-view="spatial">🗺️ 空间线 <span class="history-tab-en">Spatial Map</span></button>'
      + '  </div>'

      // 3D 画布区
      + '  <div class="history-3d-wrap" id="history-3d-wrap">'
      + '    <div class="history-3d-hint">🖱 拖拽旋转 · 滚轮缩放</div>'
      + '  </div>'

      // 时间线详情
      + '  <div class="history-cards-section" id="history-timeline-cards">'
      + '    <h2 class="history-section-title">⏳ 时间线索 · 历代诗脉</h2>'
      + '    <div class="ht-cards-grid">' + timelineCardsHtml + '</div>'
      + '  </div>'

      // 朝代疆域选择器（空间线）
      + '  <div id="history-dynasty-selector" style="display:none;text-align:center;margin-bottom:20px">'
      + '    <span style="font-size:.85rem;color:var(--text-light);margin-right:8px;font-family:\'Noto Sans SC\',sans-serif">选择朝代：</span>'
      + TERRITORY_DATA.map(function(d, i) {
          return '<button class="ht-dynasty-btn' + (i === 2 ? ' active' : '') + '" data-dynasty="' + i + '" style="background:' + d.color + ';color:#fff;border:none;padding:8px 18px;margin:4px;border-radius:100px;cursor:pointer;font-size:.82rem;font-family:\'Noto Sans SC\',sans-serif;transition:all .2s">' + d.dynasty + '</button>';
        }).join('')
      + '  </div>'

      // 空间线详情（由 renderSpatialCards 动态填充）
      + '  <div class="history-cards-section" id="history-spatial-cards" style="display:none"></div>'

      + '</div>';

    return section;
  }

  /* ==================================================================
     事件绑定
     ================================================================== */
  function bindHistoryEvents() {
    var currentDynastyIdx = 2; // 默认唐朝

    // Tab 切换
    document.querySelectorAll('.history-tab').forEach(function(tab) {
      tab.addEventListener('click', function() {
        document.querySelectorAll('.history-tab').forEach(function(t) { t.classList.remove('active'); });
        this.classList.add('active');

        var view = this.getAttribute('data-view');
        var timelineCards = document.getElementById('history-timeline-cards');
        var spatialCards = document.getElementById('history-spatial-cards');
        var dynastySelector = document.getElementById('history-dynasty-selector');

        if (view === 'timeline') {
          if (timelineCards) timelineCards.style.display = '';
          if (spatialCards) spatialCards.style.display = 'none';
          if (dynastySelector) dynastySelector.style.display = 'none';
          initTimeline3D();
        } else {
          if (timelineCards) timelineCards.style.display = 'none';
          if (spatialCards) spatialCards.style.display = '';
          if (dynastySelector) dynastySelector.style.display = '';
          initSpatial3D(currentDynastyIdx);
          renderSpatialCards(currentDynastyIdx);
        }
      });
    });

    // 朝代选择按钮
    document.querySelectorAll('.ht-dynasty-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        document.querySelectorAll('.ht-dynasty-btn').forEach(function(b) { b.classList.remove('active'); });
        this.classList.add('active');
        currentDynastyIdx = parseInt(this.getAttribute('data-dynasty'));
        currentSpatialDynasty = currentDynastyIdx;
        initSpatial3D(currentDynastyIdx);
        renderSpatialCards(currentDynastyIdx);
      });
    });

    // 时间线卡片点击 → 打开详情弹窗
    document.querySelectorAll('.ht-card').forEach(function(card) {
      card.addEventListener('click', function() {
        var idx = parseInt(this.getAttribute('data-index'));
        if (!isNaN(idx) && TIMELINE_DATA[idx]) {
          openDetailModal(idx);
        }
      });
      card.style.cursor = 'pointer';
    });
  }

  /* ==================================================================
     详情弹窗
     ================================================================== */
  function openDetailModal(idx) {
    var d = TIMELINE_DATA[idx];
    if (!d) return;

    // 移除旧弹窗
    var oldOverlay = document.querySelector('.ht-detail-overlay');
    if (oldOverlay) oldOverlay.remove();

    var overlay = document.createElement('div');
    overlay.className = 'ht-detail-overlay';

    // 地图按钮
    var mapBtnHtml = d.mapDynasty >= 0
      ? '<button class="ht-detail-map-btn" id="ht-detail-map-btn" data-dynasty="' + d.mapDynasty + '">🗺️ 查看此朝代疆域</button>'
      : '';

    overlay.innerHTML = ''
      + '<div class="ht-detail-modal">'
      + '  <button class="ht-detail-close">×</button>'

      // Hero header
      + '  <div class="ht-detail-hero" style="background:linear-gradient(135deg,' + d.color + '22 0%,' + d.color + '08 100%);border-left:5px solid ' + d.color + '">'
      + '    <div class="ht-detail-era">' + d.era + '</div>'
      + '    <div class="ht-detail-period">' + d.period + '</div>'
      + '    <div class="ht-detail-tags">'
      + '      <span class="ht-detail-tag">📜 ' + d.works + '</span>'
      + '      <span class="ht-detail-tag">✒ ' + d.poets + '</span>'
      + '    </div>'
      + '  </div>'

      // Body
      + '  <div class="ht-detail-body">'

      // 概述
      + '    <div class="ht-detail-section">'
      + '      <h3 class="ht-detail-section-title">📖 时代概述</h3>'
      + '      <p class="ht-detail-p">' + d.desc + '</p>'
      + '    </div>'

      // 历史背景
      + '    <div class="ht-detail-section">'
      + '      <h3 class="ht-detail-section-title">🏛 历史背景</h3>'
      + '      <p class="ht-detail-p">' + d.historicalBg + '</p>'
      + '    </div>'

      // 文学特征
      + '    <div class="ht-detail-section">'
      + '      <h3 class="ht-detail-section-title">🎨 文学特征</h3>'
      + '      <p class="ht-detail-p">' + d.literaryFeatures + '</p>'
      + '    </div>'

      // 代表诗人
      + '    <div class="ht-detail-section">'
      + '      <h3 class="ht-detail-section-title">👤 代表诗人</h3>'
      + '      <p class="ht-detail-p" style="white-space:pre-line">' + d.poetDetails + '</p>'
      + '    </div>'

      // 代表诗作
      + '    <div class="ht-detail-section">'
      + '      <h3 class="ht-detail-section-title">📝 代表诗作</h3>'
      + '      <div class="ht-detail-poems">' + d.notablePoems.replace(/\n/g, '<br>') + '</div>'
      + '    </div>'

      // 影响
      + '    <div class="ht-detail-section">'
      + '      <h3 class="ht-detail-section-title">💫 历史影响</h3>'
      + '      <p class="ht-detail-p">' + d.influence + '</p>'
      + '    </div>'

      + mapBtnHtml

      + '  </div>'
      + '</div>';

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    // 关闭事件
    var closeBtn = overlay.querySelector('.ht-detail-close');
    closeBtn.onclick = closeDetailModal;
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) closeDetailModal();
    });
    document.addEventListener('keydown', function escHandler(e) {
      if (e.key === 'Escape') { closeDetailModal(); document.removeEventListener('keydown', escHandler); }
    });

    // 地图按钮
    var mapBtn = overlay.querySelector('#ht-detail-map-btn');
    if (mapBtn) {
      mapBtn.addEventListener('click', function() {
        var dynastyIdx = parseInt(this.getAttribute('data-dynasty'));
        closeDetailModal();

        // 切换到空间线标签
        setTimeout(function() {
          document.querySelectorAll('.history-tab').forEach(function(t) { t.classList.remove('active'); });
          var spatialTab = document.querySelector('.history-tab[data-view="spatial"]');
          if (spatialTab) spatialTab.click();

          // 选中对应朝代按钮
          document.querySelectorAll('.ht-dynasty-btn').forEach(function(b) {
            b.classList.remove('active');
            if (parseInt(b.getAttribute('data-dynasty')) === dynastyIdx) {
              b.classList.add('active');
              b.click();
            }
          });
        }, 300);
      });
    }
  }

  function closeDetailModal() {
    var overlay = document.querySelector('.ht-detail-overlay');
    if (overlay) overlay.remove();
    document.body.style.overflow = '';
  }

  /* ==================================================================
     3D 时间线：螺旋纪元
     ================================================================== */
  var timelineRenderer = null;
  var timelineScene = null;
  var timelineCamera = null;
  var timelineControls = null;
  var timelineAnimId = null;

  function initTimeline3D() {
    cleanupTimeline3D();

    var wrap = document.getElementById('history-3d-wrap');
    if (!wrap) return;

    // Three.js 按需加载（使用全局共享加载器）
    if (typeof THREE === 'undefined') {
      wrap.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-light);font-family:var(--font-ui)"><div style="text-align:center"><div class="app-loader-spinner" style="margin:0 auto 16px"></div><p>加载诗词源流...</p></div></div>';
      if (window.Gulun && window.Gulun.loadThreeJS) {
        window.Gulun.loadThreeJS(function() { initTimeline3D(); });
      }
      return;
    }
    var w = wrap.clientWidth;
    var h = wrap.clientHeight || 420;

    // Scene
    timelineScene = new THREE.Scene();
    timelineScene.fog = new THREE.FogExp2('#f5f0e8', 0.00025);

    // Camera
    timelineCamera = new THREE.PerspectiveCamera(50, w / Math.max(h, 1), 0.5, 80);
    timelineCamera.position.set(6, 3, 10);
    timelineCamera.lookAt(0, 1.5, 0);

    // Renderer
    timelineRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    timelineRenderer.setSize(w, h);
    timelineRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    timelineRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    timelineRenderer.toneMappingExposure = 1.2;
    if (timelineRenderer.outputEncoding !== undefined) {
      timelineRenderer.outputEncoding = THREE.sRGBEncoding;
    }
    wrap.innerHTML = '';
    var canvas = timelineRenderer.domElement;
    canvas.style.borderRadius = '16px';
    wrap.appendChild(canvas);

    // Lights
    timelineScene.add(new THREE.AmbientLight('#ece4d8', 2));
    var dirLight = new THREE.DirectionalLight('#ffeedd', 4);
    dirLight.position.set(8, 12, 6);
    timelineScene.add(dirLight);
    timelineScene.add(new THREE.DirectionalLight('#ddeeff', 1.5));
    timelineScene.add(new THREE.HemisphereLight('#faf8f5', '#3a4d3a', 0.6));

    // Create spiral helix
    var spiralGroup = new THREE.Group();
    var totalNodes = TIMELINE_DATA.length;
    var spiralRadius = 3.5;
    var spiralHeight = 5.5;
    var spiralTurns = 1.8;

    // 螺旋路径
    var pathPoints = [];
    var segments = 200;
    for (var i = 0; i <= segments; i++) {
      var t = i / segments;
      var angle = t * Math.PI * 2 * spiralTurns;
      var r = spiralRadius * (0.7 + 0.3 * (1 - t));
      pathPoints.push(new THREE.Vector3(
        Math.cos(angle) * r,
        spiralHeight * (1 - t) - 1,
        Math.sin(angle) * r
      ));
    }
    var curve = new THREE.CatmullRomCurve3(pathPoints);

    // 绘制管线
    var tubeGeom = new THREE.TubeGeometry(curve, 120, 0.06, 8, false);
    var tubeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#C4A35A'),
      roughness: 0.3,
      metalness: 0.5,
      transparent: true,
      opacity: 0.7,
      depthWrite: true
    });
    spiralGroup.add(new THREE.Mesh(tubeGeom, tubeMat));

    // 节点和标签
    for (var j = 0; j < totalNodes; j++) {
      var nodeT = j / (totalNodes - 1);
      var nodeAngle = nodeT * Math.PI * 2 * spiralTurns;
      var nodeR = spiralRadius * (0.7 + 0.3 * (1 - nodeT));
      var nodeY = spiralHeight * (1 - nodeT) - 1;
      var nodeX = Math.cos(nodeAngle) * nodeR;
      var nodeZ = Math.sin(nodeAngle) * nodeR;

      var d = TIMELINE_DATA[j];

      // 发光球体
      var sphereGeom = new THREE.SphereGeometry(0.22, 32, 32);
      var sphereMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(d.color),
        roughness: 0.2,
        metalness: 0.4,
        emissive: new THREE.Color(d.color),
        emissiveIntensity: 0.5
      });
      var sphere = new THREE.Mesh(sphereGeom, sphereMat);
      sphere.position.set(nodeX, nodeY, nodeZ);
      sphere.userData = { era: d.era };
      spiralGroup.add(sphere);

      // 光环
      var ringGeom = new THREE.TorusGeometry(0.32, 0.03, 16, 32);
      var ringMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(d.color),
        roughness: 0.2,
        metalness: 0.6,
        emissive: new THREE.Color(d.color),
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.7,
        depthWrite: false
      });
      var ring = new THREE.Mesh(ringGeom, ringMat);
      ring.position.copy(sphere.position);
      ring.rotation.x = Math.random() * Math.PI;
      ring.userData = { rotateSpeed: 0.5 + Math.random() * 0.5 };
      spiralGroup.add(ring);

      // 标签精灵
      var labelSprite = createLabel(d.era, d.color);
      labelSprite.position.set(nodeX, nodeY + 0.5, nodeZ);
      labelSprite.scale.set(1.2, 0.6, 1);
      spiralGroup.add(labelSprite);
    }

    // 浮动粒子
    var particlesGeom = new THREE.BufferGeometry();
    var particleCount = 300;
    var particlePositions = new Float32Array(particleCount * 3);
    for (var p = 0; p < particleCount; p++) {
      var pt = Math.random();
      var pa = pt * Math.PI * 2 * spiralTurns;
      var pr = spiralRadius * (0.7 + 0.3 * (1 - pt)) + (Math.random() - 0.5) * 1.5;
      particlePositions[p * 3] = Math.cos(pa) * pr;
      particlePositions[p * 3 + 1] = spiralHeight * (1 - pt) - 1 + (Math.random() - 0.5) * 2;
      particlePositions[p * 3 + 2] = Math.sin(pa) * pr;
    }
    particlesGeom.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    var particlesMat = new THREE.PointsMaterial({
      color: '#C4A35A',
      size: 0.04,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var particles = new THREE.Points(particlesGeom, particlesMat);
    spiralGroup.add(particles);

    timelineScene.add(spiralGroup);

    // 存储引用用于动画
    timelineScene.userData = {
      spiralGroup: spiralGroup,
      particles: particles,
      dirLight: dirLight,
      rings: []
    };
    spiralGroup.children.forEach(function(child) {
      if (child.geometry && child.geometry.type === 'TorusGeometry') {
        timelineScene.userData.rings.push(child);
      }
    });

    // 开始动画
    animateTimeline();
  }

  function createLabel(text, color) {
    var canvas2 = document.createElement('canvas');
    canvas2.width = 256;
    canvas2.height = 128;
    var ctx = canvas2.getContext('2d');
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, canvas2.width, canvas2.height);
    ctx.font = 'bold 52px "Noto Serif SC", serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 64);

    var texture = new THREE.CanvasTexture(canvas2);
    texture.minFilter = THREE.LinearFilter;
    var spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      depthTest: false
    });
    var sprite = new THREE.Sprite(spriteMat);
    return sprite;
  }

  function animateTimeline() {
    timelineAnimId = requestAnimationFrame(animateTimeline);
    if (!timelineRenderer || !timelineScene || !timelineCamera) return;

    var time = performance.now() * 0.001;
    var ud = timelineScene.userData;

    // 缓慢自转
    if (ud && ud.spiralGroup) {
      ud.spiralGroup.rotation.y += 0.003;
    }

    // 光环旋转
    if (ud && ud.rings) {
      ud.rings.forEach(function(ring) {
        ring.rotation.z += 0.005 * (ring.userData.rotateSpeed || 1);
        ring.rotation.x += 0.003 * (ring.userData.rotateSpeed || 1);
      });
    }

    // 粒子漂移
    if (ud && ud.particles) {
      ud.particles.rotation.y += 0.001;
    }

    timelineRenderer.render(timelineScene, timelineCamera);
  }

  function cleanupTimeline3D() {
    if (timelineAnimId) { cancelAnimationFrame(timelineAnimId); timelineAnimId = null; }
    if (timelineRenderer) {
      timelineRenderer.dispose();
      if (timelineRenderer.domElement && timelineRenderer.domElement.parentNode) {
        timelineRenderer.domElement.parentNode.removeChild(timelineRenderer.domElement);
      }
      timelineRenderer = null;
    }
    if (timelineScene) {
      timelineScene.traverse(function(obj) {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(function(m) { m.dispose(); });
          else obj.material.dispose();
        }
      });
      timelineScene = null;
    }
    timelineCamera = null;
  }

  /* ==================================================================
     3D 空间线：历代疆域图
     ================================================================== */
  var spatialRenderer = null;
  var spatialScene = null;
  var spatialCamera = null;
  var spatialAnimId = null;
  var spatialTerrainGeom = null; // 缓存地形几何体

  var TERRAIN_W = 7;
  var TERRAIN_D = 6;
  var TERRAIN_SEG = 80;

  function getTerrainHeight(x, z) {
    var westFactor = Math.max(0, (-x + TERRAIN_W / 2) / TERRAIN_W);
    var baseHeight = westFactor * 0.8;
    var noise = Math.sin(x * 2.5 + 1.7) * Math.cos(z * 2.1 + 3.2) * 0.25;
    noise += Math.sin(x * 5.1 + 0.8) * Math.cos(z * 4.3 + 1.5) * 0.15;
    noise += Math.sin(x * 8.7 + 2.3) * Math.cos(z * 7.2 + 0.9) * 0.07;
    return baseHeight + noise - 1.75; // offset to terrain position y
  }

  function createTerrainGeometry() {
    if (spatialTerrainGeom) return spatialTerrainGeom.clone();
    var geom = new THREE.PlaneGeometry(TERRAIN_W, TERRAIN_D, TERRAIN_SEG, TERRAIN_SEG);
    geom.rotateX(-Math.PI / 2);
    var pos = geom.attributes.position.array;
    for (var i = 0; i < pos.length; i += 3) {
      pos[i + 1] = getTerrainHeight(pos[i], pos[i + 2]);
    }
    geom.computeVertexNormals();
    spatialTerrainGeom = geom;
    return geom.clone();
  }

  function initSpatial3D(dynastyIdx) {
    if (typeof dynastyIdx === 'undefined') dynastyIdx = 2; // 默认唐
    cleanupSpatial3D();

    var wrap = document.getElementById('history-3d-wrap');
    if (!wrap) return;

    // Three.js 按需加载
    if (typeof THREE === 'undefined') {
      wrap.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-light);font-family:var(--font-ui)"><div style="text-align:center"><div class="app-loader-spinner" style="margin:0 auto 16px"></div><p>加载诗词源流...</p></div></div>';
      if (window.Gulun && window.Gulun.loadThreeJS) {
        window.Gulun.loadThreeJS(function() { initSpatial3D(dynastyIdx); });
      }
      return;
    }
    var w = wrap.clientWidth;
    var h = wrap.clientHeight || 420;
    var territory = TERRITORY_DATA[dynastyIdx];
    if (!territory) return;

    // Scene
    spatialScene = new THREE.Scene();
    spatialScene.fog = new THREE.FogExp2('#e8e0d4', 0.00022);

    // Camera
    spatialCamera = new THREE.PerspectiveCamera(45, w / Math.max(h, 1), 0.5, 60);
    spatialCamera.position.set(3.5, 6.5, 8);
    spatialCamera.lookAt(0.2, 0.3, 0);

    // Renderer
    spatialRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    spatialRenderer.setSize(w, h);
    spatialRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    spatialRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    spatialRenderer.toneMappingExposure = 1.3;
    if (spatialRenderer.outputEncoding !== undefined) {
      spatialRenderer.outputEncoding = THREE.sRGBEncoding;
    }
    wrap.innerHTML = '';
    var canvas = spatialRenderer.domElement;
    canvas.style.borderRadius = '16px';
    wrap.appendChild(canvas);

    // Lights
    spatialScene.add(new THREE.AmbientLight('#ece4d8', 2.5));
    var sDir = new THREE.DirectionalLight('#ffeedd', 5);
    sDir.position.set(10, 14, 6);
    spatialScene.add(sDir);
    spatialScene.add(new THREE.DirectionalLight('#ddeeff', 1.0));
    spatialScene.add(new THREE.HemisphereLight('#faf8f5', '#5a7a5a', 0.6));

    var mapGroup = new THREE.Group();

    // 底层水域
    var waterGeom = new THREE.PlaneGeometry(10, 10);
    waterGeom.rotateX(-Math.PI / 2);
    var waterMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c8d8e8'), roughness: 0.4, metalness: 0.3,
      transparent: true, opacity: 0.3, depthWrite: false
    });
    var water = new THREE.Mesh(waterGeom, waterMat);
    water.position.y = -2.5;
    water.renderOrder = 1;
    mapGroup.add(water);

    // 3D 地形
    var terrainGeom = createTerrainGeometry();
    var terrainMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c8b89a'), roughness: 0.8, metalness: 0.05,
      flatShading: true, transparent: true, opacity: 0.8
    });
    var terrain = new THREE.Mesh(terrainGeom, terrainMat);
    terrain.position.y = -1.8;
    mapGroup.add(terrain);

    // === 朝代疆域 overlay ===
    var outline = territory.outline;
    var shape = new THREE.Shape();
    var firstPt = outline[0];
    shape.moveTo(firstPt[0], firstPt[1]);
    for (var oi = 1; oi < outline.length; oi++) {
      shape.lineTo(outline[oi][0], outline[oi][1]);
    }
    shape.closePath();

    // 疆域填充面（半透明，贴合地形）
    var territoryGeom = new THREE.ShapeGeometry(shape, 32);
    // 为领土面的每个顶点计算地形高度
    var tPos = territoryGeom.attributes.position.array;
    for (var ti = 0; ti < tPos.length; ti += 3) {
      tPos[ti + 2] = getTerrainHeight(tPos[ti], tPos[ti + 1]) + 0.06;
    }
    territoryGeom.computeVertexNormals();
    var territoryMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(territory.color),
      roughness: 0.5, metalness: 0.1,
      transparent: true, opacity: 0.45,
      side: THREE.DoubleSide, depthWrite: false
    });
    var territoryMesh = new THREE.Mesh(territoryGeom, territoryMat);
    territoryMesh.rotation.x = -Math.PI / 2;
    territoryMesh.position.y = -1.8;
    territoryMesh.renderOrder = 2;
    mapGroup.add(territoryMesh);

    // 疆域边界发光线条
    var borderPoints = [];
    for (var bi = 0; bi < outline.length; bi++) {
      var bx = outline[bi][0];
      var bz = outline[bi][1];
      var bh = getTerrainHeight(bx, bz) + 0.12;
      borderPoints.push(new THREE.Vector3(bx, bh, bz));
    }
    borderPoints.push(borderPoints[0].clone()); // 闭合
    var borderCurve = new THREE.CatmullRomCurve3(borderPoints, true);
    var borderPts = borderCurve.getPoints(200);
    var borderGeom = new THREE.BufferGeometry().setFromPoints(borderPts);
    var borderLine = new THREE.Line(borderGeom, new THREE.LineBasicMaterial({
      color: new THREE.Color(territory.color),
      linewidth: 1, transparent: true, opacity: 0.8, depthTest: true
    }));
    borderLine.position.y = -1.8;
    borderLine.renderOrder = 3;
    mapGroup.add(borderLine);

    // 第二层更宽的光晕边界
    var glowPts = borderCurve.getPoints(200);
    var glowGeom = new THREE.BufferGeometry().setFromPoints(glowPts);
    var glowLine = new THREE.Line(glowGeom, new THREE.LineBasicMaterial({
      color: new THREE.Color(territory.color),
      linewidth: 1, transparent: true, opacity: 0.3, depthTest: true
    }));
    glowLine.position.y = -1.8 + 0.01;
    glowLine.renderOrder = 2;
    mapGroup.add(glowLine);

    // === 都城标记 ===
    var cap = territory.capital;
    var capY = getTerrainHeight(cap.x, cap.z) + 0.03;

    // 都城底座
    var baseGeom = new THREE.CylinderGeometry(0.15, 0.18, 0.3, 32);
    var baseMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1a1a1a'), roughness: 0.3, metalness: 0.6
    });
    var base = new THREE.Mesh(baseGeom, baseMat);
    base.position.set(cap.x, capY + 0.15, cap.z);
    mapGroup.add(base);

    // 都城发光球
    var capitalGeom = new THREE.SphereGeometry(0.18, 32, 32);
    var capitalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(territory.color),
      roughness: 0.1, metalness: 0.6,
      emissive: new THREE.Color(territory.color),
      emissiveIntensity: 0.9
    });
    var capitalSphere = new THREE.Mesh(capitalGeom, capitalMat);
    capitalSphere.position.set(cap.x, capY + 0.4, cap.z);
    mapGroup.add(capitalSphere);

    // 都城脉冲光环
    var pulseRingGeom = new THREE.TorusGeometry(0.26, 0.03, 16, 32);
    var pulseRing = new THREE.Mesh(pulseRingGeom, new THREE.MeshStandardMaterial({
      color: new THREE.Color(territory.color), roughness: 0.1, metalness: 0.7,
      emissive: new THREE.Color(territory.color), emissiveIntensity: 0.6,
      transparent: true, opacity: 0.8, depthWrite: false
    }));
    pulseRing.position.copy(capitalSphere.position);
    pulseRing.rotation.x = Math.PI / 2;
    pulseRing.name = 'pulseRing';
    mapGroup.add(pulseRing);

    // 都城标签
    var capLabel = createLabel(cap.name, territory.color);
    capLabel.position.set(cap.x, capY + 0.8, cap.z);
    capLabel.scale.set(1.0, 0.5, 1);
    mapGroup.add(capLabel);

    // 朝代名大标签
    var dynastyLabel = createLabel(territory.dynasty + ' · ' + territory.dynastyEn, territory.color);
    dynastyLabel.position.set(0, 2.2, -2.8);
    dynastyLabel.scale.set(2.8, 1.2, 1);
    mapGroup.add(dynastyLabel);

    // === 诗词中心小标记 ===
    var centers = territory.poetryCenters;
    // 从 SPATIAL_DATA 找对应坐标
    SPATIAL_DATA.forEach(function(sd) {
      if (centers.indexOf(sd.region.split('/')[0]) < 0 && centers.indexOf(sd.region.split('·')[0]) < 0) return;
      var sx = (sd.x - 0.5) * TERRAIN_W;
      var sz = (sd.y - 0.5) * TERRAIN_D;
      var sy = getTerrainHeight(sx, sz) + 0.05;

      var dotGeom = new THREE.SphereGeometry(0.08, 16, 16);
      var dotMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(sd.color), roughness: 0.2, metalness: 0.4,
        emissive: new THREE.Color(sd.color), emissiveIntensity: 0.5
      });
      var dot = new THREE.Mesh(dotGeom, dotMat);
      dot.position.set(sx, sy, sz);
      mapGroup.add(dot);

      var sLabel = createLabel(sd.region.split('·')[0] || sd.region, sd.color);
      sLabel.position.set(sx, sy + 0.25, sz);
      sLabel.scale.set(0.75, 0.35, 1);
      mapGroup.add(sLabel);
    });

    // === 边界粒子 ===
    var bpCount = 300;
    var bpGeom = new THREE.BufferGeometry();
    var bpPositions = new Float32Array(bpCount * 3);
    for (var pi = 0; pi < bpCount; pi++) {
      var pr = Math.random();
      var ppx = 0, ppz = 0;
      if (pr < 0.6) {
        // 60% 粒子在疆域内部
        var ri = Math.floor(Math.random() * outline.length);
        var ri2 = (ri + 1) % outline.length;
        var rt = Math.random();
        ppx = outline[ri][0] + (outline[ri2][0] - outline[ri][0]) * rt + (Math.random() - 0.5) * 0.8;
        ppz = outline[ri][1] + (outline[ri2][1] - outline[ri][1]) * rt + (Math.random() - 0.5) * 0.8;
      } else {
        // 40% 粒子沿边界分布
        var ri3 = Math.floor(Math.random() * outline.length);
        ppx = outline[ri3][0] + (Math.random() - 0.5) * 0.3;
        ppz = outline[ri3][1] + (Math.random() - 0.5) * 0.3;
      }
      bpPositions[pi * 3] = ppx;
      bpPositions[pi * 3 + 1] = getTerrainHeight(ppx, ppz) + 0.08;
      bpPositions[pi * 3 + 2] = ppz;
    }
    bpGeom.setAttribute('position', new THREE.BufferAttribute(bpPositions, 3));
    var bpMat = new THREE.PointsMaterial({
      color: territory.color, size: 0.03, transparent: true, opacity: 0.5,
      depthWrite: false, blending: THREE.AdditiveBlending
    });
    mapGroup.add(new THREE.Points(bpGeom, bpMat));

    spatialScene.add(mapGroup);
    spatialScene.userData = {
      mapGroup: mapGroup, pulseRing: pulseRing,
      territoryColor: territory.color, capitalPos: capitalSphere.position.clone()
    };

    animateSpatial();
  }

  function animateSpatial() {
    spatialAnimId = requestAnimationFrame(animateSpatial);
    if (!spatialRenderer || !spatialScene || !spatialCamera) return;

    var time = performance.now() * 0.001;
    var ud = spatialScene.userData;
    if (!ud) return;

    // 缓慢自转
    if (ud.mapGroup) {
      ud.mapGroup.rotation.y += 0.0015;
    }

    // 首都光环脉冲
    if (ud.pulseRing) {
      var scale = 1 + Math.sin(time * 3) * 0.2;
      ud.pulseRing.scale.setScalar(scale);
    }

    // 相机微动
    spatialCamera.position.y = 6.5 + Math.sin(time * 0.3) * 0.5;

    spatialRenderer.render(spatialScene, spatialCamera);
  }

  function cleanupSpatial3D() {
    if (spatialAnimId) { cancelAnimationFrame(spatialAnimId); spatialAnimId = null; }
    if (spatialRenderer) {
      spatialRenderer.dispose();
      if (spatialRenderer.domElement && spatialRenderer.domElement.parentNode) {
        spatialRenderer.domElement.parentNode.removeChild(spatialRenderer.domElement);
      }
      spatialRenderer = null;
    }
    if (spatialScene) {
      spatialScene.traverse(function(obj) {
        if (obj.geometry && obj.geometry !== spatialTerrainGeom) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(function(m) { m.dispose(); });
          else obj.material.dispose();
        }
      });
      spatialScene = null;
    }
    spatialCamera = null;
  }

  /* ==================================================================
     全局清理
     ================================================================== */
  window.addEventListener('hashchange', function() {
    if (location.hash !== '#poetry-history') {
      cleanupTimeline3D();
      cleanupSpatial3D();
    }
  });

})();
