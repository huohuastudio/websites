<script setup lang="ts">
import KbShot from '../visuals/KbShot.vue'
import { links } from './links'

// 首屏：标题、一句介绍、两个按钮、一张完整界面的截图，静态显示。
// 宽屏放电脑截图，两侧各一台手机；窄屏（≤760px）只放手机截图，外面是手机的设备边框
</script>

<template>
  <section class="hero kb-hero">
    <div class="sx-wrap head">
      <h1 class="sx-display">自部署的私有云盘</h1>
      <p class="sx-lead">装在您自己的服务器或 NAS 上，供您和家人使用。文件留在原来的文件夹里，AI 默认在您自己的设备上运行。</p>
      <div class="sx-actions">
        <a class="sx-btn primary" :href="links.download">下载安装</a>
        <a class="sx-btn ghost" :href="links.demo">在线演示</a>
      </div>
    </div>
    <div class="rig">
      <div class="sx-plate win">
        <div class="sx-win">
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
.hero {
  padding-block: clamp(48px, 7vw, 96px) clamp(80px, 9vw, 120px);
  overflow-x: clip;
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

/* 窄屏：只放一张手机截图，底板换成手机的设备边框。多一层 .rig，免得与共用的 .sx-plate 规则比先后 */
@media (max-width: 760px) {
  .hero {
    padding-top: 32px;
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
/* 手机设备边框的颜色。不用 scoped：要按 <html> 上的 dark 类选择；深色下略亮，在黑底上也看得出边框 */
.kb-hero {
  --kb-bezel: #1d1d1f;
}

.dark .kb-hero {
  --kb-bezel: #2c2c2e;
}
</style>
