<script setup lang="ts">
import KbShot from '../visuals/KbShot.vue'

// 了解亮点：六张卡片排成网格，每张是一个功能的截图和说明，静态显示
const items = [
  { name: 'viewer', title: '查看器', text: '照片、视频、PDF、Office 文档，直接在网页中预览。', alt: '查看器：显示京都伏见稻荷鸟居的照片' },
  { name: 'music', title: '音乐', text: '封面和滚动歌词，播完自动播放下一首。', alt: '音乐播放器正在播放，显示封面和滚动的歌词' },
  { name: 'video', title: '视频', text: '同名的字幕自动加载，TS、MKV 视频也能在线播放。', alt: '查看器中播放一段海边的视频' },
  { name: 'slides', title: '在线编辑', text: '接好 ONLYOFFICE 或 Collabora Online，多人同时编辑。', alt: '在查看器中用 ONLYOFFICE 编辑演示文稿' },
  { name: 'share', title: '分享页面', text: '对方不需要帐号，打开链接就能浏览和下载。', alt: '打开分享链接看到的相册，照片排成网格，可以下载' },
  { name: 'desk', title: 'AI 桌面', text: '用聊天的方式查资料，回答附上相关的文件。', alt: 'AI 桌面：问家里哪些电器还在保修期内，回答列出保修期限和对应的文件', badge: '专业版' },
] as const
</script>

<template>
  <section class="sx-sec sx-alt highlights">
    <div class="sx-wrap">
      <div class="sx-head center"><h2 class="sx-title">了解亮点</h2></div>
      <ul class="grid">
        <li v-for="item in items" :key="item.name" class="card">
          <div class="img"><KbShot :name="item.name" size="wide" :alt="item.alt" /></div>
          <h3>{{ item.title }}<span v-if="'badge' in item" class="sx-badge">{{ item.badge }}</span></h3>
          <p>{{ item.text }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  margin: 0;
  padding: 0 0 28px;
  overflow: hidden;
  border-radius: 24px;
  background: var(--sx-card);
}

/* 截图衬在掺品牌色的面板上（深色下面板与卡片同为深色） */
.img {
  padding: 20px 20px 0;
  background: var(--sx-panel);
}

.img :deep(img) {
  border-radius: 10px 10px 0 0;
}

h3 {
  margin: 24px 28px 0;
  font-size: 22px;
  line-height: 1.3;
  font-weight: 600;
}

h3 .sx-badge {
  vertical-align: 0.15em;
}

p {
  margin: 8px 28px 0;
  color: var(--sx-text-2);
  font-size: 17px;
  line-height: 1.6;
}

@media (max-width: 1024px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }

  h3 {
    margin-inline: 24px;
  }

  p {
    margin-inline: 24px;
  }
}
</style>
