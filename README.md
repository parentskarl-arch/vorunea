# Vorunea — Your Cosmic Guide

面向全球市场的中英双语 AI 占星 Web App（Phase 1：出生星盘、十二星座、每日运势、隐私与数据安全、SEO 与内测准备；Phase 2：AI 占星师与爱情合盘已上线）。

- 路由：`/en`、`/zh`（`localePrefix: always`）
- 技术栈：Next.js 16 + React 19 + TypeScript + Tailwind CSS 4 + next-intl 4 + zod + astronomy-engine + tz-lookup
- 原则：星盘计算与 AI 文本生成严格分离；密钥只在服务端；第一版不强制注册；占星内容仅用于娱乐与自我探索。

## 开发环境

本机已实测：Node v22.23.4、npm 10.9.9、Git 2.39.5（Next.js 16 要求 Node >= 20.9）。

> 本机直连 `registry.npmjs.org` 超时，安装依赖请使用镜像：
> `npm_config_registry=https://registry.npmmirror.com npm install`

```bash
cd astra
npm install
cp .env.example .env.local   # 第一阶段可留空
npm run dev
```

访问：
- http://localhost:3000 → 自动跳转 `/en`
- http://localhost:3000/en
- http://localhost:3000/zh

验证生产构建：`npm run build && npm start`

## 目录结构

```
astra/
├── messages/                     # 中英文文案（独立撰写，不逐字直译）
│   ├── en.json
│   └── zh.json
├── public/
│   ├── brand/                    # logo.svg / favicon.svg
│   ├── zodiac/                   # 十二星座素材（Day 2）
│   └── images/
├── src/
│   ├── app/
│   │   ├── globals.css           # 主题 token + 星空/光晕 + 动效降级
│   │   └── [locale]/
│   │       ├── layout.tsx        # 根布局（html/body、i18n Provider、Header/Footer）
│   │       ├── page.tsx          # 品牌首页
│   │       ├── horoscope/        # 每日运势（真实天象 + 固定规则，支持日期查询）
│   │       ├── birth-chart/      # 出生星盘（Day 4-7）
│   │       ├── ai-astrologer/    # AI 占星师深度解读与主题问答（Phase 2）
│   │       ├── compatibility/    # 爱情合盘（Phase 2）
│   │       ├── zodiac/           # 十二星座列表与 [sign] 详情页
│   │       ├── privacy/          # 隐私政策与本机数据管理（Day 8）
│   │       └── start/            # YouTube 引流落地页（Day 10）
│   │   ├── robots.ts             # 搜索引擎抓取规则
│   │   └── sitemap.ts            # 双语站点地图（含 hreflang）
│   ├── components/
│   │   ├── layout/               # SiteHeader / SiteFooter / LocaleSwitcher / PlaceholderPage
│   │   ├── ui/                   # 通用基础组件
│   │   └── astrology/            # ChartWheel / ZodiacStrip / BirthChartForm / Share*Buttons / BirthProfileFields / SaveProfileButton / PrivacyControls / StartSourceTracker
│   ├── features/
│   │   ├── horoscope/            # 每日天象计算、固定规则与双语文案
│   │   ├── zodiac/               # 十二星座双语内容资料
│   │   ├── birth-chart/          # 出生资料与星盘计算
│   │   │   ├── validation.ts     # 全部 API 共用的出生资料校验与 DST 分类
│   │   │   ├── share-card.ts     # 1080x1920 自包含分享卡 SVG 生成器
│   │   │   ├── share-image.ts    # SVG→PNG、下载与 Web Share API 适配
│   │   │   └── data/             # GeoNames 离线城市库与旧 slug 别名
│   │   ├── ai-reading/           # 知识库、深度解读、主题问答与可选 LLM 润色层
│   │   └── compatibility/        # 双人交叉相位、共振指数、双语解读与分享卡
│   ├── i18n/
│   │   ├── routing.ts            # locales / defaultLocale / localePrefix
│   │   ├── request.ts            # 读取 locale 并加载 messages
│   │   └── navigation.ts         # 带 locale 的 Link/router
│   ├── lib/
│   │   ├── env.ts                # 环境变量 zod 校验
│   │   ├── profile-store.ts      # 浏览器本地档案/同意/导出/清除
│   │   ├── analytics.ts          # 匿名转化事件与 UTM 来源归一
│   │   ├── rate-limit.ts         # 内存令牌桶限流
│   │   ├── brand.ts              # 品牌名单一真源（BRAND_NAME）
│   ├── seo.ts                # canonical / hreflang 元数据构造
│   │   ├── utils.ts
│   │   └── supabase/             # 预留目录（当前 lean 模式未连接）
│   ├── types/index.ts            # BirthProfile / NatalChartCore / AiReading
│   └── proxy.ts                  # next-intl 语言路由（Next.js 16 的 middleware 新约定）
├── supabase/
│   └── schema.sql                # 可选商业化建表与 RLS 策略（当前未启用）
├── scripts/
│   ├── verify-chart.mjs          # 星盘与城市搜索确定性验收脚本（21 项）
│   ├── verify-share-card.mjs     # 分享卡 SVG 确定性验收脚本（9 项）
│   ├── verify-acceptance.mjs     # 五项目标端到端验收脚本（7 项）
│   ├── verify-day3.mjs           # 十二星座与每日运势验收脚本（19 项）
│   ├── verify-phase2.mjs         # AI 占星师与爱情合盘验收脚本（21 项）
│   ├── verify-day8-10.mjs        # 隐私、限流、SEO、引流与事件统计验收脚本（25 项）
│   ├── verify-interaction-flow.mjs # 跨页会话草稿与复用交互验收（3 项）
│   ├── verify-content-quality.mjs  # 15 问 15 答、相位入文与合盘质量验收（9 项）
│   ├── verify-weather.mjs          # 天气情境层独立性与双语验收（10 项）
│   ├── simulate-ten-users.mjs      # 十国十星座全流程模拟（326 项）
│   ├── simulate-social-creators.mjs # 十位达人分享意愿模拟（220 项）
│   ├── verify-legal.mjs            # 版权条款、许可清单、品牌真源与存证验收（12 项）
│   ├── verify-experience.mjs       # 双语错误边界、429 提示与结构化数据验收（6 项）
│   ├── check-mobile-375.py         # 375px 移动端与每日星签交互专项（25 项）
│   ├── rename-brand.mjs            # 以 src/lib/brand.ts 为真源一键改名
│   ├── build-evidence-manifest.mjs # 生成原创内容 SHA-256 存证清单
│   ├── render-*-report.mjs         # 模拟报告 HTML 渲染
│   └── build-cities.py           # GeoNames 离线城市库构建脚本
├── evidence/
│   └── content-hashes.json         # 22 项原创内容资产 SHA-256 与整体指纹
├── .env.example                  # 可入库，仅空值
├── .gitignore                    # 忽略 .env* 但放行 .env.example
├── AGENTS.md
├── THIRD_PARTY_NOTICES.md         # 461 个依赖包与 GeoNames 数据许可清单
├── next.config.ts                # next-intl 插件
├── package.json
└── tsconfig.json
```

## 出生星盘（Birth Chart）计算引擎与授权决策

- 计算库：`astronomy-engine` 2.1.19（**MIT**）负责太阳、月亮与十颗行星的地心黄经；`tz-lookup` 6.1.25（**CC0-1.0**）按经纬度解析 IANA 时区；上升点与中天由局部恒星时 + 纬度 + 真黄赤交角显式公式计算。
- 未采用 Swiss Ephemeris：其双许可为 AGPL（需整个 Vorunea 开源）或 Professional 商业授权 700 CHF / 6 年，与 lean 预算及闭源商业定位冲突。
- 严格分层：`calculator.ts`（纯天文计算 + 等宫制十二宫 + 五大主要相位固定容许度）→ `interpretation.ts`（双语规则解读）→ `/api/birth-chart`（zod 校验与服务端编排）→ `ChartWheel.tsx`（深空金色 SVG 星盘）与 `BirthChartForm.tsx`（行星位置表、相位列表、宫位表）。整盘深度解读接入可选 LLM，且只能基于已计算 JSON 生成文字，不得推断星盘位置。
- 宫位制明确为 **Equal House（等宫制）**：自上升点起每宫 30°，界面与 README 均标注，不冒充 Placidus 等分宫制；相位采用托勒密五相位（合 0° / 六合 60° / 刑 90° / 三合 120° / 对分 180°），容许度分别为 8° / 6° / 7° / 7° / 8°。
- 全球城市库：离线内置 **GeoNames `cities15000`（CC BY 4.0）共 34,318 个城市**，含英文/当地名、简体中文名（12,355 城）、ISO 国家代码、admin1 州/省、人口与 IANA 时区；数据文件 `src/features/birth-chart/data/cities.json`，由 `python3 scripts/build-cities.py /tmp/cities15000.txt` 可复现生成，并保留 159 个旧版 slug 别名。搜索走服务端 `/api/cities`，支持中英文、别名、同名城市按国家/州区分；不在列表中可展开「高级选项」手动输入经纬度。数据来源归属：GeoNames (https://www.geonames.org/)。
- 输入校验分层：前端禁止未来日期与空坐标；API 严格校验「城市 / 手动坐标」二选一、坐标有限数字与范围、地点名非空或留空兜底，并以出生地当地今天（非服务器 UTC 日期）拦截未来出生日期；时区一律由服务端从坐标解析，从不信任客户端传来的时区。
- 出生时间默认留空；留空或勾选「不知道出生时间」时按未知处理：不计算上升、中天与宫位，行星位置按当地中午 12:00 估算并在解读、月亮、相位列表、元素分布中显式标注估算，行星相位仍照常计算。若出生当天太阳跨越星座边界，另标 `sunSignEstimated` 并提示太阳星座需精确出生时间确认。元素分布按十颗行星落座数量统计（非权重），平局时 `dominantElements` 返回全部并列元素并显示为「并列最多」，不按代码顺序强行指定单一主导元素。
- 夏令时歧义策略：`resolveLocalWallTime()` 通过往返偏移校验区分正常 / 不存在（春季跳时）/ 重复（秋季回拨）三类当地时间。不存在的时间直接拒绝并返回 `NONEXISTENT_LOCAL_TIME`；重复时间返回 `AMBIGUOUS_LOCAL_TIME` 与两个 UTC 候选，由用户在界面明确选择「第一次（夏令时）/ 第二次（标准时）」，绝不默默猜测。
- 逆行：`PlanetPlacement.retrograde` 由天文计算层用 1 日地心黄经有限差分确定，太阳与月亮恒为 false，不交给 AI 推断。回归样本：水星 2026-11-10 00:00Z `216.3231°` → 2026-11-11 00:00Z `215.7134°`（`−0.6097°/天`，逆行）。
- 视觉方向：深空金色星盘圆盘（星座环 + 5° 刻度 + 宫位编号 + 相位连线 + 行星度分 + ASC/MC 轴线），对齐竞品参考图的「深空金」与可读数据面板风格；原生日期/时间选择图标通过 `color-scheme: dark` 显示为浅色。
- 确定性验证：`node scripts/verify-chart.mjs`（需先启动 dev/start 服务），共 **21 项**检查：春分太阳边界、十星一致性、纽约夏令时、上升点随时间变化、未知时间、南半球闰日、非法输入、等宫制宫头、相位容许度、未知时间宫位/相位、贵阳出生、未来日期（按出生地当地今天）、手动坐标与互斥、水星逆行回归样本、DST 不存在时间、DST 重复时间二选一、未知时间估算标记、GeoNames 全球城市搜索、太阳换座日估算标记、元素数量统计与平局并列。`node scripts/verify-share-card.mjs` 另做 **9 项**分享卡检查（画布尺寸、双语文案、隐私字段零泄露、星盘几何一致性、未知时间估算标记与虚线相位、太阳换座日标记、中英 12:00 一致性、中英折行、XML 合法性、下载文件名不含出生资料）。`node scripts/verify-acceptance.mjs` 再做 **7 项**五目标端到端验收（DST 重复时间第一次/第二次选择、不存在时间明确提示、API `dstChoice` 透传、分享卡估算状态保留、跨时区城市与手动坐标的时区/当地日期往返一致与按出生地当地今天拦截未来日期）。`node scripts/verify-day3.mjs` 另做 **19 项**十二星座与每日运势验收（双语资料完整性、键集一致、API 确定性与天文独立核对、已知满月/新月分类、日期边界、24 个星座详情页、双语运势页与首页链接）。

## 分享图导出（手机保存 / 社媒分享）

- 结果页提供「保存星盘图片」与「分享到社媒」两个按钮，全部在浏览器本地完成，出生资料不上传第三方。
- `share-card.ts` 生成 **1080×1920（9:16）** 自包含深空金色 SVG：完整星盘、太阳/月亮/上升、解读摘要、四元素分布、免责声明与 Vorunea 品牌水印；**不显示出生年月日、出生时间、出生地点、经纬度或时区**，下载文件名也不含出生资料，避免分享到社媒时泄露个人隐私。未知出生时间时显式标注「≈ 按当地中午 12:00 估算 · 虚线相位为估算」且不画 ASC/MC/宫位；太阳换座日在太阳字段加 `≈`。本地开发地址（`127.0.0.1` / `localhost`）不会印在分享图上，仅部署到正式域名后显示域名水印。
- `share-image.ts` 将 SVG 栅格化为 PNG，并分层处理分享：支持 Web Share API 文件分享的设备（iOS Safari 15+ / Android Chrome 等）可直接把图片发到微信、朋友圈、小红书、Instagram；不支持的浏览器自动降级为「保存图片 + 长按预览图保存」弹层，适配微信内置浏览器。

## 十二星座内容系统与每日运势（Day 3）

- 十二星座：`/zodiac` 列表 + `/zodiac/[sign]` 24 个双语详情页（静态生成），内容存于 `src/features/zodiac/data.ts`；中英文各自独立撰写，涵盖日期区间、象征、元素/模式/守护星、性格概述、优势、盲点、感情与事业倾向、趣味对应；首页星座条指向各自详情页，星座详情可跳当日运势与出生星盘。明确说明太阳星座日期为近似区间，交界日以出生星盘计算为准。
- 每日运势：`/horoscope` 与 `/api/horoscope`，默认显示 UTC 今天，可查询过去 30 天，未来与超范围日期返回 400（`FUTURE_DATE` / `DATE_OUT_OF_RANGE` / `INVALID_DATE`）。所选日期 **12:00 UTC** 的太阳、月亮、七颗行星黄经与月相照明率由 `astronomy-engine` 计算，全站访客同日结果完全一致。
- 透明规则：`focus = clamp(3 + 月亮与星座中点角度权重 + 守护星体相位权重, 1, 5)`。月亮与星座中点按一个星座宽度（±15°）判定合/六合/刑/三合/对分，和谐 +1/+2、紧张 −1；守护星体在当日天象中的托勒密相位加 ±1。1–5 颗星是「星象聚焦」强度指标，不是运气预测；页面完整披露计算口径与娱乐免责声明，规则版秒出，配置密钥后由 LLM 基于同一天文事实表生成个性化文案，不生成任何虚构星象数据。
- 文案分层：36 组主题解读（`THEME_NOTES`）与 12 条每日小动作（`DAILY_TIPS`）按日期确定性轮换，均为双语独立撰写；界面文案位于 `messages/{en,zh}.json` 的 `HoroscopePage` / `ZodiacPage`，键集 225/225 一致。
- 可选天气情境层（P2）：今日运势页可按所选城市显示 Open-Meteo 实况与一句行动提醒，`src/features/weather/context.ts` 按舒适区（约 20–30°C、湿度 ≤80%、无降水）与用户自报敏感度（偏爱暖阳 / 怕热 / 厌雨 / 无感）给出中英独立文案。数据与星盘计算完全隔离，不改变 `DailySky`、`SignForecast` 或聚焦指数；服务端代理 `/api/weather` 只接收数值经纬度、不请求浏览器定位、不上传出生资料，上游失败静默隐藏。

## AI 占星师与爱情合盘（Phase 2）

- 三层架构落地：`calculator.ts`（天文事实）→ `ai-reading/knowledge.ts` + `interpretation.ts` / `questions.ts` + `compatibility/`（固定占星知识规则与双语解读）→ `ai-reading/llm.ts`（可选 LLM 文字润色层）。所有 API 都接收出生资料后**在服务端重新计算星盘**，不信任客户端传来的星盘 JSON。共用 `birth-chart/validation.ts` 做城市/坐标互斥、出生地当地今天拦截未来日期、DST 不存在/重复时间分类。
- `/ai-astrologer` 与 `/api/ai-astrologer`：五段式个性化深度解读（核心身份 / 情绪底层 / 亲密吸引 / 行动边界 / 成长方向），附关键行星落点、个人相位与「本次引用的计算事实」折叠面板；支持 5 类主题快捷提问与自由提问。涉及明确人生结果、彩票、投资、婚期、医疗法律判断的问题固定拒答，不预测、不给出确定性承诺。
- 可选 LLM：服务端设置 `ASTRA_AI_API_KEY`（或 `OPENAI_API_KEY`）后，可选用任意 OpenAI 兼容接口生成解读；默认接入智谱 GLM（`ASTRA_AI_BASE_URL=https://bigmodel.io/v1`、`ASTRA_AI_MODEL=glm-5.3-flash`，单次约 $0.00055，注册即送试用额度、无需绑卡；国内站 bigmodel.cn 账号与 Key 不通用，需改用 `https://open.bigmodel.cn/api/paas/v4`）。`/birth-chart` 与 `/ai-astrologer` 的整盘深度解读由 `interpretDeepChart()` + `knowledge.ts` 生成结构化基线，再由 `generateChartReadingWithLlm()` 基于 `chartFacts()` 直接撰写并做两级缓存（进程内 30 分钟 + Upstash Redis 7 天）；`/ai-astrologer` 的主题与自由提问同样由 `generateAstrologerAnswerWithLlm()` 基于同一事实表生成并缓存，两处共用 `/api/birth-chart/reading` 与 `/api/ai-astrologer/answer` 轮询端点实现秒出规则版 + 后台 AI 替换。所有输出必须通过 `safeProse()` 事实校验（不新增星盘度数、不虚构上升/中天/宫位、不含确定性承诺），否则自动回退规则解读。未配置密钥时界面明确标注「规则解读」，不冒充 AI 生成。同一把 Key 同时点亮两页；`ASTRA_AI_ASTROLOGER_KEY` 仅作为可选隔离覆盖。

**全模块 AI 文案层**：同一把 `ASTRA_AI_API_KEY` 还点亮日/周/月运（`/api/horoscope[/weekly|/monthly]?sign=...&ai=1`，前端规则版秒出后自动替换）、个人星签（`/api/daily-draw/ai`）、合盘（`/api/compatibility` 后台生成 + `/api/compatibility/reading` 轮询）、职场视角（`/api/career/ai`），共用 `content-llm.ts` 的 `safeContentProse()` 事实守卫与两级内容缓存（进程内 30 分钟 + Upstash Redis 7 天）。十二星座详情页与 Journal 静态文案由 `scripts/generate-zodiac-ai.mjs` / `scripts/generate-journal-ai.mjs` 离线生成并固化为 `ai-copy.generated.ts` / `ai-entries.generated.ts`，保持静态预渲染、未来日期硬 404 与 SEO 结构不变。未配置密钥或校验未通过时，全部模块回退到已验证的规则文案。
- `/compatibility` 与 `/api/compatibility`：基于两人 `ComputedChart` 计算交叉相位（太阳/月亮/水星/金星/火星 + 已知上升，托勒密五相位容许度 7°/5°/6°/6°/7°），输出情绪默契、吸引与火花、沟通节奏、生活节拍四维分数与共振指数。公式公开：`50 + 和谐相位加权 − 紧张相位加权 + 合相加权 + 太阳元素关系修正`，限制 30–95；它是关系观察指标，**不是匹配成功率或关系寿命预测**。任一方出生时间未知时按当地中午 12:00 估算，明确标注并排除该方上升交叉相位。
- 隐私安全的合盘分享卡：`compatibility/share-card.ts` 生成 1080×1920 自包含 SVG（共振指数、四维条、交叉相位与估算标记），不含双方出生年月日、时间、地点、坐标或姓名；下载文件名固定 `Vorunea-爱情合盘.png` / `Vorunea-compatibility.png`。
- `node scripts/verify-phase2.mjs` 提供 **21 项**端到端验收（双语键集、页面渲染、深度解读结构与天文独立核对、未知时间安全、确定性、主题问答、拒答边界、DST 二选一与跳时、输入校验、共振几何与边界、独立 A/B 报错、分享卡隐私结构）。

## 隐私、安全、SEO 与内测准备（Day 8–10）

- **免注册与本地档案**：出生资料默认不保存；星盘/占星师/合盘结果页提供显式勾选的「保存到本机」按钮（`SaveProfileButton`），勾选后才写入浏览器 `localStorage`，最多 10 条并自动去重。`src/lib/profile-store.ts` 提供同意标记、读取、单条删除、JSON 导出与一键清除。任何保存动作都不向服务器上传出生档案。
- **隐私政策与删除入口**：`/[locale]/privacy` 用中英双语说明收集范围、服务端单次计算、可选 AI 处理边界、分享卡脱敏、匿名统计与用户权利；页面内置 `PrivacyControls`，可查看本机档案/事件计数、逐条删除、导出 JSON、二次确认后清空全部 Vorunea 本机键。
- **API 限流与安全头**：`src/lib/rate-limit.ts` 以每 IP + 路由的内存令牌桶保护全部 6 个 API（星盘 60 次/分、AI 占星师 40 次/分、合盘 20 次/分、城市与运势 120 次/分、事件 60 次/分），超限返回 `429` + `Retry-After` + `X-RateLimit-*`；`next.config.ts` 统一注入 CSP、`X-Content-Type-Options`、`X-Frame-Options`、`Referrer-Policy`、`Permissions-Policy`。
- **SEO 与 YouTube 引流**：`sitemap.ts` 生成 2 种语言 × 20 条路径（含 24 个星座详情页）及 hreflang；`robots.txt` 放行页面、屏蔽 `/api/`；每个页面生成 locale 准确的 canonical 与 hreflang；`/[locale]/start` 为视频引流落地页，读取 `utm_source` 归一为 youtube/shorts/organic/direct/referral，三步引导用户进入出生星盘。
- **匿名转化统计**：`src/lib/analytics.ts` 只记录事件名与粗略来源，不含出生资料、Cookie 或跨站追踪；浏览器本地计数 + `/api/events` 服务端持久化聚合。`src/lib/event-store.ts` 按「Upstash Redis（配置 `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`，兼容 `KV_REST_API_*`）→ Vercel 私有 Blob（配置 `BLOB_READ_WRITE_TOKEN` 或 OIDC）→ 本地 `.data/events.json` 原子写 → 内存兜底」四级自动选后端；首次接入 Redis 时自动把 Blob 中的历史计数迁移过去，保留最近 90 天，仅存白名单事件名/粗粒度来源/活动标签/UTC 日期/计数字段。`GET /api/events` 支持 `?days=N`（默认 30，上限 90）与 `?from=&to=` 跨天查询，返回 `byDay`、`byEvent`、`bySource`、`byCampaign`、`breakdown` 与当前 `storage` 模式；未配置外部存储时 Vercel Serverless 降级为内存计数并在响应中如实标注。浏览器端每 6 秒（或页面隐藏/离开时）把积压事件合批上报一次，服务端再在 6 秒窗口内合并为一次写入，单次访问只消耗个位数后端写入；接入 Upstash Redis 后不再消耗 Vercel Blob 的 2,000 次/月高级操作额度；生产环境通过 Vercel Marketplace 的 Upstash for Redis 集成注入 `KV_REST_API_*` 环境变量。
- **后续商业化预留**：`supabase/schema.sql` 已按 RLS 设计 `birth_profiles`、`natal_charts`、`ai_readings`、`purchases`、`subscriptions`、`content_events` 六张表，当前 lean 模式**未执行、未连接**。
- **产品决策（已定）**：当前保持免注册；注册登录与支付**合并为同一次上线**，不单独提前加账号体系。触发条件为出现跨设备同步已保存档案、会员订阅/付费报告、或历史星盘与解读回看三者之一；届时一次性接入 Supabase Auth（邮箱 Magic Link + Google/Apple OAuth）、启用上述 schema、迁移 `session-profile` 与 `profile-store` 到 `birth_profiles`、补服务器存储隐私条款与删除权接口，并挂 Stripe 订阅。

## 移动端 P0（可安装与 375px 走查）

- **PWA 安装**：`public/manifest.webmanifest`（`start_url="/en"`、`display="standalone"`、深空底色、192/512 `any` 与 `maskable` 图标、`/en/horoscope` 与 `/en/birth-chart` 快捷入口）；图标由 `scripts/build-pwa-icons.py` 按品牌星芒确定性生成，另有 180×180 `apple-touch-icon.png`。`layout.tsx` 输出 `themeColor="#0A0E1E"`、`appleWebApp` 与图标元数据。
- **主屏安装提示**：`src/components/layout/InstallPrompt.tsx` 中英双语，Android/Chrome 接 `beforeinstallprompt` 显示安装按钮，iOS Safari 显示「分享 → 添加到主屏幕」引导；会话内可关闭且只出现一次，不弹注册、不索取定位或通知权限。
- **375px 窄屏**：`scripts/check-mobile-375.py` 通过 Chrome DevTools Protocol 以 375×812 视口逐一核对 15 个中英页面，断言零横向滚动、可点区域 ≥ 40px、清单与主题色就位，并验证 iOS 安装提示出现与关闭、每日星签的打卡/首签/加抽/余额不足交互；表单复选项、高级选项、DST 二选一、日期与隐私按钮均已扩至 ≥ 44px 触控区，星盘圆盘字号同步放大。
- **正式域名开关（部署时）**：`NEXT_PUBLIC_SITE_URL` 设为正式域名后，canonical、Open Graph、sitemap、robots 与分享卡右下角域名水印一并生效；达人模拟中愿意分享的创作者由 7/10 提升至 9/10。本地预览刻意不显示水印。

## 每日星签与星尘积分体系（免注册阶段）

**产品定位**：`/[locale]/daily-draw` 提供每日一签，首签免费，加抽消耗「星尘 ✦」。星尘是免费、设备本地、不可购买/转让的积分，仅用于换一个当日天象视角再抽签；不与账号、支付挂钩，符合已拍板的「免注册，账号支付合并上线」约束。

**签文真实性**：24 张双语灵感签（稳住 / 顺流 / 高光三档，网感共情口吻，不含吉凶与预测）由 `src/features/daily-draw/fortune.ts` 以当日真实星象（日期序数、月亮星座、月相）作确定性种子选出，步长 5 与 24 互质，保证当日 6 签不重复；每张签打印对应的真实天体度数或月相/相位作为「星象依据」。语言切换不改变签号；星签独立于星盘计算，不改写运势结果。可选个人化：已保存出生资料的访客，签面附「和你星盘的关系」（今日月亮 × 本命日月，时间未知按正午估算并标注）。

**积分规则（单一权威实现：`src/features/daily-draw/ledger.ts`）**

| 事件 | 分值 | 频次 | 说明 |
| --- | --- | --- | --- |
| `welcome` 体验金 | +20 ✦ | 一次性 | 账本创建时的 `baseBalance`，新用户即可体验加抽 |
| `checkin` 每日打卡 | +10 ✦ | 每本机日期 1 次 | 手动点击领取 |
| `first_draw` 当日首签 | +5 ✦ | 每本机日期 1 次 | 免费抽第 1 签时发放 |
| `horoscope_visit` 打开每日运势 | +2 ✦ | 每本机日期 1 次 | 由 `HoroscopePointsGrant` 在挂载时发放 |
| `streak_3 / 7 / 14 / 30` 连续打卡 | +10 / +25 / +50 / +100 ✦ | 达成当天各 1 次 | 按连续自然日累计，断签归零重算 |
| `extra_draw` 加抽星签 | −10 ✦ | 每日最多 5 次 | 每天总计 6 签，余额不足明确提示 |

**防刷与一致性**：所有日粒度事件按设备本地日期 `YYYY-MM-DD` 去重；`highWaterDate` 拦截设备时钟回拨后的一切写入；余额始终由 `baseBalance + sum(entries.delta)` 重算，损坏或篡改的 balance 会被流水修复；流水超过 500 条时把最旧条目折叠进 `baseBalance`，重算不失真。不做分享/邀请加分，避免诱导分享与机器刷分。

**隐私与迁移**：账本仅存日期、积分、事件类型与流水，不含姓名、出生资料、坐标或设备标识；与 `astra.daily-draw.v1`（当日已揭晓签序号）一起加入 `LOCAL_DATA_KEYS`，隐私页一键清除与 JSON 导出同步覆盖，且无需保存出生资料的同意即可运行。账号与支付合并上线时，服务端账本成为权威来源，本机余额按 1:1 一次性迁移并以服务端事件流水去重，防止多设备叠加刷分。

### 内测部署步骤（Vercel）

1. 在 Vercel 导入本仓库，Framework Preset 选择 Next.js，Node 版本 22。
2. 设置 `NEXT_PUBLIC_SITE_URL=https://vorunea.com`（用于 canonical、Open Graph、robots.txt 与 sitemap.xml）；如需启用 AI 解读，再设置服务端 `ASTRA_AI_API_KEY`（智谱 GLM 国际站 bigmodel.io 创建 Key，默认 `ASTRA_AI_BASE_URL=https://bigmodel.io/v1` 与 `ASTRA_AI_MODEL=glm-5.3-flash`），绝不添加 `NEXT_PUBLIC_` 前缀。
3. 部署后访问 `https://vorunea.com/en`、`/zh`、`/robots.txt`、`/sitemap.xml` 核验。
4. YouTube 视频描述使用 `https://vorunea.com/en/start?utm_source=youtube` 或 `...&utm_source=shorts`，在 `/api/events` 查看匿名转化计数。
5. 保持免注册模式；到达商业化上线节点时，与支付一起一次性创建 Supabase 项目、执行 `supabase/schema.sql` 并接入 Supabase Auth + Stripe，不单独提前上线注册登录。

### 全量验收

```bash
node scripts/verify-chart.mjs        # 21 项
node scripts/verify-share-card.mjs   # 9 项
node scripts/verify-acceptance.mjs   # 7 项
node scripts/verify-day3.mjs         # 19 项
node scripts/verify-phase2.mjs       # 21 项
node scripts/verify-day8-10.mjs      # 25 项
node scripts/verify-content-quality.mjs   # 9 项
node scripts/verify-interaction-flow.mjs  # 3 项
node scripts/verify-weather.mjs      # 10 项
node scripts/verify-daily-draw.mjs   # 21 项
node scripts/verify-content-depth.mjs # 14 项
node scripts/verify-legal.mjs         # 12 项
node scripts/verify-experience.mjs    # 6 项
python3 scripts/check-mobile-375.py  # 25 项
```

合计 **177 项**端到端与确定性验收（13 个 `verify-*.mjs`）+ **25 项**375px 移动与每日星签交互专项；另有 `simulate-ten-users.mjs` **326/326** 与 `simulate-social-creators.mjs` **220/220** 两组行为模拟，总计 **748/748**；中英消息键 431/431 一致。

### 内容厚度升级（商业化前置门槛）

- `src/features/zodiac/data.ts`：十二星座双语内容补齐至对等，并为每星座新增可执行的 `action` 建议。
- `src/features/ai-reading/synthesis.ts`：纯函数从 `ComputedChart` 派生元素/模态分布、宫位集群、逆行清单、相位密度与日月关系的中英完整句，不引入任何未经计算的事实。
- `src/features/ai-reading/interpreter.ts`：五段解读重写为多句层次结构，新增 `actions` 三条可执行下一步；`AstrologerPanel` 同步展示；`questions.ts` / `free-question.ts` 补齐行动句并消除标点硬拼接与语病。
- `src/features/ai-reading/llm.ts`：`safeProse()` 增强为拒绝虚构度数、确定性承诺、事实表中不存在的星座名，以及未知出生时间下的宫位/轴点断言；LLM 层默认关闭，仅在配置 `ASTRA_AI_API_KEY` 时启用并强制事实回退。
- 中英厚度对等按**信息句数**而非原始字符数判定（汉字信息密度约为英文字符的 2.5 倍）；`verify-content-depth.mjs` 同时断言中英结构信号一致、标点规范、未知时间零虚构、跨用户整句复用受控与 `safeProse` 事实回退。
- 达人模拟中 C09「星盘图解课」专业厚度分由本地 69 / 部署 72 升为 **85 / 88**，越过 75 分分享门槛；本地愿意分享 8/10，正式域名后 10/10。

### 双语容错与搜索可见性

- **双语错误与 404 边界**：`src/app/[locale]/error.tsx`、`not-found.tsx` 提供品牌化重试与返回入口；根级 `src/app/not-found.tsx` 通过 `src/proxy.ts` 注入的 `x-astra-pathname` 请求头识别 `/zh` 前缀，使未匹配路由同样返回中文 404，不落到 Next 默认英文错误页。
- **429 限流友好提示**：`BirthChart.errorRateLimited` / `DailyDraw.errorRateLimited` 中英双语文案接入出生星盘、AI 占星师与爱情合盘三个主要表单，触发限流时显示等待约一分钟的明确提示而非通用错误。
- **结构化数据**：`src/lib/structured-data.ts` 在首页输出 `WebApplication` + `FAQPage` JSON-LD（中英各四问，覆盖真实天文计算、未知出生时间处理、免注册与隐私边界），`serializeJsonLd()` 转义 `<` 防止脚本闭合注入；`NEXT_PUBLIC_SITE_URL` 决定绝对 URL。

### 版权、服务条款与品牌配置

- **服务条款与版权页**：`/[locale]/terms` 中英双语八节，覆盖服务性质（娱乐与自我探索、非科学预测）、平台知识产权归属、用户输入与分享卡授权、AI 生成内容边界、第三方数据与许可署名、商标性使用、禁止行为与条款更新；已接入页脚、sitemap 与 canonical / hreflang。
- **第三方许可清单**：`THIRD_PARTY_NOTICES.md` 逐项核对 `package-lock.json` 的 461 个包，列明核心运行时依赖、GeoNames `cities15000`（CC BY 4.0）署名义务、MIT / ISC / BSD / Apache-2.0 / CC0-1.0 的保留声明义务，以及 `sharp` 传递依赖 LGPL-3.0、`lightningcss` MPL-2.0 的合规边界。
- **品牌单一真源**：当前品牌为 **Vorunea**（`vorunea.com`，中文呼名「沃露奈」）；`src/lib/brand.ts` 的 `BRAND_NAME` 为对外品牌名唯一配置入口；`node scripts/rename-brand.mjs <NewName> [--dry-run]` 同步替换源码、双语消息、PWA manifest、脚本与文档中的独立品牌词，不触碰 `ASTRA_AI_API_KEY` / `ASTRA_BASE_URL` 等环境变量键。布局元数据、首页标题与页脚直接引用该常量。
- **原创内容存证清单**：`node scripts/build-evidence-manifest.mjs` 生成 `evidence/content-hashes.json`，记录 22 项原创文案、规则、SVG 模板与许可声明的 SHA-256 及整体指纹 `aggregateSha256`，供提交可信时间戳或作品登记时作为时间证据；不宣称 AI 生成文字的独家版权。

## Day 1 验收清单

- [x] Node.js、npm、Git 正常运行
- [x] 创建 astra 项目（Next.js 16.5.3）
- [x] 本地开发服务器可运行
- [x] 安装 next-intl 4.17.5、lucide-react、zod
- [x] `/en` 与 `/zh` 路由可访问，语言切换可用
- [x] 中英文首页展示不同文案
- [x] 环境变量模板与安全红线配置
- [x] Git 仓库初始化并完成首次提交

## 安全红线

- `OPENAI_API_KEY`、`SUPABASE_SERVICE_ROLE_KEY` 只能放在服务端，绝不添加 `NEXT_PUBLIC_` 前缀。
- `.env.local` 已被 `.gitignore` 忽略，禁止提交。
- 用户出生资料属于个人信息；`/[locale]/privacy` 已提供隐私政策、导出与一键删除入口，当前默认仅存本机、不上传。
- API 限流为单机内存实现，若部署到多实例/Serverless 环境，建议替换为边缘或 Redis 分布式限流。
