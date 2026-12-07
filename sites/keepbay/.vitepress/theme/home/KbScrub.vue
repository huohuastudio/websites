<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { ref, watch } from 'vue'
import manifest from '../recordings.json'

// 文件夹的变化自动同步：左边三步说明，右边是录屏（在终端中移动三张照片，Keepbay 发现变化，照片出现在页面中）。
// 录屏不自动播放：封面上只有一个播放按钮，点了以后才显示播放控件（控件压在录屏底部的终端上，未播放时不显示）。
// 浅色、深色各一段，按网站的主题显示其中一段（kb-shot-light、kb-shot-dark 的显示规则在 KbShot 中）。
// 录屏由 scripts/recordings.mjs 生成，mp4（H.264）在前，播不了时用 webm
const [width, height] = manifest.folders.size
const src = (scheme: string, ext: string) => withBase(`/recordings/folders-${scheme}-scrub.${ext}`)
const poster = (scheme: string) => withBase(`/recordings/folders-${scheme}.webp`)

const { isDark } = useData()
const root = ref<HTMLElement>()
const started = ref(false)

// 切换浅色、深色时换成另一段录屏：停下正在播放的那段，回到封面和播放按钮
watch(isDark, () => {
  root.value?.querySelectorAll('video').forEach((v) => v.pause())
  started.value = false
})

/** 播放当前主题对应的那段录屏（另一段被隐藏，offsetParent 为 null） */
function play(e: MouseEvent) {
  const box = (e.currentTarget as HTMLElement).parentElement!
  const video = [...box.querySelectorAll('video')].find((v) => v.offsetParent)
  started.value = true
  video?.play()
}

const steps = [
  { title: '在终端中移动三张照片', text: 'NAS 的共享、Syncthing 或其他程序对文件夹做的改动，同样会被发现。' },
  { title: 'Keepbay 发现了变化', text: '等目录 3 秒没有新的变化，确认文件已经写完，再更新索引。' },
  { title: '照片出现在页面中', text: '不用刷新页面，也不用手动扫描。' },
]
</script>

<template>
  <section ref="root" class="sx-sec sx-alt scrub">
    <div class="sx-wrap kb-row">
      <div class="kb-text">
        <h2 class="sx-title kb-h">在外部改动文件，页面随即更新</h2>
        <ol class="steps">
          <li v-for="s in steps" :key="s.title">
            <h3>{{ s.title }}</h3>
            <p>{{ s.text }}</p>
          </li>
        </ol>
      </div>
      <div class="sx-plate">
        <div class="sx-win">
          <video
            v-for="scheme in ['light', 'dark']"
            :key="scheme"
            :class="`kb-shot-${scheme}`"
            :style="{ aspectRatio: `${width} / ${height}` }"
            :poster="poster(scheme)"
            :controls="started"
            muted
            playsinline
            preload="none"
            aria-label="录屏：在终端中执行 mv ~/手机相册/*.jpg .，把三张照片移进家庭相册的「2025-07 海边」文件夹，几秒后 Keepbay 的文件页面中出现这三张照片，没有刷新页面"
          >
            <source :src="src(scheme, 'mp4')" type="video/mp4" />
            <source :src="src(scheme, 'webm')" type="video/webm" />
          </video>
          <button v-if="!started" class="play" type="button" @click="play">
            <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M9 6l14 8-14 8z" fill="currentColor" /></svg>
            播放录屏
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.steps {
  margin: 32px 0 0;
  padding: 0;
  list-style: none;
  counter-reset: step;
}

.steps li {
  position: relative;
  padding-left: 44px;
  counter-increment: step;
}

.steps li + li {
  margin-top: 24px;
}

/* 步骤序号：圆圈中的数字 */
.steps li::before {
  content: counter(step);
  position: absolute;
  left: 0;
  top: 2px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--sx-card);
  font-size: 15px;
  font-weight: 600;
  line-height: 28px;
  text-align: center;
}

.steps h3 {
  font-size: 21px;
  line-height: 1.5;
  font-weight: 600;
}

.steps p {
  margin: 4px 0 0;
}

video {
  width: 100%;
  height: auto;
}

/* 封面中央的播放按钮 */
.play {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 22px 12px 16px;
  border-radius: 980px;
  background: rgba(29, 29, 31, 0.82);
  color: #fff;
  font-size: 17px;
  transform: translate(-50%, -50%);
  transition: background-color 0.2s;
}

.play:hover {
  background: rgba(29, 29, 31, 0.95);
}
</style>
