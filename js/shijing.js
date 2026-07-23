/**
 * 诂论 Gulun — 诗经 · 风雅颂
 * 中国最早的诗歌总集，305篇，跨越西周初年至春秋中叶
 * 精选12首，含原文、白话译文、英文翻译、赏析
 */
(function() {
  'use strict';
  var escHtml = window.Gulun.escHtml;

  /* ==================================================================
     诗经选篇数据
     ================================================================== */
  var SHIJING_POEMS = [
    {
      title: '关雎', titleEn: 'The Ospreys Cry', section: '周南 · 国风',
      original: '关关雎鸠，在河之洲。\n窈窕淑女，君子好逑。\n\n参差荇菜，左右流之。\n窈窕淑女，寤寐求之。\n\n求之不得，寤寐思服。\n悠哉悠哉，辗转反侧。\n\n参差荇菜，左右采之。\n窈窕淑女，琴瑟友之。\n\n参差荇菜，左右芼之。\n窈窕淑女，钟鼓乐之。',
      modern: '水鸟雎鸠关关地鸣叫，在那河中的沙洲之上。\n那文静美丽的好姑娘，是君子理想的配偶。\n\n长短不齐的荇菜，在船的左右捞取。\n那文静美丽的好姑娘，日夜都想去追求她。\n\n追求她而不可得，日夜都把她想念。\n长夜漫漫啊，翻来覆去地难以入眠。\n\n长短不齐的荇菜，在船的左右采摘。\n那文静美丽的好姑娘，弹起琴瑟去亲近她。\n\n长短不齐的荇菜，在船的左右挑选。\n那文静美丽的好姑娘，敲起钟鼓去使她快乐。',
      translation: 'Guan-guan, cry the ospreys,\nOn the islet in the river.\nA fair and virtuous maiden,\nA fine match for the gentleman.\n\nLong and short the water mallow,\nLeft and right we gather it.\nA fair and virtuous maiden —\nWaking or sleeping, he seeks her.\n\nHe seeks her but cannot find her,\nWaking or sleeping, he longs for her.\nLong, Oh long is his longing;\nHe tosses and turns, unable to rest.\n\nLong and short the water mallow,\nLeft and right we pick it.\nA fair and virtuous maiden —\nWith zither and lute, befriend her.\n\nLong and short the water mallow,\nLeft and right we select it.\nA fair and virtuous maiden —\nWith bells and drums, delight her.',
      analysis: '《诗经》首篇，也是中国文学史上最重要的爱情诗之一。全诗以"雎鸠"（一种水鸟）起兴，引出对淑女的思慕。"兴"的手法在此达到极致——水鸟的和鸣暗喻和谐的婚恋关系。诗中"求之不得，辗转反侧"八个字写尽了思念之苦，情感真挚而克制。孔子评此诗"乐而不淫，哀而不伤"，确立了中国诗歌"温柔敦厚"的审美典范。',
      analysisEn: 'The very first poem in the Shijing and one of the most important love poems in Chinese literary history. The ospreys\' harmonious cries ("guan-guan") serve as a "stimulus" (xing) that evokes thoughts of a harmonious marriage. The phrase "he tosses and turns, unable to rest" captures the pain of longing in just eight characters — sincere yet restrained. Confucius praised this poem as "joyful but not licentious, sorrowful but not hurtful," establishing the aesthetic ideal of "gentleness and earnestness" in Chinese poetry.'
    },
    {
      title: '蒹葭', titleEn: 'The Reeds', section: '秦风 · 国风',
      original: '蒹葭苍苍，白露为霜。\n所谓伊人，在水一方。\n\n溯洄从之，道阻且长。\n溯游从之，宛在水中央。\n\n蒹葭凄凄，白露未晞。\n所谓伊人，在水之湄。\n\n溯洄从之，道阻且跻。\n溯游从之，宛在水中坻。\n\n蒹葭采采，白露未已。\n所谓伊人，在水之涘。\n\n溯洄从之，道阻且右。\n溯游从之，宛在水中沚。',
      modern: '芦苇长得苍翠茂盛，白色的露水凝结成了霜。\n所说的那个心上人啊，就在河水的那一边。\n\n逆着水流去寻找她，道路险阻又漫长。\n顺着水流去寻找她，仿佛就在水中央。\n\n芦苇长得茂盛凄清，白色的露水尚未干去。\n所说的那个心上人啊，就在河水的岸边。\n\n逆着水流去寻找她，道路险阻而高陡。\n顺着水流去寻找她，仿佛就在水中的小岛上。\n\n芦苇长得茂盛鲜亮，白色的露水还没有消歇。\n所说的那个心上人啊，就在河水的边上。\n\n逆着水流去寻找她，道路险阻而迂回。\n顺着水流去寻找她，仿佛就在水中的沙洲上。',
      translation: 'The reeds are green and lush,\nWhite dew has turned to frost.\nThe one I long for —\nShe is somewhere beyond the waters.\n\nUpstream I search for her,\nThe way is hard and long.\nDownstream I search for her,\nShe seems to be in the middle of the stream.\n\nThe reeds are lush and dense,\nWhite dew is not yet dry.\nThe one I long for —\nShe is somewhere on the riverbank.\n\nUpstream I search for her,\nThe way is hard and steep.\nDownstream I search for her,\nShe seems to be on an islet in the stream.\n\nThe reeds are lush and bright,\nWhite dew is still not gone.\nThe one I long for —\nShe is somewhere by the riverside.\n\nUpstream I search for her,\nThe way is hard and winding.\nDownstream I search for her,\nShe seems to be on a shoal in the stream.',
      analysis: '中国诗歌史上最著名的"朦胧诗"。全诗三章，以"蒹葭""白露"起兴，营造出深秋清晨清冷迷离的意境。"伊人"始终"宛在"（仿佛在），却始终可望而不可即——这种若即若离的美感正是这首诗的永恒魅力所在。王国维在《人间词话》中称此诗"最得风人深致"，认为它达到了中国诗歌意境的最高境界。诗中的"伊人"可以被解读为恋人、理想、或人生追求——这种多义性使得它穿越三千年依然动人。',
      analysisEn: 'Often called the most "misty" (menglong) poem in Chinese literary history — centuries before the term existed. In three stanzas, the reeds and white dew set an autumnal, chilly scene of elusive beauty. The beloved always appears to be "in the middle of the stream" — visible yet unattainable. Wang Guowei praised this poem as having "the deepest subtlety of the Airs." The ambiguity of the "one I long for" — lover, ideal, or life\'s pursuit — ensures its timeless appeal across three millennia.'
    },
    {
      title: '桃夭', titleEn: 'The Peach Tree Tender', section: '周南 · 国风',
      original: '桃之夭夭，灼灼其华。\n之子于归，宜其室家。\n\n桃之夭夭，有蕡其实。\n之子于归，宜其家室。\n\n桃之夭夭，其叶蓁蓁。\n之子于归，宜其家人。',
      modern: '桃树长得多茂盛，花儿开得红灿灿。\n这个姑娘出嫁了，一定能使家庭和睦美满。\n\n桃树长得多茂盛，果实结得大又圆。\n这个姑娘出嫁了，一定能使家业兴旺发达。\n\n桃树长得多茂盛，叶儿长得绿葱葱。\n这个姑娘出嫁了，一定能使全家幸福安康。',
      translation: 'The peach tree is young and tender,\nIts blossoms glow bright and red.\nThis maiden is going to her new home —\nShe will bring harmony to her house.\n\nThe peach tree is young and tender,\nIts fruits are large and round.\nThis maiden is going to her new home —\nShe will bring prosperity to her house.\n\nThe peach tree is young and tender,\nIts leaves are lush and green.\nThis maiden is going to her new home —\nShe will bring blessings to her family.',
      analysis: '中国最早的嫁娶诗歌，以桃树的三个生长阶段——花、果、叶——递进地祝福新娘。首章以灼灼桃花比喻新娘的青春美丽，第二章以丰硕的果实祝愿多子多福，第三章以茂盛的绿叶祈愿家族兴旺。全诗以"兴"的手法将植物的蓬勃生命力与人类的美好祝愿融为一体，充满朴素而热烈的生活气息。',
      analysisEn: 'The earliest wedding song in Chinese poetry. The peach tree\'s three stages — blossoms, fruit, and leaves — correspond to three blessings for the bride: youthful beauty, fertility, and family prosperity. The "stimulus" (xing) technique seamlessly merges the vitality of nature with human celebration, radiating a simple yet vibrant joy of life.'
    },
    {
      title: '静女', titleEn: 'The Quiet Maiden', section: '邶风 · 国风',
      original: '静女其姝，俟我于城隅。\n爱而不见，搔首踟蹰。\n\n静女其娈，贻我彤管。\n彤管有炜，说怿女美。\n\n自牧归荑，洵美且异。\n匪女之为美，美人之贻。',
      modern: '文静的姑娘多美丽，在城墙角等我赴约。\n她躲藏起来不露面，急得我抓耳挠腮地徘徊。\n\n文静的姑娘多娇媚，送给我一支红管草。\n红管草闪着光泽啊，我真喜欢你这样美丽。\n\n从野外采来嫩茅草赠我，实在美丽又特别。\n不是这草本身有多美，因为是美人赠给我的啊。',
      translation: 'The quiet maiden, how fair she is,\nShe waits for me at the corner of the city wall.\nShe hides herself and cannot be seen —\nI scratch my head and pace back and forth.\n\nThe quiet maiden, how lovely she is,\nShe gives me a red reed.\nThe red reed gleams bright —\nI delight in your beauty.\n\nFrom the meadow she brings me a tender shoot,\nTruly beautiful and rare.\nIt is not the shoot that is beautiful —\nBut the gift of the beautiful one.',
      analysis: '《诗经》中最天真烂漫的约会诗。姑娘故意躲起来不见，急得小伙子"搔首踟蹰"——四个字写尽了初恋的青涩与甜蜜。最妙的是结尾两句："匪女之为美，美人之贻"——不是你这根草有多漂亮，而是因为它是心爱的姑娘送的。这种"爱屋及乌"的心理，三千年前的古人写得如此朴素又如此动人。',
      analysisEn: 'The most delightfully innocent dating poem in the Shijing. The maiden playfully hides, leaving the young man "scratching his head and pacing" — four characters that perfectly capture the sweet awkwardness of first love. The closing couplet is the poem\'s crowning jewel: "It is not the shoot that is beautiful — but the gift of the beautiful one." This psychology of cherishing a thing for the sake of the giver is rendered with timeless simplicity and warmth.'
    },
    {
      title: '子衿', titleEn: 'Your Blue Collar', section: '郑风 · 国风',
      original: '青青子衿，悠悠我心。\n纵我不往，子宁不嗣音？\n\n青青子佩，悠悠我思。\n纵我不往，子宁不来？\n\n挑兮达兮，在城阙兮。\n一日不见，如三月兮。',
      modern: '你青青的衣领啊，牵动我悠悠的思念。\n纵然我不去找你，你怎么就不能给我捎个信呢？\n\n你青青的佩带啊，牵动我幽幽的思绪。\n纵然我不去找你，你怎么就不能主动来呢？\n\n走来走去地徘徊啊，在那城楼之上。\n一天不见你的面啊，就好像过了三个月那么长。',
      translation: 'Your collar, dark blue —\nSo long, so long my heart yearns.\nEven if I do not go to you,\nWhy do you not send word to me?\n\nYour girdle, dark blue —\nSo long, so long my thoughts linger.\nEven if I do not go to you,\nWhy do you not come to me?\n\nRestless, restless, I pace about —\nOn the tower by the city gate.\nOne day without seeing you\nIs like three months long.',
      analysis: '中国文学史上最著名的思念诗之一。以女子的口吻写对恋人的思念。"青青子衿"后来被曹操在《短歌行》中借用为"青青子衿，悠悠我心。但为君故，沉吟至今"——将男女之思转化为求贤之渴，成为中国诗歌史上最经典的典故化用之一。"一日不见，如三月兮"是"一日三秋"这个成语的原型。全诗以"青青"二字叠用起兴，音韵悠长，将思念的缠绵表现得淋漓尽致。',
      analysisEn: 'One of the most famous poems of longing in Chinese literary history. Written in a woman\'s voice, "your blue collar" becomes a metonymy for the absent lover. Centuries later, Cao Cao famously adapted these lines in his "Short Song" — transforming romantic longing into the desire for worthy talents. The closing line "One day without seeing you / Is like three months long" is the origin of the Chinese idiom "one day, three autumns."'
    },
    {
      title: '采薇', titleEn: 'Picking Vetches', section: '小雅 · 鹿鸣之什',
      original: '采薇采薇，薇亦作止。\n曰归曰归，岁亦莫止。\n靡室靡家，猃狁之故。\n不遑启居，猃狁之故。\n\n……\n\n昔我往矣，杨柳依依。\n今我来思，雨雪霏霏。\n行道迟迟，载渴载饥。\n我心伤悲，莫知我哀。',
      modern: '采薇菜啊采薇菜，薇菜刚刚长出嫩芽。\n说回家啊说回家，一年已经到了尽头。\n没有家室没有家，都是因为猃狁来侵犯。\n没有时间安居休息，都是因为猃狁来侵犯。\n\n回想当年出征的时候，杨柳依依地随风飘拂。\n如今我走在回家的路上，大雪纷纷扬扬地下着。\n道路泥泞走得很慢，又渴又饿受尽辛苦。\n我的心里多么悲伤，没有人知道我的哀痛。',
      translation: 'We pick vetches, pick vetches —\nThe vetches are just sprouting.\nWe say "go home, go home,"\nBut the year is already ending.\nWe have no homes, no houses,\nAll because of the Xianyun tribes.\nWe have no time to rest or sit,\nAll because of the Xianyun tribes.\n\n...\n\nLong ago, when we set out,\nThe willows were fresh and tender.\nNow, as we return,\nThe snowflakes fall thick and fast.\nThe road is long and slow —\nWe are thirsty and hungry.\nMy heart is heavy with sorrow;\nNo one knows my grief.',
      analysis: '《诗经》中战争诗的巅峰之作。前部分以"采薇"起兴，反复咏叹征战之苦和对回家的渴望。最震撼的是结尾四句——"昔我往矣，杨柳依依。今我来思，雨雪霏霏"——以乐景写哀情，出征时杨柳依依是离别之景，归来时雨雪霏霏是凄凉之境。短短十六字，将时间流逝、物换星移和战争创伤融为一体。王夫之评此四句"以乐景写哀，以哀景写乐，一倍增其哀乐"。这四句被誉为《诗经》中最好的诗句。',
      analysisEn: 'The pinnacle of war poetry in the Shijing. The famous closing quatrain — "Long ago, when we set out, / The willows were fresh and tender. / Now, as we return, / The snowflakes fall thick and fast" — is widely considered the finest passage in the entire Book of Songs. The contrast of spring willows and winter snow compresses the passage of time, the trauma of war, and the emptiness of survival into sixteen characters. Wang Fuzhi praised these lines as "using joyful scenery to write sorrow, sorrowful scenery to write joy — doubling the impact of each."'
    },
    {
      title: '鹿鸣', titleEn: 'The Deer Bleat', section: '小雅 · 鹿鸣之什',
      original: '呦呦鹿鸣，食野之苹。\n我有嘉宾，鼓瑟吹笙。\n吹笙鼓簧，承筐是将。\n人之好我，示我周行。\n\n呦呦鹿鸣，食野之蒿。\n我有嘉宾，德音孔昭。\n视民不恌，君子是则是效。\n我有旨酒，嘉宾式燕以敖。',
      modern: '鹿儿呦呦地鸣叫，吃着野地里的艾蒿。\n我有尊贵的宾客到访，弹起瑟来吹起笙。\n吹起笙来鼓动簧片，捧上满筐的礼物。\n宾客们对我这样友善，给我指明大道理。\n\n鹿儿呦呦地鸣叫，吃着野地里的青蒿。\n我有尊贵的宾客到访，美好的声望非常显耀。\n他对待百姓不轻佻，君子们都效仿他的榜样。\n我有美酒佳酿，宾客们尽情宴饮欢乐逍遥。',
      translation: 'You-you, the deer bleat,\nFeeding on mugwort in the wild.\nI have honored guests —\nWe play the zither, blow the reed-organ.\nBlow the reed-organ, vibrate its tongues,\nPresent the basket of gifts.\nThey love me and show me\nThe great way of Zhou.\n\nYou-you, the deer bleat,\nFeeding on wormwood in the wild.\nI have honored guests —\nTheir virtuous fame shines bright.\nThey show the people no disrespect;\nThe lords take them as their model.\nI have fine wine;\nMy honored guests feast and revel.',
      analysis: '《诗经》中最著名的宴饮诗，也是"呦呦鹿鸣"成为后世宴会献酬之礼的源起。曹操《短歌行》开篇即引"呦呦鹿鸣，食野之苹。我有嘉宾，鼓瑟吹笙"，将宴饮之乐升华为求贤若渴的政治抱负。鹿的鸣叫之所以用来起兴，是因为鹿在发现食物后会呼唤同伴共享——这正是主人召唤宾客的绝妙隐喻。全诗展现了周代贵族礼仪文明的高度，也是中国"诗礼文化"的典范。',
      analysisEn: 'The most famous feast poem in the Shijing and the origin of the "deer-cry" banquet ritual in Chinese culture. The deer\'s call — "you-you" — is chosen as the opening stimulus because deer call to their companions when they find food, a perfect metaphor for the host summoning honored guests. Cao Cao later quoted these lines in his "Short Song" to express his longing for talented advisors, transforming feast imagery into political aspiration.'
    },
    {
      title: '黍离', titleEn: 'The Millet Stands', section: '王风 · 国风',
      original: '彼黍离离，彼稷之苗。\n行迈靡靡，中心摇摇。\n知我者谓我心忧，不知我者谓我何求。\n悠悠苍天，此何人哉！',
      modern: '那黍子一排排长得茂盛，那高粱刚刚发出新苗。\n我走得很慢很慢，心中摇曳不安。\n理解我的人说我心怀忧愁，不理解我的人说我在寻求什么。\n苍天啊苍天！这是什么人造成的啊！',
      translation: 'The millet stands in rows,\nThe sorghum shows its sprouts.\nSlowly, slowly I walk —\nMy heart is shaken within.\nThose who understand me say my heart is grieved;\nThose who do not, ask what I seek.\nOh vast blue Heaven —\nWho has brought this to pass?',
      analysis: '中国诗歌史上第一首"怀古诗"。周平王东迁后，一位周大夫经过西周故都镐京，见昔日的宗庙宫室已荡然无存，变成了一片黍稷之地，触景生情而作此诗。诗中反复咏叹"知我者谓我心忧，不知我者谓我何求"——表达了一种深沉的孤独感。"黍离"后来成为中国文学中"故国之思、亡国之痛"的经典意象，即"黍离之悲"。',
      analysisEn: 'The first "meditation on ruins" poem in Chinese literary history. After the Zhou capital was moved east, a Zhou official passing through the old capital found the former palaces and temples transformed into fields of grain. "Those who understand me say my heart is grieved; / Those who do not, ask what I seek" — a profound expression of loneliness in grief. "Millet standing" (shuli) became the canonical Chinese metaphor for the pain of a fallen homeland — the "sorrow of the millet."'
    },
    {
      title: '硕鼠', titleEn: 'The Big Rat', section: '魏风 · 国风',
      original: '硕鼠硕鼠，无食我黍！\n三岁贯女，莫我肯顾。\n逝将去女，适彼乐土。\n乐土乐土，爰得我所。',
      modern: '大老鼠啊大老鼠，不要再吃我的黍子了！\n这么多年养着你，你却从不照顾我。\n我发誓要离开你，去到那欢乐的土地。\n欢乐的土地啊欢乐的土地，那才是我安身的地方。',
      translation: 'Big rat, big rat,\nDo not eat my millet!\nFor three years I have fed you,\nBut you take no heed of me.\nI swear I will leave you\nAnd go to that happy land.\nHappy land, happy land —\nThere I shall find my place.',
      analysis: '《诗经》中最直白的抗议诗。以"硕鼠"比喻不劳而获的统治者，是中国文学史上用动物讽刺统治阶级的开山之作。全诗以第一人称的口吻控诉剥削，"三岁贯女，莫我肯顾"——多少年来养着你，你却从不念及我。最后选择"逝将去女"——离开你，去寻找乐土。这种以逃亡作为反抗的方式，反映了早期农耕社会百姓对美好生活的朴素向往。',
      analysisEn: 'The most direct protest poem in the Shijing. Using the "big rat" as a metaphor for exploitative rulers, it inaugurates the tradition of satirizing the powerful through animal imagery in Chinese literature. The cry "I swear I will leave you / And go to that happy land" expresses a peasant\'s simple yet powerful dream of escape and a better life.'
    },
    {
      title: '伐檀', titleEn: 'Chopping Sandalwood', section: '魏风 · 国风',
      original: '坎坎伐檀兮，置之河之干兮。\n河水清且涟猗。\n不稼不穑，胡取禾三百廛兮？\n不狩不猎，胡瞻尔庭有县貆兮？\n彼君子兮，不素餐兮！',
      modern: '坎坎地砍伐檀树啊，把它放在河岸边啊。\n河水清清泛着波纹。\n你不耕种不收获，为什么拿走三百顷的谷子啊？\n你不打猎不捕兽，为什么看到你的院子里挂着獾肉啊？\n那些君子啊，可不白吃饭啊！',
      translation: 'Kan-kan, we chop the sandalwood\nAnd place it by the riverside.\nThe river water is clear, rippling.\nYou do not sow, you do not reap —\nWhy do you take three hundred stacks of grain?\nYou do not hunt, you do not chase —\nWhy do we see badgers hanging in your courtyard?\nAh, those lords —\nThey do not eat without merit!',
      analysis: '与《硕鼠》齐名的讽刺名篇。"不稼不穑，胡取禾三百廛兮"——你一不种二不收，凭什么拿走三百顷粮食？最后一句"彼君子兮，不素餐兮"是全诗的点睛之笔——表面说"君子可不吃白食啊"，实则是尖锐的反语：你们这些贵族老爷，就是在白吃白喝！这种以反语进行讽刺的手法在中国诗歌史上具有开创性意义。',
      analysisEn: 'A companion piece to "The Big Rat" in the protest tradition. "You do not sow, you do not reap — / Why do you take three hundred stacks of grain?" The closing line — "Ah, those lords — / They do not eat without merit!" — is masterful irony: on the surface it praises, but its true meaning is a searing indictment of the parasitic aristocracy. This pioneering use of ironic inversion would influence Chinese satire for millennia.'
    },
    {
      title: '击鼓', titleEn: 'Beating the Drum', section: '邶风 · 国风',
      original: '击鼓其镗，踊跃用兵。\n土国城漕，我独南行。\n\n从孙子仲，平陈与宋。\n不我以归，忧心有忡。\n\n爰居爰处？爰丧其马？\n于以求之？于林之下。\n\n死生契阔，与子成说。\n执子之手，与子偕老。\n\n于嗟阔兮，不我活兮。\n于嗟洵兮，不我信兮。',
      modern: '战鼓敲得咚咚响，将士踊跃练兵忙。\n别人在国内修筑城池，只有我独自去南征。\n\n跟随着统帅孙子仲，去平定陈国与宋国。\n不让我回家去，心中忧愁难安宁。\n\n在哪里安身，在哪里停留？在哪里丢失了我的战马？\n到哪里去寻找它？在那树林的下方。\n\n无论生死聚散，我都与你立下誓言。\n握着你的手，要和你一起白头到老。\n\n可叹相隔太遥远，使我无法与你相聚。\n可叹离别太长久，使我无法信守承诺。',
      translation: 'The war drums beat, dong-dong;\nEagerly we wield our weapons.\nOthers build walls and fortresses —\nI alone march south.\n\nI follow General Sun Zizhong\nTo pacify Chen and Song.\nThey do not let me return —\nMy heart is heavy with sorrow.\n\nWhere shall I rest? Where shall I stay?\nWhere have I lost my horse?\nWhere shall I search for it?\nBeneath the forest trees.\n\nIn life or death, together or apart,\nI made a vow with you.\nI held your hand —\n"I will grow old with you."\n\nAlas, so far apart —\nI cannot be with you.\nAlas, so long the separation —\nI cannot keep my word.',
      analysis: '《诗经》中最令人心碎的战地情诗。"死生契阔，与子成说。执子之手，与子偕老"——这四句是中国文学史上最著名的爱情誓言。然而这首诗最震撼之处恰恰在于：这些美丽的誓言是在"不我以归，忧心有忡"的绝望语境中说出的。许诺"偕老"的人却可能在明天的战场上死去。结尾的"不我信兮"——我无法遵守诺言——读来令人心碎。',
      analysisEn: 'The most heart-wrenching battlefield love poem in the Shijing. "In life or death, together or apart, / I made a vow with you. / I held your hand — / I will grow old with you" — these four lines are the most famous love oath in Chinese literature. But the poem\'s devastating power lies in the context: these beautiful words are spoken in the shadow of death, by a soldier who may never return. The closing "I cannot keep my word" breaks the heart across three millennia.'
    },
    {
      title: '木瓜', titleEn: 'The Quince', section: '卫风 · 国风',
      original: '投我以木瓜，报之以琼琚。\n匪报也，永以为好也。\n\n投我以木桃，报之以琼瑶。\n匪报也，永以为好也。\n\n投我以木李，报之以琼玖。\n匪报也，永以为好也。',
      modern: '你送我木瓜，我回赠你美玉。\n不是为了回报啊，是为了永远相好。\n\n你送我木桃，我回赠你美玉。\n不是为了回报啊，是为了永远相好。\n\n你送我木李，我回赠你美玉。\n不是为了回报啊，是为了永远相好。',
      translation: 'She throws a quince to me;\nI give her a jade pendant in return.\nNot as payment —\nBut to make our love last forever.\n\nShe throws a peach to me;\nI give her a jade gem in return.\nNot as payment —\nBut to make our love last forever.\n\nShe throws a plum to me;\nI give her a jade stone in return.\nNot as payment —\nBut to make our love last forever.',
      analysis: '中国最早的"投桃报李"诗。全诗三章反复咏唱，以极其朴素的语言表达了一个深刻的道理：真正的感情不是等价交换，而是"匪报也，永以为好也"——不是为了回报你，而是为了让我们的情谊永远延续。木瓜是最普通的果实，而琼琚（美玉）是最珍贵的礼物——这种不对称的"交换"恰恰是真情的最好证明。成语"投桃报李"即源于此诗。',
      analysisEn: 'The origin of the Chinese idiom "throw a peach, return a plum" — but with a crucial twist. The speaker receives ordinary fruit (quince, peach, plum) and returns precious jade — an asymmetrical exchange that proves the feeling is not about repayment but about eternal connection. The refrain "Not as payment — / But to make our love last forever" distills a profound truth about genuine affection: it transcends calculation.'
    }
  ];

  /* ==================================================================
     诗经结构介绍
     ================================================================== */
  var SHIJING_STRUCTURE = [
    {
      name: '风', nameEn: 'Airs (Feng)', count: '160篇',
      desc: '"风"即各国的地方歌谣，是《诗经》中数量最多、文学价值最高的部分。十五国风涵盖了周南、召南、邶、鄘、卫、王、郑、齐、魏、唐、秦、陈、桧、曹、豳等十五个地区的民间诗歌。这些诗歌大多来自民间，内容以爱情、劳动、战争为主，情感真挚，语言质朴，是《诗经》中最动人的篇章。',
      descEn: 'Folk songs from fifteen feudal states — the largest and most literarily valuable section. Covering themes of love, labor, and war, these folk-origin poems are characterized by sincere emotion and unadorned language. They represent the most accessible and beloved portion of the Shijing.'
    },
    {
      name: '雅', nameEn: 'Odes (Ya)', count: '105篇',
      desc: '"雅"即正声，是周王朝直接统治地区的音乐，分为《大雅》31篇和《小雅》74篇。《大雅》多用于重大典礼，内容庄重典雅；《小雅》多用于一般宴会，包含了一些反映社会矛盾和个人情感的优秀作品。雅诗的作者多为贵族文人，诗歌技巧更为成熟。',
      descEn: 'Court music of the Zhou royal domain, divided into Greater Odes (31) for grand ceremonies and Lesser Odes (74) for ordinary banquets. Authored primarily by aristocratic literati, these poems display more sophisticated technique and span the range from solemn ritual to personal reflection.'
    },
    {
      name: '颂', nameEn: 'Hymns (Song)', count: '40篇',
      desc: '"颂"是宗庙祭祀用的舞曲歌词，分为《周颂》31篇、《鲁颂》4篇、《商颂》5篇。颂诗语言庄严肃穆，内容多为歌颂祖先功德、祈求神灵保佑，是中国最早的仪式诗歌。虽然文学性不如风雅，但在文化史和音乐史上具有重要价值。',
      descEn: 'Temple hymns and sacrificial dance lyrics — the earliest ritual poetry in China. Solemn in tone and dedicated to ancestral praise and divine invocation, they are less literarily accessible than the Airs and Odes but invaluable for cultural and musical history.'
    }
  ];

  var SHIJING_TECHNIQUES = [
    {
      name: '赋', nameEn: 'Fu — Narration',
      desc: '铺陈直叙，把事情直接说出来。如《七月》详细叙述了一年四季的农事活动。"赋"是最基本的表达方式，但《诗经》中的赋往往与比兴交织使用，使直叙中也充满意象之美。',
    },
    {
      name: '比', nameEn: 'Bi — Comparison',
      desc: '以彼物比此物，即比喻、比拟。如《硕鼠》以老鼠比喻剥削者，《桃夭》以桃花比喻新娘。"比"使抽象的情感变得具体可感，是诗歌最基本的修辞手法。',
    },
    {
      name: '兴', nameEn: 'Xing — Stimulus',
      desc: '先言他物以引起所咏之辞，即由景生情、托物起兴。如《关雎》以水鸟和鸣唤起对淑女的思慕，《蒹葭》以芦苇白露引出对伊人的追寻。"兴"是《诗经》最高级的艺术手法，也是中国诗歌意象传统的源头。',
    }
  ];

  /* ==================================================================
     注入 CSS
     ================================================================== */
  function injectStyles() {
    var css = [
      '.sj-section{max-width:1100px;margin:0 auto;padding:80px 20px 60px}',
      '.sj-hero{text-align:center;margin-bottom:48px}',
      '.sj-hero h1{font-size:2.4rem;color:var(--primary);font-family:"Noto Serif SC",serif;margin-bottom:8px}',
      '.sj-hero h1 span{font-size:1.2rem;color:var(--accent);display:block;margin-top:4px}',
      '.sj-hero p{font-size:1rem;color:var(--text-light);font-family:"Noto Sans SC",sans-serif}',
      '.sj-card{background:#fff;border-radius:16px;padding:32px;margin-bottom:24px;border:1px solid var(--border);box-shadow:var(--shadow)}',
      '.sj-card h2{font-size:1.5rem;color:var(--primary);margin:0 0 16px;font-family:"Noto Serif SC",serif}',
      '.sj-card h3{font-size:1.1rem;color:var(--secondary);margin:20px 0 10px;font-family:"Noto Serif SC",serif}',
      '.sj-card p{font-size:.95rem;line-height:2;color:var(--text-dark);margin:0 0 12px}',
      '.sj-intro-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:16px}',
      '.sj-intro-card{background:var(--warm-cream);border-radius:12px;padding:20px;text-align:center}',
      '.sj-intro-card .sj-count{font-size:2rem;font-weight:700;color:var(--primary);margin-bottom:4px}',
      '.sj-intro-card h3{font-size:1.1rem;color:var(--primary);margin:0 0 8px}',
      '.sj-intro-card p{font-size:.85rem;color:var(--text-dark);line-height:1.7;margin:0}',
      '.sj-tech-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:16px}',
      '.sj-tech-card{background:var(--warm-cream);border-radius:12px;padding:24px}',
      '.sj-tech-card h3{font-size:1.2rem;color:var(--primary);margin:0 0 8px;font-family:"Noto Serif SC",serif}',
      '.sj-tech-card h3 span{display:block;font-size:.8rem;font-weight:400;color:var(--secondary);font-family:"Playfair Display",serif;font-style:italic;margin-top:2px}',
      '.sj-tech-card p{font-size:.88rem;color:var(--text-dark);line-height:1.8;margin:0}',
      '.sj-poem-card{background:#fff;border-radius:16px;margin-bottom:20px;border:1px solid var(--border);box-shadow:var(--shadow);overflow:hidden}',
      '.sj-poem-header{padding:24px 32px 0;display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}',
      '.sj-poem-num{font-size:.8rem;color:var(--accent);font-weight:600;font-family:"Noto Sans SC",sans-serif}',
      '.sj-poem-title{font-size:1.4rem;color:var(--primary);font-weight:700;font-family:"Noto Serif SC",serif}',
      '.sj-poem-title-en{font-size:.9rem;color:var(--secondary);font-style:italic;font-family:"Playfair Display","Lora",serif}',
      '.sj-poem-section{font-size:.8rem;color:var(--text-light);font-family:"Noto Sans SC",sans-serif;margin-left:auto}',
      '.sj-poem-body{padding:20px 32px 24px;display:grid;grid-template-columns:1fr 1fr;gap:24px}',
      '.sj-original{background:var(--warm-cream);border-radius:12px;padding:24px;border-left:4px solid var(--primary)}',
      '.sj-original h4{font-size:.85rem;color:var(--primary);margin:0 0 10px;font-family:"Noto Sans SC",sans-serif}',
      '.sj-original .sj-text{font-size:.95rem;font-family:"Noto Serif SC",serif;line-height:2.3;white-space:pre-line}',
      '.sj-modern{background:rgba(196,163,90,.06);border-radius:12px;padding:24px;border-left:4px solid var(--accent)}',
      '.sj-modern h4{font-size:.85rem;color:var(--accent);margin:0 0 10px;font-family:"Noto Sans SC",sans-serif}',
      '.sj-modern .sj-text{font-size:.93rem;font-family:"Noto Serif SC",serif;line-height:2.1;white-space:pre-line;color:var(--text-dark)}',
      '.sj-translation{background:rgba(74,93,74,.04);border-radius:12px;padding:24px;border-left:4px solid var(--secondary);margin-top:16px}',
      '.sj-translation h4{font-size:.85rem;color:var(--secondary);margin:0 0 10px;font-family:"Noto Sans SC",sans-serif}',
      '.sj-translation .sj-text{font-size:.9rem;font-family:"Lora","Playfair Display",serif;font-style:italic;line-height:2;white-space:pre-line;color:var(--secondary)}',
      '.sj-analysis{margin-top:16px;padding:16px 20px;background:var(--warm-cream);border-radius:10px}',
      '.sj-analysis p{font-size:.85rem;line-height:1.9;color:var(--text-dark);margin:0 0 8px;font-family:"Noto Sans SC",sans-serif}',
      '.sj-analysis p.en{font-size:.82rem;font-family:"Lora",serif;font-style:italic;color:var(--text-light);margin:0}',
      '.sj-quote{text-align:center;padding:40px 20px;font-family:"Noto Serif SC",serif;font-size:1.3rem;color:var(--primary);line-height:2.2}',
      '.sj-quote span{color:var(--accent);font-size:.85rem;display:block;margin-top:10px}',
      'body[data-theme="dark"] .sj-card{background:#16213e}',
      'body[data-theme="dark"] .sj-poem-card{background:#16213e}',
      'body[data-theme="dark"] .sj-original{background:#1a1a2e}',
      'body[data-theme="dark"] .sj-modern{background:rgba(196,163,90,.08)}',
      'body[data-theme="dark"] .sj-translation{background:rgba(107,158,117,.06)}',
      'body[data-theme="dark"] .sj-analysis{background:#1a1a2e}',
      'body[data-theme="dark"] .sj-intro-card{background:#1a1a2e}',
      'body[data-theme="dark"] .sj-tech-card{background:#1a1a2e}',
      '@media (max-width:768px){.sj-hero h1{font-size:1.6rem}.sj-card{padding:20px}.sj-intro-grid,.sj-tech-grid{grid-template-columns:1fr}.sj-poem-body{grid-template-columns:1fr}.sj-poem-header{padding:16px 20px 0}.sj-poem-body,.sj-original,.sj-modern,.sj-translation{padding:16px}}'
    ].join('\n');
    window.Gulun.injectStyles('gulun-shijing-styles', css);
  }

  /* ==================================================================
     渲染函数
     ================================================================== */
  function renderIntro() {
    var html = '';
    html += '<div class="sj-card">';
    html += '<h2>📜 诗经 — 中国诗歌之源</h2>';
    html += '<p>《诗经》是中国最早的诗歌总集，收录了从西周初年（约公元前11世纪）到春秋中叶（约公元前6世纪）跨度约五百年的305篇诗歌。它原本只称《诗》，汉武帝"罢黜百家，独尊儒术"后被尊为《诗经》，列为儒家"五经"之首。</p>';
    html += '<p>《诗经》不仅是文学经典，更是了解先秦社会、政治、礼仪、民俗的百科全书。孔子说："不学《诗》，无以言。"又说："《诗》三百，一言以蔽之，曰\'思无邪\'。"——305首诗的核心，就是真诚无邪的心灵。</p>';
    html += '</div>';

    html += '<div class="sj-card">';
    html += '<h2>🏷️ 风 · 雅 · 颂</h2>';
    html += '<p>《诗经》按音乐性质分为三大部分，是中国最早的诗歌分类体系：</p>';
    html += '<div class="sj-intro-grid">';
    SHIJING_STRUCTURE.forEach(function(s) {
      html += '<div class="sj-intro-card">';
      html += '<div class="sj-count">' + escHtml(s.count) + '</div>';
      html += '<h3>' + escHtml(s.name) + ' <span style="font-size:.75rem;color:var(--text-light)">' + escHtml(s.nameEn) + '</span></h3>';
      html += '<p>' + escHtml(s.desc) + '</p>';
      html += '<p style="font-size:.8rem;color:var(--secondary);margin-top:6px;font-style:italic">' + escHtml(s.descEn) + '</p>';
      html += '</div>';
    });
    html += '</div></div>';

    html += '<div class="sj-card">';
    html += '<h2>🖌️ 赋 · 比 · 兴</h2>';
    html += '<p>《诗经》创造了中国诗歌最核心的三种表现手法——赋、比、兴。这三者构成了中国诗歌意象思维的基本框架，影响了后世三千年的诗歌创作：</p>';
    html += '<div class="sj-tech-grid">';
    SHIJING_TECHNIQUES.forEach(function(t) {
      html += '<div class="sj-tech-card">';
      html += '<h3>' + escHtml(t.name) + '<span>' + escHtml(t.nameEn) + '</span></h3>';
      html += '<p>' + escHtml(t.desc) + '</p>';
      html += '</div>';
    });
    html += '</div></div>';

    html += '<div class="sj-quote">';
    html += '"诗者，志之所之也。在心为志，发言为诗。"<br>';
    html += '"情动于中而形于言，言之不足，故嗟叹之；嗟叹之不足，故永歌之；永歌之不足，不知手之舞之、足之蹈之也。"';
    html += '<span>— 《毛诗序》</span></div>';

    return html;
  }

  function renderPoems() {
    var html = '<div class="sj-card"><h2>📖 精选十二首</h2>';
    html += '<p>从305首中精选12首最具代表性的诗篇，涵盖风、雅两部分，包含爱情、战争、宴饮、讽刺、怀古等题材。每首附原文、白话译文、英文翻译和赏析。</p></div>';

    SHIJING_POEMS.forEach(function(poem, idx) {
      html += '<div class="sj-poem-card">';
      html += '<div class="sj-poem-header">';
      html += '<span class="sj-poem-num">' + String(idx + 1).padStart(2, '0') + '</span>';
      html += '<span class="sj-poem-title">《' + escHtml(poem.title) + '》</span>';
      html += '<span class="sj-poem-title-en">' + escHtml(poem.titleEn) + '</span>';
      html += '<span class="sj-poem-section">📍 ' + escHtml(poem.section) + '</span>';
      html += '</div>';

      html += '<div class="sj-poem-body">';
      html += '<div class="sj-original"><h4>📜 原文 Original</h4><div class="sj-text">' + escHtml(poem.original) + '</div></div>';
      html += '<div class="sj-modern"><h4>📝 白话 Modern Chinese</h4><div class="sj-text">' + escHtml(poem.modern) + '</div></div>';
      html += '</div>';

      html += '<div style="padding:0 32px">';
      html += '<div class="sj-translation"><h4>🌏 英译 English Translation</h4><div class="sj-text">' + escHtml(poem.translation).replace(/\n/g, '<br>') + '</div></div>';
      html += '<div class="sj-analysis">';
      html += '<p>💬 ' + escHtml(poem.analysis) + '</p>';
      html += '<p class="en">🇬🇧 ' + escHtml(poem.analysisEn) + '</p>';
      html += '</div></div>';

      html += '</div>';
    });

    return html;
  }

  /* ==================================================================
     主渲染函数
     ================================================================== */
  window.renderShijing = function() {
    injectStyles();

    var app = document.getElementById('app');
    app.innerHTML = '';

    app.appendChild(window.Gulun.Nav('shijing'));
    app.appendChild(createMain());
    app.appendChild(window.Gulun.Footer());
  };

  function createMain() {
    var main = document.createElement('div');
    main.className = 'sj-section';
    main.innerHTML = '<div class="sj-hero">'
      + '<h1>📜 诗经<br><span>The Book of Songs</span></h1>'
      + '<p>中国最早的诗歌总集 · 305篇 · 风雅颂 · 赋比兴 · 跨越五百年</p>'
      + '</div>'
      + renderIntro()
      + renderPoems();
    return main;
  }

  /* ==================================================================
     导航 & 页脚
     ================================================================== */
  function createNav() {
    var nav = document.createElement('nav');
    nav.className = 'nav';
    nav.innerHTML = '<div class="nav-inner">'
      + '<a href="#home" class="nav-brand">诂论<sup>Gulun</sup></a>'
      + '<a href="#immersion" class="nav-immersion-link" title="沉浸式诗词体验">✨ 诗境</a>'
      + '<ul class="nav-links">'
      + '<li><a href="#home">诗海寻珍</a></li>'
      + '<li><a href="#ai-generator">AI赋诗</a></li>'
      + '<li><a href="#shijing" class="active">📜 诗经</a></li>'
      + '<li><a href="#couplet">楹联</a></li>'
      + '<li><a href="#poet-map">诗人行迹</a></li>'
      + '<li><a href="#poet-network">诗云星图</a></li>'
      + '<li><a href="#poetry-history">诗词源流</a></li>'
      + '<li><a href="#modern-poetry">诗律新声</a></li>'
      + '<li><a href="#community">诗词社区</a></li>'
      + '<li><a href="#about">关于诂论</a></li>'
      + '</ul>'
      + '<button class="theme-toggle" id="sj-theme-toggle" title="切换暗色模式">🌙</button>'
      + '</div>';

    setTimeout(function() {
      var btn = document.getElementById('sj-theme-toggle');
      if (!btn) return;
      var isDark = document.body.getAttribute('data-theme') === 'dark';
      btn.textContent = isDark ? '☀️' : '🌙';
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
      + '<li><a href="#shijing">诗经</a></li>'
      + '<li><a href="#couplet">楹联</a></li>'
      + '<li><a href="#poet-map">诗人行迹</a></li>'
      + '<li><a href="#poet-network">诗云星图</a></li>'
      + '<li><a href="#poetry-history">诗词源流</a></li>'
      + '<li><a href="#modern-poetry">诗律新声</a></li>'
      + '<li><a href="#community">诗词社区</a></li>'
      + '<li><a href="#about">关于诂论</a></li>'
      + '</ul>'
      + '<p class="footer-copy">© 2026 诂论 Gulun · 以詩为橋 · 詩經——中国詩歌之源</p>';
    return f;
  }

})();
