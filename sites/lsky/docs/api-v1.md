# V1、V2 兼容接口 {#api-v1}

为了让已经配置好的上传客户端继续使用，V3 保留了旧版的 V1 接口，以及 V2 接口中的上传、图片、相册和个人资料几个接口。请求字段和响应结构与旧版基本相同，差异见[与旧版的区别](#differences)。

新的集成请使用 [`/api/v3`](./api)。V1、V2 只保证兼容，不会增加新功能。

## 认证 {#auth}

与 v3 相同，在请求头中带上 API Token：

```http
Authorization: Bearer <Token>
Accept: application/json
```

V1、V2 接口只接受 Token，浏览器的登录状态对它们无效。V1 的上传接口另外接受表单字段 `token`，用于传入临时上传 Token。

从旧版导入的 Token 可以继续使用，旧的权限会转换为 V3 对应的权限。

## V1 接口 {#v1}

| 接口 | 说明 |
|---|---|
| `POST /api/v1/upload` | 上传。`strategy_id` 对应存储 ID，`album_id` 对应相册 ID；`permission` 忽略 |
| `GET /api/v1/strategies` | 您可以使用的存储 |
| `GET /api/v1/images` | 图片列表，每页 40 张 |
| `DELETE /api/v1/images/{key}` | 删除图片，图片移到最近删除 |
| `GET /api/v1/albums` | 相册列表 |
| `DELETE /api/v1/albums/{id}` | 删除相册，图片不会被删除 |
| `GET /api/v1/profile` | 个人资料 |
| `POST /api/v1/images/tokens` | 生成临时上传 Token。需要"上传图片"权限，必须传 `num`（数量，1～100）和 `seconds`（有效秒数） |

响应格式为 `{ status, message, data }`。出错时，原本是 404、409、413、422 的错误返回 HTTP 200，以 `status: false` 表示；401、403、429 和 5xx 保留原状态码。

### 上传示例 {#example}

```bash
curl -X POST https://img.example.com/api/v1/upload \
  -H "Authorization: Bearer $LSKY_TOKEN" \
  -H "Accept: application/json" \
  -F "file=@photo.jpg"
```

返回的 `data.links` 中有 `url`、`html`、`bbcode`、`markdown`、`markdown_with_link`、`thumbnail_url`、`delete_url`，字段名与旧版相同。

## V2 接口 {#v2}

| 接口 | 说明 |
|---|---|
| `POST /api/v2/upload` | 上传 |
| `GET /api/v2/user/photos` | 图片列表。不支持旧版的 `group_id`、`storage_id` 筛选，传入时返回 422 |
| `DELETE /api/v2/user/photos` | 批量删除图片，请求体为 1～100 个不重复的图片 ID 的数组。返回 204 不代表每个 ID 都已删除，请以列表为准 |
| `GET /api/v2/user/albums` | 相册列表 |
| `DELETE /api/v2/user/albums/{id}` | 删除相册 |
| `GET /api/v2/user/profile` | 个人资料 |

V2 保留原 HTTP 状态码，不做 V1 那样的转换。其他 V2 接口不再提供。

## 与旧版的区别 {#differences}

| 项目 | V3 |
|---|---|
| 图片的标识 | V1 中是随机的 12 位 `key`，不再是数字 ID；V2 仍使用数字 ID |
| 相册、存储的 ID | 仍是数字。从旧版导入时保留原 ID |
| 重复上传 | 已有相同的图片，且存储、处理规则和到期时间都相同时，直接返回已有的图片，不重复保存。游客上传不复用 |
| 上传检查 | 与网页上传相同，检查权限、角色组的上传频率、格式和容量 |
| `md5`、`sha1` | 上传结果中计算后返回；列表中为空字符串 |
| V2 的 `intro`、`tags`、`is_public` | 上传时忽略，不保存 |
| 智能相册 | 不出现在相册列表中，不能作为上传目标 |

## 游客上传 {#guest}

站点开启了游客上传时，不带 Token 调用 `POST /api/v1/upload` 或 `POST /api/v2/upload`，按游客上传处理。返回中带有图片的删除链接：V1 在 `data.links.delete_url`，V2 在 `data.delete_url`（V2 游客图片的 `data.id` 为 `0`）。

开启了"游客上传需要人机验证"时，V1、V2 无法提交人机验证，游客上传返回 403。
