// 首页截图：登录 Lsky Pro+ 实例，每张截两种尺寸，浅色、深色各一套，存为 public/screenshots/<名称><后缀>-<light|dark>.webp，
// 并把像素尺寸写进 .vitepress/theme/screenshots.json（首页组件按它设定宽高）：
// - desk：1440 × 900 的窗口按 2 倍截完整界面，宽屏下显示
// - mobile：390 × 700 按 3 倍截程序的手机布局（后缀 -mobile），首页在 ≤760px 时换用这张。
//   完整界面缩到手机宽度只有约 0.22 倍，文字看不清（做法同 Keepbay）。按真手机模拟（isMobile、hasTouch），否则页面右侧留出滚动条的宽度
//
// 用法：LSKY_URL=http://lsky.localhost:8770 LSKY_PASSWORD=… LSKY_ALBUM=<相册 key> LSKY_SHARE=<分享 slug> LSKY_UPLOAD_DIR=<目录> pnpm --filter ./sites/lsky shots [名称...]
// 不写名称时截全部；LSKY_SIZES=mobile（或 desk）只截一种尺寸。截图实例的准备（演示数据、相册和分享）见 scripts/README.md。
// queue 把 LSKY_UPLOAD_DIR/<light|dark>/ 中的图片上传到实例截上传队列，截完彻底删除，浅色、深色两套的图库保持一致。
// 只在可以随意改动的实例上运行。
// lsky.pro 的 CDN 按地址长期缓存图片（不理会源站的 max-age）：清单中每张截图另记文件摘要 v，首页按 ?v= 引用，重截后地址随之改变。
// 名称也不要用 2.x 官网用过的（photos、upload、dashboard 等），那些地址不带查询参数，已缓存的是旧图
// 需要 cwebp（brew install webp）。截图中不能出现"示例""测试"等字样：每张截图前检查页面文字，出现时报错
// LSKY_LANG=en 截英文界面（英文首页用）：浏览器语言为 en-US，名称加 -en（清单中的 <名称>-en，文件 <名称>-en<后缀>-<主题>.webp），
// 不覆盖中文的截图。实例的站点默认语言和管理员的界面语言要设为 English，演示数据先用 seed-shots-en.mjs 改为英文
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'
import { chromium } from 'playwright'

const root = new URL('..', import.meta.url).pathname
const outDir = join(root, 'public/screenshots')
const manifestFile = join(root, '.vitepress/theme/screenshots.json')
const base = process.env.LSKY_URL ?? 'http://lsky.localhost:8770'
const user = process.env.LSKY_USER ?? 'admin'
const password = process.env.LSKY_PASSWORD
if (!password) throw new Error('请用 LSKY_PASSWORD 提供登录密码')

const SIZES = {
  desk: { suffix: '', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  mobile: { suffix: '-mobile', viewport: { width: 390, height: 700 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
}
const EN = process.env.LSKY_LANG === 'en'
const BANNED = EN ? /\b(?:demo|test|sample|example|lorem)\b/i : /测试|示例|演示|example|lorem/i

// 按界面文字或演示数据定位元素时用的文字，随界面语言变化（英文的演示数据见 seed-shots-en.mjs）
const TEXT = EN
  ? {
      dismiss: 'Dismiss announcement',
      timeline: 'Timeline',
      uploaded: (n) => `${n} uploaded`,
      showInfo: 'Show info',
      tallPhoto: 'Chania Lighthouse',
      rule: 'Product images',
      deleteRule: 'Delete rule',
      year: '365 days',
      months: '12 months',
      firstChart: /^Actions for .+ chart$/,
      ticket: "Can I download an album's originals in bulk?",
      lastReply: 'Thanks, the download worked.',
    }
  : {
      dismiss: '关闭公告',
      timeline: '时间线',
      uploaded: (n) => `已上传 ${n} 张`,
      showInfo: '显示信息',
      tallPhoto: '哈尼亚灯塔',
      rule: '商品图',
      deleteRule: '删除规则',
      year: '365 天',
      months: '12 个月',
      firstChart: '新增用户图表的操作',
      ticket: '能否批量导出相册中的原图',
      lastReply: '好的，已经下载好了，谢谢。',
    }

/** 关掉顶部的公告条，等图片加载完 */
async function settle(page) {
  await page.waitForLoadState('networkidle')
  const close = page.getByRole('button', { name: TEXT.dismiss })
  if (await close.isVisible()) await close.click()
  // 只等窗口中显示的图片：窗口外和隐藏的（手机布局中收起的侧栏等）懒加载图片不会开始加载
  await page.evaluate(() =>
    Promise.all(
      [...document.images]
        .filter((img) => {
          const box = img.getBoundingClientRect()
          return box.width > 0 && box.bottom > 0 && box.top < innerHeight
        })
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

/** 点选分段控件中的一项（单选、标签页或按钮） */
async function choose(page, name) {
  await page.getByRole('radio', { name }).or(page.getByRole('tab', { name })).or(page.getByRole('button', { name })).first().click()
}

/** 滚动页面，让元素的上沿位于窗口的 top 像素处 */
async function scrollTo(page, locator, top) {
  await locator.first().evaluate((el, top) => {
    // 程序的页面在内层容器中滚动；分段控件等小元素也会有溢出，只认高度超过半个窗口的容器
    const scrolls = (box) => box.clientHeight > innerHeight / 2 && box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY)
    let box = el.parentElement
    while (box && !scrolls(box)) box = box.parentElement
    const scroller = box ?? document.scrollingElement
    scroller.scrollTop += el.getBoundingClientRect().top - top
  }, top)
  await settle(page)
}

// 每张截图：打开页面并做好准备（第二个参数是主题和是否手机尺寸），guest 为 true 时用未登录的窗口
const shots = {
  // 首屏用：图库切到时间线视图（视图保存在账户偏好中，每次截图前都选一次）
  gallery: async (page) => {
    await open(page, '/photos')
    await choose(page, TEXT.timeline)
    await settle(page)
  },
  queue: async (page, { scheme }) => {
    await open(page, '/photos')
    const dir = join(process.env.LSKY_UPLOAD_DIR ?? '', scheme)
    const files = readdirSync(dir).map((f) => join(dir, f))
    await page.locator('input[type=file]').setInputFiles(files)
    await page.getByText(TEXT.uploaded(files.length), { exact: true }).waitFor({ timeout: 60000 })
    await settle(page)
    return async () => {
      const names = new Set(files.map((f) => basename(f, extname(f))))
      const keys = (await api(page, 'GET', '/photos?per_page=60')).data.filter((p) => names.has(p.name)).map((p) => p.key)
      await api(page, 'POST', '/photos/batch', { action: 'delete', keys })
      await api(page, 'POST', '/trash/purge', { keys })
    }
  },
  // 宽屏打开第一张并显示信息栏。手机上信息栏与图片左右并排，图片只剩一条：改为打开一张竖幅的照片，不显示信息栏
  viewer: async (page, { mobile }) => {
    await open(page, '/photos')
    if (!mobile) {
      await page.getByRole('gridcell').first().dblclick()
      await page.getByRole('button', { name: TEXT.showInfo }).click()
    } else {
      // 图库按需渲染格子，这张可能不在页面中：按名称查出 key，直接打开查看器的地址
      const photo = (await api(page, 'GET', '/photos?per_page=100')).data.find((p) => p.name === TEXT.tallPhoto)
      await open(page, `/photos?view=${photo.key}`)
    }
    await settle(page)
  },
  album: (page) => open(page, `/albums/${process.env.LSKY_ALBUM}`),
  share: { guest: true, prepare: (page) => open(page, `/s/${process.env.LSKY_SHARE}`) },
  // 手机上页面底部的「删除规则」按钮正好落在窗口下沿：往下滚一点，让它完整露出
  rule: async (page, { mobile }) => {
    await open(page, '/settings/processing')
    await page.getByText(TEXT.rule).click()
    await settle(page)
    if (mobile) await scrollTo(page, page.getByRole('button', { name: TEXT.deleteRule }), 700 - 64)
  },
  appearance: (page) => open(page, '/settings/appearance'),
  // 页面编辑器：左侧是版块列表，右侧是预览（站点自己的首页，在 iframe 中）。预览中的图片加载完再截
  editor: async (page) => {
    await open(page, '/admin/appearance')
    const preview = page.frameLocator('iframe').first()
    await preview.locator('h1').first().waitFor()
    await page.waitForLoadState('networkidle')
    await preview.locator('body').evaluate((body) =>
      Promise.all([...body.ownerDocument.images].filter((img) => img.loading !== 'lazy' || img.getBoundingClientRect().top < innerHeight).map((img) => img.complete || new Promise((r) => (img.onload = img.onerror = r)))),
    )
    await page.waitForTimeout(800)
  },
  users: (page) => open(page, '/admin/users'),
  // 各套餐都切到年付：年付的价格带限时活动价和剩余时间
  pricing: {
    guest: true,
    prepare: async (page, { mobile }) => {
      await open(page, '/pricing')
      for (const option of await page.getByRole('radio', { name: TEXT.year }).all()) await option.click()
      await settle(page)
      // 手机上套餐卡片排成一列，第二张的价格落在窗口下沿：往下滚，让它完整露出
      if (mobile) await scrollTo(page, page.getByRole('radio', { name: TEXT.year }).last(), 700 - 150)
    },
  },
  explore: (page) => open(page, '/explore'),
  overview: async (page, { mobile }) => {
    await open(page, '/admin/dashboard')
    await choose(page, TEXT.months)
    await settle(page)
    // 手机上待处理事项和指标卡片排成一列，图表在很下面：滚到第一张图表
    if (mobile) await scrollTo(page, page.getByRole('button', { name: TEXT.firstChart }).first(), 80)
  },
  // 打开有三条对话的那张工单。手机上工单信息在对话上面：滚到底，露出全部对话
  tickets: async (page, { mobile }) => {
    await open(page, '/admin/tickets')
    await page.getByText(TEXT.ticket).first().click()
    await settle(page)
    if (mobile) await scrollTo(page, page.getByText(TEXT.lastReply), 700 - 160)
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
/** 清单中的名称和文件名的前缀：英文界面的加 -en */
const keyOf = (name) => (EN ? `${name}-en` : name)
for (const name of names) if (!shots[name]) throw new Error(`没有这张截图：${name}`)
const sizes = (process.env.LSKY_SIZES ?? 'desk,mobile').split(',')
for (const size of sizes) if (!SIZES[size]) throw new Error(`没有这种尺寸：${size}`)

const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
const tmp = mkdtempSync(join(tmpdir(), 'lsky-shots-'))
const browser = await chromium.launch()
try {
  for (const size of sizes) {
    const { suffix, ...device } = SIZES[size]
    for (const scheme of ['light', 'dark']) {
      const options = { ...device, colorScheme: scheme, locale: EN ? 'en-US' : 'zh-CN', timezoneId: 'Asia/Shanghai' }
      const member = await browser.newContext(options)
      await login(member)
      const guest = await browser.newContext(options)
      for (const name of names) {
        const shot = typeof shots[name] === 'function' ? { prepare: shots[name] } : shots[name]
        const page = await (shot.guest ? guest : member).newPage()
        const cleanup = await shot.prepare(page, { scheme, mobile: size === 'mobile' })
        const theme = await page.evaluate(() => document.documentElement.dataset.theme)
        if (theme !== scheme) throw new Error(`${name}：界面是 ${theme}，应为 ${scheme}`)
        const banned = (await page.evaluate(() => document.body.innerText)).match(BANNED)
        if (banned) throw new Error(`${name}：页面中有"${banned[0]}"`)
        const key = keyOf(name)
        const png = join(tmp, `${key}${suffix}-${scheme}.png`)
        await page.screenshot({ path: png })
        toWebp(png, join(outDir, `${key}${suffix}-${scheme}.webp`))
        const pixels = { width: device.viewport.width * device.deviceScaleFactor, height: device.viewport.height * device.deviceScaleFactor }
        manifest[key] = size === 'desk' ? { ...manifest[key], ...pixels } : { ...manifest[key], mobile: pixels }
        await cleanup?.()
        console.log(`${key}${suffix}-${scheme}`)
        await page.close()
      }
      await member.close()
      await guest.close()
    }
  }
} finally {
  await browser.close()
  rmSync(tmp, { recursive: true })
}
// 文件内容的摘要，首页引用截图时加在查询参数中（?v=）：lsky.pro 的 CDN 按完整地址长期缓存图片，重截后不换名也能更新
// 只认这张截图自己的文件（<名称>[-mobile]-<主题>.webp）：按前缀匹配会把 gallery-en-* 也算进 gallery
for (const key of names.map(keyOf)) {
  const own = new RegExp(`^${key}(?:-mobile)?-(?:light|dark)\\.webp$`)
  const hash = createHash('sha256')
  for (const file of readdirSync(outDir).filter((f) => own.test(f)).sort()) hash.update(readFileSync(join(outDir, file)))
  manifest[key].v = hash.digest('hex').slice(0, 8)
}
writeFileSync(manifestFile, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2) + '\n')
