<script setup lang="ts">
import KbShot from '../visuals/KbShot.vue'

// 搜索：两行图文。拼音首字母配一个静态的搜索框和结果，按画面搜照片配搜索结果的截图；下面列出全部搜索方式和所属版本
const kinds = [
  { text: '文件名，支持拼音', plan: '免费版' },
  { text: '文档全文：Word、Excel、PowerPoint、PDF', plan: '免费版' },
  { text: '标签和智能文件夹', plan: '免费版' },
  { text: '按意思搜文档', plan: '专业版' },
  { text: '按画面搜照片', plan: '专业版' },
  { text: '搜照片里的文字', plan: '专业版' },
]
</script>

<template>
  <section class="sx-sec sx-alt find">
    <div class="sx-wrap">
      <div class="kb-row">
        <div class="kb-text">
          <h2 class="sx-title kb-h">输入拼音首字母</h2>
          <p>文件名支持拼音，全拼和首字母都可以。输入 ht 就能找到"合同"，匹配的汉字会标出来。有文字层的文档还可以搜全文。</p>
        </div>
        <div class="box" role="img" aria-label="在搜索框中输入 ht，找到劳动合同.pdf 和房屋租赁合同.docx">
          <div class="field" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="8.5" cy="8.5" r="6" />
              <path d="M13 13l5 5" />
            </svg>
            <span>ht</span>
          </div>
          <div class="hit" aria-hidden="true"><span>劳动<mark>合同</mark>.pdf</span><small>林海的工作/合同</small></div>
          <div class="hit" aria-hidden="true"><span>房屋租赁<mark>合同</mark>.docx</span><small>家庭文档/房屋</small></div>
        </div>
      </div>
      <div class="kb-row flip">
        <div class="kb-text">
          <h2 class="sx-title kb-h">按画面搜照片<span class="sx-badge">专业版</span></h2>
          <p>描述照片里有什么，就能找到对应的照片。模型在您的设备上运行，照片不会发送到云端。</p>
          <p>在查看器中打开其中一张，下方的缩略图条列出全部结果。</p>
        </div>
        <div class="shot">
          <KbShot name="search" alt="搜索“京都的寺庙”，只看图片，找到京都相册中的照片，每项标明画面相符" />
        </div>
      </div>
      <div class="kinds">
        <h3>全部搜索方式</h3>
        <ul>
          <li v-for="k in kinds" :key="k.text">{{ k.text }}<span>{{ k.plan }}</span></li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.box {
  padding: 24px;
  border-radius: 24px;
  background: var(--sx-card);
}

.field {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 60px;
  margin-bottom: 8px;
  padding: 14px 20px;
  border-radius: 14px;
  background: var(--sx-card-in);
  font-size: 20px;
}

.field svg {
  flex: none;
  color: var(--sx-text-3);
}

.hit {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 16px;
  padding: 16px 6px;
  font-size: 18px;
}

.hit + .hit {
  border-top: 1px solid var(--sx-line);
}

.hit small {
  color: var(--sx-text-2);
  font-size: 16px;
}

.hit mark {
  padding: 0 1px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--sx-link) 22%, transparent);
  color: inherit;
}

/* 搜索结果的截图（1200 × 1290），按原比例显示，最宽 600px */
.shot {
  max-width: 600px;
  overflow: hidden;
  border-radius: 24px;
  background: var(--sx-card);
}

.kinds {
  margin-top: clamp(72px, 9vw, 120px);
}

.kinds h3 {
  font-size: 24px;
  font-weight: 600;
}

.kinds ul {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 40px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.kinds li {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--sx-line);
  font-size: 18px;
}

.kinds li span {
  flex: none;
  color: var(--sx-text-2);
  font-size: 16px;
}

@media (max-width: 860px) {
  .kinds ul {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
