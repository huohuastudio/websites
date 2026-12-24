# 安装 {#install}

Lsky Pro+ 是一个名为 `lsky` 的程序文件，前端页面和图片编解码库都已编译在里面。放好程序和配置文件即可运行，不需要另外安装 PHP、Web 服务器或数据库扩展。

本页按我们建议的方式安装：

- 程序和配置放在 `/opt/lsky`
- 用专用的 `lsky` 用户运行
- 由 systemd 开机启动
- 前面用 Nginx 或 Caddy 提供 HTTPS，见[反向代理和 HTTPS](./reverse-proxy)

使用 Docker 时见 [Docker 安装](./docker)，使用宝塔、1Panel 面板时见[宝塔和 1Panel](./panels)。

## 运行环境 {#requirements}

| 项目 | 要求 |
|---|---|
| 系统 | Linux，x86_64 或 arm64。程序为静态链接，不依赖系统的 glibc 版本 |
| 文件系统 | 区分大小写。图片标识区分大小写，仅大小写不同的两个文件可能同时存在 |
| 根证书 | 安装 `ca-certificates`。激活授权、连接对象存储、AI、支付等 HTTPS 服务时需要 |
| 数据库 | 默认 SQLite，不需要另外安装；也可以使用 MySQL 8.4、MariaDB 或 PostgreSQL 17，见[配置](./configuration#database) |
| 内存 | 建议 2 核 2 GB 起步，见[服务器配置](#sizing) |
| HEIC | 可选，见 [HEIC 照片](#heic) |

## 下载 {#download}

安装包发布在 [GitHub Releases](https://github.com/huohuastudio/lsky-pro-releases/releases)。以下地址始终指向最新的正式版本：

| 文件 | 内容 |
|---|---|
| [`lsky_linux_amd64.tar.gz`](https://github.com/huohuastudio/lsky-pro-releases/releases/latest/download/lsky_linux_amd64.tar.gz) | x86_64 的安装包 |
| [`lsky_linux_arm64.tar.gz`](https://github.com/huohuastudio/lsky-pro-releases/releases/latest/download/lsky_linux_arm64.tar.gz) | arm64（aarch64）的安装包 |
| [`checksums.txt`](https://github.com/huohuastudio/lsky-pro-releases/releases/latest/download/checksums.txt) | 两个安装包的 SHA-256 |

用 `uname -m` 查看服务器的架构：`x86_64` 用 amd64 的安装包，`aarch64` 用 arm64 的安装包。

```bash
cd /tmp
curl -LO https://github.com/huohuastudio/lsky-pro-releases/releases/latest/download/lsky_linux_amd64.tar.gz
curl -LO https://github.com/huohuastudio/lsky-pro-releases/releases/latest/download/checksums.txt
sha256sum -c --ignore-missing checksums.txt   # 输出 OK 表示文件完整
tar -xzf lsky_linux_amd64.tar.gz
```

解压后是 `lsky_<版本号>_linux_amd64/` 目录：

| 文件 | 内容 |
|---|---|
| `lsky` | 程序 |
| `lsky.sig` | 程序的签名，在线升级时验证，安装时不需要 |
| `.env.example` | 配置文件的模板 |
| `CHANGELOG.md` | 更新日志 |
| `NOTICE`、`licenses/` | 版权说明和第三方组件的许可证 |

## 工作目录 {#workdir}

程序按**进程的工作目录**查找配置和数据，不是按程序文件所在的目录。启动服务和执行命令时，都要先进入同一个目录。

按本页的布局，工作目录是 `/opt/lsky`：

| 路径 | 内容 |
|---|---|
| `lsky` | 程序 |
| `.env` | 配置和密钥，只允许运行用户和维护人员读取 |
| `data/database.sqlite` | 默认数据库，运行时还有 `-wal`、`-shm` 两个文件 |
| `data/uploads/` | 默认本地存储的根目录 |
| `data/backups/` | 数据库备份的临时目录，也是"数据目录"备份目标的位置 |
| `data/downloads/` | 打包下载的临时文件和压缩包 |

`data/` 在首次启动时自动创建。

::: danger 不要公开 data 目录
不要把 `data/` 或其中的 `downloads/`、`backups/` 作为网站目录或存储的分发目录。其中有数据库、备份和其他用户的打包文件。
:::

## 安装步骤 {#steps}

### 1. 建专用用户和目录 {#user}

```bash
# 这个用户不能登录，只用来运行 Lsky Pro+
sudo useradd --system --home-dir /opt/lsky --shell /usr/sbin/nologin lsky
sudo install -d -o lsky -g lsky -m 0750 /opt/lsky
```

请不要用 root 运行。程序能读写的只应是它自己的工作目录和您配置的存储目录。

`/opt/lsky` 要属于 `lsky` 用户：程序要在其中创建 `data/`，在线升级时要替换程序文件。

### 2. 放置程序和配置文件 {#binary}

```bash
cd /tmp/lsky_*_linux_amd64
sudo install -o lsky -g lsky -m 0755 lsky /opt/lsky/lsky
sudo install -o lsky -g lsky -m 0600 .env.example /opt/lsky/.env
```

### 3. 填写配置 {#config}

编辑 `/opt/lsky/.env`，把 `APP_URL` 改为对外的访问地址：

```ini
APP_URL=https://img.example.com
```

`APP_URL` 要和用户在浏览器中打开的地址一致，包括协议，以及非默认的端口。程序只响应这个域名及其子域名的请求，激活授权时也以这个域名为准。

服务默认监听 `127.0.0.1:8000`，只供本机的反向代理访问。使用 MySQL、MariaDB 或 PostgreSQL 时，先创建数据库，再在 `.env` 中设置连接，见[配置](./configuration#database)。

### 4. 生成密钥 {#key}

```bash
cd /opt/lsky
sudo -u lsky ./lsky key:generate   # 生成 APP_KEY，写入 .env
```

这一步只在新站点上执行一次。

使用默认的 SQLite 时可以省略：首次启动时，程序发现 `APP_KEY` 为空、数据库还不存在，会自动生成密钥写入 `.env`。使用 MySQL、MariaDB、PostgreSQL 时必须执行，否则启动时报错退出。

::: danger 不要在已有站点上重新生成密钥
`APP_KEY` 用来加密存储、支付等驱动的密钥和登录 Cookie。重新生成后，已保存的驱动配置无法解密，所有用户都要重新登录。升级和恢复备份时，都要沿用原来的 `.env`。
:::

`.env` 中有 `APP_KEY`，其他用户能读取时，可能被用来解密存储凭证，所以权限要保持为 `600`。

### 5. 安装为系统服务 {#systemd}

新建 `/etc/systemd/system/lsky.service`：

```ini
[Unit]
Description=Lsky Pro+
After=network.target

[Service]
User=lsky
WorkingDirectory=/opt/lsky
ExecStart=/opt/lsky/lsky
KillMode=mixed
KillSignal=SIGTERM
TimeoutStopSec=60s
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now lsky
sudo journalctl -u lsky -f   # 查看日志
```

只需要这一个服务。队列和定时任务的进程由程序自己启动，异常退出后自动重新拉起，不需要另外配置。

停止服务时，程序先等待正在处理的请求完成，再等待队列和调度进程退出。两段等待各自最多 `SERVER_SHUTDOWN_TIMEOUT` 秒（默认 20 秒）。`TimeoutStopSec` 要大于这个值的两倍，示例中的 60 秒留出了余量。

### 6. 记下安装令牌 {#token}

首次启动时，程序创建 `data/` 目录和数据库，执行数据库迁移，再启动后台的队列和调度进程。站点还没有管理员，日志中会输出一行安装令牌：

```
安装令牌：…，在浏览器中打开 https://img.example.com/setup 完成安装。
```

```bash
sudo journalctl -u lsky | grep 安装令牌
```

找不到令牌时，执行以下命令重新生成，原令牌随即失效：

```bash
cd /opt/lsky
sudo -u lsky ./lsky setup:token
```

在本机检查服务是否已启动。程序只响应 `APP_URL` 中的域名，所以本机请求要带上与它一致的 `Host`：

```bash
curl -s -H 'Host: img.example.com' http://127.0.0.1:8000/api/v3/bootstrap
```

返回 JSON 即说明服务已启动。

### 7. 配置反向代理 {#proxy}

服务只监听本机地址，外部通过反向代理访问，由代理提供 HTTPS。Nginx 和 Caddy 的配置见[反向代理和 HTTPS](./reverse-proxy)。

### 8. 完成安装向导 {#setup}

用浏览器打开 `APP_URL` 下的 `/setup`，输入安装令牌，按向导检查运行环境、创建管理员、激活授权，见[首次设置](./setup#wizard)。

要从旧版 Lsky Pro 迁移数据时，请不要打开安装向导，先按[从旧版导入](./import#lsky-pro)导入。

安装完成后，请按[安全建议](./security)核对可信代理、日志级别、管理权限和内部服务的监听地址。

## 服务器配置 {#sizing}

建议 2 核 2 GB 起步；经常上传或查看 4000 万像素以上的图片时，建议 4 GB 内存。

- 处理一张图片只用一个核。在 2 核的云服务器上，为一张 4000 万像素的照片生成查看器中的大预览约需 1 秒
- 服务进程和两个队列进程各自处理图片。上传、重新处理和生成大预览同时进行时，图片处理最多约占 1 GB 内存，另加程序本身和数据库
- 一张 4000 万像素的 JPEG 按 642 MiB 估算处理内存，一张 2400 万像素的按 398 MiB 估算

## HEIC 照片 {#heic}

处理 HEIC 照片需要系统中的 libheif 命令行工具（`heif-dec` 或 `heif-convert`）。程序没有内置 libheif，原因是它的许可证和 HEVC 的专利问题。

| 系统 | 安装 |
|---|---|
| Debian 12 | `sudo apt install libheif-examples` |
| Ubuntu 24.04 | `sudo apt install libheif-examples libheif-plugin-libde265` |

Ubuntu 上只装 `libheif-examples` 时缺少 HEVC 解码插件，无法解码 HEIC，需要同时安装 `libheif-plugin-libde265`。

程序只在启动时查找这两个程序，并解码一张样图确认能用。安装后请重启服务：

```bash
sudo systemctl restart lsky
```

然后在「设置 › 关于」的「运行环境」中查看「HEIC 解码程序」一项：显示程序的路径和 libheif 版本即为正常；提示无法解码时，按提示安装解码插件后再重启。

没有可用的解码程序时，HEIC 照片原样保存，不生成缩略图，也不能转换格式。存储的处理规则要求清除元数据时，HEIC 照片不能上传。

程序在服务进程的 `PATH` 中查找，与登录终端的 `PATH` 不一定相同。systemd 服务默认的 `PATH` 包含 `/usr/local/bin` 和 `/usr/bin`；装在其他目录时，在服务文件的 `[Service]` 中用 `Environment=PATH=...` 加上该目录。

## 临时空间 {#temp}

普通上传的文件先写入系统临时目录，分片上传的文件写入工作目录的 `data/tus/`，上传完成后再交给程序处理。请为这两处预留足够的空间，按同时上传的请求总量估算。

数据库备份时，程序在 `data/backups/` 中生成完整的临时副本，`data/` 所在的磁盘也要有相应的空间。剩余空间低于 1 GiB 时，运行环境检查会给出警告。
