// @ts-nocheck
// 远程存储版块的等距电路板插图：左侧存储模组、中心带 Keepbay 标识的芯片、右侧文件夹，走线上有亮段和文件小方块循环流动。
// 从已选定的原型逐行移植（只把入口改成函数，供 KbRemote 在 onMounted 中调用）。buildIso 返回动画列表和 start/stop；
// reduce 为真时只画静止的图，不建动画。标注都在 class 为 rz-labels 的图层中，窄屏时整层隐藏、改用 HTML 列表
const NS = 'http://www.w3.org/2000/svg'
const U = 31 // 一个世界单位对应的像素
const C = Math.cos(Math.PI / 6), S = 0.5

// 等距投影
const P = (x, y, z = 0) => [(x - y) * C * U, (x + y) * S * U - z * U]
const pts = (arr) => arr.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')

export function buildIso(host: HTMLElement, reduce: boolean): { svg: SVGSVGElement; anims: Animation[]; start?: () => void; stop?: () => void } {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-580 -345 1160 680');
  svg.setAttribute('class', 'iso');
  svg.setAttribute('aria-hidden', 'true');
  host.appendChild(svg);

  const layers = {};
  for (const k of ['grid', 'trace', 'pulse', 'body', 'label']) {
    layers[k] = document.createElementNS(NS, 'g');
    if (k === 'label') layers[k].setAttribute('class', 'rz-labels');
    svg.appendChild(layers[k]);
  }
  const el = (layer, tag, attrs, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    (typeof layer === 'string' ? layers[layer] : layer).appendChild(e);
    return e;
  };

  // ---------- 地面网格与板子轮廓 ----------
  let gd = '';
  const G = 15;
  for (let i = -G; i <= G; i++) {
    const a = P(i, -G), b = P(i, G), c = P(-G, i), d = P(G, i);
    gd += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}M${c[0].toFixed(1)} ${c[1].toFixed(1)}L${d[0].toFixed(1)} ${d[1].toFixed(1)}`;
  }
  el('grid', 'path', { d: gd, class: 'grid' });
  el('grid', 'polygon', { points: pts([P(-12.5, -12.5), P(12.5, -12.5), P(12.5, 12.5), P(-12.5, 12.5)]), class: 'board' });
  // 地面扫描带：几根很淡的平行线，沿 x 方向横扫
  const sweep = el('grid', 'g', { class: 'sweep' });
  for (const o of [0, 0.3, 0.6, 1.4]) { const a = P(-12.5 + o, -12.5), b = P(-12.5 + o, 12.5); el(sweep, 'line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }); }
  // 板子角上的定位标记
  for (const [x, y, dx, dy] of [[-12, -12, 1, 1], [12, -12, -1, 1], [12, 12, -1, -1], [-12, 12, 1, -1]]) {
    el('grid', 'polyline', { points: pts([P(x + dx * 1.2, y), P(x, y), P(x, y + dy * 1.2)]), class: 'board' });
  }

  // ---------- 几何体 ----------
  // 任意多边形底面的直棱柱：画朝向观察者的侧面和顶面
  function prism(g, poly, z0, h, cls = ['ft', 'fx', 'fy']) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      area += a[0] * b[1] - b[0] * a[1];
    }
    const sides = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const n = area > 0 ? [dy, -dx] : [-dy, dx];
      if (n[0] + n[1] > 1e-6) sides.push({ a, b, n, m: (a[0] + b[0] + a[1] + b[1]) / 2 });
    }
    sides.sort((p, q) => p.m - q.m);
    for (const s of sides) {
      const c = s.n[0] > s.n[1] ? cls[1] : cls[2];
      el(g, 'polygon', { class: c, points: pts([P(s.a[0], s.a[1], z0), P(s.b[0], s.b[1], z0), P(s.b[0], s.b[1], z0 + h), P(s.a[0], s.a[1], z0 + h)]) });
    }
    return el(g, 'polygon', { class: cls[0], points: pts(poly.map(p => P(p[0], p[1], z0 + h))) });
  }
  const rect = (x, y, w, d) => [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
  const box = (g, x, y, z, w, d, h, cls) => prism(g, rect(x, y, w, d), z, h, cls);
  // y = y1 正面上的小面板（u 沿 x，v 沿 z）
  const faceY = (g, y, u0, u1, v0, v1, cls) =>
    el(g, 'polygon', { class: cls, points: pts([P(u0, y, v0), P(u1, y, v0), P(u1, y, v1), P(u0, y, v1)]) });
  const faceX = (g, x, u0, u1, v0, v1, cls) =>
    el(g, 'polygon', { class: cls, points: pts([P(x, u0, v0), P(x, u1, v0), P(x, u1, v1), P(x, u0, v1)]) });

  function cylinder(g, cx, cy, z0, r, h, bands = []) {
    const B = P(cx, cy, z0), T = P(cx, cy, z0 + h);
    const rx = r * Math.SQRT2 * C * U, ry = r * Math.SQRT2 * S * U;
    el(g, 'path', { class: 'fy', d: `M${B[0] - rx} ${B[1]}A${rx} ${ry} 0 0 0 ${B[0]} ${B[1] + ry}L${T[0]} ${T[1]}L${T[0] - rx} ${T[1]}Z` });
    el(g, 'path', { class: 'fx', d: `M${B[0]} ${B[1] + ry}A${rx} ${ry} 0 0 0 ${B[0] + rx} ${B[1]}L${T[0] + rx} ${T[1]}L${T[0]} ${T[1]}Z` });
    for (const t of bands) {
      const M = P(cx, cy, z0 + h * t);
      el(g, 'path', { class: 'ln', d: `M${M[0] - rx} ${M[1]}A${rx} ${ry} 0 0 0 ${M[0] + rx} ${M[1]}` });
    }
    return el(g, 'ellipse', { class: 'ft', cx: T[0], cy: T[1], rx, ry });
  }
  const ellipseAt = (g, cx, cy, z, r, cls) => {
    const c = P(cx, cy, z);
    return el(g, 'ellipse', { class: cls, cx: c[0], cy: c[1], rx: r * Math.SQRT2 * C * U, ry: r * Math.SQRT2 * S * U });
  };

  // ---------- 模组 ----------
  const mods = []; // { depth, draw(g) }
  const mod = (x, y, draw) => mods.push({ depth: x + y, draw });
  const folderTops = {};
  const R = { diskLeds: [], nasLeds: [], sftpLeds: [], chipLeds: [], bars: [], rings: [] };

  // 本机磁盘：叠放的硬盘
  mod(-9, -3, g => {
    const x = -10.3, y = -3.9, w = 2.6, d = 1.8;
    for (let i = 0; i < 3; i++) {
      const z = i * 0.62;
      box(g, x, y, z, w, d, 0.42);
      faceY(g, y + d, x + 2.05, x + 2.3, z + 0.14, z + 0.28, 'dt');
      R.diskLeds.push(faceY(g, y + d, x + 2.05, x + 2.3, z + 0.14, z + 0.28, 'led'));
      faceY(g, y + d, x + 0.25, x + 1.5, z + 0.18, z + 0.24, 'sl');
    }
  });
  // NAS：带盘位的盒子
  mod(-10, 2, g => {
    const x = -11.2, y = 0.9, w = 2.4, d = 2.2, h = 2.1;
    box(g, x - 0.2, y - 0.2, 0, w + 0.4, d + 0.4, 0.18);
    box(g, x, y, 0.18, w, d, h);
    for (let i = 0; i < 4; i++) faceY(g, y + d, x + 0.22 + i * 0.52, x + 0.6 + i * 0.52, 0.45, 1.95, 'sl');
    for (let i = 0; i < 4; i++) faceY(g, y + d, x + 0.33 + i * 0.52, x + 0.49 + i * 0.52, 1.72, 1.82, 'dt');
    for (let i = 0; i < 4; i++) R.nasLeds.push(faceY(g, y + d, x + 0.33 + i * 0.52, x + 0.49 + i * 0.52, 1.72, 1.82, 'led'));
    faceX(g, x + w, y + 0.3, y + 1.9, 1.9, 1.96, 'sl');
  });
  // S3 兼容存储：底座上的桶
  mod(-7, 6, g => {
    box(g, -8.5, 4.5, 0, 3, 3, 0.25);
    ellipseAt(g, -7, 6, 0.25, 1.35, 'ln');
    cylinder(g, -7, 6, 0.25, 1.05, 1.9, [0.33, 0.66]);
    ellipseAt(g, -7, 6, 2.15, 0.55, 'ln');
    R.rings.push(ellipseAt(g, -7, 6, 2.15, 0.82, 'tick hi'));
  });
  // WebDAV：扁平方板，顶面有几块焊盘
  mod(-3, 9, g => {
    const x = -4.6, y = 7.8, w = 3.2, d = 2.4;
    box(g, x, y, 0, w, d, 0.28);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      box(g, x + 0.35 + i * 0.95, y + 0.35 + j * 1.0, 0.28, 0.65, 0.65, 0.1);
    }
  });
  // SFTP：立着的机架
  mod(1, 10, g => {
    const x = 0.1, y = 9.1, w = 1.8, d = 1.8, h = 3.6;
    box(g, x - 0.35, y - 0.35, 0, w + 0.7, d + 0.7, 0.2);
    box(g, x, y, 0.2, w, d, h);
    for (let i = 0; i < 6; i++) {
      const z = 0.5 + i * 0.52;
      faceY(g, y + d, x + 0.15, x + w - 0.15, z, z + 0.05, 'sl');
      faceY(g, y + d, x + 0.2, x + 0.36, z + 0.17, z + 0.3, 'dt');
      R.sftpLeds.push(faceY(g, y + d, x + 0.2, x + 0.36, z + 0.17, z + 0.3, 'led'));
      faceX(g, x + w, y + 0.15, y + d - 0.15, z, z + 0.05, 'sl');
    }
  });

  // 装饰：带条状凸起的板子
  mod(-6, -8, g => {
    box(g, -7.6, -9, 0, 3.2, 2, 0.22);
    for (let i = 0; i < 4; i++) { const b = el(g, 'g', {}); box(b, -7.3 + i * 0.72, -8.75, 0.22, 0.38, 1.5, 0.3 + (i % 2) * 0.22); R.bars.push(b); }
  });
  // 装饰：带圆环的底座
  mod(5, 6, g => {
    box(g, 3.8, 4.8, 0, 2.4, 2.4, 0.3);
    ellipseAt(g, 5, 6, 0.3, 0.95, 'ln');
    ellipseAt(g, 5, 6, 0.3, 0.72, 'ln');
    R.rings.push(ellipseAt(g, 5, 6, 0.3, 0.84, 'tick'));
    cylinder(g, 5, 6, 0.3, 0.32, 0.7);
  });
  // 装饰：小芯片
  for (const [x, y] of [[-5.2, -1.4], [6.8, -3.8], [-1.8, 5.8], [3.2, -6.4], [8.4, 4.2]]) {
    mod(x, y, g => {
      box(g, x - 0.45, y - 0.3, 0, 0.9, 0.6, 0.22);
      for (let i = 0; i < 3; i++) faceY(g, y + 0.3, x - 0.32 + i * 0.28, x - 0.2 + i * 0.28, 0, 0.08, 'dt');
      R.chipLeds.push(el(g, 'polygon', { class: 'led', points: pts([P(x - 0.12, y - 0.12, 0.22), P(x + 0.12, y - 0.12, 0.22), P(x + 0.12, y + 0.12, 0.22), P(x - 0.12, y + 0.12, 0.22)]) }));
    });
  }
  // 装饰：立着的小长方体与小圆柱
  mod(-3, -7, g => box(g, -3.5, -7.5, 0, 1, 1, 1.4));
  mod(11, 7, g => cylinder(g, 11, 7, 0, 0.7, 0.9, [0.5]));

  // 文件夹
  const folderDefs = [
    { key: 'f0', x: -1, y: -10, name: '家庭相册', src: 'DISK' },
    { key: 'f1', x: 4, y: -9, name: '家庭文档', src: 'NAS' },
    { key: 'f2', x: 8, y: -7, name: '照片备份', src: 'S3 · R2' },
    { key: 'f3', x: 10, y: -3, name: '工作资料', src: 'WEBDAV' },
    { key: 'f4', x: 9, y: 2, name: '网站备份', src: 'SFTP · VPS' },
  ];
  for (const f of folderDefs) {
    mod(f.x, f.y, g => {
      const x0 = f.x - 1.3, y0 = f.y - 0.85, x1 = f.x + 1.3, y1 = f.y + 0.95;
      // 带页签的文件夹轮廓（页签在后边）
      prism(g, [[x0, y0 - 0.4], [x0 + 0.85, y0 - 0.4], [x0 + 1.1, y0], [x1, y0], [x1, y1], [x0, y1]], 0, 0.2);
      // 前盖
      box(g, x0, y0 + 0.32, 0.2, 2.6, 1.48, 0.12);
      const top = [P(x0, y0 + 0.32, 0.32), P(x1, y0 + 0.32, 0.32), P(x1, y1, 0.32), P(x0, y1, 0.32)];
      folderTops[f.key] = el(g, 'polygon', { class: 'ftflash', points: pts(top) });
    });
  }

  // Keepbay 芯片（中心）：薄基板 + 四边引脚 + 扁平金属顶盖 + 顶面标识
  let kFlash, orbit;
  const SB = 3.0, ZS = 0.22, LD = 1.9, ZL = ZS + 0.4;
  mod(0, 0, g => {
    box(g, -SB, -SB, 0, SB * 2, SB * 2, ZS);
    // 基板侧面的触点（可见的两面）
    for (let i = 0; i < 14; i++) {
      const u = -SB + 0.35 + i * 0.41;
      faceY(g, SB, u, u + 0.2, 0.05, ZS - 0.05, 'pin');
      faceX(g, SB, u, u + 0.2, 0.05, ZS - 0.05, 'pin');
    }
    // 基板顶面四边的焊点
    const pad = (x, y) => el(g, 'polygon', { class: 'pin', points: pts([P(x, y, ZS), P(x + 0.16, y, ZS), P(x + 0.16, y + 0.16, ZS), P(x, y + 0.16, ZS)]) });
    for (let i = 0; i < 12; i++) {
      const u = -SB + 0.5 + i * 0.43;
      pad(u, -SB + 0.22); pad(u, SB - 0.38); pad(-SB + 0.22, u); pad(SB - 0.38, u);
    }
    // 基板顶面的描边（偶尔沿一圈描出）
    orbit = el(g, 'polyline', { class: 'orbit', points: pts([P(-SB, -SB, ZS), P(SB, -SB, ZS), P(SB, SB, ZS), P(-SB, SB, ZS), P(-SB, -SB, ZS)]) });
    // 顶盖
    box(g, -LD, -LD, ZS, LD * 2, LD * 2, ZL - ZS, ['kt', 'kx', 'ky']);
    el(g, 'polyline', { class: 'kedge', points: pts([P(-LD, LD, ZL), P(LD, LD, ZL), P(LD, -LD, ZL)]) });
    el(g, 'line', { class: 'kedge', x1: P(LD, LD, ZL)[0], y1: P(LD, LD, ZL)[1], x2: P(LD, LD, ZS)[0], y2: P(LD, LD, ZS)[1] });
    kFlash = el(g, 'polygon', { class: 'flash', points: pts([P(-LD, -LD, ZL), P(LD, -LD, ZL), P(LD, LD, ZL), P(-LD, LD, ZL)]) });
    // 标识：logo.svg 的 24×24 坐标，u 沿世界 x、v 沿世界 y，用仿射矩阵贴到顶面
    const k = 2.5 / 24, o = P(-1.25, -1.25, ZL);
    const m = [k * C * U, k * S * U, -k * C * U, k * S * U, o[0], o[1]].map(v => +v.toFixed(3));
    const logo = el(g, 'g', { transform: `matrix(${m.join(' ')})` });
    const inner = el(logo, 'g', { transform: 'translate(12 12) scale(.74) translate(-12 -13.2)' });
    el(inner, 'path', { class: 'klogo-s', d: 'M3.5 10.5a8.5 8.5 0 0 0 17 0' });
    el(inner, 'rect', { class: 'klogo', x: 9, y: 6, width: 6, height: 7.5, rx: 1.6 });
    // 顶面的扫描线（盖在标识上）
    R.scan = el(g, 'line', { class: 'scan', x1: P(-LD + 0.05, -LD, ZL)[0], y1: P(-LD + 0.05, -LD, ZL)[1], x2: P(-LD + 0.05, LD, ZL)[0], y2: P(-LD + 0.05, LD, ZL)[1] });
  });

  // ---------- 走线 ----------
  // 正交折线的平行偏移（拐角处用两侧法线之和）
  function offsetPath(path, o) {
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    return path.map((p, i) => {
      const n1 = i > 0 ? nrm(path[i - 1], p) : null;
      const n2 = i < path.length - 1 ? nrm(p, path[i + 1]) : null;
      const n = n1 && n2 ? [n1[0] + n2[0], n1[1] + n2[1]] : (n1 || n2);
      return [p[0] + n[0] * o, p[1] + n[1] * o];
    });
  }
  const toD = (path) => 'M' + path.map(p => P(p[0], p[1]).map(v => v.toFixed(1)).join(' ')).join('L');
  const lenOf = (path) => { let L = 0; for (let i = 1; i < path.length; i++) { const a = P(...path[i - 1]), b = P(...path[i]); L += Math.hypot(b[0] - a[0], b[1] - a[1]); } return L; };

  const routesIn = [
    [[-9, -3], [-9, -1.4], [-3.0, -1.4]],
    [[-10, 2], [-10, 0.3], [-3.0, 0.3]],
    [[-7, 6], [-7, 1.7], [-3.0, 1.7]],
    [[-3, 9], [-3, 5], [-0.8, 5], [-0.8, 3.0]],
    [[1, 10], [1, 3.0]],
  ];
  const routesOut = [
    [[-1, -3.0], [-1, -10]],
    [[0.8, -3.0], [0.8, -6], [4, -6], [4, -9]],
    [[3.0, -1.6], [6, -1.6], [6, -7], [8, -7]],
    [[3.0, 0], [10, 0], [10, -3]],
    [[3.0, 1.4], [9, 1.4], [9, 2]],
  ];
  const counts = [3, 2, 3, 2, 2, 2, 3, 2, 3, 2];
  [...routesIn, ...routesOut].forEach((r, i) => {
    const n = counts[i];
    for (let k = 0; k < n; k++) {
      const o = (k - (n - 1) / 2) * 0.26;
      const cls = i === 2 && k === 1 ? 'tr hi' : 'tr';
      el('trace', 'path', { class: cls, d: toD(o ? offsetPath(r, o) : r) });
    }
  });
  // 装饰走线
  const deco = [
    [[-6, -8], [-6, -5], [-9, -5], [-9, -3]],
    [[-6, -8], [-1, -8], [-1, -10]],
    [[5, 6], [5, 3.6], [1.8, 3.6], [1.8, 3.0]],
    [[5, 6], [8.4, 6], [8.4, 4.2]],
    [[11, 7], [11, 4.2], [8.4, 4.2]],
    [[-5.2, -1.4], [-5.2, -4.5], [-3, -4.5], [-3, -7]],
    [[3.2, -6.4], [3.2, -4.2], [6.8, -4.2], [6.8, -3.8]],
    [[-1.8, 5.8], [-1.8, 7.2], [-3, 7.2]],
    [[-10, 2], [-12, 2], [-12, 6], [-8.5, 6]],
  ];
  deco.forEach((r, i) => {
    const n = i % 3 === 0 ? 2 : 1;
    for (let k = 0; k < n; k++) el('trace', 'path', { class: 'tr', d: toD(n > 1 ? offsetPath(r, (k - 0.5) * 0.24) : r) });
  });
  // 走线端点的焊盘
  for (const r of [...routesIn, ...routesOut, ...deco]) {
    for (const p of [r[0], r[r.length - 1]]) {
      const c = P(...p);
      el('trace', 'circle', { class: 'pad', cx: c[0].toFixed(1), cy: c[1].toFixed(1), r: 1.6 });
    }
  }

  // 模组按深度绘制（远的先画）
  mods.sort((a, b) => a.depth - b.depth);
  for (const m of mods) { const g = el('body', 'g', {}); m.draw(g); }

  // ---------- 标注 ----------
  function label(world, dx, dy, lines) {
    const a = P(...world);
    const ex = a[0] + dx, ey = a[1] + dy;
    const dir = dx >= 0 ? 1 : -1;
    el('label', 'polyline', { class: 'lead-ln sm', points: `${a[0].toFixed(1)},${a[1].toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)} ${(ex + dir * 10).toFixed(1)},${ey.toFixed(1)}` });
    el('label', 'circle', { class: 'pad sm', cx: a[0].toFixed(1), cy: a[1].toFixed(1), r: 1.4 });
    const out = [];
    lines.forEach((ln, i) => {
      out.push(el('label', 'text', {
        x: (ex + dir * 14).toFixed(1), y: (ey + 3.5 + i * 13).toFixed(1),
        'text-anchor': dir > 0 ? 'start' : 'end', class: ln.cls || '',
      }, ln.t));
    });
    return out;
  }
  label([-10.3, -3.9, 1.7], -26, -22, [{ t: 'DISK' }, { t: '本机磁盘', cls: 'sub cn sm' }]);
  label([-11.2, 0.9, 2.3], -24, -18, [{ t: 'NAS · SMB' }, { t: 'BAY 4', cls: 'sub sm' }]);
  const s3Lab = label([-8.5, 7.5, 0.25], -24, 18, [{ t: 'S3 · R2' }, { t: 'OSS · COS · MINIO', cls: 'sub sm' }, { t: '↑ 12.4 MB/s', cls: 'sub sm' }]);
  const davLab = label([-4.6, 10.2, 0.28], -24, 20, [{ t: 'WEBDAV' }, { t: '坚果云 · NEXTCLOUD', cls: 'sub sm' }, { t: '↓ 3.1 MB/s', cls: 'sub sm' }]);
  label([0.1, 10.9, 1.2], -30, 40, [{ t: 'SFTP · VPS' }, { t: 'PORT 22', cls: 'sub sm' }]);

  const kLab = label([-LD, -LD, ZL], -40, -62, [{ t: '01 · KEEPBAY', cls: 'k' }, { t: 'INDEX 12 408', cls: 'sub sm' }]);
  const counter = kLab[1];

  const fl0 = label([-2.3, -10.85, 0.32], -22, -16, [{ t: '家庭相册', cls: 'cn' }, { t: 'DISK · 1 284', cls: 'sub sm' }]);
  const fl1 = label([5.3, -9.85, 0.32], 22, -16, [{ t: '家庭文档', cls: 'cn' }, { t: 'NAS · 836', cls: 'sub sm' }]);
  const fl2 = label([9.3, -7.85, 0.32], 22, -14, [{ t: '照片备份', cls: 'cn' }, { t: 'S3 · R2 · 4 207', cls: 'sub sm' }]);
  const fl3 = label([11.3, -3.85, 0.32], 22, -10, [{ t: '工作资料', cls: 'cn' }, { t: 'WEBDAV · 312', cls: 'sub sm' }]);
  const fl4 = label([10.3, 2.95, 0.32], 24, 16, [{ t: '网站备份', cls: 'cn' }, { t: 'SFTP · VPS · 58', cls: 'sub sm' }]);

  label([5, 6.6, 0.3], 26, 26, [{ t: 'R 45', cls: 'sm' }]);
  label([-7.6, -9, 0.5], 20, -26, [{ t: 'BUS 04', cls: 'sm' }]);

  // 方块高度的尺寸线
  R.dims = [];
  {
    const g = el('label', 'g', { class: 'sm' });
    const dimLine = (x1, y1, x2, y2) => R.dims.push(el(g, 'line', { class: 'dim', x1, y1, x2, y2, pathLength: 100 }));
    const x = SB + 0.9, y = SB;
    const a = P(x, y, 0), b = P(x, y, ZL);
    dimLine(a[0], a[1], b[0], b[1]);
    for (const p of [a, b]) dimLine(p[0] - 4, p[1] + 2.3, p[0] + 4, p[1] - 2.3);
    el(g, 'text', { x: a[0] + 8, y: (a[1] + b[1]) / 2 + 3 }, 'Z 45');
    // 底座宽度的尺寸线
    const c = P(-SB, SB + 1.1), d = P(SB, SB + 1.1);
    dimLine(c[0], c[1], d[0], d[1]);
    for (const p of [c, d]) dimLine(p[0], p[1] - 4, p[0], p[1] + 4);
    el(g, 'text', { x: (c[0] + d[0]) / 2 + 10, y: (c[1] + d[1]) / 2 + 14 }, '128 MM');
  }

  // ---------- 动画 ----------
  const anims = [];
  if (reduce) return { svg, anims };
  const loop = (node, kf, opt) => { const a = node.animate(kf, Object.assign({ iterations: Infinity }, opt)); anims.push(a); return a; };
  const rand = (a, b) => a + Math.random() * (b - a);
  const tr = (p) => `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`;

  // 1. 走线上持续、并发的亮段：长度、速度、相位各不相同
  [...routesIn, ...routesOut].forEach((r, i) => {
    const lanes = counts[i] === 3 ? [0, -0.26, 0.26] : [-0.13, 0.13];
    const howMany = i % 3 === 0 ? 1 : 2;
    for (let k = 0; k < howMany; k++) {
      const path = offsetPath(r, lanes[k % lanes.length]);
      const L = lenOf(path), seg = rand(8, 20), v = rand(70, 125), gap = L * rand(0.5, 1.6);
      const dur = (L + seg + gap) / v * 1000;
      const p = el('pulse', 'path', { class: 'pulse', d: toD(path), 'stroke-dasharray': `${seg.toFixed(1)} ${(L + seg * 2 + gap).toFixed(1)}`, 'stroke-dashoffset': seg.toFixed(1) });
      const f = (L + seg) / (L + seg + gap);
      loop(p, [{ strokeDashoffset: seg, offset: 0 }, { strokeDashoffset: -L, offset: f }, { strokeDashoffset: -L, offset: 1 }],
        { duration: dur, delay: -rand(0, dur), easing: 'linear' });
    }
  });

  // 2. 小方块（文件）：从存储流入中心，停一下，再流向对应的文件夹
  const files = [];
  const VF = 58;
  routesIn.forEach((rin, i) => {
    const rout = routesOut[i];
    const tin = lenOf(rin) / VF * 1000, dwell = 900, tout = lenOf(rout) / VF * 1000, rest = 1400;
    const Tt = tin + dwell + tout + rest;
    const kfs = [];
    const addPath = (path, t0, td) => {
      const L = lenOf(path); let acc = 0;
      path.forEach((pt, j) => {
        if (j > 0) { const a = P(...path[j - 1]), b = P(...pt); acc += Math.hypot(b[0] - a[0], b[1] - a[1]); }
        kfs.push({ t: t0 + td * acc / L, p: P(...pt) });
      });
    };
    addPath(rin, 0, tin);
    kfs.push({ t: tin + dwell, p: P(...rin[rin.length - 1]) });
    addPath(rout, tin + dwell + 1, tout - 1);
    kfs.push({ t: Tt, p: P(...rout[rout.length - 1]) });
    const kT = kfs.map(k => ({ transform: tr(k.p), offset: Math.min(k.t / Tt, 1) }));
    const o = (t) => t / Tt;
    const kO = [
      { opacity: 0, offset: 0 }, { opacity: 1, offset: o(300) }, { opacity: 1, offset: o(tin - 250) }, { opacity: 0, offset: o(tin) },
      { opacity: 0, offset: o(tin + dwell) }, { opacity: 1, offset: o(tin + dwell + 300) }, { opacity: 1, offset: o(tin + dwell + tout - 350) },
      { opacity: 0, offset: o(tin + dwell + tout) }, { opacity: 0, offset: 1 },
    ];
    for (let c = 0, nf = i % 2 === 0 ? 2 : 1; c < nf; c++) {
      const g = el('pulse', 'g', { class: 'file' });
      box(g, -0.2, -0.2, 0, 0.4, 0.4, 0.4, ['kt', 'kx', 'ky']);
      const phase = (c * Tt / 2 + rand(0, Tt * 0.3) + i * 700) % Tt;
      const a = loop(g, kT, { duration: Tt, delay: -phase, easing: 'linear' });
      loop(g, kO, { duration: Tt, delay: -phase });
      files.push({ a, Tt, phase, tc: tin, tf: tin + dwell + tout - 200, folder: i, last: phase });
    }
  });

  // 3. 存储模组的指示灯
  const flicker = (node, dur, steps, peak, prob) => {
    const kf = [];
    for (let s = 0; s < steps; s++) kf.push({ opacity: Math.random() < prob ? peak : 0, offset: s / steps, easing: 'steps(1, end)' });
    kf.push({ opacity: kf[0].opacity, offset: 1 });
    loop(node, kf, { duration: dur, delay: -rand(0, dur) });
  };
  R.diskLeds.forEach(n => flicker(n, rand(3000, 5200), 16, 0.9, 0.45));
  R.nasLeds.forEach(n => flicker(n, rand(6400, 10400), 10, 0.85, 0.6));
  R.chipLeds.forEach((n, i) => { if (i % 2 === 0) flicker(n, rand(4400, 6800), 6, 0.8, 0.4); });
  R.sftpLeds.forEach((n, i) => loop(n, [
    { opacity: 0, offset: 0 }, { opacity: 0.9, offset: 0.06 }, { opacity: 0.9, offset: 0.34 }, { opacity: 0, offset: 0.4 }, { opacity: 0, offset: 1 },
  ], { duration: 8400, delay: -(R.sftpLeds.length - i) * 1040 }));

  // 圆环刻度慢慢转动（S3 桶顶面、R 45 底座）
  R.rings.forEach((n, i) => {
    n.setAttribute('pathLength', 100);
    n.setAttribute('stroke-dasharray', i === 0 ? '1.2 3.8' : '0.8 1.7');
    loop(n, [{ strokeDashoffset: 0 }, { strokeDashoffset: i === 0 ? -100 : 100 }], { duration: i === 0 ? 30000 : 48000, easing: 'linear' });
  });

  // 4. BUS 04 的凸条依次抬起再落下
  R.bars.forEach((b, i) => loop(b, [
    { transform: 'translate(0px, 0px)', offset: 0 }, { transform: 'translate(0px, -3px)', offset: 0.1 },
    { transform: 'translate(0px, 0px)', offset: 0.22 }, { transform: 'translate(0px, 0px)', offset: 1 },
  ], { duration: 7000, delay: -7000 + i * 500, easing: 'ease-in-out' }));

  // 5. 中心方块顶面的扫描线
  const sd = P(LD * 2 - 0.1, 0);
  loop(R.scan, [{ transform: 'translate(0px, 0px)', offset: 0 }, { transform: tr(sd), offset: 0.42 }, { transform: tr(sd), offset: 1 }], { duration: 5600, easing: 'ease-in-out' });
  loop(R.scan, [{ opacity: 0, offset: 0 }, { opacity: 0.9, offset: 0.06 }, { opacity: 0.9, offset: 0.36 }, { opacity: 0, offset: 0.44 }, { opacity: 0, offset: 1 }], { duration: 5600 });

  // 6. 分类标签：在方块上方弹出，停一下，再沿走线飞向文件夹
  const tags = [['照片', 0], ['证件', 1], ['发票', 3], ['合同', 3]];
  const TG = 26000;
  tags.forEach(([name, fi], i) => {
    const g = el('label', 'g', { class: 'tag' });
    el(g, 'rect', { x: -15, y: -9, width: 30, height: 15, rx: 2 });
    el(g, 'text', { x: 0, y: 2.4, 'text-anchor': 'middle' }, name);
    const p0 = P(0, 0, 1.6), p1 = P(0, 0, 2.6);
    const route = routesOut[fi].map(p => P(p[0], p[1], 1.6));
    const pts2 = [p1, ...route];
    let total = 0; const acc = [0];
    for (let j = 1; j < pts2.length; j++) { total += Math.hypot(pts2[j][0] - pts2[j - 1][0], pts2[j][1] - pts2[j - 1][1]); acc.push(total); }
    const kf = [{ transform: tr(p0), opacity: 0, offset: 0 }, { transform: tr(p1), opacity: 1, offset: 0.03 }];
    pts2.forEach((p, j) => kf.push({ transform: tr(p), opacity: 1, offset: 0.13 + 0.22 * acc[j] / total }));
    kf.push({ transform: tr(pts2[pts2.length - 1]), opacity: 0, offset: 0.38 }, { transform: tr(pts2[pts2.length - 1]), opacity: 0, offset: 1 });
    loop(g, kf, { duration: TG, delay: -(TG - i * TG / 4) % TG, easing: 'ease-in-out' });
  });

  // 7. 底座边线描圈
  const ringLen = 8 * SB * U;
  orbit.setAttribute('stroke-dasharray', `${ringLen} ${ringLen}`);
  orbit.setAttribute('stroke-dashoffset', ringLen);
  loop(orbit, [
    { strokeDashoffset: ringLen, opacity: 0, offset: 0 },
    { strokeDashoffset: ringLen, opacity: 0.9, offset: 0.62 },
    { strokeDashoffset: 0, opacity: 0.9, offset: 0.78 },
    { strokeDashoffset: 0, opacity: 0, offset: 0.9 },
    { strokeDashoffset: 0, opacity: 0, offset: 1 },
  ], { duration: 15000, easing: 'ease-in-out' });

  // 8. 尺寸线偶尔重新描一遍
  R.dims.forEach(n => n.setAttribute('stroke-dasharray', '100 100'));
  R.dims.forEach((n, i) => loop(n, [
    { strokeDashoffset: 0, offset: 0 }, { strokeDashoffset: 0, offset: 0.8 }, { strokeDashoffset: 100, offset: 0.83 }, { strokeDashoffset: 0, offset: 0.95 }, { strokeDashoffset: 0, offset: 1 },
  ], { duration: 11000, delay: -(i < 3 ? 0 : 5000) - i * 80, easing: 'ease-in-out' }));

  // 9. 地面扫描带
  loop(sweep, [{ transform: 'translate(0px, 0px)' }, { transform: tr(P(25, 0)) }], { duration: 10000, easing: 'linear' });
  loop(sweep, [{ opacity: 0, offset: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.88 }, { opacity: 0, offset: 1 }], { duration: 10000 });

  // 到达事件：只读取动画时间，触发一次性的闪动和数字变化
  const fls = [fl0, fl1, fl2, fl3, fl4];
  const fCount = [1284, 836, 4207, 312, 58];
  const fSrc = folderDefs.map(f => f.src);
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  // 一次性的闪动：登记到 flashes，暂停（离开视口）和卸载时一并取消
  const flashes = new Set();
  const once = (node, peak, dur) => {
    const a = node.animate([{ opacity: 0 }, { opacity: peak, offset: 0.12 }, { opacity: 0 }], { duration: dur, easing: 'ease-out' });
    flashes.add(a);
    a.onfinish = () => flashes.delete(a);
  };
  let idx = 12408, rates = [12.4, 3.1], lastRate = 0, raf = 0;
  const frame = (now) => {
    for (const f of files) {
      const ct = f.a.currentTime;
      if (ct == null) continue;
      const loc = (ct + f.phase) % f.Tt;
      const hit = (t) => f.last <= loc ? (f.last < t && t <= loc) : (t > f.last || t <= loc);
      if (hit(f.tc)) { once(kFlash, 0.42, 1300); idx += 1 + Math.floor(Math.random() * 6); counter.textContent = 'INDEX ' + fmt(idx); }
      if (hit(f.tf)) {
        once(folderTops[folderDefs[f.folder].key], 0.3, 1600);
        fCount[f.folder] += 1;
        fls[f.folder][1].textContent = fSrc[f.folder] + ' · ' + fmt(fCount[f.folder]);
      }
      f.last = loc;
    }
    if (now - lastRate > 2600) {
      lastRate = now;
      rates = [Math.min(16, Math.max(9, rates[0] + rand(-0.6, 0.6))), Math.min(4.5, Math.max(1.8, rates[1] + rand(-0.3, 0.3)))];
      s3Lab[2].textContent = '↑ ' + rates[0].toFixed(1) + ' MB/s';
      davLab[2].textContent = '↓ ' + rates[1].toFixed(1) + ' MB/s';
    }
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; for (const a of flashes) a.cancel(); flashes.clear(); };
  return { svg, anims, start, stop };
}
