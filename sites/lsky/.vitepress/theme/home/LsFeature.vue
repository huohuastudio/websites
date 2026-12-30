<script setup lang="ts">
import type manifest from '../screenshots.json'
import LsWindow from './LsWindow.vue'
import type { LsPoint } from './text'

// 功能版块：标题和说明、一张完整界面的截图、下方几条要点
defineProps<{ title: string; lead: string; shot: keyof typeof manifest; alt: string; gray?: boolean; points: LsPoint[] }>()
</script>

<template>
  <section class="sx-sec" :class="{ 'sx-alt': gray }">
    <div class="sx-wrap">
      <div class="sx-head center">
        <h2 class="sx-title">{{ title }}</h2>
        <p class="sx-lead">{{ lead }}</p>
      </div>
      <div>
        <LsWindow :name="shot" :alt="alt" />
      </div>
      <div class="ls-points">
        <div v-for="point in points" :key="point.title">
          <h3>{{ point.title }}</h3>
          <p v-html="point.text" />
        </div>
      </div>
    </div>
  </section>
</template>
