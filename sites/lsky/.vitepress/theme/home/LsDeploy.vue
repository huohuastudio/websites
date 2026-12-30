<script setup lang="ts">
import { computed } from 'vue'
import { useHomeText } from './text'

// 部署：左边几条要点，右边首次部署的命令；两栏等高，终端面板拉伸到与要点列同高
const t = useHomeText()

const steps = computed(() => `$ cp .env.example .env
$ ./lsky key:generate
$ ./lsky
<span class="c">${t.value.deploy.comment}</span>
$ ./lsky admin:create`)
</script>

<template>
  <section id="deploy" class="sx-sec">
    <div class="sx-wrap">
      <div class="sx-head center">
        <h2 class="sx-title">{{ t.deploy.title }}</h2>
        <p class="sx-lead">{{ t.deploy.lead }}</p>
      </div>
      <div class="ls-cols">
        <div class="list ls-list">
          <div v-for="point in t.deploy.points" :key="point.title">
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
