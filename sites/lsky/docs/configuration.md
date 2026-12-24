# 配置 {#configuration}

启动前必须知道的设置写在工作目录的 `.env` 中：访问地址、监听地址、数据库、密钥、日志。本页列出常用的配置项。站点的业务设置存在数据库中，在网页上修改。

修改 `.env` 后，重启服务才会生效。

## 写法 {#syntax}

每行一项，`名称=值`。值中有空格时用双引号括起来；值中有 `$` 时（比如数据库密码）用单引号括起来，否则 `$` 后面的内容会被当作变量：

```ini
APP_URL=https://img.example.com
DATABASE_URL='mysql://lsky:pa$$word@127.0.0.1/lsky'
```

进程管理器（如 systemd 的 `Environment=`）设置的环境变量优先于 `.env`。

## 站点 {#app}

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `APP_URL` | `http://localhost` | 站点的完整外部地址，含协议和非默认端口，如 `https://img.example.com`。分享链接、游客删除链接、回调地址都用它生成 |
| `APP_KEY` | — | 加密密钥，由 `lsky key:generate` 生成；使用 SQLite 的新站点首次启动时自动生成。见下文 |
| `APP_ENV` | `production` | 运行环境。请保持 `production` |
| `APP_DEBUG` | `false` | 调试模式。开启后错误页会显示内部信息，生产环境请保持关闭 |

除 `local`、`testing` 两种开发环境外，程序只响应 `APP_URL` 中的主机名及其子域名的请求，用其他域名或 IP 访问会被拒绝。`APP_URL` 中填写的是 IP 时，用这个 IP 访问可以通过。

### APP_KEY {#app-key}

`APP_KEY` 用于加密数据库中的驱动密钥（存储、支付、AI 等）和登录 Cookie。

- 只在新站点上生成一次，升级和恢复备份时沿用原值
- 丢失后，数据库中已保存的驱动密钥无法解密，需要逐个重新填写
- 请把 `.env` 和数据库备份分开保存，`.env` 的权限设为 `600`

需要更换密钥时，先备份，再按以下步骤操作：

1. 把当前的 `APP_KEY` 原样加入 `APP_PREVIOUS_KEYS`，多个值用逗号分隔，保留以前的历史值
2. 执行 `lsky key:generate --force` 生成新密钥
3. 重启服务

`key:generate` 只修改 `.env`。如果 `APP_KEY` 是通过进程管理器的环境变量设置的，请在那里修改，否则仍使用旧值。

旧密钥用于解密以前保存的内容。程序目前没有批量重新加密的命令，请一直保留 `APP_PREVIOUS_KEYS` 中的旧值。

更换后，以前签发的签名图片链接会失效，需要重新复制。

## 监听地址 {#server}

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `SERVER_HOST` | `127.0.0.1` | 监听地址。只供本机的反向代理访问时保持默认；在容器中需要从外部访问时改为 `0.0.0.0` |
| `SERVER_PORT` | `8000` | 监听端口 |
| `SERVER_SHUTDOWN_TIMEOUT` | `20` | 停止服务时等待正在处理的请求的秒数。systemd 的 `TimeoutStopSec` 要大于它的两倍，见[安装](./install#systemd) |
| `SERVER_BODY_TIMEOUT` | `60` | 请求正文平均每 60 秒不足 16 KB 时中断请求（返回 408）。用户网络较差、上传经常中断时可以调大，`0` 表示不限制 |
| `TRUSTED_PROXIES` | 空 | 可信反向代理的 IP 或网段，逗号分隔。见[反向代理和 HTTPS](./reverse-proxy#trusted-proxies) |

监听地址和端口也可以在启动时指定：`lsky serve --host 0.0.0.0 --port 8080`。

## 数据库 {#database}

默认使用 SQLite，数据库文件是 `data/database.sqlite`，不需要配置。

使用其他数据库时，设置 `DB_CONNECTION` 和 `DATABASE_URL`。程序按 `DATABASE_URL` 的协议选择驱动：

| 数据库 | 配置 |
|---|---|
| MySQL 8.4 | `DB_CONNECTION=mysql`<br>`DATABASE_URL=mysql://用户:密码@主机:3306/库名` |
| MariaDB | `DB_CONNECTION=mariadb`<br>`DATABASE_URL=mariadb://用户:密码@主机:3306/库名` |
| PostgreSQL 17 | `DB_CONNECTION=postgres`<br>`DATABASE_URL=postgres://用户:密码@主机:5432/库名` |

`DB_MAX_CONNECTIONS` 设置连接池的最大连接数，一般不需要修改。

程序不会自动建库。请先创建专用的空数据库并授予权限，再启动服务。以 MySQL 为例：

```sql
CREATE DATABASE lsky CHARACTER SET utf8mb4;
CREATE USER 'lsky'@'127.0.0.1' IDENTIFIED BY '<密码>';
GRANT ALL PRIVILEGES ON lsky.* TO 'lsky'@'127.0.0.1';
```

数据库不存在时，服务启动失败（MySQL 提示 `Unknown database`）。

::: warning MySQL 和 MariaDB 的要求
- 字符集使用 `utf8mb4`。需要区分大小写的列由程序单独设置排序规则，请不要改动
- `max_allowed_packet` 至少设为 128 MiB（134217728）。常规读写需要 64 MiB，恢复备份时需要更大的上限
- 不支持开启了 `NO_BACKSLASH_ESCAPES` 的 SQL 模式，否则搜索中的 `%` 和 `_` 无法按字面匹配
:::

不要设置 `DB_TIME_PRECISION=0`，否则同一秒内的锁续期可能被误判为失效。

## 日志 {#logging}

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `LOG_CHANNEL` | `stderr` | 日志输出到标准错误，由 systemd 等进程管理器收集，用 `journalctl -u lsky` 查看 |
| `LOG_LEVEL` | `info` | 日志级别：`error`、`warn`、`info`、`debug`、`trace`。设置了 `RUST_LOG` 时以 `RUST_LOG` 为准 |

::: danger 生产环境不要使用 debug 和 trace 级别
`debug` 级别会记录请求外部服务的完整网址，含部分云服务签名请求中的 AccessKey ID 和签名，例如阿里云 CDN。`trace` 级别另外记录 FTP 控制命令，其中包括明文密码。生产环境请保持默认的 `info`，见[安全建议](./security#log-level)。
:::

## 登录会话 {#session}

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `SESSION_LIFETIME` | `120` | 登录会话在多少分钟没有操作后失效 |
| `SESSION_DOMAIN` | 空 | Cookie 的作用域名。设置后，分享页的访问码解锁状态也会发送到该域名下的所有子域名。没有跨子域名登录的需要时请留空 |

## 图片读取 {#image}

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `IMAGE_READ_BYTES` | `134217728`（128 MiB） | 每个进程同时读取图片文件的字节总量。程序转发、签名链接和生成预设尺寸时按文件大小占用，超过时排队等待，10 秒内没有轮到时返回 503。单个文件超过这个值时独占 |

它只限制读取文件，不是进程的内存上限。

## 上传 {#upload}

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `UPLOAD_MAX_BYTES` | `33554432`（32 MiB） | 单个文件的上传上限，单位为字节。网页上传、分片上传、网址上传、接口、MCP 和导入共用这个值，角色组的单文件上限只能在它以内设置 |

设置时请注意：

- 该值不能大于 `IMAGE_READ_BYTES`，否则程序无法启动
- 调大后，反向代理的请求体上限也要同步调大。Nginx 的 `client_max_body_size` 建议至少设为该值的 1.4 倍，例如 100 MiB 对应 `140m`，见[反向代理和 HTTPS](./reverse-proxy#checklist)
- 每个上传在处理时整份读入内存，调大后程序占用的内存随之增加；MCP 的 `upload_photo` 工具还会另外保留 Base64 请求体和解码后的文件
- 调小后，单文件上限超过新值的角色组仍保存原值，上传按新值拒绝。修改这些角色组的上传限制时会提示超限，需要先把该组的单文件上限调到新值以内
- 水印字体的上限（32 MiB）固定，不受此项影响

## 部署方式 {#deployment}

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `MULTI_INSTANCE` | `false` | 多个实例共用一个数据库时设为 `true`，见[多实例](./multi-instance) |
| `LSKY_CONTAINER` | 空 | 设为 `1` 时按容器环境处理，关闭在线升级。官方镜像已设置；自己构建镜像或使用其他容器平台时也请设置 |
| `SSL_CERT_FILE` | 空 | 根证书文件的路径，设置后代替系统的根证书。用于信任自建 CA 签发的证书，请写在 systemd 服务文件的 `Environment=` 中，见 [FTPS 的证书](./import#ftps) |

## 修改示例 {#example}

一个使用 MySQL、经同机 Nginx 访问的站点：

```ini
APP_KEY=base64:...
APP_URL=https://img.example.com
TRUSTED_PROXIES=127.0.0.1
DB_CONNECTION=mysql
DATABASE_URL='mysql://lsky:<密码>@127.0.0.1:3306/lsky'
```
