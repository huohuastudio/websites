<script setup lang="ts">
// 安装：左边是说明，右边是终端中的安装命令
const lines = [
  { text: '# 从 GitHub 下载最新版本（完整步骤见安装文档）', kind: 'c' },
  { text: 'curl -fLO https://github.com/huohuastudio/keepbay-releases/releases/latest/download/keepbay_linux_amd64.tar.gz' },
  { text: '# 解压到 /opt/keepbay/versions', kind: 'c' },
  { text: 'sudo tar -xzf keepbay_linux_amd64.tar.gz -C /opt/keepbay/versions' },
  { text: '# 建一个专用用户，只用来运行 Keepbay', kind: 'c' },
  { text: 'sudo useradd --system --home-dir /var/lib/keepbay --shell /usr/sbin/nologin keepbay' },
  { text: '# 首次设置：数据目录、端口、所有者帐号，安装为系统服务', kind: 'c' },
  { text: 'sudo /opt/keepbay/keepbay setup --user keepbay' },
  { text: '# 给已有的文件夹授权', kind: 'c' },
  { text: 'sudo /opt/keepbay/keepbay mount:grant /srv/nas' },
  { text: '# 检查环境', kind: 'c' },
  { text: 'sudo -u keepbay /opt/keepbay/keepbay doctor' },
  { text: '在浏览器中打开 http://<服务器地址>:8899', kind: 'ok' },
]

// 命令按空格分成词，每个词不在中间断开（浏览器默认会在连字符后断行，把 --home-dir 拆成两半）；网址太长，允许在任意处断开
const rows = lines.map((line) => ({ ...line, words: line.text.split(' ').map((w) => ({ w, url: w.includes('://') })) }))
</script>

<template>
  <section class="sx-sec sx-alt">
    <div class="sx-wrap grid rv">
      <div>
        <h2 class="sx-title">十分钟完成安装</h2>
        <p class="sx-lead">一个程序加一个 lib/ 目录，不用另装数据库、Web 服务器或运行环境。</p>
        <p class="sx-muted">
          需要一台 Linux 服务器、NAS 或小主机：x86_64 或 arm64，glibc 2.28 及以上。安装步骤见<a href="./docs/install">普通安装</a>，也可以<a href="./docs/docker">用 Docker 安装</a>。Keepbay 还在内测，存放重要资料前，请先做好备份。
        </p>
      </div>
      <pre class="sx-term" data-title="nas — bash"><div v-for="(line, i) in rows" :key="i" :class="line.kind"><template v-for="(t, j) in line.words" :key="j">{{ j ? ' ' : '' }}<span :class="t.url ? 'url' : 'w'">{{ t.w }}</span></template></div></pre>
    </div>
  </section>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: 4fr 6fr;
  gap: 56px;
  align-items: center;
}

.sx-lead {
  margin-top: 18px;
}

.sx-muted {
  margin: 14px 0 0;
}

/* 命令只在词之间换行（共用的终端样式按字符断行，会把参数和路径拆开），网址放不下时在任意处断开 */
.sx-term {
  word-break: normal;
}

.sx-term .w {
  white-space: nowrap;
}

/* 注释和最后一行是中文说明，照常换行 */
.sx-term :is(.c, .ok) .w {
  white-space: normal;
}

.sx-term .url {
  overflow-wrap: anywhere;
}

.sx-term .c {
  color: #aeaeb2;
}

.sx-term .ok {
  color: #6cc5bc;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
