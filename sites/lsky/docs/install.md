# 安装 {#install}

Lsky Pro+ 是一个名为 `lsky` 的程序文件，前端页面和图片编解码库都已编译在里面。放好程序和配置文件即可运行，无需另外安装 PHP、Web 服务器或数据库扩展。

本页按我们建议的方式安装：

- 程序和配置放在 `/opt/lsky`
- 用专用的 `lsky` 用户运行
- 由 systemd 开机启动
- 前面用 Nginx 或 Caddy 提供 HTTPS，见[反向代理和 HTTPS](./reverse-proxy)

## 运行环境 {#requirements}

| 项目 | 要求 |
|---|---|
| 系统 | Linux x86_64。程序为静态链接，不依赖系统的 glibc 版本 |
| 文件系统 | 区分大小写。图片标识区分大小写，仅大小写不同的两个文件可能同时存在 |
| 根证书 | 安装 `ca-certificates`，连接 HTTPS 的存储、AI、支付等服务时需要 |
| 数据库 | 默认 SQLite，不需要另外安装；也可以使用 MySQL 8.4、MariaDB 或 PostgreSQL 17，见[配置](./configuration#database) |
| HEIC | 可选，见 [HEIC 照片](#heic) |

<!-- 待定：arm64 版本、发布包的下载地址和文件名，阶段 5 发布后补充 -->

::: tip Docker
Docker 镜像在开发中，见 [Docker 安装](./docker)。
:::

## 工作目录 {#workdir}

程序按**进程的工作目录**查找配置和数据，不是按程序文件所在的目录。启动服务和执行命令时，都要先进入同一个目录。

按本页的布局，工作目录是 `/opt/lsky`，其中的内容如下：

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
sudo mkdir -p /opt/lsky
```

请不要用 root 运行。程序能读写的只应是它自己的工作目录和您配置的存储目录。

### 2. 放置程序 {#binary}

把程序放到 `/opt/lsky/lsky`，并设为可执行：

```bash
sudo install -m 0755 lsky /opt/lsky/lsky
sudo chown -R lsky: /opt/lsky
```

### 3. 生成密钥和配置文件 {#key}

```bash
cd /opt/lsky
sudo -u lsky ./lsky key:generate   # 生成 APP_KEY，写入 .env
sudo -u lsky chmod 600 .env
```

`key:generate` 在没有 `.env` 时会新建它。这一步只在新站点上执行一次。

::: danger 不要在已有站点上重新生成密钥
`APP_KEY` 用来加密存储、支付等驱动的密钥和登录 Cookie。重新生成后，已保存的驱动配置无法解密，所有用户都要重新登录。升级和恢复备份时，都要沿用原来的 `.env`。
:::

`.env` 中有 `APP_KEY`，其他用户能读取时，可能被用来解密存储凭证。所以要设为 `600`。

### 4. 填写配置 {#config}

编辑 `/opt/lsky/.env`，至少写上对外的访问地址：

```ini
APP_URL=https://img.example.com
```

`APP_URL` 要和用户在浏览器中打开的地址一致，包括协议，以及非默认的端口。程序只响应这个域名及其子域名的请求。

服务默认监听 `127.0.0.1:8000`，只供本机的反向代理访问。使用 MySQL、MariaDB 或 PostgreSQL 时，还要设置数据库连接。全部配置项见[配置](./configuration)。

### 5. 启动并检查 {#first-run}

```bash
cd /opt/lsky
sudo -u lsky ./lsky
```

不带命令运行时启动服务。首次启动会创建 `data/` 目录和数据库，执行数据库迁移，再启动后台的队列和调度进程。看到以下输出即为正常：

```
Server running at `http://127.0.0.1:8000`. Press Ctrl+C to stop.
Running scheduled tasks every minute. Press Ctrl+C to stop.
Processing jobs from `database:urgent`. Press Ctrl+C to stop.
Processing jobs from `database:default`. Press Ctrl+C to stop.
```

在另一个终端中检查。程序只响应 `APP_URL` 中的域名，所以本机请求要带上与它一致的 `Host`：

```bash
curl -s -H 'Host: img.example.com' http://127.0.0.1:8000/api/v3/bootstrap
```

返回 JSON 即说明服务已启动。按 Ctrl+C 停止，接着创建管理员。

### 6. 创建管理员 {#admin}

```bash
cd /opt/lsky
sudo -u lsky ./lsky admin:create
```

按提示输入用户名和密码，密码至少 8 个字符。这个账号是超级管理员，拥有全部权限。

### 7. 安装为系统服务 {#systemd}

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

### 8. 配置反向代理 {#proxy}

服务只监听本机地址，外部通过反向代理访问，由代理提供 HTTPS。Nginx 和 Caddy 的配置见[反向代理和 HTTPS](./reverse-proxy)。

配置好后，用浏览器打开 `APP_URL`，用第 6 步的账号登录，按[首次设置](./setup)添加存储。

## HEIC 照片 {#heic}

处理 HEIC 照片需要系统中的 `heif-dec` 程序，由 libheif 的命令行工具提供。程序没有内置 libheif，原因是它的许可证和 HEVC 的专利问题。

没有 `heif-dec` 时，HEIC 照片原样保存，不生成缩略图，也不能转换格式。存储的处理规则要求清除元数据时，HEIC 照片不能上传。

部分发行版的软件包中只有旧名称的 `heif-convert`，程序不使用它。

程序在服务进程的 `PATH` 中查找 `heif-dec`，与登录终端的 `PATH` 不一定相同。systemd 服务默认的 `PATH` 包含 `/usr/local/bin` 和 `/usr/bin`；装在其他目录时，在服务文件的 `[Service]` 中用 `Environment=PATH=...` 加上该目录。安装后重启服务：

```bash
sudo systemctl restart lsky
```

## 临时空间 {#temp}

普通上传的文件先写入系统临时目录，分片上传的文件写入工作目录的 `data/tus/`，上传完成后再交给程序处理。请为这两处预留足够的空间，按同时上传的请求总量估算。

数据库备份时，程序在 `data/backups/` 中生成完整的临时副本，`data/` 所在的磁盘也要有相应的空间。
