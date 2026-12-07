# 升级 {#upgrade}

Keepbay 每天检查一次新版本，发现新版本时通知所有者。Keepbay 不会自动安装，何时更新由您决定。

按[安装](./install#layout)中的布局安装的，可以直接在网页上更新：先备份数据库，服务重新启动约一分钟。新版本未能正常启动时，自动回退到原来的版本。

## 检查更新 {#check}

服务启动 3 分钟后第一次检查，之后每 24 小时检查一次（失败时 1 小时后重试）。

检查的请求发给授权中心 `huohuastudio.com`，**只发送产品名称和是否接收测试版**，不发送授权码、安装 ID 或这台设备的任何信息。

发现新版本时会通知所有者，每个版本只通知一次。

如果不需要每天自动检查，在「系统设置 › 维护」中关闭「每天自动检查」，之后只在您点「检查更新」时才查询。

正在使用测试版（版本号带 `alpha`、`beta`、`rc`）的，会收到之后的测试版和正式版。正在使用正式版的只会收到正式版，不会收到测试版。

也可以在终端中检查：

```bash
sudo -u keepbay /opt/keepbay/keepbay update:check
```

## 在线更新 {#online}

在「系统设置 › 维护」中可以看到新版本的更新说明，点击「立即更新」并输入所有者密码确认。

用支持重新验证的外部帐号登录的，5 分钟内重新验证过即可；GitHub 帐号不支持，仍要输入密码。

也可以在终端中运行：

```bash
sudo -u keepbay /opt/keepbay/keepbay update
```

更新的过程：

```mermaid
flowchart TD
    start["立即更新"] --> space{"空间是否足够？"}
    space -->|否| stop1["提示空间不足"]
    space -->|是| dl["向授权中心取下载链接<br/>下载安装包，边下载边核对 SHA256"]
    dl --> unpack["解压到 versions/ 中<br/>试运行新版本，核对版本号"]
    unpack --> exit["服务停止接收请求，正常退出"]
    exit --> bak["备份数据库<br/>update/before-update.db"]
    bak --> switch["current 链接切换到新版本<br/>启动新版本"]
    switch --> health{"新版本正常启动？"}
    health -->|是| ok["更新完成<br/>保留新版本和上一个版本"]
    health -->|否| rollback["恢复更新前的数据库<br/>切回原来的版本并启动"]

    style ok fill:#ecfdf5,stroke:#10b981
    style rollback fill:#fff4e6,stroke:#f59e0b
    style stop1 fill:#fff4e6,stroke:#f59e0b
```

开始前会先检查空间是否足够：安装目录要有安装包 4 倍以上的空间，数据目录要有数据库大小以上的空间。

下载链接从授权中心获取，只有这一步会发送安装 ID。

服务重新启动期间大约一分钟不能使用，网页上会显示进度，完成后自动刷新。

新版本启动失败或健康检查不通过时，Keepbay 恢复更新前的数据库、回到原来的版本，并在「系统设置 › 维护」中提示"更新到 X 失败，已回到 Y"。

每一步的状态都写在数据目录的 `update/` 中。如果更新过程中断电，下次启动时会继续完成或者回滚。

更新完成后，`versions/` 中保留新版本和上一个版本，更早的自动删除。

### 不能在网页上更新的情况 {#blocked}

| 提示 | 处理 |
|---|---|
| 安装目录是 0.1.0-beta 的安装方式 | 0.1.0-beta.3 之前的版本程序直接放在 `/opt/keepbay` 中，按[从早期内测版升级](#from-early-beta)手动升级一次 |
| 运行服务的用户不能写入安装目录 | 运行页面上给出的 `sudo chown -R keepbay: /opt/keepbay` 后刷新，或者按[手动升级](#manual)操作 |

## 更新日志 {#changelog}

「系统设置 › 关于」中有「更新日志」一节，显示当前的版本。点击「查看」可以看到各版本新增、改进和修复的内容。

更新到新版本后，所有者第一次打开 Keepbay 时，页面顶部会提示"已更新到 X"。点击「查看更新内容」或关闭提示后不再出现，换一个浏览器也不会重复提示。全新安装时不提示，家庭成员也不会看到这个提示。

安装包中的 `CHANGELOG.md` 是同样的内容。

## 手动升级 {#manual}

安装目录不属于 `keepbay` 用户，或者不希望程序修改安装目录时，请手动升级。

::: tip 专业版的更新服务期
专业版含 1 年更新服务。服务期结束后发布的功能版本，手动安装后专业版功能会暂停（修补版不受影响），网页上的检查更新也不会推荐这类版本。手动升级前请先确认目标版本在服务期内，或者先续费。暂停和恢复的细节见[专业版](./pro#uncovered)。
:::

```bash
# 下载新版本：最新版本用 latest/download，指定版本用 download/v<新版本>，核对方法见安装页的第 1 步
curl -fLO https://github.com/huohuastudio/keepbay-releases/releases/latest/download/keepbay_linux_amd64.tar.gz
curl -fLO https://github.com/huohuastudio/keepbay-releases/releases/latest/download/checksums.txt
sha256sum -c --ignore-missing checksums.txt

sudo tar -xzf keepbay_linux_amd64.tar.gz -C /opt/keepbay/versions --no-same-owner
sudo ln -sfn versions/keepbay_<新版本>_linux_amd64 /opt/keepbay/current
sudo systemctl restart keepbay
```

新版本启动时如果需要升级数据库，会先在 `backups/` 中备份，见[数据库升级](#database)。

以后还想在网页上更新的，手动升级后运行 `sudo chown -R keepbay: /opt/keepbay`。用 `sudo` 解压出的新版本目录属于 root，否则网页上的更新会提示运行服务的用户不能写入安装目录。

出现问题时，把 `current` 指回原来的版本：

```bash
sudo systemctl stop keepbay
sudo ln -sfn versions/keepbay_<原版本>_linux_amd64 /opt/keepbay/current
# 数据库已经升级过时，要用升级前的备份恢复，旧版本打不开新版本的数据库
sudo -u keepbay /opt/keepbay/keepbay db:restore /var/lib/keepbay/backups/pre-migrate-<时间>-v<版本>.db
sudo systemctl start keepbay
```

手动升级不会自动删除旧版本，确认新版本正常后可以删除 `versions/` 中不再需要的目录。

## 数据库升级 {#database}

新版本可能需要升级数据库的结构，在启动时自动完成：

1. 启动时发现有待执行的升级
2. 先用 `VACUUM INTO` 把数据库备份为 `backups/pre-migrate-<时间>-v<原版本>.db`，这类备份只保留最近 3 份
3. 执行升级。失败时服务不会启动，原来的数据可以用这份备份恢复

数据库只能升级、不能降级：用旧版本打开升级过的数据库时，会提示"数据库版本比程序支持的版本新"。

如需退回旧版本，需要同时用升级前的备份恢复数据库。升级之后在新版本中做的改动（如新加的标签）会丢失，您的文件不受影响。

从 1.0.0-rc.2 及更早的版本升级时，收件箱的整理规则在新版本启动后自动转成[工作流](./workflows)，见[原来的整理规则](./inbox#legacy-rules)。

## 从早期内测版升级 {#from-early-beta}

0.1.0-beta.1、0.1.0-beta.2 的程序直接放在 `/opt/keepbay` 中，不能在网页上更新。

按以下步骤改为新的布局，只需要操作一次：

```bash
sudo systemctl stop keepbay
sudo mv /opt/keepbay /opt/keepbay.old

# 按安装页的第 1 步下载、核对、解压新版本，建两个链接
sudo mkdir -p /opt/keepbay/versions
sudo tar -xzf keepbay_linux_amd64.tar.gz -C /opt/keepbay/versions --no-same-owner
sudo ln -sfn versions/keepbay_<版本>_linux_amd64 /opt/keepbay/current
sudo ln -sfn current/keepbay /opt/keepbay/keepbay
sudo chown -R keepbay: /opt/keepbay

sudo systemctl start keepbay
```

服务文件中的路径 `/opt/keepbay/keepbay` 没有变（现在是指向新版本的链接），无需重新安装服务。

确认正常后删除 `/opt/keepbay.old`。

::: warning 端口仍是 8790
早期内测版的默认端口是 8790，现在是 8899。端口写在服务文件中，升级不会改变。

如需改为 8899，请重新安装服务，并相应调整防火墙和反向代理：

```bash
sudo /opt/keepbay/keepbay service:install --user keepbay --data-dir /var/lib/keepbay --listen 0.0.0.0:8899
```

重新安装不会沿用原来服务文件中的参数，数据目录不在默认位置时，`--data-dir` 请填写实际的路径。

用 `systemctl edit` 添加的环境变量（如可信代理）在单独的文件中，重新安装服务不会清除。
:::
