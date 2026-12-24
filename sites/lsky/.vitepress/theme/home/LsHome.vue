<script setup lang="ts">
import { prefersReducedMotion, SxCta, SxFaq, SxPlans } from '@huohuastudio/theme/showcase'
import { useData } from 'vitepress'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import LsApi from './LsApi.vue'
import LsCards from './LsCards.vue'
import LsDeploy from './LsDeploy.vue'
import LsFacts from './LsFacts.vue'
import LsFeature from './LsFeature.vue'
import LsHero from './LsHero.vue'
import LsTabs from './LsTabs.vue'
import { BUY_URL, DEMO_URL, PRODUCT_URL } from './links'

// Lsky Pro+ 官网首页：各版块按顺序排列，白底和浅灰底交替，静态图文为主（与 Keepbay 首页 W34 的做法相同）。
// 价格和常见问题的数据在 index.md 的 frontmatter 中；插槽 faq（常见问题下的文档链接）写在 index.md 中，构建时检查坏链
const { frontmatter } = useData()

// 滚动到时淡入上移：标了 rv 的元素进入视口时显示一次，之后不再变化。
// 挂载时已在视口中或已滚过的直接显示；减少动态效果时不做。
// 用 data 属性而不是 class 标记状态：这些元素的 class 由 Vue 管理，重新渲染时会被覆盖。
// 与 Keepbay 的 KbHome 相同，第三个站点也用时再提到共用主题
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
  <div ref="root" class="sx ls-home">
    <LsHero />
    <LsFacts />

    <LsFeature
      gray
      title="上传，然后复制链接"
      lead="拖拽、粘贴、选择文件或填写网址上传。一批图片上传完成后，按需要的格式复制这一批的链接。"
      shot="queue"
      alt="图库中的上传队列：三张图片已上传完成，每张都可以复制链接"
      :points="[
        { title: '上传', text: '大文件分片上传，网络中断后从断点继续。上传时可以按次选择存储和相册。' },
        { title: '复制链接', text: 'URL、Markdown、HTML、BBCode，或按自己的模板生成，例如带尺寸和替代文字的 img 标签。' },
        { title: '图库', text: '时间线和方格两种视图，按格式、标签、上传或拍摄日期筛选。删除的图片先进入最近删除。' },
        { title: '搜索', text: '名称、描述、标签和图中的文字都可以搜索。相同或相似的图片在上传时提示。' },
      ]"
    />

    <LsFeature
      title="相册与分享"
      lead="把图片整理进相册，或者设置规则自动归入。分享相册或选中的图片时，可以加访问码和有效期。"
      shot="share"
      alt="未登录的访客打开的分享页，按网格显示分享的照片"
      :points="[
        { title: '相册', text: '手动整理，也可以设为智能相册，按标签、格式、上传时间、拍摄时间或图片分类自动归入。' },
        { title: '分享', text: '分享页不需要登录。分享撤销或过期后无法再打开，访问次数在分享列表中可以看到。' },
        { title: '打包下载', text: '选中的图片或整个相册打包下载，完成后保留 24 小时。' },
        { title: '图片广场', text: '开启后，用户可以把图片或相册公开到广场和个人主页，登录用户可以点赞，访客可以举报。' },
      ]"
    />

    <LsFeature
      gray
      title="图片处理"
      lead="每个存储可以选择一条处理规则，上传的图片按规则缩放、裁剪、加水印和转换格式。"
      shot="rule"
      alt="处理规则「商品图」：缩放、文字水印、清除元数据和输出格式四个步骤"
      :points="[
        { title: '处理规则', text: '缩放、裁剪、按 EXIF 方向自动旋转、文字或图片水印、输出格式和质量、清除 EXIF 和定位信息。' },
        { title: '预设尺寸', text: '缩略图在上传时生成，其他尺寸在第一次访问时生成并保存，图片链接可以指定预设的尺寸。' },
        { title: '格式', text: '上传 JPEG、PNG、WebP、AVIF、GIF、HEIC、BMP、TIFF、SVG、ICO，处理后输出 JPEG、PNG、WebP 或 AVIF。' },
        { title: '替换与重新处理', text: '替换图片时链接不变。保留原图的存储，修改规则后可以重新处理已有的图片。' },
      ]"
    />

    <LsCards
      title="存储与分发"
      lead="图片可以存在本地或对象存储中。一个站点可以同时使用多个存储，按角色组分配。"
      :chips="['本地', 'Amazon S3 及兼容服务', '阿里云 OSS', '腾讯云 COS', '七牛云', '又拍云', '多吉云', 'SFTP', 'FTP', 'WebDAV']"
      :cards="[
        { title: '访问方式', text: '直链、由程序转发或签名链接。程序转发的图片可以设置防盗链，并按天统计请求数和流量。' },
        { title: '分发域名和 CDN', text: '一个存储可以有多个访问地址，用户复制链接时选择。删除或替换图片后，通过 Cloudflare、阿里云、腾讯云、七牛云刷新 CDN 缓存。' },
        { title: '存储迁移', text: '把一个存储的图片迁移到另一个存储，逐张复制、校验后切换，可以暂停和继续。' },
        { title: '数据库备份', text: '按计划备份数据库，保存到数据目录或非直链的存储，保留最近若干份。' },
      ]"
    />

    <LsCards
      gray
      title="AI"
      lead="连接 OpenAI 兼容接口，或 OpenAI、Anthropic、Google Gemini、xAI 的原生接口。每种功能分别选择模型和开关，使用次数按角色组限定。"
      :cards="[
        { title: '标签和描述', text: '生成标签和图片描述，确认后写入。描述可以作为替代文字。' },
        { title: '文件名', text: '按内容生成有意义的名称，替代 IMG_1234、截屏这类文件名。' },
        { title: '文字识别', text: '识别图中的文字，可以复制，也可以被搜索到。截图中有手机号、密钥一类的信息时提示。' },
        { title: '图片分类', text: '分为截图、文档、照片、插画等类别，可以作为智能相册的条件。' },
        { title: '润色和去背景', text: '结果另存为新图片，不覆盖原图，并标记为 AI 生成。' },
        { title: '对话式管理', text: '用自然语言整理图片，例如把上周的截图放进工作相册。执行前列出要做的操作，由您确认。' },
      ]"
    />

    <LsFeature
      title="对外运营图床站点"
      lead="开放注册后，用户按角色组获得容量和上传限制，也可以购买套餐。自用的站点不开启注册和支付即可。"
      shot="pricing"
      alt="站点的公开定价页：两个会员套餐的年付价格，其中一个显示活动价和剩余时间"
      :points="[
        { title: '注册与安全', text: '邮箱或手机验证码注册，人机验证，两步验证和通行密钥，GitHub、Google 和彩虹聚合登录。' },
        { title: '角色组', text: '按角色组设定容量、单文件大小、每日上传数，以及可用的存储和分发域名。' },
        { title: '套餐与订阅', text: '会员套餐和容量包按时长定价。升级按剩余金额折算，支持首购价、活动价和免费试用。' },
        { title: '支付和优惠', text: '支付宝、微信支付、银联、易支付、Stripe、PayPal。优惠券、兑换码和邀请奖励，订单可以退款和打印收据。' },
      ]"
    />

    <LsTabs
      gray
      title="审核与运营"
      lead="上传的图片可以交给阿里云、腾讯云、百度、自建的 NsfwJS 等审核服务或大模型审核，按角色组或存储选择方式。屏蔽的图片记入感知哈希黑名单，相似的图片再次上传时直接拒绝。"
      :tabs="[
        { label: '运营看板', shot: 'overview', alt: '运营看板：待处理事项，以及近 12 个月的新增用户、收入、订阅等指标', text: '待审核图片、待回复工单、待处理举报一目了然。新增用户、上传数、存储用量、收入、付费用户、续费和流失订阅，按 7 天到 12 个月查看。' },
        { label: '用户', shot: 'users', alt: '管理端的用户列表：用户名、角色组、容量和状态', text: '按角色组和状态筛选用户，调整容量，封禁用户和 IP。客服可以以用户的身份登录排查问题，期间的操作记入审计日志。' },
        { label: '工单', shot: 'tickets', alt: '管理端的工单详情：用户与客服的对话记录', text: '用户在控制台提交工单，访客通过举报反馈侵权和违规内容。公告、群发和通知模板也在管理中维护。' },
      ]"
    />

    <LsApi />

    <LsTabs
      gray
      title="界面一览"
      lead="浅色和深色外观，主题色、字号、密度等可以按用户分别设置。"
      :tabs="[
        { label: '查看器', shot: 'viewer', alt: '图片查看器：大图，宽屏下右侧是信息栏', text: '查看器中显示图片的尺寸、格式、拍摄信息和链接，可以编辑名称、描述和标签。' },
        { label: '相册', shot: 'album', alt: '相册「自然风光」中的照片', text: '相册中的图片按网格排列，可以设置封面，分享整个相册。' },
        { label: '图片广场', shot: 'explore', alt: '图片广场：按最新、热门、精选浏览公开的图片', text: '公开的图片按最新、热门和精选浏览，按标签筛选。' },
        { label: '外观设置', shot: 'appearance', alt: '个人设置中的外观页：浅色或深色、主题色、字号和密度', text: '每个用户可以选择浅色或深色、主题色、字号和密度。存储、处理规则、AI、支付等系统设置也在「设置」中。' },
      ]"
    />

    <LsDeploy
      :points="[
        { title: '一个程序文件', text: '界面和图片编解码库都已编译在内，不需要 PHP、单独的 Web 服务器或图片处理扩展。' },
        { title: '数据库', text: '默认使用 SQLite，不需要另外安装。用户量大或多台服务器时，可以使用 MySQL、MariaDB 或 PostgreSQL。' },
        { title: '运行环境', text: 'x86_64 或 arm64 的 Linux。由 Nginx、Caddy 等反向代理提供 HTTPS。服务器安装 heif-dec 后可以处理 HEIC 图片，没有时原样保存。' },
      ]"
    />

    <SxPlans lead="只有一个版本，包含全部功能。一次付费，永久使用，之后的版本免费升级。" :plans="frontmatter.plans">
      <p>授权为数字商品，付款后即交付，不支持退款。购买和管理授权在<a :href="PRODUCT_URL">授权中心</a>。</p>
    </SxPlans>

    <SxFaq :items="frontmatter.faq">
      <template #header><slot name="faq" /></template>
    </SxFaq>

    <SxCta
      title="开始使用 Lsky Pro+"
      lead="购买授权后，下载程序并按文档完成部署。"
      :actions="[
        { text: '购买授权', link: BUY_URL },
        { text: '查看演示', link: DEMO_URL, theme: 'alt' },
      ]"
    >
      <p><span>截图中的照片来自<a href="https://commons.wikimedia.org/">维基共享资源</a>，以 CC0 授权发布。</span></p>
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

/* 浅灰底版块中，白色界面的截图直接放在浅灰底上，不用底板（LsWindow 中的 .sx-plate 只在白底版块中起作用） */
.ls-home .sx-alt .sx-plate {
  padding: 0;
  border-radius: 0;
  background: none;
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

/* 滚动到时淡入上移（见上方脚本）。紧挨着的第二个元素晚一点出现 */
.ls-home [data-rv] {
  transition:
    opacity 0.8s var(--sx-ease),
    transform 0.8s var(--sx-ease);
}

.ls-home [data-rv=''] {
  opacity: 0;
  transform: translateY(40px);
}

.ls-home [data-rv] + [data-rv] {
  transition-delay: 0.12s;
}

@media (prefers-reduced-motion: reduce) {
  .ls-home [data-rv] {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
