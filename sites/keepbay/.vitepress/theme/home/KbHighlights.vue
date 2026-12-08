<script setup lang="ts">
import { prefersReducedMotion } from '@huohuastudio/theme/showcase'
import { computed, onBeforeUnmount, ref } from 'vue'
import KbShot from '../visuals/KbShot.vue'

// 了解亮点：横向轮播，每张卡片是一个功能的完整界面截图和说明。
// 当前卡片停在中间，两侧露出相邻的卡片；可以横向滑动（触控板、触屏）、用鼠标拖动，或点击两侧的卡片、下方的按钮和圆点切换。
// 滚动吸附（scroll-snap）负责停在卡片中间；鼠标拖动时先关掉吸附，松开后再滚到最近的一张
const items = [
  { name: 'viewer', title: '查看器', text: '照片、视频、PDF、Office 文档，直接在网页中预览。', alt: '查看器：显示京都伏见稻荷鸟居的照片' },
  { name: 'music', title: '音乐', text: '封面和滚动歌词，播完自动播放下一首。', alt: '音乐播放器正在播放，显示封面和滚动的歌词' },
  { name: 'video', title: '视频', text: '同名的字幕自动加载，TS、MKV 视频也能在线播放。', alt: '查看器中播放一段海边的视频' },
  { name: 'slides', title: '在线编辑', text: '接好 ONLYOFFICE 或 Collabora Online，多人同时编辑。', alt: '在查看器中用 ONLYOFFICE 编辑演示文稿' },
  { name: 'share', title: '分享页面', text: '对方不需要帐号，打开链接就能浏览和下载。', alt: '打开分享链接看到的相册，照片排成网格，可以下载' },
  { name: 'desk', title: 'AI 桌面', text: '用聊天的方式查资料，回答附上相关的文件。', alt: 'AI 桌面：用对话查找家里的资料，回答列出保修期限、到期日和对应的文件', badge: '专业版' },
] as const

const track = ref<HTMLElement>()
const current = ref(0)
const dragging = ref(false)
const cards = () => [...track.value!.children] as HTMLElement[]

/** 离轮播中线最近的卡片 */
function nearest() {
  const el = track.value!
  const mid = el.scrollLeft + el.clientWidth / 2
  const gaps = cards().map((c) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid))
  return gaps.indexOf(Math.min(...gaps))
}

// 按钮切换的目标：平滑滚动途中再点上一张、下一张，按目标而不是滚动途中最近的那张计算（按钮的禁用状态也是）。
// 滚到位，或用户用滚轮、触屏、鼠标拖动接手时清掉，之后按实际位置计算
const aim = ref<number | null>(null)
const pos = computed(() => aim.value ?? current.value)
const release = () => (aim.value = null)

/** 把第 i 张卡片滚到中间 */
function go(i: number) {
  const el = track.value!
  aim.value = Math.max(0, Math.min(items.length - 1, i))
  const card = cards()[aim.value]
  el.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

let frame = 0
function onScroll() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    current.value = nearest()
    const el = track.value!
    const card = cards()[current.value]
    if (aim.value === current.value && Math.abs(card.offsetLeft + card.offsetWidth / 2 - el.scrollLeft - el.clientWidth / 2) < 2) release()
  })
}

// 鼠标拖动（触屏、触控板用浏览器自己的横向滚动）。移动超过几像素才算拖动，之后的 click 不再切换卡片
let drag: { id: number; x: number; left: number; from: number; moved: boolean } | undefined
let dragged = false
let restore = 0

function down(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || e.button !== 0) return
  release()
  drag = { id: e.pointerId, x: e.clientX, left: track.value!.scrollLeft, from: current.value, moved: false }
  dragged = false
}

function move(e: PointerEvent) {
  if (!drag || e.pointerId !== drag.id) return
  // 未开始拖动就移出轮播并松开，收不到 pointerup；移回时按键已松开，丢弃这次按下
  if (!(e.buttons & 1)) {
    if (!drag.moved) drag = undefined
    return
  }
  const dx = e.clientX - drag.x
  if (!drag.moved && Math.abs(dx) > 5) {
    drag.moved = true
    dragging.value = true
    clearTimeout(restore)
    track.value!.setPointerCapture(drag.id)
  }
  if (drag.moved) track.value!.scrollLeft = drag.left - dx
}

function up(e: PointerEvent) {
  if (!drag || e.pointerId !== drag.id) return
  const { moved, x, from } = drag
  drag = undefined
  if (!moved) return
  dragged = true
  // 拖过 60px 仍停在原来那张附近时，按拖动方向换一张
  let to = nearest()
  const dx = e.clientX - x
  if (to === from && Math.abs(dx) > 60) to = from + (dx < 0 ? 1 : -1)
  go(to)
  // 平滑滚动结束后再打开吸附，免得吸附打断滚动
  restore = window.setTimeout(() => (dragging.value = false), 600)
}

function pick(i: number) {
  if (dragged) {
    dragged = false
    return
  }
  if (i !== current.value) go(i)
}

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  clearTimeout(restore)
})
</script>

<template>
  <section class="sx-sec sx-alt highlights">
    <div class="sx-wrap">
      <div class="sx-head center rv"><h2 class="sx-title">了解亮点</h2></div>
    </div>
    <ul
      ref="track"
      class="track rv"
      :class="{ dragging }"
      @scroll.passive="onScroll"
      @wheel.passive="release"
      @touchstart.passive="release"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="up"
    >
      <li
        v-for="(item, i) in items"
        :key="item.name"
        class="card"
        :class="{ on: i === current }"
        :aria-current="i === current ? 'true' : undefined"
        @click="pick(i)"
      >
        <KbShot :name="item.name" size="wide" :alt="item.alt" draggable="false" />
        <div class="cap">
          <h3>{{ item.title }}<span v-if="'badge' in item" class="sx-badge">{{ item.badge }}</span></h3>
          <p>{{ item.text }}</p>
        </div>
      </li>
    </ul>
    <p class="visually-hidden" aria-live="polite">第 {{ current + 1 }} 张，共 {{ items.length }} 张：{{ items[current].title }}</p>
    <div class="nav">
      <button class="arrow" type="button" aria-label="上一张" :disabled="pos === 0" @click="go(pos - 1)">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4.5L7 10l5.5 5.5" /></svg>
      </button>
      <div class="dots">
        <button
          v-for="(item, i) in items"
          :key="item.name"
          type="button"
          :class="{ on: i === current }"
          :aria-label="`第 ${i + 1} 张：${item.title}`"
          :aria-current="i === current ? 'true' : undefined"
          @click="go(i)"
        />
      </div>
      <button class="arrow" type="button" aria-label="下一张" :disabled="pos === items.length - 1" @click="go(pos + 1)">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 4.5L13 10l-5.5 5.5" /></svg>
      </button>
    </div>
  </section>
</template>

<style scoped>
/* 卡片宽度：宽屏最宽 1056px（亮点截图的显示宽度），两侧各留 48px 露出相邻卡片；手机两侧各留 24px。
   左右内边距按百分比（相对版块宽度）留出半屏，第一张和最后一张也能停在中间 */
.track {
  --w: min(1056px, 100vw - 96px);
  position: relative;
  display: flex;
  gap: 24px;
  margin: 0;
  padding: 0 calc((100% - var(--w)) / 2);
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  list-style: none;
}

.track::-webkit-scrollbar {
  display: none;
}

@media (pointer: fine) {
  .track {
    cursor: grab;
  }
}

.track.dragging {
  cursor: grabbing;
  scroll-snap-type: none;
  user-select: none;
}

.card {
  flex: none;
  width: var(--w);
  margin: 0;
  overflow: hidden;
  border-radius: 28px;
  background: var(--sx-card);
  scroll-snap-align: center;
  opacity: 0.55;
  transition: opacity 0.5s var(--sx-ease);
}

.card.on {
  opacity: 1;
}

.cap {
  padding: 24px 32px 30px;
}

h3 {
  font-size: 24px;
  line-height: 1.3;
  font-weight: 600;
}

h3 .sx-badge {
  vertical-align: 0.15em;
}

p {
  margin: 6px 0 0;
  color: var(--sx-text-2);
  font-size: 18px;
  line-height: 1.6;
}

/* 下方的切换按钮：上一张、圆点（当前的一个拉长）、下一张 */
.nav {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 32px;
}

.arrow {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--sx-card);
  color: var(--sx-text);
  transition: opacity 0.2s;
}

.arrow:disabled {
  opacity: 0.35;
  cursor: default;
}

.dots {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 44px;
  padding: 0 14px;
  border-radius: 22px;
  background: var(--sx-card);
}

/* 圆点的可点范围比看到的大：按钮 24px，圆点画在中间 */
.dots button {
  position: relative;
  width: 24px;
  height: 24px;
  transition: width 0.4s var(--sx-ease);
}

.dots button::after {
  content: '';
  position: absolute;
  inset: 8px;
  border-radius: 4px;
  background: var(--sx-text-3);
  transition: background-color 0.4s var(--sx-ease);
}

.dots button.on {
  width: 48px;
}

.dots button.on::after {
  background: var(--sx-text);
}

@media (max-width: 640px) {
  .track {
    --w: calc(100vw - 48px);
    gap: 12px;
  }

  .card {
    border-radius: 22px;
  }

  .cap {
    padding: 18px 22px 22px;
  }

  h3 {
    font-size: 21px;
  }

  p {
    font-size: 17px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .card,
  .dots button,
  .dots button::after {
    transition: none;
  }
}
</style>
