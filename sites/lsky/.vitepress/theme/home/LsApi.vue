<script setup lang="ts">
import { computed } from 'vue'
import { useHomeText } from './text'

// API 与 MCP：两张卡片，各带一个 macOS 终端样式的代码面板
const t = useHomeText()

const upload = computed(() => `$ curl https://${t.value.api.site}/api/v3/photos \\
    -H "Authorization: Bearer ${t.value.api.token}" \\
    -F "file=@screenshot.png"`)

const mcp = computed(() => `{
  "mcpServers": {
    "lsky": {
      "type": "http",
      "url": "https://${t.value.api.site}/mcp",
      "headers": { "Authorization": "Bearer ${t.value.api.token}" }
    }
  }
}`)
</script>

<template>
  <section class="sx-sec">
    <div class="sx-wrap">
      <div class="sx-head center">
        <h2 class="sx-title">{{ t.api.title }}</h2>
        <p class="sx-lead">{{ t.api.lead }}</p>
      </div>
      <div class="ls-cols cards">
        <div class="ls-card">
          <h3>{{ t.api.upload.title }}</h3>
          <div>
            <p v-for="text in t.api.upload.text" :key="text">{{ text }}</p>
          </div>
          <pre class="sx-term" data-title="server — curl">{{ upload }}</pre>
        </div>
        <div class="ls-card">
          <h3>{{ t.api.mcp.title }}</h3>
          <div>
            <p v-for="text in t.api.mcp.text" :key="text">{{ text }}</p>
          </div>
          <pre class="sx-term" data-title="mcp.json">{{ mcp }}</pre>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* 两张卡片的标题、说明、终端各占一行（subgrid），两张卡片之间按较高的一张对齐：
   说明较短的一张，终端与另一张的终端顶边、底边都对齐，高度相同 */
.cards {
  grid-template-rows: repeat(3, auto);
  row-gap: 0;
}

.cards .ls-card {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
}

.sx-term {
  margin-top: 24px;
}

/* 上下排列时每张卡片自成三行，卡片之间留出间距 */
@media (max-width: 860px) {
  .cards .ls-card + .ls-card {
    margin-top: 24px;
  }
}
</style>
