<script setup lang="ts">
// 收件箱整理的示意（AI 一节中用）：收件箱中的三个文件、各自的目标文件夹和所用的规则，排成三行；最后是整理完成的提示
const moves = [
  { type: 'PDF', name: '2026-03 洗衣机发票.pdf', folder: '家庭文档/票据', rule: '规则：名称包含"发票"' },
  { type: 'JPG', name: 'IMG_20260314_101522.jpg', folder: '家庭相册/2026/03', rule: '规则：图片，按年和月分子文件夹' },
  { type: 'PDF', name: '车险保单-续保.pdf', folder: '家庭文档/保险', rule: 'AI 建议，经您确认后移动' },
]
</script>

<template>
  <div class="board" role="img" aria-label="收件箱中的三个文件按规则或 AI 的建议移到各自的文件夹，下方提示已整理 3 个文件，可以撤销">
    <div class="cols" aria-hidden="true">
      <span>收件箱中的文件</span>
      <span>移到</span>
    </div>
    <div v-for="m in moves" :key="m.name" class="move" aria-hidden="true">
      <div class="file"><b>{{ m.type }}</b><span>{{ m.name }}</span></div>
      <svg class="arrow" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M4 12h15M13 6l6 6-6 6" />
      </svg>
      <div class="dest">
        <strong>{{ m.folder }}</strong>
        <small>{{ m.rule }}</small>
      </div>
    </div>
    <div class="undo" aria-hidden="true">已整理 3 个文件<span>撤销</span></div>
  </div>
</template>

<style scoped>
.board {
  padding: 28px 32px 32px;
  border-radius: 28px;
  background: var(--sx-card);
}

.cols,
.move {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 40px minmax(0, 1fr);
  gap: 16px;
  align-items: center;
}

.cols {
  padding-bottom: 12px;
  color: var(--sx-text-2);
  font-size: 15px;
  font-weight: 600;
}

.cols span:last-child {
  grid-column: 3;
}

.move {
  padding: 16px 0;
  border-top: 1px solid var(--sx-line);
}

.file {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 12px 16px;
  border-radius: 12px;
  background: var(--sx-card-in);
  font-size: 17px;
}

.file span {
  min-width: 0;
  overflow-wrap: anywhere;
}

.file b {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 36px;
  border-radius: 5px;
  background: var(--sx-card);
  color: var(--sx-text-2);
  font-size: 10px;
  font-weight: 600;
}

.arrow {
  justify-self: center;
  color: var(--sx-text-3);
}

.dest strong {
  display: block;
  font-size: 18px;
  font-weight: 600;
}

.dest small {
  display: block;
  margin-top: 2px;
  color: var(--sx-text-2);
  font-size: 16px;
}

.undo {
  display: flex;
  align-items: center;
  gap: 16px;
  width: max-content;
  margin: 24px auto 0;
  padding: 12px 14px 12px 22px;
  border-radius: 980px;
  background: var(--sx-text);
  color: var(--sx-bg);
  font-size: 16px;
}

.undo span {
  padding: 6px 14px;
  border-radius: 980px;
  background: color-mix(in srgb, var(--sx-bg) 18%, transparent);
}

/* 手机：文件和目标文件夹上下排列，箭头朝下 */
@media (max-width: 640px) {
  .board {
    padding: 20px;
  }

  .cols {
    display: none;
  }

  .move {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  .cols + .move {
    border-top: 0;
  }

  .arrow {
    transform: rotate(90deg);
  }
}
</style>
