# API 和 Token {#api}

Lsky Pro+ 提供 REST 接口，地址前缀是 `/api/v3`。脚本和第三方客户端用 API Token 调用，可以上传、查询和管理图片、相册、分享。

完整的接口说明在站点中：「设置 › API › 接口文档」，点「查看接口文档」可以按分类浏览每个接口的参数、请求体、返回字段和所需的 Token 权限，也可以下载 OpenAPI 3.1 文件导入 Postman 等工具。

## 创建 Token {#token}

在「设置 › API › API Token」中点「创建 Token」：

1. 填写名称，用于区分使用它的客户端
2. 勾选权限。默认只勾选"上传图片"
3. 点「创建 Token」，复制显示的 Token

<!-- 截图：创建 Token 对话框 -->

::: warning Token 只显示一次
关闭对话框后无法再查看 Token。丢失后请删除它，重新创建一个。
:::

列表中显示每个 Token 的权限、创建时间和最后使用时间。删除 Token 后，使用它的客户端立即无法访问。

## 权限 {#abilities}

每个 Token 只能使用创建时勾选的权限：

| 权限 | 允许的操作 |
|---|---|
| 上传图片 | 上传图片 |
| 查看图片和最近删除 | 查看图库、图片详情、最近删除 |
| 修改、删除和恢复图片 | 修改名称、描述和标签，删除、恢复、彻底删除图片 |
| 查看相册 | 列出相册和相册中的图片 |
| 创建、修改和删除相册，调整相册中的图片 | |
| 查看分享和访问码 | |
| 创建、修改和撤销分享 | |
| 使用 AI 功能 | 对图片发起 AI 任务，会消耗您的 AI 次数 |

三项图片权限互不包含。只有"上传图片"权限的 Token 只能上传，不能查看图库；上传到相同的图片时，默认仍返回 409 和已有图片的 `key`。

部分操作需要组合权限：创建分享还需要"查看图片和最近删除"，分享整个相册另需"查看相册"；发起 AI 任务需要"查看图片和最近删除"，修改图片的任务还需要"修改、删除和恢复图片"。

管理员的 Token 同样只有勾选的权限，不能使用管理功能。修改密码、管理 Token、两步验证等安全操作只能在网页上完成。

建议按用途分别创建 Token，只勾选需要的权限。上传工具使用的 Token 只给"上传图片"。

## 调用方式 {#usage}

在请求头中带上 Token：

```http
Authorization: Bearer <Token>
Accept: application/json
```

### 上传 {#upload}

```bash
curl -X POST https://img.example.com/api/v3/photos \
  -H "Authorization: Bearer $LSKY_TOKEN" \
  -H "Accept: application/json" \
  -F "file=@screenshot.png"
```

可选的表单字段：

| 字段 | 说明 |
|---|---|
| `storage` | 存储 ID。不填时使用角色组的默认存储，没有可用的默认存储时返回 422。可用的存储用 `GET /api/v3/upload-storages` 查询 |
| `album` | 普通相册的 12 位 key |
| `expires_at` | 到期时间，带时区的 ISO 8601 格式，如 `2027-01-01T00:00:00+08:00`。到期后图片失效。不填时按角色组的默认保存期限，没有默认期限时按最长期限 |
| `on_duplicate` | 已有相同图片时：`ask`（默认，返回 409 和已有图片的 key）、`allow`（另存一张）、`reuse`（存储、处理规则和到期时间都相同时返回已有的图片，否则另存一张） |

成功时返回 201（新建）或 200（复用已有的图片）：

```json
{
  "key": "k3J9xqP2aB7c",
  "revision": 1,
  "name": "screenshot",
  "mime": "image/webp",
  "size": 48213,
  "width": 1920,
  "height": 1080,
  "links": {
    "url": "https://img.example.com/2026/12/16/k3J9xqP2aB7c.webp",
    "thumbnail": "https://img.example.com/i/k3J9xqP2aB7c/thumb?revision=1&preset_revision=1",
    "markdown": "![screenshot](https://img.example.com/2026/12/16/k3J9xqP2aB7c.webp)",
    "markdown_with_link": "...",
    "html": "...",
    "bbcode": "..."
  },
  "links_expires_at": null,
  "reused": false,
  "similar_key": null,
  "has_gps": false,
  "created_at": "2026-12-16T08:30:00Z"
}
```

`links_expires_at` 不为空时，存储使用签名链接，链接在这个时间后失效。`similar_key` 是图库中相似图片的 key，`has_gps` 表示图片带有拍摄位置。

### 常用接口 {#endpoints}

| 接口 | 用途 |
|---|---|
| `POST /photos` | 上传 |
| `POST /photos/from-url` | 从网址上传，一次最多 10 个网址 |
| `GET /photos` | 图库列表，游标分页，每页最多 500 张 |
| `GET /photos/{key}`、`PATCH`、`DELETE` | 图片详情；修改名称、描述、标签；移到最近删除 |
| `POST /photos/links` | 按 key 批量取得链接，一次最多 100 个 |
| `GET /search?q=` | 按关键字搜索 |
| `GET /albums`、`POST /albums` | 相册列表、新建相册 |
| `GET /shares`、`POST /shares` | 分享列表、新建分享 |
| `GET /trash`、`POST /trash/restore` | 最近删除、恢复 |

大文件分片上传使用 [tus 1.0.0](https://tus.io/protocols/resumable-upload) 协议，地址是 `/api/v3/uploads`，单片最多 4 MiB，文件总大小同样不超过单文件上传上限（默认 32 MiB，见[配置](./configuration#upload)）。

### 列表和分页 {#pagination}

各列表接口支持的筛选和排序字段不同，以接口文档为准。通用的参数如下：

| 参数 | 说明 |
|---|---|
| `filter[字段]` | 筛选，如 `filter[album]=k3J9xqP2aB7c`、`filter[tag]=17` |
| `sort` | 排序，前面加 `-` 表示倒序，如 `sort=-created_at` |
| `cursor` | 游标分页：把上一页返回的 `meta.next_cursor` 作为下一页的 `cursor`，为空时已到末页 |
| `per_page` | 每页数量 |

## 错误 {#errors}

出错时返回 JSON，格式为：

```json
{"code": "capacity_exceeded", "message": "容量不足", "errors": {}}
```

请按 HTTP 状态码判断原因，响应带 `code` 时再按 `code` 细分，不要解析 `message`，它会随语言变化。`errors` 中是各字段的校验错误。重复上传返回的 409 另带已有图片的 `key`。

| 状态码 | 含义 |
|---|---|
| 401 | 没有带 Token，或 Token 无效、已过期、已删除 |
| 403 | Token 没有所需的权限，或账号被封禁 |
| 404 | 资源不存在，或不属于您 |
| 409 | 冲突，如已存在相同的图片（`duplicate`） |
| 413 | 文件超过系统的单文件上限（默认 32 MiB），或请求体、分片超过上限。角色组设置的更小上限返回 422 |
| 422 | 字段校验失败、容量不足（`capacity_exceeded`）、未通过内容审核（`content_rejected`）、格式不允许 |
| 429 | 请求过于频繁，按响应头 `Retry-After` 的秒数后重试 |
| 503 | 服务器繁忙，稍后重试 |

## 频率限制 {#rate-limit}

上传频率按角色组的设置限制，见[角色组](./groups#limits)。其他接口按用户（游客按 IP）限制频率，默认每分钟读取 300 次、写入 60 次，管理员可以用环境变量 `RATE_LIMIT_READ_PER_MINUTE`、`RATE_LIMIT_WRITE_PER_MINUTE` 调整。超出时返回 429，响应头 `Retry-After` 是需要等待的秒数。

`POST /photos/from-url` 逐个网址处理：第一个网址开始前就超出限制时整批返回 429；之后的网址超出限制时，整个请求仍返回 200，对应项的结果中带有错误和 `retry_after`。

## 其他接入方式 {#other}

- 常用上传工具的配置文件可以直接导出，见[上传工具](./upload-tools)
- AI 代理通过 MCP 使用图床，见 [MCP](./mcp)
- 旧版本的 V1 接口仍然可用，见 [V1、V2 兼容接口](./api-v1)
- 图片上传、删除等事件推送到您的服务器，见 [Webhook](./webhooks)
