# 反向代理和 HTTPS {#reverse-proxy}

服务默认只监听 `127.0.0.1:8000`，没有加密。对外提供访问时，请在前面放一个反向代理（Nginx、Caddy 等），由代理提供 HTTPS。

本页的示例假定代理和程序在同一台服务器上，站点地址是 `https://img.example.com`。

## 配置要点 {#checklist}

| 项目 | 要求 |
|---|---|
| `APP_URL` | 写成用户实际访问的地址，如 `https://img.example.com` |
| `Host` | 代理把浏览器请求的 `Host` 原样转发给程序。必须设置，见下文 |
| 转发头 | 代理用真实的值覆盖 `X-Forwarded-For`、`X-Forwarded-Proto`、`X-Forwarded-Host`，不沿用客户端传来的值 |
| `TRUSTED_PROXIES` | 写代理的 IP，见[可信代理](#trusted-proxies) |
| 请求体大小 | 默认配置下建议 64 MB。单个文件默认最大 32 MiB，加上表单字段后会更大；调大了 `UPLOAD_MAX_BYTES` 时，至少设为该值的 1.4 倍，如 100 MiB 对应 `140m`，见[配置](./configuration#upload) |

::: warning 必须转发 Host
程序只响应 `APP_URL` 中的域名及其子域名的请求。代理不转发 `Host` 时，程序收到的是 `127.0.0.1:8000` 之类的地址，所有请求都返回 400"请求无效"。Nginx 的 `proxy_pass` 默认不转发原来的 `Host`，请一定写上 `proxy_set_header Host`。排查方法见[返回"请求无效"](#invalid-request)。
:::

## Caddy {#caddy}

Caddy 自动申请证书，默认转发 `Host`，也不限制请求体大小：

```caddyfile
img.example.com {
    reverse_proxy 127.0.0.1:8000
}
```

`.env` 中：

```ini
APP_URL=https://img.example.com
TRUSTED_PROXIES=127.0.0.1
```

## Nginx {#nginx}

完整的站点配置。证书路径改为您的证书，可以用 Certbot 等工具申请：

```nginx
server {
    listen 80;
    server_name img.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    http2 on;
    server_name img.example.com;

    ssl_certificate     /etc/ssl/img.example.com/fullchain.pem;
    ssl_certificate_key /etc/ssl/img.example.com/privkey.pem;

    client_max_body_size 64m;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $http_host;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $http_host;
    }
}
```

已有 HTTPS 站点时，只需要把 `client_max_body_size` 和 `location /` 一段放进去。

`client_max_body_size` 不设置时，Nginx 默认只允许 1 MB 的请求体，较大的图片会在到达程序前被拒绝（413）。

Nginx 1.25 之前的版本不支持 `http2 on;`，请改为 `listen 443 ssl http2;`。

`.env` 中同样设置 `APP_URL` 和 `TRUSTED_PROXIES=127.0.0.1`。

## 宝塔和 1Panel {#panels}

面板的"反向代理"功能会生成 Nginx 配置。添加后请打开生成的配置，确认：

- 有 `proxy_set_header Host $host;` 或 `$http_host`
- 有 `proxy_set_header X-Forwarded-Proto $scheme;`，没有时手动加上
- `server` 块中有 `client_max_body_size 64m;`

面板生成的配置通常用 `$proxy_add_x_forwarded_for` 设置 `X-Forwarded-For`，在 `TRUSTED_PROXIES` 只写代理地址时可以正常取得用户的 IP，不需要修改。

具体操作见[宝塔和 1Panel](./panels)。

## 程序在 Docker 中 {#docker}

程序在容器中、代理在宿主机上时，容器看到的请求来源是 Docker 网络的网关地址，不是 `127.0.0.1`。`TRUSTED_PROXIES` 要写这个网关地址，见 [Docker 安装](./docker#proxy)。

## 可信代理 {#trusted-proxies}

部署在反向代理之后时，必须配置 `TRUSTED_PROXIES`。程序默认不信任任何代理，直接把连接的来源当作用户的 IP。这时经代理访问，所有访客按代理的地址（同机代理为 `127.0.0.1`）计算：

| 功能 | 后果 |
|---|---|
| 登录限流 | 按"用户名 + IP"每分钟计 5 次。任何人对某个用户名反复提交错误密码，即可使该用户持续无法登录 |
| 游客的接口限流、注册和上传频率 | 所有游客共用一份额度 |
| 登录记录、上传 IP、审计日志 | 只记录代理的地址 |

`TRUSTED_PROXIES` 写程序实际看到的代理地址，不是用户的地址，也不是代理的域名。多个值用逗号分隔，可以写网段：

```ini
TRUSTED_PROXIES=127.0.0.1
TRUSTED_PROXIES=192.0.2.10,198.51.100.0/28
```

连接来自列表中的地址时，程序才读取转发头中的用户 IP 和协议。

- 只写您自己控制的代理。写上不受控的地址，别人可以伪造任意 IP
- 有多级代理时（如 CDN 回源到 Nginx），列出链路上每一级可信的节点，并按[下文](#cdn)修改转发头
- 不要写覆盖所有地址的网段

列表中有 `*`、无效的 IP 或网段时，程序启动失败，错误信息中会写明配置项和原因。

## CDN {#cdn}

站点前面还有 CDN 时，CDN 回源到您的代理，代理再转发给程序。请确保：

- CDN 回源时带上原始的 `Host`，或者回源 Host 与 `APP_URL` 的域名一致
- 上文 Nginx 示例用 `$remote_addr` 覆盖 `X-Forwarded-For`，前面有 CDN 时只会留下 CDN 节点的地址。请改为 `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`，并在 `TRUSTED_PROXIES` 中加上 CDN 的回源地址段。程序从转发链的末尾往前，取第一个不在列表中的地址作为用户 IP
- 代理收到的 `X-Forwarded-Proto` 是用户访问时的协议。CDN 用 HTTP 回源时，代理需要按 CDN 传来的协议头设置它，否则程序会认为用户是用 HTTP 访问的
- 签名链接和设置了防盗链的图片不能被 CDN 共享缓存

图片使用单独的 CDN 域名分发，见[分发域名和 CDN](./domains-cdn)。

## 从旧版迁移的站点 {#legacy}

从旧版 Lsky Pro、EasyImage 导入的站点，旧的本地图片目录和原图保护的旧链接需要由代理继续提供，配置见[从旧版导入](./import#lsky-pro-local-links)。

## 返回"请求无效" {#invalid-request}

生产环境中，程序只接受 `APP_URL` 的主机及其子域名。请求的 Host 不符时，所有地址（包括首页、`/up` 和 `/api/v3/bootstrap`）都返回 400 和 `{"message":"请求无效。"}`。这类请求不会进入程序的其他部分，日志中也没有记录。

| 原因 | 处理 |
|---|---|
| 更换了域名，没有修改 `APP_URL` | 把 `APP_URL` 改为新的访问地址，重启服务 |
| 反向代理没有转发原始的 Host，程序收到的是 `127.0.0.1:8000` 等后端地址 | Nginx 设置 `proxy_set_header Host $http_host;`，见 [Nginx](#nginx)。Caddy 默认转发原始的 Host |
| 用 IP 地址或未配置的域名访问 | 用 `APP_URL` 中的域名访问 |

在服务器上带 `APP_URL` 的主机名直接请求程序，可以判断问题在程序还是在代理：

```bash
curl -s -o /dev/null -w '%{http_code}\n' -H 'Host: img.example.com' http://127.0.0.1:8000/up
```

返回 200 说明程序正常，请检查代理的配置或访问地址。

## 健康检查 {#health}

通过 `APP_URL` 的地址请求 `/api/v3/bootstrap`，返回 HTTP 200 和 JSON 说明程序在处理请求。它不检查队列、调度进程和存储。

`/up` 目前返回前端首页（HTTP 200，HTML），只能用来判断进程是否在响应，不检查数据库。

在本机直接请求 `127.0.0.1:8000` 时，要带上与 `APP_URL` 一致的 `Host` 头，否则返回 400：

```bash
curl -s -o /dev/null -w '%{http_code}\n' -H 'Host: img.example.com' http://127.0.0.1:8000/up
```
