<script setup lang="ts">
import { ref, useId } from 'vue'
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
// 桌面端点击切换，只显示选中的一张。触屏设备上各面板横排在一个横向滚动的容器中（CSS scroll-snap），
// 左右滑动跟手、松开后吸附到一张；滚动时按位置同步选中的标签，点标签时滚动到对应的面板
const props = defineProps<{ title: string; lead: string; gray?: boolean; tabs: LsTab[] }>()
const active = ref(0)
const id = useId()
const track = ref<HTMLElement>()

// 点标签后平滑滚动的过程中会经过中间的面板，到达目标前不按滚动位置改选中，免得标签逐个闪过
let target: number | null = null

// 可以横向滚动即为滑动模式（样式只在触屏设备上让容器横向滚动）
const swipeable = (el: HTMLElement) => el.scrollWidth > el.clientWidth + 1

function select(i: number) {
  active.value = i
  const el = track.value
  if (!el || !swipeable(el)) return
  target = i
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollTo({ left: i * el.clientWidth, behavior: smooth ? 'smooth' : 'auto' })
}

function onScroll() {
  const el = track.value
  if (!el) return
  const i = Math.min(props.tabs.length - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth)))
  if (target !== null) {
    if (i !== target || Math.abs(el.scrollLeft - i * el.clientWidth) > 2) return
    target = null
  }
  active.value = i
}
</script>

<template>
  <section class="sx-sec" :class="{ 'sx-alt': gray }">
    <div class="sx-wrap">
      <div class="sx-head center">
        <h2 class="sx-title">{{ title }}</h2>
        <p class="sx-lead">{{ lead }}</p>
      </div>
      <div>
        <div class="tabs" role="tablist">
          <button
            v-for="(tab, i) in tabs"
            :id="`${id}-tab-${i}`"
            :key="tab.label"
            type="button"
            role="tab"
            :aria-selected="i === active"
            :aria-controls="`${id}-panel-${i}`"
            @click="select(i)"
          >{{ tab.label }}</button>
        </div>
        <div ref="track" class="track" @scroll.passive="onScroll" @touchstart.passive="target = null">
          <div
            v-for="(tab, i) in tabs"
            :id="`${id}-panel-${i}`"
            :key="tab.label"
            class="panel"
            :class="{ on: i === active }"
            role="tabpanel"
            :aria-labelledby="`${id}-tab-${i}`"
            :aria-hidden="i === active ? undefined : 'true'"
          >
            <p class="text">{{ tab.text }}</p>
            <LsWindow :name="tab.shot" :alt="tab.alt" />
          </div>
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

/* 桌面端：只显示选中的面板 */
.panel:not(.on) {
  display: none;
}

/* 触屏设备：面板横排，每张占满一屏宽，左右滑动后吸附到一张，一次只翻一张。
   容器向两侧伸到屏幕边缘（抵消 .sx-wrap 的 24px 边距），相邻的面板从屏幕边缘滑入；面板自己补回边距 */
@media (hover: none) and (pointer: coarse) {
  .track {
    display: flex;
    align-items: flex-start;
    margin-inline: -24px;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .track::-webkit-scrollbar {
    display: none;
  }

  .panel,
  .panel:not(.on) {
    display: block;
    flex: 0 0 100%;
    min-width: 0;
    padding-inline: 24px;
    scroll-snap-align: start;
    scroll-snap-stop: always;
  }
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
