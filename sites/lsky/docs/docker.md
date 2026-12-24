# Docker 安装 {#docker}

官方镜像发布在 Docker Hub 的 `0xxb/lsky-pro`，支持 `linux/amd64` 和 `linux/arm64`，内含程序、根证书和时区数据。本页用 Docker Compose 部署，前面由同一台服务器上的反向代理提供 HTTPS。

| 标签 | 说明 |
|---|---|
| `3` | 3.x 的最新正式版本，本页的示例使用它 |
| `3.0` | 3.0.x 的最新正式版本 |
| `3.0.0` | 完整版本号。需要固定版本时使用 |

正式版有 `X.Y.Z`、`X.Y`、`X` 三个标签，预发布版本只有完整版本号的标签。

::: warning 不要使用 latest 标签
`latest` 是旧版 2.x 的镜像，3.x 不使用这个标签。2.x 的数据目录和配置与 3.x 不同，不能通过换镜像升级：把旧版编排文件中的镜像改为 3.x 后，程序读不到原有的数据，启动后是一个空站点。从 2.x 迁移见[从旧版导入](./import#lsky-pro)。
:::

## 目录和配置 {#layout}

容器中的工作目录是 `/srv/lsky`，`.env`、数据库和本地存储的图片都在其中。示例把宿主机的 `./lsky` 目录挂载到这里。

::: danger 挂载整个工作目录
请挂载整个 `/srv/lsky`，不要只挂载 `data/`。首次启动生成的 `APP_KEY` 写在 `.env` 中，只挂载 `data/` 时，重建容器后密钥丢失，已保存的存储凭证和两步验证密钥无法解密。
:::

镜像中已设置的环境变量：

| 环境变量 | 值 | 说明 |
|---|---|---|
| `SERVER_HOST` | `0.0.0.0` | 监听全部网络接口，端口映射才能访问 |
| `LSKY_CONTAINER` | `1` | 关闭在线升级，见[升级](#upgrade) |
| `PUID`、`PGID` | `1000` | 运行程序的用户 ID 和组 ID，见[用户和权限](#user) |

其他配置可以写在 compose 文件的 `environment` 中，也可以写在 `./lsky/.env` 中，两处都有时 `environment` 优先。全部配置项见[配置](./configuration)。

::: warning 不要在 environment 中留空 APP_KEY
例如写了 `APP_KEY: ${APP_KEY}`，而宿主机没有设置这个变量。空值同样优先于 `.env`，程序会报告没有密钥。`APP_KEY` 请只放在 `.env` 中。
:::

## 使用 SQLite {#sqlite}

新建一个目录，写入 `compose.yaml`：

```yaml
services:
  lsky:
    image: 0xxb/lsky-pro:3
    container_name: lsky
    restart: unless-stopped
    ports:
      - "127.0.0.1:8000:8000"   # 只供本机的反向代理访问
    stop_grace_period: 60s
    environment:
      APP_URL: https://img.example.com   # 改为站点的访问地址
      PUID: "1000"
      PGID: "1000"
    volumes:
      - ./lsky:/srv/lsky
```

把 `APP_URL` 改为用户在浏览器中打开的地址，包括协议和非默认端口。程序只接受这个域名的请求。

启动并查看安装令牌：

```bash
docker compose up -d
docker compose logs lsky
```

首次启动时，程序生成 `APP_KEY` 写入 `./lsky/.env`，创建数据库，并在日志中输出一行：

```
安装令牌：…，在浏览器中打开 https://img.example.com/setup 完成安装。
```

配置好[反向代理](#proxy)后，在浏览器中打开这个地址，按[安装向导](./setup#wizard)完成安装。找不到令牌时重新生成，原令牌随即失效：

```bash
docker compose exec lsky lsky setup:token
```

## 使用 MySQL 或 PostgreSQL {#database}

以 MySQL 8.4 为例，数据库和程序在同一个 compose 文件中：

```yaml
services:
  lsky:
    image: 0xxb/lsky-pro:3
    container_name: lsky
    restart: unless-stopped
    depends_on:
      mysql:
        condition: service_healthy
    ports:
      - "127.0.0.1:8000:8000"
    stop_grace_period: 60s
    environment:
      APP_URL: https://img.example.com
      DB_CONNECTION: mysql
      DATABASE_URL: mysql://lsky:${LSKY_DB_PASSWORD:?在这个文件所在目录的 .env 中设置 LSKY_DB_PASSWORD}@mysql:3306/lsky
      PUID: "1000"
      PGID: "1000"
    volumes:
      - ./lsky:/srv/lsky

  mysql:
    image: mysql:8.4
    container_name: lsky-mysql
    restart: unless-stopped
    command: --max-allowed-packet=134217728
    environment:
      MYSQL_DATABASE: lsky
      MYSQL_USER: lsky
      MYSQL_PASSWORD: ${LSKY_DB_PASSWORD:?在这个文件所在目录的 .env 中设置 LSKY_DB_PASSWORD}
      MYSQL_RANDOM_ROOT_PASSWORD: "yes"
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "127.0.0.1", "--silent"]
      interval: 5s
      timeout: 5s
      retries: 30
    volumes:
      - ./mysql:/var/lib/mysql
```

PostgreSQL 17 的写法相同：数据库服务改用 `postgres:17` 镜像，`DB_CONNECTION` 改为 `postgres`，`DATABASE_URL` 改为 `postgres://lsky:${LSKY_DB_PASSWORD:?…}@postgres:5432/lsky`，数据库的密码变量 `POSTGRES_PASSWORD` 同样取 `LSKY_DB_PASSWORD`。

数据库密码不写在 compose 文件中，取自变量 `LSKY_DB_PASSWORD`，未设置时 `docker compose` 拒绝执行。程序也不会自动生成密钥。在 compose 文件所在的目录依次执行：

```bash
# 按提示输入数据库密码（只用字母和数字），以 0600 权限写入 .env，密码不进入命令历史
(umask 077 && read -rsp '数据库密码：' p && echo "LSKY_DB_PASSWORD=$p" > .env)
docker compose run --rm lsky key:generate   # 生成密钥，只在首次部署时执行一次
docker compose up -d
docker compose logs lsky   # 查看安装令牌
```

第一条命令需要在 bash 中执行。这里的 `.env` 只供 compose 替换变量，与程序的 `./lsky/.env` 是两个文件，请一并备份。

## 用户和权限 {#user}

| 启动方式 | 行为 |
|---|---|
| 默认 | 容器启动时把 `/srv/lsky` 目录本身的所有者改为 `PUID:PGID`、权限改为 `0700`，再以这个用户运行程序。目录中已有的文件不改动 |
| compose 中写了 `user:`，或 `docker run --user` | 直接以指定的用户运行，`PUID`、`PGID` 不生效。挂载的目录需要事先属于这个用户 |

更换 `PUID`、`PGID` 前，先在宿主机上把整个 `./lsky` 目录的所有者改为新的用户，否则程序无法读取原有的文件：

```bash
sudo chown -R 1001:1001 ./lsky
```

## 执行命令 {#commands}

程序的命令一律通过 `docker compose exec` 执行：

```bash
docker compose exec lsky lsky migrate:status
docker compose exec lsky lsky user:reset-password admin
```

容器中的 `lsky` 命令以 root 执行时，自动切换为 `PUID` 用户。请不要直接运行 `/opt/lsky/lsky`，否则 `/srv/lsky` 中会出现属于 root 的文件，之后程序无法读写。

全部命令见[命令行](./cli)。

## 反向代理 {#proxy}

示例只把端口绑定到宿主机的 `127.0.0.1:8000`，由同一台服务器上的 Nginx、Caddy 转发，配置见[反向代理和 HTTPS](./reverse-proxy)。

这时容器看到的请求来源是 Docker 网络的网关地址，不是 `127.0.0.1`。`TRUSTED_PROXIES` 要填这个网关地址，否则所有访客的 IP 都显示为网关：

```bash
docker network inspect <目录名>_default | grep Gateway
```

```yaml
    environment:
      TRUSTED_PROXIES: 172.18.0.1   # 改为上一条命令查到的地址
```

部署在反向代理之后必须配置这一项，否则登录限流、游客的频率限制会按同一个 IP 计算，见[可信代理](./reverse-proxy#trusted-proxies)。

不使用反向代理、直接用 IP 和端口访问时，把端口改为 `"8000:8000"`，`APP_URL` 写 `http://<IP>:8000`。这种方式没有 HTTPS，浏览器中无法使用通行密钥，只建议在内网中使用。内网 IP 只能用授权码激活，不能申请试用，见[授权和激活](./license#host)。

## 健康检查和停止 {#health}

镜像每 30 秒检查一次容器内的服务，启动后 2 分钟内的失败不计。`docker compose ps` 中显示 `healthy` 即为正常。

检查时以 `APP_URL` 的域名作为请求的 Host。`APP_URL` 写在 `.env` 中时，这一行的值后面不要加注释，否则检查取到的域名不正确，容器一直显示为 `unhealthy`。

停止容器时，程序先等待正在处理的请求完成，再等待队列和调度进程退出，最长约 40 秒。示例中的 `stop_grace_period: 60s` 留出了余量。Docker 默认只等待 10 秒，超时后强制结束，正在处理的上传和任务会中断。用 `docker run` 启动时，请加上 `--stop-timeout 60`。

经 Nginx 等反向代理上传时，停止容器的那一刻还在传给代理的上传没有到达程序，上传结束后客户端会得到 502，需要重试，见[停止服务期间的上传](./upgrade#downtime)。

## 备份 {#backup}

请定期备份整个 `./lsky` 目录（含 `.env`）和数据库。使用 MySQL、PostgreSQL 时，compose 文件所在目录的 `.env`（数据库密码）也要备份。

程序中的「设置 › 备份」在容器中的情况：

| 数据库 | 程序中的备份 |
|---|---|
| SQLite | 可用 |
| PostgreSQL | 可用。镜像中的 `pg_dump` 是 17 版，不能导出更高版本的服务端 |
| MySQL | 不可用，镜像中没有 MySQL 的 `mysqldump`。请在数据库一侧备份，例如在 MySQL 容器中执行 `mysqldump` |
| MariaDB | 不可用，镜像中没有 MariaDB 的客户端。请在数据库一侧备份，例如在 MariaDB 容器中执行 `mariadb-dump` |

备份和恢复的步骤见[备份](./backup)。

## 升级 {#upgrade}

容器中关闭了在线升级，「设置 › 关于」中显示"在容器中运行，请拉取新镜像后重建容器"。升级前先备份 `./lsky` 目录和数据库，再拉取新镜像、重建容器：

```bash
docker compose pull
docker compose up -d
```

新版本启动时自动执行数据库迁移。迁移不能撤销，需要退回旧版本时，先恢复升级前的备份，再把镜像标签改为旧版本。

## HEIC 照片 {#heic}

镜像默认不带 HEIC 解码程序，HEIC 照片原样保存，不生成缩略图。需要时构建一个派生镜像：

```dockerfile
FROM 0xxb/lsky-pro:3
RUN apk add --no-cache libheif-tools
```

```bash
docker build -t lsky-pro-heic .
```

把 compose 文件中的 `image` 改为 `lsky-pro-heic`，重建容器。之后在「设置 › 关于」的「运行环境」中确认「HEIC 解码程序」一项正常。升级时用新版本的镜像重新构建。

libheif 和 HEVC 解码库的许可证和专利条款与本程序不同，所以没有放在官方镜像中，见[安装](./install#heic)。
