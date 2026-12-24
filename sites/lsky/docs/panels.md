# 宝塔和 1Panel {#panels}

在宝塔、1Panel 面板上安装时，程序的运行方式与[安装](./install)、[Docker 安装](./docker)相同，面板主要用来配置网站、HTTPS 和反向代理。

面板的菜单名称和默认配置随版本变化，本页按常见的版本描述，具体请以您所用面板的实际菜单为准。找不到对应的菜单时，请参照面板的说明操作，并对照本页核对生成的配置。

## 宝塔面板 {#bt}

### 运行程序 {#bt-run}

建议在宝塔的「终端」中按[安装](./install)的步骤操作：程序放在 `/opt/lsky`，由 systemd 管理。数据库可以用默认的 SQLite，也可以用宝塔安装的 MySQL，见[配置](./configuration#database)。

也可以用 Docker：在「Docker › 容器编排」中新建编排，填入 [Docker 安装](./docker)中的 compose 内容。使用 MySQL、PostgreSQL 的示例时，数据库密码写在编排所在目录的 `.env` 中，见[使用 MySQL 或 PostgreSQL](./docker#database)。

::: warning 不建议用进程守护管理器
宝塔的「进程守护管理器」基于 Supervisor，停止进程时默认只等待 10 秒，超时后强制结束，正在处理的上传和任务会中断。程序停止时最长需要约 40 秒。确实要使用时，把运行目录设为 `/opt/lsky`、启动用户设为 `lsky`，并在配置中把 `stopwaitsecs` 设为 `60`。
:::

### 添加网站和反向代理 {#bt-proxy}

1. 在「网站」中添加站点，域名填 `APP_URL` 中的域名，不需要数据库和 PHP
2. 在站点设置的「SSL」中申请 Let's Encrypt 证书，开启强制 HTTPS
3. 在站点设置的「反向代理」中添加反向代理：目标 URL 填 `http://127.0.0.1:8000`，发送域名填 `$host`
4. 在站点设置的「配置文件」中核对并补充以下内容，保存

```nginx
# 写在 server 块中
client_max_body_size 64m;
```

在反向代理生成的 `location` 中，确认有以下两行，没有时加上：

```nginx
proxy_set_header Host $host;
proxy_set_header X-Forwarded-Proto $scheme;
```

反向代理的配置可能在单独的文件中，在「反向代理」列表的「配置文件」中修改。

`.env` 中：

```ini
APP_URL=https://img.example.com
TRUSTED_PROXIES=127.0.0.1
```

程序用 Docker 运行时，`TRUSTED_PROXIES` 改为 Docker 网络的网关地址，见 [Docker 安装](./docker#proxy)。

## 1Panel {#1panel}

1Panel 上建议用 Docker 运行。

### 运行程序 {#1panel-run}

1. 在「容器 › 编排」中创建编排，选择直接编辑，名称如 `lsky`，填入 [Docker 安装](./docker)中的 compose 内容，修改 `APP_URL`。使用 MySQL、PostgreSQL 的示例时，数据库密码写在编排目录的 `.env` 中，见[使用 MySQL 或 PostgreSQL](./docker#database)
2. 创建后查看 `lsky` 容器的日志，找到安装令牌

编辑方式创建的编排保存在 1Panel 安装目录下的 `docker/compose/<名称>/` 中（默认安装时为 `/opt/1panel/docker/compose/lsky/`）。compose 中的 `./lsky` 就是这个目录下的 `lsky`，备份时备份它。

::: warning 删除编排前先备份
在 1Panel 中删除编排时，编排所在的目录会一起删除，其中有 `.env`、数据库和本地存储的图片。
:::

### 添加网站和反向代理 {#1panel-proxy}

1. 在「网站」中创建网站，类型选「反向代理」，主域名填 `APP_URL` 中的域名，代理地址填 `http://127.0.0.1:8000`
2. 在网站的 HTTPS 设置中申请并启用证书
3. 在网站的配置文件中，`server` 块里加上 `client_max_body_size 64m;`，保存并重载
4. 在反向代理的配置中确认有 `proxy_set_header Host $host;`（或 `$http_host`）和 `proxy_set_header X-Forwarded-Proto $scheme;`

容器看到的请求来源是 Docker 网络的网关地址。在 compose 的 `environment` 中加上 `TRUSTED_PROXIES`，值为网关地址，见 [Docker 安装](./docker#proxy)。编排名称为 `lsky` 时，网络名为 `lsky_default`。

打开站点返回 502 时，确认 1Panel 的 OpenResty 能访问宿主机的 `127.0.0.1:8000`。

## 从旧版迁移 {#legacy}

面板上原来运行旧版 Lsky Pro 的，导入前请先阅读[从旧版导入](./import)。旧版的程序目录（如 `/www/wwwroot/lsky`）在导入后仍然要保留：本地存储的图片沿用原来的文件。旧链接的 Nginx 配置写在新站点的配置文件中。
