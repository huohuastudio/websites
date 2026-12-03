<script setup lang="ts">
// 文章页顶部的通栏：发布日期、分类和标题，居中
import { useData } from 'vitepress'
import { computed } from 'vue'
import type { ThemeConfig } from '../config'
import { formatDate, listPageLink } from './shared.ts'

const { frontmatter, page, theme } = useData<ThemeConfig>()
// frontmatter 中的日期在客户端是 ISO 字符串（YAML 解析成 Date 后序列化）
const date = computed(() => String(frontmatter.value.date ?? '').slice(0, 10))
const category = computed(() => theme.value.blog?.categories.find((c) => c.slug === frontmatter.value.category))
</script>

<template>
  <header class="blog-post-header">
    <p class="blog-post-header-meta">
      <time :datetime="date">{{ formatDate(date) }}</time>
      <template v-if="category">
        <span aria-hidden="true">·</span>
        <a :href="listPageLink(1, category.slug)">{{ category.text }}</a>
      </template>
    </p>
    <h1 :id="frontmatter.blogTitleId" tabindex="-1">{{ page.title }}</h1>
  </header>
</template>
