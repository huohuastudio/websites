<script setup lang="ts">
import { BUY_URL, DEMO_URL } from './links'
import LsWindow from './LsWindow.vue'

// 首屏：标题、一句介绍、两个按钮、一张完整界面的截图（图库的时间线视图），打开时依次淡入（共用的 .sx-enter）。
// 浅灰底，与导航栏之间不留白：向上延伸到导航栏下面。
// 背景铺满整个首屏（含导航栏下面）：两个上角各一团很淡的冷色，四周隐约的点阵底纹（中间和文字区域淡出），
// 截图底边向上、向两侧晕开品牌色的光晕
</script>

<template>
  <section class="hero sx-alt">
    <div class="sx-wrap head">
      <h1 class="sx-display sx-phrase sx-enter d1">自部署的图床程序</h1>
      <p class="sx-lead sx-enter d2">
        上传图片，得到可以直接引用的链接，并对图片做整理、处理和分享。可以给自己和团队使用，也可以对外运营图床站点。一个程序文件即可部署，图片和数据都在您自己的服务器上。
      </p>
      <div class="sx-actions sx-enter d3">
        <a class="sx-btn primary" :href="BUY_URL">购买授权</a>
        <a class="sx-btn ghost" :href="DEMO_URL">查看演示</a>
      </div>
    </div>
    <div class="sx-wrap shot sx-enter d4">
      <LsWindow name="gallery" alt="Lsky Pro+ 的图库：图片按日期分组，排成时间线" priority />
    </div>
  </section>
</template>

<style scoped>
.hero {
  /* 底部留白：光晕在这里渐隐，到首屏底边为零 */
  --pb: clamp(80px, 9vw, 120px);
  /* 光晕的颜色：品牌色掺饱和的青色，比品牌色本身亮，在浅灰底上不发灰 */
  --glow: color-mix(in srgb, var(--vp-c-brand-1) 30%, #1ec0f0);
  --glow-1: color-mix(in srgb, var(--glow) 55%, transparent);
  --glow-2: color-mix(in srgb, #1ec0f0 38%, transparent);
  /* 两个上角：左上品牌青，右上偏蓝紫的冷色 */
  --corner-l: color-mix(in srgb, var(--glow) 32%, transparent);
  --corner-r: color-mix(in srgb, #6f86f5 26%, transparent);
  --dot: rgba(0, 0, 0, 0.14);
  position: relative;
  isolation: isolate;
  margin-top: calc(-1 * var(--vp-nav-height));
  padding-block: calc(var(--vp-nav-height) + clamp(48px, 7vw, 96px)) var(--pb);
}

.dark .hero {
  --glow-1: color-mix(in srgb, var(--glow) 55%, transparent);
  --glow-2: color-mix(in srgb, #1ec0f0 34%, transparent);
  --corner-l: color-mix(in srgb, var(--glow) 28%, transparent);
  --corner-r: color-mix(in srgb, #6f86f5 26%, transparent);
  --dot: rgba(255, 255, 255, 0.13);
}

/* 背景两层，都铺满首屏、在内容下面：
   ::before 是颜色——两个上角的淡色和截图底边的光晕，光晕中心在截图底边，底部留白中渐隐，首屏底边处为零；
   ::after 是点阵底纹，用遮罩在中间和文字区域淡出、往下逐渐消失，只在四周和上角隐约可见 */
.hero::before,
.hero::after {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0;
  pointer-events: none;
}

.hero::before {
  background:
    radial-gradient(clamp(320px, 46vw, 760px) clamp(280px, 34vw, 560px) at 0 0, var(--corner-l), transparent),
    radial-gradient(clamp(320px, 46vw, 760px) clamp(280px, 34vw, 560px) at 100% 0, var(--corner-r), transparent),
    radial-gradient(clamp(200px, 24vw, 420px) clamp(420px, 44vw, 680px) at 4% calc(100% - var(--pb)), var(--glow-2), transparent),
    radial-gradient(clamp(200px, 24vw, 420px) clamp(420px, 44vw, 680px) at 96% calc(100% - var(--pb)), var(--glow-2), transparent),
    radial-gradient(clamp(420px, 80vw, 1400px) clamp(520px, 56vw, 820px) at 50% calc(100% - var(--pb)), var(--glow-1), color-mix(in srgb, var(--glow-1) 45%, transparent) 50%, transparent);
  -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - var(--pb)), transparent);
  mask-image: linear-gradient(to bottom, #000 calc(100% - var(--pb)), transparent);
}

.hero::after {
  --mask:
    radial-gradient(clamp(260px, 38vw, 620px) clamp(300px, 30vw, 460px) at 50% clamp(260px, 26vw, 400px), transparent 40%, #000),
    linear-gradient(to bottom, #000 25%, transparent 70%);
  background: radial-gradient(circle, var(--dot) 1px, transparent 1.5px) 0 0 / 24px 24px;
  -webkit-mask-image: var(--mask);
  -webkit-mask-composite: source-in;
  mask-image: var(--mask);
  mask-composite: intersect;
}

.head {
  text-align: center;
}

.sx-lead {
  max-width: 720px;
  margin: 24px auto 32px;
}

.sx-actions {
  justify-content: center;
}

.shot {
  margin-top: clamp(48px, 6vw, 72px);
}

/* 介绍文字各行等长，避免末行只剩一两个字（宽屏下三行自然断开，不需要） */
@media (max-width: 1100px) {
  .sx-lead {
    text-wrap: balance;
  }
}

@media (max-width: 760px) {
  .hero {
    padding-top: calc(var(--vp-nav-height) + 32px);
  }
}
</style>

<style>
/* 页面在顶部时导航栏透明，与首屏的浅灰底连成一片；离开顶部后恢复默认颜色 */
@media (min-width: 60rem) {
  :root:has(.ls-home) .VPNavBar.home.top {
    background-color: transparent;
  }
}
</style>
