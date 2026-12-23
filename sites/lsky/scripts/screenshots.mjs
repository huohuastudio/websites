// 首页截图：登录 Lsky Pro+ 实例，按 1440 × 900 的窗口、2 倍像素截取完整界面，浅色、深色各一张，
// 存为 public/screenshots/<名称>-<light|dark>.webp，并把像素尺寸写进 .vitepress/theme/screenshots.json（首页组件按它设定宽高）。
//
// 用法：LSKY_URL=http://127.0.0.1:18766 LSKY_PASSWORD=… LSKY_ALBUM=<相册 key> LSKY_SHARE=<分享 slug> LSKY_UPLOAD_DIR=<目录> pnpm --filter ./sites/lsky shots [名称...]
// 不写名称时截全部。截图实例的准备（照片来源、相册和分享）见 scripts/README.md。
// queue 把 LSKY_UPLOAD_DIR/<light|dark>/ 中的图片上传到实例截上传队列，截完彻底删除，浅色、深色两套的图库保持一致。
// 只在可以随意改动的实例上运行。
// 名称不要用 2.x 官网用过的（photos、upload、dashboard 等）：lsky.pro 的 CDN 长期缓存同名的旧图，换名才能生效
// 需要 cwebp（brew install webp）。截图中不能出现"示例""测试"等字样：每张截图前检查页面文字，出现时报错
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'
import { chromium } from 'playwright'

const root = new URL('..', import.meta.url).pathname
const outDir = join(root, 'public/screenshots')
const manifestFile = join(root, '.vitepress/theme/screenshots.json')
const base = process.env.LSKY_URL ?? 'http://127.0.0.1:8766'
const user = process.env.LSKY_USER ?? 'admin'
const password = process.env.LSKY_PASSWORD
if (!password) throw new Error('请用 LSKY_PASSWORD 提供登录密码')

const VIEWPORT = { width: 1440, height: 900 }
const BANNED = /测试|示例|example|lorem/i

/** 关掉顶部的公告条，等图片加载完 */
async function settle(page) {
  await page.waitForLoadState('networkidle')
  const close = page.getByRole('button', { name: '关闭公告' })
  if (await close.isVisible()) await close.click()
  // 只等窗口中的图片：窗口外懒加载的图片不会开始加载
  await page.evaluate(() =>
    Promise.all(
      [...document.images]
        .filter((img) => img.getBoundingClientRect().top < innerHeight)
        .map((img) => img.complete || new Promise((r) => (img.onload = img.onerror = r))),
    ),
  )
  // 界面中显示的站点地址换成正式的样子，截图中不出现本机地址
  await page.evaluate((origin) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) walker.currentNode.nodeValue = walker.currentNode.nodeValue.replaceAll(origin, 'https://img.lsky.pro')
    for (const input of document.querySelectorAll('input, textarea')) input.value = input.value.replaceAll(origin, 'https://img.lsky.pro')
  }, new URL(base).origin)
  await page.waitForTimeout(400)
}

async function open(page, path) {
  await page.goto(base + path)
  await settle(page)
}

// 每张截图：打开页面并做好准备，guest 为 true 时用未登录的窗口
const shots = {
  // 首屏用：图库切到时间线视图（视图保存在账户偏好中，每次截图前都选一次）
  gallery: async (page) => {
    await open(page, '/photos')
    await page.getByRole('radio', { name: '时间线' }).or(page.getByRole('tab', { name: '时间线' })).or(page.getByRole('button', { name: '时间线' })).first().click()
    await settle(page)
  },
  queue: async (page, scheme) => {
    await open(page, '/photos')
    const dir = join(process.env.LSKY_UPLOAD_DIR ?? '', scheme)
    const files = readdirSync(dir).map((f) => join(dir, f))
    await page.locator('input[type=file]').setInputFiles(files)
    await page.getByText(`已上传 ${files.length} 张`, { exact: true }).waitFor({ timeout: 60000 })
    await settle(page)
    return async () => {
      const names = new Set(files.map((f) => basename(f, extname(f))))
      const keys = (await api(page, 'GET', '/photos?per_page=60')).data.filter((p) => names.has(p.name)).map((p) => p.key)
      await api(page, 'POST', '/photos/batch', { action: 'delete', keys })
      await api(page, 'POST', '/trash/purge', { keys })
    }
  },
  viewer: async (page) => {
    await open(page, '/photos')
    await page.getByRole('gridcell').first().dblclick()
    await page.getByRole('button', { name: '显示信息' }).click()
    await settle(page)
  },
  album: (page) => open(page, `/albums/${process.env.LSKY_ALBUM}`),
  share: { guest: true, prepare: (page) => open(page, `/s/${process.env.LSKY_SHARE}`) },
  rule: async (page) => {
    await open(page, '/settings/processing')
    await page.getByText('商品图').click()
    await settle(page)
  },
  appearance: (page) => open(page, '/settings/appearance'),
  users: (page) => open(page, '/admin/users'),
  pricing: { guest: true, prepare: (page) => open(page, '/pricing') },
  explore: (page) => open(page, '/explore'),
  overview: async (page) => {
    await open(page, '/admin/dashboard')
    // 模拟数据集中在最近几周，按 12 个月看时环比不会出现几千倍的增长
    await page.getByRole('button', { name: '12 个月' }).or(page.getByRole('radio', { name: '12 个月' })).or(page.getByRole('tab', { name: '12 个月' })).first().click()
    await settle(page)
  },
  tickets: async (page) => {
    await open(page, '/admin/tickets')
    await page.getByRole('row').nth(1).click()
    await settle(page)
  },
}

/** 以当前登录的会话调用接口，返回解析后的结果 */
async function api(page, method, path, body) {
  return page.evaluate(async ({ method, path, body }) => {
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
}

async function login(context) {
  const page = await context.newPage()
  await page.goto(base + '/login')
  await page.locator('input[autocomplete="username"]').fill(user)
  await page.locator('input[type="password"]').fill(password)
  await page.keyboard.press('Enter')
  await page.waitForURL((u) => !u.pathname.startsWith('/login'))
  await page.close()
}

/** PNG 转 WebP：有损（质量 90）和无损都试，存较小的 */
function toWebp(png, out) {
  const lossy = out + '.lossy'
  const lossless = out + '.lossless'
  execFileSync('cwebp', ['-quiet', '-q', '90', '-m', '6', png, '-o', lossy])
  execFileSync('cwebp', ['-quiet', '-lossless', '-z', '9', png, '-o', lossless])
  const [keep, drop] = statSync(lossy).size <= statSync(lossless).size ? [lossy, lossless] : [lossless, lossy]
  rmSync(drop)
  execFileSync('mv', [keep, out])
}

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(shots)
for (const name of names) if (!shots[name]) throw new Error(`没有这张截图：${name}`)

const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
const tmp = mkdtempSync(join(tmpdir(), 'lsky-shots-'))
const browser = await chromium.launch()
try {
  for (const scheme of ['light', 'dark']) {
    const options = { viewport: VIEWPORT, deviceScaleFactor: 2, colorScheme: scheme, locale: 'zh-CN', timezoneId: 'Asia/Shanghai' }
    const member = await browser.newContext(options)
    await login(member)
    const guest = await browser.newContext(options)
    for (const name of names) {
      const shot = typeof shots[name] === 'function' ? { prepare: shots[name] } : shots[name]
      const page = await (shot.guest ? guest : member).newPage()
      const cleanup = await shot.prepare(page, scheme)
      const theme = await page.evaluate(() => document.documentElement.dataset.theme)
      if (theme !== scheme) throw new Error(`${name}：界面是 ${theme}，应为 ${scheme}`)
      const banned = (await page.evaluate(() => document.body.innerText)).match(BANNED)
      if (banned) throw new Error(`${name}：页面中有"${banned[0]}"`)
      const png = join(tmp, `${name}-${scheme}.png`)
      await page.screenshot({ path: png })
      toWebp(png, join(outDir, `${name}-${scheme}.webp`))
      manifest[name] = { width: VIEWPORT.width * 2, height: VIEWPORT.height * 2 }
      await cleanup?.()
      console.log(`${name}-${scheme}`)
      await page.close()
    }
    await member.close()
    await guest.close()
  }
} finally {
  await browser.close()
  rmSync(tmp, { recursive: true })
}
writeFileSync(manifestFile, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2) + '\n')
