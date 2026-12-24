# 命令行 {#cli}

`lsky` 程序自带一组命令：启动服务、生成密钥、安装和激活、升级、从旧版导入、执行数据库迁移、处理队列中失败的任务，以及几项维护命令。

使用 Docker 时，命令一律通过 `docker compose exec lsky lsky <命令>` 执行，见 [Docker 安装](./docker#commands)。

## 基本用法 {#usage}

```bash
cd /opt/lsky                 # 先进入工作目录
sudo -u lsky ./lsky list     # 列出全部命令
sudo -u lsky ./lsky help <命令>
```

程序按进程的工作目录读取 `.env` 和 `data/`，所以要先进入工作目录，见[安装](./install#workdir)。建议以运行服务的用户执行，否则新建的文件会属于其他用户，服务之后可能无法读写。

| 通用选项 | 说明 |
|---|---|
| `-h`、`--help` | 显示命令的用法 |
| `-n`、`--no-interaction` | 不弹出交互。有默认值的提问使用默认值，没有默认值的（如创建管理员的用户名和密码）会报错 |
| `-q`、`--quiet` | 只输出错误 |
| `-v`、`-vv`、`-vvv` | 输出更多信息 |

## 服务 {#serve}

| 命令 | 说明 |
|---|---|
| `lsky` 或 `lsky serve` | 启动服务。启动时创建 `data/`、执行待处理的数据库迁移，并启动队列和调度进程 |

`serve` 可以指定监听地址和端口，覆盖 `.env` 中的设置：

```bash
./lsky serve --host 0.0.0.0 --port 8080
```

队列进程（`queue:work`）和调度进程（`schedule:work`）由 `serve` 自动启动和管理，不需要另外运行。

## 安装和账号 {#setup}

| 命令 | 说明 |
|---|---|
| `key:generate` | 生成 `APP_KEY` 写入 `.env`，没有 `.env` 时新建。已有密钥时拒绝覆盖，`--force` 强制覆盖，见[配置](./configuration#app-key) |
| `setup:token` | 重新生成安装令牌，原令牌随即失效。站点已完成安装时报错 |
| `license:activate` | 在命令行激活授权，见下文 |
| `admin:create` | 创建超级管理员，按提示输入用户名和密码 |
| `user:reset-password` | 重置任意用户的密码，包括超级管理员 |

### license:activate {#license-activate}

```bash
sudo -u lsky ./lsky license:activate           # 提示输入授权码
sudo -u lsky ./lsky license:activate --trial   # 申请试用
```

用于网页无法用 `APP_URL` 的地址打开的情况。授权码在提示后输入，不显示，也不能写在命令行参数中。命令显示将要提交的域名，确认后激活；加 `--yes` 跳过确认。见[授权和激活](./license#activate)。

### admin:create {#admin-create}

```bash
sudo -u lsky ./lsky admin:create
```

密码至少 8 个字符、不超过 72 字节。这个命令需要在交互式终端中运行。

新站点通常在[安装向导](./setup#wizard)中创建管理员。在安装向导之前用这个命令创建时，站点随即完成安装，不再显示安装向导，管理员登录后进入激活页。

也可以用它在已有站点上再建一个超级管理员。

### user:reset-password {#reset-password}

```bash
sudo -u lsky ./lsky user:reset-password <用户名或邮箱>
```

按提示输入新密码，规则与 `admin:create` 相同。可以重置任何用户的密码，包括超级管理员，用于管理员自己忘记密码的情况。

重置后，这个用户在所有设备上的登录都会失效，API Token 不受影响。操作记入审计日志，操作人为空。普通用户的密码也可以由管理员在后台重置，见[用户和封禁](./users#reset-password)。

## 数据库迁移 {#migrate}

| 命令 | 说明 |
|---|---|
| `migrate` | 执行待处理的迁移。生产环境需要确认，`--force` 跳过确认。数据库不存在时报错，不会建库 |
| `migrate:status` | 列出迁移和执行状态 |

服务启动时会自动执行迁移，一般不需要手动运行，见[升级](./upgrade#migrate)。多个进程同时执行迁移时，只有一个执行，其他的等待它完成。

::: danger 不要运行 migrate:fresh
`migrate:fresh` 会删除数据库中的全部表再重建，所有数据都会丢失。`db:seed` 用于开发环境填充测试数据，生产环境也不要运行。
:::

## 升级 {#upgrade}

```bash
sudo -u lsky ./lsky upgrade           # 检查更新，显示新版本和更新说明，确认后升级
sudo -u lsky ./lsky upgrade --check   # 只检查更新
```

下载和替换由正在运行的服务执行，命令登记升级请求后显示进度，直到成功或失败。服务没有运行时，请求在 10 分钟后过期。加 `--yes` 跳过确认。适用条件与网页中的在线升级相同，见[升级](./upgrade#online)。

## 导入 {#import}

| 命令 | 说明 |
|---|---|
| `import:lsky-pro` | 从付费版 Lsky Pro+ 2.5.x 或开源版 Lsky Pro 2.0～2.1 导入，在安装向导之前执行 |

```bash
sudo -u lsky ./lsky import:lsky-pro --path <旧版程序目录> --check   # 预检
sudo -u lsky ./lsky import:lsky-pro --path <旧版程序目录>           # 导入
```

参数和步骤见[从旧版导入](./import#lsky-pro)。

## 队列 {#queue}

后台任务失败多次后记为失败，在「设置 › 后台任务」中可以看到。用以下命令处理：

| 命令 | 说明 |
|---|---|
| `queue:failed` | 列出失败的任务 |
| `queue:retry <ID>` | 重新执行指定的失败任务，`all` 表示全部 |
| `queue:forget <ID>` | 删除一条失败记录 |
| `queue:flush` | 删除全部失败记录 |

请先查明失败的原因（如存储凭证错误、AI 服务不可用），修正后再重试。

`queue:restart`、`queue:pause`、`queue:continue`、`queue:clear` 等命令一般不需要使用。升级时请停止整个服务，不要用 `queue:restart` 代替，见[升级](./upgrade#steps)。

## 定时任务 {#schedule}

| 命令 | 说明 |
|---|---|
| `schedule:list` | 列出全部定时任务和下次执行的时间 |

定时任务包括到期图片的清理、最近删除的清理、订阅的到期和提醒、邀请奖励的发放、数据库备份、运营指标的汇总等，由调度进程每分钟检查一次。

## 维护 {#maintenance}

### metrics:collect {#metrics}

重新汇总指定日期的运营指标，覆盖已有的记录。用于退款等事后变化后更正收入：

```bash
./lsky metrics:collect 2026-12-20 commerce_revenue
```

日期按站点时区计，只能是已经结束的日期。指标键必填，可以写多个，用空格分隔。

| 指标键 | 能否重算 |
|---|---|
| `commerce_revenue`、`commerce_renewals`、`commerce_active_subscriptions` | 可以 |
| `new_users`、`daily_uploads`、`storage_bytes`、`commerce_new_payers`、`commerce_churned` | 不建议。图片被清理、账号注销后，重算出的历史值会偏小或偏大 |

### photos:backfill-histograms {#backfill-histograms}

为升级前已有的图片补算直方图：

```bash
./lsky photos:backfill-histograms
```

命令只投递任务，由队列进程每批处理 4 张。单张图片读取或解码失败时跳过这一张，继续处理；存储认证失败、没有权限等错误会让这一批失败，后续批次不再投递。排除原因后重新执行同一命令即可接续，已补算的图片不会重复处理。

### 文件异常的人工处理 {#file-release}

| 命令 | 说明 |
|---|---|
| `variants:release <图片 ID> <路径>` | 确认存储请求已结束后，删除待核对的变体文件并解除标记 |
| `photo-files:release <图片 ID> <步骤 ID> <路径> <succeeded\|failed>` | 按存储端确认的结果，登记替换、迁移等文件操作中某一步的结果，交给定时任务接续 |

这两个命令只用于处理"等待管理员核对"的图片：程序无法确认某次存储操作的结果时，会停下等待人工核对。使用前请先停止服务，按存储服务端的请求记录确认实际结果。证据不足时不要执行。

## 其他命令 {#others}

| 命令 | 说明 |
|---|---|
| `route:list` | 列出全部路由 |
| `cache:clear` | 清空缓存 |
| `cache:prune` | 清理过期的缓存 |
| `event:list` | 列出事件和监听器 |
| `workflow:list` 等 | 框架的工作流命令，目前程序没有使用 |
