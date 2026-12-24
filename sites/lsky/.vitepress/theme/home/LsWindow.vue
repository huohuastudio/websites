<script setup lang="ts">
import type manifest from '../screenshots.json'
import LsShot from './LsShot.vue'

// 完整界面的截图：圆角窗口，顶部是 macOS 的红黄绿标题栏，外沿 1px 细线（样式见 LsHome）。
// 窗口直接放在版块的底色上，不衬底板（2026-12-24 用户定：截图已有边框，不再套一层背景卡片）。
// 窄屏（≤760px）时 LsShot 换用程序手机布局的截图，窗口改为手机外框（样式见 LsHome），最宽 400px、居中：
// 完整界面缩到手机宽度看不清文字，手机截图放大又太长
defineProps<{ name: keyof typeof manifest; alt: string; priority?: boolean }>()
</script>

<template>
  <div class="sx-win ls-mac">
    <LsShot :name="name" :alt="alt" :priority="priority" />
  </div>
</template>

<style scoped>
@media (max-width: 760px) {
  .ls-mac {
    max-width: 400px;
    margin-inline: auto;
  }
}
</style>
