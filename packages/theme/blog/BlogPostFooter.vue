<script setup lang="ts">
// 窄屏（< 960px）时正文下方的前后文章和返回列表；宽屏时这些在左栏，这里隐藏
import BlogBackLink from './BlogBackLink.vue'
import { useNeighbors } from './neighbors.ts'

const { newer, older } = useNeighbors()
</script>

<template>
  <nav class="blog-post-footer" aria-label="其他文章">
    <div v-if="newer || older" class="blog-pager">
      <a v-if="newer" class="blog-pager-link" :href="newer.url">
        <span class="desc">较新的文章</span>
        <span class="title">{{ newer.title }}</span>
      </a>
      <a v-if="older" class="blog-pager-link" :href="older.url">
        <span class="desc">较早的文章</span>
        <span class="title">{{ older.title }}</span>
      </a>
    </div>
    <BlogBackLink />
  </nav>
</template>
