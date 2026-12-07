<script setup lang="ts">
import KbShot from '../visuals/KbShot.vue'

// AI：三行图文，左右交替，每行一张完整界面的截图（窄屏换用手机截图）
const slides = [
  {
    name: 'desk',
    title: 'AI 桌面',
    text: '用聊天的方式查资料，回答附上相关的文件。例如问家里哪些电器还在保修期内，回答列出四件电器的保修期限，每一项都附上对应的文件。',
    alt: 'AI 桌面：问家里哪些电器还在保修期内，回答列出四件电器的保修期限和对应的文件',
  },
  {
    name: 'reminders',
    title: '日期提醒',
    text: '从证件、合同、保修卡中找出到期日。每条提醒附原文摘录，经您确认后按时提醒。',
    alt: '日期提醒：从发票、保单、保修卡中找出的到期日，每条附原文摘录',
  },
  {
    name: 'ai-calls',
    title: '调用记录',
    text: '每一次 AI 调用都有记录。本地处理的调用标明"未发送到云端"。',
    alt: 'AI 调用记录：语义搜索和按画面搜图都在本地处理，未发送到云端',
  },
] as const
</script>

<template>
  <section class="sx-sec sx-alt ai">
    <div class="sx-wrap">
      <div class="sx-head center">
        <h2 class="sx-title">AI 在您的设备上运行<span class="sx-badge">专业版</span></h2>
        <p class="sx-lead">语义搜索、按画面搜图、识别图片中的文字都有本地模型，照片不会发送到云端。</p>
      </div>
      <div v-for="(s, i) in slides" :key="s.name" class="kb-row" :class="{ flip: i % 2 === 1 }">
        <div class="kb-text">
          <h3 class="kb-h3">{{ s.title }}</h3>
          <p>{{ s.text }}</p>
        </div>
        <div class="sx-plate shot">
          <div class="sx-win"><KbShot :name="s.name" :alt="s.alt" /></div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* 窄屏的手机截图较高，限制宽度 */
@media (max-width: 760px) {
  .shot {
    max-width: 360px;
  }
}
</style>
