<script setup lang="ts">
// 返回博客列表的链接（左栏和窄屏正文下方共用）
import { useData } from 'vitepress'
import type { ThemeConfig } from '../config'
import { BLOG_PATH } from './shared.ts'

const { theme } = useData<ThemeConfig>()
</script>

<template>
  <a class="blog-post-back" :href="BLOG_PATH"><svg class="blog-post-back-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>返回{{ theme.blog?.title }}</a>
</template>
