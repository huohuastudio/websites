<script setup lang="ts">
import { withBase } from 'vitepress'
import people from '../people.json'
import KbShot from '../visuals/KbShot.vue'

// 人物、宠物和地点：并排两张卡片，文字在上、示意在下。人物和宠物配演示站上的头像（scripts/people.mjs 从演示站取得，见 people.json），
// 地点配照片页的截图（只用宽屏截图）。卡片是浅灰底，白色界面的截图放在上面分得清，所以本节用白底
const src = (name: string) => withBase(`/people/${name}.webp`)
</script>

<template>
  <section class="sx-sec people">
    <div class="sx-wrap">
      <div class="sx-head center rv">
        <h2 class="sx-title">按人物、宠物和地点浏览照片</h2>
        <p class="sx-lead">人脸和宠物在您的设备上识别，照片不会发送到云端。地点取自照片的拍摄位置。</p>
      </div>
      <div class="kb-cards">
        <div class="kb-card rv">
          <h3 class="kb-h3">人物和宠物<span class="sx-badge">专业版</span></h3>
          <p>在照片中找出人脸，只在您的设备上处理。同一个人的照片归在一起，起名后按人浏览。</p>
          <p>添加宠物时，选出它的几张照片作为样本。之后找到的相近照片，由您逐张确认后归入。</p>
          <ul class="kb-vis faces">
            <li v-for="s in people" :key="s.id">
              <img :src="src(`face-${s.id}`)" :alt="s.name" width="256" height="256" loading="lazy" />
              {{ s.name }}<small>{{ s.count }} 张</small>
            </li>
          </ul>
        </div>
        <div class="kb-card rv">
          <h3 class="kb-h3">地点</h3>
          <p>按拍摄地点归到城市，在地图上查看。地图内置在程序中，不联网也能使用。</p>
          <div class="kb-vis shot">
            <KbShot name="places" size="wide" alt="照片页的地点：上方是照片地图，照片按拍摄位置聚在一起，下面是城市卡片" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* 头像：卡片中的白色小面板，四列 */
.faces {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px 12px;
  margin-bottom: 0;
  padding: 28px 16px;
  border-radius: 18px;
  background: var(--sx-card-in);
  list-style: none;
}

.faces li {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 17px;
  font-weight: 600;
}

.faces img {
  width: 80px;
  height: 80px;
  margin-bottom: 10px;
  border-radius: 50%;
}

.faces small {
  color: var(--sx-text-2);
  font-size: 15px;
  font-weight: 400;
}

@media (max-width: 640px) {
  .faces {
    gap: 20px 8px;
    padding: 24px 12px;
  }

  .faces img {
    width: 60px;
    height: 60px;
  }

  .faces li {
    font-size: 15px;
  }
}

.shot {
  overflow: hidden;
  border-radius: 14px;
}
</style>
