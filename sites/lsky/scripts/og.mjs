// 分享卡片的预览图（Open Graph、Twitter Card）：1200 × 630 的 public/og-v3.png，版式与 Keepbay 的分享图相同。
// 文件名不用 og.png：lsky.pro 的 CDN 长期缓存同名的旧图，换图时要换名（或请用户在 CDN 控制台刷新），站点配置的 ogImage 同步修改
// 深色底，左边是标识、站名和一句介绍，右边是首页的图片页截图（深色）。截图更新后重新运行。
// 另生成英文首页用的 og-v3-en.png：英文介绍，截图用英文界面的 gallery-en（没有时用中文的）。
//
// 用法：pnpm --filter ./sites/lsky og
// 需要：Playwright 的 Chromium
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'

const site = join(import.meta.dirname, '..')
const dataUrl = (file, type) => `data:${type};base64,${readFileSync(join(site, 'public', file)).toString('base64')}`

const html = ({ lang, tagline, shot }) => `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><style>
  * { margin: 0; box-sizing: border-box; }
  body {
    width: 1200px; height: 630px; overflow: hidden; position: relative;
    background: radial-gradient(ellipse 70% 80% at 85% 20%, #0a6c9066, transparent 70%), #0d1117;
    font-family: "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif; color: #f0f3f2;
  }
  .text { position: absolute; left: 72px; top: 0; bottom: 0; width: 420px; display: flex; flex-direction: column; justify-content: center; }
  .logo { width: 72px; height: 72px; margin-bottom: 32px; }
  h1 { font-size: 64px; font-weight: 700; letter-spacing: -1px; }
  p { margin-top: 16px; font-size: 30px; color: #a9b4b2; line-height: 1.5; }
  .shot {
    position: absolute; left: 540px; top: 90px; width: 820px; border-radius: 14px; overflow: hidden;
    border: 1px solid #ffffff22; box-shadow: 0 30px 80px #00000099;
  }
  .shot img { display: block; width: 100%; }
</style></head><body>
  <div class="text">
    <img class="logo" src="${dataUrl('logo.png', 'image/png')}" alt="">
    <h1>Lsky Pro+</h1>
    <p>${tagline}</p>
  </div>
  <div class="shot"><img src="${dataUrl(shot, 'image/webp')}" alt=""></div>
</body></html>`

const enShot = existsSync(join(site, 'public/screenshots/gallery-en-dark.webp')) ? 'screenshots/gallery-en-dark.webp' : 'screenshots/gallery-dark.webp'
const cards = [
  { out: 'public/og-v3.png', lang: 'zh-CN', tagline: '自部署的图床程序', shot: 'screenshots/gallery-dark.webp' },
  { out: 'public/og-v3-en.png', lang: 'en', tagline: 'Self-hosted image hosting', shot: enShot },
]

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  for (const card of cards) {
    await page.setContent(html(card))
    await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0))
    await page.screenshot({ path: join(site, card.out) })
    console.log(card.out)
  }
} finally {
  await browser.close()
}
