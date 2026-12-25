<script setup lang="ts">
import { BUY_URL, DEMO_URL } from './links'
import LsWindow from './LsWindow.vue'

// 首屏：标题、一句介绍、两个按钮、一张完整界面的截图（图库的时间线视图），打开时依次淡入（共用的 .sx-enter）。
// 浅灰底，与导航栏之间不留白：向上延伸到导航栏下面。
// 背景铺满整个首屏（含导航栏下面）：两个上角各一团很淡的冷色，四周隐约的点阵底纹（中间和文字区域淡出），
// 截图底边向上、向两侧晕开品牌色的光晕；截图旁错落放三张用 HTML 画的功能小卡片（上传完成、复制格式、页面编辑器），
// 跟在截图之后淡入，之后轻微上下浮动。卡片只是示意，对读屏隐藏。平板只留一张，手机（≤760px）不显示
</script>

<template>
  <section class="hero sx-alt">
    <div class="sx-wrap head">
      <h1 class="sx-display sx-phrase sx-enter d1">自部署的图床程序</h1>
      <p class="sx-lead sx-enter d2">
        上传图片，得到可以直接引用的链接，并对图片做整理、处理和分享。可以给自己和团队使用，也可以对外运营图床站点。一个程序文件即可部署，图片和数据都在您自己的服务器上。
      </p>
      <div class="sx-actions sx-enter d3">
        <a class="sx-btn primary" :href="BUY_URL">购买授权</a>
        <a class="sx-btn ghost" :href="DEMO_URL">查看演示</a>
      </div>
    </div>
    <div class="sx-wrap shot sx-enter d4">
      <div class="stage">
        <LsWindow name="gallery" alt="Lsky Pro+ 的图库：图片按日期分组，排成时间线" priority />

        <div class="float f-upload sx-enter" aria-hidden="true">
          <div class="card">
            <div class="row">
              <svg class="ok" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" /><path d="m4.6 8.2 2.3 2.3 4.5-4.7" /></svg>
              <b>3 张图片上传完成</b>
            </div>
            <div class="link">
              <span class="url">https://img.example.com/2026/12/25/k3J9xqP2aB7c.webp</span>
              <span class="btn">复制链接</span>
            </div>
          </div>
        </div>

        <div class="float f-format sx-enter" aria-hidden="true">
          <div class="card">
            <div class="seg">
              <span>URL</span><span class="on">Markdown</span><span>BBCode</span><span>HTML</span>
            </div>
            <code class="out">![海边日落](https://img.example.com/2026/12/25/k3J9xqP2aB7c.webp)</code>
          </div>
        </div>

        <div class="float f-editor sx-enter" aria-hidden="true">
          <div class="card">
            <div class="row">
              <b>首页</b>
              <span class="tag">草稿</span>
              <span class="btn primary">发布</span>
            </div>
            <ul>
              <li v-for="(name, i) in ['首屏', '功能介绍', '精选图片']" :key="name" :class="{ on: i === 0 }">
                <svg class="grip" viewBox="0 0 16 16"><circle cx="6" cy="4" r="1.2" /><circle cx="10" cy="4" r="1.2" /><circle cx="6" cy="8" r="1.2" /><circle cx="10" cy="8" r="1.2" /><circle cx="6" cy="12" r="1.2" /><circle cx="10" cy="12" r="1.2" /></svg>
                <span>{{ name }}</span>
                <svg class="eye" viewBox="0 0 16 16"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" /><circle cx="8" cy="8" r="2" /></svg>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  /* 底部留白：光晕在这里渐隐，到首屏底边为零 */
  --pb: clamp(80px, 9vw, 120px);
  /* 光晕的颜色：品牌色掺饱和的青色，比品牌色本身亮，在浅灰底上不发灰 */
  --glow: color-mix(in srgb, var(--vp-c-brand-1) 30%, #1ec0f0);
  --glow-1: color-mix(in srgb, var(--glow) 55%, transparent);
  --glow-2: color-mix(in srgb, #1ec0f0 38%, transparent);
  /* 两个上角：左上品牌青，右上偏蓝紫的冷色 */
  --corner-l: color-mix(in srgb, var(--glow) 32%, transparent);
  --corner-r: color-mix(in srgb, #6f86f5 26%, transparent);
  --dot: rgba(0, 0, 0, 0.14);
  position: relative;
  isolation: isolate;
  margin-top: calc(-1 * var(--vp-nav-height));
  padding-block: calc(var(--vp-nav-height) + clamp(48px, 7vw, 96px)) var(--pb);
  /* 伸出截图边缘的卡片不超出首屏，也不让页面横向滚动 */
  overflow: clip;
}

.dark .hero {
  --glow-1: color-mix(in srgb, var(--glow) 55%, transparent);
  --glow-2: color-mix(in srgb, #1ec0f0 34%, transparent);
  --corner-l: color-mix(in srgb, var(--glow) 28%, transparent);
  --corner-r: color-mix(in srgb, #6f86f5 26%, transparent);
  --dot: rgba(255, 255, 255, 0.13);
}

/* 背景两层，都铺满首屏、在内容下面：
   ::before 是颜色——两个上角的淡色和截图底边的光晕，光晕中心在截图底边，底部留白中渐隐，首屏底边处为零；
   ::after 是点阵底纹，用遮罩在中间和文字区域淡出、往下逐渐消失，只在四周和上角隐约可见 */
.hero::before,
.hero::after {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0;
  pointer-events: none;
}

.hero::before {
  background:
    radial-gradient(clamp(320px, 46vw, 760px) clamp(280px, 34vw, 560px) at 0 0, var(--corner-l), transparent),
    radial-gradient(clamp(320px, 46vw, 760px) clamp(280px, 34vw, 560px) at 100% 0, var(--corner-r), transparent),
    radial-gradient(clamp(200px, 24vw, 420px) clamp(420px, 44vw, 680px) at 4% calc(100% - var(--pb)), var(--glow-2), transparent),
    radial-gradient(clamp(200px, 24vw, 420px) clamp(420px, 44vw, 680px) at 96% calc(100% - var(--pb)), var(--glow-2), transparent),
    radial-gradient(clamp(420px, 80vw, 1400px) clamp(520px, 56vw, 820px) at 50% calc(100% - var(--pb)), var(--glow-1), color-mix(in srgb, var(--glow-1) 45%, transparent) 50%, transparent);
  -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - var(--pb)), transparent);
  mask-image: linear-gradient(to bottom, #000 calc(100% - var(--pb)), transparent);
}

.hero::after {
  --mask:
    radial-gradient(clamp(260px, 38vw, 620px) clamp(300px, 30vw, 460px) at 50% clamp(260px, 26vw, 400px), transparent 40%, #000),
    linear-gradient(to bottom, #000 25%, transparent 70%);
  background: radial-gradient(circle, var(--dot) 1px, transparent 1.5px) 0 0 / 24px 24px;
  -webkit-mask-image: var(--mask);
  -webkit-mask-composite: source-in;
  mask-image: var(--mask);
  mask-composite: intersect;
}

.head {
  text-align: center;
}

.sx-lead {
  max-width: 720px;
  margin: 24px auto 32px;
}

.sx-actions {
  justify-content: center;
}

.shot {
  margin-top: clamp(48px, 6vw, 72px);
}

.stage {
  /* 卡片伸出截图左右边缘的距离：随两侧留白变化，留白不够时不伸出 */
  --out: clamp(0px, calc((100vw - 1248px) / 2), 48px);
  position: relative;
}

/* 功能小卡片：样式同默认主题的浮层（下拉菜单）——圆角、1px 细线、阴影。跟在截图之后依次淡入 */
.float {
  position: absolute;
  z-index: 1;
  animation-duration: 0.9s;
}

.f-upload {
  top: 13%;
  right: calc(20px - var(--out));
  width: 304px;
  animation-delay: 1.15s;
}

.f-format {
  top: 62%;
  left: calc(20px - var(--out));
  width: 336px;
  animation-delay: 1.35s;
}

.f-editor {
  right: 15%;
  bottom: -36px;
  width: 248px;
  animation-delay: 1.55s;
}

.card {
  --in: #f5f5f7;
  padding: 14px;
  border: 1px solid var(--sx-line);
  border-radius: 14px;
  background: #ffffff;
  box-shadow: var(--vp-shadow-3);
  color: var(--sx-text);
  font-size: 13px;
  line-height: 1.5;
  text-align: left;
  animation: float 6s ease-in-out infinite alternate;
}

.dark .card {
  --in: #1c1c1e;
  background: #2c2c2e;
}

.f-format .card {
  animation-delay: -2s;
}

.f-editor .card {
  animation-delay: -4s;
}

@keyframes float {
  to {
    transform: translateY(-6px);
  }
}

.row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.row b {
  font-weight: 600;
}

.ok {
  flex: none;
  width: 16px;
  height: 16px;
}

.ok circle {
  fill: #28a745;
}

.ok path {
  fill: none;
  stroke: #fff;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.btn {
  flex: none;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.btn.primary {
  margin-left: auto;
  background: var(--vp-c-brand-3);
  color: #fff;
}

.link {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding: 4px 4px 4px 10px;
  border-radius: 10px;
  background: var(--in);
}

.url {
  min-width: 0;
  overflow: hidden;
  color: var(--sx-text-2);
  font: 12px/1.5 var(--vp-font-family-mono);
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 复制格式：分段控件，与程序中的格式菜单相同的四种 */
.seg {
  display: grid;
  grid-template-columns: repeat(4, auto);
  gap: 2px;
  padding: 3px;
  border-radius: 9px;
  background: var(--in);
  color: var(--sx-text-2);
  font-size: 12px;
  text-align: center;
}

.seg span {
  padding: 3px 6px;
  border-radius: 7px;
}

.seg .on {
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
  color: var(--sx-text);
  font-weight: 600;
}

.dark .seg .on {
  background: #3a3a3c;
}

.out {
  display: block;
  margin-top: 10px;
  padding: 0;
  background: none;
  color: var(--sx-text-2);
  font: 12px/1.6 var(--vp-font-family-mono);
  word-break: break-all;
}

/* 页面编辑器的一角：版块列表，选中的一行衬品牌色 */
.tag {
  padding: 1px 7px;
  border-radius: 6px;
  background: var(--in);
  color: var(--sx-text-2);
  font-size: 11px;
}

.f-editor ul {
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}

.f-editor li {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px 6px 4px;
  border-radius: 8px;
  color: var(--sx-text-2);
}

.f-editor li.on {
  background: var(--vp-c-brand-soft);
  color: var(--sx-text);
  font-weight: 500;
}

.grip {
  flex: none;
  width: 14px;
  height: 14px;
  fill: var(--sx-text-3);
}

.eye {
  flex: none;
  width: 14px;
  height: 14px;
  margin-left: auto;
  fill: none;
  stroke: var(--sx-text-3);
  stroke-width: 1.3;
}

/* 介绍文字各行等长，避免末行只剩一两个字（宽屏下三行自然断开，不需要） */
@media (max-width: 1100px) {
  .sx-lead {
    text-wrap: balance;
  }
}

/* 平板：截图缩小后卡片显得大，只留「上传完成」一张，放在截图底边外，不压住工具栏和侧栏 */
@media (max-width: 1023px) {
  .f-upload {
    top: auto;
    right: 24px;
    bottom: -32px;
    width: 280px;
  }

  .f-format,
  .f-editor {
    display: none;
  }
}

/* 手机：截图换成手机外框，卡片放不下，不显示 */
@media (max-width: 760px) {
  .hero {
    padding-top: calc(var(--vp-nav-height) + 32px);
  }

  .float {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .card {
    animation: none;
  }
}
</style>

<style>
/* 页面在顶部时导航栏透明，与首屏的浅灰底连成一片；离开顶部后恢复默认颜色 */
@media (min-width: 60rem) {
  :root:has(.ls-home) .VPNavBar.home.top {
    background-color: transparent;
  }
}
</style>
