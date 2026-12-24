# Lsky Pro+ 新版站点交接（lsky-next 分支）

Lsky Pro+ 新版（Rust 重写）的官网首页和用户文档，从 `lsky-website-next`（lsky-org/website 的 next 分支，WEB1、D1 批次）迁到本仓库的 `sites/lsky`。

- **分支**：`lsky-next`，变基到 origin/main 后快进推送到 main（2026-12-23 用户确认直接上线），由 Cloudflare Workers Builds 发布到 lsky.pro。上线核对结果见"上线核对"
- **来源**：文档见 lsky-pro-next 仓库 `docs/批次/D1-用户文档-交接.md`，首页见 `docs/批次/WEB1-新版官网-交接.md`

## 迁移内容 {#content}

### 文档

| 项目 | 做法 |
|---|---|
| 新版文档 | D1 的 50 页原样复制到 `sites/lsky/docs/`，地址 `/docs/<页面>`，内容未改 |
| 新版侧栏 | 按 D1 的 `docs/sidebar.md` 写进站点配置（7 组），`sidebar.md` 本身不复制 |
| `/docs/` | 跳到 `/docs/introduce` |
| 付费版 V2.x | 原 `docs/guide/*`、`docs/advanced/*` 共 21 页和图片移到 `docs/archive/enterprise/v2/`，两个目录合并（文件名不重复），介绍页改为该目录的 `index.md` |
| V2.x 链接 | 页面之间的相对链接已改为同一目录；主题页链接多退两级 |
| 版本下拉 | 标题"V3.x"，菜单为 V3.x（当前）、付费版 V2.x、付费版 V1.x、开源版 V2.x、开源版 V1.x；V2.x 页面顶部显示"这是旧版本（付费版 V2.x）的文档" |
| 主题页 `/themes` | 保留，移出导航，开头注明只适用于付费版 V2.x，"开发主题"链到 V2.x 文档 |

### 首页

| 项目 | 做法 |
|---|---|
| 版块 | WEB1 的 15 个版块全部保留，顺序和文案不变，没有合并 |
| 首屏 | 单张大截图（图库的时间线视图），见下"首屏改回单张截图"。上线时的瀑布流（截图和照片混排）不是用户的意思，已撤回 |
| 并排卡片等高（用户定） | API 与 MCP 两张卡片用 subgrid，标题、说明、终端三行在两张卡片之间对齐，终端高度取较高的一个；部署一节的终端拉伸到与左侧要点列同高。其余并排卡片（存储、AI、价格）本来就在同一网格行中等高。手机上卡片上下排列，不做等高 |
| 组件 | 迁入 LsHero、LsFacts、LsFeature、LsCards、LsTabs、LsApi、LsDeploy、LsWindow、LsHome；价格、常见问题、结尾改用共用主题的 SxPlans、SxFaq、SxCta，不复制主题 |
| 2.x 首页 | LsAi、LsAlbum、LsCloud、LsHandle、LsMod、LsMore、LsOps、LsStore 等组件删除，2.x 截图和 `public/photos/` 删除（main 上仍有） |
| 截图 | WEB1 的 12 张 × 浅深两套（1440 × 900，2 倍）复制到 `public/screenshots/`，清单 `.vitepress/theme/screenshots.json` |
| 截图脚本 | WEB1 的 `screenshots.mjs`、`seed-shots.mjs`、`fetch-photos.py`、`photo-sources.json`、`README.md` 放进 `sites/lsky/scripts/`，命令改为 `pnpm --filter ./sites/lsky shots`；2.x 的截图环境脚本（`setup.sh`、`seed-demo.php` 和旧的 `screenshots.mjs`）删除；`photos.md`（照片清单）保留 |
| 品牌色 | 改为 WEB1 按新版默认主题色定的 #0a6c90（深色链接 #5eb0d7），全站生效，旧版本文档也随之变色 |
| 分享图 | `og.png` 用新版图库的深色截图重新生成，底色光晕改为新品牌色，副标题改为"自部署的图床程序" |
| 站点描述 | "图床和云端相册程序"改为"自部署的图床程序" |

### 站点配置

- **导航**：文档、价格（`/#pricing`）、社区（论坛、Telegram 群组）、授权（购买授权、授权中心、正版查询）、版本下拉，右侧 GitHub 图标仍链到开源版仓库。2.x 专用的「主题」「接口文档」（apifox）、「演示」（v2.lskypro.com）移出导航，V2.x 文档中的对应页面仍链到它们
- **购买和试用**：购买授权链到 `huohuastudio.com/products/lsky-pro#plans`，申请试用和授权中心链到 `huohuastudio.com/products/lsky-pro`（沿用现有配置）
- **统计**：沿用现有的 Google Analytics 编号；标识沿用现有的 `logo.png`
- **Mermaid**：打开（新版介绍页有一张结构图），主题入口注册 Mermaid 组件，写法同 Keepbay

### 共用主题的改动（三个站点都受影响，已构建三个站点确认）

- **SxPlans 的对比表改为可选**：`rows` 不传时不显示"查看完整对比"。新版只有一个版本，对比表没有意义。Keepbay、Novaix 照常传 `rows`，不受影响
- **排除 `scripts/`**：共用配置加 `srcExclude: ['scripts/**']`。原来 `sites/lsky/scripts/photos.md` 被生成为线上页面 `/scripts/photos`，合并后这个页面消失（返回 404），属于修正

## 旧地址跳转 {#redirects}

Workers 静态资源支持 `_redirects`（放在构建产物根目录，支持 `*` 和 `:splat`，同一来源取最上面的一条；已查 Cloudflare 文档确认）。规则写在 `sites/lsky/public/_redirects`，全部 301。锚点由浏览器保留，V2.x 页面的锚点没有改，带锚点的旧链接仍然有效。

| 旧地址 | 新地址 |
|---|---|
| `/docs/guide/` | `/docs/archive/enterprise/v2/` |
| `/docs/guide/introduce`（含带尾斜杠、`.html` 的写法） | `/docs/archive/enterprise/v2/` |
| `/docs/guide/getting-started` | `/docs/archive/enterprise/v2/getting-started` |
| `/docs/guide/requirement` | `/docs/archive/enterprise/v2/requirement` |
| `/docs/guide/declaration` | `/docs/archive/enterprise/v2/declaration` |
| `/docs/guide/install` | `/docs/archive/enterprise/v2/install` |
| `/docs/guide/upgrade` | `/docs/archive/enterprise/v2/upgrade` |
| `/docs/guide/migrate` | `/docs/archive/enterprise/v2/migrate` |
| `/docs/guide/faq` | `/docs/archive/enterprise/v2/faq` |
| `/docs/guide/import` | `/docs/archive/enterprise/v2/import` |
| `/docs/guide/storage` | `/docs/archive/enterprise/v2/storage` |
| `/docs/guide/group` | `/docs/archive/enterprise/v2/group` |
| `/docs/guide/payment` | `/docs/archive/enterprise/v2/payment` |
| `/docs/guide/login` | `/docs/archive/enterprise/v2/login` |
| `/docs/guide/process` | `/docs/archive/enterprise/v2/process` |
| `/docs/guide/handle` | `/docs/archive/enterprise/v2/handle` |
| `/docs/guide/ai` | `/docs/archive/enterprise/v2/ai` |
| `/docs/advanced/` | `/docs/archive/enterprise/v2/` |
| `/docs/advanced/theme` | `/docs/archive/enterprise/v2/theme` |
| `/docs/advanced/separate-deploy` | `/docs/archive/enterprise/v2/separate-deploy` |
| `/docs/advanced/cache` | `/docs/archive/enterprise/v2/cache` |
| `/docs/advanced/openapi` | `/docs/archive/enterprise/v2/openapi` |
| `/docs/advanced/command` | `/docs/archive/enterprise/v2/command` |

旧版本（`/docs/archive/free/v1/`、`/docs/archive/free/v2/`、`/docs/archive/enterprise/v1/`）的地址不变。新版文档的地址（`/docs/storage`、`/docs/faq` 等）与 2.x 的旧地址没有重名。

**本机验证**：在 `sites/lsky` 中用 `npx wrangler dev` 提供构建产物（读 `_redirects` 和 `html_handling`），上表的地址都返回 301 并跳到对应页面，`/docs/guide/install.html` 先跳到 `/docs/archive/enterprise/v2/install.html` 再由 `html_handling` 去掉扩展名。lsky.pro 经供应商 CDN 回源到 workers.dev，跳转由 Worker 返回；CDN 是否缓存 301 要在上线后看一次（Lsky 的 CDN 曾缓存 404 三天）。

## 与 WEB1、D1 的差异 {#diff}

| 项目 | WEB1、D1 | 本仓库 |
|---|---|---|
| 主题 | 复制共用主题后裁剪，用 npm | 引用 `packages/theme`，pnpm 工作区 |
| 侧栏 | 构建时读 `docs/sidebar.md`（`.vitepress/sidebar.ts`） | 写在站点配置中，与另外两个站点一致；`sidebar.md` 和 `sidebar.ts` 不迁 |
| 文档地址 | `theme.docsHome` 取侧栏第一页 | `links.ts` 的 `DOCS_URL` 和站点配置的 `DOCS_HOME`（都是 `/docs/introduce`） |
| 价格 | 自己的 LsPricing（3:2 两张卡片） | 共用的 SxPlans（两张等宽卡片），试用按钮为描边按钮，下方说明退款和授权中心 |
| 白底版块的截图底板 | 浅灰卡片（`--sx-card`，#f5f5f7） | 共用的 `.sx-plate`（浅色下为掺品牌色的 `--sx-panel`，W28c 定的做法）；浅灰底版块中仍直接放 |
| 深色截图 | 加 1px 细线 | 去掉：本仓库约定只有 Keepbay 描边 |
| 常见问题 | 标题下写"更多内容见文档" | 链到文档的常见问题页（写在 `index.md` 中，构建时检查坏链） |
| 导航 | 文档、价格、授权 | 另有社区、正版查询、版本下拉和 GitHub 图标 |
| 统计、标识、分享图 | 没有 | 沿用本站的统计和标识，分享图重新生成 |
| 截图脚本 | 独立脚本 | 原样迁入，没有改用共用的 `scripts/shots-lib.mjs`（要连新版实例重截验证，见下"待办"） |
| 文档内容 | — | 与 D1 逐字相同（D1 最后的提交 2bea28d，含 W11、W12 的同步） |

WEB1 交接中"侧栏有 11 个页面没有写"已过时：D1 的 50 页都已写完，构建时没有坏链。

## 检查 {#checks}

- `pnpm build`（三个站点）通过，坏链检查开着；`pnpm typecheck` 通过
- 首页 1440 浅深、390 浅深，文档页 1440 和 390，V2.x 页面：无横向溢出、无坏图、无控制台错误，淡入元素全部显示
- 截图显示宽度：1440 宽时浅灰底版块 1200px、白底版块（有底板）1136px；390 宽时 342px、310px
- GPT 看图结论见下"看图检查"

## 看图检查 {#visual}

首页 1440 浅色整页、深色首屏、390 浅深两段，文档页和 V2.x 页面，压缩后交给 GPT 看图：

- **文档介绍页的 Mermaid 图显示为源码**：Lsky 站点原来没有打开 mermaid。已在站点配置加 `mermaid: true`、主题入口注册 Mermaid 组件（同 Keepbay），浅深两种配色下都渲染成图，GPT 复看确认
- **Mermaid 多行方框的末行下半部分被裁切**：见下"Mermaid 图的检查"，已修
- **页尾重复出现首屏**：整页截图的拼接假象，DOM 中只有一个 h1，最后一个版块后只有页脚，驳回
- 其余未发现问题（无重叠、裁切，底色交替正常，深色下可读，手机上价格卡片和常见问题排布正常，旧版本提示条正常）

## Mermaid 图的检查 {#mermaid}

Lsky 站点原来没有打开 mermaid（WEB1 复制主题时去掉了），新版介绍页的结构图显示成源码。已在站点配置加 `mermaid: true`，主题入口按 Keepbay 的写法注册 Mermaid 组件。

全站共 3 处 mermaid 代码块，浅色、深色下都已渲染为图表（线上核对）：

| 页面 | 图 |
|---|---|
| `/docs/introduce` | 部署结构图 |
| `/docs/archive/enterprise/v2/theme` | 主题的生命周期、默认主题的请求流程（2.x 文档，原来在线上一直显示源码，这次一并修好） |

**标签裁切（共用主题，三个站点一起修好）**：多行方框的末行下半部分被裁掉。原因是 mermaid 按 1.5 倍行高计算方框高度，标签中的 `<p>` 却被正文样式 `.vp-doc p` 设成 28px（16px 字号下 1.75 倍），每行多出 4px，三行的标签超出 12px。在共用的 `styles/base.css` 中把图中标签的行高设回 1.5。用 DOM 比较每个标签的文字高度和方框高度（未缩放）：修改前 Lsky 介绍页 10 个标签、Keepbay 架构页全部标签都超出方框，修改后 Lsky 3 张图、Keepbay 架构页、Novaix 的 agent 页都没有超出；GPT 看浅深两版确认没有裁切、文字垂直居中。

2026-12-23 12:12 发布后（2312548）在线上复查：lsky.pro 的介绍页和 2.x 主题页、keepbay.app 的架构页、novaix.cc 的 agent 页，浅色、深色下都没有超出方框的标签。

## 上线核对 {#online}

2026-12-23 11:48 推送 main（2013c25 → b9df7e0，快进，没有改写历史），约 6 分钟后 lsky.pro 首页更新为新版。在线上核对（lsky.pro 和 www.lsky.pro 结果相同）：

| 项目 | 结果 |
|---|---|
| 首页 | 200，标题"Lsky Pro+ \| 自部署的图床程序"；瀑布流 4 列、13 张图全部加载（之后改回单张截图，见"首屏改回单张截图"）；价格 ¥299.99 |
| 新版文档 | `/docs/` 跳到介绍页，`/docs/introduce`、`/docs/faq`、`/docs/storage` 200；介绍页的 Mermaid 图已渲染 |
| 版本下拉 | 在介绍页从「新版」下拉点「付费版 V2.x」，进入 `/docs/archive/enterprise/v2/`，顶部显示"这是旧版本（付费版 V2.x）的文档"，侧栏为 V2.x 的侧栏 |
| 其他旧版本 | `/docs/archive/enterprise/v1/`、`/docs/archive/free/v2/` 200 |
| 旧地址跳转 | `/docs/guide/introduce`（含尾斜杠）、`/docs/guide/install`、`/docs/guide/storage`、`/docs/advanced/theme`、`/docs/advanced/openapi` 都 301 到对应的 V2.x 页面 |
| 404 | 不存在的地址返回 404 和站点的 404 页面；`/scripts/photos`、`/_redirects` 返回 404 |
| 静态文件 | 首屏照片、截图、分享图 200 |

## 待用户决定 {#decisions}

1. **首页的动效**：本仓库约定写的是"大量随滚动联动的动效（固定舞台）"，Keepbay 首页按 W34 改为静态图文。WEB1 照 Keepbay W34 做成静态图文，只有统一的淡入上移，本批沿用。需要固定舞台时要另做一批
2. **版本下拉的标题**：已定（2026-12-23）。版本号从 3.0.0 起，标题改为"V3.x""V3.x（当前）"，见"版本菜单改为 V3.x"
3. **手机宽度下截图看不清**：截图是 1440 × 900 的完整界面，390 宽时只显示 310–342px（约 0.22 倍），界面文字看不清；1440 宽时约 0.79–0.83 倍，低于本仓库 0.85 的达标线，也没有 1 倍、1.25 倍图。Keepbay 的做法是窄屏换手机截图、卡片中截局部，都要连新版实例重截。建议正式发布前按 Keepbay 的做法补手机截图，或在窄屏把功能版块的截图改为局部图。**F12b 已处理**：窄屏换用手机截图，见下文「F12b 截图重截」；宽屏的大图仍低于 0.85，按本仓库对完整界面大图的约定接受
4. **导航中去掉的 2.x 入口**：「主题」「接口文档」「演示」只适用于 2.x，已移出导航；社区（论坛、Telegram）和 GitHub 图标（开源版仓库）是否仍放在新版的导航中
5. **品牌色**：改为新版的 #0a6c90 后，旧版本文档也是这个颜色
6. **标识**：新版没有标识，暂用现有的 `logo.png`；分享图中也是它
7. **试用**：授权中心的试用和激活还没有实现，「申请试用」暂链到授权中心产品页
8. **"2.x 的授权可以用于新版"**：已定（2026-12-23）：已购买旧版授权的用户免费使用 V3，旧授权码直接激活；旧版不再更新。首页常见问题已加，见下文「旧版授权和旧版维护」
9. **域名**：站点配置是 `https://lsky.pro`，本仓库 CLAUDE.md 的表格写的是 www.lsky.pro（原有的不一致，未改）
10. **截图重截**：功能全部完成、产品改名为 Lsky Pro+ 后统一重截（协调转达），届时一并处理第 3 条的手机截图。**F12b 已重截**，见下文

## 上线后要同步的 {#after-merge}

- **CLAUDE.md**（不在 git 中，在主目录手动改）：
  - "首页截图 › Lsky"一节改为新版的截图方式：脚本 `sites/lsky/scripts/screenshots.mjs`（独立脚本，未接 shots-lib），实例准备见 `sites/lsky/scripts/README.md`；1440 × 900 的完整界面按 2 倍截，浅深各一张；截图中不能出现"示例""测试"等字样。F12b 起另有 390 × 700 的手机截图（3 倍，窄屏换用），实例数据用 lsky-pro-next 的演示数据加 `seed-shots.mjs`，清单记文件摘要、首页按 `?v=` 引用（不再需要换文件名）
  - "首页"一条的 Lsky 部分：新版首页按 Keepbay W34 的静态图文写法（待用户确认）
- **docs/plan.md**：已在"Lsky 新版"一节记下本批的情况

## 精简 {#simplify}

按规则做了 simplify（复用、精简、效率、层次四个子任务）：

- **已改**：首屏截图宽度的重复规则删掉；API 卡片中终端的上边距原来在 LsHome 全局样式和 LsApi 中各写一份、互相覆盖，合为一处；LsTabs 多余的一层 template 去掉，`lead` 改为必填（两处调用都传）；LsDeploy 的标题和说明样式改用 LsHome 中已有的共用规则（`.ls-list`）
- **跳过**（都要同时改 Keepbay 或 Novaix 已上线的代码，超出本批范围，见"遗留"）：macOS 标题栏样式、浅色下加深次要文字两处与 Keepbay 逐字相同；首屏延伸到导航栏下的写法与 Keepbay 相同；Mermaid 组件可以由共用主题按 `mermaid` 配置自动注册
- 效率方面未发现问题（Mermaid 本体按需动态加载，隐藏的截图不下载）

## 遗留 {#leftover}

- **与 Keepbay 重复的首页样式**：IntersectionObserver 淡入（含样式）、macOS 标题栏（`.ls-mac` 与 `.kb-mac` 逐字相同）、浅色下加深的次要文字（`--sx-text-2: #56565b`、`--sx-text-3: #6e6e73`）。可以提到共用的 showcase.css 和 motion.ts，Keepbay 改用共用的写法；次要文字如果改共用默认值，Novaix 也会变深，要先确认
- **Mermaid 的注册**：现在每个用 Mermaid 的站点在主题入口自己注册组件（三站同样写法）。可以把 `mermaid` 放进 themeConfig，由共用主题的 enhanceApp 按配置注册，三个站点一起改
- **截图脚本未接共用的出图模块**：同 Keepbay 的已知局限，以后重截时一起改
- **构建提示** `The language 'caddyfile' is not loaded`：D1 文档的反向代理页用了 `caddyfile` 代码块，Shiki 不带这种语言，按纯文本显示，不影响构建
- D1 交接中的产品问题、开发中的页面（Docker 安装、授权和激活、从旧版导入）照旧，功能实现后在本仓库补写

## 首屏改回单张截图 {#hero}

2026-12-23 用户看了线上的瀑布流首屏后指出：要的是一张大截图，图库切到"时间线"视图再截，不是截图和照片的拼贴。

| 项目 | 做法 |
|---|---|
| 版式 | 恢复 WEB1 的首屏：标题、介绍、两个按钮，下面一张完整界面的截图（`LsWindow`，macOS 标题栏，`priority` 优先加载）。1440 宽时显示 1200px，390 宽时 342px |
| 删除 | 瀑布流的组件代码和 `public/photos/` 的 9 张照片；结尾的来源说明改回"截图中的照片" |
| 截图 | 图库截图（只有首屏用）重截：脚本打开图库后在工具栏的「视图」中选「时间线」再截。1440 × 900 按 2 倍，浅色、深色各一张，与其他截图相同 |
| 改名 | `photos` → `gallery`、`upload` → `queue`、`dashboard` → `overview`，原因见下"CDN 缓存的旧截图" |
| 程序版本 | lsky-pro-next main 的 f8264bb3（前端 12:14 的精简批次之后），在主仓库构建后把 `target/debug/lsky` 复制出来运行，8766 的服务没有重启 |
| 实例 | `~/.config/lsky-pro-next/view-main` 的副本（数据库用 `.backup` 复制），端口 18766，按 `scripts/README.md` 准备：存储「测试」、开发用的相册名和描述改掉，管理员外观改为跟随系统、图库格子大小改为默认的 176，上传 20 张图库照片，原有的 34 张模拟图片移到最近删除，未读通知标为已读（原来铃铛上有"10"）。只做了图库页用得到的处理，用户邮箱、工单等其他页面的数据没有处理，重截其他截图时按 README 补齐 |

截图中时间线只有一个分组（"2026年12月23日 周三"）：20 张照片都是当天上传的。看图确认：时间线为选中状态，照片全部加载，没有弹窗、提示条、未读角标、"测试""示例"字样和本机地址，浅深两张内容一致。侧栏相册为旅行、家人、城市街景、风景、精选合集、待整理、封面图、工作截图。

检查：`pnpm build`（三个站点）和 `pnpm typecheck` 通过；本地预览 1440、390 宽，浅色、深色下首屏只有一张截图，显示与主题对应的一张，无横向溢出、无控制台错误，不再请求 `/photos/`。

### CDN 缓存的旧截图 {#cdn-stale}

5b69909 发布后（12:44 首页 HTML 已更新），线上的 `/screenshots/photos-*.webp` 仍是 2.x 官网的旧图（2048 × 1280），带查询参数请求时才是新图。逐个比对后，`photos`、`upload`、`dashboard` 三组共 6 个文件与仓库不一致，其余截图、`og.png`、`logo.png` 一致。

原因：这三个文件名 2.x 官网也用过。lsky.pro 的供应商 CDN 不理会源站的 `max-age=0`，按扩展名长期缓存图片（响应头 `l-via-c` 中 l1-age 约 50 万秒，即 5～6 天前缓存的）。所以 b9df7e0 上线以来，首页的上传、运营看板两节显示的也一直是 2.x 的截图。

处理：三组截图改为 2.x 没有用过的名称（`gallery`、`queue`、`overview`），站点组件、清单、截图脚本和 `og.mjs` 同步修改，不依赖在 CDN 控制台刷新。截图脚本开头注明了不要再用 2.x 的名称。以后替换同名文件（包括 `og.png`、`logo.png`）时，要么换文件名，要么请用户在 CDN 控制台刷新。

**线上核对**（29ae800，12:47 推送）：先轮询 workers.dev 源站，12:51 新文件返回 200 后再请求正式域名（避免 CDN 缓存 404）。lsky.pro 和 www.lsky.pro 的首页 HTML 引用 `gallery`、`queue`、`overview`，6 个文件的哈希与仓库一致。无头浏览器在 lsky.pro 上量首屏：1440 宽浅深各显示对应的一张，显示 1200px（原图 2880 宽），390 宽 342px，无横向溢出、无控制台错误、无失败请求；看图确认是时间线视图（日期分组"2026年12月23日 周三"），浅色页配浅色截图、深色页配深色截图。

## 版本菜单改为 V3.x {#v3}

2026-12-23 用户定：版本菜单不叫"新版"，版本号从 3.0.0 起。站点配置 `versions` 的标题改为"V3.x"，当前项为"V3.x（当前）"，与旧版本的"付费版 V2.x"写法一致。介绍页顶部的提示框标题和其中把当前版本称为"新版本"的说法同步改为 V3.x。

没有改的：首页常见问题、API 卡片和 FAQ、升级等页面正文中"新版和旧版""新版本"的说法，它们是正文中与 2.x 的对比或泛指升级后的版本，不是导航或提示。需要统一时另做。

## 按代码审查修正文档 {#review-fix}

2026-12-23 按 lsky-pro-next 的四份文档审查（`docs/批次/文档审查-A～D`）修正 `sites/lsky/docs/` 中的新版文档，提交 f049b4a，47 个页面，增 497 行、删 433 行。不涉及 archive/ 和首页。

取舍原则（协调定）：与代码不符的说法全部改正；边界条件只补会让用户误解或操作失败的；文案按"文案语感"。审查意见有疑问的都读代码核对过，没有发现审查有误的条目。

| 审查 | 范围 | 条数 | 采纳 | 不采纳 |
|---|---|---|---|---|
| A 开始使用与参考 | 12 页 | 正文 60、待确认 4 | 49 | 15 |
| B 图库与接口 | 13 页 | 47 | 43 | 4 |
| C 系统设置 | 10 页 | 61 | 58 | 3 |
| D 运营与管理 | 12 页 | 60 | 60 | 0 |

不采纳的理由类别：

- **按正式版写**（A 6 条）：2.x 授权可用、导入工具、旧客户端和旧令牌的说法保留；价格、品牌名「Lsky Pro+」、Linux 发布包、Caddy 和 Nginx 示例、ShareX 等客户端的操作步骤保留
- **纯边界细节**（A 7 条、C 2 条）：如密码和用户名长度上限、分片续传的适用入口、CDN 刷新的等待状态、通行密钥的 `localhost` 例外、汇率上限、商业功能关闭时的定价页说明
- **只能改代码解决**（A 2 条、C 1 条）：见下一节
- **未经验证，保持原样**（B 2 条）：从访达复制文件后粘贴上传、上传后自动复制链接，取决于浏览器，审查也未实测
- **原说法对读者没有区别**（B 1 条）："安全操作只能在网页上完成"
- **品牌名保留**（B 1 条）

采纳的条目中也舍去了纯边界的子项（如名称 1～64 字符、每人最多 50 个视图、导出最多 10,000 行、只展开前 100 条失败明细）。D 的 `metrics:collect` 用法已按代码改正，cli.md 中的说明原本正确。

12:45 推送 main（5b69909 → f049b4a，快进），12:47 线上更新。在 lsky.pro 抽查：install、backup、ai-settings、users、storage-migration、photos、webhooks 均为 200，且是修正后的内容（本机健康检查带 `Host` 头、恢复流程先处理旧的运行状态再启动、AI 驱动列出 Google Gemini、修改管理角色的入口为「修改资料」、迁移后刷新源存储、双击打开查看器、Webhook 示例时间戳 1797841800）；www.lsky.pro 结果相同。

## 交给协调的代码问题 {#code-issues}

审查中发现、文档无法通过改写说法解决的问题，均在 lsky-pro-next：

1. **通知面板只显示部分事件**：网页面板只展示图库任务、备份失败、工单和举报。站点群发、支付成功、退款、订阅到期、超额清理、邀请奖励、Webhook 停用、图片被屏蔽、数据导出完成、申请注销、付款冲突都不显示，但计入未读数。`web/src/shell/notifications.tsx:141`。文档暂把数据导出写成"回导出页下载"，修好后可改回"完成后发送通知"
2. **站内信模板不影响网页面板**：「通知模板」只改通知 API 的标题和正文，面板使用前端文案，管理员改模板后在网页上看不到效果。`web/src/shell/notifications.tsx:210-224`
3. **站点图标设置不生效**：可以保存，引导接口也返回，前端没有应用到标签页图标。`web/src/router.tsx:97-105`。文档仍按设置项本身描述
4. **删除冻结中的账号仍可经接口重置密码**：网页隐藏了操作，后端 `reset_password` 没有冻结检查。`crates/account/src/actions/users.rs:255-268`
5. **OpenAPI 与实现不一致**：
   - Webhook 测试推送和投递记录的描述（测试等待响应、不重试、不计入自动停用；保留 100 条只算已结束的记录）：`crates/api/openapi/api.json` 第 821、937 行附近
   - 图片水印宽度、文字水印最大行宽写成按图片宽度，实际按短边：`crates/api/openapi/image.json:1269-1275`、`1343-1348`
6. **OpenAPI 标题和 MCP 服务标识仍为 Lsky Pro**：官网用 Lsky Pro+，审查称已有改名安排，请协调确认。`crates/api/openapi/openapi.json:5`、`crates/api/src/http/handlers/mcp.rs:86-90`
7. **待确认：迁移的位置判断可能过严**：本地或对象存储与 SFTP、FTP、WebDAV 之间一律不能迁移，对象存储与 SFTP 服务器不可能重叠。如是有意设计，文档现在的写法正确。`crates/storage/src/location.rs:155-188`

## 产品版本统一写 V3 {#v3-name}

2026-12-23 按协调要求，首页和新版文档正文中指代产品版本的"新版""新版本"改为"V3"（提交 0bbe854，7 个文件）：首页常见问题两条、首页 API 版块、常见问题中 2.x 授权和升级两条、V1/V2 兼容接口页、2.x 主题页的说明，以及站点配置的注释和截图脚本说明。

保留的"新版"不指代产品版本：易支付的新版接口（RSA）、协议的新版本、升级页中泛指的新版本。archive/ 未动。

13:09 推送 main，13:12 线上更新。在 lsky.pro 抽查：首页常见问题和 API 版块已是"V3"，首页不再有"新版"；`/docs/faq`、`/docs/api-v1`、`/themes` 为新内容；www.lsky.pro 相同。

## 同步 W14 的代码修复 {#w14-sync}

2026-12-23 lsky-pro-next 的 W14（main `7b159036`）修了上文"交给协调的代码问题"中的第 1～5 项，按它的交接同步文档（提交 895ed9e，5 个文件）：

| 页面 | 改动 |
|---|---|
| notifications | 通知列表每条显示完整的标题和正文，点击转到相关页面，站点群发点击后不跳转；站内信模板的修改直接显示在通知面板中 |
| account | 数据导出改回"完成后发送通知，点击通知回到本页下载" |
| site | 网站图标不填时使用浏览器的默认图标 |
| users | "删除中"的账号不能再重置密码或删除（后端也拒绝） |
| webhooks | 测试推送等接收端响应或 10 秒超时；投递记录保留最近 100 条，只删除更早的已结束记录，总数可能超过 100 |

14:03 推送 main，14:06 线上更新，在 lsky.pro 和 www.lsky.pro 抽查这五页均为新内容。第 6 项（OpenAPI 和 MCP 的品牌名）、第 7 项（迁移位置判断）不在 W14 中，文档未变。

## 首页细节修正 {#polish}

2026-12-23 按协调的检查报告修正 lsky.pro 首页的几处细节。

| 项目 | 做法 |
|---|---|
| 手机上的截图（F12b 起改为手机截图，见下文） | 宽度 ≤760px 时，`LsWindow` 中的截图固定按 1080px 宽（界面的 0.75 倍）显示，窗口改为 4:3，只露出 `focus` 表中指定的局部（每张截图一个左上角坐标，按 1440 × 900 的界面计）。窗口比截图宽时不留空。窗口上覆盖一个只在窄屏显示的按钮（右下角"查看完整截图"），点击后在新标签页打开当前主题的原图。宽屏不变（1440 宽时仍为 1200、1136px） |
| 价格、常见问题的标题 | 只在 Lsky 首页改为居中，常见问题改为单栏，问题列表 760px 宽居中。共用的 SxPlans、SxFaq 不改，Keepbay、Novaix 不受影响 |
| 说明链接和页脚链接 | 价格下的「授权中心」、常见问题下的「常见问题」、结尾的「维基共享资源」、页脚的「软件许可协议」统一为 14px、品牌色、无下划线、悬停加下划线。常见问题下的说明文字改为 14px 次要文字，与价格、结尾下方的说明一致。页脚的样式在新文件 `site.css`（只对 Lsky） |
| 点击区域 | 上面四个链接加上下 12px 的内边距（行内元素不占版面），点击区域约 41px 高。手机菜单中的深浅色按钮用伪元素向外扩 4px，点击区域 44px，外观仍是 36px |
| sitemap | 源站（workers.dev）的 sitemap.xml 中已没有 `/scripts/photos`（b9df7e0 起共用配置有 `srcExclude: ['scripts/**']`）。lsky.pro 上仍有，是 CDN 缓存的旧文件（`age` 约 27 小时，带查询参数请求时就是新的），要在 CDN 控制台刷新 `/sitemap.xml`，或等缓存过期 |
| 深色跟随系统 | 未改。本仓库约定"全站默认浅色，不跟随系统，访客切换后记住选择"（用户 2026-11-18 定），三个站点共用。要改需用户确认 |

顺带修正（共用主题，三个站点都受影响）：深浅色按钮在深色下应显示太阳，实际一直显示月亮。原因是 scoped 样式中的 `:global(.dark) .appearance-button .moon` 被编译成 `.dark{display:none}`，后面的选择器丢了。这些按 `html.dark` 和位置选择的规则移到非 scoped 的样式块中，已在 Lsky 首页的导航栏和手机菜单中确认浅色显示月亮、深色显示太阳。

## 旧版授权和旧版维护 {#old-license}

2026-12-23 用户定：已购买旧版授权的老客户免费使用 V3，旧授权码直接激活；旧版不再更新、不再修复问题，已部署的站点可以继续使用。据此修改（提交 8d24bfd），"待用户决定"第 8 项改为已定：

- **首页常见问题**：新加"已购买旧版授权，可以免费使用 V3 吗？"，放在"V3 和旧版有什么不同"之后，回答中同时写明旧版不再更新
- **介绍页**：V3.x 提示框中"2.x 的授权可以直接用于 V3.x"改为上述两条
- **常见问题**：`#old-license` 改为"已购买旧版授权，可以免费使用 V3 吗？"（锚点不变）；新加"旧版还会更新吗？"（`#old-version`）

V3 文档中原本没有"旧版继续维护"之类的说法。archive/ 未动。

16:03 推送 main，16:06 线上更新。在 lsky.pro 抽查首页常见问题、介绍页提示框、常见问题页，均为新内容；www.lsky.pro 相同。

## 截图窗口加细线 {#shot-border}

2026-12-23 用户要求：程序左侧边栏的底色与官网背景几乎一样，截图边缘看不出来，给官网上的程序截图加一圈细线。

- **范围**：首页所有截图窗口（`.ls-mac`，即 LsWindow：首屏、各功能版块、分段切换）。新版文档中没有程序截图；旧版本文档的图片不在这次的范围内
- **样式**：1px，颜色用共用的 `--sx-line`（浅色 `rgba(0,0,0,0.1)`、深色 `rgba(255,255,255,0.14)`，与分隔线相同），跟随窗口圆角，不加阴影
- **写法**：画在盖住整个窗口的 `::after` 上（内阴影，`pointer-events: none`），不占尺寸。先试了 Keepbay 的 `outline` 内收 1px 的写法，窄屏时局部裁剪的截图是定位元素，会盖住 outline，所以改用伪元素
- **CLAUDE.md**（不在 git 中）的"首页"一条已同步：Lsky 的截图窗口有细线，卡片不描边

## 手机上的标签组和价格卡片 {#mobile-tabs-plans}

2026-12-23 用户在手机上看到的问题，与截图细线一起修改。

- **分段切换的标签组**（审核与运营、界面一览）：窄屏（≤760px）时原来会换成两行，选中项的背景贴着容器边、第二行只有一个标签。改为一行等宽的分段控件（四周 4px 内边距，标签 14px、不换行），与桌面端的胶囊样式一致，没有用横向滚动
- **价格卡片**：只在 Lsky 首页调整（共用的 SxPlans 不改）。大号价格与上下的间距都为 16px，说明行高 1.6，列表上 24px、下 32px，列表每项上下 12px、行高 1.5。两张卡片用同一套间距

## 站点时区 {#site-timezone}

2026-12-23 lsky-pro-next 的 W15（main `5594a2db`）新增站点设置「站点时区」（默认 Asia/Shanghai），没有用户偏好时日期按站点时区计算。按它的交接同步文档：

- **site**：站点信息表加「站点时区」
- **account、albums**：外观时区不设置时跟随站点时区（原为跟随浏览器）
- **ai、ai-settings、groups**：每天、每月 AI 次数按站点时区的自然日、自然月
- **backup**：每日备份时间按站点时区，去掉"（UTC）"和本地时间换算
- **dashboard、cli**：指标每天北京时间 00:15 汇总（固定钟点，不随站点时区变化），日期按站点时区；`metrics:collect` 的日期按站点时区
- **photos、storage**：访问统计和命名规则的日期按站点时区

未改：Webhook 的 `X-Lsky-Timestamp`（UTC Unix 时间戳）、backup 中数据库恢复语句的时区设置。

## F12 客户文档 {#f12}

2026-12-24 夜间（用户授权无人值守），按 lsky-pro-next 阶段 5 计划 F12 和各批次交接编写面向客户的部署文档。分支 `lsky-f12`，只在本地提交，未合并 main、未推送，等用户看过后发布。

### 改动的页面

| 页面 | 改动 |
|---|---|
| install（重写） | 下载（GitHub Releases 固定地址、校验）、x86_64 和 arm64、服务器配置建议（P17）、安装步骤改为：放程序和 `.env.example` → 填 `APP_URL` → 生成密钥（SQLite 可省略）→ systemd → 日志中的安装令牌 → 反向代理 → 安装向导；去掉 `admin:create` 一步；HEIC 改为 `heif-dec` 或 `heif-convert`，列出 Debian 12、Ubuntu 24.04 的安装命令（F5） |
| docker（原留空） | 镜像、标签、挂载整个 `/srv/lsky`、空 `APP_KEY` 的问题、SQLite 和 MySQL/PostgreSQL 的 compose、`PUID`/`PGID`、`exec` 执行命令、网关地址作 `TRUSTED_PROXIES`、健康检查、60 秒停止宽限、容器中的备份、升级、HEIC 派生镜像（F9b 第 6 节） |
| panels（新） | 宝塔：终端中按 systemd 安装或用「Docker › 容器编排」；添加站点、SSL、反向代理（发送域名 `$host`），补 `client_max_body_size` 和 `X-Forwarded-Proto`；不建议进程守护管理器（Supervisor 默认 10 秒停止）。1Panel：「容器 › 编排」、删除编排会删目录的提醒、反向代理网站 |
| setup（重写前半） | 安装向导 4 步（令牌、运行环境检查项、管理员与站点、激活）；"添加存储"改为向导已创建"本地存储"时可跳过 |
| license（原留空） | 激活前在授权中心绑定域名、访问地址与 `APP_URL` 一致、能否激活的主机、激活入口和 `license:activate`、失败原因、试用、状态、每 8 小时刷新、3 天提醒 14 天受限、连续 3 次拒绝、受限的影响和原因、更换域名、删除本地证书 |
| upgrade（重写） | 检查更新、在线升级六步和条件（F8b、F7b）、`lsky upgrade`、手动升级、Docker、多实例、回退（`lsky.previous`）；更正"`migrate --force` 会建库"（F4 后的 `migrate` 不建库） |
| import（原留空） | 付费版和开源版命令行导入（先启动一次服务再停止，再预检、导入、启动、激活、补算）、参数、时区、存储转换和 `--storage-option`、本地存储旧链接的 Nginx 配置（付费版 `alias`、开源版 `/i/` 的 `try_files`，含 SVG 安全头和 `Host`）、原图保护对照文件的 `map` 与 301、导入内容、再次导入；Chevereto、EasyImage 网页导入；失败项原因；32 MiB 上限；FTPS 自签名证书（`SSL_CERT_FILE` 合并根证书）；`imports:manage` 需配合 `storages:manage`；Docker 中导入；未导入的数据（两种旧版各一张表） |
| multi-instance（新） | 要求、`MULTI_INSTANCE`、必须一致的配置、共享 `data/`、迁移锁和定时任务、升级（F4、部署.md） |
| reverse-proxy | 必须转发 `Host` 的警告、完整的 Nginx 站点配置、宝塔和 1Panel 的核对项、Docker 网关、旧链接指向导入页、本机健康检查带 `Host` |
| faq | 去掉"开发中"；新增安装令牌、端口占用、权限、根证书、PID 1、文件名大小写、时区、激活地址不一致、授权受限、不能在线升级、容器 unhealthy；HEIC 一条更新 |
| cli | `setup:token`、`license:activate`、`upgrade`、`import:lsky-pro`；`admin:create` 在向导前使用的后果；更正 `migrate` 不建库 |
| configuration | `APP_KEY` 自动生成；新增"部署方式"：`MULTI_INSTANCE`、`LSKY_CONTAINER`、`SSL_CERT_FILE` |
| mail-sms | W16：华为云、七牛云、云片、Twilio 和通用 HTTP 接口（字段、变量、示例） |
| registration | W18：通用 OAuth2 / OIDC 驱动的字段和限制 |
| domains-cdn | W20：占位图 |
| backup | Docker 镜像中的导出程序、升级前自动备份 |
| roles | 权限一览加"导入" |
| introduce、processing | HEIC 的说法改为 libheif 命令行工具 |
| 站点配置 | 侧栏"开始使用"加「宝塔和 1Panel」「多实例」 |

### 检查

- `pnpm --filter ./sites/lsky build` 通过（坏链检查开着），`pnpm typecheck` 通过；脚本核对了全部 `./页面#锚点` 链接都存在
- 本地预览 15 个改动的页面，1440、390 宽无横向溢出、无脚本错误

### 已定（2026-12-24 用户定，按推荐方式处理）

1. **镜像名称**：保持 `huohuastudio/lsky-pro`（12-24 下午用户改定为 Docker Hub 的 `0xxb/lsky-pro`，不推阿里云，见下方"镜像名称"一节）
2. **下载地址**：用 GitHub Releases（`github.com/huohuastudio/lsky-pro-releases`），暂不提供国内镜像
3. **设置菜单的写法**：沿用「设置 › …」
4. **试用期**：写明 3 天（授权中心已建 3 天试用方案），license 已改
5. **面板操作**：宝塔、1Panel 保留现有写法，panels 开头注明以面板实际菜单为准
6. **Debian 12 从零安装的验收**：另行安排，不阻塞发布
7. **站点名称默认值**：已是 Lsky Pro+

### 写进文档、需要代码批次跟进的事项（lsky-pro-next）

W21（lsky-pro-next main `5156cc32`）已修：`import:lsky-pro` 自动创建 `data/`、支持 Chevereto 5.x、外部下载失败写明原因、失败项导出为中文名称、EasyImage 顶层站点文件不导入、`--help` 写明两种旧版。文档已同步（第二个提交），导入页中"先启动一次服务"的步骤已删除，Docker 中改为先 `key:generate` 再导入、最后启动。

仍待跟进或核实：

1. **FTPS 自签名证书**：文档给出 `SSL_CERT_FILE` 的做法（F11b 在本机 macOS 构建上实测有效，Linux 上未实测；只写在 systemd `Environment=` 中，写在 `.env` 是否生效未验证）
2. **导入页面中的"部署说明"链接**（F10e 第 3 节第 2 项）：可以链到 `https://lsky.pro/docs/import#lsky-pro`
3. **Chevereto、EasyImage 的旧链接**：文档只写"在 Web 服务器中继续提供旧的图片目录"，EasyImage 的 `/i/` 写法参照开源版，均未实测

### 未改的

- archive/ 下的旧版文档
- 其他页面中与本批无关的说法（如 F2 的全站相册、分享管理没有进入 roles 的权限一览，未核对）

### 同步 W22、F11a {#f12-w22}

lsky-pro-next 的 W22（main `9c50451b`）让 MariaDB 站点支持程序中的备份，F11a 完成部署形态的远端验证。第三个提交同步：

- **upgrade**：删去"MariaDB 需要手动升级"，改为三种数据库都需要导出程序；新增"停止服务期间的上传"：经 Nginx 上传时停止服务，客户端在上传结束后得到 502，属正常现象，需要重试（F11a 第 7 项）
- **backup**：表格加 MariaDB 11.4（`mariadb-dump`，没有时用 `mysqldump`，必须是 MariaDB 的客户端，Oracle 的 `mysqldump` 会失败、自检警告；备份记录的类型显示为 MySQL；`require`、`verify-ca` 时验证证书和主机名）；恢复一节加 MariaDB 的要求（同版 `mariadb` 客户端、沙箱模式行）和恢复脚本（照 `docs/部署.md`）；旧运行状态的 SQL 标为"MySQL 和 MariaDB"
- **docker**：备份表加 MariaDB（镜像中没有客户端，从数据库一侧备份）；停止一节加 502 的说明
- **faq**：找不到导出程序一条加 MariaDB；新增"停止或升级时上传返回 502"
- **configuration**：`max_allowed_packet` 的说明与部署说明一致（MySQL、MariaDB 都至少 128 MiB）
- Ubuntu 24.04 需要 `libheif-plugin-libde265` 已在 install 和 faq 中（F11a 实测确认），未改


## F12b 截图重截 {#f12b}

2026-12-24 按 lsky-pro-next 阶段 5 的 F12b 第二部分，产品改名为 Lsky Pro+ 后重截首页的全部截图，并按"待用户决定"第 3 条为窄屏补手机截图。分支 `lsky-f12b`（在 `lsky-f12` 之上），只在本地提交，未推送、未合并 main。

### 截图实例

| 项目 | 做法 |
|---|---|
| 程序 | lsky-pro-next main 的 `33e38b0a`（代码与 W25 `14f624aa` 相同，含 F12b 改名），带 `license-testing` 特性构建后复制出来运行；之后按普通方式重新构建，主仓库的 `target/debug/lsky` 已恢复。截图后 main 又合并了支付相关的修复（`758475e0` 等），不涉及截图中的界面 |
| 安装 | 新的站点目录，端口 8770，`APP_URL=http://lsky.localhost:8770`。经安装向导的接口创建管理员，站点名称为向导预填的 `Lsky Pro+`；用本机的授权中心替身（18917）激活。8766 的本地演示实例没有动 |
| 数据 | lsky-pro-next 的 `scripts/demo/seed.mjs`（34 张示例照片、相册、标签、分享、广场、套餐、工单、举报），再用新写的 `scripts/seed-shots.mjs` 补充截图用的数据（用户、处理规则、定价、工单对话、点赞、无访问码的分享、两年的看板指标），做法见 `sites/lsky/scripts/README.md`。在第二个新实例上从头跑过一遍，结果相同 |
| 照片 | 图库等用演示站的 34 张；上传队列另从维基共享资源下载 6 张 CC0 照片（浅色、深色各 3 张）。`photo-sources.json` 改为这 40 张的来源 |

### 重截的清单

12 张截图 × 浅色、深色 × 两种尺寸，共 48 个文件：

| 名称 | 宽屏（1440 × 900，2 倍） | 手机（390 × 700，3 倍） |
|---|---|---|
| gallery（首屏） | 图库，时间线视图 | 同左 |
| queue | 上传 3 张后的上传队列 | 同左（队列在底部） |
| share | 访客打开的分享页「自然风光」（不设访问码） | 同左 |
| rule | 处理规则「商品图」：缩放、文字水印、清除元数据、输出格式 | 同左，往下滚到「删除规则」完整露出 |
| pricing | 访客的定价页，各套餐选 365 天：专业版带限时活动价和剩余时间，另有团队版 | 同左，往下滚到团队版的价格完整露出 |
| overview | 运营看板，12 个月 | 同左，滚到第一张图表 |
| users | 用户列表 | 同左（卡片列表） |
| tickets | 三条对话、已关闭的工单 | 同左，滚到对话末尾 |
| viewer | 查看器和右侧信息栏 | 竖幅照片「哈尼亚灯塔」的查看器，不显示信息栏（见"交给协调的程序问题"） |
| album | 相册「自然风光」 | 同左 |
| explore | 图片广场 | 同左 |
| appearance | 个人设置的外观 | 同左 |

分享图改为 `og-v3.png`（用新的深色图库截图重新生成），站点配置的 `ogImage` 同步修改，`og.png` 删除。新版文档（`docs/` 中 archive 以外的页面）没有引用程序截图，不需要重截。

看图检查（Sonnet 子 agent，三轮）：没有加载中、弹窗、公告条、未读角标、拼写红线，没有"测试""示例""演示"和本机地址，站点名都是 Lsky Pro+，浅深两套内容一致。第一、二轮发现的问题已处理：定价页未开启（开启支付）、看板环比几千个百分点（指标改为两年）、用户容量全为 0 和时间相同、演示用户的用户名和空邮箱、工单三条对话在同一分钟、手机截图在按钮和价格中间截断。

### 窄屏的处理

做法同 Keepbay：宽度 ≤760px 时换用程序手机布局的截图，不再显示局部裁剪和「查看完整截图」按钮。

- **LsShot**：每种主题一个 `<picture>`，`<source media="(max-width: 760px)">` 指向手机截图，只下载用到的一张。不再经过共用的 SxShot（SxShot 不支持按宽度换图），浅深切换的样式写在 LsShot 中
- **LsWindow**：窄屏时窗口最宽 400px、居中，删去 `focus` 表、局部裁剪和全图按钮。外框按用户的决定（2026-12-24）改为 CSS 画的手机外框：圆角 44px 的机身、8px 边框（颜色与 macOS 标题栏相同，浅色 #e8e8ea、深色 #2c2c2e），外沿 1px 细线，屏幕圆角 36px，不画刘海和按键；宽屏仍是 macOS 窗口。390、600、760 浅深和 761、1440 下由子 agent 看图确认
- **显示尺寸**：390 宽的手机上窗口 310–342px（手机界面的 0.8–0.88 倍）；761px 以上仍是桌面截图（1440 宽时 1200、1136px）
- **CDN 缓存**：截图文件名不变，清单中记文件摘要 `v`，首页以 `?v=` 引用（12-23 核对过：这个 CDN 带查询参数请求时取的是新文件）。以后重截不用再换文件名
- **检查**：`pnpm --filter ./sites/lsky build`、`pnpm typecheck` 通过。本地预览 1440（浅深）、1280 × 600、761、760、600、390（浅深）：每个截图窗口只显示一张，761 以上是桌面截图、760 以下是手机截图，主题对应，无横向溢出、无控制台错误；打开全部分段标签后下载 12 张（深色页面另有首屏浅色图的预加载，原有行为）。首页 390 宽浅深 7 个版块、700 宽交给子 agent 看图，窗口居中、间距正常

alt 文字随截图修改：首屏（按日期分组的时间线）、上传（三张）、图片处理（四个步骤）、定价（年付价格）、看板（近 12 个月）、查看器、相册「自然风光」。

### 用户的决定

已定（2026-12-24，协调转达）：

1. **手机截图的外框**：改用 CSS 画的手机外框，不套 macOS 标题栏（已改，见上）
2. **直接写入数据库的数据**（看板两年的历史指标、用户已用容量、注册和登录时间、工单时间）：接受
3. **截图中的套餐和价格**（截图实例中站点运营者的示例套餐，与 Lsky Pro+ 本身的售价无关）：接受
4. **`?v=` 是否被 CDN 区分**：发布后由协调在 lsky.pro 上核对；如果仍是旧图，请在 CDN 控制台刷新 `/screenshots/`

### 交给协调的程序问题（lsky-pro-next）

1. **查看器在手机上打开信息栏时图片只剩一条**：390 宽时信息栏与图片左右并排，图片约 180px 宽、标题被截断。手机截图因此改为不显示信息栏
2. **角色组的单文件上限填 50 MiB 时提示"此项格式不正确"**：接口建组时 `limits.max_file_size` 为 52428800 返回 422，10 MiB 可以。可能是上限校验，但提示没有说明原因（未查代码）

### 临时环境

截图实例在本会话的 scratchpad（`site/`，程序 `bin/lsky`），截完后按 PID 结束；授权中心替身是 `~/.config/lsky-pro-next/license-stub` 中原有的进程，没有动。

## F12、F12b 发布 {#f12-release}

2026-12-24 用户定 F12 的待确认项按推荐方式处理（见上方"已定"），合并 `lsky-f12b`（含 `lsky-f12`）到 main 并发布。

### 同步 lsky-pro-next 当天的变化

依据 lsky-pro-next main 的 `docs/部署.md`（`fa18fb7e`、`9c3801f6`）、`docker/compose.*.yaml`（`736dd5e4`、`9c3801f6`）和 03 文档 7.4 节（F15，`a941bde7`、`9152467c`）。

| 页面 | 改动 |
|---|---|
| security（新） | 管理权限的授予（`settings:manage` 等六项只授予完全信任的管理员）、反向代理后必须配置 `TRUSTED_PROXIES`（后果表）、生产环境不用 `debug`、`trace` 日志、内部服务只监听回环或内网、开启短信注册时同时开启人机验证、Chevereto 网页导入明文传输、HEIC 解码程序。侧栏"开始使用"末尾加「安全建议」 |
| reverse-proxy | 可信代理一节改为"必须配置"并加后果表；新增"返回'请求无效'"一节（原因、处理、本机 curl 判断） |
| docker | MySQL compose 示例的数据库密码改为必填的 `${LSKY_DB_PASSWORD:?…}`，命令先以 `umask 077` + `read -rsp` 写入 `.env`（需 bash）；说明两个 `.env` 的区别，备份一节加上 compose 目录的 `.env`；代理一节说明必须配置 `TRUSTED_PROXIES` |
| moderation | 驱动表加 NsfwJS、通用 HTTP 接口；新增两节的字段、变量、判定方式；"自建服务的地址"说明允许内网、`NO_PROXY` 和权限 |
| configuration | 日志：`RUST_LOG` 优先；提示框改为不用 `debug` 和 `trace`，写明各自泄露的内容 |
| roles | 驱动管理类权限的提示框 |
| registration、mail-sms | 开启「注册须验证手机号」时同时开启人机验证 |
| faq | "用 IP 或其他域名访问时被拒绝"改为"整站返回'请求无效'"（锚点 `#host` 不变）；所有 IP 为 127.0.0.1 一条补充登录被锁的后果 |
| install | 安装向导一步后加"按安全建议核对" |
| license | 试用期 3 天 |
| panels | 开头注明以面板实际菜单为准；宝塔、1Panel 的编排使用 MySQL、PostgreSQL 时密码写在编排目录的 `.env` |

CDN 刷新和邮件的通用 HTTP 驱动（F16）还在开发，本次未写。

### 首页

首屏和结尾版块的「阅读文档」改为「查看演示」，链接 `https://demo.lsky.pro`（`links.ts` 的 `DEMO_URL`，删去不再使用的 `DOCS_URL`）。结尾版块的说明原为"在授权中心下载程序"，与文档的 GitHub Releases 不符，改为"购买授权后，下载程序并按文档完成部署。"

### 检查

- `pnpm --filter ./sites/lsky build`（坏链检查开着）、`pnpm typecheck` 通过
- 本地预览由 Sonnet 子 agent 检查：首页 1440、390 两处按钮文字和链接正确、排版正常、无控制台错误和横向溢出，48 个截图地址都带 `?v=` 并返回 200；security、moderation、docker、reverse-proxy 的表格、代码块、提示框正常，`{{secret}}`、`{{image_base64}}`、`${LSKY_DB_PASSWORD:?…}` 原样显示，页内和跨页锚点都存在；其余改动页 390 宽无溢出

### 未验证

- 1Panel、宝塔的编排界面能否在创建编排前写入 `.env`（`LSKY_DB_PASSWORD` 未设置时编排启动失败）。文档只写"密码写在编排目录的 `.env` 中"，没有写面板中的具体操作

### 上线核对（2026-12-24 11:37 部署完成）

- 推送 `7f3feb9` 后约 3 分钟部署完成
- `lsky.pro`、`www.lsky.pro` 的首页和 security、moderation、docker、reverse-proxy、license、faq、roles、install、panels 均返回 200；首页两处按钮为「查看演示」，链接 `demo.lsky.pro`
- 首页引用的 48 个带 `?v=` 的截图地址（两个域名共 96 个）逐个下载，与仓库中的文件 SHA-256 一致，CDN 没有返回旧图，不需要刷新 `/screenshots/`；`og-v3.png` 返回 200

## F16 CDN 和邮件的通用 HTTP 驱动 {#f16}

2026-12-24 按 lsky-pro-next main（F16，`50bd91e5`、`993d3e41`、`e24375b3`）的 06 文档"邮件与短信驱动""CDN 关联与刷新"两节和 `docs/批次/F16-CDN与邮件通用HTTP驱动-交接.md` 补写客户文档。

| 页面 | 改动 |
|---|---|
| mail-sms | 邮件开头加驱动表（SMTP、通用 HTTP 接口）；新增 `#mail-http`：与短信不同的字段（POST JSON 或 POST 表单、发件地址、发件人名称）、六个变量、必须引用的变量、Resend 示例、SendGrid 发件人写法、名称加引号；短信 `#sms-http` 表格加「查询参数模板」一行，必须引用的变量改为两个模板合计；"只能发往公网地址"一句注明邮件和 CDN 的通用接口相同 |
| domains-cdn | 添加 CDN 的表格加「通用 HTTP 接口」；测试一段区分前四种和通用接口；新增 `#cdn-http`：字段（请求方式三种、每次请求的地址数、测试刷新地址）、`{{urls}}` 和 `{{url}}` 的用法、地址数组示例、BunnyCDN 示例、失败重试、"测试会消耗一条刷新额度"的提示框 |
| security | 可指向内网的驱动中"邮件"改为"SMTP 邮件"，并注明邮件、短信、CDN 的通用 HTTP 接口只能访问公网 |
| faq | 收不到验证码邮件一条的"确认 SMTP 配置正确"改为"确认驱动配置正确" |

### 共用主题：行内代码加 v-pre

预览检查发现行内代码中的 `{{变量}}` 被 Vue 当作插值，渲染为空。已上线的短信通用 HTTP 一节（变量表、说明）和审核页通用 HTTP 一节的变量表此前都是空的。Novaix 的 email-template、plugin 两页靠手写的 `<div v-pre>`、`<code v-pre>` 避开。

`packages/theme/config.ts` 的 `markdown.config` 给所有行内代码加 `v-pre`。三个站点中没有在行内代码中有意使用 Vue 插值的地方（已 grep），Novaix 原有的手写 v-pre 不用删。三个站点都重新构建，Lsky 三页和 Novaix 两页的构建产物中不再有空的 `<code>`。

### 上线核对（2026-12-24 约 11:55）

- 推送 `9f4d0aa`、`7b9c995`；`lsky.pro`、`www.lsky.pro` 的 mail-sms、domains-cdn、moderation、security、faq 均返回 200，HTML 中没有空的 `<code>`，mail-sms 21 个、domains-cdn 4 个、moderation 2 个行内变量正常输出；mail-sms 引用的脚本都返回 200。novaix.cc 的 email-template、keepbay.app 的文档正常
- 部署前曾在 www.lsky.pro 上请求本地构建的 `docs_mail-sms.md.DUXnO_Hx.lean.js`，CDN 缓存了它的 404。Cloudflare 构建的哈希不同（线上为 `60ftzg87`），这个文件名不会被引用，没有影响

## 首页与文档对齐 {#home-align}

2026-12-24 按协调要求，以文档为准修正首页（已只读核对 lsky-pro-next 的语言文件：支付驱动 6 种，AI 驱动为 OpenAI 兼容接口和 OpenAI、Anthropic、Google Gemini、xAI）：

| 位置 | 原写法 | 改为 |
|---|---|---|
| 数字栏（LsFacts） | 4 种支付渠道 | 6 种：支付宝、微信支付、银联、易支付、Stripe、PayPal |
| 对外运营版块「支付和优惠」 | 四种渠道 | 六种渠道 |
| AI 版块的说明 | 连接 OpenAI 兼容接口 | OpenAI 兼容接口，或 OpenAI、Anthropic、Google Gemini、xAI 的原生接口 |
| 部署版块「运行环境」 | x86_64 Linux | x86_64 或 arm64 的 Linux |
| 常见问题"服务器需要什么环境" | x86_64 | x86_64 或 arm64 |
| 常见问题"AI 功能要另外付费吗" | OpenAI 兼容接口 | 同 AI 版块 |
| 审核与运营版块的说明（另外发现） | 阿里云、腾讯云、百度或大模型 | 阿里云、腾讯云、百度、自建的 NsfwJS 等审核服务或大模型（F15 新增的驱动） |

文档中没有只写 x86_64 的地方（install 的下载表按架构分行）。

数字栏中"易支付"在 1024 宽时被拆成两行，三个字之间加了 U+2060（不断行），1440～390 八种宽度下测量都在同一行。推送 `ef9bcef`，先在 workers.dev 上确认部署（12:01），再核对 `lsky.pro`、`www.lsky.pro`：首页返回 200，五处新文字都在；mail-sms、domains-cdn 返回 200。

## 截图去掉底板、去掉滚动淡入 {#no-plate}

2026-12-24 用户定（协调 · 阶段5（三）转达）：

- **截图不用底板**（`6e71e73`）：LsWindow 不再套共用的 `.sx-plate`（掺品牌色的面板底色、内边距、28px 圆角），窗口直接放在版块底色上；宽屏保留 macOS 标题栏和 1px 细线，窄屏保留手机外框。LsHome 中浅灰版块去掉底板的样式随之删除。新版文档没有程序截图，旧版文档的图片本来就没有卡片，文档不用改
- **只保留首屏动效**（`84ba0cd`）：删除 LsHome 的滚动淡入脚本和样式，以及六个版块组件上的 `rv` 标记；首屏的 `.sx-enter` 保留
- 项目 CLAUDE.md（不进 git）的"首页"一条已写明 Lsky 首页不用底板、不做滚动淡入

上线核对（15:27 在 workers.dev 确认部署后）：`lsky.pro`、`www.lsky.pro` 首页在 1440、390 宽下没有 `.sx-plate`，12 个截图窗口都在；没有 `rv` 标记，首屏以下的元素滚动前就完全显示（无半透明、位移和动画）；首屏 4 个元素的淡入动画在；滚动到底无控制台错误、无横向溢出。

留意：白底版块中白色界面的窗口，左右边缘只靠 1px 细线区分，偏淡。用户看后觉得不清楚时可加深细线。

## 去掉 Telegram 群组 {#no-telegram}

2026-12-24 用户定（`1d696db`）：导航的「社区」下拉只剩论坛，改为直接链到论坛的「论坛」一项；开源版 2.x 文档首页删去只有 Telegram 一项的"线上交流"一节；付费版 2.x 入门页"获取帮助"改为 QQ 交流群和论坛。15:31 在 workers.dev 确认部署后核对 `lsky.pro`、`www.lsky.pro`：首页和这两页返回 200，HTML 中没有 Telegram，论坛链接和 QQ 群号保留。

## 去掉论坛 {#no-forum}

2026-12-24 用户定（`58e2d16`，bbs.lskypro.com 已很久不维护）：导航删去「论坛」；付费版 2.x 文档中，storage、faq 的"到论坛提出需求"改为"在 QQ 交流群中提出需求"（链到入门页的"获取帮助"），入门页的"了解程序"只留演示站和 GitHub，"获取帮助"只留 QQ 交流群。15:57 在 workers.dev 确认部署后核对 `lsky.pro`、`www.lsky.pro`：首页和这三页返回 200，没有论坛链接。

## 镜像名称改为 0xxb/lsky-pro {#docker-name}

2026-12-24 用户定：Docker 镜像发布在 Docker Hub 的 `0xxb/lsky-pro`，不推阿里云。docker.md 中的 4 处 `huohuastudio/lsky-pro` 已替换，开头写明发布在 Docker Hub（文档中原本没有"暂定"和阿里云镜像的说法，其他页面没有引用镜像名）。

3.0.0 发布、镜像 `3`、`3.0`、`3.0.0` 推送后（`latest` 仍是 2.5.2），`lsky-docker-name` 快进合并 main 发布（`e02415e`、`dfbb727`）。

补充（同日，用户定）：3.x 镜像不推送 `latest`。`latest` 留给旧版 2.x，旧版编排文件用它，3.x 读不到旧数据会变成空站。docker.md 的标签表改为 `3`、`3.0`、`3.0.0`，写明正式版 `X.Y.Z`、`X.Y`、`X`，预发布只有完整版本号，并加"不要使用 latest 标签"的提示（2.x 不能换镜像升级，链到 import#lsky-pro）；两处 compose 和 HEIC 派生镜像改用 `0xxb/lsky-pro:3`。旧版 enterprise/v2/install 的 Docker 一节加提示：`latest` 固定为 2.x 的最后一个版本，3.x 不能换镜像升级。依据 lsky-pro-next `docs/部署.md` 的 Docker 一节和 `docker/compose.yaml`。

上线核对（17:56 在 workers.dev 确认部署后）：`lsky.pro`、`www.lsky.pro` 的 docker 页返回 200，没有 `huohuastudio/lsky-pro` 和 `:latest`，3 处 `0xxb/lsky-pro:3`，"不要使用 latest 标签"的提示在；旧版 enterprise/v2/install 返回 200，"latest 固定为 2.x"的提示和迁移链接在。www 比 apex 晚约 30 秒更新（CDN 边缘缓存 HTML 的时间），带查询参数请求时已是新内容。
