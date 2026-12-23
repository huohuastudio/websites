<script setup lang="ts">
import type { LsPoint } from './LsFeature.vue'

// 部署：左边几条要点，右边首次部署的命令；两栏等高，终端面板拉伸到与要点列同高
const steps = `$ cp .env.example .env
$ ./lsky key:generate
$ ./lsky
<span class="c"># 在另一个终端中创建管理员</span>
$ ./lsky admin:create`

defineProps<{ points: LsPoint[] }>()
</script>

<template>
  <section id="deploy" class="sx-sec">
    <div class="sx-wrap">
      <div class="sx-head center rv">
        <h2 class="sx-title">部署</h2>
        <p class="sx-lead">下载程序和配置文件，生成密钥后启动。首次启动时自动创建数据目录和数据库表。</p>
      </div>
      <div class="ls-cols rv">
        <div class="list ls-list">
          <div v-for="point in points" :key="point.title">
            <h3>{{ point.title }}</h3>
            <p v-html="point.text" />
          </div>
        </div>
        <pre class="sx-term" data-title="server — bash" v-html="steps" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.list {
  display: grid;
  gap: 24px;
}

.sx-term {
  font-size: 14px;
}
</style>
