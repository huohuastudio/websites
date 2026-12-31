# 备份 {#backup}

程序可以每天定时备份数据库，保存到数据目录或某个存储中。图片文件和 `.env` 不在数据库备份中，需要另外备份。

## 备份包含什么 {#contents}

| 内容 | 在数据库备份中 | 另外备份 |
|---|:---:|:---:|
| 用户、图片记录、相册、设置、订单等 | ✓ | |
| 水印字体和图片、已加密的驱动配置 | ✓ | |
| 图片文件 | | ✓ 存储中的文件 |
| `.env`（含 `APP_KEY`） | | ✓ |
| SFTP 私钥、`known_hosts` 等服务器上的文件 | | ✓ |

**只有数据库备份不能恢复整个站点。** 驱动配置用 `APP_KEY` 加密，恢复时必须使用同一时期的 `.env`。

::: danger 备份副本没有加密
数据库备份本身没有另外加密。请把它保存在只有您能访问的位置，与 `.env` 分开保管。
:::

## 定时备份 {#schedule}

在「设置 › 备份 › 备份计划」中：

| 设置 | 默认 | 说明 |
|---|---|---|
| 定时备份 | 关 | |
| 每日备份时间 | 02:00 | 按站点时区，见[站点](./site#info) |
| 备份目标 | 数据目录 | 数据目录，或者一个存储 |
| 保留份数 | 7 | 1～365 份 |

<!-- 截图：设置 › 备份 -->

**备份目标**：

- 数据目录：保存在工作目录的 `data/backups/` 中
- 存储：保存在存储根目录的 `.backups/` 中。只能选择已启用、不是直链的存储，位置也不能与直链存储重叠，以免备份被公开访问
- WebDAV 存储不支持分块写入，单份备份不能超过 128 MiB

备份目标必须禁止匿名读取和列目录。程序转发、签名链接的访问方式不能代替存储本身的访问控制。

**保留份数**：手动和定时备份合计保留设定的份数，超出后删除最早的成功备份。失败的备份不计入。

## 立即备份 {#run}

点「立即备份」，备份到已保存的目标，不受定时备份开关的影响。调度进程每分钟检查一次待执行的备份，所以可能要等一分钟才开始。

已有备份在等待或执行时，不能再次备份。

## 备份记录 {#records}

「备份记录」列出每次备份的触发方式（手动或定时）、状态、大小和时间。

| 状态 | 说明 |
|---|---|
| 等待执行、正在备份 | |
| 成功 | |
| 失败 | 记录中显示失败原因，数据库导出失败时在原因下方显示导出程序的报错。有备份管理权限的管理员默认会收到"数据库备份失败"的通知，可以在通知设置中关闭 |

导出程序的报错是原文，可能含有数据库主机、账号名和临时文件的路径，只对有备份管理权限的管理员显示。其中的数据库密码会替换为 `******`。

程序无法确认备份文件是否完整写入时，记录另外标有「待核对」。这类备份不参与保留份数的清理，程序不会自动删除，请核对目标中的文件。

## 不同数据库的备份方式 {#databases}

| 数据库 | 方式 | 要求 |
|---|---|---|
| SQLite | 用 `VACUUM INTO` 生成一致的副本 | SQLite 3.27 以上 |
| MySQL 8.4 | 用 `mysqldump` 导出 SQL | 运行程序的服务器上安装同版本的 MySQL 客户端（含 `mysqldump`、`mysql`）。全部表使用 InnoDB |
| MariaDB 11.4 | 用 `mariadb-dump` 导出 SQL | 安装同版本的 MariaDB 客户端（含 `mariadb-dump`、`mariadb`）。全部表使用 InnoDB |
| PostgreSQL 17 | 用 `pg_dump` 导出 SQL | 安装同版本的 PostgreSQL 客户端（含 `pg_dump`、`psql`） |

- 程序不附带数据库的客户端。缺少时备份失败，不影响站点运行。运行环境检查中的「数据库导出程序」一项显示找到的程序和版本
- MySQL 的站点除了同版本的 MySQL 客户端，也可以使用 MySQL 8.0 的客户端（如 Ubuntu 22.04、24.04 的 `mysql-client`）或 MariaDB 的客户端（如 Debian 12 的 `default-mysql-client`），程序按客户端的类型和版本选择导出参数。低于 5.7.11 的 MySQL 客户端和无法识别版本的客户端不能用于导出，运行环境检查会给出警告
- 导出最长 6 小时，超时后终止并记为失败
- 导出期间请不要升级或执行数据库迁移
- MariaDB 优先使用 `mariadb-dump`，找不到时使用旧名 `mysqldump`。必须是 MariaDB 的客户端：Oracle MySQL 的 `mysqldump` 导出会失败，运行环境检查会给出警告。MariaDB 站点的备份记录中，数据库类型显示为 MySQL
- MariaDB 的连接要求 TLS（`require`、`verify-ca`）时，导出时同时验证服务端的证书和主机名
- 使用官方 Docker 镜像时，镜像中只带有 PostgreSQL 17 的客户端，MySQL、MariaDB 需要在数据库一侧备份，见 [Docker 安装](./docker#backup)
- 在线升级前，程序按这里的备份目标自动备份一次数据库，见[升级](./upgrade#online)
- 请预留足够的磁盘空间：备份先在 `data/backups/` 中生成完整的临时文件，SQL 格式中二进制字段的大小可能是原来的两倍以上

在线备份只保证数据库内部一致，与存储中的图片文件不是同一时刻的快照。要求整站完全一致时，请停止服务后再同时备份数据库和文件。

## 手动备份 SQLite 站点 {#manual}

以下命令在服务运行时备份数据库、本地存储和 `.env`。以默认的布局为例：

```bash
set -eu
umask 077
install -d -m 0700 /backup
TS=$(date -u +%Y%m%dT%H%M%SZ)
db="/backup/lsky-$TS.sqlite"

# 只读打开数据库，生成一致的副本
sqlite3 -bail -readonly /opt/lsky/data/database.sqlite "VACUUM INTO '$db';"

# 检查副本：完整性检查只输出 ok，外键检查没有输出，否则脚本中止
checks=$(sqlite3 -bail -readonly "$db" 'PRAGMA integrity_check; PRAGMA foreign_key_check;')
test "$checks" = ok

tar -czf "/backup/uploads-$TS.tar.gz" -C /opt/lsky/data uploads
cp /opt/lsky/.env "/backup/env-$TS"
```

请不要在运行时直接复制 `database.sqlite` 文件，否则可能得到不完整的副本。

## 手动备份 MySQL、MariaDB 和 PostgreSQL 站点 {#manual-sql}

在线升级前不想使用自动备份，或备份目标不可用时，可以先用以下命令自行备份。命令按程序的导出参数整理，在运行程序的服务器上以 root 或服务账号执行。

**MySQL**：`--defaults-file` 必须是第一个参数。

```bash
umask 077
cat > /root/lsky-db.cnf <<'EOF'
[client]
host=127.0.0.1
port=3306
user=lsky
password=数据库密码
EOF
mysqldump --defaults-file=/root/lsky-db.cnf --single-transaction --quick --skip-lock-tables \
  --no-tablespaces --hex-blob --set-gtid-purged=OFF --max-allowed-packet=128M \
  --default-character-set=utf8mb4 lsky > lsky-$(date +%Y%m%d%H%M%S).sql
tail -n 1 lsky-*.sql   # 应为 -- Dump completed on …
sha256sum lsky-*.sql
```

使用 MariaDB 的客户端（`mysqldump --version` 的输出含 `MariaDB`）时，去掉 `--set-gtid-purged=OFF`。MySQL 8.2 及以上的客户端可以在 `--defaults-file` 之后加 `--no-login-paths`。

**PostgreSQL**：

```bash
umask 077
echo '*:*:*:*:数据库密码' > /root/lsky-db.pgpass
PGHOST=127.0.0.1 PGPORT=5432 PGUSER=lsky PGDATABASE=lsky PGPASSFILE=/root/lsky-db.pgpass \
  pg_dump --no-password --format=plain --no-owner --no-acl > lsky-$(date +%Y%m%d%H%M%S).sql
tail -n 3 lsky-*.sql   # 应含 -- PostgreSQL database dump complete
sha256sum lsky-*.sql
```

密码中的 `:` 和 `\` 在 `.pgpass` 中写为 `\:`、`\\`。

备份完成后删除凭证文件。恢复见[恢复](#restore-sql)，请恢复到新的空库。

## 恢复 {#restore}

恢复前，请准备好同一时期的数据库备份、图片文件和 `.env`，并使用与备份时相同版本的程序。

::: danger 不要执行 key:generate
恢复时请使用备份时的 `.env`，不要重新生成密钥，否则驱动配置无法解密。
:::

### SQLite {#restore-sqlite}

1. 停止服务，确认没有残留的进程
2. 把当前的 `data/database.sqlite` 及同名的 `-wal`、`-shm` 文件一起移到别处保留
3. 把当前的上传目录整体移到不公开的位置，再把备份的上传目录解压回原位置
4. 复制备份的数据库为 `data/database.sqlite`，复制备份的 `.env`
5. 检查数据库：完整性检查只输出 `ok`，外键检查没有输出。检查不通过时不要启动服务
6. 把文件的所有者改为运行程序的用户
7. 按下文[处理旧的运行状态](#after-restore)，再启动服务，登录后打开几张图片确认

```bash
set -eu
sudo systemctl stop lsky
cd /opt/lsky
mkdir -p /root/lsky-before-restore
mv data/database.sqlite* /root/lsky-before-restore/
mv data/uploads /root/lsky-before-restore/
cp /backup/lsky-$TS.sqlite data/database.sqlite
tar -xzf /backup/uploads-$TS.tar.gz -C data
install -m 0600 /backup/env-$TS .env
checks=$(sqlite3 -bail -readonly data/database.sqlite 'PRAGMA integrity_check; PRAGMA foreign_key_check;')
test "$checks" = ok
chown -R lsky:lsky data .env
# 接着执行下文的 SQL，之后再启动服务
```

第 3 步要先移走原来的上传目录：否则备份之后上传的图片文件仍在原位置，可以通过直链访问，但不在恢复后的图库中。

### MySQL、MariaDB 和 PostgreSQL {#restore-sql}

1. 停止服务
2. 新建一个空数据库（字符集 `utf8mb4`），不要在原库上导入
3. 用 `mysql`、`mariadb` 或 `psql` 导入备份的 SQL 文件，出错时立即停止（`mysql`、`mariadb` 默认如此，`psql` 需要加 `-v ON_ERROR_STOP=1`）。MySQL、MariaDB 的客户端和服务端 `max_allowed_packet` 都至少设为 128 MiB
4. 把 `.env` 中的 `DATABASE_URL` 改为新库，恢复对应的图片文件
5. 按下文[处理旧的运行状态](#after-restore)
6. 启动服务

MariaDB 的备份请用与导出时相同版本的 `mariadb` 客户端导入。2024 年 5 月之后的 `mariadb-dump` 在副本的第一行启用沙箱模式，MySQL 的客户端和更早的 MariaDB 客户端不能导入这样的文件。

::: details MariaDB 的恢复脚本
把目标主机、端口、账号、密码和 TLS 要求写进一个只有恢复账号可读（权限 `0600`）的选项文件的 `[client]` 段。设置 `RESTORE_DB`（新库名）、`DUMP`（备份文件的路径）、`MARIADB_CNF`（选项文件的绝对路径）后执行，任一步失败即停止。脚本最后一段即下文的[处理旧的运行状态](#after-restore)：

```bash
set -eu
: "${RESTORE_DB:?}" "${DUMP:?}" "${MARIADB_CNF:?}"
restore_mariadb() {
  mariadb --defaults-file="$MARIADB_CNF" --max-allowed-packet=128M --default-character-set=utf8mb4 --database="$RESTORE_DB" "$@"
}
test "$(restore_mariadb -N -e 'SELECT @@max_allowed_packet')" -ge 134217728
restore_mariadb < "$DUMP"
restore_mariadb <<'SQL'
SET SESSION time_zone = '+00:00';
START TRANSACTION;
UPDATE settings SET value='false', updated_at=CURRENT_TIMESTAMP WHERE `key`='backup.enabled';
UPDATE backups SET status='failed', active=NULL, error='storage.backup.interrupted',
    needs_review=TRUE, finished_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP
    WHERE status IN ('pending','running');
UPDATE sessions SET last_activity='2000-01-01 00:00:00';
UPDATE cache_locks SET expiration='2000-01-01 00:00:00';
UPDATE jobs SET queue='restore-hold';
COMMIT;
SQL
```

导入失败时不要在这个库上重试，删掉它重新建一个空库再导入。
:::

### 启动前处理旧的运行状态 {#after-restore}

备份是在站点运行时生成的，副本中保留了当时的登录会话、锁、队列中的任务和"正在备份"的记录。服务启动后会立即拉起队列和调度进程，所以这一步必须在启动前完成，否则旧任务会再次执行。

请在启动服务前，对**恢复后的数据库**执行以下 SQL：关闭定时备份、把旧的备份记录标为中断、让旧会话和锁过期、把旧任务移到一个不会被执行的队列（`restore-hold`）。

::: details SQLite
```bash
sqlite3 -bail data/database.sqlite <<'SQL'
BEGIN IMMEDIATE;
UPDATE settings SET value='false', updated_at=CURRENT_TIMESTAMP WHERE key='backup.enabled';
UPDATE backups SET status='failed', active=NULL, error='storage.backup.interrupted',
    needs_review=1, finished_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP
    WHERE status IN ('pending','running');
UPDATE sessions SET last_activity='1970-01-01 00:00:00';
UPDATE cache_locks SET expiration='1970-01-01 00:00:00';
UPDATE jobs SET queue='restore-hold';
COMMIT;
SQL
```
:::

::: details MySQL 和 MariaDB
```sql
SET SESSION time_zone = '+00:00';
START TRANSACTION;
UPDATE settings SET value='false', updated_at=CURRENT_TIMESTAMP WHERE `key`='backup.enabled';
UPDATE backups SET status='failed', active=NULL, error='storage.backup.interrupted',
    needs_review=TRUE, finished_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP
    WHERE status IN ('pending','running');
UPDATE sessions SET last_activity='2000-01-01 00:00:00';
UPDATE cache_locks SET expiration='2000-01-01 00:00:00';
UPDATE jobs SET queue='restore-hold';
COMMIT;
```
:::

::: details PostgreSQL
```sql
SET TIME ZONE 'UTC';
BEGIN;
UPDATE settings SET value='false', updated_at=CURRENT_TIMESTAMP WHERE "key"='backup.enabled';
UPDATE backups SET status='failed', active=NULL, error='storage.backup.interrupted',
    needs_review=TRUE, finished_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP
    WHERE status IN ('pending','running');
UPDATE sessions SET last_activity='2000-01-01 00:00:00';
UPDATE cache_locks SET expiration='2000-01-01 00:00:00';
UPDATE jobs SET queue='restore-hold';
COMMIT;
```
:::

这些 SQL 针对程序默认使用的数据库会话、缓存和队列。关闭定时备份不会停止旧备份的保留清理，需要保留的备份文件请先另外复制一份。

启动后：

- 在「设置 › 备份」中核对备份记录，确认无误后重新开启定时备份
- 移到 `restore-hold` 的旧任务不会执行，在「设置 › 后台任务」的「排队中」可以看到它们
- 打开几张已有的图片，上传一张新图片，确认存储配置能正常解密
