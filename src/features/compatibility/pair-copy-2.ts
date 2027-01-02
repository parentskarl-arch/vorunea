import type { PairCopy } from "./pair-copy-1";

/**
 * Part 2: Gemini × 8, Cancer × 8, Leo × 6.
 * Sun-sign pairings are a cultural lens, never a forecast or a compatibility verdict.
 */
export const PAIR_COPY_2: Record<string, Record<"en" | "zh", PairCopy>> = {
  "gemini-leo": {
    en: {
      title: "Gemini & Leo Compatibility: Stories Told Out Loud | Vorunea",
      description: "One has the lines, the other has the stage. See how wit and warmth amplify each other, where applause and attention compete, and how to share the spotlight easily.",
      click: "Gemini notices the odd detail and can say it three ways; Leo gives that observation presence and an audience. Social plans, creative projects and long dinners come alive quickly, and neither has to carry the room alone.",
      friction: "Both like being interesting, and Leo especially likes being appreciated for it. Gemini may change the subject or pivot to a new idea just as Leo settles into a moment; Leo's need for admiration can feel larger than Gemini's appetite for sincerity without fuss.",
      practice: "Give each person one turn to tell the story fully before anyone adds a twist, and make a habit of crediting the other by name in front of friends.",
    },
    zh: {
      title: "双子座与狮子座配对：把故事讲得响亮 | Vorunea",
      description: "一个有台词，一个有舞台。看机敏与热忱怎样互相放大、掌声与注意力在哪儿争抢，以及怎样自然地把光分给彼此。",
      click: "双子能捕捉到古怪的细节、还能换三种说法讲出来，狮子则给这份观察加上气场和台下的人。聚会、创作和一顿长饭都很容易热起来，谁都不必独自撑全场。",
      friction: "两个人都想显得有意思，狮子尤其希望这份用心被看见。双子常在最投入的时刻换话题或拐向新点子，狮子则可能把「被欣赏」要得更明确，而双子未必习惯那么郑重地捧场。",
      practice: "约定一个人把故事完整讲完、另一个人再接话补充；当着朋友的面，养成点名肯定对方的习惯。",
    },
  },
  "gemini-virgo": {
    en: {
      title: "Gemini & Virgo Compatibility: Ideas Beside Editing | Vorunea",
      description: "Both ruled by Mercury, one broadcasting and one refining. Explore how range and precision make a strong team, where 'just a thought' irritates, and how to talk without grading each other.",
      click: "Gemini generates possibilities at speed; Virgo tests which ones hold up and turns the best into a working plan. Conversations can cover a lot of ground without losing the thread, provided both roles are welcome.",
      friction: "Gemini thinks out loud and treats a half-formed idea as an invitation; Virgo hears the same idea as a proposal to be checked. A casual remark can get audited, and Virgo's corrections can feel like a verdict on Gemini's mind.",
      practice: "Label the mode before speaking — 'brainstorming, no fixes yet' or 'review mode, please be strict' — so neither side is criticised for doing what was asked.",
    },
    zh: {
      title: "双子座与处女座配对：点子与打磨同桌 | Vorunea",
      description: "同由水星守护，一个发散、一个收口。看广度与严谨怎样组成好搭档、哪句「随便想想」容易惹毛人，以及怎样聊天不互相打分。",
      click: "双子飞快地铺开各种可能，处女座负责筛出真站得住的，再把最好的那一个做成可执行方案。只要两个位置都被允许，话题能铺得很宽，又不至于散掉。",
      friction: "双子习惯边说边想，把没成形的念头当邀请；处女座却会把它当成待审的提案。随口一句容易被逐条核对，而处女座的修改又像是在给双子的头脑打分。",
      practice: "开口前先报模式：「先头脑风暴，别挑错」或「进入审阅，请尽管严格」，这样谁都不会因为按规矩做事而被嫌弃。",
    },
  },
  "gemini-libra": {
    en: {
      title: "Gemini & Libra Compatibility: A Conversation That Keeps Opening | Vorunea",
      description: "Two air signs who love exchange, nuance and good company. Read the easy sociability here, where endless options can delay a decision, and how to turn a great chat into one concrete choice.",
      click: "Rarely is there a shortage of things to talk about, and both know how to make the other feel interesting. Gemini brings range and speed; Libra brings proportion and an ear for how every option lands on people.",
      friction: "Both are comfortable staying in the realm of possibilities. A decision can be discussed from six angles and still be left open, with indecision disguised as open-mindedness and lightness masking an unspoken preference.",
      practice: "After exploring the options, each writes down one preference privately, then compares the two lists and picks a single next step.",
    },
    zh: {
      title: "双子座与天秤座配对：一场不断打开的聊天 | Vorunea",
      description: "两个风象，都爱交流、分寸与好陪聊。看这份轻松、选项太多如何拖住决定，以及怎样把一次好对话落成一个具体选择。",
      click: "永远有话可说，也都擅长让对方觉得自己有意思。双子带来广度与速度，天秤带来比例感和对「每种选择落在谁身上」的体察，一起待着既松弛又有内容。",
      friction: "两个人都自在地停在「还可以再看看」里：一个决定能从六个角度聊过，却仍没有落点；犹豫会披着「开放」的外衣，轻快底下也可能藏着没说出口的偏好。",
      practice: "把选项摊开之后，各自先私下写下一个真实偏好，再对照两张纸，共同定出下一步只做哪一件。",
    },
  },
  "gemini-scorpio": {
    en: {
      title: "Gemini & Scorpio Compatibility: Surface Play and Hidden Depths | Vorunea",
      description: "One skims lightly across many topics, one wants one truth examined completely. See how curiosity and intensity can draw together, where trust is tested, and what honesty without probing looks like.",
      click: "Scorpio is often intrigued by a mind that refuses to be pinned down, while Gemini finds a seriousness here that cuts through the noise. Conversations can move from jokes to the things nobody else is willing to ask.",
      friction: "Gemini treats a question as a game of ideas; Scorpio treats it as a test of loyalty. Casual flirting or changing the subject can read as evasiveness, while Scorpio's intensity can feel like an interrogation.",
      practice: "Agree on a simple signal for 'this is just talk' versus 'this matters to me', and let Scorpio ask directly rather than testing.",
    },
    zh: {
      title: "双子座与天蝎座配对：轻掠水面与深潜到底 | Vorunea",
      description: "一个轻巧地掠过许多话题，一个非要把一个真相看透。看好奇与浓度怎样彼此吸引、信任在哪儿被试探，以及不盘问的诚实长什么样。",
      click: "天蝎常被一颗不肯被轻易归类的脑子吸引，双子则在这里遇到一种能穿过热闹的认真。聊着聊着，玩笑就可能拐到别人都不敢提的问题上，反而比闲谈更有分量。",
      friction: "双子把提问当思路游戏，天蝎却容易把它当成忠诚测试；随口一撩或换话题可能被读成回避，天蝎的浓度又可能让双子觉得像被审问。",
      practice: "约好一个简单信号，区分「这只是随便聊」和「这件事我是认真的」；也让天蝎直接问，不必用试探代替开口。",
    },
  },
  "gemini-sagittarius": {
    en: {
      title: "Gemini & Sagittarius Compatibility: Curiosity With a Compass | Vorunea",
      description: "Two signs that follow questions wherever they lead. Explore their restless shared energy, why projects multiply, and how to turn a wide conversation into one finished thing.",
      click: "The range here is exhilarating: books, trips, arguments, plans for a different life. Gemini supplies the questions and the wordplay; Sagittarius supplies the conviction to actually go and see.",
      friction: "Both are fluent in beginnings and allergic to paperwork. A dozen threads stay open at once, and when one person wants to commit, the other may already be mentally packing for the next chapter.",
      practice: "Keep a shared 'one active project' list — everything else goes on a parking shelf — and close one item before pulling another down.",
    },
    zh: {
      title: "双子座与射手座配对：带着罗盘的好奇 | Vorunea",
      description: "两个都跟着问题往前走的星座。看这份不安分的共同能量、项目为何越开越多，以及怎样把一次聊得很宽的闲谈收成一件做完的事。",
      click: "广度本身就让人兴奋：书、远行、争论、换一种活法的设想，什么都能聊。双子给问题与机锋，射手给「真去看看」的笃定，一搭起来很少有无聊的时刻。",
      friction: "两个人都擅长开头、都不爱琐碎收尾：十几条线同时开着，一方想定下来时，另一方可能已经在心里收拾去下一章的行李了。",
      practice: "共用一个「当前只做一个」的清单，其余先放进暂存架；每完成一件，才允许从架子上取下一件。",
    },
  },
  "gemini-capricorn": {
    en: {
      title: "Gemini & Capricorn Compatibility: Light Ideas, Serious Structure | Vorunea",
      description: "Quick Mercury mind meets long-game Saturn discipline. Read how fluency and endurance can balance, where tone and priorities diverge, and how to plan without killing the fun.",
      click: "Gemini makes the heavy parts of a long plan feel lighter and easier to talk about; Capricorn gives Gemini's many ideas a realistic order and a deadline. One keeps the air moving, the other keeps the ground solid.",
      friction: "Gemini may feel judged for being 'too scattered', while Capricorn may feel their careful work is being treated casually. Play and rest can be hard to justify when one measures time by output and the other by interest.",
      practice: "Give every serious plan a small playful component, and give every spontaneous idea one concrete, non-negotiable next step.",
    },
    zh: {
      title: "双子座与摩羯座配对：轻盈念头与长线结构 | Vorunea",
      description: "飞快的水星头脑遇上土星的长线自律。看灵动与耐力怎么互补、语气和优先序在哪儿分岔，以及怎样做计划而不扫兴。",
      click: "双子让漫长计划里沉闷的部分变得好聊、好入手，摩羯则给双子满天的想法排出先后和期限。一个负责让空气流动，一个负责让脚下踩实。",
      friction: "双子容易觉得「太散」被评判，摩羯容易觉得自己的认真被轻描淡写。一个按产出来衡量时间，一个按兴趣来衡量，玩和休息就常常难以被双方同时认可。",
      practice: "给每份严肃计划配一小块好玩的成分，也给每个即兴念头配一个明确、不可省略的下一步。",
    },
  },
  "gemini-aquarius": {
    en: {
      title: "Gemini & Aquarius Compatibility: Two Minds Off the Grid | Vorunea",
      description: "Air signs who like unusual questions and unscripted conversation. See the intellectual ease here, where emotional warmth can get misplaced, and how to stay human alongside the big ideas.",
      click: "Topics jump from tech to ethics to a strange film at midnight, and neither needs the other to agree. Both respect independence, so the connection has room to breathe without constant reassurance.",
      friction: "It is easy to stay in the head. A feeling may get analysed instead of held, and both can prefer cleverness to the plain sentence 'I missed you'. Detachment can quietly become the default even when it is not what either wants.",
      practice: "Once a conversation has covered the interesting theories, ask one direct, un clever question about how the other person actually is today.",
    },
    zh: {
      title: "双子座与水瓶座配对：两张不按常理出牌的脑子 | Vorunea",
      description: "两个风象，都爱冷门问题和即兴对谈。看这份脑力上的自在、温度容易放错在哪儿，以及怎样在宏大想法之外留住人味。",
      click: "话题从技术跳到伦理再跳到午夜一部怪电影，谁都不必逼对方同意。两人都尊重独立，关系里留得出呼吸的余地，不太需要反复确认才安心。",
      friction: "太容易一直待在头脑里：一份情绪常被分析而不是被接住，两个人都可能更擅长一句俏皮话，而不是朴素的「今天有点想你」。疏离不知不觉成了默认，其实并非谁真的想要。",
      practice: "把有意思的理论聊够了之后，再问一句不耍机锋的直白问题：今天你实际过得怎么样？",
    },
  },
  "gemini-pisces": {
    en: {
      title: "Gemini & Pisces Compatibility: Words and Mood, Side by Side | Vorunea",
      description: "Air and water: one names things quickly, one feels them deeply. Explore the imagination they share, where tone and clarity pull apart, and how to listen in both registers.",
      click: "Gemini gives Pisces language for feelings that arrive before words; Pisces gives Gemini a reason to slow down and notice what a sentence does to the room. Stories, music and long talks come easily.",
      friction: "Gemini may treat a heavy feeling as something to explain or lighten; Pisces may hear that as being skipped over. Conversely, Pisces's mood shifts can feel unreadable to someone who prefers things said plainly.",
      practice: "Ask whether the moment calls for words or company — and let silence be an acceptable answer without either person trying to fix it.",
    },
    zh: {
      title: "双子座与双鱼座配对：语言与心绪并肩 | Vorunea",
      description: "风象与水象：一个飞快给事物命名，一个先整个浸进去。看共享的想象力、直白与氛围在哪儿拉开，以及怎样用两种频道去听。",
      click: "双鱼的感受常常先于词语到达，双子正好替它找到说法；双鱼也让双子愿意慢半拍，留意一句话落在空气里变成了什么。讲故事、听音乐、聊到深夜都很自然。",
      friction: "双子容易把沉重情绪当成需要解释或轻松化的问题，双鱼却可能觉得被轻轻略过；反过来，双鱼的情绪起伏，对习惯「有话直说」的双子又显得难以读懂。",
      practice: "先问一句「这会儿是想聊聊，还是只想有人陪着」，并允许沉默就是答案，谁都不必急着把它修好。",
    },
  },
  "cancer-leo": {
    en: {
      title: "Cancer & Leo Compatibility: Warmth in Private and in Public | Vorunea",
      description: "Water and fire, next door: one guards the inner circle, one lights the room. Read how shelter and generosity meet, where pride and sensitivity cross, and how to make appreciation feel safe.",
      click: "Leo makes Cancer feel proudly seen; Cancer gives Leo the loyal, behind-the-scenes belonging that applause cannot provide. Together they build a home and a social life with real warmth in both.",
      friction: "Leo may be generous in public and unaware of a quiet need at home; Cancer may read a missed gesture as not being valued. When hurt, Cancer hints and Leo withdraws into pride, so the actual issue can stay unnamed.",
      practice: "Give appreciation in the form the other actually receives it — a direct, specific sentence for Cancer, and a sincere, unhurried moment of attention for Leo.",
    },
    zh: {
      title: "巨蟹座与狮子座配对：私下与公开两种温度 | Vorunea",
      description: "相邻的水象与火象：一个守着内圈，一个照亮全场。看庇护与大方怎样相接、自尊与敏感在哪儿相撞，以及怎样让肯定变得安心。",
      click: "狮子让巨蟹有被郑重看见的骄傲，巨蟹则给狮子一份掌声给不了的、幕后有人站定的归属感。两个人能把家和外面的热闹都过出实实在在的温度。",
      friction: "狮子在外大方，却可能漏掉家里一个安静的期待；巨蟹会把一次没被接住的瞬间读成「不被看重」。受伤时巨蟹用暗示，狮子端起自尊，真正的事反而一直没被点名。",
      practice: "按对方真正收得到的方式给肯定：给巨蟹一句具体、直白的「我看见了你做了什么」，给狮子一段不被打断、认真注视的时间。",
    },
  },
  "cancer-virgo": {
    en: {
      title: "Cancer & Virgo Compatibility: Care With a Method | Vorunea",
      description: "Both notice what others miss, one through feeling and one through detail. Explore their quiet attentiveness, where worry can masquerade as helpfulness, and how to say needs without editing them.",
      click: "Cancer senses what someone needs emotionally; Virgo turns that into practical help that actually arrives on time. A shared home or team runs smoothly because both are watching the small things.",
      friction: "Virgo may offer a fix where Cancer wanted comfort, and Cancer may experience practical advice as a verdict on their feelings. Both can also quietly carry more than their share rather than ask directly.",
      practice: "Before helping, ask: 'Do you want me to listen, to hold this with you, or to solve it?' And answer honestly yourself when the question comes back.",
    },
    zh: {
      title: "巨蟹座与处女座配对：有章法的照顾 | Vorunea",
      description: "两个都看得见别人漏掉的细节，一个靠感受，一个靠条理。看这份安静的体贴、操心何时伪装成帮忙，以及怎样不修饰地说出需要。",
      click: "巨蟹先察觉对方心里缺什么，处女座把它变成准时到位的具体帮助。一起过日子或共事都省心，因为两个人都在替彼此看着那些容易被忽略的小处。",
      friction: "巨蟹想被陪着时，处女座可能递来一套解决方案；巨蟹又容易把务实建议听成「你这份情绪不对」。两个人都还可能默默多扛一些，而不肯先开口要。",
      practice: "伸手之前先问一句：「你是想我听你说、陪你待着，还是想一起想办法？」轮到自己被问时，也照实回答。",
    },
  },
  "cancer-libra": {
    en: {
      title: "Cancer & Libra Compatibility: A Gentle Sense of Home | Vorunea",
      description: "One brings emotional shelter, one brings grace and proportion. See how belonging and fairness support each other, where conflict gets softened too much, and how to keep the air honest.",
      click: "Libra knows how to make Cancer feel welcome in the world; Cancer gives Libra a relationship where they do not have to keep performing diplomacy. Both value a considered, pleasant space and a conversation that repairs rather than wins.",
      friction: "Both prefer smoothness to a blunt clash, so a real grievance can be wrapped in so much tact that nobody names it. Cancer may wait to be understood without asking; Libra may keep balancing the room until their own preference disappears.",
      practice: "Set aside one calm conversation a week for the small thing that was almost left unsaid, with the explicit rule that no one has to make it comfortable for the other.",
    },
    zh: {
      title: "巨蟹座与天秤座配对：温和的归属感 | Vorunea",
      description: "一个给情绪上的屋檐，一个给体面与分寸。看亲密与公平怎样互相托住、冲突被磨得太软时发生什么，以及怎样让空气保持诚实。",
      click: "天秤懂得让巨蟹在外面的世界里也觉得被接纳，巨蟹则给天秤一段不必一直扮演调停者的关系。两人都看重妥帖的空间和能修复而非分胜负的对话。",
      friction: "两个人都更爱平和而不是硬碰硬，于是一点真实的不满常被礼貌裹得太厚，最后谁也没点破。巨蟹等着被懂却不开口，天秤则一直顾着平衡全场，把自己的偏好悄悄弄丢了。",
      practice: "每周留一次平静谈话，专门说那件「差点就算了」的小事，并先约定：这一会儿谁都不必替对方把话说得舒服。",
    },
  },
  "cancer-scorpio": {
    en: {
      title: "Cancer & Scorpio Compatibility: Two Deep Waters | Vorunea",
      description: "Water signs who understand loyalty without needing it explained. Explore the intimacy here, where old memory and suspicion can echo, and how to keep depth from becoming a closed circle.",
      click: "Both take attachment seriously and read emotional undercurrents quickly. There is a rare ease with silence, memory and unspoken devotion — less performance, more actual presence.",
      friction: "Neither forgets easily, and both can protect themselves by retreating instead of asking. Cancer's indirect hint and Scorpio's quiet test can feed each other, turning a small uncertainty into a long stretch of guarded silence.",
      practice: "When something feels off, trade the hint and the test for one plain sentence about what you noticed and what you actually need.",
    },
    zh: {
      title: "巨蟹座与天蝎座配对：两片深水 | Vorunea",
      description: "两个水象，不必解释就懂什么叫忠诚。看这份亲密、旧记忆与疑虑如何回响，以及怎样不让深度变成一个封闭的圈。",
      click: "两个人都把牵挂在心里放得很重，也都能很快读出情绪的暗流。沉默、记忆与不用宣告的守候在这里格外自在：少了表演，多了真实的在场。",
      friction: "谁都不太容易忘，也都习惯用后退而非提问来保护自己。巨蟹的暗示和天蝎的静默试探会互相喂养，一点不确定就可能拉成很长一段各自设防的沉默。",
      practice: "一旦觉得哪里不对，把暗示和试探都换成一句明白话：我注意到了什么，以及我实际需要什么。",
    },
  },
  "cancer-sagittarius": {
    en: {
      title: "Cancer & Sagittarius Compatibility: Home Base and Open Road | Vorunea",
      description: "One builds a nest, one needs the horizon. Read how care and freedom can travel together, where belonging starts to feel like a limit, and how to leave without loosening the tie.",
      click: "Sagittarius brings stories and air from outside; Cancer makes the return feel like coming home rather than checking in. At their best, one gives the other a reason to explore and a place to land.",
      friction: "Cancer may hear a need for space as distance; Sagittarius may hear a request for reassurance as being tied down. The conversation is often about how closeness is measured, not how much love is there.",
      practice: "Agree in advance on a simple rhythm — a set time together, a set time apart — and send one small, specific sign of connection while away.",
    },
    zh: {
      title: "巨蟹座与射手座配对：屋檐与远路 | Vorunea",
      description: "一个筑巢，一个需要地平线。看照顾与自由怎样同行、归属感何时像束缚，以及怎样出门而不把关系放松。",
      click: "射手从外面带回见闻与风，巨蟹让每一次回来都像到家，而不是办个报到手续。配合得好时，一方给了另一方出发的理由，也给了落地的归处。",
      friction: "巨蟹容易把「需要空间」听成「在疏远」，射手容易把「想被确认」听成「被拴住」。谈的常常不是爱有多少，而是亲密该用什么尺度来量。",
      practice: "事先约好简单的节奏：固定的共处时间、固定的独处时间，出门在外时再给一个具体而轻的小信号，让彼此知道还在。",
    },
  },
  "cancer-capricorn": {
    en: {
      title: "Cancer & Capricorn Compatibility: Shelter and Ambition | Vorunea",
      description: "Opposite signs on the same axis: one guards the home, one climbs the long ladder. See how tenderness and responsibility can carry each other, where duty crowds out warmth, and how to share the load.",
      click: "Capricorn's steadiness gives Cancer a rare sense of structural safety; Cancer's care makes Capricorn's long climb feel like it is for someone, not just toward a target. Both understand showing up over speeches.",
      friction: "Capricorn can stay in provider-and-plan mode when what is needed is simply comfort; Cancer can hold back a request out of fear of adding to the pressure. Each may quietly believe they are carrying more.",
      practice: "Once a week, set ambition aside for an evening and ask each other one question about how the other is actually feeling, not what they are building.",
    },
    zh: {
      title: "巨蟹座与摩羯座配对：屋檐与长梯 | Vorunea",
      description: "同轴相对：一个守家，一个爬长梯。看温柔与责任怎样互相托住、担子何时挤掉温度，以及分量该怎么分。",
      click: "摩羯的稳给巨蟹一种少见的结构性安心，巨蟹的照顾又让摩羯的长线攀登像是为了某个人，而不只是冲着一个指标。两个人都更信「在场」，不太信漂亮话。",
      friction: "明明需要安慰时，摩羯可能还停在「解决问题、挑起责任」的模式里；巨蟹又怕再添压力，把请求咽回去。各自都可能默默觉得，自己扛得更重一些。",
      practice: "每周留一个晚上把目标和计划放一边，只问对方一个关于「最近过得怎么样」的问题，不问进展。",
    },
  },
  "cancer-aquarius": {
    en: {
      title: "Cancer & Aquarius Compatibility: Belonging and Independence | Vorunea",
      description: "Opposite signs with opposite instincts for closeness. Explore how a home and a wider world can coexist, where warmth reads as pressure, and how to keep the bond without losing yourself.",
      click: "Aquarius opens a window onto ideas, communities and possibilities Cancer might not seek alone; Cancer gives Aquarius a relationship that does not require constant explanation to feel safe. Their difference can be genuinely useful.",
      friction: "Cancer wants emotional proximity and predictable reassurance; Aquarius needs room, variety and a certain detachment to breathe. One may feel abandoned, the other smothered, while both are only asking for a workable distance.",
      practice: "Name the exact amount of contact and solitude that feels right to each, and treat it as a practical arrangement rather than a measure of affection.",
    },
    zh: {
      title: "巨蟹座与水瓶座配对：归属与独立 | Vorunea",
      description: "相对的两个星座，对「亲近」的本能正好相反。看家与更大的世界怎样共存、温度何时被读成压力，以及怎样不丢自己地维系关系。",
      click: "水瓶替巨蟹打开想法、社群与未曾想过的可能，巨蟹则给水瓶一段不必时时解释也安心的关系。这份差异用好了，真能互相补到对方够不到的地方。",
      friction: "巨蟹要的是情绪上的贴近与可预期的确认，水瓶需要留白、变化和一点抽离才喘得过气。一个容易觉得被撂下，另一个容易觉得被裹紧，其实双方只是在找合适的距离。",
      practice: "把各自舒服的联络频率和独处时间具体说出来，当成一份实际安排来商量，而不是拿它衡量感情深浅。",
    },
  },
  "cancer-pisces": {
    en: {
      title: "Cancer & Pisces Compatibility: A Quiet Emotional Weather | Vorunea",
      description: "Two water signs who speak in tone, memory and intuition. Read the deep gentleness here, where moods can amplify each other, and how to keep care from becoming a shared fog.",
      click: "Very little has to be spelled out. Both are attentive to the unspoken, forgiving of a bad day, and willing to make a space feel like shelter. The connection can feel unusually unguarded.",
      friction: "When one is low, the other tends to absorb it, so a single mood can fill the whole room. Neither is fond of blunt boundaries, and 'I am fine' may be said by both while neither is.",
      practice: "Keep one small anchor in the day that belongs to reality — a walk, a meal, a fixed bedtime — and check in with a simple 1-to-5 feeling number instead of 'I'm fine'.",
    },
    zh: {
      title: "巨蟹座与双鱼座配对：安静的情绪气候 | Vorunea",
      description: "两个水象，靠语气、记忆和直觉说话。看这份温柔、心绪怎样互相放大，以及怎样不让照顾变成一团共同的雾。",
      click: "许多话不必讲透就能被接住。两个人都对没说出口的部分敏感，也愿意给彼此留一处遮风的地方；相处里那种不用一直设防的松弛很难得。",
      friction: "一方低落，另一方容易整个吸进去，一个人的心情很快变成满屋子的天气。谁都不太爱划硬边界，两个人都可能说着「我没事」，而其实都有事。",
      practice: "给一天留一个回到现实的小锚点：一顿饭、一段散步、一个固定睡觉时间；问感受时改用「一到五分」，替代那句「我还好」。",
    },
  },
  "leo-virgo": {
    en: {
      title: "Leo & Virgo Compatibility: The Stage and the Craft | Vorunea",
      description: "Adjacent signs with contrasting styles: Leo expresses boldly, Virgo perfects quietly. See how applause and precision can build together, where feedback stings, and how to make praise specific.",
      click: "Leo brings the vision and the nerve to present it; Virgo brings the craft that makes the presentation hold up under scrutiny. One gives the work a voice, the other gives the voice something solid to say.",
      friction: "Leo hears a practical note as criticism of their talent; Virgo may feel their careful work is being overlooked in favour of charisma. Correction given casually in public can land much harder than intended.",
      practice: "Give every piece of feedback in private, lead with one specific thing that worked, and let Virgo's standards be admired rather than only relied upon.",
    },
    zh: {
      title: "狮子座与处女座配对：台前与手艺 | Vorunea",
      description: "相邻却风格迥异：狮子大方亮相，处女座安静打磨。看气场与精度怎样一起成事、建议为何容易刺人，以及怎样把赞美说得具体。",
      click: "狮子给愿景和把它亮出来的胆量，处女座给这份亮相经得起细看的底子。一个替作品发声，一个让那声音里真有扎实的内容。",
      friction: "狮子容易把一条务实提醒听成「否定我的才华」，处女座又可能觉得自己的细活被风头盖过。当众随口一句修改，分量往往比说话的人以为的重得多。",
      practice: "所有建议都留到私下说，先点明一件具体做得好的地方；也别忘了把处女座的标准当成一种值得被夸的本事，而不只是默认可用的工具。",
    },
  },
  "leo-libra": {
    en: {
      title: "Leo & Libra Compatibility: Warmth, Grace and Good Company | Vorunea",
      description: "Two signs who enjoy beauty, people and a generous gesture. Explore the social ease here, where the desire to be liked can smooth over a real preference, and how to keep both truths in the room.",
      click: "Both know how to make an occasion feel special, and neither is shy about enjoying it. Leo brings heart and a clear signature; Libra brings tact and an eye for what makes everyone feel included.",
      friction: "Both care about how a choice lands, so a genuine want can get edited out to keep the mood pleasant. Leo may want a decisive yes; Libra may still be weighing how it affects the wider circle.",
      practice: "Separate 'what I actually prefer' from 'what will look good' on paper before deciding together, and treat a clear preference as a gift to the other person.",
    },
    zh: {
      title: "狮子座与天秤座配对：热忱、体面与好相伴 | Vorunea",
      description: "两个都爱美、爱人群、爱一次大方的款待。看这份社交自在、怕扫兴怎样盖掉真实偏好，以及怎样让两句话都留在桌上。",
      click: "两个人都懂得把一场聚会的气氛托起来，也都不掩饰自己享受其中。狮子给真心和鲜明印记，天秤给分寸和让每个人都自在的安排，凑在一起既好看也暖。",
      friction: "双方都在意选择落在不同人身上的感受，于是自己真正想要什么，容易被「这样是否得体」悄悄改掉。狮子想要一个痛快的答复，天秤却还在衡量它对整个圈子的连带影响。",
      practice: "共同决定前，先把「我其实想要什么」和「怎样看起来比较好看」分开写下来；把明确偏好交出去，对对方其实是一种体贴。",
    },
  },
  "leo-scorpio": {
    en: {
      title: "Leo & Scorpio Compatibility: Open Heart, Guarded Depth | Vorunea",
      description: "Fixed fire and fixed water: one gives openly, one tests quietly. Read the pull between presence and privacy, where pride and suspicion meet, and what earns trust on both sides.",
      click: "Leo's warmth can reach a part of Scorpio that rarely expects to be met so directly; Scorpio's loyalty and depth give Leo a bond that feels more substantial than applause. Both are capable of fierce devotion.",
      friction: "Leo wants to be trusted and admired without having to prove it; Scorpio wants evidence before handing over trust. Leo may read the caution as a slight, and Scorpio may read Leo's public ease as not taking the bond seriously.",
      practice: "Let Leo ask plainly for appreciation and let Scorpio say what reassurance looks like to them, rather than waiting for the other to intuit it.",
    },
    zh: {
      title: "狮子座与天蝎座配对：坦荡的心与设防的深 | Vorunea",
      description: "固定火象与固定水象：一个大方给出，一个安静检验。看在场与私密之间的吸引、自尊与疑虑怎么碰上，以及信任两边各要什么。",
      click: "狮子的温度能碰到天蝎很少被如此直接接住的地方；天蝎的忠诚与浓度，又让狮子感到一段比掌声更有分量的关系。两个人都给得起很用力、很认真的投入。",
      friction: "狮子希望不必自证就被信任、被欣赏，天蝎却要看到证据才肯交出信任。狮子容易把这份审慎读成轻慢，天蝎也可能把狮子在人群里的松弛读成「没把这段关系当回事」。",
      practice: "狮子直接说出自己希望被怎样肯定，天蝎也具体讲清「什么会让我安心」，谁都别等对方凭直觉猜中。",
    },
  },
  "leo-sagittarius": {
    en: {
      title: "Leo & Sagittarius Compatibility: Fire With a Wide Sky | Vorunea",
      description: "Two expressive fire signs who love a good story and a bigger horizon. See where their generosity compounds, why grand plans outrun details, and how to let both lead sometimes.",
      click: "Life together rarely feels small. Both are enthusiastic, candid and ready to turn an idea into an adventure. Leo gives the moment heart and presence; Sagittarius gives it movement and a wider frame.",
      friction: "Both like being the one with the better idea. Leo wants the plan to carry their signature; Sagittarius wants the freedom to change it mid-way, and neither is keen on being the person who handles the logistics.",
      practice: "Take turns owning the final call — one month Leo, one month Sagittarius — and assign the unglamorous follow-up explicitly rather than assuming someone else will do it.",
    },
    zh: {
      title: "狮子座与射手座配对：火与一片宽天 | Vorunea",
      description: "两个外放的火象，都爱好故事和大地平线。看大方怎样相互放大、宏大计划为何总跑在细节前，以及怎样轮流掌舵。",
      click: "跟对方在一起很难觉得日子小。两个人都热忱、坦荡，能把一个念头说走就走变成真经历：狮子给场面以温度和分量，射手给它方向与更宽的边框。",
      friction: "两个人都觉得自己那个主意更好：狮子希望计划带上自己的印记，射手则希望半路还能改道；至于订票、核对、收尾这类不闪光的活，谁都不太愿意默认揽下。",
      practice: "轮流拿最终决定权——这个月听狮子，下个月听射手；再明确指派琐碎的落地事项，不靠「总会有人做吧」。",
    },
  },
  "leo-capricorn": {
    en: {
      title: "Leo & Capricorn Compatibility: Generosity Meets Long Game | Vorunea",
      description: "Fixed fire and cardinal earth: one shines now, one builds for years. Explore how pride and ambition can either reinforce or rankle, where recognition matters, and how to share credit cleanly.",
      click: "Capricorn appreciates Leo's courage to be visible; Leo appreciates the solid ground Capricorn builds underneath. Together they have both the spotlight and the structure to sustain what happens after it.",
      friction: "Status and recognition run through both, in different currencies. Leo wants warmth and admiration in the room; Capricorn wants competence and results to be respected. One may feel under-appreciated, the other taken for granted.",
      practice: "Make credit explicit and specific — publicly for Leo's contribution, privately and concretely for Capricorn's behind-the-scenes work.",
    },
    zh: {
      title: "狮子座与摩羯座配对：大方与长线 | Vorunea",
      description: "固定火象与开创土象：一个此刻发光，一个为几年后打底。看自尊与野心是互相抬举还是互相别劲、认可各自要什么，以及功劳怎么分得干净。",
      click: "摩羯欣赏狮子敢站到光下的底气，狮子也看重摩羯在脚下搭出的实底。凑在一起，既有台前的亮相，也有让热闹之后依然站得住的结构。",
      friction: "两个人都看重分量，只是流通的货币不同：狮子要的是当场被欣赏的温度，摩羯要的是能力与结果被认真承认。一个容易觉得「没被捧住」，另一个容易觉得「付出被当成理所当然」。",
      practice: "把肯定说具体、说到位：狮子的贡献当众点名，摩羯在幕后做的那些事则私下讲清它到底托住了什么。",
    },
  },
  "leo-aquarius": {
    en: {
      title: "Leo & Aquarius Compatibility: Centre Stage and the Wider Room | Vorunea",
      description: "Opposite signs: one warms the centre, one questions the whole setup. See how visibility and originality can need each other, where pride meets detachment, and how to disagree without withdrawing.",
      click: "Aquarius keeps Leo's world from becoming only about applause; Leo gives Aquarius's ideas a human warmth and a audience that cares. Both are generous with their own kind of attention, and neither is easily bored by the other.",
      friction: "Leo wants heartfelt recognition; Aquarius may offer an interesting observation instead, which can feel cool. Aquarius resists hierarchy and labels, while Leo may read that refusal as not taking their role seriously.",
      practice: "When one says something that lands coldly, name the intention once — 'I meant this as a compliment' or 'I need warmth, not analysis' — before deciding the other person does not care.",
    },
    zh: {
      title: "狮子座与水瓶座配对：舞台中央与更大的屋子 | Vorunea",
      description: "相对的两个星座：一个把中心捂热，一个追问整套布置。看亮相与创见彼此需要什么、自尊撞上疏离时怎么办，以及不同意时怎么不退回冷处理。",
      click: "水瓶让狮子的世界不至于只剩掌声，狮子则给水瓶的想法添上人味和真心在听的观众。两个人都舍得给，也不会觉得对方无聊。",
      friction: "狮子要的是有温度的认可，水瓶却可能回一句有意思的观察，听上去就凉了半截；水瓶不爱层级与标签，狮子又可能把这读成「没把我的位置当回事」。",
      practice: "一句话落得发冷时，先把本意说破一次：「我其实是想夸你」或「这会儿我要的是温度，不是分析」，别急着判定对方不在乎。",
    },
  },
};
