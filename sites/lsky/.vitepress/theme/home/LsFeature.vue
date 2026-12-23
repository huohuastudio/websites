<script setup lang="ts">
import type manifest from '../screenshots.json'
import LsWindow from './LsWindow.vue'

export interface LsPoint {
  title: string
  /** 说明，允许站内维护的 HTML（如链接） */
  text: string
}

// 功能版块：标题和说明、一张完整界面的截图、下方几条要点
defineProps<{ title: string; lead: string; shot: keyof typeof manifest; alt: string; gray?: boolean; points: LsPoint[] }>()
</script>

<template>
  <section class="sx-sec" :class="{ 'sx-alt': gray }">
    <div class="sx-wrap">
      <div class="sx-head center rv">
        <h2 class="sx-title">{{ title }}</h2>
        <p class="sx-lead">{{ lead }}</p>
      </div>
      <div class="rv">
        <LsWindow :name="shot" :alt="alt" />
      </div>
      <div class="ls-points rv">
        <div v-for="point in points" :key="point.title">
          <h3>{{ point.title }}</h3>
          <p v-html="point.text" />
        </div>
      </div>
    </div>
  </section>
</template>
