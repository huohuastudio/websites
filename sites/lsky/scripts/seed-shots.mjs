// 准备截图实例：在 lsky-pro-next 的演示数据（scripts/demo/seed.mjs）之上，补充首页截图用的数据。只在新种入演示数据的实例上运行一次。
// 用法：LSKY_URL=http://lsky.localhost:8770 LSKY_DB=<站点目录>/data/database.sqlite node scripts/seed-shots.mjs
// 需要 sqlite3 命令行。完成后打印相册 key 和分享 slug，截图时作为 LSKY_ALBUM、LSKY_SHARE 传给 screenshots.mjs。
// 截用户列表前再运行一次 `node scripts/seed-shots.mjs --usage`：写入各用户的已用容量（程序的定时校准会改回实际值），并把未读通知标为已读
import { execFileSync } from 'node:child_process'

const base = (process.env.LSKY_URL ?? 'http://lsky.localhost:8770').replace(/\/$/, '')
const db = process.env.LSKY_DB
if (!db) throw new Error('请用 LSKY_DB 提供实例的 SQLite 数据库路径')
const PASSWORD = 'lsky-demo'

/** 一个登录会话：保存 Cookie，写请求带 CSRF 令牌（与 seed.mjs 相同） */
class Session {
  cookies = new Map()

  async request(method, path, body) {
    const headers = { Accept: 'application/json', 'Accept-Language': 'zh-CN' }
    headers.Cookie = [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; ')
    const token = this.cookies.get('XSRF-TOKEN')
    if (method !== 'GET' && token) headers['X-XSRF-TOKEN'] = decodeURIComponent(token)
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify(body)
    }
    let response
    // 管理接口的写操作有频率限制：超过时按 Retry-After 等待后重试
    for (;;) {
      response = await fetch(base + '/api/v3' + path, { method, headers, body })
      if (response.status !== 429) break
      await new Promise((resolve) => setTimeout(resolve, (Number(response.headers.get('retry-after')) || 5) * 1000))
    }
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.slice(0, cookie.indexOf(';'))
      this.cookies.set(pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1))
    }
    const text = await response.text()
    if (!response.ok) throw new Error(`${method} ${path}：${response.status} ${text}`)
    return text ? JSON.parse(text) : undefined
  }

  get = (path) => this.request('GET', path)
  post = (path, body) => this.request('POST', path, body)
  put = (path, body) => this.request('PUT', path, body)
  patch = (path, body) => this.request('PATCH', path, body)
}

async function login(username) {
  const session = new Session()
  await session.get('/bootstrap')
  await session.post('/auth/login', { username, password: PASSWORD, remember: false })
  return session
}

const sql = (statements) => execFileSync('sqlite3', [db], { input: statements })
const now = `strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now')`

// 用户：名称、用户名、是否在付费组「专业版」、截图时写入的已用容量（MiB）
const PEOPLE = [
  ['陈思远', 'chensiyuan', true, 3686], ['林晓雨', 'linxiaoyu', false, 205], ['王浩然', 'wanghaoran', true, 6963],
  ['赵一鸣', 'zhaoyiming', false, 92], ['Emily Carter', 'emily', true, 2458], ['周若彤', 'zhouruotong', false, 384],
  ['孙嘉明', 'sunjiaming', false, 30], ['Lucas Moreau', 'lucas', false, 150], ['吴静怡', 'wujingyi', true, 4915],
  ['郑宇航', 'zhengyuhang', false, 275], ['何梓萱', 'heziyuan', false, 12], ['许文博', 'xuwenbo', true, 1229],
]

/** 已用容量和未读通知：截用户列表、截图前各运行一次 */
function usage() {
  const cases = PEOPLE.map(([, username, , mib]) => `WHEN '${username}' THEN ${mib * 1024 * 1024}`).join(' ')
  sql(`UPDATE users SET used_bytes = CASE username ${cases} ELSE used_bytes END;
    UPDATE notifications SET read_at = ${now} WHERE read_at IS NULL;`)
}

async function seed() {
  const admin = await login('admin')
  const groups = (await admin.get('/admin/groups?per_page=100')).data
  const defaultGroup = groups.find((group) => group.is_default)
  const pro = groups.find((group) => group.name === '专业版')

  // 用户：演示用户 user 改为普通的用户名、名称和邮箱（截图中不出现"演示"），再加 12 个
  for (const [name, username, paid] of PEOPLE) {
    const group = paid ? pro : defaultGroup
    await admin.post('/admin/users', { username, name, email: `${username}@lsky.pro`, password: PASSWORD, password_confirmation: PASSWORD, group_id: group.id })
  }

  // 处理规则「商品图」：缩小、清除元数据、文字水印、转 WebP（字体是 seed.mjs 上传的 Lato Bold）
  const font = (await admin.get('/watermark-assets')).data.find((asset) => asset.kind === 'font')
  await admin.post('/processing-rules', {
    name: '商品图',
    operations: [
      { type: 'resize', options: { width: 1600 } },
      { type: 'strip_metadata', options: { scope: 'all' } },
      { type: 'text_watermark', options: { text: 'Lsky Pro+', font: font.id, size: 4, opacity: 60, position: 'bottom_right' } },
      { type: 'format', options: { format: 'webp', quality: 85 } },
    ],
  })

  // 定价页：开启支付（演示数据中没有支付驱动，直接写设置），专业版年付加 5 天的限时活动价，另加会员套餐「团队版」和两个容量包
  sql(`INSERT INTO settings (key, value, updated_at) VALUES ('payment.enabled', 'true', ${now})
    ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at;`)
  const yearly = Number(execFileSync('sqlite3', [db, "SELECT id FROM plan_prices WHERE days = 365 LIMIT 1"]).toString())
  const start = Date.now() - 3600e3
  await admin.post('/admin/promotions', { plan_price_id: yearly, amount: 5900, starts_at: new Date(start).toISOString(), ends_at: new Date(start + 5 * 86400e3).toISOString() })
  const team = await admin.post('/admin/groups', { name: '团队版', tier: 2, base_capacity: 100 * 1024 ** 3 })
  const storage = (await admin.get('/storages')).data[0]
  await admin.put(`/admin/groups/${team.id}/storages`, { storage_ids: [storage.id], default_storage_id: storage.id, domains: {} })
  const teamPlan = await admin.post('/admin/plans', { kind: 'membership', name: '团队版', description: '适合图片较多的用户', features: ['100 GiB 存储容量', '优先处理工单'], group_id: team.id, is_active: true })
  await admin.post(`/admin/plans/${teamPlan.id}/prices`, { days: 30, amount: 3900 })
  await admin.post(`/admin/plans/${teamPlan.id}/prices`, { days: 365, amount: 39900 })
  for (const [name, gib, amount] of [['50 GiB 容量包', 50, 2900], ['200 GiB 容量包', 200, 9900]]) {
    const plan = await admin.post('/admin/plans', { kind: 'capacity_pack', name, description: '有效期内增加存储容量', features: [`增加 ${gib} GiB 存储容量`, '可与会员套餐叠加'], capacity_bytes: gib * 1024 ** 3, is_active: true })
    await admin.post(`/admin/plans/${plan.id}/prices`, { days: 365, amount })
  }

  // 工单：另外两位用户各提交一张；三条对话的那张（截图打开它）回复后关闭。seed.mjs 的那张由管理员回复
  const chen = await login('chensiyuan')
  await chen.post('/tickets', { subject: '升级专业版后容量没有变化', content: '刚才支付了年付的专业版，个人中心里的容量还是 512 MiB，需要重新登录吗？', priority: 'high' })
  const emily = await login('emily')
  const asked = await emily.post('/tickets', { subject: '能否批量导出相册中的原图', content: '相册里有两百多张图片，想一次下载全部原图，有没有打包下载的办法？', priority: 'normal' })
  await admin.post(`/admin/tickets/${asked.id}/replies`, { content: '可以在相册中全选图片，再点工具栏中的「打包下载」，打包完成后下载 ZIP 文件即可。' })
  await emily.post(`/tickets/${asked.id}/replies`, { content: '好的，已经下载好了，谢谢。' })
  await admin.post(`/admin/tickets/${asked.id}/close`)
  const first = (await admin.get('/admin/tickets')).data.find((ticket) => ticket.subject === 'PNG 图片能否保留透明背景')
  await admin.post(`/admin/tickets/${first.id}/replies`, { content: '已收到，我们核实后在这里回复您。' })

  // 点赞：各用户随机点赞广场中的图片（固定种子，每次结果相同）
  const listed = (await admin.get('/public/explore')).data
  let state = 3
  const random = () => (state = (state * 9301 + 49297) % 233280) / 233280
  for (const [, username] of PEOPLE) {
    const session = await login(username)
    for (const photo of listed) if (random() < 0.55) await session.put(`/explore/photos/${photo.key}/like`)
  }

  // 管理员的相册「自然风光」分享出去，不设访问码（seed.mjs 的分享带访问码，访客打开后要先输入）
  const nature = (await admin.get('/albums')).data.find((album) => album.name === '自然风光')
  const share = await admin.post('/shares', { album: nature.key, title: '自然风光' })

  // 以下直接改数据库：接口不能设定的时间和看板的历史指标
  sql(`
    -- 演示用户改为普通的用户名和邮箱
    UPDATE users SET username = 'liuzihao', name = '刘子豪', email = 'liuzihao@lsky.pro' WHERE username = 'user';
    -- 注册时间分散到过去两年，最近登录分散到最近十天（管理员的最近登录保持实际值）
    UPDATE users SET
      created_at = strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now', '-' || ((id * 53) % 640 + 20) || ' days', '-' || ((id * 7) % 11) || ' hours'),
      last_login_at = strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now', '-' || ((id * 37) % 240) || ' hours', '-' || ((id * 13) % 50) || ' minutes')
    WHERE username <> 'admin';
    UPDATE users SET created_at = strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now', '-717 days') WHERE username = 'admin';
    -- 三条对话的工单：提问、回复、致谢相隔几十分钟，两天前关闭
    UPDATE ticket_replies SET created_at = strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now', '-2 days', '-' || (90 - 38 * (id - (SELECT MIN(id) FROM ticket_replies WHERE ticket_id = ${asked.id}))) || ' minutes')
      WHERE ticket_id = ${asked.id};
    UPDATE tickets SET
      created_at = (SELECT MIN(created_at) FROM ticket_replies WHERE ticket_id = ${asked.id}),
      last_reply_at = (SELECT MAX(created_at) FROM ticket_replies WHERE ticket_id = ${asked.id}),
      closed_at = strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now', '-2 days'),
      updated_at = strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now', '-2 days')
    WHERE id = ${asked.id};
    -- seed.mjs 的工单在昨天提交、一个半小时后回复
    UPDATE ticket_replies SET created_at = strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now', '-1 days', '-' || CASE WHEN is_staff THEN 0 ELSE 85 END || ' minutes') WHERE ticket_id = ${first.id};
    UPDATE tickets SET created_at = (SELECT MIN(created_at) FROM ticket_replies WHERE ticket_id = ${first.id}),
      last_reply_at = (SELECT MAX(created_at) FROM ticket_replies WHERE ticket_id = ${first.id}) WHERE id = ${first.id};
    ${metrics()}`)
  usage()
  console.log(`LSKY_ALBUM=${nature.key} LSKY_SHARE=${share.slug}`)
}

/** 看板的历史指标：到昨天为止两年的日指标和日末快照，按逐步增长的站点生成（按 12 个月看时环比约 50%～90%）。今天的由程序统计 */
function metrics() {
  let state = 7
  const random = (min, max) => min + ((state = (state * 9301 + 49297) % 233280) / 233280) * (max - min)
  const days = 730
  const rows = []
  for (let i = 0; i < days; i++) {
    const t = i / (days - 1)
    const grow = 0.45 + 0.55 * t ** 1.2
    const date = `date('now', '-${days - i} days')`
    const weekend = `CASE WHEN strftime('%w', ${date}) IN ('0', '6') THEN 1.15 ELSE 1 END`
    const values = {
      new_users: `ROUND(${16 * grow * random(0.8, 1.2)} * ${weekend})`,
      daily_uploads: `ROUND(${620 * grow * random(0.8, 1.2)} * ${weekend})`,
      storage_bytes: Math.round((60 + 360 * t ** 1.2 + random(0, 2)) * 1024 ** 3),
      commerce_revenue: Math.round(1450 * grow * random(0.8, 1.2)) * 100,
      commerce_new_payers: Math.max(0, Math.round(5 * grow * random(0.8, 1.2) - random(0, 1.5))),
      commerce_renewals: Math.max(0, Math.round(3 * grow * random(0.8, 1.2) - random(0, 1.5))),
      commerce_active_subscriptions: Math.round(90 + 430 * t ** 1.15),
      commerce_churned: Math.max(0, Math.round(random(-0.6, 1.6))),
      traffic_bytes: Math.round(70 * grow * random(0.85, 1.15) * 1024 ** 3),
      commerce_traffic_pack_orders: Math.max(0, Math.round(2.4 * grow * random(0.6, 1.4))),
      commerce_traffic_pack_revenue: Math.max(0, Math.round(2.4 * grow * random(0.6, 1.4))) * 990,
    }
    for (const [key, value] of Object.entries(values)) rows.push(`(${date}, '${key}', ${value}, ${now})`)
  }
  return `INSERT OR IGNORE INTO daily_metrics (date, key, value, updated_at) VALUES ${rows.join(',\n')};`
}

if (process.argv[2] === '--usage') usage()
else await seed()
