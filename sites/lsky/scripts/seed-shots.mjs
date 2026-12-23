// 准备截图实例：以管理员上传照片目录中的图片，建相册「旅行」并分享（不设访问码），把这些图片和相册公开到图片广场。
// 用法：LSKY_URL=http://127.0.0.1:18766 LSKY_PASSWORD=… node scripts/seed-shots.mjs <照片目录>
// 完成后打印相册 key 和分享 slug，截图时作为 LSKY_ALBUM、LSKY_SHARE 传给 screenshots.mjs
import { readdirSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
import { chromium } from 'playwright'

const base = process.env.LSKY_URL ?? 'http://127.0.0.1:18766'
const dir = process.argv[2]
const files = readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map((f) => join(dir, f))

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(base + '/login')
await page.locator('input[autocomplete="username"]').fill(process.env.LSKY_USER ?? 'admin')
await page.locator('input[type="password"]').fill(process.env.LSKY_PASSWORD)
await page.keyboard.press('Enter')
await page.waitForURL((u) => !u.pathname.startsWith('/login'))

const api = (method, path, body) =>
  page.evaluate(async ({ method, path, body }) => {
    const xsrf = decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '')
    const res = await fetch('/api/v3' + path, {
      method,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': xsrf },
      body: body && JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`${method} ${path}：${res.status}`)
    const text = await res.text()
    return text && JSON.parse(text)
  }, { method, path, body })

await page.goto(base + '/photos')
await page.waitForLoadState('networkidle')
await page.locator('input[type=file]').setInputFiles(files)
await page.getByText(`已上传 ${files.length} 张`, { exact: true }).waitFor({ timeout: 300000 })

const names = new Set(files.map((f) => basename(f, extname(f))))
const keys = (await api('GET', '/photos?per_page=100')).data.filter((p) => names.has(p.name)).map((p) => p.key)
const album = await api('POST', '/albums', { name: '旅行', description: '这几年旅途中拍的风景和街景' })
await api('POST', '/photos/batch', { action: 'add_to_album', keys, album: album.key })
await api('POST', '/photos/batch', { action: 'tag', keys, tags: ['旅行', '风景'] })
const share = await api('POST', '/shares', { album: album.key, title: '旅途风景' })
await api('PUT', `/albums/${album.key}/listing`, { listed: true })
for (const key of keys) await api('PUT', `/photos/${key}/listing`, { listed: true })
console.log(`LSKY_ALBUM=${album.key} LSKY_SHARE=${share.slug}`)
await browser.close()
