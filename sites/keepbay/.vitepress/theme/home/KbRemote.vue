<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { buildIso } from './remote/iso'

// 远程存储也是文件夹：等距视角的电路板，左侧存储模组经中心的 Keepbay 芯片连到右侧的文件夹，
// 走线上的亮段、文件小方块、指示灯等自动循环。插图在挂载后由 remote/iso.ts 画出；离开视口时暂停，减少动态效果时只画静止的图。
// 窄屏时插图裁到模组所在的范围、隐藏标注，下面改用文件夹列表说明对应关系
const folders = [
  ['家庭相册', '本机磁盘'],
  ['家庭文档', 'NAS'],
  ['照片备份', 'Cloudflare R2'],
  ['工作资料', '坚果云（WebDAV）'],
  ['网站备份', 'VPS（SFTP）'],
]

// 宽屏显示整张图；窄屏只取模组所在的范围（去掉标注后的外接框），图形放大一些
const VIEW = { wide: '-580 -345 1160 680', narrow: '-440 -285 920 590' }

const host = ref<HTMLElement>()
let cleanup: (() => void) | undefined
let mqNarrow: MediaQueryList | undefined
let mqReduce: MediaQueryList | undefined

function fit(svg: SVGSVGElement) {
  svg.setAttribute('viewBox', mqNarrow!.matches ? VIEW.narrow : VIEW.wide)
}

function mount() {
  cleanup?.()
  const el = host.value!
  const fig = buildIso(el, mqReduce!.matches)
  fit(fig.svg)
  const { anims, start, stop } = fig
  let io: IntersectionObserver | undefined
  if (start && stop) {
    let running = true
    start()
    io = new IntersectionObserver(
      ([e]) => {
        const on = e.isIntersecting
        if (on === running) return
        running = on
        for (const a of anims) on ? a.play() : a.pause()
        on ? start() : stop()
      },
      { rootMargin: '80px' },
    )
    io.observe(el)
  }
  const onNarrow = () => fit(fig.svg)
  mqNarrow!.addEventListener('change', onNarrow)
  cleanup = () => {
    mqNarrow!.removeEventListener('change', onNarrow)
    io?.disconnect()
    stop?.()
    for (const a of anims) a.cancel()
    fig.svg.remove()
    cleanup = undefined
  }
}

// 插图在版块接近视口（上下各一屏以内）时才生成，不占用首页加载时的主线程；之前由 .rz-fig 的宽高比占位
let lazy: IntersectionObserver | undefined

onMounted(() => {
  mqNarrow = matchMedia('(max-width: 760px)')
  mqReduce = matchMedia('(prefers-reduced-motion: reduce)')
  lazy = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return
      lazy!.disconnect()
      lazy = undefined
      // 页面打开后切换减少动态效果时，重新画一遍（静止或带动画）
      mqReduce!.addEventListener('change', mount)
      mount()
    },
    { rootMargin: '100% 0px' },
  )
  lazy.observe(host.value!)
})

onBeforeUnmount(() => {
  lazy?.disconnect()
  mqReduce?.removeEventListener('change', mount)
  cleanup?.()
})
</script>

<template>
  <section class="sx-sec sx-alt">
    <div class="sx-wrap">
      <div class="sx-head center">
        <h2 class="sx-title">远程存储也是文件夹<span class="sx-badge">专业版</span></h2>
        <p class="sx-lead">对象存储、WebDAV、能用 SSH 登录的服务器，添加后和本机的文件夹一样浏览、预览、搜索和分享。</p>
      </div>
      <div
        ref="host"
        class="rz-fig"
        role="img"
        aria-label="示意图：本机磁盘、NAS、S3 兼容存储、WebDAV 和 SFTP 经 Keepbay 连到各自的文件夹"
      />
      <div class="tree">
        <div v-for="[name, where] in folders" :key="name">{{ name }}<small>{{ where }}</small></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* 窄屏时插图下面的文件夹列表 */
.tree {
  display: none;
  max-width: 520px;
  margin: 8px auto 0;
  padding: 10px 22px;
  border-radius: 20px;
  background: var(--sx-card);
  font-size: 16px;
}

.tree div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--sx-line);
}

.tree div:last-child {
  border: 0;
}

.tree small {
  color: var(--sx-text-3);
  font-size: 14px;
  text-align: right;
}

@media (max-width: 760px) {
  .tree {
    display: block;
  }
}
</style>

<style>
/* 插图在挂载后用脚本生成，不带 scoped 属性，样式用 .rz-fig 限定范围。深色跟随站点的 .dark 类 */
.rz-fig {
  --rz-accent: var(--sx-link);
  --rz-grid: rgba(0, 0, 0, 0.055);
  --rz-board: rgba(0, 0, 0, 0.14);
  --rz-trace: #cdd1d7;
  /* 版块是浅灰底，模组顶面比原型（白底上的 #f4f5f7）略亮，保持与背景的差别 */
  --rz-ft: #fbfbfc;
  --rz-fx: #e6e8ec;
  --rz-fy: #d8dbe0;
  --rz-edge: #bfc4cb;
  --rz-slot: #c9cdd3;
  --rz-detail: #9aa1ab;
  --rz-label: #7b828c;
  --rz-label-2: #a3a9b1;
  --rz-k-top: #2a8a83;
  --rz-k-x: #1d6b66;
  --rz-k-y: #14504c;
  --rz-k-flash: #5fb3ab;
  --rz-k-logo: #d6efeb;
  --rz-pin: #b3b9c1;
  --rz-pulse-o: 0.72;
  --rz-file-o: 0.78;
  --rz-pulse: var(--rz-accent);
  --rz-sweep: rgba(29, 107, 102, 0.16);
  --rz-mono: ui-monospace, 'SF Mono', Menlo, monospace;
  max-width: 1100px;
  margin: 0 auto;
  /* 挂载前占住高度，避免布局跳动 */
  aspect-ratio: 1160 / 680;
  /* 边缘渐隐到背景 */
  -webkit-mask-image: radial-gradient(ellipse 62% 64% at 50% 50%, #000 62%, transparent 100%);
  mask-image: radial-gradient(ellipse 62% 64% at 50% 50%, #000 62%, transparent 100%);
}

.dark .rz-fig {
  --rz-grid: rgba(255, 255, 255, 0.045);
  --rz-board: rgba(255, 255, 255, 0.12);
  --rz-trace: #2f3338;
  --rz-ft: #24272b;
  --rz-fx: #1b1d21;
  --rz-fy: #141619;
  --rz-edge: #3a3f46;
  --rz-slot: #0d0e10;
  --rz-detail: #5d646d;
  --rz-label: #6f7680;
  --rz-label-2: #4c525a;
  --rz-k-top: #8fd6ce;
  --rz-k-x: #6cc5bc;
  --rz-k-y: #45958d;
  --rz-k-flash: #c4eee9;
  --rz-k-logo: #2a6c66;
  --rz-pin: #4a5058;
  --rz-pulse-o: 1;
  --rz-file-o: 1;
  --rz-pulse: #8fd6ce;
  --rz-sweep: rgba(108, 197, 188, 0.09);
}

.rz-fig svg {
  display: block;
  width: 100%;
  height: 100%;
}

.rz-fig .grid { stroke: var(--rz-grid); stroke-width: 0.6; fill: none; }
.rz-fig .board { stroke: var(--rz-board); stroke-width: 0.8; fill: none; }
.rz-fig .tr { stroke: var(--rz-trace); stroke-width: 0.9; fill: none; stroke-linejoin: round; }
.rz-fig .tr.hi { stroke: var(--rz-accent); opacity: 0.55; }
.rz-fig .pad { fill: var(--rz-trace); }
.rz-fig .ft, .rz-fig .fx, .rz-fig .fy, .rz-fig .sl { stroke: var(--rz-edge); stroke-width: 0.6; stroke-linejoin: round; }
.rz-fig .ft { fill: var(--rz-ft); }
.rz-fig .fx { fill: var(--rz-fx); }
.rz-fig .fy { fill: var(--rz-fy); }
.rz-fig .sl { fill: var(--rz-slot); }
.rz-fig .ln { stroke: var(--rz-edge); stroke-width: 0.6; fill: none; }
.rz-fig .dt { fill: var(--rz-detail); }
.rz-fig .kt, .rz-fig .kx, .rz-fig .ky { stroke: none; }
.rz-fig .kt { fill: var(--rz-k-top); }
.rz-fig .kx { fill: var(--rz-k-x); }
.rz-fig .ky { fill: var(--rz-k-y); }
.rz-fig .kedge { fill: none; stroke: var(--rz-k-y); stroke-width: 0.6; stroke-linejoin: round; }
.rz-fig .flash { fill: var(--rz-k-flash); opacity: 0; }
.rz-fig .ftflash { fill: var(--rz-accent); opacity: 0; }
.rz-fig .orbit { fill: none; stroke: var(--rz-accent); stroke-width: 1.1; stroke-linejoin: round; opacity: 0; }
.rz-fig .pulse { fill: none; stroke: var(--rz-pulse); stroke-opacity: var(--rz-pulse-o); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.rz-fig .led { fill: var(--rz-accent); opacity: 0; }
.rz-fig .scan { stroke: var(--rz-k-flash); stroke-width: 1.1; stroke-linecap: round; opacity: 0; }
.rz-fig .sweep line { stroke: var(--rz-sweep); stroke-width: 1; }
.rz-fig .sweep { opacity: 0; }
.rz-fig .tick { fill: none; stroke: var(--rz-detail); stroke-width: 1.6; }
.rz-fig .tick.hi { stroke: var(--rz-accent); }
.rz-fig .file { opacity: 0; }
.rz-fig .file > * { fill-opacity: var(--rz-file-o); }
.rz-fig .klogo { fill: var(--rz-k-logo); }
.rz-fig .klogo-s { fill: none; stroke: var(--rz-k-logo); stroke-width: 2.2; stroke-linecap: round; }
.rz-fig .pin { fill: var(--rz-pin); }
.rz-fig .tag { opacity: 0; }
.rz-fig .tag rect { fill: var(--sx-alt); stroke: var(--rz-accent); stroke-width: 0.7; }
.rz-fig .tag text { font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif; font-size: 9.5px; fill: var(--rz-accent); letter-spacing: 0.04em; }
.rz-fig text { font-family: var(--rz-mono); font-size: 9.5px; fill: var(--rz-label); letter-spacing: 0.06em; }
.rz-fig text.cn { font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif; font-size: 11px; letter-spacing: 0.02em; fill: var(--rz-label); }
.rz-fig text.k { fill: var(--rz-accent); font-weight: 600; }
.rz-fig text.sub { fill: var(--rz-label-2); font-size: 8.5px; }
.rz-fig .lead-ln { stroke: var(--rz-label-2); stroke-width: 0.6; fill: none; }
.rz-fig .dim { stroke: var(--rz-label-2); stroke-width: 0.6; fill: none; }

/* 窄屏：只画模组所在的范围（viewBox 由 KbRemote 切换），标注整层隐藏，对应关系见下面的列表 */
@media (max-width: 760px) {
  .rz-fig {
    aspect-ratio: 920 / 590;
    -webkit-mask-image: radial-gradient(ellipse 72% 72% at 50% 50%, #000 78%, transparent 100%);
    mask-image: radial-gradient(ellipse 72% 72% at 50% 50%, #000 78%, transparent 100%);
  }

  .rz-fig .rz-labels {
    display: none;
  }
}
</style>
