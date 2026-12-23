<script setup lang="ts">
import type { LsPoint } from './LsFeature.vue'

// 文字卡片版块：标题和说明，可选的一排名称标签（如支持的存储），下面是若干张卡片
defineProps<{ title: string; lead: string; gray?: boolean; chips?: string[]; cards: LsPoint[] }>()
</script>

<template>
  <section class="sx-sec" :class="{ 'sx-alt': gray }">
    <div class="sx-wrap">
      <div class="sx-head center rv">
        <h2 class="sx-title">{{ title }}</h2>
        <p class="sx-lead">{{ lead }}</p>
      </div>
      <ul v-if="chips" class="chips rv">
        <li v-for="chip in chips" :key="chip">{{ chip }}</li>
      </ul>
      <div class="grid rv" :class="{ two: cards.length % 3 !== 0 }">
        <div v-for="card in cards" :key="card.title" class="ls-card">
          <h3>{{ card.title }}</h3>
          <p v-html="card.text" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  max-width: 880px;
  margin: 0 auto 48px;
  padding: 0;
  list-style: none;
}

.chips li {
  padding: 8px 16px;
  border-radius: 980px;
  background: var(--sx-card);
  font-size: 16px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
  gap: 20px;
}

/* 卡片数不是 3 的倍数时排成两列，最后一行不留单独的一张 */
@media (min-width: 761px) {
  .grid.two {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
