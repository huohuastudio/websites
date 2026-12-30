<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'
import manifest from '../screenshots.json'

// 界面截图（public/screenshots/ 中由 scripts/screenshots.mjs 生成，尺寸见 screenshots.json）：浅色、深色各一张，按网站当前的主题显示其中一张。
// 有手机截图（mobile）时，≤760px 换用程序手机布局的截图（<名称>-mobile-<主题>.webp），由 <picture> 按宽度挑选，只下载用到的一张。
// 两种主题都渲染出来，服务端渲染与客户端一致；隐藏的那张懒加载，不会下载。priority 用于首屏：浅色那张立即加载（全站默认浅色）
// 英文页面用英文界面的截图（清单中的 <名称>-en，文件 <名称>-en-<主题>.webp），清单中没有时用中文的
const props = defineProps<{ name: keyof typeof manifest; alt: string; priority?: boolean }>()
const { lang } = useData()

type Shot = { width: number; height: number; v: string; mobile?: { width: number; height: number } }
const name = computed(() => {
  const en = `${props.name}-en`
  return lang.value.startsWith('en') && en in manifest ? (en as keyof typeof manifest) : props.name
})
const shot = computed<Shot>(() => manifest[name.value])

// v 是截图文件的摘要：lsky.pro 的 CDN 按地址长期缓存图片，重截后地址随 v 改变
const file = (suffix: string, scheme: string) => withBase(`/screenshots/${name.value}${suffix}-${scheme}.webp?v=${shot.value.v}`)
</script>

<template>
  <picture v-for="scheme in ['light', 'dark']" :key="scheme" :class="`ls-shot ls-shot-${scheme}`">
    <source
      v-if="shot.mobile"
      media="(max-width: 760px)"
      :srcset="file('-mobile', scheme)"
      :width="shot.mobile.width"
      :height="shot.mobile.height"
    />
    <img
      :src="file('', scheme)"
      :width="shot.width"
      :height="shot.height"
      :alt="alt"
      :loading="priority && scheme === 'light' ? 'eager' : 'lazy'"
      :fetchpriority="priority && scheme === 'light' ? 'high' : undefined"
    />
  </picture>
</template>

<style>
/* 不用 scoped：要按 <html> 上的 dark 类选择。<picture> 本身不占位，图片按容器宽度显示 */
.ls-shot {
  display: contents;
}

.ls-shot img {
  display: block;
  width: 100%;
  height: auto;
}

:root.dark .ls-shot-light,
:root:not(.dark) .ls-shot-dark {
  display: none;
}
</style>
