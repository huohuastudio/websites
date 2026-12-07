<script setup lang="ts">
import { prefersReducedMotion, SxCta, SxFaq, SxPlans } from '@huohuastudio/theme/showcase'
import { useData } from 'vitepress'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import KbAi from './KbAi.vue'
import KbFind from './KbFind.vue'
import KbFree from './KbFree.vue'
import KbHero from './KbHero.vue'
import KbHighlights from './KbHighlights.vue'
import KbLit from './KbLit.vue'
import KbNotify from './KbNotify.vue'
import KbPeople from './KbPeople.vue'
import KbPrivacy from './KbPrivacy.vue'
import KbRemote from './KbRemote.vue'
import KbSetup from './KbSetup.vue'
import KbVision from './KbVision.vue'
import KbWipe from './KbWipe.vue'
import { links } from './links'

// Keepbay 官网首页：各版块按顺序排列；价格和常见问题的数据在 index.md 的 frontmatter 中
const { frontmatter } = useData()

// 滚动到时淡入上移：标了 rv 的元素进入视口时显示一次，之后不再变化。
// 挂载时已在视口中或已滚过的直接显示，免得闪一下；减少动态效果时不做。
// 用 data 属性而不是 class 标记状态：这些元素的 class 由 Vue 管理，重新渲染时会被覆盖
const root = ref<HTMLElement>()
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (prefersReducedMotion()) return
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        ;(e.target as HTMLElement).dataset.rv = 'in'
        observer!.unobserve(e.target)
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  )
  for (const el of root.value!.querySelectorAll<HTMLElement>('.rv')) {
    const seen = el.getBoundingClientRect().top < innerHeight
    el.dataset.rv = seen ? 'in' : ''
    if (!seen) observer.observe(el)
  }
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="sx kb-home">
    <KbHero />
    <KbHighlights />
    <KbWipe />
    <KbRemote />
    <KbFind />
    <KbPeople />
    <KbNotify />
    <KbLit />
    <KbPrivacy />
    <KbAi />
    <KbVision />
    <KbFree />
    <SxPlans
      lead="免费版是一个完整的私有云盘，不限文件夹和文件数量。专业版加上本地 AI、远程文件夹，成员不限。"
      :plans="frontmatter.plans"
      :rows="frontmatter.pricing.rows"
    >
      <p>专业版一次购买、永久使用，含 1 年更新；之后可以续费一年更新（¥79），不续费也可以继续使用，安全修复始终免费。专业版将在 1.0.0 正式版发布时开始销售。</p>
    </SxPlans>
    <KbSetup />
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

/* 完整界面的截图加 macOS 窗口的标题栏（红黄绿三个圆点），与终端（.sx-term）一致，白色界面在浅底上也有明确的上沿。
   手机截图、卡片中的截图和局部图不加 */
.kb-mac::before {
  content: '';
  display: block;
  height: 34px;
  background:
    radial-gradient(circle 6px at 20px 50%, #ff5f57 5.5px, transparent 6px),
    radial-gradient(circle 6px at 40px 50%, #febc2e 5.5px, transparent 6px),
    radial-gradient(circle 6px at 60px 50%, #28c840 5.5px, transparent 6px),
    var(--kb-mac-bar);
}

.kb-home {
  --kb-mac-bar: #e8e8ea;
}

.dark .kb-home {
  --kb-mac-bar: #2c2c2e;
}

@media (max-width: 640px) {
  .kb-mac::before {
    height: 24px;
    background:
      radial-gradient(circle 4.5px at 14px 50%, #ff5f57 4px, transparent 4.5px),
      radial-gradient(circle 4.5px at 28px 50%, #febc2e 4px, transparent 4.5px),
      radial-gradient(circle 4.5px at 42px 50%, #28c840 4px, transparent 4.5px),
      var(--kb-mac-bar);
  }
}

/* 滚动到时淡入上移（见上方脚本）。紧挨着的第二个元素晚一点出现，并排的卡片、AI 的列表和示意依次出现 */
.kb-home [data-rv] {
  transition:
    opacity 0.8s var(--sx-ease),
    transform 0.8s var(--sx-ease);
}

.kb-home [data-rv=''] {
  opacity: 0;
  transform: translateY(40px);
}

.kb-home [data-rv] + [data-rv] {
  transition-delay: 0.12s;
}

/* 页面打开后才开启减少动态效果时，还没显示的直接显示 */
@media (prefers-reduced-motion: reduce) {
  .kb-home [data-rv] {
    opacity: 1;
    transform: none;
    transition: none;
  }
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

/* 卡片中的标题 */
.kb-home .kb-h3 {
  font-size: clamp(26px, 2.6vw, 34px);
  line-height: 1.2;
  font-weight: 600;
  letter-spacing: -0.02em;
}

/*
 * 并排的两张卡片：文字在上、示意（.kb-vis）在下，示意贴卡片底部，两张卡片等高。
 * 卡片是 --sx-card（白底版块中为浅灰），白色界面的截图放在上面分得清。窄屏（≤ 860px）时上下排列
 */
.kb-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.kb-card {
  --kb-card-pad: clamp(28px, 3.4vw, 44px);
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: var(--kb-card-pad);
  overflow: hidden;
  border-radius: 28px;
  background: var(--sx-card);
}

.kb-card > p {
  margin: 12px 0 0;
  color: var(--sx-text-2);
  font-size: 18px;
  line-height: 1.65;
}

.kb-card > p:last-of-type {
  margin-bottom: 32px;
}

.kb-card > .kb-vis {
  margin-top: auto;
}

/* 下沿渐隐的截图贴到卡片底边 */
.kb-card > .kb-vis.sx-fade-b {
  margin-bottom: calc(-1 * var(--kb-card-pad));
}

@media (max-width: 860px) {
  .kb-cards {
    grid-template-columns: minmax(0, 1fr);
  }

  .kb-card > p {
    font-size: 17px;
  }
}
</style>
