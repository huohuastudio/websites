<script setup lang="ts">
// 首屏下方的几项数字：部署和接入范围一眼可见
const facts = [
  { value: '1', unit: '个程序文件', text: '界面和图片编解码库已编译在内' },
  { value: '3', unit: '种数据库', text: 'SQLite、MySQL 或 MariaDB、PostgreSQL' },
  { value: '10', unit: '种存储', text: '本地、对象存储、SFTP、FTP、WebDAV' },
  { value: '6', unit: '种支付渠道', text: '支付宝、微信支付、银联、易\u2060支\u2060付、Stripe、PayPal' },
]
</script>

<template>
  <section class="sx-sec facts">
    <div class="sx-wrap grid rv">
      <div v-for="fact in facts" :key="fact.unit">
        <div class="value">{{ fact.value }}<span>{{ fact.unit }}</span></div>
        <p>{{ fact.text }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.facts {
  padding-block: clamp(72px, 8vw, 104px);
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 32px;
}

.value {
  font-size: clamp(40px, 4.4vw, 56px);
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.1;
}

.value span {
  margin-left: 6px;
  font-size: 20px;
  letter-spacing: 0;
}

p {
  margin: 10px 0 0;
  color: var(--sx-text-2);
  font-size: 16px;
}

@media (max-width: 860px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
