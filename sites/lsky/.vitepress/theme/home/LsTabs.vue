<script setup lang="ts">
import { ref } from 'vue'
import type manifest from '../screenshots.json'
import LsWindow from './LsWindow.vue'

export interface LsTab {
  label: string
  /** 选中时截图上方的一句说明 */
  text: string
  shot: keyof typeof manifest
  alt: string
}

// 分段切换：标题下一排按钮，每个按钮对应一句说明和一张完整界面的截图。
// 截图都渲染出来、只显示选中的一张，切换时不用等加载
defineProps<{ title: string; lead: string; gray?: boolean; tabs: LsTab[] }>()
const active = ref(0)
</script>

<template>
  <section class="sx-sec" :class="{ 'sx-alt': gray }">
    <div class="sx-wrap">
      <div class="sx-head center rv">
        <h2 class="sx-title">{{ title }}</h2>
        <p class="sx-lead">{{ lead }}</p>
      </div>
      <div class="rv">
        <div class="tabs" role="tablist">
          <button
            v-for="(tab, i) in tabs"
            :key="tab.label"
            type="button"
            role="tab"
            :aria-selected="i === active"
            @click="active = i"
          >{{ tab.label }}</button>
        </div>
        <div v-for="(tab, i) in tabs" v-show="i === active" :key="tab.label" role="tabpanel">
          <p class="text">{{ tab.text }}</p>
          <LsWindow :name="tab.shot" :alt="tab.alt" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  width: fit-content;
  max-width: 100%;
  margin: 0 auto;
  padding: 4px;
  border-radius: 980px;
  background: var(--sx-card);
}

.tabs button {
  padding: 8px 18px;
  border-radius: 980px;
  color: var(--sx-text-2);
  font-size: 15px;
  transition: background-color 0.2s, color 0.2s;
}

.tabs button:hover {
  color: var(--sx-text);
}

.tabs button[aria-selected='true'] {
  background: var(--sx-card-in);
  color: var(--sx-text);
  font-weight: 600;
}

.text {
  max-width: 720px;
  min-height: 3.2em;
  margin: 24px auto 28px;
  color: var(--sx-text-2);
  text-align: center;
}

/* 窄屏时排成一行等宽的分段控件，不换行：标签多了会换成两行，选中的背景贴边、上下留白不一 */
@media (max-width: 760px) {
  .tabs {
    display: grid;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
    gap: 4px;
    width: 100%;
  }

  .tabs button {
    padding: 8px 4px;
    font-size: 14px;
    white-space: nowrap;
  }
}
</style>
