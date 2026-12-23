<script setup lang="ts">
import { BUY_URL, DOCS_URL } from './links'
import LsWindow from './LsWindow.vue'

// 首屏：静态，标题、一句介绍、两个按钮、一张完整界面的截图（图库的时间线视图），打开时依次淡入（共用的 .sx-enter）。
// 浅灰底，与导航栏之间不留白：向上延伸到导航栏下面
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
        <a class="sx-btn ghost" :href="DOCS_URL">阅读文档</a>
      </div>
    </div>
    <div class="sx-wrap shot sx-enter d4">
      <LsWindow name="gallery" alt="Lsky Pro+ 的图库：左侧是导航和相册，右侧按月份分组的时间线排列图片" priority />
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
