import type { Theme } from 'vitepress'
import { onContentUpdated } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import mediumZoom, { type Zoom } from 'medium-zoom'

import BlogIndex from './blog/BlogIndex.vue'
import Layout from './components/Layout.vue'
import './styles/base.css'
import './styles/blog.css'
import './styles/showcase.css'

// 文档中的图片点击放大；放在链接里的图片和加了 no-zoom 的图片除外。首页的截图随滚动联动，不放大
const ZOOM_SELECTOR = '.vp-doc img:not(a img):not(.no-zoom)'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    // 博客的列表页和分类页在 Markdown 中使用
    app.component('BlogIndex', BlogIndex)
  },
  setup() {
    let zoom: Zoom | undefined

    // 正文每次渲染或更新后重新绑定
    onContentUpdated(() => {
      zoom ??= mediumZoom({ background: 'var(--vp-c-bg)' })
      zoom.detach()
      zoom.attach(ZOOM_SELECTOR)
    })
  },
} satisfies Theme
