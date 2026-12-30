<script setup lang="ts">
import { BUY_URL, DEMO_URL } from './links'
import LsWindow from './LsWindow.vue'
import { useHomeText } from './text'

// 首屏：静态，标题、一句介绍、两个按钮、一张完整界面的截图（图库的时间线视图），打开时依次淡入（共用的 .sx-enter）。
// 浅灰底，与导航栏之间不留白：向上延伸到导航栏下面
const t = useHomeText()
</script>

<template>
  <section class="hero sx-alt">
    <div class="sx-wrap head">
      <h1 class="sx-display sx-phrase sx-enter d1">{{ t.hero.title }}</h1>
      <p class="sx-lead sx-enter d2">{{ t.hero.lead }}</p>
      <div class="sx-actions sx-enter d3">
        <a class="sx-btn primary" :href="BUY_URL">{{ t.buy }}</a>
        <a class="sx-btn ghost" :href="DEMO_URL">{{ t.demo }}</a>
      </div>
    </div>
    <div class="sx-wrap shot sx-enter d4">
      <LsWindow name="gallery" :alt="t.hero.alt" priority />
    </div>
  </section>
</template>

<style scoped>
.hero {
  margin-top: calc(-1 * var(--vp-nav-height));
  padding-block: calc(var(--vp-nav-height) + clamp(48px, 7vw, 96px)) clamp(80px, 9vw, 120px);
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
