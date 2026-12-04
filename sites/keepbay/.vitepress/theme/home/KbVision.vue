<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { mountVision } from './vision/stage'

// 接下来的方向：三幕固定舞台（现在 / 接下来 / 更长远），左侧随滚动推进的对话，右侧分级环示意图；后两幕标"规划中"。
// 舞台内容在挂载后由 vision/stage.ts 生成（宽屏时钉住随滚动推进，窄屏、矮视口、减少动态效果时三幕按顺序排下来）
const host = ref<HTMLElement>()
let cleanup: (() => void) | undefined

onMounted(() => {
  cleanup = mountVision(host.value!)
})
onBeforeUnmount(() => cleanup?.())
</script>

<template>
  <section id="vision" class="sx-sec">
    <div class="sx-wrap">
      <div class="sx-head center">
        <p class="eyebrow">接下来的方向</p>
        <h2 class="sx-title">资料留在自己手里，<wbr />AI 按您的规则使用</h2>
        <p class="sx-lead">AI 能帮上多少忙，取决于它能看到多少资料。Keepbay 要做的，是放在您自己设备上的资料层：统一理解您的照片和文档，再按您定下的级别，有限度地交给 AI。</p>
      </div>
      <div ref="host" class="vz-root" />
      <p class="more"><a href="./blog/why-keepbay">阅读完整的想法 ›</a></p>
    </div>
  </section>
</template>

<style scoped>
.eyebrow {
  margin: 0 0 12px;
  color: var(--sx-link);
  font-size: 17px;
  font-weight: 600;
  line-height: 1.5;
}

.more {
  margin: 48px 0 0;
  text-align: center;
  font-size: 17px;
}
</style>

<style>
/* 舞台内容由脚本生成，不带 scoped 属性，样式都用 .vz-root 限定范围。深色跟随站点的 .dark 类 */
.vz-root {
  --brand: var(--sx-link);
  --on-brand: #ffffff;
  --card: var(--sx-card);
  --card-in: var(--sx-card-in);
  --text: var(--sx-text);
  --t2: var(--sx-text-2);
  --t3: var(--sx-text-3);
  --bg: var(--sx-bg);
  --line: var(--sx-line);
  /* 示意图衬在掺品牌色的面板色上，色带和资料方块随之加深一档，保持层次 */
  --fig: var(--sx-panel);
  --brand-soft: color-mix(in srgb, var(--sx-link) 11%, #f5f5f7);
  --band3: color-mix(in srgb, var(--sx-link) 14%, #f5f5f7);
  --band2: color-mix(in srgb, var(--sx-link) 19%, #f5f5f7);
  --band2-f: color-mix(in srgb, var(--sx-link) 24%, #f5f5f7);
  --band1: color-mix(in srgb, var(--sx-link) 28%, #f5f5f7);
  --tile: #ffffff;
  --hit: color-mix(in srgb, var(--sx-link) 24%, #ffffff);
  --block: #a1a1a6;
  --ease: cubic-bezier(0.25, 0.1, 0.25, 1);
  min-height: 60vh;
}

.dark .vz-root {
  /* 深色下品牌色是浅青色，上面的文字用黑色 */
  --on-brand: #000000;
  --fig: var(--sx-card);
  --brand-soft: color-mix(in srgb, var(--sx-link) 18%, #1c1c1e);
  /* 深色下拉开三级色带的差距，最里圈明显更亮 */
  --band3: color-mix(in srgb, var(--sx-link) 9%, #1c1c1e);
  --band2: color-mix(in srgb, var(--sx-link) 18%, #1c1c1e);
  --band2-f: color-mix(in srgb, var(--sx-link) 25%, #1c1c1e);
  --band1: color-mix(in srgb, var(--sx-link) 34%, #1c1c1e);
  /* 资料方块比所有色带都亮，避免与最里圈糊在一起 */
  --tile: #5c5c61;
  --hit: color-mix(in srgb, var(--sx-link) 62%, #2c2c2e);
  --block: #8e8e93;
}

.vz-root h3, .vz-root p { margin: 0; }
.vz-root h3 { text-wrap: balance; word-break: keep-all; overflow-wrap: anywhere; }

/* 固定舞台：外层 .sx-pin 给出滚动距离，内层 .sx-stage 钉在导航栏下方 */
.vz-root .track { --sx-run: 460vh; }
.vz-root .stage {
  display: grid;
  grid-template-columns: minmax(320px, 420px) 1fr;
  gap: clamp(32px, 5vw, 72px);
  align-items: center;
}
.vz-root .text {
  height: var(--sx-vh);
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-block: clamp(24px, 6vh, 64px);
}

/* 阶段指示 */
.vz-root .steps { flex: none; display: flex; gap: 10px; margin-bottom: 22px; }
.vz-root .step { flex: 1; font-size: 13px; font-weight: 600; color: var(--t3); letter-spacing: 0; transition: color .3s var(--ease); }
.vz-root .step .bar { height: 3px; border-radius: 3px; background: var(--card); overflow: hidden; margin-bottom: 8px; }
.vz-root .step .bar i { display: block; height: 100%; width: 0; background: var(--brand); }
.vz-root .step.on { color: var(--text); }

.vz-root .panels { position: relative; flex: 1 1 auto; min-height: 0; max-height: 560px; }
.vz-root .panel {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  opacity: 0; transform: translateY(16px); pointer-events: none;
  transition: opacity .45s var(--ease), transform .45s var(--ease);
}
.vz-root .panel.on { opacity: 1; transform: none; pointer-events: auto; }

.vz-root .stage-tag { flex: none; display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; letter-spacing: 0; margin-bottom: 10px; }
.vz-root .stage-tag b { color: var(--brand); }
.vz-root .pill { font-weight: 500; padding: 1px 9px; border-radius: 980px; font-size: 12px; }
.vz-root .pill.plan { color: var(--t2); background: var(--card); }
.vz-root .pill.now { color: var(--brand); background: var(--brand-soft); font-weight: 600; }
.vz-root .panel h3 { flex: none; font-size: clamp(24px, 2.4vw, 32px); line-height: 1.18; font-weight: 600; letter-spacing: -0.025em; }
.vz-root .panel .sub { flex: none; margin-top: 8px; font-size: 16px; line-height: 1.5; color: var(--t2); }
.vz-root .note { flex: none; margin-top: 14px; font-size: 13px; color: var(--t3); }

/* 对话 */
.vz-root .chat { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; margin-top: 20px; }
.vz-root .chat.over { -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 28px); mask-image: linear-gradient(to bottom, transparent 0, #000 28px); }
.vz-root .feed {
  position: absolute; left: 0; right: 0; top: 0;
  display: flex; flex-direction: column; gap: 10px; padding-bottom: 4px;
  transition: transform .5s var(--ease);
}
.vz-root .feed > [data-at] { display: none; }
.vz-root .feed > .show { display: flex; animation: vz-rise .45s var(--ease) both; }
@keyframes vz-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }

.vz-root .msg { max-width: 88%; }
.vz-root .msg p { padding: 8px 14px; border-radius: 18px; font-size: 15px; line-height: 1.5; }
.vz-root .msg.user { align-self: flex-end; }
.vz-root .msg.user p { background: var(--brand); color: var(--on-brand); border-bottom-right-radius: 6px; }
.vz-root .msg.ai { align-self: flex-start; }
.vz-root .msg.ai p { background: var(--card); border-bottom-left-radius: 6px; }
.vz-root .msg.ai p:empty::after { content: "···"; color: var(--t3); }
.vz-root .typing::after { content: "▍"; color: var(--brand); animation: vz-blink 1s steps(2) infinite; margin-left: 1px; }
@keyframes vz-blink { 50% { opacity: 0; } }

/* 资料卡：护照 */
.vz-root .doc { align-self: flex-start; gap: 12px; align-items: center; padding: 10px 14px 10px 10px; border-radius: 16px; background: var(--card); }
.vz-root .pass { flex: none; width: 40px; height: 52px; border-radius: 6px; background: var(--brand);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; }
.vz-root .pass i { display: block; width: 15px; height: 15px; border-radius: 50%; border: 1.6px solid var(--on-brand); opacity: .85; }
.vz-root .pass b { display: block; width: 20px; height: 2.5px; border-radius: 2px; background: var(--on-brand); opacity: .6; }
.vz-root .doc-t { font-size: 14px; font-weight: 600; line-height: 1.35; }
.vz-root .doc-s { font-size: 12px; color: var(--t2); line-height: 1.4; }
.vz-root .doc-d { margin-top: 2px; font-size: 13px; color: var(--brand); font-weight: 600; line-height: 1.4; }

/* 分级卡 */
.vz-root .lvcard { align-self: flex-start; flex-direction: column; gap: 2px; border-radius: 14px; overflow: hidden; width: min(100%, 330px); }
.vz-root .lvcard div { display: flex; align-items: center; gap: 10px; padding: 6px 12px; background: var(--card); font-size: 13px; line-height: 1.45; }
.vz-root .lvcard i { flex: none; width: 11px; height: 11px; border-radius: 3px; }
.vz-root .lvcard span { flex: 1; }
.vz-root .lvcard em { font-style: normal; color: var(--t3); white-space: nowrap; }
.vz-root .lvcard .cur { background: var(--brand-soft); }
.vz-root .lvcard .cur em { color: var(--brand); font-weight: 600; }

/* 外部请求卡 */
.vz-root .req { align-self: stretch; flex-direction: column; padding: 12px 14px; border-radius: 18px; background: var(--card); max-width: 380px; }
.vz-root .req-h { display: flex; gap: 10px; align-items: center; }
.vz-root .agent { flex: none; width: 28px; height: 28px; border-radius: 8px; background: var(--text); color: var(--bg); font-size: 13px; font-weight: 600; display: grid; place-items: center; }
.vz-root .req-t { font-size: 14px; font-weight: 600; line-height: 1.3; }
.vz-root .req-s { font-size: 12px; color: var(--t2); line-height: 1.4; }
.vz-root .scope { margin-top: 10px; display: grid; gap: 2px; border-radius: 10px; overflow: hidden; }
.vz-root .scope div { display: flex; justify-content: space-between; gap: 10px; padding: 5px 11px; font-size: 13px; line-height: 1.45; background: var(--card-in); }
.vz-root .scope em { font-style: normal; color: var(--t3); white-space: nowrap; }
.vz-root .scope .want { background: var(--brand-soft); }
.vz-root .scope .want em { color: var(--brand); font-weight: 600; }
.vz-root .lk::before { content: ""; display: inline-block; width: 7px; height: 6px; margin-right: 5px; border: 1.5px solid currentColor; border-radius: 1.5px; }
.vz-root .btns { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.vz-root .btn { padding: 4px 14px; border-radius: 980px; font-size: 13px; background: var(--card-in); color: var(--text);
  transition: background-color .3s, color .3s, transform .2s; }
.vz-root .btn.allow { background: var(--text); color: var(--bg); }
.vz-root .btn.allow.done { background: var(--brand); color: var(--on-brand); }
.vz-root .btn.press { transform: scale(.94); }

/* 取用记录 */
.vz-root .logbox { flex: none; margin-top: 14px; }
.vz-root .log-h { font-size: 12px; font-weight: 600; color: var(--t3); letter-spacing: 0; }
.vz-root .log { margin: 6px 0 0; padding: 0; list-style: none; font-size: 13px; font-variant-numeric: tabular-nums; }
.vz-root .log li { display: grid; grid-template-columns: 42px 1fr auto; gap: 8px; padding: 4px 0; border-top: 1px solid var(--line); line-height: 1.45;
  margin: 0; opacity: 0; transform: translateX(-6px); transition: opacity .3s var(--ease), transform .3s var(--ease); }
.vz-root .log li.show { opacity: 1; transform: none; }
.vz-root .log li .t { color: var(--t3); }
.vz-root .log li .s { color: var(--brand); font-weight: 600; white-space: nowrap; }
.vz-root .log li.deny .s { color: var(--t2); }

/* 示意图 */
.vz-root .fig { position: relative; width: 100%; max-width: min(100%, calc(var(--sx-vh) - 96px)); justify-self: center; aspect-ratio: 1; border-radius: 32px; background: var(--fig); }
.vz-root .fig svg { display: block; width: 100%; height: 100%; overflow: hidden; border-radius: 32px; }
.vz-root .fig .cap { position: absolute; left: 20px; top: 16px; font-size: 12px; font-weight: 600; color: var(--t3); letter-spacing: 0; line-height: 1.5; }
.vz-root svg text { font-family: inherit; letter-spacing: 0; }
.vz-root .lbl { font-size: 13px; fill: var(--text); text-anchor: middle; font-weight: 500; }
.vz-root .lbl.to-l { text-anchor: end; }
.vz-root .lbl.to-r { text-anchor: start; }
.vz-root .chip-t { font-size: 11px; fill: var(--brand); text-anchor: middle; font-weight: 600; transition: fill .25s var(--ease); }
.vz-root .chip-b { fill: var(--tile); transition: fill .25s var(--ease); }
.vz-root .item.hit .chip-b { fill: var(--brand); }
.vz-root .item.hit .chip-t { fill: var(--on-brand); }
.vz-root .ring-t { font-size: 12px; fill: var(--t2); text-anchor: middle; font-weight: 600; }
.vz-root .ring-t.l1 { fill: var(--brand); }
.vz-root .band { transition: fill .35s var(--ease); }
.vz-root .band.focus { fill: var(--band2-f); }
.vz-root .tile { fill: var(--tile); transition: fill .25s var(--ease); }
.vz-root .item.hit .tile { fill: var(--hit); }
.vz-root .glyph { fill: none; stroke: var(--text); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.vz-root .glyph .f { fill: var(--text); stroke: none; }
.vz-root .dev-b { fill: var(--brand); }
.vz-root .dev-t { fill: var(--on-brand); font-size: 15px; font-weight: 600; text-anchor: middle; }
.vz-root .dev-s { fill: var(--on-brand); font-size: 10px; text-anchor: middle; }
.vz-root .acc-b { fill: var(--tile); }
.vz-root .acc-t { font-size: 13px; fill: var(--text); text-anchor: middle; font-weight: 600; }
.vz-root .ln { fill: none; stroke-width: 2.2; stroke-linecap: round; }
.vz-root .ln.ok, .vz-root .ln.give { stroke: var(--brand); }
.vz-root .ln.no { stroke: var(--block); }
.vz-root .stop-c { fill: var(--block); }
.vz-root .stop-b { stroke: var(--fig); stroke-width: 2.4; stroke-linecap: round; }
.vz-root .give-b { fill: var(--brand); }
.vz-root .give-t { fill: var(--on-brand); font-size: 12px; font-weight: 600; text-anchor: middle; }
.vz-root .lock { fill: none; stroke: var(--brand); stroke-width: 1.6; stroke-linecap: round; }

/* 手机宽度：示意图文字放大，次要文字隐藏 */
.vz-root .fig.big .lbl { font-size: 24px; }
.vz-root .fig.big .acc-t { font-size: 24px; }
.vz-root .fig.big .ring-t { font-size: 22px; }
.vz-root .fig.big .dev-t { font-size: 18px; }
.vz-root .fig.big .give-t { font-size: 20px; }
.vz-root .fig.big .chip-g, .vz-root .fig.big .dev-s { display: none; }
.vz-root .fig.big .cap { left: 16px; top: 12px; }

/* 矮视口：压缩左栏 */
@media (max-height: 780px) {
  .vz-root .steps { margin-bottom: 16px; }
  .vz-root .panel h3 { font-size: clamp(22px, 2.2vw, 28px); }
  .vz-root .panel .sub { font-size: 15px; margin-top: 6px; }
  .vz-root .chat { margin-top: 14px; }
  .vz-root .msg p { font-size: 14px; padding: 7px 13px; }
}

/* 不固定舞台时：三幕按顺序排列 */
.vz-root.flat .track { height: auto; }
.vz-root.flat .stage { display: block; }
.vz-root.flat .act { display: grid; grid-template-columns: minmax(280px, 420px) 1fr; gap: 48px; align-items: center; padding-block: 28px; }
.vz-root.flat .act:first-child { padding-top: 0; }
.vz-root.flat .panel { position: static; opacity: 1; transform: none; pointer-events: auto; transition: none; }
.vz-root.flat .chat { overflow: visible; }
.vz-root.flat .feed { position: static; transform: none !important; transition: none; }
.vz-root.flat .feed > .show, .vz-root.flat .log li { animation: none; transition: none; }
.vz-root.flat .fig { max-width: 560px; }
.vz-root.flat .note { margin-top: 8px; }
@media (max-width: 760px) {
  .vz-root.flat .act { grid-template-columns: minmax(0, 1fr); gap: 24px; padding-block: 24px; }
  .vz-root.flat .fig { max-width: 100%; border-radius: 24px; }
  .vz-root.flat .fig svg { border-radius: 24px; }
  .vz-root .msg { max-width: 92%; }
  .vz-root .log li { grid-template-columns: 40px 1fr auto; font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .vz-root *, .vz-root *::before, .vz-root *::after { transition: none !important; animation: none !important; }
  .vz-root .typing::after { display: none; }
}
</style>
