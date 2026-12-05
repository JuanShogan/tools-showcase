/* ═══════════════════════════════════════════════════════════
   我的工具箱 · 多语言引擎（零依赖原生 JS）
   支持：简体中文 (zh-CN) / 繁體中文 (zh-TW) / English (en) / 日本語 (ja)
   特性：URL ?lang= 优先 -> localStorage 记忆 -> 浏览器语言匹配 -> 实时通知所有动态模块。
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'toolbox_lang_v1';

  var LANGS = [
    { code: 'zh-CN', short: '简', label: '简体中文', htmlLang: 'zh-CN' },
    { code: 'zh-TW', short: '繁', label: '繁體中文', htmlLang: 'zh-TW' },
    { code: 'en',    short: 'EN', label: 'English',  htmlLang: 'en' },
    { code: 'ja',    short: '日', label: '日本語',   htmlLang: 'ja' }
  ];

  var DICT = {
    'zh-CN': {
      'meta.title': '我的工具箱 · 把电脑变得顺手一点',
      'meta.desc': '个人开源工具箱与在线迷你工作台。遇到重复劳动，就写个小工具解决它。',

      'nav.brand': '工具箱',
      'nav.playground': '工作台',
      'nav.flagship': '主打作品',
      'nav.works': '作品位',
      'nav.pulse': '动态',
      'nav.about': '关于',
      'nav.sound': '音效',
      'nav.cmdAria': '打开命令面板',
      'nav.soundAria': '切换机械触感音效',
      'nav.langAria': '切换界面语言',

      'hero.badge': '我的工具箱 · 已上线 1 件 · 打开即用',
      'hero.line1': '把电脑',
      'hero.line2': '变得顺手一点。',
      'hero.lede': '遇到重复劳动，就写个小工具解决它。<br>下面这个迷你工作台现在就能直接用，按 <kbd class="inline-kbd">{kbd}</kbd> 还有更多彩蛋。',
      'hero.ctaPrimary': '看主打作品对比',
      'hero.ctaCmd': '打开命令面板',

      'wb.tab.ai': '去 AI 味体检',
      'wb.tab.width': '84 字符红线尺',
      'wb.tab.ffmpeg': 'ffmpeg 拼装器',
      'wb.ai.head': '粘贴实验报告段落',
      'wb.ai.btnBad': '反例',
      'wb.ai.btnGood': '好范例',
      'wb.ai.btnClear': '清空',
      'wb.ai.resultHead': '实时体检结果',
      'wb.ai.empty': '在左侧粘贴一段实验报告正文，右侧实时标出 AI 味套话。',
      'wb.ai.wait': '等待输入正文…',
      'wb.ai.hits': '{n} 处命中',
      'wb.ai.verdictClean': '干净自然，像真人手写的实验结论 ✓',
      'wb.ai.verdictWarn': '有少量套话，把标红处换成具体数字会更稳',
      'wb.ai.verdictDanger': 'AI 味偏重，建议按 cn-lab-report 第 2 条重写',

      'wb.width.head': '粘贴待放入 Word 的代码',
      'wb.width.limitLabel': '行宽红线',
      'wb.width.unit': '{n} 单位',
      'wb.width.resultHead': '逐行半角当量测算（汉字=2 / Tab=4）',
      'wb.width.emptyLine': '(空行)',
      'wb.width.overTag': '超宽',
      'wb.width.summaryOk': '全部 {lines} 行安全（最长 {max} / {limit}）✓',
      'wb.width.summaryOver': '{over} 行超宽会折行（最长 {max} / {limit}）',

      'wb.ff.task': '常用任务',
      'wb.ff.compress': '压小体积',
      'wb.ff.gif': '高质量 GIF',
      'wb.ff.audio': '提取 MP3',
      'wb.ff.trim': '无损裁剪',
      'wb.ff.input': '输入文件名',
      'wb.ff.scale': '分辨率缩放',
      'wb.ff.scaleKeep': '原画',
      'wb.ff.outHead': '生成的终端命令',
      'wb.ff.copy': '复制命令',
      'wb.ff.copied': '✓ 已复制命令',
      'wb.ff.labelCompress': '画质 CRF（越小越清晰）',
      'wb.ff.labelGif': '帧率 FPS',
      'wb.ff.labelAudio': '音频码率',
      'wb.ff.labelTrim': '截取时长（从 00:00:05 起）',
      'wb.ff.unitSec': ' 秒',
      'wb.ff.noteCompress': 'H.264 平衡压缩：CRF 23 肉眼几乎无损，体积常能压掉 50%~70%。',
      'wb.ff.noteGif': '自带 palettegen 调色板，转出来的 GIF 色彩干净不发灰。',
      'wb.ff.noteAudio': '直接剔除视频流并导出高质量 MP3，适合课堂录像转音频。',
      'wb.ff.noteTrim': '流拷贝模式（-c copy）零重编码，1 秒切完大视频。',

      'wb.footNote': '全部逻辑在浏览器本地运行，不上传任何文字或代码',
      'wb.footLink': '了解 cn-lab-report 完整版 ↗',

      'flag.eyebrow': '主打已上线 · v2.0.0',
      'flag.tagline': '只填模板，去掉 AI 味，把 Word 排版做对。',
      'flag.body': '专为中文实验/上机报告打造的 Agent 技能与零依赖 Word 工具集。<br>原生 OMML 公式、多语言语法着色代码块、学术三线表，附带一键 <code class="inline-code">inspect</code> 探模板与 <code class="inline-code">check</code> 体检。',
      'flag.ctaRepo': '前往 GitHub 仓库',
      'flag.ctaWorks': '查看全部作品位',
      'flag.compareHint': '左右拖动中线，直观看改前 / 改后差别',
      'flag.snapBefore': '看改前',
      'flag.snapMid': '50% 对比',
      'flag.snapAfter': '看改后',
      'flag.badgeAfter': '改后 · cn-lab-report 标准版',
      'flag.badgeBefore': '改前 · 直接粘贴翻车版',
      'flag.figcaption': '真实模拟 Word 页面差异：左侧为常见“模板重号 + AI 味 + 假公式 + 贴终端”，右侧为 cn-lab-report 输出',
      'flag.spec1Unit': '个',
      'flag.spec1Label': '当前已上线',
      'flag.spec2Unit': '个',
      'flag.spec2Label': '打磨中作品',
      'flag.spec3Label': '免费开源',
      'flag.spec4Label': '持续更新',

      'works.eyebrow': '展示橱窗',
      'works.title': '作品位。',
      'works.sub': '第一个已经上架，剩下的位置正在一个个填满。',
      'works.badgeLive': '已上线 · v2.0',
      'works.tagOpen': '已开源',
      'works.t0Desc': '中文实验报告技能与 Word 工具集：只填模板、去 AI 味、LaTeX 直转原生 OMML 公式、多语言代码块与一键自动体检。',
      'works.t0Foot': 'MIT 开源可用',
      'works.moreDetail': '查看详情',
      'works.moreProgress': '查看进度',
      'works.soon': '即将上线',
      'works.t1Badge': '开发中 · 02',
      'works.t1Title': '作品位 02',
      'works.t1Desc': '音视频轻量处理小工具，围绕 yt-dlp 与 ffmpeg 做顺手封装，正在精简边界异常与安装包体积。',
      'works.t2Badge': '开发中 · 03',
      'works.t2Title': '作品位 03',
      'works.t2Desc': '常驻托盘的极简桌面状态提醒器。我希望放出来的每个工具都是自己愿意长期开的，所以会慢一点。',
      'works.t3Badge': '开发中 · 04',
      'works.t3Title': '作品位 04',
      'works.t3Desc': '高频快捷键与批量自动化启动器，功能本体已经能跑，正在补全使用说明和避坑指南。',

      'pulse.eyebrow': 'Build in Public',
      'pulse.title': '最近在折腾什么。',
      'pulse.sub': '自动同步 GitHub 公开仓库与提交动态，让工坊进度自己说话。',
      'pulse.loading': '正在连接 GitHub 公开动态…',
      'pulse.live': '已实时同步 @{user} · GitHub 公开动态',
      'pulse.snapshot': '@{user} · 本地工坊快照（离线或接口限流自动兜底）',
      'pulse.refresh': '↻ 刷新',
      'pulse.reposTitle': '活跃公开仓库',
      'pulse.eventsTitle': '最近推送记录',
      'pulse.pipeHead': '每件工具的上线标准',
      'pulse.pipeStep': '阶段 0{n} / 04',
      'pulse.n0Title': '功能定型', 'pulse.n0Sub': '核心链路跑通',
      'pulse.n1Title': '代码打磨', 'pulse.n1Sub': '修边界与性能',
      'pulse.n2Title': '补齐文档', 'pulse.n2Sub': '装完即用指南',
      'pulse.n3Title': '开源上线', 'pulse.n3Sub': '上架本站展示',

      'about.eyebrow': '关于这里',
      'about.title': '关于',
      'about.body': '一个喜欢折腾的普通用户。<br>不爱重复劳动，就把它们一个个写成工具。',
      'about.chipDefault': '点击上方技术标签，看看我常用它解决什么问题',
      'about.urge': '⚡ 催更作者',
      'about.zen': '◷ 进入禅模式时钟',
      'about.theme': '◐ 切换氛围皮肤',
      'about.swarm': '✦ 重播多光标构建',

      'swarm.building': '协作光标构建中',
      'swarm.complete': '前端构建完成',
      'swarm.autoScroll': '跟随滚动',
      'swarm.finish': '跳过',
      'swarm.replay': '重播',

      'foot.col1': '作品',
      'foot.workbench': '在线工作台',
      'foot.allWorks': '全部作品位',
      'foot.col2': '项目',
      'foot.repo1': 'tools-showcase 源码',
      'foot.repo2': 'cn-lab-report 仓库',
      'foot.deploy': '部署文档',
      'foot.col3': '联系与玩法',
      'foot.openCmd': '打开 ⌘K / Ctrl+K 命令面板',
      'foot.legal': '© <span id="year">{year}</span> JuanShogan · 本站托管于 Cloudflare Pages · 零依赖纯静态构建 · 按 {kbd} 探索隐藏玩法',

      'modal.progress': '当前完成度',
      'modal.dismiss': '先逛逛别的',

      'cmd.placeholder': '输入指令或关键词：ai / ffmpeg / theme / lang / urge / zen…',
      'cmd.empty': '没有匹配到指令，试试输入 theme / lang / ai / ffmpeg / zen',
      'cmd.footHint': '↑↓ 选择 · Enter 执行 · ESC 关闭',
      'cmd.themeNow': '当前皮肤：{name}',

      'theme.aurora': '午夜极光',
      'theme.paper': '暖纸墨迹',
      'theme.terminal': '复古绿屏',

      'zen.eyebrow': 'ZEN STANDBY · 工具箱专注时钟',
      'zen.exit': '退出禅模式 (ESC)',

      'toast.soundOn': '机械触感音效已开启（可体验滑块与按钮微音）',
      'toast.soundOff': '机械触感音效已静音',
      'toast.theme': '已切换氛围皮肤：{name}',
      'toast.lang': '界面语言已切换：{name}',
      'toast.ghOk': 'GitHub 公开动态已刷新',
      'toast.ghFail': 'GitHub 接口暂时限流或离线，已展示本地快照',
      'toast.gravitySkip': '已检测到系统“减少动态效果”，跳过失重漂浮',
      'toast.gravityOn': '失重模式启动 3.5 秒 — 卡片飘起来了 ✦',

      'time.justNow': '刚刚',
      'time.minAgo': '{n} 分钟前',
      'time.hourAgo': '{n} 小时前',
      'time.dayAgo': '{n} 天前',
      'time.monthAgo': '{n} 个月前',
      'time.recent': '近期'
    },

    'zh-TW': {
      'meta.title': '我的工具箱 · 把電腦變得順手一點',
      'meta.desc': '個人開源工具箱與線上迷你工作台。遇到重複勞動，就寫個小工具解決它。',

      'nav.brand': '工具箱',
      'nav.playground': '工作台',
      'nav.flagship': '主打作品',
      'nav.works': '作品位',
      'nav.pulse': '動態',
      'nav.about': '關於',
      'nav.sound': '音效',
      'nav.cmdAria': '開啟命令面板',
      'nav.soundAria': '切換機械觸感音效',
      'nav.langAria': '切換介面語言',

      'hero.badge': '我的工具箱 · 已上線 1 件 · 開啟即用',
      'hero.line1': '把電腦',
      'hero.line2': '變得順手一點。',
      'hero.lede': '遇到重複勞動，就寫個小工具解決它。<br>下方這組迷你工作台現在就能直接使用，按 <kbd class="inline-kbd">{kbd}</kbd> 還有更多彩蛋。',
      'hero.ctaPrimary': '看主打作品對比',
      'hero.ctaCmd': '開啟命令面板',

      'wb.tab.ai': '去 AI 味體檢',
      'wb.tab.width': '84 字元紅線尺',
      'wb.tab.ffmpeg': 'ffmpeg 拼裝器',
      'wb.ai.head': '貼上實驗報告段落',
      'wb.ai.btnBad': '反例',
      'wb.ai.btnGood': '好範例',
      'wb.ai.btnClear': '清空',
      'wb.ai.resultHead': '即時體檢結果',
      'wb.ai.empty': '在左側貼上一段實驗報告正文，右側即時標出 AI 味套話。',
      'wb.ai.wait': '等待輸入正文…',
      'wb.ai.hits': '{n} 處命中',
      'wb.ai.verdictClean': '乾淨自然，像真人手寫的實驗結論 ✓',
      'wb.ai.verdictWarn': '有少量套話，把標紅處換成具體數字會更穩',
      'wb.ai.verdictDanger': 'AI 味偏重，建議依 cn-lab-report 第 2 條重寫',

      'wb.width.head': '貼上準備放入 Word 的程式碼',
      'wb.width.limitLabel': '行寬紅線',
      'wb.width.unit': '{n} 單位',
      'wb.width.resultHead': '逐行半形當量測算（中文字=2 / Tab=4）',
      'wb.width.emptyLine': '(空行)',
      'wb.width.overTag': '超寬',
      'wb.width.summaryOk': '全部 {lines} 行安全（最長 {max} / {limit}）✓',
      'wb.width.summaryOver': '{over} 行超寬會折行（最長 {max} / {limit}）',

      'wb.ff.task': '常用任務',
      'wb.ff.compress': '壓小體積',
      'wb.ff.gif': '高品質 GIF',
      'wb.ff.audio': '擷取 MP3',
      'wb.ff.trim': '無損裁剪',
      'wb.ff.input': '輸入檔案名',
      'wb.ff.scale': '解析度縮放',
      'wb.ff.scaleKeep': '原畫',
      'wb.ff.outHead': '產生的終端機指令',
      'wb.ff.copy': '複製指令',
      'wb.ff.copied': '✓ 已複製指令',
      'wb.ff.labelCompress': '畫質 CRF（越小越清晰）',
      'wb.ff.labelGif': '影格率 FPS',
      'wb.ff.labelAudio': '音訊位元率',
      'wb.ff.labelTrim': '擷取長度（從 00:00:05 起）',
      'wb.ff.unitSec': ' 秒',
      'wb.ff.noteCompress': 'H.264 平衡壓縮：CRF 23 肉眼幾乎無損，體積常能省下 50%~70%。',
      'wb.ff.noteGif': '內建 palettegen 調色盤，轉出的 GIF 色彩乾淨不發灰。',
      'wb.ff.noteAudio': '直接移除影像軌並輸出高品質 MP3，適合課程錄影轉音檔。',
      'wb.ff.noteTrim': '串流拷貝模式（-c copy）零重新編碼，1 秒切完大影片。',

      'wb.footNote': '全部邏輯皆於瀏覽器本機執行，不上傳任何文字或程式碼',
      'wb.footLink': '了解 cn-lab-report 完整版 ↗',

      'flag.eyebrow': '主打已上線 · v2.0.0',
      'flag.tagline': '只填範本，去掉 AI 味，把 Word 排版做對。',
      'flag.body': '專為中文實驗／上機報告打造的 Agent 技能與零依賴 Word 工具集。<br>原生 OMML 公式、多語言語法著色程式碼區塊、學術三線表，內建一鍵 <code class="inline-code">inspect</code> 探範本與 <code class="inline-code">check</code> 體檢。',
      'flag.ctaRepo': '前往 GitHub 倉庫',
      'flag.ctaWorks': '查看全部作品位',
      'flag.compareHint': '左右拖動中線，直覺對比改前／改後差異',
      'flag.snapBefore': '看改前',
      'flag.snapMid': '50% 對比',
      'flag.snapAfter': '看改後',
      'flag.badgeAfter': '改後 · cn-lab-report 標準版',
      'flag.badgeBefore': '改前 · 直接貼上翻車版',
      'flag.figcaption': '真實模擬 Word 頁面差異：左側為常見「範本重號 + AI 味 + 假公式 + 貼終端機」，右側為 cn-lab-report 輸出',
      'flag.spec1Unit': '個',
      'flag.spec1Label': '目前已上線',
      'flag.spec2Unit': '個',
      'flag.spec2Label': '打磨中作品',
      'flag.spec3Label': '免費開源',
      'flag.spec4Label': '持續更新',

      'works.eyebrow': '展示櫥窗',
      'works.title': '作品位。',
      'works.sub': '第一個已經上架，剩下的位置正在一個個填滿。',
      'works.badgeLive': '已上線 · v2.0',
      'works.tagOpen': '已開源',
      'works.t0Desc': '中文實驗報告技能與 Word 工具集：只填範本、去 AI 味、LaTeX 直轉原生 OMML 公式、多語言程式碼區塊與一鍵自動體檢。',
      'works.t0Foot': 'MIT 開源可用',
      'works.moreDetail': '查看詳情',
      'works.moreProgress': '查看進度',
      'works.soon': '即將上線',
      'works.t1Badge': '開發中 · 02',
      'works.t1Title': '作品位 02',
      'works.t1Desc': '影音輕量處理小工具，圍繞 yt-dlp 與 ffmpeg 做順手封裝，正在精簡邊界異常與安裝包體積。',
      'works.t2Badge': '開發中 · 03',
      'works.t2Title': '作品位 03',
      'works.t2Desc': '常駐系統匣的極簡桌面狀態提醒器。我希望放出來的每個工具都是自己願意長期開的，所以會慢一點。',
      'works.t3Badge': '開發中 · 04',
      'works.t3Title': '作品位 04',
      'works.t3Desc': '高頻快捷鍵與批次自動化啟動器，功能本體已經能跑，正在補齊使用說明與避坑指南。',

      'pulse.eyebrow': 'Build in Public',
      'pulse.title': '最近在折騰什麼。',
      'pulse.sub': '自動同步 GitHub 公開倉庫與提交動態，讓工坊進度自己說話。',
      'pulse.loading': '正在連接 GitHub 公開動態…',
      'pulse.live': '已即時同步 @{user} · GitHub 公開動態',
      'pulse.snapshot': '@{user} · 本機工坊快照（離線或介面限流自動兜底）',
      'pulse.refresh': '↻ 重新整理',
      'pulse.reposTitle': '活躍公開倉庫',
      'pulse.eventsTitle': '最近推送紀錄',
      'pulse.pipeHead': '每件工具的上線標準',
      'pulse.pipeStep': '階段 0{n} / 04',
      'pulse.n0Title': '功能定型', 'pulse.n0Sub': '核心鏈路跑通',
      'pulse.n1Title': '程式打磨', 'pulse.n1Sub': '修邊界與效能',
      'pulse.n2Title': '補齊文件', 'pulse.n2Sub': '裝完即用指南',
      'pulse.n3Title': '開源上線', 'pulse.n3Sub': '上架本站展示',

      'about.eyebrow': '關於這裡',
      'about.title': '關於',
      'about.body': '一個喜歡折騰的普通使用者。<br>不愛重複勞動，就把它們一個個寫成工具。',
      'about.chipDefault': '點擊上方技術標籤，看看我常用它解決什麼問題',
      'about.urge': '⚡ 催更作者',
      'about.zen': '◷ 進入禪模式時鐘',
      'about.theme': '◐ 切換氛圍皮膚',
      'about.swarm': '✦ 重播多游標建置',

      'swarm.building': '協作游標建置中',
      'swarm.complete': '前端建置完成',
      'swarm.autoScroll': '跟隨捲動',
      'swarm.finish': '跳過',
      'swarm.replay': '重播',

      'foot.col1': '作品',
      'foot.workbench': '線上工作台',
      'foot.allWorks': '全部作品位',
      'foot.col2': '專案',
      'foot.repo1': 'tools-showcase 原始碼',
      'foot.repo2': 'cn-lab-report 倉庫',
      'foot.deploy': '部署文件',
      'foot.col3': '聯繫與玩法',
      'foot.openCmd': '開啟 ⌘K / Ctrl+K 命令面板',
      'foot.legal': '© <span id="year">{year}</span> JuanShogan · 本站託管於 Cloudflare Pages · 零依賴純靜態建置 · 按 {kbd} 探索隱藏玩法',

      'modal.progress': '目前完成度',
      'modal.dismiss': '先逛逛別的',

      'cmd.placeholder': '輸入指令或關鍵字：ai / ffmpeg / theme / lang / urge / zen…',
      'cmd.empty': '找不到符合的指令，試試輸入 theme / lang / ai / ffmpeg / zen',
      'cmd.footHint': '↑↓ 選擇 · Enter 執行 · ESC 關閉',
      'cmd.themeNow': '目前皮膚：{name}',

      'theme.aurora': '午夜極光',
      'theme.paper': '暖紙墨跡',
      'theme.terminal': '復古綠屏',

      'zen.eyebrow': 'ZEN STANDBY · 工具箱專注時鐘',
      'zen.exit': '退出禪模式 (ESC)',

      'toast.soundOn': '機械觸感音效已開啟（可體驗滑桿與按鈕微音）',
      'toast.soundOff': '機械觸感音效已靜音',
      'toast.theme': '已切換氛圍皮膚：{name}',
      'toast.lang': '介面語言已切換：{name}',
      'toast.ghOk': 'GitHub 公開動態已更新',
      'toast.ghFail': 'GitHub 介面暫時限流或離線，已顯示本機快照',
      'toast.gravitySkip': '偵測到系統「減少動態效果」，已略過失重漂浮',
      'toast.gravityOn': '失重模式啟動 3.5 秒 — 卡片飄起來了 ✦',

      'time.justNow': '剛剛',
      'time.minAgo': '{n} 分鐘前',
      'time.hourAgo': '{n} 小時前',
      'time.dayAgo': '{n} 天前',
      'time.monthAgo': '{n} 個月前',
      'time.recent': '近期'
    },

    'en': {
      'meta.title': 'My Toolbox · Make Your Computer Effortless',
      'meta.desc': 'Personal open-source toolbox & interactive browser workbench. Build tiny tools to kill repetitive work.',

      'nav.brand': 'Toolbox',
      'nav.playground': 'Workbench',
      'nav.flagship': 'Flagship',
      'nav.works': 'Projects',
      'nav.pulse': 'Activity',
      'nav.about': 'About',
      'nav.sound': 'Sound',
      'nav.cmdAria': 'Open Command Palette',
      'nav.soundAria': 'Toggle tactile mechanical sound',
      'nav.langAria': 'Switch language',

      'hero.badge': 'My Toolbox · 1 Shipped · Ready to Play',
      'hero.line1': 'Make your PC',
      'hero.line2': 'feel effortless.',
      'hero.lede': 'Whenever work gets repetitive, I write a tiny tool to solve it.<br>Try the live workbench below right now — or press <kbd class="inline-kbd">{kbd}</kbd> for hidden toys.',
      'hero.ctaPrimary': 'See Before / After',
      'hero.ctaCmd': 'Command Palette',

      'wb.tab.ai': 'AI-Smell Check',
      'wb.tab.width': '84-Col Code Ruler',
      'wb.tab.ffmpeg': 'ffmpeg Builder',
      'wb.ai.head': 'Paste a report paragraph',
      'wb.ai.btnBad': 'Cliché Sample',
      'wb.ai.btnGood': 'Human Sample',
      'wb.ai.btnClear': 'Clear',
      'wb.ai.resultHead': 'Live Diagnosis',
      'wb.ai.empty': 'Paste report prose on the left to highlight robotic AI clichés in real time.',
      'wb.ai.wait': 'Waiting for text…',
      'wb.ai.hits': '{n} hits',
      'wb.ai.verdictClean': 'Natural and grounded — reads like a real human ✓',
      'wb.ai.verdictWarn': 'A few clichés spotted — replace them with concrete numbers',
      'wb.ai.verdictDanger': 'Heavy AI tone — rewrite using cn-lab-report Rule #2',

      'wb.width.head': 'Paste code meant for Word',
      'wb.width.limitLabel': 'Max width',
      'wb.width.unit': '{n} cols',
      'wb.width.resultHead': 'Per-line half-width units (CJK=2 / Tab=4)',
      'wb.width.emptyLine': '(blank)',
      'wb.width.overTag': 'wrap',
      'wb.width.summaryOk': 'All {lines} lines fit safely (max {max} / {limit}) ✓',
      'wb.width.summaryOver': '{over} line(s) will wrap in Word (max {max} / {limit})',

      'wb.ff.task': 'Preset',
      'wb.ff.compress': 'Shrink Video',
      'wb.ff.gif': 'Crisp GIF',
      'wb.ff.audio': 'Extract MP3',
      'wb.ff.trim': 'Lossless Trim',
      'wb.ff.input': 'Input file',
      'wb.ff.scale': 'Resolution',
      'wb.ff.scaleKeep': 'Original',
      'wb.ff.outHead': 'Generated CLI command',
      'wb.ff.copy': 'Copy',
      'wb.ff.copied': '✓ Copied',
      'wb.ff.labelCompress': 'Quality CRF (lower = sharper)',
      'wb.ff.labelGif': 'Frame rate (FPS)',
      'wb.ff.labelAudio': 'Audio bitrate',
      'wb.ff.labelTrim': 'Clip duration (from 00:00:05)',
      'wb.ff.unitSec': ' s',
      'wb.ff.noteCompress': 'Balanced H.264 encode: CRF 23 looks virtually lossless while cutting size by 50–70%.',
      'wb.ff.noteGif': 'Uses a 2-pass palettegen filter for clean colors without washed-out banding.',
      'wb.ff.noteAudio': 'Drops video stream and extracts crisp MP3 — handy for lectures and demos.',
      'wb.ff.noteTrim': 'Stream copy (-c copy) skips re-encoding and slices huge files in a second.',

      'wb.footNote': '100% local in your browser — nothing is uploaded',
      'wb.footLink': 'Explore cn-lab-report ↗',

      'flag.eyebrow': 'Shipped Flagship · v2.0.0',
      'flag.tagline': 'Fill only the blanks. Cut AI fluff. Nail Word math & layout.',
      'flag.body': 'An Agent skill & zero-dep Python Word toolkit for Chinese university lab reports.<br>Native OMML equations, multi-language highlighted code blocks, three-line tables, plus <code class="inline-code">inspect</code> & <code class="inline-code">check</code> CLI.',
      'flag.ctaRepo': 'View on GitHub',
      'flag.ctaWorks': 'Browse All Slots',
      'flag.compareHint': 'Drag the divider to compare raw output vs. cn-lab-report',
      'flag.snapBefore': 'Before',
      'flag.snapMid': '50 / 50',
      'flag.snapAfter': 'After',
      'flag.badgeAfter': 'After · cn-lab-report Standard',
      'flag.badgeBefore': 'Before · Raw Paste Disaster',
      'flag.figcaption': 'Simulated Word layout diff: broken numbering, AI fluff & terminal dumps vs. clean academic typography',
      'flag.spec1Unit': '',
      'flag.spec1Label': 'Shipped Live',
      'flag.spec2Unit': '',
      'flag.spec2Label': 'In Progress',
      'flag.spec3Label': 'Free & Open',
      'flag.spec4Label': 'Always Iterating',

      'works.eyebrow': 'Showcase',
      'works.title': 'Project Slots.',
      'works.sub': 'First tool is live. The remaining slots are being crafted one by one.',
      'works.badgeLive': 'Live · v2.0',
      'works.tagOpen': 'Open Source',
      'works.t0Desc': 'Lab-report skill & Word toolkit: template-safe editing, de-AI prose, pure-Python LaTeX→OMML equations, multi-lang code blocks & auto check CLI.',
      'works.t0Foot': 'MIT Licensed',
      'works.moreDetail': 'Details',
      'works.moreProgress': 'Progress',
      'works.soon': 'Coming Soon',
      'works.t1Badge': 'WIP · 02',
      'works.t1Title': 'Slot 02',
      'works.t1Desc': 'Lightweight media helper wrapping yt-dlp & ffmpeg with safe filenames and compact packaging.',
      'works.t2Badge': 'WIP · 03',
      'works.t2Title': 'Slot 03',
      'works.t2Desc': 'Quiet system-tray status notifier built to stay open all day without eating RAM.',
      'works.t3Badge': 'WIP · 04',
      'works.t3Title': 'Slot 04',
      'works.t3Desc': 'Fast keyboard launcher for everyday scripts and workflows — core works, docs in progress.',

      'pulse.eyebrow': 'Build in Public',
      'pulse.title': 'What I’m Tinkering With.',
      'pulse.sub': 'Live GitHub public repos & recent pushes, with graceful offline caching.',
      'pulse.loading': 'Connecting to GitHub public activity…',
      'pulse.live': 'Synced live with @{user} on GitHub',
      'pulse.snapshot': '@{user} · Local snapshot (offline or API rate-limit fallback)',
      'pulse.refresh': '↻ Refresh',
      'pulse.reposTitle': 'Active Repositories',
      'pulse.eventsTitle': 'Recent Pushes',
      'pulse.pipeHead': 'Release Quality Checklist',
      'pulse.pipeStep': 'Stage 0{n} / 04',
      'pulse.n0Title': 'Scope Lock', 'pulse.n0Sub': 'Core flow works',
      'pulse.n1Title': 'Polish', 'pulse.n1Sub': 'Edge cases & speed',
      'pulse.n2Title': 'Docs', 'pulse.n2Sub': 'Zero-friction guide',
      'pulse.n3Title': 'Ship OSS', 'pulse.n3Sub': 'Publish here',

      'about.eyebrow': 'About',
      'about.title': 'About',
      'about.body': 'Just a curious builder who hates repetitive clicks.<br>So I turn small annoyances into tidy little tools.',
      'about.chipDefault': 'Click any tech pill above to see how I actually use it',
      'about.urge': '⚡ Nudge Author',
      'about.zen': '◷ Zen Standby Clock',
      'about.theme': '◐ Switch Theme',
      'about.swarm': '✦ Replay Swarm Build',

      'swarm.building': 'Live agents',
      'swarm.complete': 'Build complete',
      'swarm.autoScroll': 'Auto-scroll',
      'swarm.finish': 'Finish',
      'swarm.replay': 'Replay',

      'foot.col1': 'Tools',
      'foot.workbench': 'Live Workbench',
      'foot.allWorks': 'All Project Slots',
      'foot.col2': 'Repos',
      'foot.repo1': 'tools-showcase Source',
      'foot.repo2': 'cn-lab-report Repo',
      'foot.deploy': 'Deploy Guide',
      'foot.col3': 'Connect & Toys',
      'foot.openCmd': 'Open ⌘K / Ctrl+K Palette',
      'foot.legal': '© <span id="year">{year}</span> JuanShogan · Hosted on Cloudflare Pages · Zero-build static craft · Press {kbd} for extras',

      'modal.progress': 'Completion',
      'modal.dismiss': 'Keep browsing',

      'cmd.placeholder': 'Type a command: ai / ffmpeg / theme / lang / urge / zen…',
      'cmd.empty': 'No match — try theme, lang, ai, ffmpeg, or zen',
      'cmd.footHint': '↑↓ Navigate · Enter Run · ESC Close',
      'cmd.themeNow': 'Theme: {name}',

      'theme.aurora': 'Midnight Aurora',
      'theme.paper': 'Warm Paper',
      'theme.terminal': 'CRT Terminal',

      'zen.eyebrow': 'ZEN STANDBY · TOOLBOX FOCUS CLOCK',
      'zen.exit': 'Exit Zen Mode (ESC)',

      'toast.soundOn': 'Tactile mechanical sound ON — try sliders & buttons',
      'toast.soundOff': 'Sound muted',
      'toast.theme': 'Theme switched: {name}',
      'toast.lang': 'Language switched: {name}',
      'toast.ghOk': 'GitHub activity refreshed',
      'toast.ghFail': 'GitHub API rate-limited or offline — showing local snapshot',
      'toast.gravitySkip': 'Reduced-motion preference detected — skipping float',
      'toast.gravityOn': 'Zero-gravity engaged for 3.5s ✦',

      'time.justNow': 'just now',
      'time.minAgo': '{n}m ago',
      'time.hourAgo': '{n}h ago',
      'time.dayAgo': '{n}d ago',
      'time.monthAgo': '{n}mo ago',
      'time.recent': 'recently'
    },

    'ja': {
      'meta.title': 'マイツールボックス · パソコンを、もう少し心地よく',
      'meta.desc': '個人のオープンソース・ツール集＆ブラウザ内ミニ作業台。面倒な反復作業を小さなツールで片づけます。',

      'nav.brand': 'ツール箱',
      'nav.playground': '作業台',
      'nav.flagship': '代表作',
      'nav.works': '作品枠',
      'nav.pulse': '活動',
      'nav.about': '概要',
      'nav.sound': '効果音',
      'nav.cmdAria': 'コマンドパレットを開く',
      'nav.soundAria': 'メカニカル効果音を切り替え',
      'nav.langAria': '表示言語を切り替え',

      'hero.badge': 'マイツールボックス · 1作品公開中 · すぐ試せる',
      'hero.line1': 'パソコンを、',
      'hero.line2': 'もう少し心地よく。',
      'hero.lede': '繰り返しの作業に出会ったら、小さなツールを作って片づける。<br>下のミニ作業台は今すぐ使えます。<kbd class="inline-kbd">{kbd}</kbd> で隠しギミックも。',
      'hero.ctaPrimary': 'ビフォー／アフターを見る',
      'hero.ctaCmd': 'コマンドパレット',

      'wb.tab.ai': 'AI文体チェッカー',
      'wb.tab.width': '84桁コード定規',
      'wb.tab.ffmpeg': 'ffmpeg 生成機',
      'wb.ai.head': 'レポート本文を貼り付け',
      'wb.ai.btnBad': 'NG例',
      'wb.ai.btnGood': '自然な例',
      'wb.ai.btnClear': 'クリア',
      'wb.ai.resultHead': 'リアルタイム診断',
      'wb.ai.empty': '左に文章を貼ると、AI特有の定型表現をリアルタイムでハイライトします。',
      'wb.ai.wait': '入力待ち…',
      'wb.ai.hits': '{n} 件検出',
      'wb.ai.verdictClean': '自然で具体的。人間らしいレポートです ✓',
      'wb.ai.verdictWarn': '定型句が少しあります。具体的な数値に置き換えると自然です',
      'wb.ai.verdictDanger': 'AI文体が強めです。cn-lab-report のルール2で見直しましょう',

      'wb.width.head': 'Word に貼るコードを貼り付け',
      'wb.width.limitLabel': '折返し上限',
      'wb.width.unit': '{n} 桁',
      'wb.width.resultHead': '行ごとの半角換算幅（全角=2 / Tab=4）',
      'wb.width.emptyLine': '(空行)',
      'wb.width.overTag': '超過',
      'wb.width.summaryOk': '全 {lines} 行が収まります（最大 {max} / {limit}）✓',
      'wb.width.summaryOver': '{over} 行が Word で折り返されます（最大 {max} / {limit}）',

      'wb.ff.task': 'プリセット',
      'wb.ff.compress': '軽量圧縮',
      'wb.ff.gif': '高画質 GIF',
      'wb.ff.audio': 'MP3 抽出',
      'wb.ff.trim': '無劣化カット',
      'wb.ff.input': '入力ファイル名',
      'wb.ff.scale': '解像度',
      'wb.ff.scaleKeep': 'そのまま',
      'wb.ff.outHead': '生成されたコマンド',
      'wb.ff.copy': 'コピー',
      'wb.ff.copied': '✓ コピー完了',
      'wb.ff.labelCompress': '画質 CRF（小さいほど高画質）',
      'wb.ff.labelGif': 'フレームレート FPS',
      'wb.ff.labelAudio': '音声ビットレート',
      'wb.ff.labelTrim': '切り出し秒数（00:00:05〜）',
      'wb.ff.unitSec': ' 秒',
      'wb.ff.noteCompress': 'H.264 バランス圧縮：CRF 23 なら見た目そのまま容量を 50〜70% 削減。',
      'wb.ff.noteGif': 'palettegen 2パス生成で、色褪せにくい綺麗な GIF を出力します。',
      'wb.ff.noteAudio': '映像を省いて高音質 MP3 を抽出。講義録画の音声化に便利。',
      'wb.ff.noteTrim': 'ストリームコピー（-c copy）で再エンコード無し、1秒で切り出し。',

      'wb.footNote': 'すべてブラウザ内で完結し、テキストやコードは外部送信されません',
      'wb.footLink': 'cn-lab-report の詳細を見る ↗',

      'flag.eyebrow': '公開中の代表作 · v2.0.0',
      'flag.tagline': 'テンプレ厳守、脱AI文体、Wordの数式と組版を正しく。',
      'flag.body': '実験レポート向けの Agent スキル＆依存最小限の Word ツール集。<br>ネイティブ OMML 数式、多言語シンタックス着色、三線表に加え、<code class="inline-code">inspect</code> と <code class="inline-code">check</code> CLI を搭載。',
      'flag.ctaRepo': 'GitHub リポジトリへ',
      'flag.ctaWorks': 'すべての作品枠を見る',
      'flag.compareHint': '中央のバーをドラッグして修正前後を直感比較',
      'flag.snapBefore': '修正前',
      'flag.snapMid': '50% 比較',
      'flag.snapAfter': '修正後',
      'flag.badgeAfter': '修正後 · cn-lab-report 標準版',
      'flag.badgeBefore': '修正前 · ベタ貼り崩れ版',
      'flag.figcaption': 'Word レイアウト比較：重複見出し・AI定型句・生ログ貼り付け vs. 整った学術組版',
      'flag.spec1Unit': '件',
      'flag.spec1Label': '公開済み',
      'flag.spec2Unit': '件',
      'flag.spec2Label': '制作中',
      'flag.spec3Label': '無料・OSS',
      'flag.spec4Label': '継続更新',

      'works.eyebrow': 'ショーケース',
      'works.title': '作品枠。',
      'works.sub': '1つ目を公開しました。残りの枠も一つずつ丁寧に埋めています。',
      'works.badgeLive': '公開中 · v2.0',
      'works.tagOpen': 'OSS公開',
      'works.t0Desc': '実験レポート支援スキル＆Word ツール集：テンプレ保護、脱AI文体、LaTeX→OMML 数式変換、多言語コード整形と自動検査。',
      'works.t0Foot': 'MIT ライセンス',
      'works.moreDetail': '詳細を見る',
      'works.moreProgress': '進捗を見る',
      'works.soon': '近日公開',
      'works.t1Badge': '開発中 · 02',
      'works.t1Title': '作品枠 02',
      'works.t1Desc': 'yt-dlp と ffmpeg を心地よく包んだ軽量メディアツール。例外処理とサイズを最適化中。',
      'works.t2Badge': '開発中 · 03',
      'works.t2Title': '作品枠 03',
      'works.t2Desc': '常駐しても邪魔にならないミニマルなデスクトップ通知ツール。毎日使いたくなる品質まで磨き中。',
      'works.t3Badge': '開発中 · 04',
      'works.t3Title': '作品枠 04',
      'works.t3Desc': 'よく使うコマンドとスクリプトを瞬時に呼び出すランチャー。本体は動作済み、手順書を整備中。',

      'pulse.eyebrow': 'Build in Public',
      'pulse.title': '最近の制作ログ。',
      'pulse.sub': 'GitHub の公開リポジトリと最新プッシュを自動同期。',
      'pulse.loading': 'GitHub の公開アクティビティを取得中…',
      'pulse.live': '@{user} の GitHub 公開アクティビティと同期中',
      'pulse.snapshot': '@{user} · ローカルスナップショット（オフライン／API制限時の自動フォールバック）',
      'pulse.refresh': '↻ 更新',
      'pulse.reposTitle': '公開リポジトリ',
      'pulse.eventsTitle': '最近のプッシュ',
      'pulse.pipeHead': '公開前の品質チェック工程',
      'pulse.pipeStep': 'ステップ 0{n} / 04',
      'pulse.n0Title': '仕様確定', 'pulse.n0Sub': '主要フロー動作確認',
      'pulse.n1Title': '磨き込み', 'pulse.n1Sub': '例外処理と軽量化',
      'pulse.n2Title': '文書整備', 'pulse.n2Sub': 'すぐ使える手順書',
      'pulse.n3Title': 'OSS公開', 'pulse.n3Sub': '本サイトへ掲載',

      'about.eyebrow': 'About',
      'about.title': 'このサイトについて',
      'about.body': 'ちょっと試すのが好きな普通のユーザーです。<br>面倒な反復作業が苦手なので、ひとつずつ小さなツールにしています。',
      'about.chipDefault': '上の技術タグをクリックすると、普段の使い道が表示されます',
      'about.urge': '⚡ 更新をせかす',
      'about.zen': '◷ 禅クロックに入る',
      'about.theme': '◐ テーマを切り替える',
      'about.swarm': '✦ カーソル構築を再生',

      'swarm.building': '協働カーソル構築中',
      'swarm.complete': 'フロントエンド構築完了',
      'swarm.autoScroll': '自動スクロール',
      'swarm.finish': 'スキップ',
      'swarm.replay': '再生',

      'foot.col1': 'ツール',
      'foot.workbench': 'ミニ作業台',
      'foot.allWorks': 'すべての作品枠',
      'foot.col2': 'リポジトリ',
      'foot.repo1': 'tools-showcase ソース',
      'foot.repo2': 'cn-lab-report リポジトリ',
      'foot.deploy': 'デプロイ手順',
      'foot.col3': 'リンク＆遊び心',
      'foot.openCmd': '⌘K / Ctrl+K パレットを開く',
      'foot.legal': '© <span id="year">{year}</span> JuanShogan · Cloudflare Pages 配信 · ビルド不要の静的構成 · {kbd} で隠し機能',

      'modal.progress': '現在の進捗',
      'modal.dismiss': 'あとで見る',

      'cmd.placeholder': 'コマンドを検索：ai / ffmpeg / theme / lang / urge / zen…',
      'cmd.empty': '一致するコマンドがありません（theme / lang / ai / ffmpeg / zen など）',
      'cmd.footHint': '↑↓ 選択 · Enter 実行 · ESC 閉じる',
      'cmd.themeNow': '現在のテーマ：{name}',

      'theme.aurora': 'ミッドナイトオーロラ',
      'theme.paper': '和紙インク',
      'theme.terminal': 'レトロ緑画面',

      'zen.eyebrow': 'ZEN STANDBY · 集中スタンバイ時計',
      'zen.exit': '禅モードを終了 (ESC)',

      'toast.soundOn': 'メカニカル効果音をオンにしました',
      'toast.soundOff': '効果音をミュートしました',
      'toast.theme': 'テーマを切り替えました：{name}',
      'toast.lang': '表示言語を切り替えました：{name}',
      'toast.ghOk': 'GitHub アクティビティを更新しました',
      'toast.ghFail': 'API制限またはオフラインのためローカルスナップショットを表示中',
      'toast.gravitySkip': '「視差効果を減らす」設定のため無重力演出をスキップしました',
      'toast.gravityOn': '無重力モード 3.5 秒発動 ✦',

      'time.justNow': 'たった今',
      'time.minAgo': '{n} 分前',
      'time.hourAgo': '{n} 時間前',
      'time.dayAgo': '{n} 日前',
      'time.monthAgo': '{n} か月前',
      'time.recent': '最近'
    }
  };

  function normalizeCode(raw) {
    if (!raw) { return null; }
    var s = String(raw).trim().toLowerCase();
    if (s === 'zh-tw' || s === 'zh-hk' || s === 'zh-mo' || s === 'zh-hant' || s === 'tw') { return 'zh-TW'; }
    if (s.indexOf('zh') === 0) { return 'zh-CN'; }
    if (s.indexOf('ja') === 0 || s === 'jp') { return 'ja'; }
    if (s.indexOf('en') === 0) { return 'en'; }
    return null;
  }

  function detectInitialLang() {
    try {
      var params = new URLSearchParams(global.location.search || '');
      var fromUrl = normalizeCode(params.get('lang'));
      if (fromUrl) { return fromUrl; }
    } catch (_) {}
    try {
      var fromStore = normalizeCode(localStorage.getItem(STORAGE_KEY));
      if (fromStore) { return fromStore; }
    } catch (_) {}
    var navLang = normalizeCode(navigator.language || (navigator.languages && navigator.languages[0]));
    return navLang || 'zh-CN';
  }

  var currentLang = detectInitialLang();
  var listeners = [];

  function formatStr(str, vars) {
    if (!vars) { return str; }
    return str.replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] !== undefined ? String(vars[k]) : '{' + k + '}';
    });
  }

  function t(key, vars) {
    var pack = DICT[currentLang] || DICT['zh-CN'];
    var val = pack[key];
    if (val === undefined) { val = DICT['zh-CN'][key]; }
    if (val === undefined) { return key; }
    return formatStr(val, vars);
  }

  function applyDomTranslations() {
    var langInfo = LANGS.filter(function (l) { return l.code === currentLang; })[0] || LANGS[0];
    document.documentElement.setAttribute('lang', langInfo.htmlLang);
    document.title = t('meta.title');
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) { metaDesc.setAttribute('content', t('meta.desc')); }

    var isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
    var kbd = isMac ? '⌘K' : 'Ctrl K';
    var commonVars = { kbd: kbd, year: String(new Date().getFullYear()) };

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'), commonVars);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html'), commonVars);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'), commonVars));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'), commonVars));
    });

    var langShort = document.getElementById('langCurrentShort');
    if (langShort) { langShort.textContent = langInfo.short; }
    document.querySelectorAll('.lang-option[data-lang]').forEach(function (btn) {
      var active = btn.getAttribute('data-lang') === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });
  }

  var api = {
    LANGS: LANGS,
    t: t,
    getLang: function () { return currentLang; },
    getLangInfo: function (code) {
      var c = code || currentLang;
      return LANGS.filter(function (l) { return l.code === c; })[0] || LANGS[0];
    },
    setLang: function (code, silent) {
      var norm = normalizeCode(code) || 'zh-CN';
      currentLang = norm;
      try { localStorage.setItem(STORAGE_KEY, currentLang); } catch (_) {}
      applyDomTranslations();
      listeners.forEach(function (fn) {
        try { fn(currentLang, Boolean(silent)); } catch (_) {}
      });
      return currentLang;
    },
    apply: applyDomTranslations,
    onChange: function (fn) {
      if (typeof fn === 'function') { listeners.push(fn); }
    }
  };

  global.ToolboxI18n = api;
})(window);
