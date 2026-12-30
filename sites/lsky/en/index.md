---
layout: home
title: Lsky Pro+
titleTemplate: Self-hosted image hosting
description: Lsky Pro+ is a self-hosted image hosting application that runs as a single executable. It provides uploads and a library, albums and sharing, image processing rules, multiple storages and CDNs, AI tagging and text recognition, and the registration, paid plans and image moderation needed to run a public image hosting site.
# 英文首页：组件与中文首页（../index.md）相同，文字按页面语言取自 .vitepress/theme/home/text.ts。文档只有中文
markdownStyles: false

plans:
  - name: Lsky Pro+ License
    price: ¥299.99
    note: One-time payment, permanent use, free upgrades to future versions
    featured: true
    items:
      - Every feature, with no separate editions
      - One primary domain, including all of its subdomains
      - Licensed sites can upgrade to all future versions
    action:
      text: Buy a license
      link: https://huohuastudio.com/products/lsky-pro#plans
  - name: Trial
    price: Free
    note: New customers can apply for a trial certificate
    items:
      - Every feature is available during the trial
      - The trial and the full license use the same application
    action:
      text: Apply for a trial
      link: https://huohuastudio.com/products/lsky-pro
      theme: alt

faq:
  - q: How is V3 different from earlier versions of Lsky Pro+?
    a: V3 is a complete rewrite with a redesigned interface and data structure. It is deployed as a single executable and no longer requires PHP, Redis or image processing extensions. The V1 API from earlier versions remains compatible.
  - q: I bought a license for an earlier version. Can I use V3 without paying again?
    a: Yes. Your existing license code activates V3 directly, with no additional purchase. Earlier versions no longer receive updates or fixes, and sites already running them can continue to use them.
  - q: What does the server need?
    a: A Linux server on x86_64 or arm64. The application uses SQLite by default and also supports MySQL, MariaDB and PostgreSQL. For public access, a reverse proxy such as Nginx or Caddy provides HTTPS.
  - q: Can I use it only for myself or my team?
    a: Yes. Registration, guest uploads, Explore and payments are off by default. With them left off, the site serves only you and your team, and no separate private mode is needed.
  - q: Which storage services are supported?
    a: Local disk, Amazon S3 and S3-compatible services (such as MinIO), Alibaba Cloud OSS, Tencent Cloud COS, Qiniu, UPYUN, DogeCloud, SFTP, FTP and WebDAV. A site can use several storages at once.
  - q: Which image formats are supported?
    a: Uploads can be JPEG, PNG, WebP, AVIF, GIF, HEIC, BMP, TIFF, SVG or ICO, and processed images are output as JPEG, PNG, WebP or AVIF. Thumbnails of animated images use the first frame. HEIC requires heif-dec on the server; without it, HEIC files are stored as uploaded. SVG files are stored as uploaded and served with security headers.
  - q: Do the AI features cost extra?
    a: The application charges nothing extra. AI features use the model provider configured for your site (an OpenAI-compatible API, or the native APIs of OpenAI, Anthropic, Google Gemini and xAI), and the provider bills you under its own pricing. Each feature can be turned off separately.
  - q: Will my existing upload tools still work?
    a: V3 keeps the V1 API from earlier versions, with the same requests and responses. Upload tools and scripts configured for that API work once you switch them to a V3 token.
  - q: How many domains does one license cover?
    a: Each license covers one primary domain and all of its subdomains.
  - q: Can I get a refund?
    a: No. A license is a digital product that can be copied and is delivered on payment, so refunds are not offered.
  - q: Is the source code available?
    a: No. The site name, logo, default theme color, home page text and background image, and custom CSS can be changed in the settings.
---

<script setup>
import LsHome from '../.vitepress/theme/home/LsHome.vue'
</script>

<LsHome>
<template #faq>

More questions are answered in the [FAQ](../docs/faq) of the documentation (in Chinese).

</template>
</LsHome>
