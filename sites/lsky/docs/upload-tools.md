# 上传工具 {#upload-tools}

Lsky Pro+ 可以直接导出 ShareX、PicGo、uPic、Flameshot 四种上传工具的配置文件，不需要手动填写接口地址和参数。

在「设置 › API › 上传工具」中，点对应工具的「下载」。

<!-- 截图：设置 › API › 上传工具 -->

::: warning 配置文件中有 Token
每次下载都会新建一个只能上传图片、不会自动过期的 Token，配置文件中包含它的明文。请妥善保管配置文件，不要发给别人或提交到代码仓库。

不再使用某份配置时，在「API Token」列表中删除对应的 Token，这份配置随即失效。
:::

通过这些工具上传时，不指定存储，先使用您所在角色组的默认存储，角色组没有设置时使用全站默认存储。图库中已有相同的图片时，直接返回已有图片的链接，不重复保存。

您的角色组没有可用的默认存储时，无法导出配置，请联系管理员。

## ShareX {#sharex}

下载的 `lsky.sxcu` 是 ShareX 的自定义上传器文件，在装有 ShareX 的电脑上双击即可导入。

导入后，在 ShareX 的图片上传目标中选择这个自定义上传器。

## PicGo {#picgo}

下载的文件是 `lsky-picgo.json`。需要先安装 PicGo 的 web-uploader 插件。

- **首次配置**：打开 PicGo 的配置文件，把下载文件中的 `picBed` 部分合并进去。不要用下载的文件覆盖整个配置文件，否则 PicGo 的其他设置会丢失
- **已经有 web-uploader 配置时**：在 PicGo 的图床配置管理中新建一份配置并设为默认，按下载文件中的字段填写。只合并 `picBed` 时，原来设为默认的配置仍然生效，图片可能还是上传到原来的图床

## uPic {#upic}

下载的文件是 `lsky-upic.json`，不能直接导入。在 uPic 中添加一个"自定义"图床，按文件中的字段逐项填写：上传地址、请求方法、文件字段名、请求头、额外的表单字段和返回结果中链接的路径。

## Flameshot {#flameshot}

Flameshot 没有自定义上传器，需要配合 curl 使用。下载的 `lsky-flameshot.curl` 是 curl 的配置文件，curl 用 `--config` 读取它，从标准输入接收 PNG 截图。Token 写在配置文件中，不会出现在命令行里：

```bash
set -o pipefail
flameshot gui --raw | curl --config ~/lsky-flameshot.curl | jq -er '.links.url'
```

上传成功后，从返回结果的 `links.url` 取得链接。上传失败时 curl 和 `jq -e` 都以非零状态退出。命令需要安装 jq；绑定到系统的截图快捷键时，配置文件请写绝对路径。

## 其他工具 {#others}

其他支持自定义上传接口的工具，可以按 [API 和 Token](./api#upload) 填写：

| 项目 | 填写 |
|---|---|
| 上传地址 | `https://您的域名/api/v3/photos` |
| 请求方法 | `POST`，`multipart/form-data` |
| 文件字段名 | `file` |
| 请求头 | `Authorization: Bearer <Token>`、`Accept: application/json` |
| 额外的表单字段 | 选填。`on_duplicate=reuse`：已有相同的图片时直接返回已有图片，不写时返回 409 |
| 链接的路径 | `links.url` |

只支持旧版接口格式的工具，可以使用 [V1、V2 兼容接口](./api-v1)。
