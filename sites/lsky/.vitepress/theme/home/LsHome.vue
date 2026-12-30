<script setup lang="ts">
import { SxCta, SxFaq, SxPlans } from '@huohuastudio/theme/showcase'
import { useData } from 'vitepress'
import LsApi from './LsApi.vue'
import LsCards from './LsCards.vue'
import LsDeploy from './LsDeploy.vue'
import LsFacts from './LsFacts.vue'
import LsFeature from './LsFeature.vue'
import LsHero from './LsHero.vue'
import LsTabs from './LsTabs.vue'
import { BUY_URL, DEMO_URL } from './links'
import { useHomeText } from './text'

// Lsky Pro+ 官网首页：各版块按顺序排列，白底和浅灰底交替，静态图文。
// 只有首屏打开时依次淡入（LsHero 的 .sx-enter），其他版块滚动时直接显示，不做淡入（2026-12-24 用户定）。
// 中文首页（index.md）和英文首页（en/index.md）共用这套组件，各版块的文字按页面语言取自 text.ts；
// 价格和常见问题的数据在各自 index.md 的 frontmatter 中；插槽 faq（常见问题下的文档链接）写在 index.md 中，构建时检查坏链
const { frontmatter } = useData()
const t = useHomeText()
</script>

<template>
  <div class="sx ls-home">
    <LsHero />
    <LsFacts />
    <LsFeature gray shot="queue" v-bind="t.upload" />
    <LsFeature shot="share" v-bind="t.share" />
    <LsFeature gray shot="rule" v-bind="t.rule" />
    <LsCards v-bind="t.storage" />
    <LsCards gray v-bind="t.ai" />
    <LsFeature shot="pricing" v-bind="t.operate" />
    <LsTabs gray v-bind="t.moderation" />
    <LsApi />
    <LsTabs gray v-bind="t.ui" />
    <LsDeploy />

    <SxPlans :lead="t.pricing.lead" :plans="frontmatter.plans">
      <p v-html="t.pricing.note" />
    </SxPlans>

    <SxFaq :items="frontmatter.faq">
      <template #header><slot name="faq" /></template>
    </SxFaq>

    <SxCta
      :title="t.cta.title"
      :lead="t.cta.lead"
      :actions="[
        { text: t.buy, link: BUY_URL },
        { text: t.demo, link: DEMO_URL, theme: 'alt' },
      ]"
    >
      <p><span v-html="t.cta.credit" /></p>
    </SxCta>
  </div>
</template>

<style>
/* 各版块的内容区比共用的宽（1080 → 1200），截图按接近原尺寸显示。价格、常见问题和结尾仍用共用的宽度 */
.ls-home {
  --ls-wrap: 1200px;
  --ls-mac-bar: #e8e8ea;
}

.dark .ls-home {
  --ls-mac-bar: #2c2c2e;
}

.ls-home > section:not(#pricing, #faq, #start) .sx-wrap {
  max-width: calc(var(--ls-wrap) + 48px);
}

/* 浅色下的次要文字比共用主题的深一些（共用的 #86868b 在白底、浅灰底上对比度不够），与 Keepbay 官网相同 */
html:not(.dark) .ls-home {
  --sx-text-2: #56565b;
  --sx-text-3: #6e6e73;
}

/* 截图窗口加 1px 细线（2026-12-23 用户定：程序侧栏的底色与官网背景几乎一样，窗口边缘看不出来）。
   线画在盖住整个窗口的伪元素上（内阴影），跟随圆角、不占尺寸（截图按固定像素宽度截取，加 border 会缩小 2px 而发虚） */
.ls-home .ls-mac::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px var(--sx-line);
  pointer-events: none;
}

/* 宽屏的完整界面截图：顶部加 macOS 窗口的标题栏（红黄绿三个圆点），白色界面在浅底上也有明确的上沿 */
.ls-mac::before {
  content: '';
  display: block;
  height: 34px;
  background:
    radial-gradient(circle 6px at 20px 50%, #ff5f57 5.5px, transparent 6px),
    radial-gradient(circle 6px at 40px 50%, #febc2e 5.5px, transparent 6px),
    radial-gradient(circle 6px at 60px 50%, #28c840 5.5px, transparent 6px),
    var(--ls-mac-bar);
}

/* 窄屏时窗口中是程序的手机截图（LsShot）：不用 macOS 标题栏，改为手机外框（2026-12-24 用户定）。
   圆角机身，边框与标题栏同色，外沿仍是上面的 1px 细线；不画刘海、按键等细节 */
@media (max-width: 760px) {
  .ls-home .ls-mac {
    padding: 8px;
    border-radius: 44px;
    background: var(--ls-mac-bar);
  }

  .ls-home .ls-mac::before {
    display: none;
  }

  .ls-home .ls-mac img {
    border-radius: 36px;
  }
}

/* 价格卡片的间距（2026-12-23 用户在手机上看后定）：大号价格与说明之间留出明确间距；
   两张卡片的标题、价格、说明、列表、按钮之间用同一套间距，列表各项的上下内边距和行高相同 */
.ls-home #pricing .plan .price {
  margin-top: 16px;
}

/* 说明在视觉上是列表的第一行（12-24 用户指出与列表行距不一致）：字号、行高和到分隔线的距离与列表各项相同 */
.ls-home #pricing .plan .note {
  margin-top: 16px;
  min-height: 0;
  font-size: 16px;
  line-height: 1.5;
}

.ls-home #pricing .plan ul {
  margin: 12px 0 32px;
}

.ls-home #pricing .plan li {
  padding: 12px 0;
  line-height: 1.5;
}

/* 价格、常见问题的标题与其他版块一致，居中；常见问题改为单栏，问题列表在下方居中 */
.ls-home #pricing .sx-head,
.ls-home #pricing .after {
  margin-inline: auto;
  text-align: center;
}

.ls-home #faq .faq {
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
}

.ls-home #faq .faq > :first-child {
  text-align: center;
}

.ls-home #faq .faq > :last-child {
  width: 100%;
  max-width: 760px;
  margin-inline: auto;
}

/* 价格、常见问题、结尾下方的说明文字和链接与页脚一致（链接样式见 site.css）：14px 次要文字；
   行内链接的上下内边距不占版面，只把点击区域加高到 40px 以上 */
.ls-home #faq .header {
  color: var(--sx-text-3);
  font-size: 14px;
}

.ls-home :is(#pricing .after, #faq .header, #start .links) a {
  padding-block: 12px;
}

/* 截图下方的要点：四列，窄屏两列、手机一列 */
.ls-points {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 32px;
  margin-top: 56px;
}

.ls-points h3,
.ls-card h3,
.ls-list h3 {
  font-size: 19px;
  font-weight: 600;
  line-height: 1.4;
}

.ls-points p,
.ls-card p,
.ls-list p {
  margin: 8px 0 0;
  color: var(--sx-text-2);
  font-size: 16px;
}

@media (max-width: 960px) {
  .ls-points {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .ls-points {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    margin-top: 40px;
  }
}

/* 文字卡片 */
.ls-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: clamp(24px, 3vw, 36px);
  border-radius: 24px;
  background: var(--sx-card);
}

/* 并排的两栏，窄屏时上下排列 */
.ls-cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

@media (max-width: 860px) {
  .ls-cols {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
