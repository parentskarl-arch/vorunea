import type { ZodiacSignId } from "@/types";
import type { PlacementCopy } from "./planet-sun";

/** Moon in each sign: emotional needs, safety cues and coping habits, written natively. */
export const MOON_COPY: Record<ZodiacSignId, PlacementCopy> = {
  aries: {
    en: {
      title: "Moon in Aries: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Aries and the need to feel free to act: quick feelings, direct relief, and what happens when someone asks them to sit still with it.",
      expression: "A Moon in Aries feels in fast bursts. Irritation, excitement and hurt all arrive at full volume, and just as quickly want a way out. What soothes them is motion — a walk, a decisive message, permission to stop discussing a problem and do something about it.",
      shadow: "Being told to calm down before they have moved can feel like being silenced. Feelings get expressed as action rather than explanation, so a flash of anger may be the visible tip of something that was actually closer to fear or helplessness.",
      practice: "Take the physical first step — step outside, run, clear a surface — then name the feeling in one sentence once the pulse drops. People around you will read the sentence far more easily than the slam of a door.",
    },
    zh: {
      title: "月亮落白羊座：情绪需求与反应方式 | Vorunea",
      description: "月亮白羊需要「还能自己动起来」：情绪来得快、要立刻有出口，以及被要求坐着别动时会发生什么。",
      expression: "月亮白羊的情绪是一阵一阵来的。恼火、兴奋、委屈都一下子顶到满格，紧接着就想找个出口。真正能安抚他们的往往不是安慰的话，而是动起来：出门走走、把话发过去、停止讨论干脆动手处理。",
      shadow: "还没动就被劝「先冷静」，听上去像被按住不让说话。情绪更常以动作而非解释露面，那一瞬的火气，底下未必是愤怒，有时更接近害怕或束手无策。",
      practice: "先给身体一个出口：下楼、跑一段、收拾一张桌子，等心跳落下来再用一句话说出感受。身边的人读懂那句话，比读懂摔门声容易得多。",
    },
  },
  taurus: {
    en: {
      title: "Moon in Taurus: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Taurus and the search for bodily steadiness: familiar food, quiet rooms, slow recovery, and why sudden change unsettles them.",
      expression: "A Taurus Moon is soothed through the senses. A warm meal, a known bed, a familiar voice and an unhurried afternoon do more than reassuring words. Emotional security accumulates slowly through repeated, dependable contact.",
      shadow: "When a routine is broken without warning, the body registers it before the mind has an opinion. Holding on to the familiar can look like resistance to growth, when it is really an attempt to keep a steady inner floor under shifting ground.",
      practice: "Give yourself a three-item grounding kit for disrupted days — one food, one place, one person you can call. And when a change is coming, announce it early so the body has time to settle before it arrives.",
    },
    zh: {
      title: "月亮落金牛座：情绪需求与反应方式 | Vorunea",
      description: "月亮金牛靠身体找回稳：熟悉的一顿饭、安静的屋子、慢慢缓过来，以及突然变动为何让人不安。",
      expression: "月亮金牛是被感官抚平的。一碗热饭、一张睡惯的床、一个熟悉的声音、一个不催人的下午，比一百句「别担心」更管用。情绪上的安全感，是一点点靠可重复、靠得住的相处积起来的。",
      shadow: "例行节奏被毫无预告地打乱时，身体往往比脑子先有反应。抓住熟悉的东西看上去像不肯成长，其实只是想在晃动的地面下保住一块不塌的地板。",
      practice: "给自己备一套「打乱日三件套」：一样吃食、一处地方、一个随时可打给的人。变动要来时早点说一声，让身体有时间先缓一缓。",
    },
  },
  gemini: {
    en: {
      title: "Moon in Gemini: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Gemini and the need to talk a feeling through: curiosity as comfort, many small attachments, and the quiet dread of being cornered.",
      expression: "A Gemini Moon processes emotion by putting it into words. A long message, a late-night conversation, a funny observation that names the awkwardness — these are how they find their footing. Variety itself feels caring; being shut in one mood for too long feels claustrophobic.",
      shadow: "Because every feeling can be reframed, the original ache sometimes never gets fully sat with. Jokes, topic changes and a dozen half-finished threads can hide a genuine need for someone to stay on one subject a little longer.",
      practice: "Send the first honest sentence before you soften it with a joke, and let one conversation stay with the same feeling for ten minutes without changing the subject. Being understood does not require a new angle every time.",
    },
    zh: {
      title: "月亮落双子座：情绪需求与反应方式 | Vorunea",
      description: "月亮双子需要把感受说出来：用聊天和好奇安抚自己、对许多小事都留了心，以及被逼到墙角时的隐隐发慌。",
      expression: "月亮双子靠「把情绪变成话」来消化。一条长长的消息、一次深夜对谈、一个恰好说出尴尬的俏皮观察，都是他们找回落点的方式。有变化本身就像被照顾，反倒是困在一种情绪里太久会让人喘不过气。",
      shadow: "每种感受都能被换一个说法，原本那点疼有时就没被真正坐穿。玩笑、岔题和一堆开了头没收尾的线，底下可能只是想有人在同一件事上多陪一会儿。",
      practice: "先用一句实话发出去，别急着补一个玩笑把它抹轻；让一段对话在同一份感受上多停十分钟不换题。被理解，并不需要从每次都换个新角度看起。",
    },
  },
  cancer: {
    en: {
      title: "Moon in Cancer: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Cancer and the deep need for a safe harbour: memory, protective habits, familiar people, and learning to ask rather than hint.",
      expression: "This is the Moon in its own sign, and emotional memory runs close to the surface. A familiar kitchen, a photo, a message that says 'I thought of you' can settle the whole nervous system. Care is shown by remembering the small details and being there when the day goes badly.",
      shadow: "The inner tide rises quickly in response to a tone or a delay. Rather than ask directly, they may pull back, cook, clean, or wait to see whether the other person comes looking. The silence is a protection, but it can also be a very loud test.",
      practice: "Say the simple sentence out loud: 'I need a little reassurance right now.' Ask it before you retreat into hinting. Receiving care gets easier when the other person is not required to guess the door you closed.",
    },
    zh: {
      title: "月亮落巨蟹座：情绪需求与反应方式 | Vorunea",
      description: "月亮入本位，情绪记忆贴得很近：熟悉的空间、护人的习惯、念旧，以及把试探换成直说。",
      expression: "月亮落巨蟹是回到自己的地盘，情绪记忆贴着表面走。熟悉的厨房、一张旧照片、一句「想起你了」，就能把整个人松下来。照顾的方式是记着细枝末节，在日子不顺时准时出现。",
      shadow: "一个语气、一次迟回，内心的潮就涨起来。与其直问，宁可退开、做饭、收拾屋子，或者等着看对方会不会找过来。那份沉默本为护住自己，落到关系里却成了一场很响的考题。",
      practice: "把那句最简单的说出口：「这会儿我想被安抚一下。」别等退回试探之后才开口。不必让对方猜你关上的是哪扇门，被照顾会容易得多。",
    },
  },
  leo: {
    en: {
      title: "Moon in Leo: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Leo and the need to feel warmly seen: pride, generous affection, playfulness, and what happens when appreciation goes missing.",
      expression: "A Leo Moon warms up through play, praise and shared celebration. They want to be liked for the particular person they are, and they give back with big-hearted loyalty. A dull, unacknowledged week drains them faster than an actual argument.",
      shadow: "When they feel overlooked, pride steps in before vulnerability: silence, a theatrical exit, or a slight that is bigger than the slight. It can be hard to admit that what was really wanted was simply a little undivided attention.",
      practice: "Name the smaller need under the pride — 'I felt invisible at dinner' — instead of staging a grand withdrawal. Let yourself receive a compliment without deflecting it, and offer one with the same generosity.",
    },
    zh: {
      title: "月亮落狮子座：情绪需求与反应方式 | Vorunea",
      description: "月亮狮子需要被暖暖地看见：自尊、给得大方、爱玩，以及被忽略时那份不肯先低头的别扭。",
      expression: "月亮狮子靠玩闹、夸奖和一起庆贺来回暖。他们希望被喜欢的是「这个具体的自己」，回报出去的也是不含糊的护短与热乎。一周平淡又没人回应，比真吵一架更耗人。",
      shadow: "一旦觉得被晾着，自尊总比委屈先出场：冷下来、拂袖而去，或者把一点小疏忽放大成冷落。其实真正想要的，常常只是有人专心看自己一眼，却很难直认。",
      practice: "把自尊底下那句小需求说出来：「晚饭时我有点被忽略」，别用一整场退场来暗示。接住一句夸奖时不急着岔开，也用同样的慷慨把夸奖递回去。",
    },
  },
  virgo: {
    en: {
      title: "Moon in Virgo: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Virgo and the need for order as care: helpfulness, worry that arrives as lists, and the relief of a task actually done.",
      expression: "A Virgo Moon feels safer when the practical world is in good order. Making a plan, packing a bag, sorting out a bill — these are acts of affection as much as efficiency. When someone is struggling, they reach for a solution before they reach for a phrase.",
      shadow: "Anxiety often disguises itself as improvement. If the kitchen is spotless but the mind is still racing, the next thing to fix may be the fixing itself. Care can come across as critique when the timing is off.",
      practice: "Ask first: 'Do you want me to help fix it, or just sit with you for a while?' And when your own list is running at midnight, write down what is already handled before adding anything new.",
    },
    zh: {
      title: "月亮落处女座：情绪需求与反应方式 | Vorunea",
      description: "月亮处女把秩序当照顾：爱帮忙、焦虑常常伪装成清单，以及一件事真被办妥时的松一口气。",
      expression: "月亮处女觉得实际生活安排妥帖了，心里才踏实。列计划、收拾包、把账理清，既是效率，也是情分。看见谁为难，他们先伸手去解决，往往比先找一句安慰的话更快。",
      shadow: "焦虑常披着「再改好一点」的外衣。厨房擦得发亮，脑子却还在转，下一件要修的其实是「总想修点什么」本身。时机不对照顾出口，听上去就容易像挑剔。",
      practice: "先问一句：「你是想我帮着处理，还是只想有人陪坐一会儿？」自己半夜清单停不下来时，先写下已经办妥的事，再决定要不要添新的。",
    },
  },
  libra: {
    en: {
      title: "Moon in Libra: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Libra and the need for a pleasant, fair atmosphere: conflict avoidance, pair energy, and the cost of keeping the peace alone.",
      expression: "A Libra Moon registers disharmony physically. A kind tone, a considered gesture, a room where everyone has been included — these are the conditions in which they relax. They are often the one who smooths the transition between two moods.",
      shadow: "Because friction feels so uncomfortable, they may agree before knowing what they actually want, then feel trapped by the agreement. Peace kept by swallowing a preference slowly turns into a quiet distance from the very person they were trying to stay close to.",
      practice: "Pause before saying yes and ask yourself what you would choose if nobody were watching. One small, clearly stated preference is kinder to a relationship than a long stretch of flawless agreeableness.",
    },
    zh: {
      title: "月亮落天秤座：情绪需求与反应方式 | Vorunea",
      description: "月亮天秤需要舒服公道的氛围：怕起冲突、总在两人之间找平衡，以及独自维持和气所要付的代价。",
      expression: "月亮天秤对不协调很敏感，几乎身体先知道。语气和缓、举动得体、屋里每个人都被顾到，他们才真正松下来。两股情绪之间，常常是他们伸手去垫那一层过渡。",
      shadow: "摩擦太不舒服，于是还没弄清自己要什么就先答应了，过后又被这份答应困住。靠咽下偏好换来的平和，日子久了，反倒和那个最想靠近的人拉开了安静的距离。",
      practice: "说「好」之前先停一拍，问问自己：没人看着时我会选哪个。说清一个小小的偏好，比一直滴水不漏地顺从，对关系更厚道。",
    },
  },
  scorpio: {
    en: {
      title: "Moon in Scorpio: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Scorpio and the need for emotional honesty: deep loyalty, strong protective instincts, and the long shadow of an unspoken slight.",
      expression: "A Scorpio Moon takes feelings seriously and expects the same intensity in return. Half-hearted reassurance does not land; direct, unhurried honesty does. Once attached, they remember precisely how they were treated in the moments that mattered.",
      shadow: "The memory is exact, which means a small betrayal can be replayed for years. Silence is used as both armour and probe, and stepping back to test someone's concern can quietly become a habit that keeps real closeness at arm's length.",
      practice: "Bring one old grievance into the open with the specific sentence you wish had been said, rather than running another private replay. Depth of feeling is a strength when it has somewhere honest to go.",
    },
    zh: {
      title: "月亮落天蝎座：情绪需求与反应方式 | Vorunea",
      description: "月亮天蝎要的是情绪上的真：投入深、护得紧，以及一句没说破的话能投下多长的影子。",
      expression: "月亮天蝎把感受看得很重，也盼对方同样认真。敷衍的安抚落不进心里，坦白、不赶时间的相对才管用。一旦靠近了，关键时候被怎样对待，他们记得分毫不差。",
      shadow: "记忆太准，一次小小的辜负能在心里重播好几年。沉默既是盔甲也是试探，往后退一步看对方会不会追上来，退着退着就成了习惯，把真正的亲近挡在伸手可及之外。",
      practice: "挑一件旧的芥蒂摊开说，把你当年最想听到的那句原话讲出来，别再私下重播一遍。感受够深是本事，给它一个诚实的去处就好。",
    },
  },
  sagittarius: {
    en: {
      title: "Moon in Sagittarius: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Sagittarius and the need for room to roam: optimism, candour, restless moods, and the discomfort of being emotionally penned in.",
      expression: "A Sagittarius Moon lifts quickly and needs space to feel honest. A fresh plan, a long drive, a frank talk under an open sky — freedom is how their mood finds air. They would rather hear a painful truth than be managed with careful half-truths.",
      shadow: "A heavy feeling can be outrun instead of understood, and a well-meant 'look on the bright side' may land from the other direction too. Commitments start to feel like cages when no one has explained why they matter.",
      practice: "When a mood turns heavy, take the walk you crave and then stay with the feeling for five quiet minutes after you return. Tell people what kind of honesty you can hear right now, rather than only asking them to be blunt.",
    },
    zh: {
      title: "月亮落射手座：情绪需求与反应方式 | Vorunea",
      description: "月亮射手需要留白与走动：心气抬得快、说话坦白、情绪闲不住，以及被圈住时的不自在。",
      expression: "月亮射手回神很快，得有空间才觉得真切。一个新计划、一趟开远点的车、在露天底下把话摊开说——自由就是他们给情绪透气的法子。比起被体贴地瞒着，他们更宁可听见难听的真话。",
      shadow: "沉一点的心情，常被「跑开」绕过去而不是弄明白；换个方向，自己脱口而出的「往好处想」也未必接得住别人的重。没人说清承诺为何要紧时，承诺就容易像笼子。",
      practice: "情绪沉下来时，先去走那趟想走的路，回来后再安安静静陪那份感受待五分钟。告诉别人此刻你听得进哪种坦白，而不只是笼统地要求「有话直说」。",
    },
  },
  capricorn: {
    en: {
      title: "Moon in Capricorn: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Capricorn and the need to hold it together: composure, private worry, practical loyalty, and learning to be a beginner in public.",
      expression: "A Capricorn Moon often feels most safe when the exterior is composed. They process difficulty privately, then return with plans rather than disclosures. Emotional loyalty is proven by staying and doing the work, not by a stream of reassurance.",
      shadow: "Self-control can become a rule that forbids needing anything. Feelings get filed under 'not useful right now' until they surface as exhaustion or a sudden, unexplained distance. Asking for help feels like failing the very standard they set for themselves.",
      practice: "Tell one trusted person a small, unpolished truth this week without turning it into a plan. Being seen before you have solved it is not a loss of competence — it is how support actually reaches you.",
    },
    zh: {
      title: "月亮落摩羯座：情绪需求与反应方式 | Vorunea",
      description: "月亮摩羯习惯先撑住：克制、把担心留在私下、用做事表达忠诚，以及练习不必样样体面。",
      expression: "月亮摩羯在外头稳得住时，心里才比较安全。难处多半自己先消化，回来时带着方案而不是倾诉。情感上的可靠靠「人在、事做了」来证明，不靠一连串安抚的话。",
      shadow: "自我要求久了，会变成一条「不许需要谁」的规矩。感受被归进「眼下没用」那一栏，直到变成疲惫，或忽然拉开一段说不清的距离。开口求助，像是对自己立的标准打了折扣。",
      practice: "这周挑一个信得过的人，说一件没包装过的小实话，别急着把它转成方案。还没解决就被看见，不是失了本事，而是支持真能递到手上的前提。",
    },
  },
  aquarius: {
    en: {
      title: "Moon in Aquarius: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Aquarius and the need for mental elbow room: detached care, unusual attachments, and why a sudden retreat is rarely rejection.",
      expression: "An Aquarius Moon needs space around the feeling in order to feel it honestly. They care deeply, often in unconventional ways — sending a useful article at the right moment, giving room instead of a hug. Friendship and chosen community carry real emotional weight.",
      shadow: "Stepping back to think can look like coldness to someone who wants immediate warmth. Detachment becomes a problem when it is used to avoid the messy, specific feelings that do not fit a clean theory.",
      practice: "Say the retreat out loud: 'I need an hour to sort this out, and I am coming back to talk.' A short sentence turns a disappearance into a boundary, and lets people close to you keep their footing.",
    },
    zh: {
      title: "月亮落水瓶座：情绪需求与反应方式 | Vorunea",
      description: "月亮水瓶需要给感受留空：抽离式的关心、不按常理的依恋，以及忽然退开为何多半不是拒绝。",
      expression: "月亮水瓶得在情绪旁边留出余地，才诚实得起来。他们关心得很深，方式却常不按套路：在恰好的时刻转一篇有用的文章、给空间而不是给一个拥抱。自己挑的朋友与社群，分量一点不轻。",
      shadow: "退后半步想清楚，在想要即时温度的人眼里容易读成冷淡。抽离一旦用来绕开那些不符合漂亮理论、具体又凌乱的感受，就真的成了隔阂。",
      practice: "把退开这件事说出口：「我需要一小时理一理，之后回来好好聊。」一句话就把「忽然不见」变成清楚的界限，身边的人也站得稳。",
    },
  },
  pisces: {
    en: {
      title: "Moon in Pisces: Emotional Needs & Reactions | Vorunea",
      description: "Moon in Pisces and a porous emotional skin: deep empathy, mood as weather, gentle boundaries, and the relief of one clear next step.",
      expression: "A Pisces Moon feels the room as weather. A film, a stranger's tone, an unfinished goodbye can stay with them for days. Compassion comes easily, and so does the instinct to soften a hard truth so nobody gets hurt.",
      shadow: "When other people's moods pour in unfiltered, it becomes hard to tell which feeling is yours. Yes may be said to avoid disappointing someone, and vague commitments accumulate until the day is full of obligations nobody explicitly agreed to.",
      practice: "Once a day, ask 'is this mine to carry?' before you answer a request. Pair every empathetic yes with one concrete limit — a time, a scope, a person who owns the rest — so kindness does not cost you your footing.",
    },
    zh: {
      title: "月亮落双鱼座：情绪需求与反应方式 | Vorunea",
      description: "月亮双鱼的感受边界很薄：共情深、情绪像天气、温柔地划界，以及一个清楚的小步骤带来的松绑。",
      expression: "月亮双鱼把整个屋子读成天气。一部电影、陌生人的语气、一句没好好道别的再见，都可能在心里留上好几天。体谅来得很自然，把硬话磨软好让谁都不难受，也几乎是本能。",
      shadow: "别人的情绪毫无过滤地涌进来时，很难分清晨那份到底是不是自己的。为了不让人失望就说「好」，含糊的应承一点点攒起来，直到某天满满都是谁也没正式约过的责任。",
      practice: "回应请求前，每天问一次「这件事该由我扛吗」。每给出一个体谅的「好」，就配一条具体界限：多久、做到哪一步、余下归谁，好让善意不把底气赔进去。",
    },
  },
};
