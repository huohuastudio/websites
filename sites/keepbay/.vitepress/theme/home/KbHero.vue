<script setup lang="ts">
import { clamp01 } from '@huohuastudio/theme/showcase'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import KbShot from '../visuals/KbShot.vue'
import { links } from './links'

// 首屏：标题、一句介绍、两个按钮、一张完整界面的截图，打开时依次淡入（共用的 .sx-enter）。
// 宽屏放电脑截图，两侧各一台手机；窄屏（≤760px）只放手机截图，外面是手机的设备边框。
// 背景：浅色底上四团模糊的彩色柔光（青、蓝、紫、浅橙），各自缓慢漂移（减少动态效果时不动）。首屏向上延伸到导航栏下面，
// 页面在顶部时导航栏透明，与首屏是同一块底色；往下滚动时首屏底色淡成页面底色，
// 导航栏的背景从首屏的颜色过渡到默认的颜色（进度写在 <html> 的 --kb-hero-p 上，0 为顶部，1 为已淡完，样式见文末）
// 首屏淡完（滚过首屏高度的 0.6）后柔光的动画暂停（data-gone，样式见下），滚回来时继续
const root = ref<HTMLElement>()
let frame = 0
// 淡完所需的滚动距离：只在挂载和窗口大小变化时量，滚动时不读布局
let fadeLength = 1
let last = ''

function update() {
  frame = 0
  const p = clamp01(scrollY / fadeLength).toFixed(3)
  if (p === last) return
  last = p
  document.documentElement.style.setProperty('--kb-hero-p', p)
  root.value!.toggleAttribute('data-gone', p === '1.000')
}

function onScroll() {
  frame ||= requestAnimationFrame(update)
}

function onResize() {
  fadeLength = root.value!.offsetHeight * 0.6
  onScroll()
}

onMounted(() => {
  onResize()
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', onResize, { passive: true })
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  removeEventListener('scroll', onScroll)
  removeEventListener('resize', onResize)
  document.documentElement.style.removeProperty('--kb-hero-p')
})
</script>

<template>
  <section ref="root" class="hero kb-hero">
    <div class="bg" aria-hidden="true"><i /><i /><i /><i /></div>
    <div class="sx-wrap head">
      <h1 class="sx-display sx-enter d1">自部署的私有云盘</h1>
      <p class="sx-lead sx-enter d2">装在您自己的服务器或 NAS 上，供您和家人使用。文件留在原来的文件夹里，AI 默认在您自己的设备上运行。</p>
      <div class="sx-actions sx-enter d3">
        <a class="sx-btn primary" :href="links.download">免费下载</a>
        <a class="sx-btn ghost" :href="links.demo">在线演示</a>
      </div>
    </div>
    <div class="rig sx-enter d4">
      <div class="win">
        <div class="sx-win kb-mac">
          <KbShot name="files" alt="Keepbay 的文件页面：日常相册中的照片按原比例排成网格" />
        </div>
      </div>
      <div class="phone l"><KbShot name="photos" size="mobile" alt="手机上的照片时间线" /></div>
      <div class="phone r"><KbShot name="share" size="mobile" alt="手机上打开的分享页面" /></div>
    </div>
    <p class="note">电脑和手机的浏览器都能使用，不用另装 App。</p>
  </section>
</template>

<style scoped>
/* 向上延伸到导航栏下面，上边距加回导航栏的高度 */
.hero {
  position: relative;
  isolation: isolate;
  margin-top: calc(-1 * var(--vp-nav-height));
  padding-block: calc(var(--vp-nav-height) + clamp(48px, 7vw, 96px)) clamp(80px, 9vw, 120px);
  overflow-x: clip;
}

/* 背景层：底色和四团彩色柔光，随滚动淡出（--kb-hero-p 未写入时按顶部处理） */
.bg {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  background: var(--kb-hero-bg);
  opacity: calc(1 - var(--kb-hero-p, 0));
}

/* 柔光：放射渐变画出边缘柔和的色块，再整体模糊，几团颜色相互晕开 */
.bg i {
  position: absolute;
  width: max(52vw, 520px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--c), transparent);
  filter: blur(40px);
  animation: kb-drift-a 26s ease-in-out infinite alternate;
}

.bg i:nth-child(1) {
  --c: var(--kb-glow-1);
  top: -30%;
  left: -14%;
}

.bg i:nth-child(2) {
  --c: var(--kb-glow-2);
  top: -24%;
  right: -12%;
  animation-name: kb-drift-b;
  animation-duration: 30s;
}

.bg i:nth-child(3) {
  --c: var(--kb-glow-3);
  bottom: -32%;
  left: 14%;
  animation-name: kb-drift-b;
  animation-duration: 34s;
  animation-delay: -10s;
}

.bg i:nth-child(4) {
  --c: var(--kb-glow-4);
  right: 4%;
  bottom: -38%;
  animation-duration: 28s;
  animation-delay: -6s;
}

@keyframes kb-drift-a {
  to {
    transform: translate(14vw, 8vh) scale(1.15);
  }
}

@keyframes kb-drift-b {
  to {
    transform: translate(-12vw, 10vh) scale(1.1);
  }
}

[data-gone] .bg i {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .bg i {
    animation: none;
  }
}

.head {
  text-align: center;
}

.sx-lead {
  max-width: 640px;
  margin: 24px auto 32px;
}

.sx-actions {
  justify-content: center;
}

/* 手机向两侧伸出截图约 9%，截图宽度留出这部分 */
.rig {
  position: relative;
  width: min(1080px, 80vw);
  margin: clamp(48px, 6vw, 72px) auto 0;
}

/* 手机：深色的设备边框（颜色见文末不带 scoped 的样式），宽度含边框 */
.phone {
  position: absolute;
  bottom: -7%;
  width: 22%;
  padding: 7px;
  border-radius: 38px;
  background: var(--kb-bezel);
}

.phone :deep(img) {
  aspect-ratio: 1170 / 2100;
  object-fit: cover;
  border-radius: 31px;
}

.phone.l {
  left: -9%;
}

.phone.r {
  right: -9%;
}

.note {
  margin: clamp(64px, 8vw, 96px) 0 0;
  padding-inline: 24px;
  text-align: center;
  color: var(--sx-text-2);
  font-size: 19px;
}

/* 窄屏：只放一张手机截图，外面加手机的设备边框 */
@media (max-width: 760px) {
  .hero {
    padding-top: calc(var(--vp-nav-height) + 32px);
  }

  .rig {
    width: 100%;
    margin-top: 48px;
    padding-inline: 24px;
  }

  .rig .win {
    max-width: 300px;
    margin: 0 auto;
    padding: 7px;
    border-radius: 38px;
    background: var(--kb-bezel);
  }

  .win .sx-win {
    border-radius: 31px;
  }

  /* 手机截图不加窗口标题栏 */
  .win .kb-mac::before {
    display: none;
  }

  .phone {
    display: none;
  }

  .note {
    margin-top: 40px;
    font-size: 17px;
  }
}
</style>

<style>
/* 背景和手机设备边框的颜色。不用 scoped：导航栏也要用首屏的底色，按 <html> 上是否有首屏（:has）和 dark 类选择。
   深色下设备边框略亮，在黑底上也看得出 */
:root:has(.kb-hero) {
  --kb-bezel: #1d1d1f;
  --kb-hero-bg: #f4f6f8;
  --kb-glow-1: color-mix(in srgb, var(--vp-c-brand-3) 55%, transparent);
  --kb-glow-2: rgba(120, 160, 255, 0.5);
  --kb-glow-3: rgba(180, 150, 255, 0.42);
  --kb-glow-4: rgba(255, 186, 150, 0.45);
}

:root.dark:has(.kb-hero) {
  --kb-bezel: #2c2c2e;
  --kb-hero-bg: #000;
  --kb-glow-1: color-mix(in srgb, var(--vp-c-brand-3) 32%, transparent);
  --kb-glow-2: rgba(90, 130, 255, 0.28);
  --kb-glow-3: rgba(150, 110, 255, 0.24);
  --kb-glow-4: rgba(255, 150, 110, 0.18);
}

/* 导航栏（宽屏时固定在顶部）：滚动离开顶部后，背景从首屏的底色（半透明，带模糊）过渡到默认的颜色，
   首屏淡完（--kb-hero-p 为 1）时与其他页面一致；分隔线随之出现。窄屏时导航栏随页面滚走，保持透明 */
@media (min-width: 60rem) {
  :root:has(.kb-hero) .VPNavBar.home:not(.top)::before {
    background-color: color-mix(
      in srgb,
      var(--vp-nav-bg-color) calc(var(--kb-hero-p, 1) * 100%),
      color-mix(in srgb, var(--kb-hero-bg) 80%, transparent)
    );
    backdrop-filter: saturate(180%) blur(20px);
  }

  :root:has(.kb-hero) .VPNavBar.home:not(.top) .divider-line {
    opacity: var(--kb-hero-p, 1);
  }
}
</style>
