# 升级 {#upgrade}

升级就是替换程序文件。工作目录中的 `.env`、`data/` 和存储中的图片都保留不动，新版本启动时自动执行数据库迁移。

::: tip 在线升级
在网页上检查更新、在线升级的功能在开发中。目前请按本页手动升级。
:::

## 升级前 {#before}

**先备份。** 数据库迁移只能向前执行，不能撤销。升级后发现问题需要退回时，要用旧版本的程序加上升级前的数据库备份。

需要备份的内容：

- 数据库：SQLite 站点停止服务后复制 `data/database.sqlite`；MySQL、PostgreSQL 用 `mysqldump`、`pg_dump` 导出。也可以在「设置 › 备份」中点「立即备份」（不支持 MariaDB），等备份记录显示成功、取得副本后再升级，见[备份](./backup)
- `.env`
- 当前的程序文件，退回时使用

## 升级步骤 {#steps}

按[安装](./install)中的布局：

```bash
cd /opt/lsky

# 1. 停止服务，等它完全退出
sudo systemctl stop lsky
systemctl status lsky        # 确认显示 inactive

# 2. 保留旧版本，换上新版本
sudo -u lsky cp lsky lsky.old
sudo install -o lsky -g lsky -m 0755 /path/to/new/lsky /opt/lsky/lsky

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

::: warning 不要在运行中替换程序
请先停止整个服务，确认主进程、队列和调度进程都已退出，再替换文件。只替换文件、不重启，或者只执行 `queue:restart`，可能让新旧两个版本的进程同时运行在同一个数据库上。
:::

## 手动执行迁移 {#migrate}

迁移通常在启动时自动完成。需要单独执行时（比如先迁移、再启动），在工作目录中运行：

```bash
sudo -u lsky ./lsky migrate --force
```

生产环境中执行迁移需要确认，`--force` 跳过确认。连接的 MySQL 或 PostgreSQL 数据库不存在时，`--force` 还会直接建库，执行前请确认 `.env` 中的连接指向正确的库。请不要同时运行多个迁移。

## 退回旧版本 {#rollback}

1. 停止服务
2. 用升级前的备份恢复数据库，恢复方法见[备份](./backup#restore)
3. 换回旧的程序文件
4. 启动服务

只换回程序、不恢复数据库，旧版本可能无法识别新版本迁移后的数据。
