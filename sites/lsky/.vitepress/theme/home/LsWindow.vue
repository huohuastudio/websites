<script setup lang="ts">
import type manifest from '../screenshots.json'
import LsShot from './LsShot.vue'

// 完整界面的截图：圆角窗口，顶部是 macOS 的红黄绿标题栏。
// 白底版块中衬在共用的截图底板（.sx-plate，浅色下为掺品牌色的面板色）上；浅灰底版块中直接放（样式见 LsHome）。
// 窄屏（≤760px）时 LsShot 换用程序手机布局的截图，窗口改为手机外框（样式见 LsHome），最宽 400px、居中：
// 完整界面缩到手机宽度看不清文字，手机截图放大又太长
defineProps<{ name: keyof typeof manifest; alt: string; priority?: boolean }>()
</script>

<template>
  <div class="sx-plate">
    <div class="sx-win ls-mac">
      <LsShot :name="name" :alt="alt" :priority="priority" />
    </div>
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
