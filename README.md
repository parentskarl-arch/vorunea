# ASTRA — Your Cosmic Guide

面向全球市场的中英双语 AI 占星 Web App（Phase 1：出生星盘已上线）。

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
│   │       ├── horoscope/        # 每日运势（Day 2-3）
│   │       ├── birth-chart/      # 出生星盘（Day 4-7）
│   │       └── zodiac/           # 十二星座（Day 3）
│   ├── components/
│   │   ├── layout/               # SiteHeader / SiteFooter / LocaleSwitcher / PlaceholderPage
│   │   ├── ui/                   # 通用基础组件
│   │   └── astrology/            # ZodiacStrip 等占星展示组件
│   ├── features/
│   │   ├── horoscope/            # 每日星座业务模块
│   │   ├── birth-chart/          # 出生资料与星盘计算
│   │   ├── compatibility/        # 爱情合盘（Phase 2）
│   │   └── ai-reading/           # AI 解读与 Prompt（Day 6）
│   ├── i18n/
│   │   ├── routing.ts            # locales / defaultLocale / localePrefix
│   │   ├── request.ts            # 读取 locale 并加载 messages
│   │   └── navigation.ts         # 带 locale 的 Link/router
│   ├── lib/
│   │   ├── env.ts                # 环境变量 zod 校验
│   │   ├── utils.ts
│   │   └── supabase/             # Supabase 客户端（Day 8）
│   ├── types/index.ts            # BirthProfile / NatalChartCore / AiReading
│   └── proxy.ts                  # next-intl 语言路由（Next.js 16 的 middleware 新约定）
├── scripts/verify-chart.mjs      # 星盘计算确定性验收脚本
├── .env.example                  # 可入库，仅空值
├── .gitignore                    # 忽略 .env* 但放行 .env.example
├── AGENTS.md
├── next.config.ts                # next-intl 插件
├── package.json
└── tsconfig.json
```

## 出生星盘（Birth Chart）计算引擎与授权决策

- 计算库：`astronomy-engine` 2.1.19（**MIT**）负责太阳、月亮与十颗行星的地心黄经；`tz-lookup` 6.1.25（**CC0-1.0**）按经纬度解析 IANA 时区；上升点与中天由局部恒星时 + 纬度 + 真黄赤交角显式公式计算。
- 未采用 Swiss Ephemeris：其双许可为 AGPL（需整个 ASTRA 开源）或 Professional 商业授权 700 CHF / 6 年，与 lean 预算及闭源商业定位冲突。
- 严格分层：`calculator.ts`（纯天文计算 + 等宫制十二宫 + 五大主要相位固定容许度）→ `interpretation.ts`（双语规则解读）→ `/api/birth-chart`（zod 校验与服务端编排）→ `ChartWheel.tsx`（深空金色 SVG 星盘）与 `BirthChartForm.tsx`（行星位置表、相位列表、宫位表）。AI 解读尚未接入；接入后也只能基于已计算 JSON 生成文字，不得推断星盘位置。
- 宫位制明确为 **Equal House（等宫制）**：自上升点起每宫 30°，界面与 README 均标注，不冒充 Placidus 等分宫制；相位采用托勒密五相位（合 0° / 六合 60° / 刑 90° / 三合 120° / 对分 180°），容许度分别为 8° / 6° / 7° / 7° / 8°。
- 城市表内置 163 个城市（覆盖中国全部省会与主要地级市，含贵阳，以及北美/欧洲/亚太/南美主要城市），支持中英文、拼音 id 与国家名实时搜索；不在列表中可展开「高级选项」手动输入经纬度。
- 出生时间默认留空；留空或勾选「不知道出生时间」时按未知处理：不计算上升、中天与宫位，行星位置按当地中午估算并提示月亮星座可能偏差，行星相位仍照常计算。时区与夏令时由 `tz-lookup` + `Intl` 解析，结果页同时显示 IANA 时区与 UTC 时间。
- 视觉方向：深空金色星盘圆盘（星座环 + 5° 刻度 + 宫位编号 + 相位连线 + 行星度分 + ASC/MC 轴线），对齐竞品参考图的「深空金」与可读数据面板风格；原生日期/时间选择图标通过 `color-scheme: dark` 显示为浅色。
- 确定性验证：`node scripts/verify-chart.mjs`（需先启动 dev/start 服务），覆盖春分太阳边界、十星一致性、纽约夏令时、上升点随时间变化、未知时间、南半球闰日、非法输入、等宫制宫头、相位容许度、未知时间宫位/相位、贵阳出生共 12 项。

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
- 用户出生资料属于个人信息，接入存储前需提供隐私政策与删除入口。
