# 反向代理和 HTTPS {#reverse-proxy}

服务默认只监听 `127.0.0.1:8000`，没有加密。对外提供访问时，请在前面放一个反向代理（Nginx、Caddy 等），由代理提供 HTTPS。

本页的示例假定代理和程序在同一台服务器上，站点地址是 `https://img.example.com`。

## 配置要点 {#checklist}

| 项目 | 要求 |
|---|---|
| `APP_URL` | 写成用户实际访问的地址，如 `https://img.example.com` |
| `Host` | 代理把浏览器请求的 `Host` 原样转发给程序 |
| 转发头 | 代理用真实的值覆盖 `X-Forwarded-For`、`X-Forwarded-Proto`、`X-Forwarded-Host`，不沿用客户端传来的值 |
| `TRUSTED_PROXIES` | 写代理的 IP，见[下文](#trusted-proxies) |
| 请求体大小 | 建议 64 MB。单个文件最大 32 MiB，加上表单字段后会更大 |

## Caddy {#caddy}

Caddy 自动申请证书，默认不限制请求体大小：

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

把以下内容放入已配置好证书的 HTTPS 站点：

```nginx
location / {
    client_max_body_size 64m;
    proxy_set_header Host $http_host;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host $http_host;
    proxy_pass http://127.0.0.1:8000;
}
```

`client_max_body_size` 不设置时，Nginx 默认只允许 1 MB 的请求体，较大的图片会在到达程序前被拒绝（413）。

宝塔、1Panel 等面板的反向代理，请在配置文件中确认以上几行都存在。

## 可信代理 {#trusted-proxies}

程序默认不信任任何代理，直接把连接的来源当作用户的 IP。这时经代理访问，所有用户的 IP 都是代理的地址（同机代理为 `127.0.0.1`）：登录记录、审计日志中的 IP 失去意义，按 IP 计算的限制（游客上传、登录尝试、注册等）会让所有访客共用一份额度。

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

## 健康检查 {#health}

通过 `APP_URL` 的地址请求 `/api/v3/bootstrap`，返回 HTTP 200 和 JSON 说明程序在处理请求。它不检查队列、调度进程和存储。

`/up` 目前返回前端首页（HTTP 200，HTML），只能用来判断进程是否在响应，不检查数据库。
