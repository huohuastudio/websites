<script setup lang="ts">
// API 与 MCP：两张卡片，各带一个 macOS 终端样式的代码面板
const upload = `$ curl https://<站点地址>/api/v3/photos \\
    -H "Authorization: Bearer <API Token>" \\
    -F "file=@screenshot.png"`

const mcp = `{
  "mcpServers": {
    "lsky": {
      "type": "http",
      "url": "https://<站点地址>/mcp",
      "headers": { "Authorization": "Bearer <API Token>" }
    }
  }
}`
</script>

<template>
  <section class="sx-sec">
    <div class="sx-wrap">
      <div class="sx-head center rv">
        <h2 class="sx-title">API 与 MCP</h2>
        <p class="sx-lead">脚本、上传工具和 AI 代理都通过 API Token 访问图床，每个 Token 只能使用创建时选择的权限。</p>
      </div>
      <div class="ls-cols cards rv">
        <div class="ls-card">
          <h3>接口和上传工具</h3>
          <div>
            <p>接口文档在「设置 › API」中查看，也可以下载 OpenAPI 文件导入调试工具。ShareX、PicGo、uPic、Flameshot 的配置文件可以直接下载。</p>
            <p>旧版的 V1 接口保持兼容，按旧版接口编写的上传工具和脚本，换成 V3 的 Token 即可使用。</p>
          </div>
          <pre class="sx-term" data-title="server — curl">{{ upload }}</pre>
        </div>
        <div class="ls-card">
          <h3>MCP 服务</h3>
          <div>
            <p>程序内置 MCP 端点。AI 代理可以上传图片（文件或网址）、搜索图片、获取链接、把图片加入相册。可用的工具取决于 Token 的权限。</p>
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
