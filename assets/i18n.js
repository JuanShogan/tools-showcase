/* ═══════════════════════════════════════════════════════════
   SHOGAN LAB 精密造物所 · 多语言引擎（零依赖原生 JS）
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
      'meta.title': 'SHOGAN LAB · 精密造物所 — 把繁琐日常，折叠成趁手器物',
      'meta.desc': 'SHOGAN LAB 精密造物所 · 个人开源工具与 AI 技能实验室。不堆大而全，只造小而锋利的顺手器物。',

      'nav.brand': 'SHOGAN LAB',
      'nav.playground': '实验台',
      'nav.flagship': '01 号主打',
      'nav.works': '造物目录',
      'nav.pulse': '工坊日志',
      'nav.about': '关于',
      'nav.sound': '音效',
      'nav.cmdAria': '打开控制台面板',
      'nav.soundAria': '切换机械触感音效',
      'nav.langAria': '切换界面语言',

      'hero.badge': 'SHOGAN LAB // NO.01–04 已出库 · 在线可用',
      'hero.line1': '把繁琐日常，',
      'hero.line2': '折叠成趁手器物',
      'hero.lede': '不堆大而全，只造小而锋利的开源工具与 AI 技能。<br>下方实验台在浏览器里直接可用，按 <kbd class="inline-kbd">{kbd}</kbd> 呼出控制台。',
      'hero.ctaPrimary': '检视 01 号对比',
      'hero.ctaCmd': '打开控制台',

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
      'wb.ai.verdictDanger': 'AI 味偏重，建议按 cn-academic-report 第 2 条重写',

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
      'wb.footLink': '了解 cn-academic-report 完整版 ↗',

      'flag.eyebrow': 'NO.01 · 主打造物已出库 · v3.0.0',
      'flag.tagline': '模板照填，论文照写，Word 排版一次做对。',
      'flag.body': '面向中文学术论文级报告的 Agent 技能与零依赖 Word 工具集。<br>有学院模板就只填空白槽，没模板就按论文结构独立成文；原生 OMML 公式与符号说明、三线表与算法伪代码框、GB/T 7714 文献，附带 <code class="inline-code">inspect</code> 探模板与 <code class="inline-code">check</code> 体检。',
      'flag.ctaRepo': '前往 GitHub 仓库',
      'flag.ctaWorks': '查看造物目录',
      'flag.compareHint': '左右拖动中线，直观看改前 / 改后差别',
      'flag.snapBefore': '看改前',
      'flag.snapMid': '50% 对比',
      'flag.snapAfter': '看改后',
      'flag.badgeAfter': '改后 · cn-academic-report 标准版',
      'flag.badgeBefore': '改前 · 直接粘贴翻车版',
      'flag.figcaption': '真实模拟 Word 页面差异：左侧为常见“模板重号 + AI 味 + 假公式 + 贴终端”，右侧为 cn-academic-report 输出',
      'flag.spec1Unit': '个',
      'flag.spec1Label': '当前已上线',
      'flag.spec2Unit': '个',
      'flag.spec2Label': '打磨中作品',
      'flag.spec3Label': '免费开源',
      'flag.spec4Label': '持续更新',

      'works.eyebrow': 'CATALOG // 01–04',
      'works.title': '造物目录。',
      'works.sub': '四件造物均已出库，其中 NO.03 与 NO.04 可在浏览器直接打开使用。',
      'works.badgeLive': '已出库 · v3.0',
      'works.tagOpen': '已开源',
      'works.tagLiveApp': '在线演奏',
      'works.tagLiveConverter': '在线转换',
      'works.launchNow': '立即在线使用 ↗',
      'works.t0Desc': '中文学术论文级报告技能与 Word 工具集：模板填充 / 独立成文双模式、去 AI 味、原生 OMML 公式与符号说明、三线表与算法伪代码框、一键自动体检。',
      'works.t0Foot': 'MIT 开源可用',
      'works.moreDetail': '查看详情',
      'works.moreProgress': '查看进度',
      'works.soon': '校准待出库',
      'works.t1Badge': '已出库 · v1.0',
      'works.t1Title': 'repo-city',
      'works.t1Desc': '开源仓库等距微缩城市测绘仪：输入任意 GitHub 仓库或拖入本地目录，零构建生成 360° 立体代码都市，支持蓝图/热力模式、源码预览与 2× 海报导出。',
      'works.t2Badge': '已出库 · 在线可用',
      'works.t2Title': 'sonora-studio',
      'works.t2Desc': '浏览器零后端音乐工作站：模拟 19 种中西方乐器按谱发声，支持上传音频与麦克风智能扒谱，同步呈现钢琴卷帘窗、简谱、五线谱与互动虚拟演奏台。',
      'works.t3Badge': '已出库 · 在线可用',
      'works.t3Title': 'morph-forge',
      'works.t3Desc': '浏览器本地万能格式转换台：图片批量互转压缩（含真 ICO/BMP/GIF89a）、PDF 合并拆分渲染与中文排版导出、Markdown/HTML/DOCX/TXT 互转，以及 FFmpeg.wasm 音视频转码。',

      'pulse.eyebrow': 'BUILD IN PUBLIC // LIVE TELEMETRY',
      'pulse.title': '工坊实时脉搏。',
      'pulse.sub': '自动同步 GitHub 公开仓库与提交记录，让打磨进度自己说话。',
      'pulse.loading': '正在连接 GitHub 公开动态…',
      'pulse.live': '已实时同步 @{user} · GitHub 公开动态',
      'pulse.snapshot': '@{user} · 本地工坊快照（离线或接口限流自动兜底）',
      'pulse.refresh': '↻ 刷新',
      'pulse.reposTitle': '活跃公开仓库',
      'pulse.eventsTitle': '最近推送记录',
      'pulse.pipeHead': '每件造物的出厂自检',
      'pulse.pipeStep': '阶段 0{n} / 04',
      'pulse.n0Title': '功能定型', 'pulse.n0Sub': '核心链路跑通',
      'pulse.n1Title': '代码打磨', 'pulse.n1Sub': '修边界与性能',
      'pulse.n2Title': '补齐文档', 'pulse.n2Sub': '装完即用指南',
      'pulse.n3Title': '开源出库', 'pulse.n3Sub': '上架造物目录',

      'about.eyebrow': 'ABOUT // SHOGAN LAB',
      'about.title': '关于造物所',
      'about.body': '一个讲究顺手的独立造物者。<br>受不了重复劳动，就把它们拆解、打磨成趁手的器物。',
      'about.chipDefault': '点击上方技术标签，看看我常用它解决什么问题',
      'about.urge': '⚡ 催更作者',
      'about.tip': '☕ 打赏作者',
      'about.zen': '◷ 进入禅模式时钟',
      'about.theme': '◐ 切换工业皮肤',
      'about.swarm': '✦ 重播多光标构建',
      'about.artIntro': '✦ 重播名画曝光开场',

      'art.skipIntro': '点击跳过曝光开场',
      'art.ch1': '造物之触',
      'art.ch2': '星夜造物者',
      'art.ch3': '撕纸宣言',
      'art.ch4': '在线实验台',
      'art.ch5': '01 号主打',
      'art.ch6': '造物目录',
      'art.p1Kicker': 'PLATE I · 致敬《创造亚当》',
      'art.p1Caption': '当古典油画遇上滑板、冰美式与机械键盘——指尖相触，把繁琐日常折叠成诗。',
      'art.p2Kicker': 'PLATE II · 致敬文艺复兴肖像 × 梵高星夜',
      'art.p2Caption': '在旋转星夜里校准每一行代码与像素，只造自己愿意天天打开的小器物。',
      'art.specTitle': '从名画画廊撕开一页，直接进入可玩的实验台',
      'art.specLink': '立即试用工具台 ›',
      'art.scrollHint': '向下滚动 · 让名画动起来（支持双向回滑）',
      'art.manTitle': '<span class="drop-cap">器</span>物，被认真打磨。',
      'art.manLead': '把繁琐从桌面上清掉，只留下真正顺手的那几件。',
      'art.manBody': '就像古典画作里克制的构图与留白，好的效率工具不该用弹窗和复杂配置消耗你的注意力。下面三组小工具和开源项目都在本地直接运行，点开就能用。',
      'art.manCta': '进入 SHOGAN LAB 实验台 ›',
      'art.mCard1': '自然像真人手写 ✓',
      'art.mCard2': '回归测试全绿通过',
      'art.mCard3': '零后端上传 · 本地运行',

      'swarm.building': '协作光标装配中',
      'swarm.complete': '前端装配完成',
      'swarm.autoScroll': '跟随滚动',
      'swarm.finish': '跳过',
      'swarm.replay': '重播',

      'foot.col1': '造物',
      'foot.workbench': '在线实验台',
      'foot.sonora': 'Sonora Studio 声律工坊（在线使用）',
      'foot.morph': 'Morph Forge 万象工坊（在线使用）',
      'foot.allWorks': '全部造物目录',
      'foot.col2': '项目',
      'foot.repo1': 'tools-showcase 源码',
      'foot.repo2': 'cn-academic-report 仓库',
      'foot.repo3': 'repo-city 仓库',
      'foot.repo4': 'sonora-studio 仓库',
      'foot.deploy': '部署文档',
      'foot.col3': '联系与玩法',
      'foot.openCmd': '打开 ⌘K / Ctrl+K 控制台',
      'foot.tip': '打赏作者',
      'foot.legal': '© <span id="year">{year}</span> SHOGAN LAB · 托管于 Cloudflare Pages · 零依赖纯静态构建 · 按 {kbd} 呼出控制台',

      'modal.progress': '当前完成度',
      'modal.dismiss': '先逛逛别的',

      'cmd.placeholder': '输入指令或关键词：ai / ffmpeg / theme / lang / urge / zen…',
      'cmd.empty': '没有匹配到指令，试试输入 theme / lang / ai / ffmpeg / zen',
      'cmd.footHint': '↑↓ 选择 · Enter 执行 · ESC 关闭',
      'cmd.themeNow': '当前皮肤：{name}',

      'theme.carbon': '曜石信号橙',
      'theme.braun': '博朗暖灰',
      'theme.oscillo': '示波器绿',

      'zen.eyebrow': 'SHOGAN LAB // PRECISION STANDBY CLOCK',
      'zen.exit': '退出禅模式 (ESC)',

      'toast.soundOn': '机械触感音效已开启（可体验滑块与按钮微音）',
      'toast.soundOff': '机械触感音效已静音',
      'toast.theme': '已切换工业皮肤：{name}',
      'toast.lang': '界面语言已切换：{name}',
      'toast.ghOk': 'GitHub 公开动态已刷新',
      'toast.ghFail': 'GitHub 接口暂时限流或离线，已展示本地快照',
      'toast.gravitySkip': '已检测到系统“减少动态效果”，跳过失重漂浮',
      'toast.gravityOn': '失重模式启动 3.5 秒 — 卡片飘起来了 ✦',
      'toast.tip': '心意收下啦，给自己买点好吃的吧 🍰',

      'time.justNow': '刚刚',
      'time.minAgo': '{n} 分钟前',
      'time.hourAgo': '{n} 小时前',
      'time.dayAgo': '{n} 天前',
      'time.monthAgo': '{n} 个月前',
      'time.recent': '近期'
    },

    'zh-TW': {
      'meta.title': 'SHOGAN LAB · 精密造物所 — 把繁瑣日常，折疊成趁手器物',
      'meta.desc': 'SHOGAN LAB 精密造物所 · 個人開源工具與 AI 技能實驗室。不堆大而全，只造小而鋒利的順手器物。',

      'nav.brand': 'SHOGAN LAB',
      'nav.playground': '實驗台',
      'nav.flagship': '01 號主打',
      'nav.works': '造物目錄',
      'nav.pulse': '工坊日誌',
      'nav.about': '關於',
      'nav.sound': '音效',
      'nav.cmdAria': '開啟控制台面板',
      'nav.soundAria': '切換機械觸感音效',
      'nav.langAria': '切換介面語言',

      'hero.badge': 'SHOGAN LAB // NO.01–04 已出庫 · 線上可用',
      'hero.line1': '把繁瑣日常，',
      'hero.line2': '折疊成趁手器物',
      'hero.lede': '不堆大而全，只造小而鋒利的開源工具與 AI 技能。<br>下方實驗台於瀏覽器內直接使用，按 <kbd class="inline-kbd">{kbd}</kbd> 呼出控制台。',
      'hero.ctaPrimary': '檢視 01 號對比',
      'hero.ctaCmd': '開啟控制台',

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
      'wb.ai.verdictDanger': 'AI 味偏重，建議依 cn-academic-report 第 2 條重寫',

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
      'wb.footLink': '了解 cn-academic-report 完整版 ↗',

      'flag.eyebrow': 'NO.01 · 主打造物已出庫 · v3.0.0',
      'flag.tagline': '範本照填，論文照寫，Word 排版一次做對。',
      'flag.body': '面向中文學術論文級報告的 Agent 技能與零依賴 Word 工具集。<br>有學院範本就只填空白欄位，沒範本就依論文結構獨立成文；原生 OMML 公式與符號說明、三線表與演算法虛擬碼框、GB/T 7714 文獻，附帶 <code class="inline-code">inspect</code> 探範本與 <code class="inline-code">check</code> 體檢。',
      'flag.ctaRepo': '前往 GitHub 倉庫',
      'flag.ctaWorks': '查看造物目錄',
      'flag.compareHint': '左右拖動中線，直覺對比改前／改後差異',
      'flag.snapBefore': '看改前',
      'flag.snapMid': '50% 對比',
      'flag.snapAfter': '看改後',
      'flag.badgeAfter': '改後 · cn-academic-report 標準版',
      'flag.badgeBefore': '改前 · 直接貼上翻車版',
      'flag.figcaption': '真實模擬 Word 頁面差異：左側為常見「範本重號 + AI 味 + 假公式 + 貼終端機」，右側為 cn-academic-report 輸出',
      'flag.spec1Unit': '個',
      'flag.spec1Label': '目前已上線',
      'flag.spec2Unit': '個',
      'flag.spec2Label': '打磨中作品',
      'flag.spec3Label': '免費開源',
      'flag.spec4Label': '持續更新',

      'works.eyebrow': 'CATALOG // 01–04',
      'works.title': '造物目錄。',
      'works.sub': '四件造物皆已出庫，其中 NO.03 與 NO.04 可在瀏覽器直接開啟使用。',
      'works.badgeLive': '已出庫 · v3.0',
      'works.tagOpen': '已開源',
      'works.tagLiveApp': '線上演奏',
      'works.tagLiveConverter': '線上轉換',
      'works.launchNow': '立即線上使用 ↗',
      'works.t0Desc': '中文學術論文級報告技能與 Word 工具集：範本填充／獨立成文雙模式、去 AI 味、原生 OMML 公式與符號說明、三線表與演算法虛擬碼框、一鍵自動體檢。',
      'works.t0Foot': 'MIT 開源可用',
      'works.moreDetail': '查看詳情',
      'works.moreProgress': '查看進度',
      'works.soon': '校準待出庫',
      'works.t1Badge': '已出庫 · v1.0',
      'works.t1Title': 'repo-city',
      'works.t1Desc': '開源倉庫等距微縮城市測繪儀：輸入任意 GitHub 倉庫或拖入本機目錄，零建置產生 360° 立體程式碼都市，支援藍圖／熱力模式、原始碼預覽與 2× 海報匯出。',
      'works.t2Badge': '已出庫 · 線上可用',
      'works.t2Title': 'sonora-studio',
      'works.t2Desc': '瀏覽器零後端音樂工作站：模擬 19 種中西方樂器按譜發聲，支援上傳音訊與麥克風智慧扒譜，同步呈現鋼琴捲簾窗、簡譜、五線譜與互動虛擬演奏台。',
      'works.t3Badge': '已出庫 · 線上可用',
      'works.t3Title': 'morph-forge',
      'works.t3Desc': '瀏覽器本機萬能格式轉換台：圖片批次互轉壓縮（含真 ICO/BMP/GIF89a）、PDF 合併拆分算繪與中文排版匯出、Markdown/HTML/DOCX/TXT 互轉，以及 FFmpeg.wasm 影音轉檔。',

      'pulse.eyebrow': 'BUILD IN PUBLIC // LIVE TELEMETRY',
      'pulse.title': '工坊即時脈搏。',
      'pulse.sub': '自動同步 GitHub 公開倉庫與提交紀錄，讓打磨進度自己說話。',
      'pulse.loading': '正在連接 GitHub 公開動態…',
      'pulse.live': '已即時同步 @{user} · GitHub 公開動態',
      'pulse.snapshot': '@{user} · 本機工坊快照（離線或介面限流自動兜底）',
      'pulse.refresh': '↻ 重新整理',
      'pulse.reposTitle': '活躍公開倉庫',
      'pulse.eventsTitle': '最近推送紀錄',
      'pulse.pipeHead': '每件造物的出廠自檢',
      'pulse.pipeStep': '階段 0{n} / 04',
      'pulse.n0Title': '功能定型', 'pulse.n0Sub': '核心鏈路跑通',
      'pulse.n1Title': '程式打磨', 'pulse.n1Sub': '修邊界與效能',
      'pulse.n2Title': '補齊文件', 'pulse.n2Sub': '裝完即用指南',
      'pulse.n3Title': '開源出庫', 'pulse.n3Sub': '上架造物目錄',

      'about.eyebrow': 'ABOUT // SHOGAN LAB',
      'about.title': '關於造物所',
      'about.body': '一個講究順手的獨立造物者。<br>受不了重複勞動，就把它們拆解、打磨成趁手的器物。',
      'about.chipDefault': '點擊上方技術標籤，看看我常用它解決什麼問題',
      'about.urge': '⚡ 催更作者',
      'about.tip': '☕ 打賞作者',
      'about.zen': '◷ 進入禪模式時鐘',
      'about.theme': '◐ 切換工業皮膚',
      'about.swarm': '✦ 重播多游標建置',
      'about.artIntro': '✦ 重播名畫曝光開場',

      'art.skipIntro': '點擊略過曝光開場',
      'art.ch1': '造物之觸',
      'art.ch2': '星夜造物者',
      'art.ch3': '撕紙宣言',
      'art.ch4': '線上實驗台',
      'art.ch5': '01 號主打',
      'art.ch6': '造物目錄',
      'art.p1Kicker': 'PLATE I · 致敬《創造亞當》',
      'art.p1Caption': '當古典油畫遇上滑板、冰美式與機械鍵盤——指尖相觸，把繁瑣日常折疊成詩。',
      'art.p2Kicker': 'PLATE II · 致敬文藝復興肖像 × 梵谷星夜',
      'art.p2Caption': '在旋轉星夜裡校準每一行程式碼與像素，只造自己願意天天打開的小器物。',
      'art.specTitle': '從名畫畫廊撕開一頁，直接進入可玩的實驗台',
      'art.specLink': '立即試用工具台 ›',
      'art.scrollHint': '向下捲動 · 讓名畫動起來（支援雙向回滑）',
      'art.manTitle': '<span class="drop-cap">器</span>物，被認真打磨。',
      'art.manLead': '把繁瑣從桌面上清掉，只留下真正順手的那幾件。',
      'art.manBody': '就像古典畫作裡克制的構圖與留白，好的效率工具不該用彈窗和複雜設定消耗你的注意力。下方三組小工具與開源專案都在本機直接執行，點開就能用。',
      'art.manCta': '進入 SHOGAN LAB 實驗台 ›',
      'art.mCard1': '自然像真人手寫 ✓',
      'art.mCard2': '回歸測試全綠通過',
      'art.mCard3': '零後端上傳 · 本機執行',

      'swarm.building': '協作游標裝配中',
      'swarm.complete': '前端裝配完成',
      'swarm.autoScroll': '跟隨捲動',
      'swarm.finish': '跳過',
      'swarm.replay': '重播',

      'foot.col1': '造物',
      'foot.workbench': '線上實驗台',
      'foot.sonora': 'Sonora Studio 聲律工坊（線上使用）',
      'foot.morph': 'Morph Forge 萬象工坊（線上使用）',
      'foot.allWorks': '全部造物目錄',
      'foot.col2': '專案',
      'foot.repo1': 'tools-showcase 原始碼',
      'foot.repo2': 'cn-academic-report 倉庫',
      'foot.repo3': 'repo-city 倉庫',
      'foot.repo4': 'sonora-studio 倉庫',
      'foot.deploy': '部署文件',
      'foot.col3': '聯繫與玩法',
      'foot.openCmd': '開啟 ⌘K / Ctrl+K 控制台',
      'foot.tip': '打賞作者',
      'foot.legal': '© <span id="year">{year}</span> SHOGAN LAB · 託管於 Cloudflare Pages · 零依賴純靜態建置 · 按 {kbd} 呼出控制台',

      'modal.progress': '目前完成度',
      'modal.dismiss': '先逛逛別的',

      'cmd.placeholder': '輸入指令或關鍵字：ai / ffmpeg / theme / lang / urge / zen…',
      'cmd.empty': '找不到符合的指令，試試輸入 theme / lang / ai / ffmpeg / zen',
      'cmd.footHint': '↑↓ 選擇 · Enter 執行 · ESC 關閉',
      'cmd.themeNow': '目前皮膚：{name}',

      'theme.carbon': '曜石信號橙',
      'theme.braun': '博朗暖灰',
      'theme.oscillo': '示波器綠',

      'zen.eyebrow': 'SHOGAN LAB // PRECISION STANDBY CLOCK',
      'zen.exit': '退出禪模式 (ESC)',

      'toast.soundOn': '機械觸感音效已開啟（可體驗滑桿與按鈕微音）',
      'toast.soundOff': '機械觸感音效已靜音',
      'toast.theme': '已切換工業皮膚：{name}',
      'toast.lang': '介面語言已切換：{name}',
      'toast.ghOk': 'GitHub 公開動態已更新',
      'toast.ghFail': 'GitHub 介面暫時限流或離線，已顯示本機快照',
      'toast.gravitySkip': '偵測到系統「減少動態效果」，已略過失重漂浮',
      'toast.gravityOn': '失重模式啟動 3.5 秒 — 卡片飄起來了 ✦',
      'toast.tip': '心意收下啦，給自己買點好吃的吧 🍰',

      'time.justNow': '剛剛',
      'time.minAgo': '{n} 分鐘前',
      'time.hourAgo': '{n} 小時前',
      'time.dayAgo': '{n} 天前',
      'time.monthAgo': '{n} 個月前',
      'time.recent': '近期'
    },

    'en': {
      'meta.title': 'SHOGAN LAB · Precision Craft — Fold Daily Friction into Sharp Tools',
      'meta.desc': 'SHOGAN LAB — Independent open-source instruments, AI skills & zero-backend browser workbench.',

      'nav.brand': 'SHOGAN LAB',
      'nav.playground': 'Bench',
      'nav.flagship': 'NO.01',
      'nav.works': 'Catalog',
      'nav.pulse': 'Telemetry',
      'nav.about': 'About',
      'nav.sound': 'Sound',
      'nav.cmdAria': 'Open Console Palette',
      'nav.soundAria': 'Toggle tactile mechanical sound',
      'nav.langAria': 'Switch language',

      'hero.badge': 'SHOGAN LAB // NO.01–04 SHIPPED · LIVE WEB APPS',
      'hero.line1': 'Fold daily friction',
      'hero.line2': 'into sharp little tools',
      'hero.lede': 'No bloated suites — only small, sharp open-source instruments & AI skills.<br>Test the live bench below right now, or press <kbd class="inline-kbd">{kbd}</kbd> for the console.',
      'hero.ctaPrimary': 'Inspect NO.01 Diff',
      'hero.ctaCmd': 'Open Console',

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
      'wb.ai.verdictDanger': 'Heavy AI tone — rewrite using cn-academic-report Rule #2',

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
      'wb.footLink': 'Explore cn-academic-report ↗',

      'flag.eyebrow': 'NO.01 · SHIPPED INSTRUMENT · v3.0.0',
      'flag.tagline': 'Fill the template, or write the paper. Nail Word math & layout in one pass.',
      'flag.body': 'An Agent skill &amp; zero-dep Python Word toolkit for Chinese academic-grade reports.<br>Fill the template\'s blanks, or draft a paper from scratch: native OMML math with symbol notes, three-line tables, algorithm boxes, GB/T 7714 references, plus <code class="inline-code">inspect</code> and <code class="inline-code">check</code>.',
      'flag.ctaRepo': 'View on GitHub',
      'flag.ctaWorks': 'Browse Catalog',
      'flag.compareHint': 'Drag the divider to compare raw output vs. cn-academic-report',
      'flag.snapBefore': 'Before',
      'flag.snapMid': '50 / 50',
      'flag.snapAfter': 'After',
      'flag.badgeAfter': 'After · cn-academic-report Standard',
      'flag.badgeBefore': 'Before · Raw Paste Disaster',
      'flag.figcaption': 'Simulated Word layout diff: broken numbering, AI fluff & terminal dumps vs. clean academic typography',
      'flag.spec1Unit': '',
      'flag.spec1Label': 'Shipped Live',
      'flag.spec2Unit': '',
      'flag.spec2Label': 'In Progress',
      'flag.spec3Label': 'Free & Open',
      'flag.spec4Label': 'Always Iterating',

      'works.eyebrow': 'CATALOG // 01–04',
      'works.title': 'Catalog.',
      'works.sub': 'All four instruments are shipped — NO.03 & NO.04 launch live right in your browser.',
      'works.badgeLive': 'Shipped · v3.0',
      'works.tagOpen': 'Open Source',
      'works.tagLiveApp': 'Web App',
      'works.tagLiveConverter': 'Web Tool',
      'works.launchNow': 'Launch Live ↗',
      'works.t0Desc': 'Academic-grade report skill & Word toolkit: template-fill / write-from-scratch dual mode, de-AI prose, native OMML with symbol notes, three-line tables, algorithm boxes & auto check CLI.',
      'works.t0Foot': 'MIT Licensed',
      'works.moreDetail': 'Inspect',
      'works.moreProgress': 'Bench Log',
      'works.soon': 'Calibrating',
      'works.t1Badge': 'Shipped · v1.0',
      'works.t1Title': 'repo-city',
      'works.t1Desc': 'Isometric 3D code metropolis surveyor: turn any GitHub repo or dropped local folder into a rotatable city with blueprint/heatmap modes, live source preview & 2× poster PNG export.',
      'works.t2Badge': 'Live App · v1.0',
      'works.t2Title': 'sonora-studio',
      'works.t2Desc': 'Browser-native music workstation: physically synthesize 19 modern, classical & Chinese folk instruments from scores, transcribe uploaded audio/mic into notes, and play via Piano Roll, Jianpu, Staff & live deck.',
      'works.t3Badge': 'Live App · v1.0',
      'works.t3Title': 'morph-forge',
      'works.t3Desc': 'Zero-upload browser file converter: batch image conversion & compression (PNG/JPG/WebP/ICO/BMP/GIF89a/SVG), PDF merge/split/render, Markdown/HTML/DOCX/TXT transforms & FFmpeg.wasm audio/video transcoding.',

      'pulse.eyebrow': 'BUILD IN PUBLIC // LIVE TELEMETRY',
      'pulse.title': 'Workshop Telemetry.',
      'pulse.sub': 'Live GitHub public repos & recent pushes, with graceful offline caching.',
      'pulse.loading': 'Connecting to GitHub public activity…',
      'pulse.live': 'Synced live with @{user} on GitHub',
      'pulse.snapshot': '@{user} · Local snapshot (offline or API rate-limit fallback)',
      'pulse.refresh': '↻ Refresh',
      'pulse.reposTitle': 'Active Repositories',
      'pulse.eventsTitle': 'Recent Pushes',
      'pulse.pipeHead': 'Pre-Release Bench Inspection',
      'pulse.pipeStep': 'Stage 0{n} / 04',
      'pulse.n0Title': 'Scope Lock', 'pulse.n0Sub': 'Core flow works',
      'pulse.n1Title': 'Calibrate', 'pulse.n1Sub': 'Edge cases & speed',
      'pulse.n2Title': 'Manual', 'pulse.n2Sub': 'Zero-friction guide',
      'pulse.n3Title': 'Ship OSS', 'pulse.n3Sub': 'List in catalog',

      'about.eyebrow': 'ABOUT // SHOGAN LAB',
      'about.title': 'About the Lab',
      'about.body': 'An indie builder obsessed with tactile utility.<br>Whenever a workflow feels clumsy, I machine it into a sharp little tool.',
      'about.chipDefault': 'Click any tech pill above to see how I actually use it',
      'about.urge': '⚡ Nudge Author',
      'about.tip': '☕ Tip Author',
      'about.zen': '◷ Standby Chronometer',
      'about.theme': '◐ Switch Chassis Theme',
      'about.swarm': '✦ Replay Swarm Build',
      'about.artIntro': '✦ Replay Film-Burn Intro',

      'art.skipIntro': 'Click to skip exposure intro',
      'art.ch1': 'Creation of Code',
      'art.ch2': 'Cosmic Artisan',
      'art.ch3': 'Torn Manifesto',
      'art.ch4': 'Live Bench',
      'art.ch5': 'NO.01 Flagship',
      'art.ch6': 'Catalog',
      'art.p1Kicker': 'PLATE I · AFTER MICHELANGELO',
      'art.p1Caption': 'Classical oil meets skateboard, iced coffee & mechanical keys — where spark turns friction into craft.',
      'art.p2Kicker': 'PLATE II · RENAISSANCE PORTRAIT × STARRY NIGHT',
      'art.p2Caption': 'Calibrating every line of code beneath a swirling cosmos — making only tools worth opening daily.',
      'art.specTitle': 'Tear a fresh page from the gallery straight into the live bench',
      'art.specLink': 'Try the Live Bench ›',
      'art.scrollHint': 'Scroll down · Bring the paintings to life (reversible)',
      'art.manTitle': '<span class="drop-cap">C</span>raft, carefully directed.',
      'art.manLead': 'Clear clutter off your desktop; keep only the sharp pieces.',
      'art.manBody': 'Like disciplined framing in classical painting, great utilities respect your focus. Every interactive bench tool and open-source release below runs cleanly right on your machine.',
      'art.manCta': 'Enter SHOGAN LAB Bench ›',
      'art.mCard1': 'Reads like a human ✓',
      'art.mCard2': 'All 17 tests passing',
      'art.mCard3': 'Zero upload · 100% local',

      'swarm.building': 'Agents assembling',
      'swarm.complete': 'Assembly complete',
      'swarm.autoScroll': 'Auto-scroll',
      'swarm.finish': 'Skip',
      'swarm.replay': 'Replay',

      'foot.col1': 'Instruments',
      'foot.workbench': 'Live Bench',
      'foot.sonora': 'Sonora Studio (Launch Live)',
      'foot.morph': 'Morph Forge File Converter (Launch Live)',
      'foot.allWorks': 'Full Catalog',
      'foot.col2': 'Repos',
      'foot.repo1': 'tools-showcase Source',
      'foot.repo2': 'cn-academic-report Repo',
      'foot.repo3': 'repo-city Repo',
      'foot.repo4': 'sonora-studio Repo',
      'foot.deploy': 'Deploy Guide',
      'foot.col3': 'Connect & Console',
      'foot.openCmd': 'Open ⌘K / Ctrl+K Console',
      'foot.tip': 'Tip Author',
      'foot.legal': '© <span id="year">{year}</span> SHOGAN LAB · Hosted on Cloudflare Pages · Zero-build static craft · Press {kbd} for console',

      'modal.progress': 'Completion',
      'modal.dismiss': 'Keep browsing',

      'cmd.placeholder': 'Type a command: ai / ffmpeg / theme / lang / urge / zen…',
      'cmd.empty': 'No match — try theme, lang, ai, ffmpeg, or zen',
      'cmd.footHint': '↑↓ Navigate · Enter Run · ESC Close',
      'cmd.themeNow': 'Chassis: {name}',

      'theme.carbon': 'Carbon Signal',
      'theme.braun': 'Braun Field',
      'theme.oscillo': 'Phosphor Scope',

      'zen.eyebrow': 'SHOGAN LAB // PRECISION STANDBY CLOCK',
      'zen.exit': 'Exit Standby (ESC)',

      'toast.soundOn': 'Tactile mechanical sound ON — try sliders & buttons',
      'toast.soundOff': 'Sound muted',
      'toast.theme': 'Chassis switched: {name}',
      'toast.lang': 'Language switched: {name}',
      'toast.ghOk': 'GitHub activity refreshed',
      'toast.ghFail': 'GitHub API rate-limited or offline — showing local snapshot',
      'toast.gravitySkip': 'Reduced-motion preference detected — skipping float',
      'toast.gravityOn': 'Zero-gravity engaged for 3.5s ✦',
      'toast.tip': 'Keep it — go buy yourself something delicious instead 🍰',

      'time.justNow': 'just now',
      'time.minAgo': '{n}m ago',
      'time.hourAgo': '{n}h ago',
      'time.dayAgo': '{n}d ago',
      'time.monthAgo': '{n}mo ago',
      'time.recent': 'recently'
    },

    'ja': {
      'meta.title': 'SHOGAN LAB · 精密造物所 — 面倒な反復を、鋭い道具へ畳み込む',
      'meta.desc': 'SHOGAN LAB 精密造物所 · 個人のオープンソース道具＆AIスキル実験室。小さく鋭い実用ツールだけを設計します。',

      'nav.brand': 'SHOGAN LAB',
      'nav.playground': '実験台',
      'nav.flagship': 'NO.01',
      'nav.works': '造物目録',
      'nav.pulse': '稼働ログ',
      'nav.about': '概要',
      'nav.sound': '効果音',
      'nav.cmdAria': 'コンソールを開く',
      'nav.soundAria': 'メカニカル効果音を切り替え',
      'nav.langAria': '表示言語を切り替え',

      'hero.badge': 'SHOGAN LAB // NO.01–04 公開中 · ブラウザ動作',
      'hero.line1': '面倒な反復を、',
      'hero.line2': '鋭い道具へ畳み込む',
      'hero.lede': '肥大化したスイートは作らない。小さく鋭い OSS ツールと AI スキルだけ。<br>下の実験台はブラウザでそのまま動作。<kbd class="inline-kbd">{kbd}</kbd> でコンソール起動。',
      'hero.ctaPrimary': 'NO.01 の比較を見る',
      'hero.ctaCmd': 'コンソールを開く',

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
      'wb.ai.verdictDanger': 'AI文体が強めです。cn-academic-report のルール2で見直しましょう',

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
      'wb.footLink': 'cn-academic-report の詳細を見る ↗',

      'flag.eyebrow': 'NO.01 · 出荷済み代表作 · v3.0.0',
      'flag.tagline': 'テンプレはそのまま、論文は一から。Word の数式と組版を一度で決める。',
      'flag.body': '中国語の学術論文水準レポート向け Agent スキル＆依存最小限 Word ツール集。<br>学内テンプレがあれば空欄だけを埋め、なければ論文構成で一から執筆。ネイティブ OMML 数式と記号説明、三線表、アルゴリズム枠、GB/T 7714 文献、<code class="inline-code">inspect</code> と <code class="inline-code">check</code> 付き。',
      'flag.ctaRepo': 'GitHub リポジトリへ',
      'flag.ctaWorks': '造物目録を見る',
      'flag.compareHint': '中央のバーをドラッグして修正前後を直感比較',
      'flag.snapBefore': '修正前',
      'flag.snapMid': '50% 比較',
      'flag.snapAfter': '修正後',
      'flag.badgeAfter': '修正後 · cn-academic-report 標準版',
      'flag.badgeBefore': '修正前 · ベタ貼り崩れ版',
      'flag.figcaption': 'Word レイアウト比較：重複見出し・AI定型句・生ログ貼り付け vs. 整った学術組版',
      'flag.spec1Unit': '件',
      'flag.spec1Label': '公開済み',
      'flag.spec2Unit': '件',
      'flag.spec2Label': '制作中',
      'flag.spec3Label': '無料・OSS',
      'flag.spec4Label': '継続更新',

      'works.eyebrow': 'CATALOG // 01–04',
      'works.title': '造物目録。',
      'works.sub': '全4機種を出荷済み。NO.03 と NO.04 はブラウザで今すぐ起動できます。',
      'works.badgeLive': '出荷済 · v3.0',
      'works.tagOpen': 'OSS公開',
      'works.tagLiveApp': 'Webアプリ',
      'works.tagLiveConverter': 'Webツール',
      'works.launchNow': '今すぐ起動 ↗',
      'works.t0Desc': '学術論文水準レポート用スキル＆Word ツール集：テンプレ填充／一から執筆の二モード、脱AI文体、ネイティブ OMML 数式と記号説明、三線表、アルゴリズム枠、自動チェック。',
      'works.t0Foot': 'MIT ライセンス',
      'works.moreDetail': '詳細を見る',
      'works.moreProgress': '進捗を見る',
      'works.soon': '校正中',
      'works.t1Badge': '出荷済 · v1.0',
      'works.t1Title': 'repo-city',
      'works.t1Desc': 'GitHub リポジトリやローカルフォルダを360°回転できる立体ミニチュア都市へ可視化。ブループリント／ヒートマップ切替、ソース閲覧、2×ポスター書き出し対応。',
      'works.t2Badge': '出荷済 · Web動作',
      'works.t2Title': 'sonora-studio',
      'works.t2Desc': 'ブラウザ完結の音楽ワークステーション：和洋19種の物理モデル楽器で楽譜演奏、音声・マイクからの自動採譜、ピアノロール・簡譜・五線譜・仮想鍵盤の連動に対応。',
      'works.t3Badge': '出荷済 · Web動作',
      'works.t3Title': 'morph-forge',
      'works.t3Desc': 'ブラウザ完結の万能ファイル形式変換ツール：画像一括変換・圧縮（ICO/BMP/GIF89a/SVG対応）、PDF 結合・分割・画像化、Markdown/HTML/DOCX/TXT 相互変換、FFmpeg.wasm 動画・音声エンコード。',

      'pulse.eyebrow': 'BUILD IN PUBLIC // LIVE TELEMETRY',
      'pulse.title': '工房テレメトリ。',
      'pulse.sub': 'GitHub の公開リポジトリと最新プッシュを自動同期。',
      'pulse.loading': 'GitHub の公開アクティビティを取得中…',
      'pulse.live': '@{user} の GitHub 公開アクティビティと同期中',
      'pulse.snapshot': '@{user} · ローカルスナップショット（オフライン／API制限時の自動フォールバック）',
      'pulse.refresh': '↻ 更新',
      'pulse.reposTitle': '公開リポジトリ',
      'pulse.eventsTitle': '最近のプッシュ',
      'pulse.pipeHead': '出荷前ベンチ検査工程',
      'pulse.pipeStep': 'ステップ 0{n} / 04',
      'pulse.n0Title': '仕様確定', 'pulse.n0Sub': '主要フロー動作確認',
      'pulse.n1Title': '精密校正', 'pulse.n1Sub': '例外処理と軽量化',
      'pulse.n2Title': '文書整備', 'pulse.n2Sub': 'すぐ使える手順書',
      'pulse.n3Title': 'OSS出荷', 'pulse.n3Sub': '造物目録へ登録',

      'about.eyebrow': 'ABOUT // SHOGAN LAB',
      'about.title': '造物所について',
      'about.body': '手触りにこだわる個人の道具作り。<br>面倒な反復作業を分解し、小さく鋭い器物へ仕立てています。',
      'about.chipDefault': '上の技術タグをクリックすると、普段の使い道が表示されます',
      'about.urge': '⚡ 更新をせかす',
      'about.tip': '☕ 作者に投げ銭',
      'about.zen': '◷ スタンバイ計時器',
      'about.theme': '◐ 工業テーマ切替',
      'about.swarm': '✦ カーソル組立を再生',
      'about.artIntro': '✦ 露光オープニングを再生',

      'art.skipIntro': 'クリックで露光演出をスキップ',
      'art.ch1': '創造のコード',
      'art.ch2': '星夜の造物者',
      'art.ch3': '破り紙の宣言',
      'art.ch4': 'オンライン実験台',
      'art.ch5': 'NO.01 代表作',
      'art.ch6': '造物目録',
      'art.p1Kicker': 'PLATE I · ミケランジェロへのオマージュ',
      'art.p1Caption': '古典油彩とスケボー・アイスコーヒー・メカニカルキーボードが出会う瞬間。',
      'art.p2Kicker': 'PLATE II · ルネサンス肖像 × ゴッホの星月夜',
      'art.p2Caption': '渦巻く星空のもと、毎日開きたくなる小さく鋭い道具だけを磨き上げる。',
      'art.specTitle': '名画ギャラリーから紙を破り、そのまま実験台へ',
      'art.specLink': '実験台を試す ›',
      'art.scrollHint': '下にスクロール · 名画が動き出す（双方向リバース対応）',
      'art.manTitle': '<span class="drop-cap">道</span>具に、静かな美意識を。',
      'art.manLead': '面倒を机から払い、本当に心地よい道具だけを残す。',
      'art.manBody': '古典絵画の余白のように、優れたツールは集中を邪魔しません。下のミニ実験台も OSS ツールもすべてローカル完結で、開いた瞬間から使えます。',
      'art.manCta': 'SHOGAN LAB 実験台へ ›',
      'art.mCard1': '人間らしい自然な文章 ✓',
      'art.mCard2': '全17テスト通過済み',
      'art.mCard3': '外部送信ゼロ · 完全ローカル',

      'swarm.building': '協働カーソル組立中',
      'swarm.complete': 'フロントエンド組立完了',
      'swarm.autoScroll': '自動スクロール',
      'swarm.finish': 'スキップ',
      'swarm.replay': '再生',

      'foot.col1': '造物',
      'foot.workbench': 'オンライン実験台',
      'foot.sonora': 'Sonora Studio（ブラウザ起動）',
      'foot.morph': 'Morph Forge ファイル変換（ブラウザ起動）',
      'foot.allWorks': '造物目録一覧',
      'foot.col2': 'リポジトリ',
      'foot.repo1': 'tools-showcase ソース',
      'foot.repo2': 'cn-academic-report リポジトリ',
      'foot.repo3': 'repo-city リポジトリ',
      'foot.repo4': 'sonora-studio リポジトリ',
      'foot.deploy': 'デプロイ手順',
      'foot.col3': 'リンク＆コンソール',
      'foot.openCmd': '⌘K / Ctrl+K コンソールを開く',
      'foot.tip': '作者に投げ銭',
      'foot.legal': '© <span id="year">{year}</span> SHOGAN LAB · Cloudflare Pages 配信 · ビルド不要の静的構成 · {kbd} でコンソール',

      'modal.progress': '現在の進捗',
      'modal.dismiss': 'あとで見る',

      'cmd.placeholder': 'コマンドを検索：ai / ffmpeg / theme / lang / urge / zen…',
      'cmd.empty': '一致するコマンドがありません（theme / lang / ai / ffmpeg / zen など）',
      'cmd.footHint': '↑↓ 選択 · Enter 実行 · ESC 閉じる',
      'cmd.themeNow': '現在のテーマ：{name}',

      'theme.carbon': 'カーボン・シグナル橙',
      'theme.braun': 'ブラウン・ウォーム灰',
      'theme.oscillo': 'オシロスコープ緑',

      'zen.eyebrow': 'SHOGAN LAB // PRECISION STANDBY CLOCK',
      'zen.exit': 'スタンバイ終了 (ESC)',

      'toast.soundOn': 'メカニカル効果音をオンにしました',
      'toast.soundOff': '効果音をミュートしました',
      'toast.theme': '工業テーマを切り替えました：{name}',
      'toast.lang': '表示言語を切り替えました：{name}',
      'toast.ghOk': 'GitHub アクティビティを更新しました',
      'toast.ghFail': 'API制限またはオフラインのためローカルスナップショットを表示中',
      'toast.gravitySkip': '「視差効果を減らす」設定のため無重力演出をスキップしました',
      'toast.gravityOn': '無重力モード 3.5 秒発動 ✦',
      'toast.tip': 'お気持ちだけで十分です、自分に美味しいものを買ってあげてね 🍰',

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
