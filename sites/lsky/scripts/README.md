# 首页截图

首页的截图由 `screenshots.mjs` 从一个新安装的 Lsky Pro+ V3 实例截取，每张两种尺寸，浅色、深色各一套：

| 尺寸 | 窗口 | 用途 |
|---|---|---|
| desk | 1440 × 900，按 2 倍截完整界面 | 宽屏下显示 |
| mobile | 390 × 700，按 3 倍截程序的手机布局（文件名带 `-mobile`） | 首页宽度 ≤760px 时换用，窗口最宽 400px |

截图只在可以随意改动的实例上做，不要连接正在使用的站点。

## 照片

截图中的照片来自维基共享资源（Wikimedia Commons），授权均为 CC0，来源见 `photo-sources.json`：前 34 张是 lsky-pro-next 演示站的示例照片（与该仓库的 `scripts/demo/photo-sources.json` 相同），后 6 张用于上传队列（浅色、深色各 3 张）。用 `fetch-photos.py` 按文件名下载 1920 宽的版本，只保留授权为 CC0 的：

```sh
python3 -I sites/lsky/scripts/fetch-photos.py <列出 commons.wikimedia.org/wiki/File: 链接的 Markdown> <输出目录>
```

## 准备实例

2026-12-24 的做法（F12b）：

1. 用 lsky-pro-next main 构建带 `license-testing` 特性的程序（`cargo build -p lsky --features license-testing`），复制出来运行，构建后再按普通方式构建一次，恢复主仓库中的程序
2. 新建站点目录：复制 `app/.env.example` 为 `.env`，`APP_URL` 写 `http://lsky.localhost:<端口>`（回环地址不能激活），`key:generate`、`migrate --force`。启动时带 `LSKY_LICENSE_SERVER`、`LSKY_LICENSE_PUBLIC_KEY` 指向本机的授权中心替身（见 lsky-pro-next 的本机说明）
3. 经安装向导的接口（`POST /api/v3/setup`，请求头 `X-Setup-Token` 为启动日志中的安装令牌）创建管理员 `admin`，站点名称用向导预填的 `Lsky Pro+`，不创建默认存储；再以管理员激活授权
4. 用 lsky-pro-next 的 `scripts/demo/seed.mjs` 种入演示数据（图片目录用该仓库 `fetch-photos.py` 下载的照片）。3.1 起自定义页面的接口不再接受 `content`，脚本最后一步创建「关于演示站点」页面会返回 422：截图用的实例把这一行（`/admin/pages`）去掉后运行
5. 补充截图用的数据：`LSKY_URL=… LSKY_DB=<站点目录>/data/database.sqlite node sites/lsky/scripts/seed-shots.mjs`（经接口，接口不能设定的直接改数据库，需要 `sqlite3`），记下输出的 `LSKY_ALBUM`、`LSKY_SHARE`。内容：
   - 12 个用户（中文名和英文名，邮箱 `@lsky.pro`），演示用户 `user` 改为 `liuzihao`，名称"刘子豪"；注册时间分散到过去两年，最近登录分散到最近十天
   - 处理规则「商品图」：缩放 1600、清除元数据、文字水印、输出 WebP
   - 开启支付（`payment.enabled`），年付价格加限时活动价，另加会员套餐「团队版」和两个容量包
   - 另外两位用户提交工单，管理员回复，其中一张三条对话、已关闭，时间错开
   - 用户为广场中的图片点赞
   - 管理员的相册「自然风光」建一个不设访问码的分享（演示数据中的分享带访问码）
   - 看板的历史指标：到昨天为止两年每天的 `daily_metrics`（新增用户、上传数、存储、全站流量、收入、付费、续费、订阅、流失、流量包销量和收入），按逐步增长生成，按 12 个月看时环比约 50%～90%
6. 每次截图前运行 `node sites/lsky/scripts/seed-shots.mjs --usage`（同样要 `LSKY_DB`）：写入各用户的已用容量（程序的定时校准会改回实际值），并把未读通知标为已读，否则顶栏的铃铛上有数字

## 截图

```sh
LSKY_URL=http://lsky.localhost:8770 LSKY_PASSWORD=… LSKY_ALBUM=… LSKY_SHARE=… \
  LSKY_UPLOAD_DIR=<含 light/ 和 dark/ 两组照片的目录> pnpm --filter ./sites/lsky shots [名称...]
```

`LSKY_SIZES=mobile`（或 `desk`）只截一种尺寸。需要 `cwebp`。每张截图前检查页面文字，出现"测试""示例""演示"等字样时报错。上传队列截完后彻底删除上传的图片，浅色、深色两套的图库保持一致。设置 › API 页的界面文字含"配置示例"，不截。`editor` 是页面编辑器（管理 › 外观），窗口窄于 1024 像素时程序显示"请使用电脑编辑页面"，所以只有电脑尺寸，没有手机截图（`LSKY_SIZES=desk`）；截图脚本不检查预览 iframe 中的文字，要另行看图确认。

### 英文界面

英文首页（`/en/`）用英文界面的截图，名称加 `-en`（清单中的 `gallery-en` 等，文件 `gallery-en-light.webp`、`gallery-en-mobile-dark.webp`），不覆盖中文版。清单中没有 `-en` 的那张时，英文首页用中文的截图。2026-12-30 的做法：

1. 按上面的步骤准备一个新实例（不要用中文截图的实例，演示数据会被改成英文）
2. 站点默认语言设为 English（`PUT /api/v3/settings/site`，`default_locale` 为 `en`），管理员的界面语言设为 English（`PUT /api/v3/me/preferences`，`appearance.locale` 为 `en`）。访客页面（分享页、定价页）按浏览器语言显示，脚本用 `en-US` 打开
3. `LSKY_URL=… LSKY_DB=… node sites/lsky/scripts/seed-shots-en.mjs`：把截图中出现的演示数据（照片、相册、套餐、工单、处理规则、公告等）改为英文
4. 上传队列中显示文件名：`LSKY_UPLOAD_DIR` 用另一份英文文件名的照片（浅色 `Beech and ferns.jpg`、`Spruce forest at Holma.jpg`、`Forest path along wall.jpg`，深色 `Bir-Hakeim bridge.jpg`、`Pont Royal and Musée d'Orsay.jpg`、`Chain Bridge at night.jpg`，按 `photo-sources.json` 后 6 张的原标题取名）
5. 截图时加 `LSKY_LANG=en`；检查页面文字时禁用的是 demo、test、sample、example、lorem 这几个英文单词

```sh
LSKY_LANG=en LSKY_URL=http://lsky.localhost:8771 LSKY_PASSWORD=… LSKY_ALBUM=… LSKY_SHARE=… \
  LSKY_UPLOAD_DIR=… pnpm --filter ./sites/lsky shots [名称...]
```

截完运行 `pnpm --filter ./sites/lsky og`，用英文的图库截图生成英文首页的分享图 `og-v3-en.png`（中文的 `og-v3.png` 一并重新生成，内容不变时不要提交）。

## 缓存和检查

清单中每张截图记有文件摘要 `v`，首页以 `?v=` 引用：lsky.pro 的 CDN 按地址长期缓存图片，重截后地址随之改变，不需要换文件名。截完构建站点，浅色、深色和手机宽度各看一遍。
