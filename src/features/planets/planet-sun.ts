import type { ZodiacSignId } from "@/types";

export interface PlacementLocaleCopy {
  title: string;
  description: string;
  expression: string;
  shadow: string;
  practice: string;
}

export type PlacementCopy = Record<"en" | "zh", PlacementLocaleCopy>;

/** Sun in each sign: natively written per locale, no string templates. */
export const SUN_COPY: Record<ZodiacSignId, PlacementCopy> = {
  aries: {
    en: {
      title: "Sun in Aries: Traits, Strengths & Blind Spots | Vorunea",
      description: "What Sun in Aries looks like in everyday life: direct initiative, fast ignition, impatience with slow consensus, and how to make a strong start last.",
      expression: "A Sun in Aries tends to meet a problem by moving first and thinking out loud on the way. There is a quick, physical quality to how they enter a room or a project: they volunteer, they test, they start. Waiting for everyone to agree feels more expensive than making a mistake and correcting it.",
      shadow: "The same spark can leave half-open doors. When speed becomes a habit, follow-through, fine print and other people's pacing get treated as obstacles rather than parts of the work. Anger often arrives sharper than the situation calls for, then evaporates just as fast.",
      practice: "Give the first impulse a twenty-minute head start, then write down the second step before you send the message. Keeping one small commitment to the end trains endurance without dulling the willingness to begin.",
    },
    zh: {
      title: "太阳落白羊座：特质、优势与盲点 | Vorunea",
      description: "太阳白羊在真实生活里的样子：先动起来、点火快、不爱等共识，以及怎样让一个漂亮的开场走得更远。",
      expression: "太阳落白羊的人面对问题，多半是先迈出一步，再一边走一边把想法说清楚。进一个房间、接一个项目，都带着股干脆的体能感：主动认领、先试一把、先把架子搭起来。等所有人点头，在他们眼里往往比先试错再修正更耗神。",
      shadow: "这股冲劲也容易留下半掩的门。一旦快成了习惯，收尾、细则和别人的节奏就容易被当成阻力，而不是事情本身的一部分。火气常常比现场需要的更冲，来得急，散得也快，事后自己都未必记得当时为何那么急。",
      practice: "让第一冲动先跑二十分钟，再在发消息之前写下第二步。把一件小事踏踏实实收到底，练的是后劲，不是磨掉起步的胆量。",
    },
  },
  taurus: {
    en: {
      title: "Sun in Taurus: Traits, Strengths & Blind Spots | Vorunea",
      description: "Sun in Taurus and the drive for steadiness: loyalty, sensory judgment, resistance to abrupt change, and when holding on turns into stiffness.",
      expression: "A Taurus Sun usually measures a choice by whether it can be lived with, not just whether it sounds good. Comfort, texture, money and time all count as real evidence. They build momentum slowly and dislike being rushed into a decision they will have to inhabit for years.",
      shadow: "A preference for the familiar can harden into a refusal to revise. When a routine starts protecting an old version of the plan, small adjustments feel like losses. The stubbornness is rarely about being difficult; more often it is fear of disturbing something that took a long time to make solid.",
      practice: "Change one low-stakes habit every fortnight on purpose — a different route, a different tool, a different order of tasks. Practising small revisions makes the bigger ones less threatening.",
    },
    zh: {
      title: "太阳落金牛座：特质、优势与盲点 | Vorunea",
      description: "太阳金牛对安稳的执念与判断力：忠诚、靠感官与实据做决定、抗拒骤变，以及坚持何时会变成僵硬。",
      expression: "太阳金牛衡量一个选择，看的往往不是它听上去多漂亮，而是往后能不能真这么过。舒服程度、手感、钱和时间，都算实打实的依据。他们起势慢，不爱被催着答应一件要过很久的事。",
      shadow: "对熟悉的偏爱，有时会慢慢变成不肯修订。当一套例行安排开始保护的只是旧版本计划，连很小的调整都像在亏欠什么。这份固执多半不是故意为难谁，更像是舍不得扰动好不容易才变扎实的东西。",
      practice: "每两周刻意改一个无关紧要的小习惯：换条路、换个工具、换一下做事顺序。练惯了小修订，真遇到大变动时就没那么紧绷。",
    },
  },
  gemini: {
    en: {
      title: "Sun in Gemini: Traits, Strengths & Blind Spots | Vorunea",
      description: "Sun in Gemini and the need to keep several doors open: quick connections, curiosity, mental restlessness, and how to land one idea properly.",
      expression: "Gemini Sun energy runs on exchange. A question opens three more questions; a conversation can jump from a recipe to a career idea without losing its thread. They are at their best when they can compare versions, translate between different people, and rename a problem so it becomes solvable.",
      shadow: "Options are energising, but commitment can feel like closing a door. Threads pile up, notebooks fill, and the most interesting idea is often abandoned just before it becomes real work. Superficiality is usually a symptom of moving on too early, not a lack of depth.",
      practice: "Pick one active idea each month and give it a visible finish line — a draft sent, a prototype built, a conversation booked. Keep the other doors open, but let one project reach the ground.",
    },
    zh: {
      title: "太阳落双子座：特质、优势与盲点 | Vorunea",
      description: "太阳双子与「多留几扇门」的驱动力：联想快、好奇、脑力闲不住，以及怎样把一个点子真正落地。",
      expression: "太阳双子的劲儿来自来回交换。一个问题会带出三个新问题，一段闲聊从菜谱跳到职业设想，也不觉得断了线。他们最擅长的，是把不同版本摆在一起比、在不同的人之间做翻译，或者换个说法让卡住的问题忽然有了解法。",
      shadow: "选项本身让人兴奋，可定下来却像关掉了别的门。线头越攒越多，笔记写满，最有意思的那个点子常常在快变成真活儿之前被搁下。所谓浅，多半是撤得太早，不是没有深度。",
      practice: "每月只挑一个正在进行的想法，给它一条看得见的终点：发出一版稿、做出一个原型、约成一次谈话。其余的门照样留着，但让一个项目先落到地上。",
    },
  },
  cancer: {
    en: {
      title: "Sun in Cancer: Traits, Strengths & Blind Spots | Vorunea",
      description: "Sun in Cancer and the pull to protect what matters: memory, belonging, emotional accuracy, and the cost of never asking directly.",
      expression: "A Cancer Sun reads a room through atmosphere and history. They remember how someone was treated last year, notice who has gone quiet, and tend to build safety through small, repeated gestures rather than grand declarations. Loyalty is practical: showing up, keeping track, making space.",
      shadow: "Because the inner radar is so fine, a hint can be treated as a verdict. Rather than risk a direct question, they may withdraw, hint, or quietly test whether the other person notices. Protecting the peace can postpone the honest conversation that would actually settle it.",
      practice: "Replace one indirect test per week with a plain sentence: 'I felt left out of that decision, can we talk about it?' Naming the need out loud is less risky than hoping someone decodes the silence.",
    },
    zh: {
      title: "太阳落巨蟹座：特质、优势与盲点 | Vorunea",
      description: "太阳巨蟹对「守住重要的人与事」的执念：记性、归属感、对情绪的细辨，以及绕开直说所要付的代价。",
      expression: "太阳巨蟹看一个场子，先读到的是气氛和旧账。去年谁被怎样对待、这会儿谁忽然不说话了，都记在心里。他们更习惯用一次次不起眼的小动作搭安全感，而不是靠一句漂亮表态。忠诚是具体的：到场、记着、给人留位置。",
      shadow: "内在雷达太灵，一点风吹草动容易被当成定论。与其冒风险直问，宁可退半步、绕个弯，或者悄悄试探对方会不会察觉。为了护住表面的平和，反倒把真正能了结这件事的坦白往后推。",
      practice: "每周把一次迂回试探换成一句大白话：「那件事没带上我，我有点介意，能聊聊吗？」把需要说出口，比盼着别人读懂沉默要稳妥得多。",
    },
  },
  leo: {
    en: {
      title: "Sun in Leo: Traits, Strengths & Blind Spots | Vorunea",
      description: "Sun in Leo and the wish to be genuinely seen: warmth, generous hosting, creative pride, and how applause becomes a substitute for contact.",
      expression: "Leo Sun energy likes to make a moment luminous. They host, encourage, tell the story well, and take real pleasure in seeing someone else light up. Being appreciated matters less as vanity than as confirmation that the warmth they put out actually landed.",
      shadow: "When recognition becomes the main measure, listening can shrink into performing. Criticism may feel like an attack on the whole person rather than on one draft, and the room's silence can be filled with a louder version of the same idea.",
      practice: "Ask one person a genuine question and let them finish without steering the story back to yourself. Praise given without expecting a return restores the generous side of Leo faster than any audience does.",
    },
    zh: {
      title: "太阳落狮子座：特质、优势与盲点 | Vorunea",
      description: "太阳狮子希望被真正看见：慷慨、会烘场、对创作的自豪，以及掌声怎样替代了真实的亲近。",
      expression: "太阳狮子擅长把一个时刻点亮。他们张罗、捧场、把故事讲得有光，看见别人因为自己而活络起来，是真的高兴。被欣赏与其说是虚荣，不如说是确认：自己递出去的温度，确实落到了对方身上。",
      shadow: "一旦把「被认可」当成主要刻度，听就会慢慢缩成演。一句修改意见容易被听成对整个人否定，屋子里一安静，便忍不住用更响的版本把同一句话再说一遍。",
      practice: "认真问一个人一个问题，让他说完，不把话题拐回自己身上。不带回报期待地夸一次别人，比任何掌声都更快找回狮子那份敞亮。",
    },
  },
  virgo: {
    en: {
      title: "Sun in Virgo: Traits, Strengths & Blind Spots | Vorunea",
      description: "Sun in Virgo and the habit of making things work better: discernment, quiet service, detail, and when improvement becomes self-criticism.",
      expression: "A Virgo Sun notices the gap between how something is described and how it actually runs. They tend to fix, refine and organise without making a speech about it. Care shows up as a clean handover, a checked number, a problem caught before anyone else had to deal with it.",
      shadow: "The same eye turns inward with merciless precision. Nothing is quite finished enough, and a small error can outweigh a large amount of good work. Perfectionism often disguises a fear of being judged for the one thing that slipped.",
      practice: "Define 'good enough to ship' before you start, and stop there. Once a week, write down three things that worked without being flawless — training the eye to see function as well as fault.",
    },
    zh: {
      title: "太阳落处女座：特质、优势与盲点 | Vorunea",
      description: "太阳处女总想把事做得更顺：辨识力、不动声色的付出、对细节的敏感，以及改进何时滑向自我挑剔。",
      expression: "太阳处女很容易看出「说起来怎样」和「实际怎么跑」之间的缝。他们习惯修、调、理顺，不必先讲一通大道理。体贴落在干净的交接、复核过的数字、在别人还没来得及头疼之前就拦下的小问题上。",
      shadow: "这双眼睛转回自己身上时，刻度会变得极狠。什么都没到「够好」，一处小错能把一大片扎实工作压得不见影。所谓完美主义，底下常常是怕那唯一没顾上的地方被人挑出来。",
      practice: "开工前先写清「交出去就算合格」的标准，到了就停。每周记下三件并不完美却照样跑通的事，让眼睛练会看功能，而不只挑毛病。",
    },
  },
  libra: {
    en: {
      title: "Sun in Libra: Traits, Strengths & Blind Spots | Vorunea",
      description: "Sun in Libra and the art of weighing both sides: diplomacy, taste, fairness, and the exhaustion of keeping every option alive.",
      expression: "Libra Sun energy instinctively maps the room's balance: who was heard, who was cut off, what tone will let the conversation continue. They have an eye for proportion and a talent for finding the version of a decision that more people can live with.",
      shadow: "Keeping the scales level can postpone a necessary choice. When every angle has merit, neutrality starts to look like safety, and the people involved are left waiting. Agreement bought by trimming your own preference tends to surface later as quiet resentment.",
      practice: "Write down your own preference before you ask anyone else's opinion, and give a decision a deadline. Being fair does not require pretending you have no stake in the outcome.",
    },
    zh: {
      title: "太阳落天秤座：特质、优势与盲点 | Vorunea",
      description: "太阳天秤惯于把两边都摆上秤：分寸感、审美、求公允，以及让所有选项一直悬着有多耗人。",
      expression: "太阳天秤进一个场子，直觉先描出平衡关系：谁被听见了、谁被打断了、换哪种语气谈话才不至于崩。他们对分寸和比例有眼力，也擅长找出一个让更多人能接受的决定版本。",
      shadow: "把秤端平，有时会把该做的决断一直往后拖。每个角度都有道理，中立看上去就像安全，可等着的双方却被晾在原地。靠削掉自己的偏好换来的和气，过一阵往往以闷闷的不甘冒出来。",
      practice: "听别人意见之前，先写下自己的倾向，并给决定定一个截止日。讲公允，并不需要假装自己对结果毫无偏好。",
    },
  },
  scorpio: {
    en: {
      title: "Sun in Scorpio: Traits, Strengths & Blind Spots | Vorunea",
      description: "Sun in Scorpio and the appetite for what is real: depth, loyalty, emotional intensity, and the habit of testing before trusting.",
      expression: "A Scorpio Sun is rarely satisfied with the polite surface version. They notice what is unsaid, stay with hard conversations, and invest deeply once something earns their trust. There is a strong survival instinct here: resources, boundaries and motives are all read carefully.",
      shadow: "Testing can become a permanent posture. If closeness has to be proved every time before it is trusted, the people who are simply being straightforward start to feel suspicious. Holding a grievance privately for months can turn a solvable moment into a quiet verdict.",
      practice: "Let a small piece of trust be given before it is earned. When something bothers you, name it in the same week rather than storing it for a future test — depth survives better in daylight.",
    },
    zh: {
      title: "太阳落天蝎座：特质、优势与盲点 | Vorunea",
      description: "太阳天蝎要的是「真」：深度、专一、浓度的投入，以及先验证再交付信任的习惯。",
      expression: "太阳天蝎很少满足于客套的那一层。没说出口的部分、难谈的话题，他们都愿意停下来看清楚；一旦某个人或某件事赢得了信任，投入得很深。警觉性也强：资源、边界和动机，都会默默过一遍。",
      shadow: "验证久了，容易变成固定姿态。若亲近总得先被证明，本来坦荡相待的人反倒显得可疑。把不满私下存上几个月，一个原本当场能说清的小结，会慢慢沤成一句无声的判词。",
      practice: "试着先给出一小份信任，不等它先被挣来。心里有疙瘩就在当周说破，别攒着留到以后考题里用——深度放在光下，反而更经得起。",
    },
  },
  sagittarius: {
    en: {
      title: "Sun in Sagittarius: Traits, Strengths & Blind Spots | Vorunea",
      description: "Sun in Sagittarius and the search for a wider horizon: candour, appetite for new places and ideas, and the trouble with finishing details.",
      expression: "Sagittarius Sun energy is pulled by meaning and distance. A new language, a long trip, an unfamiliar argument — all of it counts as vital information. They speak plainly, prefer honest friction to polite vagueness, and feel most alive when a question opens onto a bigger map.",
      shadow: "The horizon keeps moving, so the concrete bits — bookings, budgets, the last ten percent — get left to someone else or to luck. Blunt honesty can also land as dismissal when the other person wanted patience rather than a verdict from afar.",
      practice: "Before you say yes to the next horizon, close one loop from the last one. Keep the bluntness, but add one sentence asking what kind of response the other person actually wants.",
    },
    zh: {
      title: "太阳落射手座：特质、优势与盲点 | Vorunea",
      description: "太阳射手追的是更宽的地图：直率、对新地方与新观念的胃口，以及收尾细节时容易脱手。",
      expression: "太阳射手的注意力被「意义」和「远处」牵着走。一门新语言、一趟长途、一场没听过的争论，都算鲜活的信息。他们说话直，宁可要坦率的顶撞，也不要客气的含糊；当一个问题忽然指向更大的地图，人就活络起来。",
      shadow: "地平线一直在挪，于是订票、预算、最后那百分之十，常被丢给别人或干脆交给运气。直话直说也未必都被接住：对方想要的也许是耐心，而不是一句从远处递来的结论。",
      practice: "答应下一片远方之前，先把上一件事的一个环扣上。直率可以留着，只补一句问清楚：对方此刻想要的是回应，还是陪着把话慢慢说完。",
    },
  },
  capricorn: {
    en: {
      title: "Sun in Capricorn: Traits, Strengths & Blind Spots | Vorunea",
      description: "Sun in Capricorn and long-range ambition: structure, quiet endurance, responsibility, and the cost of treating rest as a reward.",
      expression: "A Capricorn Sun measures time by what can be built across years. They are comfortable with unglamorous steps, clear hierarchies and delayed gratification. Reliability is their quiet currency: if they say they will do it, the work tends to appear.",
      shadow: "The standard for competence can leave no room for being a beginner, or for admitting that the ladder is leaning against the wrong wall. Rest gets postponed until everything is finished, which in practice means it never quite arrives.",
      practice: "Schedule one rest block as a fixed appointment, not as a reward for clearing the list. Once a quarter, ask whether the goal still belongs to you — ambition is strongest when it is chosen, not merely inherited.",
    },
    zh: {
      title: "太阳落摩羯座：特质、优势与盲点 | Vorunea",
      description: "太阳摩羯与长线志向：结构感、不声张的耐力、扛得住的责任，以及把休息当成奖赏所要付的代价。",
      expression: "太阳摩羯用「几年里能搭出什么」来量时间。不体面但必要的步骤、清楚的分工、延后的回报，他们都待得住。可靠是他们的硬通货：答应了的事，多半会真的交出来。",
      shadow: "对「够格」的要求太高，容不下当新手，也难承认梯子靠错了墙。休息被排在「都做完了」之后，而实际那一天几乎不会来。",
      practice: "把休息直接排进日程，当固定预约，别当清空清单后的奖品。每季度问自己一次：这个目标到底还是不是我要的——自己选的志向，才扛得最久。",
    },
  },
  aquarius: {
    en: {
      title: "Sun in Aquarius: Traits, Strengths & Blind Spots | Vorunea",
      description: "Sun in Aquarius and the pull to stand slightly outside: original frameworks, communities of choice, detachment, and staying reachable.",
      expression: "Aquarius Sun energy looks at a shared habit from one step back and asks why it has to work that way. They value ideas that outlive the room, build chosen circles of friends, and can be remarkably steady when a cause or a system genuinely makes sense to them.",
      shadow: "Distance is useful for seeing clearly, but it can turn into emotional unreachability. A grand principle is easier to defend than one messy, specific person; experiments may be launched before the people affected have been consulted.",
      practice: "Explain one unusual idea to someone who will be affected by it before you implement it, and listen to the details they raise. Detachment keeps the view clean; staying in conversation keeps it humane.",
    },
    zh: {
      title: "太阳落水瓶座：特质、优势与盲点 | Vorunea",
      description: "太阳水瓶总想退后半步看：另起一套框架、自己选的社群、抽离感，以及怎样在保持独立时不失联。",
      expression: "太阳水瓶看一个大家习以为常的做法，会退后一步问：非得这样吗？他们看重能活得比这间屋子更久的想法，朋友圈多半是自己挑的；一旦某个理念或系统真说通了，定力也相当足。",
      shadow: "抽离有助于看清，却可能慢慢变成联系不上。护住一条大道理，比陪一个具体又麻烦的人容易；新方案有时先上了线，受影响的人才刚听说。",
      practice: "动手之前，先把那个不寻常的想法讲给会被它影响到的人听，认真收下他们提的细节。抽离让视野干净，继续对话才让视野有人味。",
    },
  },
  pisces: {
    en: {
      title: "Sun in Pisces: Traits, Strengths & Blind Spots | Vorunea",
      description: "Sun in Pisces and porous intuition: empathy, imagination, artistic sensitivity, and the need for edges that protect its softness.",
      expression: "A Pisces Sun absorbs more of the room than most people realise. Mood, music and unfinished stories linger; they can picture another person's position with unusual ease and often express what others have not yet found words for.",
      shadow: "Without clear edges, empathy turns into carrying everyone else's weather. Boundaries feel harsh to name, so commitments blur, yes comes out when no was meant, and the most practical details dissolve at the exact moment they are needed.",
      practice: "Write down one concrete limit each morning — a time you will not answer messages, a task that belongs to someone else. Imagination stays generous when it has a container to live in.",
    },
    zh: {
      title: "太阳落双鱼座：特质、优势与盲点 | Vorunea",
      description: "太阳双鱼与通透的感受力：共情、想象、艺术性的敏感，以及给柔软留出边界的必要。",
      expression: "太阳双鱼吸收一间屋子里的东西，往往比旁人以为的更多。一段情绪、一支曲子、一个没讲完的故事都会留下来；他们很容易站到别人的位置上，也常替大家说出还没找到词的那句。",
      shadow: "没有清晰边界时，共情就变成替所有人扛天气。开口划界显得太硬，于是承诺糊成一团，本想说不却说了好，最该落地的细节偏偏在那一刻散掉。",
      practice: "每天早上写下一具体的界限：哪段时间不回消息、哪件事本来归别人负责。给想象留个容器，那份柔软才撑得久。",
    },
  },
};
