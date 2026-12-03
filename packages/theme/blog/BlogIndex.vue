<script setup lang="ts">
// 博客的列表页和分类页：顶部是分类，下面按时间倒序列出文章，超过一页时底部分页
import { useData } from 'vitepress'
import { computed } from 'vue'
import type { ThemeConfig } from '../config'
import { data as posts } from './posts.data.ts'
import { BLOG_PATH, FEED_PATH, formatDate, listPageLink, pageSizeOf } from './shared.ts'

const props = withDefaults(
  defineProps<{
    /** 分类的 slug；不传时列出全部文章 */
    category?: string
    /** 第几页，从 1 开始 */
    page?: number
  }>(),
  { page: 1 },
)

const { theme } = useData<ThemeConfig>()
const categories = computed(() => theme.value.blog?.categories ?? [])
const nameOf = (slug: string) => categories.value.find((c) => c.slug === slug)?.text ?? slug
const categoryLink = (slug: string) => listPageLink(1, slug)
const all = computed(() => (props.category ? posts.filter((p) => p.category === props.category) : posts))
const size = computed(() => pageSizeOf(theme.value.blog))
const pages = computed(() => Math.max(1, Math.ceil(all.value.length / size.value)))
const list = computed(() => all.value.slice((props.page - 1) * size.value, props.page * size.value))
const pageLink = (n: number) => listPageLink(n, props.category)
</script>

<template>
  <div class="blog-index">
    <div class="blog-bar">
      <nav class="blog-categories" aria-label="分类">
        <a :href="BLOG_PATH" :class="{ active: !category }" :aria-current="category ? undefined : 'page'">全部</a>
        <a
          v-for="c in categories"
          :key="c.slug"
          :href="categoryLink(c.slug)"
          :class="{ active: c.slug === category }"
          :aria-current="c.slug === category ? 'page' : undefined"
        >{{ c.text }}</a>
      </nav>
      <a class="blog-feed" :href="FEED_PATH" target="_blank" rel="noopener">RSS 订阅</a>
    </div>

    <ol v-if="list.length" class="blog-list">
      <li v-for="post in list" :key="post.url" class="blog-item">
        <time :datetime="post.date">{{ formatDate(post.date) }}</time>
        <div class="blog-item-body">
          <a class="blog-item-title" :href="post.url">{{ post.title }}</a>
          <p v-if="post.description" class="blog-item-desc">{{ post.description }}</p>
          <a v-if="!category" class="blog-item-category" :href="categoryLink(post.category)">{{ nameOf(post.category) }}</a>
        </div>
      </li>
    </ol>
    <p v-else class="blog-empty">{{ category ? '这个分类还没有文章。' : '还没有发布文章。' }}</p>

    <nav v-if="pages > 1" class="blog-pagination" aria-label="分页">
      <a v-if="page > 1" class="blog-pagination-step" :href="pageLink(page - 1)">上一页</a>
      <span v-else class="blog-pagination-step disabled">上一页</span>
      <a
        v-for="n in pages"
        :key="n"
        class="blog-pagination-num"
        :class="{ active: n === page }"
        :href="pageLink(n)"
        :aria-current="n === page ? 'page' : undefined"
      >{{ n }}</a>
      <a v-if="page < pages" class="blog-pagination-step" :href="pageLink(page + 1)">下一页</a>
      <span v-else class="blog-pagination-step disabled">下一页</span>
    </nav>
  </div>
</template>
