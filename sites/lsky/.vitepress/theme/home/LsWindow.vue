<script setup lang="ts">
import type manifest from '../screenshots.json'
import LsShot from './LsShot.vue'

// 完整界面的截图：圆角窗口，顶部是 macOS 的红黄绿标题栏。
// 白底版块中衬在共用的截图底板（.sx-plate，浅色下为掺品牌色的面板色）上；浅灰底版块中直接放（样式见 LsHome）。
// 窄屏（≤760px）时完整界面缩得太小，看不清文字：截图固定按 0.75 倍显示，窗口改为 4:3，只露出下面 focus 指定的局部，
// 点击窗口在新标签页中打开当前主题的原图。宽屏不变
const props = defineProps<{ name: keyof typeof manifest; alt: string; priority?: boolean }>()

// 窄屏时露出的局部：在 1440 × 900 的界面坐标中，局部左上角的位置（局部在 390 宽的手机上约为 456 × 342）
const focus: Record<keyof typeof manifest, [number, number]> = {
  gallery: [224, 60], // 工具栏的「时间线」、日期标题和第一排照片
  queue: [984, 558], // 右下角的上传队列
  share: [0, 50], // 分享标题、作者和第一排照片
  rule: [700, 70], // 规则的步骤卡片
  pricing: [470, 250], // 显示活动价和剩余时间的套餐
  overview: [440, 120], // 需要处理的事项和第一行指标
  users: [460, 130], // 表头和前几行用户
  tickets: [480, 60], // 工单标题和对话
  viewer: [984, 30], // 信息栏的名称、标签、相册和链接
  album: [224, 10], // 相册标题、说明和前几张照片
  explore: [224, 60], // 最新、热门、精选和分类标签
  appearance: [760, 70], // 主题区的模式、主题色等设置
}

/** 打开窗口中正在显示的那张截图（浅色或深色） */
function openFull(event: MouseEvent) {
  const win = (event.currentTarget as HTMLElement).parentElement!
  const img = [...win.querySelectorAll('img')].find((el) => el.offsetParent !== null)
  if (img) window.open(img.currentSrc || img.src, '_blank', 'noopener')
}
</script>

<template>
  <div class="sx-plate">
    <div class="sx-win ls-mac">
      <div class="crop" :style="{ '--x': focus[props.name][0], '--y': focus[props.name][1] }">
        <LsShot :name="name" :alt="alt" :priority="priority" />
      </div>
      <button type="button" class="full" aria-label="查看完整截图" @click="openFull">
        <span>查看完整截图</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.crop :deep(img) {
  width: 100%;
  height: auto;
}

.full {
  display: none;
}

@media (max-width: 760px) {
  /* 截图宽 1080px（1440 的 0.75 倍），按 focus 定位；窗口比截图宽时（接近 760px）不留空：左、上最多移到截图的右、下边对齐 */
  .crop {
    position: relative;
    aspect-ratio: 4 / 3;
    overflow: hidden;
  }

  .crop :deep(img) {
    position: absolute;
    left: max(calc(var(--x) * -0.75px), calc(100% - 1080px));
    top: max(calc(var(--y) * -0.75px), calc(100% - 675px));
    width: 1080px;
    max-width: none;
  }

  .full {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: flex-end;
    justify-content: flex-end;
    padding: 12px;
    cursor: zoom-in;
  }

  .full span {
    padding: 6px 12px;
    border-radius: 999px;
    background: rgb(0 0 0 / 0.6);
    color: #fff;
    font-size: 13px;
    line-height: 1.4;
  }
}
</style>
