// 当前文章的前后文章（客户端用）。列表新的在前：前一项较新，后一项较早
import { useData } from 'vitepress'
import { computed } from 'vue'
import { data as posts } from './posts.data.ts'

export function useNeighbors() {
  const { page } = useData()
  const index = computed(() => posts.findIndex((p) => p.url === '/' + page.value.relativePath.replace(/\.md$/, '')))
  return {
    newer: computed(() => (index.value > 0 ? posts[index.value - 1] : undefined)),
    older: computed(() => (index.value >= 0 ? posts[index.value + 1] : undefined)),
  }
}
