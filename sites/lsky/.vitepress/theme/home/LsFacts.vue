<script setup lang="ts">
import { useHomeText } from './text'

// 首屏下方的几项数字：部署和接入范围一眼可见
const t = useHomeText()
</script>

<template>
  <section class="sx-sec facts">
    <div class="sx-wrap grid">
      <div v-for="fact in t.facts" :key="fact.unit">
        <div class="value">{{ fact.value }}<span>{{ fact.unit }}</span></div>
        <p>{{ fact.text }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.facts {
  padding-block: clamp(72px, 8vw, 104px);
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 32px;
}

.value {
  font-size: clamp(40px, 4.4vw, 56px);
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.1;
}

.value span {
  margin-left: 6px;
  font-size: 20px;
  letter-spacing: 0;
}

/* 英文的单位较长（storage types），窄屏放不下时整个换到数字下面一行，不在单位中间断开 */
.value span:lang(en) {
  display: inline-block;
  line-height: 1.3;
}

p {
  margin: 10px 0 0;
  color: var(--sx-text-2);
  font-size: 16px;
}

@media (max-width: 860px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
