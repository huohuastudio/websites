---
layout: home
title: Lsky Pro+
titleTemplate: 自部署的图床程序
description: Lsky Pro+ 是自部署的图床程序，以一个程序文件部署在您自己的服务器上。提供上传和图库、相册与分享、图片处理规则、多种存储和 CDN、AI 标签和文字识别，以及注册、套餐支付、图片审核等对外运营图床站点需要的功能。
# 首页不套文档正文样式，版式由首页组件（.vitepress/theme/home/）负责
markdownStyles: false

# 价格卡片（共用的 SxPlans）和常见问题的数据，由首页组件读取
plans:
  - name: Lsky Pro+ 授权
    price: ¥299.99
    note: 一次付费，永久使用，之后的版本免费升级
    featured: true
    items:
      - 全部功能，不分版本
      - 一个主域名，主域名下的全部子域名都在授权范围内
      - 已授权的站点可以升级到之后的所有版本
    action:
      text: 购买授权
      link: https://huohuastudio.com/products/lsky-pro#plans
  - name: 试用
    price: 免费
    note: 新客户可以申请试用证书
    items:
      - 试用期内可以使用全部功能
      - 试用和正式授权使用同一个程序
    action:
      text: 申请试用
      link: https://huohuastudio.com/products/lsky-pro
      theme: alt

faq:
  - q: V3 和旧版 Lsky Pro+ 有什么不同？
    a: V3 完全重写，界面和数据结构重新设计。程序以一个文件部署，不再需要 PHP、Redis 和图片处理扩展。旧版的 V1 接口保持兼容。
  - q: 已购买旧版授权，可以免费使用 V3 吗？
    a: 可以。旧版的授权码直接用于激活 V3，不需要另外购买。旧版不再更新，也不再修复问题，已部署的旧版站点可以继续使用。
  - q: 服务器需要什么环境？
    a: 一台 x86_64 或 arm64 的 Linux 服务器。程序默认使用 SQLite，也可以使用 MySQL、MariaDB 或 PostgreSQL。对外提供访问时，由 Nginx、Caddy 等反向代理提供 HTTPS。
  - q: 只给自己或团队用，可以吗？
    a: 可以。注册、游客上传、图片广场和支付默认关闭，不开启就是只供自己和团队使用的站点，不需要单独的自用模式。
  - q: 支持哪些存储？
    a: 本地、Amazon S3 及兼容 S3 接口的服务（如 MinIO）、阿里云 OSS、腾讯云 COS、七牛云、又拍云、多吉云、SFTP、FTP 和 WebDAV。一个站点可以同时使用多个存储。
  - q: 支持哪些图片格式？
    a: 上传支持 JPEG、PNG、WebP、AVIF、GIF、HEIC、BMP、TIFF、SVG 和 ICO，处理后输出 JPEG、PNG、WebP 或 AVIF。动图只用第一帧生成缩略图。HEIC 需要服务器安装 heif-dec，没有时原样保存。SVG 原样保存，访问时加安全响应头。
  - q: AI 功能要另外付费吗？
    a: 程序不另外收费。AI 功能使用站点自己配置的模型服务（OpenAI 兼容接口，或 OpenAI、Anthropic、Google Gemini、xAI 的原生接口），费用由模型服务商按其规则收取。每种功能可以单独关闭。
  - q: 以前配置的上传工具还能用吗？
    a: V3 保留旧版的 V1 接口，请求和返回格式不变。按旧版接口配置的上传工具和脚本，换成 V3 的 Token 即可使用。
  - q: 一个授权可以用在几个域名上？
    a: 每个授权可以设置一个主域名，主域名下的所有子域名都在授权范围内。
  - q: 购买后可以退款吗？
    a: 不可以。授权是可以复制的数字商品，付款后即交付，因此不支持退款。
  - q: 提供源码吗？
    a: 不提供。站点名称、标志、默认主题色、首页文案和背景图、自定义 CSS 可以在设置中修改。
---

<script setup>
import LsHome from './.vitepress/theme/home/LsHome.vue'
</script>

<LsHome>
<template #faq>

更多问题见文档中的[常见问题](./docs/faq)。

</template>
</LsHome>
