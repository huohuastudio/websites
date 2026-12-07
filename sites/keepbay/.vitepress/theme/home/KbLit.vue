<script setup lang="ts">
// 隐私的几句话：黑底白字（浅色、深色下都是黑底），静态显示。
// 比一行长的句子用零宽空格（\u200b）标出可断处，免得在词语中间断开
const text = [
  '文件只在您自己的\u200b设备和存储上。',
  '不用注册我们的帐号，',
  '没有统计、遥测和崩溃上报。',
  '本地模型\u200b在您的设备上运行；',
  '使用云端 AI 由您决定，每次调用都有记录。',
  '家人只看得到\u200b授权给他的文件夹。',
].join('')
</script>

<template>
  <section class="sx-sec lit">
    <div class="sx-wrap">
      <p class="sx-phrase">{{ text }}</p>
    </div>
  </section>
</template>

<style scoped>
.lit {
  background: #000;
  color: #f5f5f7;
}

p {
  max-width: 960px;
  margin: 0;
  font-size: clamp(24px, 3.2vw, 44px);
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.02em;
}
</style>
