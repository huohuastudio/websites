<script setup lang="ts">
import KbShot from '../visuals/KbShot.vue'

// 在网页中直接打开：支持的格式按类别列出，下面是五种格式在查看器中的截图，静态显示
const groups = [
  { name: '照片', items: 'JPEG、PNG、HEIC、WebP、AVIF、GIF、TIFF、SVG、实况照片' },
  { name: '相机 RAW', items: '索尼 ARW、尼康 NEF、佳能 CR2 和 CR3、富士 RAF、松下 RW2、奥林巴斯 ORF、DNG' },
  { name: '视频', items: 'MP4、MOV、WebM、TS、M2TS、MTS；字幕支持 SRT、VTT、ASS、SSA' },
  { name: '音乐', items: 'MP3、AAC、FLAC、WAV、OGG、Opus，以及 LRC 歌词' },
  { name: '文档', items: 'PDF、Word .docx、Excel .xlsx、.xls、.ods、CSV、TSV、PowerPoint' },
  { name: '文本和压缩包', items: 'Markdown、JSON、XML 等文本和代码（语法高亮）；zip、tar.gz、7z、rar 不解压即可查看' },
]

const cards = [
  { name: 'format-sheet', caption: 'Excel 表格' },
  { name: 'format-doc', caption: 'Word 文档' },
  { name: 'format-raw', caption: '照片和相机 RAW' },
  { name: 'format-video', caption: '视频' },
  { name: 'format-photos', caption: '照片时间线' },
] as const
</script>

<template>
  <section class="sx-sec formats">
    <div class="sx-wrap">
      <div class="sx-head center">
        <h2 class="sx-title">在网页中直接打开</h2>
        <p class="sx-lead">预览都在浏览器里完成，服务器上无需另外安装 Office 或转换程序。</p>
      </div>
      <dl class="groups">
        <div v-for="g in groups" :key="g.name">
          <dt>{{ g.name }}</dt>
          <dd>{{ g.items }}</dd>
        </div>
      </dl>
      <ul class="cards">
        <li v-for="card in cards" :key="card.name">
          <div class="sx-plate">
            <div class="sx-win"><KbShot :name="card.name" :alt="`查看器中打开的${card.caption}`" /></div>
          </div>
          <p>{{ card.caption }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.groups {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px 40px;
  margin: 0 0 72px;
}

dt {
  font-size: 19px;
  font-weight: 600;
}

dd {
  margin: 6px 0 0;
  color: var(--sx-text-2);
  font-size: 17px;
  line-height: 1.6;
}

/* 截图：第一行三张，第二行两张 */
.cards {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 40px 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cards li {
  grid-column: span 2;
}

.cards li:nth-child(n + 4) {
  grid-column: span 3;
}

.cards .sx-plate {
  --sx-plate-pad: 16px;
  border-radius: 20px;
}

.cards .sx-win {
  border-radius: 8px;
}

.cards p {
  margin: 14px 0 0;
  font-size: 17px;
  text-align: center;
}

@media (max-width: 960px) {
  .groups {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cards li,
  .cards li:nth-child(n + 4) {
    grid-column: auto;
  }

  .cards li:last-child {
    grid-column: 1 / -1;
  }
}

@media (max-width: 640px) {
  .groups {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    margin-bottom: 56px;
  }

  .cards {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
