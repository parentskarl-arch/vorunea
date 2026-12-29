# Third-Party Notices / 第三方许可声明

本文件列明 Vorunea 产品使用的第三方软件、数据与字体资源的许可证及归属。Vorunea 为闭源商业项目，源码不公开；下表所列开源组件按其各自许可证使用，并保留相应版权与许可声明。

_Version / 版本：2026-12-29。依据 `package-lock.json` 的依赖树（共 461 个包）逐项核对。_

## 1. 核心运行时依赖 / Core Runtime Dependencies

| 组件 | 版本 | 许可证 | 用途 |
| --- | --- | --- | --- |
| `astronomy-engine` | 2.1.19 | MIT | 天文计算引擎（行星位置、月相、黄道坐标） |
| `tz-lookup` | 6.1.25 | CC0-1.0 | 经纬度到 IANA 时区映射 |
| `next` | 16.5.3 | MIT | Web 框架与服务端渲染 |
| `react` / `react-dom` | 19.3.1 | MIT | UI 运行时 |
| `next-intl` | 4.17.5 | MIT | 中英双语路由与消息 |
| `zod` | 4.6.7 | MIT | 输入校验 |
| `lucide-react` | 1.96.0 | ISC | 图标 |
| `intl-messageformat` | 12.2.2 | BSD-3-Clause | 消息插值（next-intl 传递依赖） |
| `sharp` | 0.35.6 | Apache-2.0 | 服务端图像优化（Next.js 传递依赖） |
| `@swc/core` | 1.16.32 | Apache-2.0 / MIT | 服务端编译（Next.js 传递依赖） |

## 2. 数据资源 / Data Resources

| 资源 | 来源 | 许可证 | 署名义务 |
| --- | --- | --- | --- |
| 离线城市库 `cities15000`（34,318 城） | [GeoNames](https://www.geonames.org/) | CC BY 4.0 | **必须署名**：`GeoNames — https://www.geonames.org/`。已在 README、构建脚本与产品服务条款页中保留。 |
| 时区数据 | `tz-lookup` 内置（基于 IANA tzdb） | CC0-1.0 | 无强制署名，保留原始许可声明 |
| 天气实况 | Open-Meteo API（仅实时请求，不落库） | 免费非商业/署名条款 | 天气情境卡片标注数据来源 Open-Meteo |

## 3. 传递依赖许可证汇总 / Transitive License Summary

按 `package-lock.json` 中 461 个包统计：

| 许可证 | 数量 | 代表性组件 |
| --- | ---: | --- |
| MIT | 361 | `next`、`react`、`astronomy-engine`、`zod`、`tailwindcss`、`eslint` 等 |
| Apache-2.0 | 35 | `sharp`、`@swc/core`、`typescript`、`@eslint/*` |
| MPL-2.0 | 13 | `lightningcss`、`axe-core`（构建/开发期） |
| Apache-2.0 AND MIT | 11 | `@swc/core-*` 平台二进制 |
| ISC | 11 | `lucide-react`、`picocolors`、`lru-cache` |
| LGPL-3.0-or-later | 10 | `@img/sharp-libvips-*`（libvips 原生库） |
| BSD-2-Clause | 6 | `eslint-scope`、`espree`、`uri-js` |
| Apache-2.0 AND LGPL-3.0-or-later | 3 | `@img/sharp-win32-*`（仅 Windows 平台） |
| BlueOak-1.0.0 | 3 | `graceful-fs`、`minimatch` |
| BSD-3-Clause | 3 | `intl-messageformat`、`esquery`、`source-map-js` |
| CC0-1.0 | 2 | `tz-lookup`、`language-subtag-registry` |
| Apache-2.0 AND LGPL-3.0-or-later AND MIT | 1 | `@img/sharp-wasm32` |
| CC-BY-4.0 | 1 | `caniuse-lite`（构建期浏览器兼容性数据） |
| 0BSD | 1 | `tslib` |

## 4. 合规说明 / Compliance Notes

- **MIT / ISC / BSD / Apache-2.0 / CC0-1.0**：允许商业闭源使用与再分发；分发包含这些代码的产品时须随附版权声明与许可文本（本文件即用于满足该义务）。Apache-2.0 另要求标注修改过的文件。
- **LGPL-3.0-or-later（`@img/sharp-libvips-*`）**：`sharp` 在服务端通过动态链接使用 libvips。以 SaaS/Web 服务形式提供 Vorunea 时不触发源码开放义务；若未来分发包含该原生库的客户端或独立安装包，须按 LGPL-3.0 提供对应动态链接替换机制与许可文本。
- **MPL-2.0（`lightningcss`、`axe-core`）**：仅出现在构建与开发依赖中，不随生产产物分发；若修改其源文件并以二进制形式分发，须按 MPL-2.0 公开被修改文件的源码。
- **CC BY 4.0（GeoNames 城市库、`caniuse-lite`）**：须保留署名与许可链接；GeoNames 署名在产品服务条款页与 README 中均已呈现。
- **明确不使用**：Swiss Ephemeris（AGPL-3.0 需全项目开源或商业授权），已在项目技术决策中排除。

## 5. 字体与品牌资产 / Fonts and Brand Assets

- 界面字体由 `next/font/google` 加载 Geist / Geist Mono（SIL Open Font License 1.1），运行时由 Google Fonts 提供，仅加载字体文件，不收集用户出生资料。
- 品牌星芒图标、PWA 图标与分享卡 SVG 模板由 `scripts/build-pwa-icons.py` 与 `src/features/*/share-card.ts` 在本项目内生成，版权归 Vorunea 项目所有。

## 6. 更新方式 / Maintenance

依赖变更后运行 `node -e "const l=require('./package-lock.json'); console.log(Object.keys(l.packages).filter(k=>k.startsWith('node_modules/')).length)"` 核对包数，并同步更新本文件的版本与统计表。

若需任何第三方组件的原始许可全文，可在 `node_modules/<package>/LICENSE` 查阅，或访问对应许可证官网。
