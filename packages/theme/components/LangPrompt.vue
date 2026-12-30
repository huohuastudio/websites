<script setup lang="ts">
import { useData, useRouter } from 'vitepress'
import { computed, onMounted, ref, watch } from 'vue'
import type { Alternate } from '../config'
import { primaryLang, uiText } from '../i18n.ts'

// 语言提示：访客的浏览器语言与页面语言不同，而这个页面有该语言的版本时（frontmatter 的 alternates，构建时按文件生成），
// 在右下角显示一张小卡片，用目标语言提示可以切换。不自动消失（带按钮的提示定时消失，读得慢的访客来不及操作），
// 访客关闭、点切换或经语言菜单换了语言后记住（localStorage），以后不再提示。
// 浏览器语言按主语言比较：en-GB 算英文、zh-TW 算中文。嵌入模式和存储不可用时不提示
const KEY = 'vitepress-lang-prompt'

const { lang, frontmatter, page } = useData()
const router = useRouter()
const target = ref<Alternate | null>(null)
const text = computed(() => target.value && uiText(target.value.lang).prompt)

function remembered() {
  try {
    return localStorage.getItem(KEY) !== null
  } catch {
    return true
  }
}

function remember(choice: 'closed' | 'switched') {
  target.value = null
  try {
    localStorage.setItem(KEY, choice)
  } catch {}
}

function update() {
  target.value = null
  if (document.documentElement.classList.contains('embed-mode') || remembered()) return
  const browser = primaryLang(navigator.language || '')
  if (!browser || browser === primaryLang(lang.value)) return
  const alternates: Alternate[] = frontmatter.value.alternates ?? []
  target.value = alternates.find((alt) => primaryLang(alt.lang) === browser) ?? null
}

function switchLang() {
  const link = target.value!.link
  remember('switched')
  router.go(link)
}

// 站内跳转换了语言（语言菜单或这里的按钮）就算作访客的选择；先于下面的 update 执行
watch(lang, () => remember('switched'))
watch(() => page.value.relativePath, update)
onMounted(update)
</script>

<template>
  <Transition name="lang-prompt">
    <aside v-if="target && text" class="lang-prompt" :lang="target.lang" :aria-label="text.message">
      <p>{{ text.message }}</p>
      <button type="button" class="close" :title="text.close" :aria-label="text.close" @click="remember('closed')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <a class="switch" :href="target.link" @click.prevent="switchLang">{{ text.action }}</a>
    </aside>
  </Transition>
</template>

<style scoped>
/* 颜色、圆角、阴影沿用默认主题的变量，浅色和深色各自协调。
   层级低于导航栏：手机上展开的导航菜单盖住提示，提示不盖住菜单 */
.lang-prompt {
  position: fixed;
  right: 24px;
  bottom: calc(24px + env(safe-area-inset-bottom, 0px));
  z-index: calc(var(--vp-z-index-nav) - 1);
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: start;
  gap: 12px 8px;
  width: 320px;
  padding: 16px 12px 16px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-elv);
  box-shadow: var(--vp-shadow-3);
}

p {
  margin: 6px 0 0;
  color: var(--vp-c-text-1);
  font-size: 14px;
  line-height: 20px;
}

.close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: var(--vp-c-text-2);
  transition: color 0.25s, background-color 0.25s;
}

.close:hover {
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.switch {
  grid-column: 1 / -1;
  justify-self: start;
  padding: 0 16px;
  border-radius: 16px;
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
  font-size: 14px;
  font-weight: 500;
  line-height: 32px;
  text-decoration: none;
  transition: background-color 0.25s;
}

.switch:hover {
  background: var(--vp-button-brand-hover-bg);
  color: var(--vp-button-brand-hover-text);
}

.close:focus-visible,
.switch:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

/* 窄屏：贴近屏幕下沿，两侧留出边距，内边距收紧，尽量少占高度 */
@media (max-width: 640px) {
  .lang-prompt {
    right: 12px;
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    left: 12px;
    width: auto;
    padding: 12px 8px 12px 16px;
    gap: 8px;
  }
}

.lang-prompt-enter-active,
.lang-prompt-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}

.lang-prompt-enter-from,
.lang-prompt-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (prefers-reduced-motion: reduce) {
  .lang-prompt-enter-active,
  .lang-prompt-leave-active {
    transition: none;
  }

  .close,
  .switch {
    transition: none;
  }
}
</style>
