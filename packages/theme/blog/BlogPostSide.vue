<script setup lang="ts">
// 文章正文左侧的一栏：作者、前后文章、返回列表，随页面停留在顶部。
// 窄屏（< 960px）时只留作者，显示在正文上方；前后文章和返回列表改由正文下方的 BlogPostFooter 显示
import { useData, withBase } from 'vitepress'
import { computed, onMounted, ref, watch } from 'vue'
import type { ThemeConfig } from '../config'
import { useNeighbors } from './neighbors.ts'
import BlogBackLink from './BlogBackLink.vue'
import { authorOf, avatarPath, githubUrl } from './shared.ts'

const { frontmatter, theme } = useData<ThemeConfig>()
const author = computed(() => authorOf(theme.value.blog, frontmatter.value))
const { newer, older } = useNeighbors()

// 头像：站点中的图片优先；其次是 GitHub 头像（构建时下载到站点中，开发时直接用 GitHub 的地址）。
// 加载失败时显示名字的第一个字
const avatar = computed(() => {
  const a = author.value
  if (a?.avatar) return withBase(a.avatar)
  if (a?.github) return import.meta.env.DEV ? `https://github.com/${a.github}.png?size=96` : withBase(avatarPath(a.github))
})
const avatarFailed = ref(false)
const avatarImg = ref<HTMLImageElement>()
watch(avatar, () => (avatarFailed.value = false))
// 预渲染的页面中，图片可能在页面接管（hydration）之前就加载失败，那时 @error 还没绑定，挂载后补查一次
onMounted(() => {
  const img = avatarImg.value
  if (img?.complete && !img.naturalWidth) avatarFailed.value = true
})
</script>

<template>
  <aside class="blog-post-side">
    <div class="blog-post-side-inner">
      <div v-if="author" class="blog-post-author">
        <img v-if="avatar && !avatarFailed" ref="avatarImg" class="blog-avatar" :src="avatar" alt="" @error="avatarFailed = true" />
        <span v-else class="blog-avatar" aria-hidden="true">{{ author.name.slice(0, 1) }}</span>
        <div class="blog-post-author-text">
          <a v-if="author.link" class="name" :href="author.link" target="_blank" rel="noopener">{{ author.name }}</a>
          <span v-else class="name">{{ author.name }}</span>
          <span v-if="author.title" class="title">{{ author.title }}</span>
          <a v-if="author.github" class="title" :href="githubUrl(author.github)" target="_blank" rel="noopener">@{{ author.github }}</a>
        </div>
      </div>
      <nav v-if="newer || older" class="blog-post-side-pager" aria-label="其他文章">
        <a v-if="newer" :href="newer.url">
          <span class="desc">较新的文章</span>
          <span class="title">{{ newer.title }}</span>
        </a>
        <a v-if="older" :href="older.url">
          <span class="desc">较早的文章</span>
          <span class="title">{{ older.title }}</span>
        </a>
      </nav>
      <BlogBackLink />
    </div>
  </aside>
</template>
