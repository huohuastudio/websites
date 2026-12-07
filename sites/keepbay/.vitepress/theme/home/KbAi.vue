<script setup lang="ts">
import { ref } from 'vue'
import KbShot from '../visuals/KbShot.vue'
import KbInboxBoard from './KbInboxBoard.vue'

// AI：标题下一排分段按钮切换四项，按钮下面是当前项的一句说明，再下面是通栏的示意，切换时淡入淡出。
// 示意是完整界面的截图（有 alt 的几项，截图名称同 name，手机宽度下换用手机截图），收件箱整理是一张「文件 → 目标文件夹」的表（KbInboxBoard）。
// 说明和示意都把四项叠在同一格中，高度取最高的一项，切换时版块高度不变
const slides = [
  {
    name: 'desk',
    title: 'AI 桌面',
    text: '用聊天的方式查资料，回答附上相关的文件。',
    alt: 'AI 桌面：问家里哪些电器还在保修期内，回答列出四件电器的保修期限和对应的文件',
  },
  {
    name: 'reminders',
    title: '日期提醒',
    text: '从证件、合同、保单、保修卡中找出到期日，经您确认后按时提醒。',
    alt: '日期提醒：从发票、保单、保修卡中找出的到期日，每条附原文摘录',
  },
  {
    name: 'inbox',
    title: '收件箱整理',
    text: '新文件先放进收件箱，按您建的工作流或 AI 的建议归档，不改动其他文件夹。',
  },
  {
    name: 'ai-calls',
    title: '调用记录',
    text: '每一次 AI 调用都有记录，本地处理的标明"未发送到云端"。',
    alt: 'AI 调用记录：语义搜索和按画面搜图都在本地处理，未发送到云端',
  },
] as const

const current = ref(0)

/** 分段按钮的键盘操作（WAI-ARIA 的 tab 模式）：左右方向键切换到上一项、下一项（首尾循环），Home、End 到第一项、最后一项，焦点随之移动 */
function onKey(e: KeyboardEvent) {
  const last = slides.length - 1
  const keys: Record<string, number> = { ArrowLeft: current.value - 1, ArrowRight: current.value + 1, Home: 0, End: last }
  if (!(e.key in keys)) return
  e.preventDefault()
  current.value = (keys[e.key] + slides.length) % slides.length
  document.getElementById(`kb-ai-tab-${slides[current.value].name}`)?.focus()
}
</script>

<template>
  <section class="sx-sec sx-alt ai">
    <div class="sx-wrap">
      <div class="sx-head center rv">
        <h2 class="sx-title">AI 在您的设备上运行<span class="sx-badge">专业版</span></h2>
        <p class="sx-lead">语义搜索、按画面搜图、识别图片中的文字都有本地模型，照片不会发送到云端。</p>
      </div>
      <div class="rv">
        <div class="tabs" role="tablist" aria-label="AI 功能" @keydown="onKey">
          <button
            v-for="(s, i) in slides"
            :id="`kb-ai-tab-${s.name}`"
            :key="s.name"
            type="button"
            role="tab"
            :class="{ on: i === current }"
            :aria-selected="i === current"
            :aria-controls="`kb-ai-${s.name}`"
            :tabindex="i === current ? 0 : -1"
            @click="current = i"
          >
            {{ s.title }}
          </button>
        </div>
        <div class="texts">
          <p v-for="(s, i) in slides" :key="s.name" :class="{ on: i === current }" :aria-hidden="i !== current">{{ s.text }}</p>
        </div>
      </div>
      <div class="stage rv">
        <div
          v-for="(s, i) in slides"
          :id="`kb-ai-${s.name}`"
          :key="s.name"
          role="tabpanel"
          :aria-labelledby="`kb-ai-tab-${s.name}`"
          :tabindex="i === current ? 0 : undefined"
          :class="['alt' in s ? 'sx-win kb-mac' : 'board', { on: i === current }]"
          :aria-hidden="i !== current"
        >
          <KbShot v-if="'alt' in s" :name="s.name" :alt="s.alt" />
          <KbInboxBoard v-else />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* 分段按钮：浅色胶囊中的几个按钮，当前的一个衬白底 */
.tabs {
  display: flex;
  width: max-content;
  max-width: 100%;
  margin: 0 auto;
  padding: 4px;
  border-radius: 980px;
  background: color-mix(in srgb, var(--sx-text) 7%, transparent);
}

.tabs button {
  padding: 9px 22px;
  border-radius: 980px;
  color: var(--sx-text-2);
  font-size: 16px;
  font-weight: 500;
  white-space: nowrap;
  transition:
    background-color 0.3s var(--sx-ease),
    color 0.3s var(--sx-ease);
}

.tabs button.on {
  background: var(--sx-card);
  color: var(--sx-text);
}

/* 说明：四句叠在同一格，当前的一句显示 */
.texts {
  display: grid;
  max-width: 720px;
  margin: 20px auto 0;
  text-align: center;
}

.texts p {
  grid-area: 1 / 1;
  margin: 0;
  color: var(--sx-text-2);
  font-size: 19px;
  line-height: 1.6;
  opacity: 0;
  transition: opacity 0.4s var(--sx-ease);
}

.texts p.on {
  opacity: 1;
}

/* 示意：几张叠在一起，当前的一张淡入，其余淡出并略微缩小；收件箱的表比截图矮，上下居中 */
.stage {
  display: grid;
  align-items: center;
  max-width: 1200px;
  margin: 40px auto 0;
}

.stage > * {
  grid-area: 1 / 1;
  opacity: 0;
  transform: scale(0.98);
  transition:
    opacity 0.5s var(--sx-ease),
    transform 0.6s var(--sx-ease);
}

.stage > .on {
  opacity: 1;
  transform: none;
}

.stage > .board {
  width: min(100%, 920px);
  justify-self: center;
}

/* 手机：按钮缩小，换用手机截图（较高），限制宽度 */
@media (max-width: 760px) {
  .tabs button {
    padding: 8px 12px;
    font-size: 15px;
  }

  .texts p {
    font-size: 17px;
  }

  .stage {
    max-width: 360px;
    margin-top: 28px;
  }
}

/* 很窄的手机（≤ 400px）：按钮再收紧，四个放得下一行；仍放不下时可以横向滑动 */
@media (max-width: 400px) {
  .tabs {
    overflow-x: auto;
    scrollbar-width: none;
  }

  .tabs button {
    padding: 7px 8px;
    font-size: 14px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tabs button,
  .texts p,
  .stage > * {
    transition: none;
  }
}
</style>
