---
title: 把 Coding Mode 做进 Codex：一次原生 TUI 改造记录
description: 从 Web 原型到 Codex 原生 TUI，记录逐 Diff 审核模式的实现、踩坑、成品截图与演示视频。
date: 2026-12-17
category: AI
tags:
  - Codex
  - Rust
  - TUI
  - Coding Mode
draft: false
---

> **AI 生成说明**：本文由 AI 根据本次开发会话、代码提交和成品截图整理生成；其中代码改动、构建与发布均经过实际测试和人工确认。

这次改造的目标很明确：**AI 负责生产代码，人负责理解、判断和确认**。最终不是再做一个独立网页，而是把 Plan + 逐 Diff 审核直接做进 Codex 原生终端界面。

## 12 月 14 日：原型先跑通，插件方案却不够

先做了 Vite + React + TypeScript 的交互原型：左侧 Diff 缓冲区、右侧完整文件树、底部 Input / Process / Output 讲解区，配色直接取自本机 kitty 的 Catppuccin Latte。

随后发现，Codex 0.177.4 的原生 collaboration mode 只有 Default 和 Plan；插件只能提供 skill，无法新增第三种原生模式，也拿不到 `/coding`。于是决定 fork `openai/codex` 的 `rust-v0.177.4`，直接改 TUI。

## 12 月 14 日深夜到 15 日：做进原生 TUI

围绕“一次只确认一个函数/方法/结构体”完成了第一版原生实现：

- 增加 `ModeKind::Coding`、`coding.md` 模式模板、`/coding` 命令和 `Shift+Tab` 切换。
- Coding 模式下的每次 `apply_patch` 都强制进入人工 Review，不再自动放行。
- 新增 `coding_review` 全屏界面：左侧代码 Diff、右侧文件树、底部 Input / Process / Output + WHY / RISKS，快捷键为 `Enter / R / E / N / P`。
- 配色自动跟随终端背景：浅色终端用 Latte，深色终端用 Mocha。

成品如下：

<figure>
  <video controls muted loop playsinline preload="metadata" aria-label="Codex Coding Mode 界面演示" poster="/videos/codex-coding-mode-demo-poster.jpg">
    <source src="/videos/codex-coding-mode-demo.webm" type="video/webm" />
    <source src="/videos/codex-coding-mode-demo.mp4" type="video/mp4" />
    你的浏览器不支持 HTML5 视频。
  </video>
  <figcaption>界面演示：从 /coding 切换到逐 Diff 审核（真实界面截图剪辑，16 秒，点击播放）</figcaption>
</figure>

![Codex 原生 Coding Mode 审核界面](./images/codex-coding-mode.png)

*图：原生 TUI 中的 Coding Mode，左侧 Diff、右侧文件树、底部讲解与确认区。*

## 踩过的主要坑

- **`rusty_v8` 拉取卡住**：Cargo 连带拉取 V8/Chromium 子模块，长时间无进展。改用官方预编译 V8 archive，并用本地 patch / `.cargo-ok` 跳过子模块拉取。
- **Coding 模式把自己拦住了**：开发会话的审批策略是 `Never`，而 Coding 模式要求每次 `apply_patch` 都走人工 Review，补丁被直接拒绝；临时切回 Default 模式后继续修改。
- **Release 链接内存爆掉**：Linux ThinLTO 峰值接近 30GB 被 SIGKILL，最终对最终二进制关闭 LTO 完成构建；Windows 的 `lld-link` 又会因 PDB/调试信息 OOM，改为 `CARGO_PROFILE_RELEASE_DEBUG=0` 重编。
- **Windows 交叉编译缺工具**：`lld-link` 只找 `mt.exe`，本机只有 `llvm-mt`；创建兼容链接后通过。
- **界面交互细节**：文件树滚动每帧被重置，`N/P` 被上层路由吞掉，kitty 的 PageUp/PageDown、触摸板和横向滚动都未生效。改为持久化滚动状态、App 层优先路由、鼠标捕获、键盘映射，并补上软换行和横向滚动；同时精简装饰线，保留三块分区色和细边框。
- **GitHub 推送受限**：OAuth token 缺少 `workflow` scope，无法推送工作流文件；改用 SSH 推送。
- **Windows TUI 静默崩溃**：启动约 18–21 秒后以 `0xc0000005` 退出，事件日志显示模块 `unknown`。最初按 RVA 推算函数，但 `.pdata` 显示落点其实是 NOP 填充，说明推算不成立。没有假装已经修好，而是合并最新上游，加入启动阶段日志和 Windows minidump 捕获，重新构建诊断包继续定位。
- **主题回退**：Coding Review 按终端背景自动选浅色/深色；Windows 端若 OSC 10/11 探测超时，会回退深色。可先把 WezTerm 配成 Catppuccin Latte 绕过。

## 目前状态

Linux 版已可运行；Windows 诊断包也已发布，崩溃根因仍待拿到诊断日志和 dump 后确认。

- 源码：<https://github.com/yuxialuozi/codex>（分支 `coding-mode`）
- 发布包：<https://github.com/yuxialuozi/codex/releases/tag/coding-mode-v0.177.4-diagnostics>

这次改造最重要的不是让 AI 写得更快，而是把确认权留在人手里：每次只看一个改动单元，看懂，再决定接受还是拒绝。
