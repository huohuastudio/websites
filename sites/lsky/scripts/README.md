# 首页截图

首页的截图由 `screenshots.mjs` 从一个 Lsky Pro+ V3 实例截取，1440 × 900 的窗口按 2 倍像素截完整界面，浅色、深色各一张。截图只在可以随意改动的实例上做，不要连接正在使用的站点。

## 照片

截图中的照片来自维基共享资源（Wikimedia Commons），授权均为 CC0，每张在截图中的文件名、原文件、作者和地址见 `photo-sources.json`。用 `fetch-photos.py` 按文件名下载 1920 宽的版本，只保留授权为 CC0 的：

```sh
python3 -I sites/lsky/scripts/fetch-photos.py <列出 commons.wikimedia.org/wiki/File: 链接的 Markdown> <输出目录>
```

2026-12-23 用的清单是同目录的 `photos.md`（2.x 官网用过的同一批照片）。去掉 16 号（招牌文字）和 26 号（工地）后，按内容起中文文件名：20 张作为图库，另外两组各 3 张用于上传队列的浅色、深色截图。

## 准备实例

1. 复制一份带模拟数据的实例（`.env`、`data/`，数据库用 `sqlite3 原库 ".backup 新库"` 复制），`.env` 的 `APP_URL` 改为新端口，按 PID 启动 `./lsky serve --port 18766`
2. 在副本数据库中处理模拟数据：
   - 名称中带"测试""示例"的存储、相册、图片和用户改名（图片还要改 `photo_search.content`），相册描述中的开发用语删掉
   - 用户邮箱统一改为 `@lsky.pro`，像真人的名字（如 Ryan Gosling-Not、jack_ma）改掉
   - 处理规则的水印文字 `Sample` 改为 `Lsky Pro+`，套餐名中英混写的改为中文，工单中的假 Key 换成像样的值
   - 管理员的 `preferences.appearance.theme` 改为 `system`（否则深色截图仍是浅色界面），`preferences.gallery.zoom` 改为程序默认的 176（开发数据中是 96，图库的格子太小）
   - 管理员的未读通知标为已读（`notifications.read_at`），否则顶栏的铃铛上有未读数字
3. 上传照片、建相册和分享：`LSKY_URL=… LSKY_PASSWORD=… node sites/lsky/scripts/seed-shots.mjs <图库照片目录>`，记下输出的 `LSKY_ALBUM`、`LSKY_SHARE`
4. 管理员图库中原有的模拟图片（程序生成的图片和来源不明的 IMG_ 照片）全部移到最近删除，截图中只出现有来源记录的照片

## 截图

```sh
LSKY_URL=http://127.0.0.1:18766 LSKY_PASSWORD=… LSKY_ALBUM=… LSKY_SHARE=… \
  LSKY_UPLOAD_DIR=<含 light/ 和 dark/ 两组照片的目录> pnpm --filter ./sites/lsky shots [名称...]
```

需要 `cwebp`。每张截图前检查页面文字，出现"测试""示例"等字样时报错。上传队列截完后彻底删除上传的图片，浅色、深色两套的图库保持一致。设置 › API 页的界面文字含"配置示例"，不截。截完构建站点，浅色、深色各看一遍。
