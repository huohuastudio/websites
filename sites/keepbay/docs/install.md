# 普通安装 {#install}

Keepbay 由一个程序和一个 `lib/` 目录组成，解压即可运行，无需另外安装数据库或运行环境。

本页按我们建议的方式安装：

- 程序放在 `/opt/keepbay`
- 数据放在 `/var/lib/keepbay`
- 用专用的 `keepbay` 用户运行
- 由 systemd 开机启动

整个过程约需十分钟。

## 运行环境 {#requirements}

| 项目 | 要求 |
|---|---|
| 系统 | Linux，glibc 2.28 及以上：Debian 10、Ubuntu 20.04、RHEL 8 及兼容系统起 |
| 架构 | x86_64（安装包 `amd64`）或 arm64（安装包 `arm64`） |
| 内核 | 建议支持 seccomp（Linux 3.17 起），用来隔离处理照片和视频的子进程，见 [NAS](#nas)；内核 7.0 及以上另外启用 Landlock |
| 开机启动 | systemd；没有 systemd 的系统（部分 NAS）使用自带的任务计划，见 [NAS](#nas) |

处理照片用的 libvips、libraw、librsvg 等库都已打包在 `lib/` 中，无需另外安装。

视频缩略图、TS 和 MKV 等视频的在线播放、HEIC 照片需要系统中的 ffmpeg；下载视频网站的视频需要 yt-dlp，可以由 Keepbay 安装。不安装也不影响其他功能，见[可选组件](#optional)。

::: tip Docker
也可以用 Docker 安装，见 [Docker 安装](./docker)。NAS 应用中心的安装包暂不提供。
:::

## 安装包 {#package}

安装包在 GitHub 的 [Keepbay 发布页](https://github.com/huohuastudio/keepbay-releases/releases)下载，不需要注册帐号。国内访问 GitHub 可能较慢。

每个版本有以下三个文件：

| 文件 | 说明 |
|---|---|
| `keepbay_linux_amd64.tar.gz` | x86_64 的安装包 |
| `keepbay_linux_arm64.tar.gz` | arm64 的安装包 |
| `checksums.txt` | 两个安装包的 SHA256 |

文件名不带版本号，固定地址 `https://github.com/huohuastudio/keepbay-releases/releases/latest/download/<文件名>` 总是指向最新版本；指定版本时，把 `latest/download` 换成 `download/v<版本>`。

解压后是一个带版本号的目录：

```
keepbay_<版本>_linux_amd64/
├── keepbay        # 主程序，前端页面已经编译在里面
├── lib/           # libvips 等动态库和字体配置
├── INSTALL.md     # 安装说明
├── CHANGELOG.md   # 更新日志
├── LICENSE
├── NOTICE
└── licenses/      # 第三方组件的许可证
```

主程序按相对路径加载同级的 `lib/`，两者必须放在同一个目录中，不能分开存放。

## 目录布局 {#layout}

```
/opt/keepbay/
├── versions/
│   ├── keepbay_<上一个版本>_linux_amd64/   # 上一个版本
│   └── keepbay_<版本>_linux_amd64/         # 正在用的版本
├── current -> versions/keepbay_<版本>_linux_amd64
└── keepbay -> current/keepbay               # 命令行使用这个路径

/var/lib/keepbay/                            # 数据目录，见下文
```

设置 `versions/` 目录和两个链接，是为了支持在网页上更新：新版本解压到 `versions/` 中，再将 `current` 指向新版本；新版本无法启动时，将 `current` 指回旧版本即可回滚。

服务文件使用 `/opt/keepbay/current/keepbay`，命令行使用 `/opt/keepbay/keepbay`，这两个路径在更换版本时保持不变，因此服务文件无需修改。更新的过程见[升级](./upgrade#online)。

Keepbay 创建的全部目录和文件，包括在您的文件夹中和远程存储上的，见[目录和文件](./directories)。

## 安装步骤 {#steps}

### 1. 下载、核对并解压 {#unpack}

先用 `uname -m` 查看架构：输出 `x86_64` 用 `amd64` 的安装包，`aarch64` 用 `arm64` 的安装包。以下以 amd64 为例。

```bash
# 下载最新版本和 SHA256 清单
curl -fLO https://github.com/huohuastudio/keepbay-releases/releases/latest/download/keepbay_linux_amd64.tar.gz
curl -fLO https://github.com/huohuastudio/keepbay-releases/releases/latest/download/checksums.txt

# 显示 keepbay_linux_amd64.tar.gz: OK 才继续
sha256sum -c --ignore-missing checksums.txt

sudo mkdir -p /opt/keepbay/versions
sudo tar -xzf keepbay_linux_amd64.tar.gz -C /opt/keepbay/versions --no-same-owner
# 解压出的目录名带版本号，下一行的 <版本> 换成实际的版本号
sudo ln -sfn versions/keepbay_<版本>_linux_amd64 /opt/keepbay/current
sudo ln -sfn current/keepbay /opt/keepbay/keepbay

# 能输出版本号，说明系统满足要求
/opt/keepbay/keepbay version
```

### 2. 建专用用户 {#user}

```bash
# 这个用户不能登录，只用来运行 Keepbay
sudo useradd --system --home-dir /var/lib/keepbay --shell /usr/sbin/nologin keepbay

# 让 Keepbay 能在网页上更新自己；不需要的话跳过，以后手动升级
sudo chown -R keepbay: /opt/keepbay
```

请不要用 root 运行 Keepbay。

处理照片的子进程虽然运行在沙箱中，但调用 ffmpeg 时仍能读取运行用户有权读取的文件。使用专用用户运行，Keepbay 能访问的只有您授权的文件夹和它自己的数据目录。

### 3. 首次设置 {#setup}

```bash
sudo /opt/keepbay/keepbay setup --user keepbay
```

终端中会依次询问数据目录（默认 `/var/lib/keepbay`）、端口（默认 `8899`）、所有者的用户名和密码，最后安装为系统服务并启动。

如果希望在浏览器中创建帐号，可以将这一步改为只安装服务，再按[首次设置](./setup#token)获取设置令牌：

```bash
sudo /opt/keepbay/keepbay service:install --user keepbay
```

### 4. 检查环境 {#doctor}

```bash
sudo -u keepbay /opt/keepbay/keepbay doctor
```

该命令会检查数据目录的权限、端口和各项依赖，各项的含义见[命令行](./cli#doctor)。

其中"沙箱"一项显示"正常"或"部分可用"都不影响使用。显示"不可用"时，默认不生成缩略图、不识别图片中的文字，只有浏览器能直接显示的图片和视频可以预览，原因见 [NAS](#nas)。

各项检查正常后，在浏览器中打开 `http://<服务器地址>:8899` 即可看到登录页。

如果开启了防火墙，请放行 8899 端口：

```bash
sudo ufw allow 8899/tcp          # Debian、Ubuntu

sudo firewall-cmd --permanent --add-port=8899/tcp   # RHEL 系
sudo firewall-cmd --reload
```

::: danger 不要把 8899 端口直接开放到公网
8899 端口是 HTTP，没有加密，密码和文件都以明文传输。需要从外网访问时，请按[外网访问](./remote-access)使用 Tailscale 或反向代理。
:::

## 给文件夹权限 {#permissions}

Keepbay 只能访问 `keepbay` 用户有权限的文件夹，这是安装时最常见的问题。

因此我们将授权设计为一条命令，在网页上添加文件夹前运行。建议先给放资料的总目录（如 `/srv/data`）授权一次，之后在其中新建、添加的文件夹都不用再授权：

```bash
sudo /opt/keepbay/keepbay mount:grant /srv/data               # 读写
sudo /opt/keepbay/keepbay mount:grant --read-only /srv/data   # 只读，添加时选"只读"
```

该命令会设置目录中全部文件的权限，之后新建的文件也会自动获得权限。首次设置（`keepbay setup`）结束时也会给出这条命令。

文件夹在 `/home/alice` 这样的目录下面，每一级上级目录如果缺少进入权限，也会一并补上。

无需另外安装 acl，也不改动文件的所有者和原有权限，不影响您和其他程序的正常使用。

不要对整个主目录（如 `/home/alice`）授权：主目录中有 SSH 密钥等文件，授权后 Keepbay 能读取它们，组权限变宽后 sshd 还会拒绝密钥登录。可以在主目录中建一个放资料的目录，对它授权。对主目录或包含主目录的目录运行时会先确认（在脚本中运行时要加 `--force`）。

如果未执行这一步，在「系统设置 › 存储」添加文件夹时会提示没有权限，并显示已填好路径的命令：这个文件夹的，以及它的上级目录的（上级目录是根目录、系统目录、`/home`、`/mnt`、`/srv` 等公共目录或用户的主目录时不给）。运行其中一条即可；授权上级目录后，其中以后新建的文件夹都不用再授权。

以读写方式添加时，Keepbay 还会检查能否写入。只能读取的文件夹，在没有手动选过访问方式时会自动选为只读；仍选读写时拒绝添加，并给出不带 `--read-only` 的命令。已添加的读写文件夹之后失去写入权限的（比如所有者或权限被改动），「系统设置 › 存储」中这个文件夹显示"不能写入"，点击后显示原因和命令；多个文件夹没有写入权限时，页首汇总一行，展开后是一起授权的一条命令。

文件夹所在的文件系统是只读挂载的（如光盘、只读挂载的网络盘），授权无法解决，以上几处都不给命令，只能以只读方式使用。

几点说明：

- 默认给数据目录的所有者授权，即运行 Keepbay 的用户。要给其他用户授权，加 `--user`
- 只支持 Linux，要以 root 运行。根目录和 `/etc`、`/usr` 等系统目录不能授权
- 文件夹中另外挂载的磁盘和绑定挂载（bind mount）的目录不会一并设置，需要时对其单独运行一次
- 用 `tar`、`cp -p`、`rsync -a` 复制进来的文件会保留原有权限，复制完成后请再运行一次
- FAT、exFAT、NTFS 磁盘不支持这种权限，要在挂载时把所有者设为 `keepbay`（挂载参数 `uid=`、`gid=`）。SMB、NFS 等网络盘用它们自己的权限设置；rclone 挂载的云盘见[云盘](./cloud-storage#add-to-keepbay)

## 远程文件夹 {#remote}

文件存放在 Amazon S3、Cloudflare R2、阿里云 OSS、腾讯云 COS、MinIO 等 S3 兼容的对象存储上，或坚果云、Nextcloud、群晖 NAS 等 WebDAV 上，或者能用 SSH 登录的服务器上（SFTP）时，专业版可以在「系统设置 › 存储」中直接添加，位置选"远程存储"。

远程文件夹无需运行上面的授权命令，Keepbay 用您填写的访问密钥或帐号连接存储。文件留在存储上，Keepbay 只保存索引和处理结果。

安装时请注意两点：

- 解压、离线下载到远程文件夹时，文件先暂存在数据目录中，完成后再上传，请确保数据目录所在的磁盘有足够的空间。经 Keepbay 中转的上传也是如此
- S3 兼容存储默认由浏览器直接连接存储上传和下载，请确保浏览器能访问存储的地址；通过 https 访问 Keepbay 时，存储也需要使用 https

帐号和密钥的权限、跨域设置、费用等，见[远程文件夹](./remote-folders)。

## 数据目录 {#data-dir}

数据目录存放数据库、缩略图、设置和日志，您的文件不会长期放在这里（远程文件夹的中转上传、解压、离线下载会临时暂存）。默认是 `/var/lib/keepbay`，权限 `0700`。

里面每个文件和子目录的作用、能否删除，见[目录和文件](./directories#data-dir)。

迁移到新设备时，建议复制整个数据目录。已激活专业版的，在新设备上启动后会自动联网重新激活，见[专业版](./pro#rebind)。

如果只用备份恢复数据库，请另外复制 `secret.key`，原因见[备份和维护](./backup#secret-key)。

## 可选组件 {#optional}

视频缩略图、视频时长、[TS 和 MKV 等视频](./files#ts)的在线播放、HEIC 照片都依赖 ffmpeg，用系统的包管理器安装即可。HEIC 需要 7.1 及以上、带 HEVC 解码器的版本。

浏览器不能播放的实况照片视频（多为 HEVC），服务器会在第一次播放时转成 H.264，需要 ffmpeg 带 HEVC 解码器和 H.264 编码器（libx264 或 libopenh264）。Debian、Ubuntu 和 Homebrew 的 ffmpeg 都带，见[实况照片](./files#live)。

HEVC 解码涉及专利授权，因此 Keepbay 不附带 ffmpeg。未安装时 HEIC 文件显示为普通文件，仍可下载。安装后在「系统设置 › 媒体处理」中点击「重新检测」，无需重启。

ffmpeg 默认在 PATH 中查找。不在 PATH 中时（如群晖套件装的），或者装了多个版本、要指定其中一个时，从 1.0.0-beta.15 起可以在「系统设置 › 媒体处理」中填写 ffmpeg 程序的完整路径，如 `/var/packages/ffmpeg7/target/bin/ffmpeg`。ffprobe 默认先找 ffmpeg 所在目录中的，再在 PATH 中查找；分开安装时可以另外填写 ffprobe 的路径。见[媒体处理](./folders#media)。

yt-dlp 用于离线下载视频网站的视频。所有者可以在「系统设置 › 离线下载」中由 Keepbay 安装 yt-dlp 和下载 YouTube 要用的 Deno，装好后自动更新；也可以自行安装。见[离线下载](./offline-download#yt-dlp)。

本地 AI 模型属于专业版。语义搜索、以图搜图、识别图片中的文字、认识的人和宠物用的模型，以及运行它们的 ONNX Runtime，都在「系统设置 › AI 模型」中按需下载，不占安装包的体积。

模型加载并运行时的内存峰值约为：文本向量 370 MB、图文向量 470 MB、文字识别 580 MB、人脸识别 370 MB（SFace，默认）或 680 MB（AuraFace）、宠物识别 630 MB（按 1024 计为 350、450、550、350、650、600 MiB）。加载和释放的规则见[本地模型](./ai-models#local)。

ONNX Runtime 从 GitHub 下载。GitHub 上的地址都返回文件不存在一类的错误时（如 404），改从 NuGet 下载微软的官方包（约 160 MB）；网络暂时不通、服务器繁忙（5xx、429）时不换，稍后重试。服务器不能联网时，可以离线导入，见[本地模型](./ai-models#local)。

照片地图的底图内置在程序中，不需要另外下载，也不联网，见[照片地图](./photos#map)。

## NAS {#nas}

支持 SSH 登录且满足运行环境要求的 NAS 都可以安装。请先运行 `./keepbay version` 和 `./keepbay doctor`，确认程序能运行，并查看沙箱一项是否可用，再继续安装。

程序和数据目录建议放在存储空间里（如 `/volume1/keepbay/`），不要放在空间很小的系统盘上。

NAS 大多没有 systemd，`setup` 不会安装服务。此时请使用 NAS 自带的任务计划，在开机时以专用用户运行：

```bash
/volume1/keepbay/keepbay serve --data-dir /volume1/keepbay/data
```

群晖需要注意两点：

- 不支持 DSM 7.2 以下的系统
- DS918+、DS920+ 这类 Apollo Lake、Gemini Lake 平台的机型，内核不支持 seccomp，沙箱不可用

Keepbay 默认不在没有隔离的情况下解码照片和视频。因此在这些机型上没有缩略图和文字识别，只有浏览器能直接显示的图片和视频可以预览，文件可以正常浏览和下载。

文件来源可信时，所有者可以在「系统设置 › 媒体处理」中打开「照样处理照片和视频」，打开后 `doctor` 的沙箱一项显示"部分可用"。这样做的风险见[隐私与安全](./privacy#sandbox)。

## 常用操作 {#operations}

| 要做什么 | 命令 |
|---|---|
| 状态、地址、版本 | `sudo -u keepbay /opt/keepbay/keepbay status` |
| 查看日志 | `sudo journalctl -u keepbay -f` |
| 停止、启动、重启 | `sudo systemctl stop keepbay`（`start`、`restart`） |
| 立即备份数据库 | `sudo -u keepbay /opt/keepbay/keepbay db:backup` |
| 忘记密码（先停止服务） | `sudo -u keepbay /opt/keepbay/keepbay user:reset-password <用户名>` |
| 全部命令 | `/opt/keepbay/keepbay help` |

数据目录不是 `/var/lib/keepbay` 时，命令需要加 `--data-dir <目录>`。全部命令见[命令行](./cli)。

## 卸载 {#uninstall}

```bash
sudo /opt/keepbay/keepbay service:uninstall
sudo rm -rf /opt/keepbay
```

请确认不再需要数据目录后再删除。

您的文件夹不受任何影响。其中的 `.keepbay-trash/`（在文件夹或其中各块磁盘的根目录）是 Keepbay 的回收站，可以一并删除。

文件夹和远程存储上其他以 `.keepbay-` 开头的项也由 Keepbay 创建，清单见[目录和文件](./directories#in-folders)。
