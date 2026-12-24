# SHOGAN LAB · 精密造物所

把繁琐日常，折叠成趁手器物。个人开源工具与 AI 技能展示站 + 在线迷你实验台，纯静态零构建（HTML + CSS + 原生 JS），
双击 `index.html` 即可离线运行，托管于 **Cloudflare Pages**，每次 `git push` 自动部署。

## 核心亮点

- **精密工业视觉体系（`assets/style.css`）**：Teenage Engineering × Dieter Rams 工业仪器美学，内置 3 套工业皮肤——**曜石信号橙（`carbon`） / 博朗暖灰（`braun`） / 示波器绿（`oscillo`）**，搭配双尺度工程坐标网格与机加工组件细节
- **多光标协同构建动画（`assets/swarm-build.js`）**：纯 HiDPI Canvas 60fps 渲染，约 18 个协作光标从画布中央散开，逐块拉出与当前工业皮肤联动的信号橙/荧光绿工程线框 + 四角控制点 + 实时像素尺寸标签 + 全屏吸附参考线，完成后自动平滑回顶并收起底部胶囊，常驻控制条收纳在 `Ctrl+K` 控制台内
- **首屏真可用的迷你工作台（零后端本地运行）**：
  - **去 AI 味实时体检器**：粘贴实验报告段落，实时标出八股衔接、空洞大词与假升华结尾并计算浓度（联动 `cn-academic-report`）
  - **Word 84 字符红线尺**：按汉字 = 2、Tab = 4 逐行测算半角当量，直观标出在 Word 里会折行的超宽片段
  - **ffmpeg 常用命令拼装器**：压体积 / 高质量 GIF / 提取 MP3 / 无损裁剪，拖拽滑块实时生成并一键复制
- **主打作品 `cn-academic-report` + Before / After 拖拽对比幕帘**：左右拖动中线，直观对比“翻车粘贴报告”与 `cn-academic-report` 规范版（三线表 + 原生 OMML 公式与符号说明 + 语法着色代码块）
- **Build in Public 公开造物动态**：自动拉取 `@JuanShogan` GitHub 公开仓库与近期推送记录（排除已下架项目）（15 分钟 `localStorage` 缓存 + 离线/限流本地快照兜底），附 28 天活跃点阵与 4 阶段上线自检流水线
- **全局 `⌘K / Ctrl+K` 控制台面板**：支持模糊检索与键盘上下回车操作，内嵌多光标构建控制条，可直达迷你工具、切换 **3 套工业皮肤**（曜石信号橙 / 博朗暖灰 / 示波器绿），还藏了 **催更计数器（`urge`）、斯坦拜时钟（`zen`）、卡片失重漂浮（`gravity`）** 彩蛋
- **纯 Web Audio 机械触感微音效**：零外部音频文件，默认静音，点击顶栏「音效」开关后为按钮、滑块和对比幕帘提供细腻的机械微动与棘轮刻度反馈
- **原生四语切换（简体中文 / 繁體中文 / English / 日本語）**：顶栏下拉菜单、`⌘K` 命令面板及 `?lang=en|ja|zh-TW|zh-CN` 链接参数均可切换，本地记忆选择，且工作台（含对应语言的 AI 味词库）、流水线、弹窗、禅模式时钟全部实时联动

## 当前上架作品

- [DualDynamicCipher 3.1.0](https://github.com/JuanShogan/DualDynamicCipher/releases/tag/v3.1.0) — Windows 本地文件加密工具（x64 发布版）
- [cn-academic-report](https://github.com/JuanShogan/cn-lab-report) — 学术报告工具
- [Morph Forge](https://tools-showcase-f4m.pages.dev/morph-forge/) — 浏览器本地格式转换

## 目录结构

```
tools-showcase/
├── index.html            # 页面主体、工作台、对比幕帘、弹窗与命令面板
├── assets/
│   ├── style.css         # 3 套氛围皮肤 + 全部样式与响应式动效
│   ├── i18n.js           # 四语字典与无刷新切换引擎（zh-CN / zh-TW / en / ja）
│   ├── sound.js          # 零音频文件 Web Audio 机械微音合成器
│   ├── workbench.js      # 三大迷你工具 + Before/After 拖拽对比幕帘
│   ├── script.js         # 导航联动、GitHub 动态流、⌘K 命令面板与彩蛋
│   └── swarm-build.js    # HiDPI Canvas 多光标协同构建动画引擎与 HUD 控制条
├── DEPLOY.md             # GitHub + Cloudflare Pages 部署指南
├── push-to-github.bat    # 一键推送脚本
└── README.md
```

## 本地预览

直接双击 `index.html` 就能看（全部脚本采用经典非模块方式加载，离线 `file://` 无跨域报错）。

## 修改指引

| 想改什么 | 去哪改 |
|---|---|
| 皮肤配色 | `assets/style.css` 顶部的 `html[data-theme="..."]` CSS 变量 |
| 上架新作品 | `index.html` 的 `.tile-grid` 与 `assets/script.js` 里的 `tileMeta` |
| AI 味规则 / ffmpeg 预设 | `assets/workbench.js` 里的 `AI_RULES` 与 `FF_PRESET_INFO` |
| GitHub 账号与兜底快照 | `assets/script.js` 里的 `GH_USER` 与 `FALLBACK_GH` |

> 保留的 `.mock-player`、`.mock-notif`、`.mock-keys`、`.mock-code` 样式均已升级为带悬停微动效，上架新工具可直接复用。

## 部署（Cloudflare Pages）

1. 推送代码至 GitHub `main` 分支
2. Cloudflare Pages 构建设置：Framework preset 选 `None`，Build command 与输出目录**留空**
3. 以后每次 `git push` 自动更新线上站点（详参 [DEPLOY.md](DEPLOY.md)）
