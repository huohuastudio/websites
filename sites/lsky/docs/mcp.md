# MCP {#mcp}

Lsky Pro+ 内置 MCP 服务，让 AI 代理直接使用图床：上传图片、搜索图片、获取链接、把图片加入相册。比如写文档时，编码代理可以把截图上传到图床，再把链接写进文档。

MCP 使用 API Token 认证，能做什么由 Token 的权限决定。

## 地址 {#endpoint}

MCP 的地址是站点地址（`APP_URL`）下的 `/mcp`，如 `https://img.example.com/mcp`。传输方式选择 Streamable HTTP。程序按 `APP_URL` 校验请求的域名，通过其他域名访问会被拒绝，请以设置页给出的地址为准。

地址和各客户端的配置示例在「设置 › API › MCP」中，可以直接复制。

## 配置步骤 {#setup}

1. 在「设置 › API › API Token」中创建一个 Token，勾选需要的权限，见[可用的工具](#tools)
2. 在「设置 › API › MCP」中选择您使用的客户端，复制配置示例
3. 把示例中的 `<API_TOKEN>` 替换为刚创建的 Token，按说明写入客户端

<!-- 截图：设置 › API › MCP，配置示例 -->

请求头 `Authorization` 的值为 `Bearer <API_TOKEN>`。

### Claude Code {#claude-code}

在终端中执行配置页给出的命令。加上 `--scope user` 后在所有项目中可用。

### Cursor {#cursor}

建议写入用户目录下的 `~/.cursor/mcp.json`。文件中已有其他服务时，只合并 `lsky` 这一项。

### VS Code {#vscode}

建议在命令面板中执行"MCP: Open User Configuration"，写入用户配置。已有其他服务时，只合并 `lsky` 这一项。

### Codex {#codex}

添加到用户目录下的 `~/.codex/config.toml`。

::: danger 不要把 Token 提交到代码仓库
写入项目中的 `.cursor/mcp.json`、`.vscode/mcp.json` 时，请不要把这些文件提交到版本库，否则 Token 会随项目泄露。
:::

## 可用的工具 {#tools}

AI 代理只能看到 Token 有权限使用的工具：

| 工具 | 作用 | 需要的权限 |
|---|---|---|
| `upload_photo` | 上传一张图片：提供文件名和 Base64 数据，或者一个公网网址 | 上传图片 |
| `search_photos` | 搜索图片，可以按上传日期、拍摄日期筛选 | 查看图片和最近删除 |
| `get_links` | 获取图片的当前链接和有效期 | 查看图片和最近删除 |
| `list_albums` | 列出相册的标识、名称和是否为智能相册 | 查看相册 |
| `add_to_album` | 把图片加入已有的普通相册 | 创建、修改和删除相册，调整相册中的图片 |

例如只授予"上传图片"时，AI 代理只能上传，不能查看您的图库。

::: warning 操作直接执行
通过 MCP 调用的工具，服务端会直接执行，不再确认。是否在调用前询问您，取决于 AI 客户端的设置。请只授予需要的权限。
:::

## 限制 {#limits}

- 上传的单个文件不超过系统的单文件上限（默认 32 MiB），与网页上传相同；包含 Base64 数据的整个请求约为文件大小的 4/3 倍再加 1 MiB，默认配置下约 43.7 MiB。上限由 `UPLOAD_MAX_BYTES` 调整，见[配置](./configuration#upload)
- 通过 MCP 上传同样受角色组的上传频率、格式和容量限制，每次请求还计入接口的写入频率限制，见 [API 和 Token](./api#rate-limit)
- 服务是无状态的，不保存会话，每次请求都重新验证 Token

删除 Token 后，使用它的 AI 代理立即无法访问。
