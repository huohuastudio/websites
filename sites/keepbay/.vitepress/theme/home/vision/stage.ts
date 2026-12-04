// @ts-nocheck
// "接下来的方向"版块的三幕固定舞台：左侧随滚动推进的对话，右侧分级环示意图。
// 从已选定的原型移植（KbVision 在 onMounted 中调用 mountVision）：宽屏且视口够高（与 showcase 的 isFlat 一致）、没有开减少动态效果时，舞台钉住、随滚动推进；
// 否则三幕按顺序排下来，各自显示结束时的状态。mountVision 在 onMounted 中调用，返回清理函数
import { clamp01 as clamp, pinProgress, seg } from '@huohuastudio/theme/showcase'

const NS = 'http://www.w3.org/2000/svg';
const C = 360;                              // 示意图中心（viewBox 720）
const RING = { 1: 118, 2: 182, 3: 246 };    // 三级的外边界
const LR = { 1: 84, 2: 150, 3: 214 };       // 每级资料所在的半径
const ACC_R = 306;                          // 接入点所在的半径
const ACTS = [[0, 0.34], [0.34, 0.67], [0.67, 1]];
const NOTE = '第二、三幕是 Keepbay 以后的方向，目前尚未实现。';

const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const polar = (r, deg) => { const a = deg * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
// v 在 [s, s + w] 区间内的进度
const win = (v, s, w) => seg(v, s, s + w);
const actP = (s, k) => win(s, ACTS[k][0], ACTS[k][1] - ACTS[k][0]);

// 资料：第二、三幕的角度与接入点的方向对齐，连线都沿半径走，互不交叉
const ITEMS = [
  { id: 'passport', name: '护照', kind: 'id', tag: '证件 · 2029 到期', lv: 1, ang: -135 },
  { id: 'idcard', name: '身份证', kind: 'id', tag: '证件', lv: 1, ang: -45 },
  { id: 'face', name: '人脸', kind: 'face', tag: '人物 · 妈妈', lv: 1, ang: 90 },
  { id: 'health', name: '体检报告', kind: 'doc', tag: '体检 · 2025', lv: 2, ang: -10 },
  { id: 'beach', name: '海边照片', kind: 'photo', tag: '海边 · 上周', lv: 2, ang: 45 },
  { id: 'family', name: '家庭照片', kind: 'photo', tag: '人物 · 12 张', lv: 2, ang: 170 },
  { id: 'warranty', name: '保修卡', kind: 'card', tag: '冰箱 · 保修', lv: 3, ang: 15 },
  { id: 'contract', name: '合同', kind: 'doc', tag: '租房合同', lv: 3, ang: 100 },
  { id: 'note', name: '笔记', kind: 'doc', tag: '笔记', lv: 3, ang: 145 },
  { id: 'invoice', name: '发票', kind: 'receipt', tag: '发票 · 3 月', lv: 3, ang: -165 },
];
// 第一幕：按第二幕的角度排序后均匀排成一圈，进入第二幕时基本沿半径移动
ITEMS.slice().sort((a, b) => ((a.ang + 360) % 360) - ((b.ang + 360) % 360))
  .forEach((it, i) => { it.a1 = 30 + i * 36; });

const ACCESS = [
  { id: 'assistant', name: '自带助手', kind: 'chat', ang: 180 },
  { id: 'tool', name: '您选的 AI 工具', kind: 'plug', ang: -135 },
  { id: 'hospital', name: '医院挂号助手', kind: 'hosp', ang: -45 },
  { id: 'phone', name: '手机 App', kind: 'phone', ang: 45 },
  { id: 'desktop', name: '桌面端', kind: 'desk', ang: 135 },
];
// 第三幕的取用（at、dur 为第三幕内的进度）
// give：授权一次，只把证件号码送到最里圈边界外；no：越界，停在允许的最内一级之外；ok：正常取用
const LINKS = [
  { from: 'hospital', to: 'idcard', type: 'give', at: 0.34, dur: 0.1 },
  { from: 'tool', to: 'passport', type: 'no', at: 0.66, dur: 0.08 },
  { from: 'phone', to: 'beach', type: 'ok', at: 0.8, dur: 0.08 },
];

const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
};

// 小图形，画在以 0,0 为中心、约 28px 的范围内
function glyph(g, kind) {
  const G = el('g', { class: 'glyph' }, g);
  const p = (d) => el('path', { d }, G);
  switch (kind) {
    case 'photo':
      el('rect', { x: -12, y: -9, width: 24, height: 18, rx: 3 }, G);
      p('M-9 6 L-3 -1 L2 4 L5 1 L9 6');
      el('circle', { cx: 5, cy: -4, r: 1.8, class: 'f' }, G); break;
    case 'doc':
      p('M-8 -12 H4 L9 -7 V12 H-8 Z'); p('M4 -12 V-7 H9');
      p('M-4 -2 H5 M-4 3 H5 M-4 8 H2'); break;
    case 'id':
      el('rect', { x: -13, y: -9, width: 26, height: 18, rx: 3 }, G);
      el('circle', { cx: -5, cy: -1.5, r: 3.2 }, G);
      p('M-9.5 6 C-8 3 -2 3 -0.5 6 M3 -3 H9 M3 2 H8'); break;
    case 'card':
      el('rect', { x: -13, y: -9, width: 26, height: 18, rx: 3 }, G);
      p('M-13 -3 H13 M-8 4 H-2'); break;
    case 'face':
      el('circle', { r: 11 }, G);
      el('circle', { cx: -4, cy: -2.5, r: 1.4, class: 'f' }, G);
      el('circle', { cx: 4, cy: -2.5, r: 1.4, class: 'f' }, G);
      p('M-4.5 4 Q0 7.5 4.5 4'); break;
    case 'receipt':
      p('M-8 -12 H8 V12 L5 10 L2 12 L-1 10 L-4 12 L-8 10 Z');
      p('M-4 -6 H4 M-4 -1 H4 M-4 4 H1'); break;
    case 'chat':
      p('M-12 -9 H12 V6 H-2 L-8 11 V6 H-12 Z');
      p('M-6 -2 H6'); break;
    case 'plug':
      el('rect', { x: -11, y: -11, width: 9, height: 9, rx: 2 }, G);
      el('rect', { x: 2, y: -11, width: 9, height: 9, rx: 2 }, G);
      el('rect', { x: -11, y: 2, width: 9, height: 9, rx: 2 }, G);
      p('M6.5 2.5 V11 M2.5 6.5 H11'); break;
    case 'hosp':
      el('rect', { x: -11, y: -11, width: 22, height: 22, rx: 5 }, G);
      p('M0 -6 V6 M-6 0 H6'); break;
    case 'phone':
      el('rect', { x: -7, y: -12, width: 14, height: 24, rx: 3 }, G);
      p('M-2 8.5 H2'); break;
    case 'desk':
      el('rect', { x: -13, y: -10, width: 26, height: 17, rx: 2 }, G);
      p('M-4 12 H4 M0 7 V12'); break;
  }
}

// big：手机宽度，文字放大；crop：只看环的范围（第一、二幕没有接入点）；
// side：上半圈的资料名称放到方块外侧（手机宽度的第二、三幕，资料已在环上）
function createDiagram({ big = false, crop = false, side: outside = false } = {}) {
  const fig = document.createElement('div');
  fig.className = 'fig' + (big ? ' big' : '');
  const cap = document.createElement('div');
  cap.className = 'cap';
  const svg = el('svg', { viewBox: crop ? '84 84 552 552' : '0 0 720 720', role: 'img', 'aria-label': 'Keepbay 资料分级示意图' });
  fig.append(svg, cap);

  // 分级的同心环（从外到内画）
  const gRings = el('g', {}, svg);
  const bands = [3, 2, 1].map((lv) => el('circle', { class: 'band', cx: C, cy: C, r: RING[lv], fill: `var(--band${lv})` }, gRings));
  const ringLabels = [3, 2, 1].map((lv) => {
    const g = el('g', {}, gRings);
    const y = C - RING[lv] + (big ? 27 : 18);
    const text = { 1: '只在本地', 2: '只交给本地 AI', 3: '可交给您允许的 AI' }[lv];
    if (lv === 1) {
      const lk = el('g', { class: 'lock', transform: `translate(${C - (big ? 58 : 36)} ${y - (big ? 7 : 4)}) scale(${big ? 1.5 : 1})` }, g);
      el('rect', { x: -5, y: -1, width: 10, height: 8, rx: 1.5 }, lk);
      el('path', { d: 'M-3 -1 V-4 A3 3 0 0 1 3 -4 V-1' }, lk);
      const t = el('text', { x: C + (big ? 12 : 8), y, class: 'ring-t l1' }, g); t.textContent = text;
    } else {
      const t = el('text', { x: C, y, class: 'ring-t' }, g); t.textContent = text;
    }
    return g;
  });

  const gLines = el('g', {}, svg);
  const gItems = el('g', {}, svg);
  const gDev = el('g', {}, svg);
  const devRect = el('rect', { class: 'dev-b', rx: 22 }, gDev);
  const devT = el('text', { class: 'dev-t', x: C, y: C + 2 }, gDev); devT.textContent = 'Keepbay';
  const devS = el('text', { class: 'dev-s', x: C, y: C + 20 }, gDev);
  const gAcc = el('g', {}, svg);
  const gTop = el('g', {}, svg);

  const items = ITEMS.map((it) => {
    const g = el('g', { class: 'item' }, gItems);
    el('rect', { class: 'tile', x: -22, y: -22, width: 44, height: 44, rx: 12 }, g);
    glyph(g, it.kind);
    // 上半圈的资料名称放到方块外侧（左半圈在左、右半圈在右），避免贴着中心的方块或压在圈层标题上
    const side = outside && Math.sin(it.ang * Math.PI / 180) < 0 ? (Math.cos(it.ang * Math.PI / 180) < 0 ? -1 : 1) : 0;
    const lb = el('text', side ? { class: side < 0 ? 'lbl to-l' : 'lbl to-r', x: side * 30, y: 8 } : { class: 'lbl', x: 0, y: big ? 50 : 40 }, g);
    lb.textContent = it.name;
    const chip = el('g', { class: 'chip-g' }, g);
    const w = it.tag.length * 11 + 10;
    el('rect', { class: 'chip-b', x: -w / 2, y: 47, width: w, height: 19, rx: 9.5 }, chip);
    const ct = el('text', { class: 'chip-t', x: 0, y: 60.5 }, chip); ct.textContent = it.tag;
    return { it, g, chip, p0: polar(560, it.a1 - 12), p1: polar(172, it.a1), p2: polar(LR[it.lv], it.ang) };
  });
  const byId = Object.fromEntries(items.map((x) => [x.it.id, x]));

  const accs = ACCESS.map((a) => {
    const g = el('g', {}, gAcc);
    el('rect', { class: 'acc-b', x: -27, y: -27, width: 54, height: 54, rx: 16 }, g);
    glyph(g, a.kind);
    const t = el('text', { class: 'acc-t', x: 0, y: big ? 58 : 46 }, g); t.textContent = a.name;
    return { a, g, pos: polar(ACC_R, a.ang), from: polar(ACC_R + 70, a.ang) };
  });
  const accById = Object.fromEntries(accs.map((x) => [x.a.id, x]));

  // 连线一律沿接入点所在的半径方向，不同接入点角度不同，互不交叉
  const lines = LINKS.map((L) => {
    const ang = accById[L.from].a.ang;
    const target = byId[L.to].it;
    const r0 = ACC_R - 32;
    const r1 = L.type === 'give' ? RING[1] + 5 : L.type === 'no' ? RING[2] + 14 : LR[target.lv] + 22;
    const S = polar(r0, ang), E = polar(r1, ang);
    const len = r0 - r1;
    const path = el('path', { class: 'ln ' + L.type, d: `M${S[0].toFixed(1)} ${S[1].toFixed(1)} L${E[0].toFixed(1)} ${E[1].toFixed(1)}`, 'stroke-dasharray': len, 'stroke-dashoffset': len }, gLines);
    const x = { L, ang, path, len, r1 };
    if (L.type === 'no') {
      // 禁止标记：停在第二级的外边界上
      x.stop = el('g', { transform: `translate(${E[0].toFixed(1)} ${E[1].toFixed(1)})` }, gTop);
      el('circle', { class: 'stop-c', r: big ? 14 : 10 }, x.stop);
      el('path', { class: 'stop-b', d: big ? 'M-7 0 H7' : 'M-5 0 H5' }, x.stop);
    }
    if (L.type === 'give') {
      // 送出的只有“证件号码”这一项，沿连线移到接入点
      x.chip = el('g', {}, gTop);
      const w = big ? 104 : 66, h = big ? 32 : 22;
      el('rect', { class: 'give-b', x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2 }, x.chip);
      const t = el('text', { class: 'give-t', x: 0, y: big ? 7 : 4.5 }, x.chip); t.textContent = '证件号码';
    }
    return x;
  });

  function update(s) {
    const p0 = actP(s, 0), p1 = actP(s, 1), p2 = actP(s, 2);
    const a1 = win(p0, 0, 0.5);
    const a2 = win(p1, 0.2, 0.4);
    const e2 = ease(a2);
    const a3 = win(p2, 0, 0.16);
    const in1 = s >= ACTS[1][0] && s < ACTS[2][0];

    cap.textContent = s < ACTS[1][0] ? '示意图' : '示意图 · 规划中';

    // 设备
    const ds = lerp(104, 78, e2);
    devRect.setAttribute('x', C - ds / 2); devRect.setAttribute('y', C - ds / 2);
    devRect.setAttribute('width', ds); devRect.setAttribute('height', ds);
    devT.setAttribute('y', C + (a2 > 0.5 || big ? 5 : 0));
    if (!big) devT.style.fontSize = lerp(16, 14, e2) + 'px';
    const n = items.filter((_, i) => win(a1, i * 0.05, 0.5) >= 1).length;
    devS.textContent = a2 > 0.5 ? '' : (n ? `已整理 ${n * 386} 项` : '您家里的设备');
    devS.style.opacity = (1 - clamp(a2 * 3)) * 0.85;

    // 资料
    items.forEach((x, i) => {
      const t = ease(win(a1, i * 0.05, 0.5));
      const px = lerp(lerp(x.p0[0], x.p1[0], t), x.p2[0], e2);
      const py = lerp(lerp(x.p0[1], x.p1[1], t), x.p2[1], e2);
      const k = lerp(1, 0.78, e2);
      x.g.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${k})`);
      x.g.style.opacity = clamp(t * 1.6);
      x.chip.style.opacity = win(a1, 0.6 + i * 0.03, 0.2) * (1 - clamp(a2 * 3));
    });

    // 同心环：从内向外展开
    [3, 2, 1].forEach((lv, j) => {
      const t = ease(win(a2, (lv - 1) * 0.14, 0.55));
      bands[j].setAttribute('r', (RING[lv] * t).toFixed(1));
      bands[j].style.opacity = t;
      ringLabels[j].style.opacity = win(a2, 0.55 + (lv - 1) * 0.1, 0.3);
    });
    bands[1].classList.toggle('focus', in1 && p1 > 0.45);

    // 接入点
    accs.forEach((x, i) => {
      const t = ease(win(a3, i * 0.04, 0.6));
      x.g.setAttribute('transform', `translate(${lerp(x.from[0], x.pos[0], t).toFixed(1)} ${lerp(x.from[1], x.pos[1], t).toFixed(1)})`);
      x.g.style.opacity = t;
    });

    // 连线逐条亮起
    const done = {};
    lines.forEach((x) => {
      const t = win(p2, x.L.at, x.L.dur);
      x.path.setAttribute('stroke-dashoffset', (x.len * (1 - t)).toFixed(1));
      x.path.style.opacity = t > 0 ? 1 : 0;
      if (x.stop) x.stop.style.opacity = t >= 1 ? 1 : 0;
      if (x.chip) {
        const tc = ease(win(p2, x.L.at + x.L.dur, 0.1));
        const [cx, cy] = polar(lerp(x.r1 + 12, big ? RING[2] + 8 : RING[2] + 30, tc), x.ang);
        x.chip.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)})`);
        x.chip.style.opacity = t >= 1 ? 1 : 0;
      }
      done[x.L.to] = t >= 1;
    });

    // 高亮：第一幕回答时的护照，第二幕的体检报告，第三幕被取用的资料
    const hit = {
      passport: s < ACTS[1][0] && p0 > 0.4,
      health: in1 && p1 > 0.3,
      idcard: !!done.idcard,
      beach: !!done.beach,
    };
    items.forEach((x) => x.g.classList.toggle('hit', !!hit[x.it.id]));
  }

  return { fig, update };
}

// 左栏：标题、一句说明、简短对话。data-at 是该幕内出现的进度，data-end 是打字结束的进度
function panelHTML(k) {
  if (k === 0) return `
    <div class="stage-tag"><b>现在</b><span class="pill now">已经能做到</span></div>
    <h3>问一句，直接找到资料</h3>
    <p class="sub">在 AI 桌面里按内容查找照片和文档，证件到期前会提醒您。</p>
    <div class="chat"><div class="feed">
      <div class="msg user" data-at=".14"><p>我的护照什么时候到期？</p></div>
      <div class="msg ai" data-at=".34" data-end=".6"><p data-type="找到了您的护照扫描件，2029 年 3 月 14 日到期。到期前 90 天会提醒您。"></p></div>
      <div class="doc" data-at=".64">
        <div class="pass"><i></i><b></b></div>
        <div><div class="doc-t">护照扫描件</div><div class="doc-s">证件 · 2019-03-15.jpg</div><div class="doc-d">到期日 2029-03-14</div></div>
      </div>
    </div></div>`;
  if (k === 1) return `
    <div class="stage-tag"><b>接下来</b><span class="pill plan">规划中</span></div>
    <h3>资料分级，敏感资料不出本地</h3>
    <p class="sub">每一级资料能交给哪些 AI，由您决定。</p>
    <div class="chat"><div class="feed">
      <div class="msg user" data-at=".08"><p>把体检报告发给云端 AI 分析一下。</p></div>
      <div class="msg ai" data-at=".2" data-end=".44"><p data-type="体检报告属于“只交给本地 AI”这一级，不会发到云端。我改用本地 AI 分析。"></p></div>
      <div class="lvcard" data-at=".48">
        <div><i style="background:var(--band1)"></i><span>只在本地</span><em>证件、人脸</em></div>
        <div class="cur"><i style="background:var(--band2)"></i><span>只交给本地 AI</span><em>体检报告</em></div>
        <div><i style="background:var(--band3)"></i><span>可交给您允许的 AI</span><em>发票、合同</em></div>
      </div>
      <div class="msg ai" data-at=".68" data-end=".88"><p data-type="本地分析完成：血脂比去年略高，其他指标正常。"></p></div>
    </div></div>`;
  return `
    <div class="stage-tag"><b>更长远</b><span class="pill plan">规划中</span></div>
    <h3>外部智能体按您的规则取用</h3>
    <p class="sub">只能取到您允许的那一项，每次取用都有记录。</p>
    <div class="chat"><div class="feed">
      <div class="req" data-at=".08">
        <div class="req-h"><div class="agent">医</div><div><div class="req-t">医院挂号助手请求访问</div><div class="req-s">用途：挂号实名登记</div></div></div>
        <div class="scope">
          <div class="want"><span>证件号码</span><em>请求这一项</em></div>
          <div><span>身份证、护照扫描件</span><em class="lk">仅本地</em></div>
          <div><span>体检报告</span><em class="lk">仅本地</em></div>
        </div>
        <div class="btns"><span class="btn allow">允许一次</span><span class="btn">拒绝</span></div>
      </div>
      <div class="msg ai" data-at=".46" data-end=".62"><p data-type="已提供证件号码，只此一次。扫描件和体检报告没有发送。"></p></div>
    </div></div>
    <div class="logbox">
      <div class="log-h">取用记录</div>
      <ul class="log">
        <li data-at=".46"><span class="t">10:03</span><span>医院挂号助手 · 证件号码</span><span class="s">允许一次</span></li>
        <li class="deny" data-at=".74"><span class="t">10:15</span><span>您选的 AI 工具 · 护照扫描件</span><span class="s">已拦截</span></li>
        <li data-at=".88"><span class="t">11:40</span><span>手机 App · 海边照片</span><span class="s">允许</span></li>
      </ul>
    </div>`;
}

// 按进度更新一幕的对话；stat 为真时直接显示完整内容。measure 为真时（当前显示的幕）量对话高度，超出时上移
function setChat(panel, p, stat, measure = false) {
  panel.querySelectorAll('[data-at]').forEach((n) => {
    const at = +n.dataset.at;
    const on = stat || p >= at;
    if (n.classList.contains('show') !== on) n.classList.toggle('show', on);
    const tp = n.querySelector('p[data-type]');
    if (tp) {
      const full = tp.dataset.type;
      const f = stat ? 1 : clamp((p - at) / ((+n.dataset.end || at + 0.2) - at));
      const txt = full.slice(0, Math.round(full.length * f));
      if (tp.textContent !== txt) tp.textContent = txt;
      tp.classList.toggle('typing', on && txt.length < full.length && txt.length > 0);
    }
  });
  const allow = panel.querySelector('.allow');
  if (allow) {
    const d = stat || p > 0.3;
    allow.classList.toggle('done', d);
    allow.classList.toggle('press', !stat && p > 0.27 && p < 0.32);
    const label = d ? '已允许一次' : '允许一次';
    if (allow.textContent !== label) allow.textContent = label;
  }
  if (measure) {
    // 对话超出时上移，保持最新一条可见
    const chat = panel.querySelector('.chat'), feed = panel.querySelector('.feed');
    const over = feed.offsetHeight - chat.clientHeight;
    feed.style.transform = over > 0 ? `translateY(${-over}px)` : '';
    chat.classList.toggle('over', over > 0);
  }
}

export function mountVision(root: HTMLElement): () => void {
  const mqWide = matchMedia('(min-width: 761px) and (min-height: 641px)')
  const mqNarrow = matchMedia('(max-width: 760px)')
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)')
  let cleanup = null

  function buildSticky() {
    root.className = 'vz-root'
    // 外层 sx-pin 给出滚动距离，内层 sx-stage 钉在导航栏下方（showcase.css）
    root.innerHTML = `<div class="track sx-pin"><div class="stage sx-stage">
      <div class="text">
        <div class="steps">${['现在', '接下来', '更长远'].map((t) => `<div class="step"><div class="bar"><i></i></div>${t}</div>`).join('')}</div>
        <div class="panels">${[0, 1, 2].map((k) => `<div class="panel">${panelHTML(k)}</div>`).join('')}</div>
        <p class="note">${NOTE}</p>
      </div>
    </div></div>`
    const stage = root.querySelector('.stage')
    const track = root.querySelector('.track')
    const d = createDiagram()
    stage.appendChild(d.fig)
    const panels = [...root.querySelectorAll('.panel')]
    const steps = [...root.querySelectorAll('.step')]
    const bars = steps.map((x) => x.querySelector('i'))

    let raf = 0
    let shown = -1
    const frame = () => {
      raf = 0
      const s = pinProgress(track)
      d.update(s)
      const act = s < ACTS[1][0] ? 0 : s < ACTS[2][0] ? 1 : 2
      if (act !== shown) {
        shown = act
        panels.forEach((p, i) => {
          p.classList.toggle('on', i === act)
          // 未显示的幕只是透明，要同时移出无障碍树，免得读屏读到
          if (i === act) p.removeAttribute('aria-hidden')
          else p.setAttribute('aria-hidden', 'true')
        })
        steps.forEach((p, i) => p.classList.toggle('on', i <= act))
      }
      panels.forEach((p, i) => setChat(p, actP(s, i), false, i === act))
      bars.forEach((b, i) => { b.style.width = actP(s, i) * 100 + '%' })
    }
    // 只在版块进入视口上下各一屏的范围内随滚动计算；进入范围时补算一次
    let near = true
    const onScroll = () => { if (near && !raf) raf = requestAnimationFrame(frame) }
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; onScroll() }, { rootMargin: '100% 0px' })
    io.observe(track)
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    frame()
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf) }
  }

  function buildFlat() {
    root.className = 'vz-root flat'
    root.innerHTML = `<div class="track"><div class="stage"></div></div>`
    const stage = root.querySelector('.stage')
    const big = mqNarrow.matches
    // 每幕结束时的示意图状态
    ;[0.335, 0.665, 1].forEach((s, k) => {
      const act = document.createElement('div')
      act.className = 'act'
      act.innerHTML = `<div class="panel">${panelHTML(k)}</div>`
      setChat(act.querySelector('.panel'), 1, true)
      const d = createDiagram({ big, crop: big && k < 2, side: big && k > 0 })
      d.update(s)
      act.appendChild(d.fig)
      stage.appendChild(act)
    })
    const note = document.createElement('p')
    note.className = 'note'
    note.textContent = NOTE
    stage.appendChild(note)
    return null
  }

  function render() {
    if (cleanup) cleanup()
    cleanup = (mqWide.matches && !mqReduce.matches) ? buildSticky() : buildFlat()
  }
  mqWide.addEventListener('change', render)
  mqNarrow.addEventListener('change', render)
  mqReduce.addEventListener('change', render)
  render()

  return () => {
    mqWide.removeEventListener('change', render)
    mqNarrow.removeEventListener('change', render)
    mqReduce.removeEventListener('change', render)
    if (cleanup) cleanup()
    root.innerHTML = ''
  }
}
