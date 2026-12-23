<script setup lang="ts">
import type manifest from '../screenshots.json'
import { BUY_URL, DOCS_URL } from './links'
import LsShot from './LsShot.vue'

// 首屏：静态，标题、一句介绍、两个按钮，下面是界面截图和照片的瀑布流，打开时依次淡入（共用的 .sx-enter）。
// 浅灰底，与导航栏之间不留白：向上延伸到导航栏下面。
// 瀑布流固定四列，各列起点错开；区域限高，底部渐隐。窄一些时只显示前三列，手机上只显示前两列，
// 所以前两列都要有截图和照片。照片来自维基共享资源（CC0，来源见 scripts/photos.md），宽 640
type Tile =
  | { shot: keyof typeof manifest; alt: string }
  | { photo: string; width: number; height: number }

const columns: Tile[][] = [
  [
    { photo: 'lighthouse', width: 640, height: 968 },
    { shot: 'photos', alt: 'Lsky Pro+ 的图库：左侧是导航和相册，右侧按方格排列图片' },
    { photo: 'cat', width: 640, height: 427 },
  ],
  [
    { shot: 'viewer', alt: '图片查看器：大图和右侧的信息栏' },
    { photo: 'autumn', width: 640, height: 427 },
    { photo: 'munich', width: 640, height: 865 },
  ],
  [
    { photo: 'town', width: 640, height: 960 },
    { shot: 'share', alt: '访客打开的分享页，按网格显示分享的照片' },
    { photo: 'bay', width: 640, height: 391 },
  ],
  [
    { shot: 'album', alt: '相册中的照片' },
    { photo: 'sailboat', width: 640, height: 509 },
    { photo: 'castle', width: 640, height: 410 },
    { photo: 'dog', width: 640, height: 546 },
  ],
]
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
    <div class="sx-wrap sx-enter d4">
      <div class="wall">
        <div v-for="(column, i) in columns" :key="i" class="col">
          <template v-for="tile in column" :key="'shot' in tile ? tile.shot : tile.photo">
            <div v-if="'shot' in tile" class="sx-win">
              <LsShot :name="tile.shot" :alt="tile.alt" />
            </div>
            <img v-else class="photo" :src="`/photos/${tile.photo}.webp`" :width="tile.width" :height="tile.height" alt="" />
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  margin-top: calc(-1 * var(--vp-nav-height));
  padding-block: calc(var(--vp-nav-height) + clamp(48px, 7vw, 96px)) clamp(56px, 6vw, 80px);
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

/* 瀑布流：限高，超出部分裁掉，底部渐隐到版块底色 */
.wall {
  --gap: clamp(10px, 1.4vw, 16px);
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: start;
  gap: var(--gap);
  height: clamp(440px, 50vw, 640px);
  margin-top: clamp(48px, 6vw, 72px);
  overflow: hidden;
  mask-image: linear-gradient(to bottom, #000 72%, transparent);
}

.col {
  display: flex;
  flex-direction: column;
  gap: var(--gap);
}

/* 各列起点错开，不排成整齐的一行 */
.col:nth-child(2) {
  margin-top: 56px;
}

.col:nth-child(3) {
  margin-top: 20px;
}

.col:nth-child(4) {
  margin-top: 88px;
}

.sx-win {
  border-radius: 12px;
}

.photo {
  width: 100%;
  height: auto;
  border-radius: 12px;
}

@media (max-width: 1024px) {
  .wall {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .col:nth-child(4) {
    display: none;
  }
}

@media (max-width: 760px) {
  .hero {
    padding-top: calc(var(--vp-nav-height) + 32px);
  }
}

@media (max-width: 640px) {
  .wall {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    height: 480px;
  }

  .col:nth-child(2) {
    margin-top: 40px;
  }

  .col:nth-child(3) {
    display: none;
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
