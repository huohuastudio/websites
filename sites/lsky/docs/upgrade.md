# 升级 {#upgrade}

升级就是替换程序文件。工作目录中的 `.env`、`data/` 和存储中的图片都保留不动，新版本启动时自动执行数据库迁移。

| 部署方式 | 升级方法 |
|---|---|
| 二进制，单实例 | [在线升级](#online)，或[手动升级](#manual) |
| Docker | 拉取新镜像，见 [Docker 中升级](#docker) |
| 多实例 | 在每台服务器上手动升级，见[多实例](#multi-instance) |

## 检查更新 {#check}

程序每天自动检查一次更新。发现新版本时，有系统设置权限的管理员会收到站内通知。

在「设置 › 关于」中可以看到当前版本、维护状态、最近一次检查的结果，点「检查更新」立即检查。有新版本时显示版本号、发布日期、安装包大小和更新说明。

这里还有「文档」入口（在新窗口打开官网文档）、「反馈问题」链接（打开 GitHub 的新建 issue 页面）和「复制版本信息」按钮（复制版本、平台、数据库和部署方式，可以直接粘贴到反馈中）。

当前版本是正式版时只检查正式版；当前版本是测试版（版本号带 `-beta`、`-rc`）时，同时检查测试版和正式版。

## 在线升级 {#online}

在「设置 › 关于」的「在线升级」中点「升级到 x.y.z」，输入密码确认。只有超级管理员可以发起。

<!-- 截图：设置 › 关于 › 在线升级进度 -->

升级由正在运行的服务执行，页面显示每一步的进度：

| 步骤 | 说明 |
|---|---|
| 等待服务接手 | 通常在 5 秒内开始。服务没有运行时，请求在 10 分钟后过期 |
| 下载安装包 | 从授权中心下载，核对大小和 SHA-256 |
| 校验安装包 | 验证安装包的签名，在本机试运行新版本 |
| 备份数据库 | 按「设置 › 备份」的备份目标备份一次数据库。调度进程每分钟检查一次备份任务，通常要等 1 分钟以内。已自行备份时可以跳过，见[跳过升级前的备份](#skip-backup) |
| 替换程序 | 当前的程序保留为 `lsky.previous`，用于手动回退 |
| 重新启动 | 服务重新启动，站点会暂时不能访问，通常只有几秒。启动时执行数据库迁移 |

成功后点「刷新页面」使用新版本的界面。

替换程序之前任何一步失败，程序和数据都不会改动，站点照常运行，页面显示失败的原因。备份失败时，升级记录提示到「设置 › 备份」的备份记录中查看导出程序的报错。升级记录列出每次升级的版本、时间、发起人、对应的备份和结果。

也可以在服务器上用命令发起，效果相同：

```bash
cd /opt/lsky
sudo -u lsky ./lsky upgrade           # 检查更新，确认后升级并显示进度
sudo -u lsky ./lsky upgrade --check   # 只检查更新
```

### 跳过升级前的备份 {#skip-backup}

备份目标暂时不可用，或已经自行备份了数据库时，可以在发起升级前勾选「我已自行备份数据库，跳过升级前的自动备份」，勾选时需要再次确认。命令行升级使用 `--skip-backup` 参数，不加 `--yes` 时会再确认一次：

```bash
sudo -u lsky ./lsky upgrade --skip-backup
```

跳过后，升级的进度中「备份数据库」一步显示"已跳过"，升级记录标注"跳过自动备份"，审计日志记录是否跳过。已有等待或执行中的手动、定时备份时，升级仍会等它完成，并把它作为升级前的备份。

::: warning 跳过前请先备份
数据库迁移不能撤销，升级后需要退回时只能用升级前的备份。使用 MySQL、MariaDB、PostgreSQL 时，可以按[手动备份](./backup#manual-sql)中的命令自行备份，并确认备份文件完整（用 `tail` 检查结尾，记录 `sha256sum`）。
:::

### 在线升级的条件 {#online-requirements}

不满足以下条件时，「在线升级」中显示原因，请按[手动升级](#manual)操作：

| 条件 | 不满足时的提示 |
|---|---|
| 程序所在的目录对运行用户可写 | 程序所在目录对服务账号不可写 |
| 不在容器中运行 | 在容器中运行，请拉取新镜像后重建容器 |
| 没有声明多实例 | 已声明多实例部署，请在各实例上手动升级 |
| 程序所在目录和数据目录有足够的剩余空间 | 剩余空间不足 |
| 升级前的数据库备份能成功 | 备份目标不可用，或升级前的数据库备份失败 |

按[安装](./install)的布局，`/opt/lsky` 属于运行用户，满足第一条。

升级前的备份与「设置 › 备份」的手动备份相同。使用 MySQL、MariaDB、PostgreSQL 时，服务器上需要安装对应的导出程序，否则在线升级会在备份这一步失败，见[备份](./backup#databases)。

## 手动升级 {#manual}

### 升级前 {#before}

**先备份。** 数据库迁移只能向前执行，不能撤销。升级后发现问题需要退回时，要用旧版本的程序加上升级前的数据库备份。

需要备份的内容：

- 数据库：在「设置 › 备份」中点「立即备份」，等备份记录显示成功、取得副本后再升级，见[备份](./backup)。使用 MySQL、MariaDB、PostgreSQL 且不方便使用程序中的备份时，可以用[手动备份](./backup#manual-sql)中的命令
- `.env`
- 当前的程序文件，退回时使用

### 升级步骤 {#steps}

从[下载](./install#download)中取得新版本的安装包，解压后按[安装](./install)中的布局：

```bash
cd /opt/lsky

# 1. 停止服务，等它完全退出
sudo systemctl stop lsky
systemctl status lsky        # 确认显示 inactive

# 2. 保留旧版本，换上新版本
sudo -u lsky cp lsky lsky.old
sudo install -o lsky -g lsky -m 0755 /tmp/lsky_*_linux_amd64/lsky /opt/lsky/lsky

# 3. 启动，启动时自动执行数据库迁移
sudo systemctl start lsky
sudo journalctl -u lsky -f
```

启动后检查：

```bash
sudo -u lsky ./lsky migrate:status   # 所有迁移都应已执行
curl -s -H 'Host: img.example.com' http://127.0.0.1:8000/api/v3/bootstrap   # Host 与 APP_URL 的域名一致
```

再用浏览器登录，打开几张已有的图片，确认能正常显示。

## 停止服务期间的上传 {#downtime}

升级（在线或手动）都要停止并重新启动服务。停止时，程序会等已经到达的请求处理完。经 Nginx 访问时，Nginx 默认先接收完整个上传的文件再转发，停止服务时还在传给 Nginx 的上传没有到达程序，上传结束后客户端会得到 502。

这是反向代理的正常行为，不影响已上传的图片。请让用户在升级完成后重试，或在访问量低的时段升级。

::: warning 不要在运行中替换程序
请先停止整个服务，确认主进程、队列和调度进程都已退出，再替换文件。只替换文件、不重启，或者只执行 `queue:restart`，可能让新旧两个版本的进程同时运行在同一个数据库上。
:::

### 手动执行迁移 {#migrate}

迁移通常在启动时自动完成。需要单独执行时（比如先迁移、再启动），在工作目录中运行：

```bash
sudo -u lsky ./lsky migrate --force
```

生产环境中执行迁移需要确认，`--force` 跳过确认。数据库不存在时迁移失败，程序不会自动建库，执行前请确认 `.env` 中的连接指向正确的库。

多个进程同时执行迁移时（如多个实例同时启动），只有一个执行，其他的等待它完成后继续。

## Docker 中升级 {#docker}

容器中不能在线升级。先备份挂载的目录和数据库，再拉取新镜像、重建容器：

```bash
docker compose pull
docker compose up -d
```

见 [Docker 安装](./docker#upgrade)。

## 多实例 {#multi-instance}

声明了多实例（`MULTI_INSTANCE=true`）的站点不能在线升级：

1. 备份数据库
2. 停止**全部**实例
3. 替换每台服务器上的程序
4. 启动各实例。第一个启动的实例执行迁移，其他实例等待迁移完成后继续

不要让新旧两个版本同时运行。见[多实例](./multi-instance)。

## 退回旧版本 {#rollback}

1. 停止服务
2. 用升级前的备份恢复数据库，恢复方法见[备份](./backup#restore)。在线升级时，升级记录中写明了对应的备份
3. 换回旧的程序文件：在线升级保留的是 `lsky.previous`，手动升级时是您保留的 `lsky.old`。把它改名为 `lsky`
4. 启动服务

只换回程序、不恢复数据库，旧版本可能无法识别新版本迁移后的数据。

## 版本说明 {#versions}

以下是需要留意的、升级后行为有变化的内容。

### 升级到 3.1 {#v3-1}

下列设置在升级时自动迁移，不需要手动处理：

| 内容 | 升级后 |
|---|---|
| 首页的主标题、副标题、背景图 | 设置过其中任何一项的站点，首页使用新的默认版块，首屏沿用原来的内容。这三项不再出现在「设置 › 站点」中 |
| 自定义页面的 Markdown 正文 | 转为一个图文版块并发布，页面显示不变 |
| 定价页说明 | 设置过的站点，写入定价页「套餐列表」版块的说明 |
| 彩虹聚合登录的登录方式、易支付的支付方式 | 原来的单个值转为多选，已绑定的账号和已有订单不受影响。易支付中非内置的取值移入「其他支付方式」 |
| 个人外观中的圆角、阴影、边框、密度 | 已保存为原默认值（圆角标准、阴影柔和、边框弹窗和菜单、密度标准）的，改为跟随站点的[全站外观](./appearance#user) |
| 已有角色组的基础张数、每月流量 | 均为不限；已有图片数自动回填为各用户的已用张数，见[套餐和订阅](./plans#images) |
| 通用 HTTP 邮件、短信、图片审核、CDN 刷新驱动的自定义请求头 | 原来的三组固定字段自动转为可增减的列表：名称为空的组丢弃，名称相同的组只保留第一组，见[邮件和短信](./mail-sms#mail-http) |

3.0 中修改过彩虹聚合登录方式的驱动，之前用其他方式绑定的账号会归到当前的方式，需要的话请用户解绑后重新绑定。

通过接口调用 V3 的脚本，需要留意以下变化：

- `PUT /api/v3/settings/site` 不再有 `home_title`、`home_subtitle`、`home_background` 和 `pricing_intro`，改用页面配置接口（`/api/v3/admin/page-layouts/{key}`）
- `PUT /api/v3/settings/site` 的 `explore_enabled`（布尔值）改为 `explore_access`，取值 `off`（关闭）、`login`（登录查看）、`public`（全部查看）
- `GET /api/v3/bootstrap` 的 `site` 不再返回上述四项，增加 `appearance`；用户偏好中的圆角、阴影、边框、密度可以为 `null`，表示跟随站点
- 自定义页面的创建、修改和详情（`/api/v3/admin/pages`）不再有 `content`；`GET /api/v3/public/pages/{slug}` 返回 `layout`（版块）代替 `content`
- 通过 `/api/v3/drivers` 创建或修改彩虹聚合登录、易支付驱动时，登录方式 `type` 和支付方式 `pay_type` 需要传数组
- `GET /api/v3/auth/oauth-drivers` 和 `GET /api/v3/me/oauth-accounts` 的 `drivers` 每种登录方式一项，彩虹聚合登录的跳转接口需要传 `type`；`POST /api/v3/order-quotes` 的 `drivers` 每种支付方式一项，使用易支付下单时需要传 `pay_type`（只启用一种方式时可省略）
- `GET /api/v3/photos` 的 `sort` 增加 `created_at`、`name`、`-name`、`size`、`-size`
- 张数不足时上传接口返回 422，`code` 为 `image_quota_exceeded`，带 `excess_images`；角色组增加 `base_images`、`monthly_traffic`，套餐、订单、兑换码增加 `capacity_images`、`traffic_bytes`，`GET /api/v3/me/subscription` 和后台用户详情的 `capacity` 增加 `used_images`、`base_images`、`extra_images`、`total_images`、`used_traffic`、`base_traffic`、`extra_traffic`、`total_traffic`
- 通过 `/api/v3/drivers` 创建或修改 HTTP 邮件、短信、通用审核、通用 CDN 刷新驱动时，`header_1_name`～`header_3_value` 改为列表字段 `headers`（每项 `name`、`value`）
- `POST /api/v3/admin/users/{id}/capacity-grants` 的 `bytes` 改为选填，增加 `images`、`traffic_bytes`
