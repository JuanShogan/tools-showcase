# 我的工具箱

个人工具展示网站，纯静态页面（HTML + CSS + 原生 JS），无任何构建步骤，
托管于 **Cloudflare Pages**，每次 `git push` 自动部署。

> **当前状态：作品开发中。**
> 网站已上线，作品内容暂时下架整理，页面以交互式「开发中」舞台展示当前打磨进度。
> 作品做好之后直接替换占位内容即可。

## 本地预览

直接双击 `index.html` 就能看。

## 视觉与交互特性

- **零依赖原生实现**：不引入任何第三方框架或外部字体，打开即呈现 60fps 动效，自动尊重系统 `prefers-reduced-motion` 无障碍设置
- **自适应毛玻璃导航**：随页面暗色/亮色分区自动切换明暗材质，带滑动高亮胶囊与顶部阅读进度条
- **首屏交互舞台**：极光景深背景、逐行遮罩标题入场、鼠标聚光 + 3D 微倾舞台、可点击切换的打磨终端状态栏
- **开发进度流水线 & 递增数字**：4 阶段交互时间轴可点选查看发布标准，规格数字滚入视口自动缓动递增
- **可交互作品位橱窗**：悬停触发微交互预览与表面聚光，点击可打开毛玻璃详情弹窗查看打磨进度清单
- **细节微交互**：磁性流光按钮、关于区技术栈点击说明、右下角带 SVG 进度环的回到顶部按钮

## 目录结构

```
tools-showcase/
├── index.html          # 页面主体与详情弹窗
├── assets/
│   ├── style.css       # 样式与动效（配色在 :root 变量里改）
│   └── script.js       # 滚动渐入、明暗导航、聚光/3D微倾、流水线与弹窗交互
├── DEPLOY.md           # 部署指南（GitHub + Cloudflare 全流程）
├── push-to-github.bat  # 一键推送脚本
└── README.md
```

## 页面分区

| 分区 | 内容 |
|---|---|
| `.hero` | 首屏：极光氛围、逐行入场大标题、交互式「开发中」舞台 |
| `.spotlight` | 开发进度：流光巨字、4 阶段交互流水线、递增规格数字 |
| `.tiles-section` | 作品位：4 张带微交互示意与详情弹窗的占位卡片（亮色区） |
| `.about` | 关于 + 可点击查看用途的技术栈胶囊 |
| `.footer` | 页脚三栏 + 版权行 |

## 修改指引

| 想改什么 | 去哪改 |
|---|---|
| 配色 | `assets/style.css` 顶部的 `:root` 变量 |
| 文案 | `index.html` 对应段落 |
| 作品卡片与弹窗进度 | `index.html` 的 `.tile-grid` 与 `assets/script.js` 里的 `tileMeta` |
| 占位样式 | `assets/style.css` 里 `.placeholder` / `.mock-dev` / `.dev-badge` |
| 上新作品 | 把 `.placeholder` 换成 `<img>`，把 `.mock-dev` 去掉或换成实拍图，更新标题、链接和说明 |

> 原有的示意图形样式（`.mock-player`、`.mock-notif`、`.mock-keys`、`.mock-code`）
> 已保留并加上了悬停微交互，恢复作品展示时可直接使用。

## 部署（Cloudflare Pages）

1. 代码推到 GitHub 仓库
2. Cloudflare 后台 → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
3. 选 GitHub → 授权 → 选 `tools-showcase` 仓库（**别选成空仓库**）
4. 构建设置：Framework preset 选 `None`，Build command 与输出目录**都留空**
5. 保存并部署 → 得到 `https://tools-showcase.pages.dev/`
6. 以后每次 `git push` 自动更新线上站点

详细步骤与常见问题见 [DEPLOY.md](DEPLOY.md)。
