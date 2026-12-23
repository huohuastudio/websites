# Webhook {#webhooks}

Webhook 在事件发生时，向您指定的地址发送一个 HTTP POST 请求。比如图片上传后通知您自己的系统，把链接写入数据库，或者触发同步任务。

## 创建 Webhook {#create}

在「设置 › Webhook」中点「创建 Webhook」：

| 字段 | 说明 |
|---|---|
| 目标地址 | 接收通知的地址，只能是公网的 HTTP 或 HTTPS 地址，不能指向内网，也不能包含用户名和密码。端口低于 1024 时只能用 80 或 443；域名解析出的每个地址都必须是公网地址 |
| 订阅事件 | 勾选需要接收的事件 |

创建后显示**签名密钥**，只显示这一次，请复制保存，用于校验请求。

## 编辑和重置密钥 {#edit}

在 Webhook 一行的菜单中：

- **编辑**：修改目标地址和订阅的事件
- **重置密钥**：生成新的签名密钥。新密钥只显示这一次；之后的推送都用新密钥签名，请同步更新接收端，否则签名校验会失败。待重试的投递在下次发送时也使用新密钥

每个账号最多 20 个 Webhook。

<!-- 截图：创建 Webhook 对话框 -->

## 事件 {#events}

| 事件 | 触发时机 | `data` 中的字段 |
|---|---|---|
| `photo.uploaded` | 图片上传成功 | `key`、`name`、`mime`、`ext`、`size`、`width`、`height`、`url`、`created_at` |
| `photo.deleted` | 图片移到最近删除 | `key`、`name`、`deleted_at` |
| `photo.blocked` | 图片被屏蔽 | `key`、`name`、`reason`、`blocked_at` |

- `url` 是图片的主文件链接。存储使用签名链接时为 `null`，需要时用 API 取得
- 上传到相同的图片、直接返回已有图片时，不发送 `photo.uploaded`
- 游客上传的图片不触发 Webhook

## 请求格式 {#request}

```http
POST /webhook HTTP/1.1
Content-Type: application/json; charset=utf-8
User-Agent: LskyPro-Webhook/1.0
X-Lsky-Event: photo.uploaded
X-Lsky-Delivery: 1024
X-Lsky-Timestamp: 1797841800
X-Lsky-Signature: v1=5f2b...

{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "event": "photo.uploaded",
  "timestamp": "2026-12-21T08:30:00Z",
  "data": {
    "key": "k3J9xqP2aB7c",
    "name": "screenshot",
    "mime": "image/webp",
    "ext": "webp",
    "size": 48213,
    "width": 1920,
    "height": 1080,
    "url": "https://img.example.com/2026/12/21/k3J9xqP2aB7c.webp",
    "created_at": "2026-12-21T08:30:00Z"
  }
}
```

请求体中的 `timestamp` 是事件发生的时间，重试时不变；请求头的 `X-Lsky-Timestamp` 是本次发送的时间。

| 请求头 | 说明 |
|---|---|
| `X-Lsky-Event` | 事件名 |
| `X-Lsky-Delivery` | 投递记录的编号。重试时不变，可以用来去重 |
| `X-Lsky-Timestamp` | 本次发送的 UTC Unix 时间戳（秒），每次重试都会更新 |
| `X-Lsky-Signature` | 签名，见下文 |

## 校验签名 {#signature}

签名是用签名密钥对"时间戳 + `.` + 原始请求体"计算的 HMAC-SHA256，输出 64 个小写十六进制字符，前面加 `v1=`。

接收时请：

1. 检查 `X-Lsky-Timestamp` 与当前时间相差不超过 5 分钟，防止重放
2. 用原始请求体（不要先解析再序列化）计算签名，与 `X-Lsky-Signature` 比较，使用常量时间比较
3. 按 `X-Lsky-Delivery` 去重

Python 示例：

```python
import hmac, hashlib, time

def verify(secret: str, headers, raw_body: bytes) -> bool:
    ts = headers.get("X-Lsky-Timestamp", "")
    if not ts.isdigit() or abs(time.time() - int(ts)) > 300:
        return False
    expected = "v1=" + hmac.new(
        secret.encode(), ts.encode() + b"." + raw_body, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(headers.get("X-Lsky-Signature", ""), expected)
```

## 重试和自动停用 {#retry}

只有返回 2xx 状态码才算成功。返回其他状态码、重定向、连接失败或超时，都算失败：

- 失败后按 1、5、30、120 分钟的间隔重试，加上第一次最多发送 5 次
- Webhook 不跟随重定向，请直接填写最终的地址
- 连续 10 次投递最终失败后，Webhook 自动停用，并发送通知

修好接收端后，在列表中重新启用即可，失败次数会清零。停用期间到了重试时间的投递会被取消；重试时间之前重新启用的，照常发送。

## 测试和投递记录 {#deliveries}

- **测试推送**：向目标地址发送一次 `webhook.test` 事件，等接收端响应或 10 秒超时后显示结果。测试不重试，也不计入自动停用的失败次数。停用的 Webhook 也可以测试，适合修好接收端后先验证
- **投递记录**：每个 Webhook 保留最近 100 条。超出时只删除更早的已结束记录，尚未完成的投递保留，所以总数可能超过 100。记录显示状态、尝试次数、响应状态码、耗时和响应内容的开头部分

删除 Webhook 时，它的投递记录一并删除。
