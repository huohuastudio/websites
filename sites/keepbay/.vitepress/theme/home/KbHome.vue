<script setup lang="ts">
import { SxCta, SxFaq, SxPlans } from '@huohuastudio/theme/showcase'
import { useData } from 'vitepress'
import KbAi from './KbAi.vue'
import KbFind from './KbFind.vue'
import KbFormats from './KbFormats.vue'
import KbFree from './KbFree.vue'
import KbHero from './KbHero.vue'
import KbHighlights from './KbHighlights.vue'
import KbInbox from './KbInbox.vue'
import KbLit from './KbLit.vue'
import KbNotify from './KbNotify.vue'
import KbPeople from './KbPeople.vue'
import KbPrivacy from './KbPrivacy.vue'
import KbRemote from './KbRemote.vue'
import KbScrub from './KbScrub.vue'
import KbSetup from './KbSetup.vue'
import KbVision from './KbVision.vue'
import KbWipe from './KbWipe.vue'
import { links } from './links'

// Keepbay 官网首页：各版块按顺序排列；价格和常见问题的数据在 index.md 的 frontmatter 中
const { frontmatter } = useData()
</script>

<template>
  <div class="sx kb-home">
    <KbHero />
    <KbHighlights />
    <KbWipe />
    <KbScrub />
    <KbFormats />
    <KbFind />
    <KbPeople />
    <KbLit />
    <KbPrivacy />
    <KbFree />
    <KbAi />
    <KbInbox />
    <KbRemote />
    <KbNotify />
    <KbSetup />
    <KbVision />
    <SxPlans
      lead="免费版是一个完整的私有云盘，不限文件夹和文件数量。专业版加上本地 AI、远程文件夹，成员不限。"
      :plans="frontmatter.plans"
      :rows="frontmatter.pricing.rows"
    >
      <p>专业版一次购买、永久使用，含 1 年更新；之后可以续费一年更新（¥79），不续费也可以继续使用，安全修复始终免费。专业版将在 1.0.0 正式版发布时开始销售。</p>
    </SxPlans>
    <SxFaq :items="frontmatter.faq">
      <template #header>
        <p>更多问题见文档中的<a href="./docs/faq">常见问题</a>，或在 <a href="https://github.com/huohuastudio/keepbay-releases/issues">GitHub</a> 上提交 Issue。</p>
      </template>
    </SxFaq>
    <SxCta
      title="先在演示站看看"
      lead="用帐号 demo 或 family 登录，密码 keepbay-demo。演示站每小时恢复一次，可以随意操作。"
      :actions="[
        { text: '打开演示站', link: links.demo },
        { text: '下载安装', link: links.download, theme: 'alt' },
      ]"
    />
  </div>
</template>

<style>
/* Keepbay 首页各版块的内容区比共用的宽（1080 → 1296），卡片和截图按 1.2 倍放大。价格、常见问题和结尾仍用共用的宽度。
   --kb-wrap 也供各版块按内容区算外侧留白 */
.kb-home {
  --kb-wrap: 1296px;
}

.kb-home > section:not(#pricing, #faq, #start) .sx-wrap {
  max-width: var(--kb-wrap);
}

/* 浅色下的次要文字比共用主题的深一些：共用的 #86868b 在白底、浅灰底上对比度只有 3.3～3.6，读起来费力。
   深色下沿用共用主题的值（.dark .sx 的优先级更高） */
html:not(.dark) .kb-home {
  --sx-text-2: #56565b;
  --sx-text-3: #6e6e73;
}

/* 价格下方的说明：与正文同色，字号不小于 16px */
.kb-home #pricing .after {
  color: var(--sx-text-2);
  font-size: 16px;
}

/*
 * 图文行：左边文字、右边配图，.flip 时左右对调；同一版块中的几行上下排列。
 * 窄屏（≤ 860px）时文字在上、配图在下
 */
.kb-row {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 72px;
  align-items: center;
}

.kb-row.flip > :first-child {
  order: 2;
}

.kb-row + .kb-row {
  margin-top: clamp(72px, 9vw, 120px);
}

/* 图文行中的标题：版块只有一行时用 h2（.kb-h），有几行时用 h3（.kb-h3） */
.kb-home .kb-h {
  font-size: clamp(32px, 3.6vw, 44px);
}

.kb-home .kb-h3 {
  font-size: clamp(26px, 2.6vw, 34px);
  line-height: 1.2;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.kb-text p {
  margin: 16px 0 0;
  color: var(--sx-text-2);
  font-size: 19px;
  line-height: 1.65;
}

@media (max-width: 860px) {
  .kb-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 32px;
  }

  .kb-row.flip > :first-child {
    order: 0;
  }

  .kb-text p {
    font-size: 17px;
  }
}
</style>
