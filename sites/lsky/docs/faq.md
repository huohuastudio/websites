# 常见问题 {#faq}

遇到问题时，先看服务的日志：`sudo journalctl -u lsky -f`。大部分问题在日志中都能看到原因。

这里按主题收集了常见的问题。没有找到答案时，请在登录后提交工单，或联系购买授权时的客服渠道，并附上日志中的相关内容。

## 购买和授权 {#license}

### 价格是多少？ {#price}

Lsky Pro+ 一次付费、永久使用，价格 ¥299.99。在[授权中心](https://huohuastudio.com/products/lsky-pro#plans)购买。

### 已购买旧版授权，可以免费使用 V3 吗？ {#old-license}

可以。旧版的授权码直接用于激活 V3，不需要另外购买，见[授权和激活](./license)。

### 旧版还会更新吗？ {#old-version}

不会。旧版不再更新，也不再修复问题。已部署的旧版站点可以继续使用，需要新功能和问题修复时，请迁移到 V3。

### 能从 2.x 升级吗？ {#upgrade-from-v2}

V3 是完全重写的，不能在 2.x 的目录上直接升级。付费版 2.5.x 和开源版 2.0～2.1 的数据用导入命令迁移到新安装的 V3，见[从旧版导入](./import)。

导入保留用户、图片、相册的 ID 和用户的 Token，已配置的 V1 上传客户端在域名不变时可以继续使用，见 [V1、V2 兼容接口](./api-v1)。

Chevereto（V3、4.x、5.x）和 EasyImage 2.x 的图片和相册可以在「设置 › 导入」中导入到已安装的站点，见 [Chevereto 和 EasyImage](./import#web)。

### 激活时提示访问地址与 APP_URL 不一致？ {#activate-host}

激活以 `.env` 中 `APP_URL` 的域名为准。请用 `APP_URL` 中的地址打开站点；地址本身需要修改时，改好 `APP_URL` 后重启服务。`localhost`、`127.0.0.1` 不能用于激活，见[授权和激活](./license#host)。

### 站点显示"授权受限"？ {#restricted}

普通用户暂时不能注册、购买和上传，已有的图片链接照常可用。管理员在「设置 › 授权」中查看受限原因和处理方法，见[受限时](./license#restricted)。

## 安装与运行 {#install}

### 启动后浏览器打不开页面？ {#cannot-open}

服务默认只监听 `127.0.0.1:8000`，只能从本机访问。正常的做法是用反向代理对外提供访问，见[反向代理和 HTTPS](./reverse-proxy)。

临时需要直接访问时，在 `.env` 中设置 `SERVER_HOST=0.0.0.0`，并放行防火墙的端口。

### 找不到安装令牌？ {#setup-token}

安装令牌只在站点还没有管理员时输出到启动日志中，用 `sudo journalctl -u lsky | grep 安装令牌` 或 `docker compose logs lsky` 查看。日志已经清理时，执行 `lsky setup:token` 重新生成，原令牌随即失效，见[记下安装令牌](./install#token)。

### 启动时提示端口被占用？ {#port}

日志中有 `Address already in use` 时，8000 端口已被其他程序使用。在 `.env` 中设置其他端口，如 `SERVER_PORT=8080`，重启服务，并同步修改反向代理的地址。用 `sudo ss -ltnp | grep 8000` 查看占用端口的程序。

使用 Docker 时，修改 compose 中端口映射的宿主机端口即可，容器内的端口不需要改。

### 提示没有权限，或数据目录不可写？ {#permission}

程序以运行用户（按本文档的安装为 `lsky`）读写工作目录。常见的原因：

- 用 root 执行过 `lsky` 的命令，`data/` 中出现了属于 root 的文件。请把工作目录的所有者改回运行用户：`sudo chown -R lsky:lsky /opt/lsky`。以后执行命令时用 `sudo -u lsky`
- 本地存储的目录不属于运行用户，比如从旧版导入后沿用的目录
- Docker 中更换了 `PUID`、`PGID`，但没有修改挂载目录的所有者，见 [Docker 安装](./docker#user)

运行环境检查中的「数据目录」一项会写明不可写的路径和原因。

### 连接对象存储或授权中心时提示证书错误？ {#root-certificates}

程序使用系统的根证书校验 HTTPS 服务。服务器上没有安装根证书时，激活授权、连接对象存储、AI、支付都会失败。Debian、Ubuntu 执行 `sudo apt install ca-certificates`，然后重启服务。

运行环境检查中的「系统根证书」一项显示加载到的证书数量。连接使用自签名证书的 FTPS 服务器时，见 [FTPS 的证书](./import#ftps)。

### 运行环境检查提示程序是 PID 1？ {#pid1}

程序在容器中作为第一个进程运行，缺少 init 进程，异常退出的子进程不会被回收。官方镜像已用 tini 启动，不会出现这个提示。自己构建的镜像请用 `docker run --init` 启动，或在 compose 中加上 `init: true`。

### 文件名大小写一项报错？ {#case-sensitive}

数据目录所在的文件系统不区分大小写，常见于把目录放在 macOS、Windows 的共享目录上。图片的路径和标识区分大小写，否则不同的文件会互相覆盖。请把数据目录放在 Linux 的 ext4、XFS 等文件系统上。

### 显示的时间不对？ {#timezone}

日期和时间按用户在「设置 › 外观」中设置的时区显示；没有设置时，按「设置 › 站点」中的站点时区显示，默认为北京时间（Asia/Shanghai）。见[站点信息](./site#info)和[外观](./account#appearance)。

站点时区同时决定按日统计、每日备份时间和存储路径中的日期。服务器系统的时区不影响这些。

从旧版导入后时间整体偏移几个小时，通常是导入时使用的时区与旧站点实际的时区不一致，见[从旧版导入的时区](./import#lsky-pro-timezone)。

### 整站返回"请求无效"？ {#host}

生产环境中，程序只响应 `APP_URL` 的域名及其子域名的请求。用 IP 或其他域名访问、更换域名后没有修改 `APP_URL`、反向代理没有转发原始的 Host 时，所有页面都返回 400"请求无效"，日志中没有记录。`APP_URL` 中填写的就是这个 IP 时除外。原因和处理方法见[返回"请求无效"](./reverse-proxy#invalid-request)。

### 启动时提示 Unknown database？ {#unknown-database}

使用 MySQL、MariaDB 或 PostgreSQL 时，程序不会自动建库。请先创建空数据库并授予权限，见[配置](./configuration#database)。

### 启动时提示 TRUSTED_PROXIES 无效？ {#trusted-proxies-invalid}

`TRUSTED_PROXIES` 中有 `*`、无效的 IP 或网段时，程序拒绝启动，错误信息中写明了原因。请只写具体的 IP 或网段，见[可信代理](./reverse-proxy#trusted-proxies)。

### 所有用户的 IP 都显示为 127.0.0.1？ {#client-ip}

经反向代理访问时，程序默认不信任代理传来的 IP。在 `.env` 中设置 `TRUSTED_PROXIES=127.0.0.1`（代理在本机时），重启服务。否则按 IP 计算的限制（游客上传、登录尝试等）会让所有访客共用一份额度，别人还可以用错误密码让某个用户持续无法登录，见[可信代理](./reverse-proxy#trusted-proxies)。

### 怎样确认服务是否正常？ {#health}

通过 `APP_URL` 的地址请求 `/api/v3/bootstrap`，返回 JSON 说明程序在处理请求。在本机用 `127.0.0.1:8000` 请求时，要带上与 `APP_URL` 一致的 `Host` 头，否则会被拒绝。见[健康检查](./reverse-proxy#health)。

## 上传 {#upload}

### 上传大图片时失败，提示 413？ {#413}

单个文件的上限默认是 32 MiB，管理员可以通过 `UPLOAD_MAX_BYTES` 调整，见[配置](./configuration#upload)。文件没有超过这个大小时，通常是反向代理拦截了请求：Nginx 默认只允许 1 MB 的请求体。请设置 `client_max_body_size 64m;`，见[反向代理和 HTTPS](./reverse-proxy#nginx)。调大了 `UPLOAD_MAX_BYTES` 的，`client_max_body_size` 至少设为该值的 1.4 倍。

角色组设置了更小的单文件上限时，提示中会写明上限。

### 网络较差时上传总是中断？ {#slow-upload}

登录后在网页上上传时，大于 8 MiB 的文件会分片上传，中断后从断点继续。其他上传（较小的文件、游客上传、通过接口上传）一次上传。请求正文平均每 60 秒不足 16 KB 时，服务器会中断这个请求。网络较差的用户较多时，可以调大 `SERVER_BODY_TIMEOUT`，见[配置](./configuration#server)。

### 提示"已存在相同的图片"？ {#duplicate}

您的图库中已有内容完全相同的图片。点「查看」打开已有的图片；需要另存一张时点「仍然上传」，见[相同和相似的图片](./upload#duplicate)。

### HEIC 照片没有缩略图？ {#heic}

服务器上没有可用的 HEIC 解码程序，HEIC 照片只能原样保存。请安装 libheif 的命令行工具后重启服务：Debian 12 安装 `libheif-examples`，Ubuntu 24.04 还要安装 `libheif-plugin-libde265`，Docker 需要构建派生镜像。见[安装](./install#heic)、[Docker 安装](./docker#heic)。

在「设置 › 关于」的「运行环境」中可以确认解码程序是否可用。

### 上传时提示"图片未通过内容审核"？ {#rejected}

有两种原因：这张图片被站点的图片审核判定为违规，或者与审核黑名单中的图片相似。黑名单不依赖审核驱动，单独生效。对结果有异议时请联系管理员。

## 图片和链接 {#links}

### 复制的链接打不开？ {#image-404}

按存储的访问方式排查：

- **程序转发**：链接以 `APP_URL` 开头。请确认 `APP_URL` 是外部能访问的地址，反向代理转发了 `Host`
- **直链**：链接以存储的分发地址开头。请确认分发地址能直接访问到存储中的文件，对象存储的桶或目录允许公开读取
- **签名链接**：链接最长 1 小时后失效，返回 403。请重新复制
- 返回 403 且存储开启了防盗链：请求的来源不在允许列表中

图片已被删除、屏蔽或到期时，链接也会失效。

### 删除图片后，链接还能打开？ {#cached}

浏览器或 CDN 缓存了这张图片。存储关联了 CDN 时，程序会在删除后提交缓存刷新，但刷新需要一些时间；没有关联时，请在 CDN 的控制台中手动刷新，见[分发域名和 CDN](./domains-cdn#cdn)。

浏览器自己的缓存要等它过期，或者由访问者清除。

### 换了存储的分发域名，以前的链接怎么办？ {#change-domain}

修改分发地址后，已有图片的链接会改用新的地址，之前发布出去的旧链接不会自动更新。建议保留旧域名的解析，让旧链接继续可以访问。

### 图片里有拍摄位置，怎样去掉？ {#gps}

请管理员在存储的处理规则中添加「清除元数据」，之后上传的图片不再带有位置信息。GIF、SVG、ICO 这类原样保存的格式不受这条规则处理。已有的图片可以在存储保留了原图时重新处理，见[图片处理](./processing#strip-metadata)。

### 为什么不能替换图片？ {#replace}

只有本地存储和 S3 兼容存储支持替换文件。其他存储上的图片请上传新图片，再删除旧的，见[存储](./storage#in-place)。

## 登录与账号 {#account}

### 忘记了密码？ {#forgot-password}

在登录页点「忘记密码」，用绑定的邮箱或手机号找回。这需要站点配置了邮件或短信验证码。

无法自助找回时，请管理员在「管理 › 用户」中为您重置密码，见[用户和封禁](./users#reset-password)。

管理员自己忘记密码时，在服务器上执行 `lsky user:reset-password <用户名或邮箱>`，见[命令行](./cli#reset-password)。

### 手机丢失，无法完成两步验证？ {#lost-2fa}

用开启两步验证时保存的恢复码登录。恢复码也找不到时，请管理员在用户详情中关闭您的两步验证，见[用户和封禁](./users#reset-2fa)。

### 两步验证的动态码总是错误？ {#totp}

动态码只允许前后约 30 秒的误差，请检查手机的时间是否准确。同一个动态码只能使用一次，再次输入刚用过的动态码会被拒绝。

### 不能添加通行密钥？ {#passkey}

浏览器只在 HTTPS 下允许使用通行密钥，用 IP 或 HTTP 访问时无法添加。另外，管理员可能关闭了通行密钥，见[登录方式](./registration#login-methods)。

### 收不到验证码邮件？ {#mail}

请管理员在「设置 › 邮件与短信」中对邮件驱动「发送测试邮件」，确认驱动配置正确，并且开启了「发送验证码」。也请检查垃圾邮件文件夹。

## 备份和升级 {#maintenance}

### 备份失败，提示找不到 mysqldump、mariadb-dump 或 pg_dump？ {#dump-missing}

MySQL、MariaDB、PostgreSQL 的备份需要在服务器上安装与数据库同版本的客户端，程序不附带。MariaDB 必须使用 MariaDB 的客户端，Oracle MySQL 的 `mysqldump` 不能用。见[备份](./backup#databases)。

使用 MySQL、MariaDB、PostgreSQL 时，缺少导出程序还会使在线升级在备份一步失败。

### 停止或升级服务时，用户的上传返回 502？ {#upload-502}

经 Nginx 访问时，Nginx 先接收完整个上传的文件再转发。停止服务时还在传给 Nginx 的上传到不了程序，上传结束后返回 502。这是代理的正常行为，重试即可，见[停止服务期间的上传](./upgrade#downtime)。

### 只备份数据库够吗？ {#backup-scope}

不够。数据库备份不含图片文件和 `.env`。恢复时需要同一时期的数据库、图片文件和 `.env`（其中的 `APP_KEY` 用来解密存储等驱动的密钥），见[备份](./backup#contents)。

### 关于页提示"当前不能在线升级"？ {#upgrade-unavailable}

在线升级要求程序所在的目录对运行用户可写，并且不在容器中、没有声明多实例。提示中写明了原因，按[手动升级](./upgrade#manual)操作即可，见[在线升级的条件](./upgrade#online-requirements)。

### 升级后想退回旧版本？ {#rollback}

数据库迁移不能撤销。请用旧版本的程序加上升级前的数据库备份恢复，见[升级](./upgrade#rollback)。在线升级时，旧的程序保留为 `lsky.previous`。

### Docker 容器一直显示 unhealthy？ {#unhealthy}

健康检查以 `APP_URL` 的域名请求容器内的服务。请确认 `APP_URL` 填写正确；它写在 `.env` 中时，这一行的值后面不要加注释。见 [Docker 安装](./docker#health)。
