<script setup lang="ts">
import KbShot from '../visuals/KbShot.vue'

// 文件留在原来的文件夹里：左边是终端中 ls 列出的磁盘文件夹，右边是 Keepbay 中的同一个文件夹，静态并排显示；窄屏时上下排列
const names = 'IMG_20250104_100913 IMG_20250104_120959 IMG_20250111_100327 IMG_20250115_101359 IMG_20250115_142315 IMG_20250118_105237 IMG_20250118_131814 IMG_20250201_120553 IMG_20250201_181826 IMG_20250201_213203 IMG_20250208_130648 IMG_20250208_185428 IMG_20250222_190544 IMG_20250317_134345 IMG_20250317_162005 IMG_20250320_120413 IMG_20250320_161248 IMG_20250326_093836 IMG_20250326_141004 IMG_20250405_104250 IMG_20250405_111422 IMG_20250405_141423'.split(' ')
</script>

<template>
  <section class="sx-sec sx-alt wipe">
    <div class="sx-wrap">
      <div class="sx-head center rv">
        <h2 class="sx-title">文件留在<wbr />原来的文件夹里</h2>
        <p class="sx-lead">Keepbay 只读取文件并建立索引，不移动文件，也不改变目录结构。侧栏中是您已有的文件夹，名称和层级保持原样。用终端、NAS 的共享或同步程序改动了文件，Keepbay 会发现变化，页面随即更新，不用手动扫描。</p>
      </div>
      <div class="pair rv">
        <figure>
          <div class="sx-term" data-title="nas — ls">
            <div class="cmd"><b>$</b> ls /srv/nas/家庭相册/2025/日常</div>
            <div class="ls">
              <div v-for="n in names" :key="n">{{ n }}.jpg</div>
              <div class="more">……</div>
            </div>
          </div>
          <figcaption>磁盘上的文件夹</figcaption>
        </figure>
        <figure>
          <div class="sx-win kb-mac">
            <KbShot name="files" size="wide" alt="Keepbay 中的同一个文件夹：日常相册中的照片排成网格，左侧是文件夹列表" />
          </div>
          <figcaption>Keepbay 中的同一个文件夹</figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* 两栏等高：终端拉伸到与截图同高，两条说明在同一条线上 */
.pair {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 32px;
}

figure {
  display: flex;
  flex-direction: column;
  margin: 0;
}

figure > :first-child {
  flex: 1;
}

/* 两栏时行高只由截图决定：终端不参与计算高度（contain: size），拉伸到与截图同高，放不下的文件行藏在窗口底部 */
@media (min-width: 861px) {
  .sx-term {
    contain: size;
  }
}

.sx-term {
  word-break: normal;
  overflow-wrap: anywhere;
}

figcaption {
  margin-top: 16px;
  color: var(--sx-text-2);
  font-size: 17px;
  text-align: center;
}

.cmd {
  margin-bottom: 8px;
  color: #fff;
}

.cmd b {
  color: #6cc5bc;
  font-weight: 400;
}

.ls {
  columns: 2;
  column-gap: 24px;
  color: #d2d2d7;
}

.more {
  color: #8e8e93;
}

@media (max-width: 860px) {
  .pair {
    grid-template-columns: minmax(0, 1fr);
  }

  /* 窄屏只列前 8 个文件 */
  .ls > div:nth-child(n + 9):not(.more) {
    display: none;
  }
}

@media (max-width: 600px) {
  .ls {
    columns: 1;
  }
}
</style>
