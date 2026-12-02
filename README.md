# Personal Blog

个人技术博客，记录 Linux、后端、AI 与项目实践。写作在本地完成，Markdown 作为唯一内容格式，Astro 负责静态渲染，GitHub Pages 负责托管。

线上地址：[https://yuxialuozi.github.io/](https://yuxialuozi.github.io/)

## 技术栈

- Astro 7 + TypeScript
- Astro Content Collections + Markdown
- Shiki 代码高亮
- 原生 CSS，无前端框架
- RSS、Sitemap、SEO / Open Graph
- GitHub Actions + GitHub Pages

## 本地开发

要求 Node.js 22.23.4 或更高版本。

```bash
npm install
npm run dev
```

默认访问 `http://localhost:4321/`。常用命令：

```bash
npm run dev       # 本地开发
npm run check     # Astro / TypeScript 检查
npm run build     # 构建到 dist/
npm run preview   # 预览构建结果
```

## 写文章

每篇文章使用独立目录，目录名就是 URL slug：

```text
src/content/blog/understanding-linux/
├── index.md
└── images/
    └── terminal-workflow.svg
```

Frontmatter：

```yaml
---
title: Understanding Linux
description: A record of my Linux learning journey.
date: 2026-12-02
category: Linux
tags:
  - Arch Linux
  - Linux
draft: false
---
```

- `title`：文章标题。
- `description`：摘要，用于列表、RSS 和 SEO。
- `date`：发布日期，列表按时间倒序。
- `category`：分类，分类页自动生成。
- `tags`：标签数组，标签页自动生成。
- `draft`：为 `true` 时生产环境不生成文章。

正文直接使用 Markdown。页面会自动渲染 HTML、生成目录、上一篇/下一篇、RSS 和搜索索引。新增文章不需要修改页面代码。

## 图片管理

文章图片和 Markdown 放在同一文章目录，使用相对路径：

```markdown
![Terminal workspace](./images/terminal-workflow.svg)
```

Astro 会自动处理文章目录中的相对图片，构建后输出到 `_astro/` 并生成内容哈希 URL。不要使用本机绝对路径。

跨文章复用的公共资源放在 `public/images/`，例如默认分享图 `/images/og-default.png` 和站点图标。

## 文章统计

文章标题区右侧显示：

```text
EN 560 | CN 31 | CHARS 3,099 | READ 3 MIN
```

- `EN`：英文单词数。
- `CN`：中文字符数。
- `CHARS`：正文非空白字符数。
- `READ`：按英文 220 词/分钟、中文 450 字/分钟估算，最少 1 分钟。

统计只基于渲染后的文章正文，不包含 Frontmatter、导航、目录和页脚。计算逻辑位于 `src/lib/posts.ts`。

## 路由

| 路由 | 内容 |
| --- | --- |
| `/` | 首页 |
| `/blog/` | 文章列表 |
| `/blog/page/[page]/` | 分页 |
| `/blog/[slug]/` | 文章详情 |
| `/categories/`、`/categories/[category]/` | 分类 |
| `/tags/`、`/tags/[tag]/` | 标签 |
| `/projects/` | 项目展示 |
| `/about/` | 关于 |
| `/rss.xml` | RSS |
| `/search.json` | 搜索索引 |

站内搜索支持页面右上角按钮、`/` 和 `Ctrl/Cmd + K`。

## 部署

仓库目标是根站点 `yuxialuozi.github.io`，因此 `astro.config.mjs` 已设置：

```js
site: 'https://yuxialuozi.github.io',
```

没有设置 `base`，因为站点部署在域名根路径。

仓库已包含 `.github/workflows/deploy.yml`。在 GitHub 仓库中进入 **Settings → Pages → Build and deployment**，将 Source 设置为 **GitHub Actions** 后，推送到 `main` 会自动构建并发布。

项目数据位于 `src/data/projects.ts`，站点信息与分页大小位于 `src/data/site.ts`。
