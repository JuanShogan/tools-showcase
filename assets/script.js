/* ═══════════════════════════════════════════════════════════
   SHOGAN LAB 精密造物所 · 主交互脚本（零依赖原生 JS，完整联动四语 i18n）
   - 顶栏语言切换下拉菜单 + 命令面板切语言 + 导航胶囊自适应重测
   - 滚动渐入、阅读进度条、明暗导航自适应、机械触感音效开关
   - GitHub 实时公开动态流（15 分钟缓存 + 离线兜底）
   - 全局 ⌘K / Ctrl+K 控制台、3 套精密工业皮肤、催更/禅时钟/失重彩蛋
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function sound(fn) {
    if (global.ToolboxSound && typeof global.ToolboxSound[fn] === 'function') {
      global.ToolboxSound[fn]();
    }
  }

  function t(key, vars) {
    return global.ToolboxI18n ? global.ToolboxI18n.t(key, vars) : key;
  }

  function getLang() {
    return global.ToolboxI18n ? global.ToolboxI18n.getLang() : 'zh-CN';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ── 1. 平台快捷键文案与轻量全局 Toast ── */
  var isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  var cmdKeyHint = document.getElementById('cmdKeyHint');
  if (cmdKeyHint) { cmdKeyHint.textContent = isMac ? '⌘K' : 'Ctrl K'; }

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) { return; }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2600);
  }

  /* ── 2. 顶栏语言切换下拉菜单 ── */
  var langWrap = document.getElementById('langWrap');
  var langTrigger = document.getElementById('langTrigger');
  var langDropdown = document.getElementById('langDropdown');

  function setLangMenuOpen(open) {
    if (!langWrap || !langTrigger || !langDropdown) { return; }
    langWrap.classList.toggle('open', open);
    langTrigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    langDropdown.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  function switchLanguage(code, silent) {
    if (!global.ToolboxI18n) { return; }
    var next = global.ToolboxI18n.setLang(code, silent);
    setLangMenuOpen(false);
    if (!silent) {
      sound('pop');
      var info = global.ToolboxI18n.getLangInfo(next);
      showToast(t('toast.lang', { name: info.label }));
    }
  }

  if (langTrigger) {
    langTrigger.addEventListener('click', function (e) {
      e.stopPropagation();
      sound('click');
      setLangMenuOpen(!langWrap.classList.contains('open'));
    });
  }
  document.querySelectorAll('.lang-option[data-lang]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      switchLanguage(btn.getAttribute('data-lang'), false);
    });
  });
  document.addEventListener('click', function (e) {
    if (langWrap && langWrap.classList.contains('open') && !langWrap.contains(e.target)) {
      setLangMenuOpen(false);
    }
  });

  /* ── 3. 机械触感音效开关 ── */
  var soundToggle = document.getElementById('soundToggle');
  function syncSoundUI() {
    if (!soundToggle || !global.ToolboxSound) { return; }
    var on = global.ToolboxSound.isEnabled();
    soundToggle.classList.toggle('on', on);
    soundToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  if (soundToggle && global.ToolboxSound) {
    syncSoundUI();
    soundToggle.addEventListener('click', function () {
      var on = global.ToolboxSound.toggle();
      syncSoundUI();
      showToast(on ? t('toast.soundOn') : t('toast.soundOff'));
    });
  }

  /* ── 4. 三套精密工业皮肤系统（曜石信号橙 / 博朗暖灰 / 示波器绿） ── */
  var THEME_KEY = 'shogan_theme_v2';
  var THEMES = [
    { id: 'carbon',  nameKey: 'theme.carbon',  meta: '#0c0d0f' },
    { id: 'braun',   nameKey: 'theme.braun',   meta: '#e8e6e0' },
    { id: 'oscillo', nameKey: 'theme.oscillo', meta: '#070d0a' }
  ];
  var currentTheme = 'carbon';
  var cmdThemeIndicator = document.getElementById('cmdThemeIndicator');

  function getThemeName(id) {
    var found = THEMES.filter(function (x) { return x.id === id; })[0] || THEMES[0];
    return t(found.nameKey);
  }

  function updateThemeIndicator() {
    if (cmdThemeIndicator) {
      cmdThemeIndicator.textContent = t('cmd.themeNow', { name: getThemeName(currentTheme) });
    }
  }

  function applyTheme(id, silent) {
    var found = THEMES.filter(function (x) { return x.id === id; })[0] || THEMES[0];
    currentTheme = found.id;
    document.documentElement.setAttribute('data-theme', found.id);
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) { metaTheme.setAttribute('content', found.meta); }
    updateThemeIndicator();
    try { localStorage.setItem(THEME_KEY, found.id); } catch (_) {}
    onScroll();
    if (!silent) {
      sound('pop');
      showToast(t('toast.theme', { name: getThemeName(found.id) }));
    }
  }

  try {
    var savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) { applyTheme(savedTheme, true); }
  } catch (_) {}

  function cycleTheme() {
    var idx = 0;
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === currentTheme) { idx = i; break; }
    }
    applyTheme(THEMES[(idx + 1) % THEMES.length].id, false);
  }

  var aboutThemeCycleBtn = document.getElementById('aboutThemeCycleBtn');
  if (aboutThemeCycleBtn) { aboutThemeCycleBtn.addEventListener('click', cycleTheme); }
  global.ShoganTheme = {
    cycle: cycleTheme,
    apply: applyTheme,
    get: function () { return currentTheme; }
  };

  /* ── 5. 滚动渐入与数字递增 ── */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    reveals.forEach(function (el) { revealIO.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  var countEls = document.querySelectorAll('.count-num');
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-target'), 10) || 0;
    if (reduceMotion || target === 0) { el.textContent = String(target); return; }
    var duration = 1000;
    var start = null;
    function step(ts) {
      if (!start) { start = ts; }
      var p = Math.min((ts - start) / duration, 1);
      var eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) { window.requestAnimationFrame(step); }
    }
    window.requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduceMotion) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    countEls.forEach(function (el) { countIO.observe(el); });
  } else {
    countEls.forEach(function (el) { el.textContent = el.getAttribute('data-target') || '0'; });
  }

  /* ── 6. 鼠标聚光与磁性按钮 ── */
  if (canHover && !reduceMotion) {
    document.querySelectorAll('[data-spotlight]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        el.style.setProperty('--my', (e.clientY - rect.top) + 'px');
        el.style.setProperty('--spot-alpha', '1');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--spot-alpha', '0');
      });
    });

    document.querySelectorAll('.magnetic').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var rect = btn.getBoundingClientRect();
        var dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        var dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
      });
      btn.addEventListener('pointerleave', function () {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
      btn.addEventListener('click', function () { sound('click'); });
    });
  }

  /* ── 7. 4 阶段上线自检流水线（多语言） ── */
  var pipelineNodes = Array.prototype.slice.call(document.querySelectorAll('.pipeline-node'));
  var pipelineFill = document.getElementById('pipelineFill');
  var pipelineCounter = document.getElementById('pipelineCounter');
  var pipelineDetail = document.getElementById('pipelineDetail');
  var activePipelineIdx = 1;

  var PIPELINE_I18N = {
    'zh-CN': [
      { fill: '0%',   title: '已完成 · 核心功能与场景定型', desc: '针对日常高频重复劳动完成原型验证，确认每个工具只聚焦解决一件痛点，不堆砌多余功能。' },
      { fill: '34%',  title: '正在进行 · 代码打磨与边界修复', desc: '去掉多余依赖，统一错误处理和中文路径兼容，确保拿来就能稳定跑起来。' },
      { fill: '68%',  title: '待开始 · 补齐文档与上手示例', desc: '补全安装方式、运行截图与常见避坑说明，尽量做到看两眼 README 就能用上手。' },
      { fill: '100%', title: '最终目标 · 免费开源与上架展示', desc: '整理 Release 与源码仓库，替换掉本页占位模块，开放下载并持续维护。' }
    ],
    'zh-TW': [
      { fill: '0%',   title: '已完成 · 核心功能與場景定型', desc: '針對日常高頻重複勞動完成原型驗證，確認每個工具只聚焦解決一件痛點，不堆砌多餘功能。' },
      { fill: '34%',  title: '正在進行 · 程式打磨與邊界修復', desc: '去掉多餘依賴，統一錯誤處理與中文路徑相容，確保拿來就能穩定跑起來。' },
      { fill: '68%',  title: '待開始 · 補齊文件與上手範例', desc: '補全安裝方式、執行截圖與常見避坑說明，盡量做到看兩眼 README 就能上手。' },
      { fill: '100%', title: '最終目標 · 免費開源與上架展示', desc: '整理 Release 與原始碼倉庫，替換本頁佔位模組，開放下載並持續維護。' }
    ],
    'en': [
      { fill: '0%',   title: 'Done · Core Scope & Use-Case Lock', desc: 'Prototype validated against real repetitive pain points—each tool stays laser-focused on one job.' },
      { fill: '34%',  title: 'In Progress · Edge Cases & Polish', desc: 'Trim unnecessary dependencies, harden error handling and CJK path safety so it runs rock-solid.' },
      { fill: '68%',  title: 'Next · Clear Docs & Examples', desc: 'Write concise install guides, runnable examples, and gotcha notes so anyone starts in 2 minutes.' },
      { fill: '100%', title: 'Goal · Open-Source Release', desc: 'Tag a clean release, replace the showcase slot, and keep iterating in public.' }
    ],
    'ja': [
      { fill: '0%',   title: '完了 · コア機能と用途の確定', desc: '日々の反復作業に対してプロトタイプを検証し、1ツール1課題に絞って設計。' },
      { fill: '34%',  title: '進行中 · コード磨きと例外対策', desc: '不要な依存を外し、日本語・中国語パスやエラー処理を整えて安定動作させる。' },
      { fill: '68%',  title: '予定 · ドキュメントと手順整備', desc: '導入方法・実行例・つまずき対策をまとめ、READMEを見てすぐ使える状態に。' },
      { fill: '100%', title: '目標 · OSS公開とサイト掲載', desc: 'リリースとリポジトリを整えて本サイトへ正式掲載し、継続メンテナンス。' }
    ]
  };

  function renderPipeline(idx, animate) {
    activePipelineIdx = idx;
    var stages = PIPELINE_I18N[getLang()] || PIPELINE_I18N['zh-CN'];
    var data = stages[idx] || stages[0];
    pipelineNodes.forEach(function (n, i) {
      n.classList.toggle('done', i < idx);
      n.classList.toggle('active', i === idx);
      n.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      var icon = n.querySelector('.node-dot i');
      if (icon) { icon.textContent = i < idx ? '✓' : String(i + 1); }
    });
    if (pipelineFill) { pipelineFill.style.width = data.fill; }
    if (pipelineCounter) { pipelineCounter.textContent = t('pulse.pipeStep', { n: idx + 1 }); }
    if (!pipelineDetail) { return; }

    var applyText = function () {
      var titleEl = pipelineDetail.querySelector('.pipeline-detail-title');
      var descEl = pipelineDetail.querySelector('.pipeline-detail-desc');
      if (titleEl) { titleEl.textContent = data.title; }
      if (descEl) { descEl.textContent = data.desc; }
    };
    if (animate) {
      pipelineDetail.classList.add('swapping');
      window.setTimeout(function () {
        applyText();
        pipelineDetail.classList.remove('swapping');
      }, 140);
    } else {
      applyText();
    }
  }

  pipelineNodes.forEach(function (node) {
    node.addEventListener('click', function () {
      sound('click');
      renderPipeline(parseInt(node.getAttribute('data-stage'), 10) || 0, true);
    });
  });

  /* ── 8. GitHub 实时公开动态流（15 分钟缓存 + 离线兜底 + 多语言时间） ── */
  var GH_USER = 'JuanShogan';
  var GH_CACHE_KEY = 'toolbox_gh_pulse_v1';
  var GH_CACHE_TTL = 15 * 60 * 1000;

  var ghStatusBadge = document.getElementById('ghStatusBadge');
  var ghReposGrid = document.getElementById('ghReposGrid');
  var ghEventsList = document.getElementById('ghEventsList');
  var ghHeatmap = document.getElementById('ghHeatmap');
  var ghRefreshBtn = document.getElementById('ghRefreshBtn');
  var lastGhPayload = null;

  var LANG_COLORS = {
    Python: '#3572A5', JavaScript: '#f1e05a', HTML: '#e34c26',
    CSS: '#563d7c', TypeScript: '#3178c6', Shell: '#89e051'
  };

  function getFallbackGh() {
    var lang = getLang();
    var copy = {
      'zh-CN': {
        r1: '中文学术论文级报告技能与零依赖 Word/OMML 排版工具集：模板填充 / 独立成文 / 去 AI 味 / 原生公式 / 三线表 / 算法框',
        r2: '个人开源工具展示站与在线迷你工作台，纯静态零构建，支持四语切换与多套氛围皮肤',
        r3: '开源仓库等距微缩城市测绘仪：将 GitHub 仓库或本地目录实时渲染为 360° 立体代码都市，支持蓝图/热力与 2× 海报导出',
        e0: '上架 NO.02 开源作品 repo-city 等距微缩代码城市测绘仪',
        e1: '新增简体/繁体/英文/日文多语言切换与本地化 AI 味检测词库',
        e2: '升级交互工作台、Before/After 拖拽对比、命令面板与机械音效',
        e3: 'v3.0.0：更名 cn-academic-report，双模式成稿、八大论文级准则，新增 R7 交叉引用与 R8 文献闭环体检'
      },
      'zh-TW': {
        r1: '中文學術論文級報告技能與零依賴 Word/OMML 排版工具集：範本填充 / 獨立成文 / 去 AI 味 / 原生公式 / 三線表 / 演算法框',
        r2: '個人開源工具展示站與線上迷你工作台，純靜態零建置，支援四語切換與多套氛圍皮膚',
        r3: '開源倉庫等距微縮城市測繪儀：將 GitHub 倉庫或本機目錄即時渲染為 360° 立體程式碼都市，支援藍圖／熱力與 2× 海報匯出',
        e0: '上架 NO.02 開源作品 repo-city 等距微縮程式碼城市測繪儀',
        e1: '新增簡體／繁體／英文／日文多語言切換與在地化 AI 味詞庫',
        e2: '升級互動工作台、Before/After 拖曳對比、命令面板與機械音效',
        e3: 'v3.0.0：更名 cn-academic-report，雙模式成稿、八大論文級準則，新增 R7 交叉引用與 R8 文獻閉環體檢'
      },
      'en': {
        r1: 'Academic-grade report skill & zero-dep Word/OMML toolkit: template fill / paper mode / de-AI prose / native math / three-line tables / algorithm boxes',
        r2: 'Personal open-source showcase & live browser workbench — pure static craft with 4 languages and 3 themes',
        r3: 'Isometric 3D code metropolis surveyor — visualize any GitHub repo or local folder with blueprint/heatmap modes & 2× poster PNG export',
        e0: 'Shipped NO.02 open-source instrument: repo-city isometric code metropolis',
        e1: 'Add 4-language i18n switcher (ZH/TW/EN/JA) with localized workbench detectors',
        e2: 'Launch interactive mini workbench, Before/After drag curtain, ⌘K palette & tactile sound',
        e3: 'v3.0.0: renamed cn-academic-report — dual-mode drafting, 8 paper-grade rules, cross-ref (R7) & citation-closure (R8) checks'
      },
      'ja': {
        r1: '学術論文水準レポート用スキル＆依存最小限 Word/OMML ツール集：テンプレ填充 / 一から執筆 / 脱AI文体 / ネイティブ数式 / 三線表 / アルゴリズム枠',
        r2: '個人のOSS作品展示＆ブラウザ内ミニ作業台（4言語切替・3テーマ・ビルド不要）',
        r3: 'GitHub リポジトリやローカルフォルダを360°立体ミニチュア都市へ可視化する静的ツール（ブループリント／ヒートマップ／2×ポスター出力）',
        e0: 'NO.02 OSS作品 repo-city（立体コード都市）を公開・カタログ掲載',
        e1: '4言語切替（簡体字・繁体字・英語・日本語）と多言語AI文体チェックを追加',
        e2: 'ミニ作業台、Before/After 比較カーテン、⌘K パレット、メカニカル効果音を実装',
        e3: 'v3.0.0：cn-academic-report に改名。二モード執筆・論文水準8原則、R7 相互参照／R8 文献検査を追加'
      }
    }[lang] || {};

    return {
      live: false,
      repos: [
        {
          name: 'repo-city',
          html_url: 'https://github.com/JuanShogan/repo-city',
          description: copy.r3,
          language: 'JavaScript',
          stargazers_count: 1,
          pushed_at: new Date().toISOString()
        },
        {
          name: 'cn-academic-report',
          html_url: 'https://github.com/JuanShogan/cn-lab-report',
          description: copy.r1,
          language: 'Python',
          stargazers_count: 1,
          pushed_at: new Date().toISOString()
        },
        {
          name: 'tools-showcase',
          html_url: 'https://github.com/JuanShogan/tools-showcase',
          description: copy.r2,
          language: 'JavaScript',
          stargazers_count: 1,
          pushed_at: new Date().toISOString()
        }
      ],
      events: [
        { repo: 'JuanShogan/repo-city', url: 'https://github.com/JuanShogan/repo-city', msg: copy.e0, date: new Date().toISOString() },
        { repo: 'JuanShogan/tools-showcase', url: 'https://github.com/JuanShogan/tools-showcase', msg: copy.e1, date: new Date().toISOString() },
        { repo: 'JuanShogan/tools-showcase', url: 'https://github.com/JuanShogan/tools-showcase', msg: copy.e2, date: new Date(Date.now() - 86400000).toISOString() },
        { repo: 'JuanShogan/cn-lab-report',  url: 'https://github.com/JuanShogan/cn-lab-report',  msg: copy.e3, date: new Date(Date.now() - 3 * 86400000).toISOString() }
      ]
    };
  }

  function relativeTime(iso) {
    var ts = Date.parse(iso);
    if (!ts) { return t('time.recent'); }
    var diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) { return t('time.justNow'); }
    if (diffSec < 3600) { return t('time.minAgo', { n: Math.floor(diffSec / 60) }); }
    if (diffSec < 86400) { return t('time.hourAgo', { n: Math.floor(diffSec / 3600) }); }
    var days = Math.floor(diffSec / 86400);
    if (days < 30) { return t('time.dayAgo', { n: days }); }
    return t('time.monthAgo', { n: Math.floor(days / 30) });
  }

  function renderHeatmap(events) {
    if (!ghHeatmap) { return; }
    var counts = new Array(28).fill(0);
    var now = Date.now();
    (events || []).forEach(function (ev) {
      var ts = Date.parse(ev.date);
      if (!ts) { return; }
      var dayAgo = Math.floor((now - ts) / 86400000);
      if (dayAgo >= 0 && dayAgo < 28) { counts[27 - dayAgo] += 1; }
    });
    if (!counts.some(function (c) { return c > 0; })) { counts[27] = 2; counts[24] = 1; counts[20] = 1; }
    ghHeatmap.innerHTML = counts.map(function (c) {
      return '<i data-lvl="' + (c === 0 ? 0 : (c === 1 ? 1 : (c === 2 ? 2 : 3))) + '"></i>';
    }).join('');
  }

  function renderGithubPulse(payload) {
    lastGhPayload = payload;
    if (ghStatusBadge) {
      ghStatusBadge.textContent = payload.live
        ? t('pulse.live', { user: GH_USER })
        : t('pulse.snapshot', { user: GH_USER });
    }
    if (ghReposGrid) {
      ghReposGrid.innerHTML = payload.repos.slice(0, 4).map(function (r) {
        var lang = r.language || 'Code';
        var dot = LANG_COLORS[lang] || '#8cc8ff';
        return (
          '<a class="gh-repo-card" href="' + escapeHtml(r.html_url) + '" target="_blank" rel="noopener">' +
            '<div class="gh-repo-top">' +
              '<strong>' + escapeHtml(r.name) + '</strong>' +
              '<span class="gh-repo-time">' + escapeHtml(relativeTime(r.pushed_at)) + '</span>' +
            '</div>' +
            '<p>' + escapeHtml(r.description || '') + '</p>' +
            '<div class="gh-repo-meta">' +
              '<span><i style="background:' + dot + '"></i>' + escapeHtml(lang) + '</span>' +
              '<span>★ ' + (r.stargazers_count || 0) + '</span>' +
            '</div>' +
          '</a>'
        );
      }).join('');
    }
    if (ghEventsList) {
      ghEventsList.innerHTML = payload.events.slice(0, 5).map(function (ev) {
        return (
          '<li>' +
            '<a href="' + escapeHtml(ev.url) + '" target="_blank" rel="noopener">' +
              '<span class="gh-ev-repo">' + escapeHtml(ev.repo.replace(GH_USER + '/', '')) + '</span>' +
              '<span class="gh-ev-msg">' + escapeHtml(ev.msg) + '</span>' +
              '<span class="gh-ev-time">' + escapeHtml(relativeTime(ev.date)) + '</span>' +
            '</a>' +
          '</li>'
        );
      }).join('');
    }
    renderHeatmap(payload.events);
  }

  function fetchGithubPulse(forceRefresh) {
    if (!ghReposGrid) { return; }
    if (!forceRefresh) {
      try {
        var raw = localStorage.getItem(GH_CACHE_KEY);
        if (raw) {
          var cached = JSON.parse(raw);
          if (cached && cached.savedAt && (Date.now() - cached.savedAt < GH_CACHE_TTL)) {
            renderGithubPulse(cached.data);
            return;
          }
        }
      } catch (_) {}
    }

    renderGithubPulse(getFallbackGh());
    if (!global.fetch) { return; }

    var headers = { Accept: 'application/vnd.github+json' };
    Promise.all([
      fetch('https://api.github.com/users/' + GH_USER + '/repos?sort=pushed&per_page=4', { headers: headers }),
      fetch('https://api.github.com/users/' + GH_USER + '/events/public?per_page=12', { headers: headers })
    ]).then(function (resps) {
      if (!resps[0].ok) { throw new Error('GitHub API ' + resps[0].status); }
      return Promise.all([resps[0].json(), resps[1].ok ? resps[1].json() : []]);
    }).then(function (results) {
      var repos = Array.isArray(results[0]) ? results[0] : [];
      var rawEvents = Array.isArray(results[1]) ? results[1] : [];
      if (!repos.length) { return; }
      var events = [];
      rawEvents.forEach(function (ev) {
        var repoName = ev.repo ? ev.repo.name : GH_USER;
        var repoUrl = 'https://github.com/' + repoName;
        if (ev.type === 'PushEvent' && ev.payload && Array.isArray(ev.payload.commits) && ev.payload.commits.length) {
          var headCommit = ev.payload.commits[ev.payload.commits.length - 1];
          events.push({ repo: repoName, url: repoUrl, msg: (headCommit.message || '').split('\n')[0], date: ev.created_at });
        } else if (ev.type === 'CreateEvent') {
          events.push({ repo: repoName, url: repoUrl, msg: 'Create ' + (ev.payload && ev.payload.ref_type ? ev.payload.ref_type : 'repo'), date: ev.created_at });
        } else if (ev.type === 'ReleaseEvent') {
          events.push({ repo: repoName, url: repoUrl, msg: 'Release ' + (ev.payload && ev.payload.release ? ev.payload.release.tag_name : ''), date: ev.created_at });
        }
      });
      var liveData = { live: true, repos: repos, events: events.length ? events : getFallbackGh().events };
      renderGithubPulse(liveData);
      try { localStorage.setItem(GH_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: liveData })); } catch (_) {}
      if (forceRefresh) { sound('success'); showToast(t('toast.ghOk')); }
    }).catch(function () {
      if (forceRefresh) { showToast(t('toast.ghFail')); }
    });
  }

  if (ghRefreshBtn) {
    ghRefreshBtn.addEventListener('click', function () {
      sound('click');
      fetchGithubPulse(true);
    });
  }

  /* ── 9. 作品位详情毛玻璃弹窗（多语言） ── */
  var tileModal = document.getElementById('tileModal');
  var modalClose = document.getElementById('modalClose');
  var modalDone = document.getElementById('modalDone');
  var modalBadge = document.getElementById('modalBadge');
  var modalTitle = document.getElementById('modalTitle');
  var modalDesc = document.getElementById('modalDesc');
  var modalPercent = document.getElementById('modalPercent');
  var modalProgressFill = document.getElementById('modalProgressFill');
  var modalChecklist = document.getElementById('modalChecklist');
  var modalPrimaryBtn = document.getElementById('modalPrimaryBtn');
  var modalPrimaryText = document.getElementById('modalPrimaryText');
  var activeModalIdx = null;

  var TILE_META_I18N = {
    'zh-CN': [
      {
        badge: '已出库 · v3.0.0', title: 'cn-academic-report', percent: 100,
        url: 'https://github.com/JuanShogan/cn-lab-report', cta: '前往 cn-academic-report 仓库',
        desc: '中文学术论文级报告写作技能与零依赖 Word 工具集。模板填充 / 独立成文双模式，支持 Antigravity、Claude Code、Codex、DSH 及纯对话提示词，内置模板 inspect 与 R1–R8 八条准则 check 体检。',
        tasks: [
          { state: 'done', text: '零依赖 LaTeX → Word 原生 OMML 公式编辑器对象' },
          { state: 'done', text: 'Python 3.12+ / C / C++ / Java / SQL 多语言高亮代码块' },
          { state: 'done', text: '表格式模板单元格尾段防损坏 + 37 项回归测试全绿' }
        ]
      },
      {
        badge: '已出库 · v1.0.0', title: 'repo-city', percent: 100,
        url: 'https://github.com/JuanShogan/repo-city', cta: '前往 repo-city 仓库',
        desc: '纯静态零构建的开源仓库等距微缩城市测绘仪。输入任意 GitHub 仓库或直接拖入本地文件夹，按目录街区与语言权重渲染可 360° 环绕的精密立体代码都市。',
        tasks: [
          { state: 'done', text: 'Squarified Treemap 街区路网 + 60fps HiDPI 360° 立体渲染引擎' },
          { state: 'done', text: 'GitHub 实时测绘 / 本地目录零上传直连 / 建筑检视与在线源码预览' },
          { state: 'done', text: '三套工业皮肤 + 实体/蓝图/热力模式 + 2× 精密测绘海报 PNG 导出' }
        ]
      },
      {
        badge: '已出库 · 在线可用 v1.0', title: 'sonora-studio 声律工坊', percent: 100,
        url: 'sonora-studio/', cta: '立即在线打开演奏 ↗',
        desc: '纯浏览器零后端音乐工作站。内置 19 种现代乐队、古典管弦与国风民乐模拟音色，支持上传音频或麦克风实时智能扒谱，同步联动钢琴卷帘窗、简谱、五线谱与互动虚拟演奏台，并支持导出 MIDI / WAV。',
        tasks: [
          { state: 'done', text: '19 种模拟乐器引擎（Karplus-Strong 拨弦 / 共振峰弓弦 / 青铜编钟 / 音乐厅混响）' },
          { state: 'done', text: '纯浏览器 DSP 音频识别扒谱（HPSS 分离 / 测速 / 多音高追踪 / 调性与智能分轨）' },
          { state: 'done', text: '钢琴卷帘窗 / 中文简谱 / SVG 五线谱 / 古筝刮奏与实时弹奏录谱四视图联动' }
        ]
      },
      {
        badge: '已出库 · 在线可用 v1.0', title: 'morph-forge 万象工坊', percent: 100,
        url: 'morph-forge/', cta: '立即在线打开转换 ↗',
        desc: '100% 浏览器本地运行的万能文件格式转换台，文件绝不上传服务器。支持图片批量互转压缩、PDF 合并拆分渲染与提字、Markdown / HTML / DOCX / TXT / PDF 文档互转，以及原生引擎 + FFmpeg.wasm 音视频转码。',
        tasks: [
          { state: 'done', text: '图片批量转换与压缩：PNG / JPG / WebP / 真 24 位 BMP / 多尺寸 ICO / GIF89a / SVG / 单图 PDF' },
          { state: 'done', text: 'PDF 全能工坊 & 文档互转：图转 PDF、PDF 转图/合并/拆分、MD ↔ HTML ↔ DOCX ↔ TXT ↔ 中文 A4 PDF' },
          { state: 'done', text: '双引擎音视频转码：Web Audio 极速 WAV + 永久缓存版 FFmpeg.wasm（MP4 / WebM / 高画质 GIF / MP3 / OGG / FLAC）' }
        ]
      }
    ],
    'zh-TW': [
      {
        badge: '已出庫 · v3.0.0', title: 'cn-academic-report', percent: 100,
        url: 'https://github.com/JuanShogan/cn-lab-report', cta: '前往 cn-academic-report 倉庫',
        desc: '中文學術論文級報告寫作技能與零依賴 Word 工具集。範本填充／獨立成文雙模式，支援 Antigravity、Claude Code、Codex、DSH 及純對話提示詞，內建範本 inspect 與 R1–R8 八條準則 check 體檢。',
        tasks: [
          { state: 'done', text: '零依賴 LaTeX → Word 原生 OMML 公式編輯器物件' },
          { state: 'done', text: 'Python 3.12+ / C / C++ / Java / SQL 多語言高亮程式碼區塊' },
          { state: 'done', text: '表格式範本儲存格尾段防損壞 + 37 項回歸測試全綠' }
        ]
      },
      {
        badge: '已出庫 · v1.0.0', title: 'repo-city', percent: 100,
        url: 'https://github.com/JuanShogan/repo-city', cta: '前往 repo-city 倉庫',
        desc: '純靜態零建置的開源倉庫等距微縮城市測繪儀。輸入任意 GitHub 倉庫或直接拖入本機資料夾，依目錄街區與語言權重渲染可 360° 環繞的精密立體程式碼都市。',
        tasks: [
          { state: 'done', text: 'Squarified Treemap 街區路網 + 60fps HiDPI 360° 立體渲染引擎' },
          { state: 'done', text: 'GitHub 即時測繪／本機目錄零上傳直連／建築檢視與線上原始碼預覽' },
          { state: 'done', text: '三套工業皮膚 + 實體／藍圖／熱力模式 + 2× 精密測繪海報 PNG 匯出' }
        ]
      },
      {
        badge: '已出庫 · 線上可用 v1.0', title: 'sonora-studio 聲律工坊', percent: 100,
        url: 'sonora-studio/', cta: '立即線上開啟演奏 ↗',
        desc: '純瀏覽器零後端音樂工作站。內建 19 種現代樂隊、古典管弦與國風民樂模擬音色，支援上傳音訊或麥克風即時智慧扒譜，同步聯動鋼琴捲簾窗、簡譜、五線譜與互動虛擬演奏台，並支援匯出 MIDI / WAV。',
        tasks: [
          { state: 'done', text: '19 種模擬樂器引擎（Karplus-Strong 撥弦／共振峰弓弦／青銅編鐘／音樂廳混響）' },
          { state: 'done', text: '純瀏覽器 DSP 音訊辨識扒譜（HPSS 分離／測速／多音高追蹤／調性與智慧分軌）' },
          { state: 'done', text: '鋼琴捲簾窗／中文簡譜／SVG 五線譜／古箏刮奏與即時彈奏錄譜四視圖聯動' }
        ]
      },
      {
        badge: '已出庫 · 線上可用 v1.0', title: 'morph-forge 萬象工坊', percent: 100,
        url: 'morph-forge/', cta: '立即線上開啟轉換 ↗',
        desc: '100% 瀏覽器本機執行的萬能檔案格式轉換台，檔案絕不上傳伺服器。支援圖片批次互轉壓縮、PDF 合併拆分算繪與擷字、Markdown / HTML / DOCX / TXT / PDF 文件互轉，以及原生引擎 + FFmpeg.wasm 影音轉檔。',
        tasks: [
          { state: 'done', text: '圖片批次轉換與壓縮：PNG / JPG / WebP / 真 24 位元 BMP / 多尺寸 ICO / GIF89a / SVG / 單圖 PDF' },
          { state: 'done', text: 'PDF 全能工坊 & 文件互轉：圖轉 PDF、PDF 轉圖／合併／拆分、MD ↔ HTML ↔ DOCX ↔ TXT ↔ 中文 A4 PDF' },
          { state: 'done', text: '雙引擎影音轉檔：Web Audio 極速 WAV + 永久快取版 FFmpeg.wasm（MP4 / WebM / 高畫質 GIF / MP3 / OGG / FLAC）' }
        ]
      }
    ],
    'en': [
      {
        badge: 'Shipped · v3.0.0', title: 'cn-academic-report', percent: 100,
        url: 'https://github.com/JuanShogan/cn-lab-report', cta: 'Open cn-academic-report Repo',
        desc: 'Academic-grade Chinese report skill & zero-dep Word toolkit. Dual mode (template fill / write from scratch) for Antigravity, Claude Code, Codex, DSH and plain chat prompts, with template inspect and R1–R8 rule checks.',
        tasks: [
          { state: 'done', text: 'Zero-dep LaTeX → native editable Word OMML equations' },
          { state: 'done', text: 'Multi-language syntax highlighting (Python 3.12+, C/C++, Java, SQL)' },
          { state: 'done', text: 'Table-cell corruption guard + 37 automated pytest checks passing' }
        ]
      },
      {
        badge: 'Shipped · v1.0.0', title: 'repo-city', percent: 100,
        url: 'https://github.com/JuanShogan/repo-city', cta: 'Open repo-city Repo',
        desc: 'Zero-build isometric 3D code metropolis surveyor. Enter any GitHub repository or drop a local folder to explore directories as illuminated architectural districts with 360° orbit.',
        tasks: [
          { state: 'done', text: 'Squarified Treemap district planner + 60fps HiDPI 360° isometric engine' },
          { state: 'done', text: 'Live GitHub survey, zero-upload local folder scan & inline source preview' },
          { state: 'done', text: '3 industrial chassis themes, Solid/Blueprint/Heatmap & 2× poster PNG export' }
        ]
      },
      {
        badge: 'Live Web App · v1.0', title: 'sonora-studio', percent: 100,
        url: 'sonora-studio/', cta: 'Launch Sonora Studio Live ↗',
        desc: 'Zero-backend browser music workstation with 19 physically modeled modern, classical & Chinese folk instruments, in-browser DSP audio-to-score transcription, MIDI/WAV export, and synchronized Piano Roll, Jianpu, Staff & interactive instrument deck.',
        tasks: [
          { state: 'done', text: '19 offline instruments (Karplus-Strong strings, bowed formants, bronze chimes, hall reverb)' },
          { state: 'done', text: 'Web Worker DSP audio transcriber (HPSS, tempo, harmonic-comb multipitch, key & multi-track)' },
          { state: 'done', text: 'Synchronized Piano Roll, Jianpu, SVG Grand Staff & playable keyboard/Guzheng/drum deck' }
        ]
      },
      {
        badge: 'Live Web App · v1.0', title: 'morph-forge', percent: 100,
        url: 'morph-forge/', cta: 'Launch Morph Forge Live ↗',
        desc: '100% local browser file converter with zero server uploads. Batch image conversion & compression, full PDF studio (merge/split/render/text), Markdown/HTML/DOCX/TXT/PDF document transforms, and dual-engine native WAV + cached FFmpeg.wasm media transcoding.',
        tasks: [
          { state: 'done', text: 'Batch image codecs: PNG, JPG, WebP, true 24-bit BMP, multi-size ICO, GIF89a, SVG & single-page PDF' },
          { state: 'done', text: 'PDF & Document Lab: Img→PDF, PDF→Img, Merge, Split/Rotate, MD ↔ HTML ↔ DOCX ↔ TXT ↔ CJK A4 PDF' },
          { state: 'done', text: 'Dual-engine Media: instant Web Audio WAV + cached FFmpeg.wasm (MP4, WebM, palettegen GIF, MP3, OGG, FLAC)' }
        ]
      }
    ],
    'ja': [
      {
        badge: '出荷済 · v3.0.0', title: 'cn-academic-report', percent: 100,
        url: 'https://github.com/JuanShogan/cn-lab-report', cta: 'GitHub リポジトリへ',
        desc: '中国語の学術論文水準レポート作成スキル＆依存最小限 Word ツール集。テンプレ填充／一から執筆の二モード対応（Antigravity / Claude Code / Codex / DSH / チャット指示）、テンプレ inspect と R1–R8 八原則 check 内蔵。',
        tasks: [
          { state: 'done', text: '外部ツール不要の LaTeX → Word ネイティブ OMML 数式変換' },
          { state: 'done', text: 'Python 3.12+ / C / C++ / Java / SQL 多言語シンタックス着色' },
          { state: 'done', text: '表セル破損ガード＋37件の自動テスト全通過' }
        ]
      },
      {
        badge: '出荷済 · v1.0.0', title: 'repo-city', percent: 100,
        url: 'https://github.com/JuanShogan/repo-city', cta: 'repo-city リポジトリへ',
        desc: 'ビルド不要の静的立体コード都市ビジュアライザ。GitHub リポジトリやローカルフォルダをディレクトリ街区と多言語ビル群へ変換し、360°視点で俯瞰できます。',
        tasks: [
          { state: 'done', text: 'Squarified Treemap 街区配置＋60fps HiDPI 360° 等角投影エンジン' },
          { state: 'done', text: 'GitHub リアルタイム取得・ローカル完全オフライン走査・ソース閲覧' },
          { state: 'done', text: '3工業テーマ＋ソリッド／ブループリント／ヒートマップ＋2×ポスター書き出し' }
        ]
      },
      {
        badge: '出荷済 · Web動作 v1.0', title: 'sonora-studio', percent: 100,
        url: 'sonora-studio/', cta: 'Sonora Studio を今すぐ起動 ↗',
        desc: 'ブラウザ完結の音楽ワークステーション。現代バンド・クラシック・中国民族楽器の19音色、音声・マイクからの自動採譜、ピアノロール／簡譜／五線譜／仮想鍵盤の連動と MIDI / WAV 書き出しに対応。',
        tasks: [
          { state: 'done', text: '19種のオフライン物理モデル楽器（撥弦・弓弦フォルマント・編鐘・ホールリバーブ）' },
          { state: 'done', text: 'Web Worker DSP 自動採譜（HPSS・BPM推定・多音高追跡・調性＆マルチトラック分離）' },
          { state: 'done', text: 'ピアノロール／簡譜／SVG 五線譜／古筝グリッサンド＆リアルタイム録音対応' }
        ]
      },
      {
        badge: '出荷済 · Web動作 v1.0', title: 'morph-forge', percent: 100,
        url: 'morph-forge/', cta: 'Morph Forge を今すぐ起動 ↗',
        desc: '外部送信ゼロ・完全ブラウザ完結の万能ファイル変換ツール。画像一括変換・圧縮、PDF 結合／分割／画像化／文字抽出、Markdown / HTML / DOCX / TXT / PDF 相互変換、ネイティブ WAV＋キャッシュ版 FFmpeg.wasm 動画音声エンコードに対応。',
        tasks: [
          { state: 'done', text: '画像一括変換・圧縮：PNG / JPG / WebP / 24bit BMP / マルチサイズ ICO / GIF89a / SVG / PDF' },
          { state: 'done', text: 'PDF＆文書工房：画像→PDF・PDF→画像・結合・分割・MD ↔ HTML ↔ DOCX ↔ TXT ↔ 高精細 A4 PDF' },
          { state: 'done', text: '動画・音声デュアルエンジン：高速ネイティブ WAV ＋ FFmpeg.wasm（MP4 / WebM / 高画質 GIF / MP3 / OGG / FLAC）' }
        ]
      }
    ]
  };

  var lastTriggerEl = null;
  function populateTileModal(idx, animateBar) {
    var list = TILE_META_I18N[getLang()] || TILE_META_I18N['zh-CN'];
    var item = list[idx];
    if (!item) { return; }
    if (modalBadge) { modalBadge.textContent = item.badge; }
    if (modalTitle) { modalTitle.textContent = item.title; }
    if (modalDesc) { modalDesc.textContent = item.desc; }
    if (modalPercent) { modalPercent.textContent = item.percent + '%'; }
    if (modalPrimaryBtn) { modalPrimaryBtn.href = item.url; }
    if (modalPrimaryText) { modalPrimaryText.textContent = item.cta; }
    if (modalProgressFill) {
      if (animateBar) {
        modalProgressFill.style.width = '0%';
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () {
            modalProgressFill.style.width = item.percent + '%';
          });
        });
      } else {
        modalProgressFill.style.width = item.percent + '%';
      }
    }
    if (modalChecklist) {
      modalChecklist.innerHTML = item.tasks.map(function (tk) {
        var mark = tk.state === 'done' ? '✓' : (tk.state === 'doing' ? '•' : '○');
        return '<li class="' + tk.state + '"><i>' + mark + '</i><span>' + escapeHtml(tk.text) + '</span></li>';
      }).join('');
    }
  }

  function openTileModal(idx, triggerEl) {
    if (!tileModal) { return; }
    activeModalIdx = idx;
    sound('pop');
    lastTriggerEl = triggerEl || null;
    populateTileModal(idx, true);
    tileModal.classList.add('open');
    tileModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (modalClose) { modalClose.focus(); }
  }

  function closeTileModal() {
    if (!tileModal || !tileModal.classList.contains('open')) { return; }
    activeModalIdx = null;
    tileModal.classList.remove('open');
    tileModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastTriggerEl) { lastTriggerEl.focus(); }
  }

  document.querySelectorAll('.tile[data-tile-id]').forEach(function (tile) {
    tile.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('a[data-direct-launch]')) { return; }
      openTileModal(parseInt(tile.getAttribute('data-tile-id'), 10) || 0, tile);
    });
    tile.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openTileModal(parseInt(tile.getAttribute('data-tile-id'), 10) || 0, tile);
      }
    });
  });
  if (modalClose) { modalClose.addEventListener('click', closeTileModal); }
  if (modalDone) { modalDone.addEventListener('click', closeTileModal); }
  if (tileModal) {
    tileModal.addEventListener('click', function (e) {
      if (e.target === tileModal) { closeTileModal(); }
    });
  }

  /* ── 10. 关于区技术栈胶囊（多语言解释） ── */
  var chipBtns = Array.prototype.slice.call(document.querySelectorAll('.chips .chip'));
  var chipNote = document.getElementById('chipNote');
  var activeChipKey = null;

  var CHIP_TIPS = {
    'zh-CN': {
      python: '日常自动化脚本、文档处理与效率小工具的主力语言',
      js: '零依赖浏览器交互、前端工具页与轻量桌面界面',
      omml: '手拼原生 Word 公式与三线表 XML，彻底告别格式错乱',
      webview2: '用系统原生 WebView 壳子做出体积极小的 Windows 桌面工具',
      ytdlp: '多媒体素材抓取与批量下载场景的可靠底层',
      ffmpeg: '音视频转码、裁剪与自动化批处理瑞士军刀',
      cf: '全球边缘节点静态托管，git push 即自动部署上线'
    },
    'zh-TW': {
      python: '日常自動化腳本、文件處理與效率小工具的主力語言',
      js: '零依賴瀏覽器互動、前端工具頁與輕量桌面介面',
      omml: '手拼原生 Word 公式與三線表 XML，徹底告別格式錯亂',
      webview2: '用系統原生 WebView 殼子做出體積極小的 Windows 桌面工具',
      ytdlp: '多媒體素材抓取與批次下載場景的可靠底層',
      ffmpeg: '影音轉檔、裁剪與自動化批次處理瑞士刀',
      cf: '全球邊緣節點靜態託管，git push 即自動部署上線'
    },
    'en': {
      python: 'Go-to language for automation scripts, document tools, and quick utilities',
      js: 'Zero-dependency browser interactivity, live playgrounds, and clean UIs',
      omml: 'Hand-crafted native Word math & three-line table XML with zero pandoc needed',
      webview2: 'Tiny Windows desktop shells powered by the built-in OS WebView',
      ytdlp: 'Battle-tested backbone for media fetching and batch downloads',
      ffmpeg: 'Swiss-army knife for video compression, GIFs, trimming, and audio extraction',
      cf: 'Edge-hosted static delivery—every git push deploys live automatically'
    },
    'ja': {
      python: '自動化スクリプトや文書整形、日常ツールの主力言語',
      js: '依存ゼロのブラウザインタラクションと軽量フロントエンド',
      omml: 'pandoc不要で Word ネイティブ数式と三線表 XML を直接生成',
      webview2: 'OS標準の WebView を使った超軽量 Windows デスクトップアプリ',
      ytdlp: 'メディア取得と一括ダウンロードの頼れる基盤',
      ffmpeg: '動画圧縮・GIF生成・音声抽出をこなす万能ツール',
      cf: 'エッジ配信の静的ホスティング。git push するだけで自動公開'
    }
  };

  function renderChipNote(animate) {
    if (!chipNote) { return; }
    var apply = function () {
      if (!activeChipKey) {
        chipNote.textContent = t('about.chipDefault');
        chipNote.classList.remove('highlight');
        return;
      }
      var btn = chipBtns.filter(function (c) { return c.getAttribute('data-chip') === activeChipKey; })[0];
      var tips = CHIP_TIPS[getLang()] || CHIP_TIPS['zh-CN'];
      chipNote.textContent = (btn ? btn.textContent : activeChipKey) + ' — ' + (tips[activeChipKey] || '');
      chipNote.classList.add('highlight');
    };
    if (animate) {
      chipNote.classList.add('fading');
      window.setTimeout(function () { apply(); chipNote.classList.remove('fading'); }, 130);
    } else {
      apply();
    }
  }

  chipBtns.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var key = chip.getAttribute('data-chip');
      var isSame = activeChipKey === key;
      activeChipKey = isSame ? null : key;
      chipBtns.forEach(function (c) { c.classList.toggle('active', c.getAttribute('data-chip') === activeChipKey); });
      sound('pop');
      renderChipNote(true);
    });
  });

  /* ── 11. 彩蛋：催更计数器 / 禅模式时钟 / 失重漂浮（多语言） ── */
  var URGE_KEY = 'toolbox_urge_count';
  function triggerUrge() {
    var cnt = 0;
    try { cnt = parseInt(localStorage.getItem(URGE_KEY) || '0', 10) || 0; } catch (_) {}
    cnt += 1;
    try { localStorage.setItem(URGE_KEY, String(cnt)); } catch (_) {}
    sound('success');
    var packs = {
      'zh-CN': [
        '收到第 1 次催更！键盘已经开始冒火星了 ⌨️',
        '收到第 2 次催更！正在疯狂修最后一个边界 Bug…',
        '收到第 3 次催更！咖啡已续杯，马上写完文档 ☕',
        '已经催更 ' + cnt + ' 次啦！欢迎直接去 GitHub 提 Issue 一起折腾 🚀'
      ],
      'zh-TW': [
        '收到第 1 次催更！鍵盤已經開始冒火星了 ⌨️',
        '收到第 2 次催更！正在瘋狂修最後一個邊界 Bug…',
        '收到第 3 次催更！咖啡已續杯，馬上寫完文件 ☕',
        '已經催更 ' + cnt + ' 次啦！歡迎直接去 GitHub 開 Issue 一起折騰 🚀'
      ],
      'en': [
        'Nudge #1 received! Keyboard is heating up ⌨️',
        'Nudge #2 received! Squashing the last edge-case bug…',
        'Nudge #3 received! Coffee refilled, finishing the docs ☕',
        'Nudged ' + cnt + ' times! Drop an Issue on GitHub to say hi 🚀'
      ],
      'ja': [
        '1回目の催促を受信！キーボードが熱を帯びてきました ⌨️',
        '2回目の催促！最後のエッジケースを全力修正中…',
        '3回目の催促！コーヒーおかわり完了、まもなく文書完成 ☕',
        cnt + '回目の催促ありがとう！GitHub Issue でも気軽にどうぞ 🚀'
      ]
    };
    var msgs = packs[getLang()] || packs['zh-CN'];
    showToast(msgs[Math.min(cnt - 1, msgs.length - 1)]);
  }

  var aboutUrgeBtn = document.getElementById('aboutUrgeBtn');
  if (aboutUrgeBtn) { aboutUrgeBtn.addEventListener('click', triggerUrge); }

  function triggerTip() {
    sound('success');
    showToast(t('toast.tip'));
  }
  var aboutTipBtn = document.getElementById('aboutTipBtn');
  if (aboutTipBtn) { aboutTipBtn.addEventListener('click', triggerTip); }
  var footTipBtn = document.getElementById('footTipBtn');
  if (footTipBtn) { footTipBtn.addEventListener('click', triggerTip); }

  var aboutSwarmBtn = document.getElementById('aboutSwarmBtn');
  if (aboutSwarmBtn) {
    aboutSwarmBtn.addEventListener('click', function () {
      if (global.ToolboxSwarm) { global.ToolboxSwarm.start({ force: true }); }
    });
  }

  var zenOverlay = document.getElementById('zenOverlay');
  var zenTime = document.getElementById('zenTime');
  var zenDate = document.getElementById('zenDate');
  var zenQuote = document.getElementById('zenQuote');
  var zenExit = document.getElementById('zenExit');
  var zenTimer = null;
  var zenQuoteIdx = 0;

  var ZEN_QUOTES_I18N = {
    'zh-CN': ['少做无意义的重复劳动，把时间留给有意思的事。', '好工具应该安静、克制、拿起来就顺手。', '慢一点打磨边界，胜过急着放出半成品。'],
    'zh-TW': ['少做無意義的重複勞動，把時間留給有意思的事。', '好工具應該安靜、克制、拿起來就順手。', '慢一點打磨邊界，勝過急著放出半成品。'],
    'en': ['Automate the boring stuff; save your energy for fun things.', 'Great tools stay quiet, restrained, and effortless in hand.', 'Polishing edge cases beats shipping half-baked demos.'],
    'ja': ['退屈な反復はツールに任せて、面白いことに時間を使おう。', '良いツールは静かで控えめ、手に取った瞬間しっくり来る。', '急いで未完成品を出すより、細部を丁寧に磨く方が気持ちいい。']
  };

  function updateZenClock() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    if (zenTime) {
      zenTime.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }
    if (zenDate) {
      var lang = getLang();
      if (lang === 'en') {
        try {
          zenDate.textContent = d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        } catch (_) { zenDate.textContent = d.toDateString(); }
      } else if (lang === 'ja') {
        var jDays = ['日', '月', '火', '水', '木', '金', '土'];
        zenDate.textContent = d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日（' + jDays[d.getDay()] + '）';
      } else {
        var cDays = ['日', '一', '二', '三', '四', '五', '六'];
        zenDate.textContent = d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · 星期' + cDays[d.getDay()];
      }
    }
    if (zenQuote) {
      var list = ZEN_QUOTES_I18N[getLang()] || ZEN_QUOTES_I18N['zh-CN'];
      zenQuote.textContent = list[zenQuoteIdx % list.length];
    }
  }

  function openZenMode() {
    if (!zenOverlay) { return; }
    sound('pop');
    zenQuoteIdx = Math.floor(Math.random() * 3);
    updateZenClock();
    zenOverlay.classList.add('open');
    zenOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    window.clearInterval(zenTimer);
    zenTimer = window.setInterval(updateZenClock, 1000);
  }

  function closeZenMode() {
    if (!zenOverlay || !zenOverlay.classList.contains('open')) { return; }
    zenOverlay.classList.remove('open');
    zenOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    window.clearInterval(zenTimer);
  }

  var aboutZenBtn = document.getElementById('aboutZenBtn');
  if (aboutZenBtn) { aboutZenBtn.addEventListener('click', openZenMode); }
  if (zenExit) { zenExit.addEventListener('click', closeZenMode); }
  if (zenOverlay) {
    zenOverlay.addEventListener('click', function (e) {
      if (e.target === zenOverlay) { closeZenMode(); }
    });
  }

  var gravityTimer = null;
  function triggerGravity() {
    if (reduceMotion) { showToast(t('toast.gravitySkip')); return; }
    sound('pop');
    document.body.classList.add('zero-gravity');
    showToast(t('toast.gravityOn'));
    window.clearTimeout(gravityTimer);
    gravityTimer = window.setTimeout(function () {
      document.body.classList.remove('zero-gravity');
    }, 3500);
  }

  /* ── 12. 全局 ⌘K / Ctrl+K 命令面板（含多语言切换 + 多光标构建控制条） ── */
  var cmdPalette = document.getElementById('cmdPalette');
  var cmdInput = document.getElementById('cmdInput');
  var cmdList = document.getElementById('cmdList');
  var cmdClose = document.getElementById('cmdClose');
  var cmdTrigger = document.getElementById('cmdTrigger');
  var heroCmdBtn = document.getElementById('heroCmdBtn');
  var footCmdBtn = document.getElementById('footCmdBtn');

  var cmdSwarmBar = document.getElementById('cmdSwarmBar');
  var cmdSwarmCount = document.getElementById('cmdSwarmCount');
  var cmdSwarmStatus = document.getElementById('cmdSwarmStatus');
  var cmdSwarmAuto = document.getElementById('cmdSwarmAuto');
  var cmdSwarmSpeed = document.getElementById('cmdSwarmSpeed');
  var cmdSwarmReplay = document.getElementById('cmdSwarmReplay');

  function syncCmdSwarmBar() {
    if (!cmdSwarmBar) { return; }
    var sw = global.ToolboxSwarm && global.ToolboxSwarm.getState
      ? global.ToolboxSwarm.getState()
      : { running: false, autoScroll: true, speed: 1, agentCount: 18 };
    cmdSwarmBar.classList.toggle('is-running', sw.running);
    if (cmdSwarmCount) { cmdSwarmCount.textContent = String(sw.agentCount); }
    if (cmdSwarmStatus) {
      cmdSwarmStatus.textContent = sw.running ? t('swarm.building') : t('swarm.complete');
    }
    if (cmdSwarmAuto) {
      cmdSwarmAuto.classList.toggle('active', sw.autoScroll);
      cmdSwarmAuto.textContent = t('swarm.autoScroll');
    }
    if (cmdSwarmSpeed) { cmdSwarmSpeed.textContent = sw.speed + 'x'; }
    if (cmdSwarmReplay) {
      cmdSwarmReplay.textContent = sw.running ? t('swarm.finish') : t('swarm.replay');
    }
  }

  if (cmdSwarmAuto) {
    cmdSwarmAuto.addEventListener('click', function () {
      sound('click');
      if (global.ToolboxSwarm) { global.ToolboxSwarm.toggleAutoScroll(); }
      syncCmdSwarmBar();
    });
  }
  if (cmdSwarmSpeed) {
    cmdSwarmSpeed.addEventListener('click', function () {
      sound('click');
      if (global.ToolboxSwarm) { global.ToolboxSwarm.toggleSpeed(); }
      syncCmdSwarmBar();
    });
  }
  if (cmdSwarmReplay) {
    cmdSwarmReplay.addEventListener('click', function () {
      sound('pop');
      closeCmdPalette();
      if (!global.ToolboxSwarm) { return; }
      if (global.ToolboxSwarm.isRunning()) {
        global.ToolboxSwarm.finish(false);
      } else {
        global.ToolboxSwarm.start({ force: true });
      }
    });
  }
  window.addEventListener('DOMContentLoaded', function () {
    if (global.ToolboxSwarm && global.ToolboxSwarm.onStateChange) {
      global.ToolboxSwarm.onStateChange(syncCmdSwarmBar);
    }
    syncCmdSwarmBar();
  });

  function scrollToId(id) {
    var el = document.getElementById(id);
    if (el) { el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); }
  }
  function jumpToWorkbench(tabKey) {
    if (global.ToolboxWorkbench) { global.ToolboxWorkbench.switchTab(tabKey, false); }
    scrollToId('playground');
  }

  function buildCommands() {
    var lang = getLang();
    var g = {
      'zh-CN': { wb: '在线实验台', lang: '界面语言', theme: '工业皮肤', fun: '交互与彩蛋', nav: '快速跳转' },
      'zh-TW': { wb: '線上實驗台', lang: '介面語言', theme: '工業皮膚', fun: '互動與彩蛋', nav: '快速跳轉' },
      'en':    { wb: 'Bench',      lang: 'Language', theme: 'Chassis',  fun: 'Toys',       nav: 'Navigate' },
      'ja':    { wb: '実験台',     lang: '言語',     theme: 'テーマ',   fun: '遊び心',     nav: '移動' }
    }[lang] || { wb: 'Bench', lang: 'Language', theme: 'Chassis', fun: 'Toys', nav: 'Navigate' };

    return [
      { group: g.wb, title: t('wb.tab.ai'), desc: t('wb.ai.empty'), keywords: 'ai lab report 检测 去味 文体', action: function () { jumpToWorkbench('ai'); } },
      { group: g.wb, title: t('wb.tab.width'), desc: t('wb.width.resultHead'), keywords: 'code width 84 代码 红线 折行 ruler 桁', action: function () { jumpToWorkbench('width'); } },
      { group: g.wb, title: t('wb.tab.ffmpeg'), desc: t('wb.ff.noteCompress'), keywords: 'ffmpeg video gif mp3 视频 压缩', action: function () { jumpToWorkbench('ffmpeg'); } },

      { group: g.lang, title: '语言 / Language: 简体中文', desc: '切换至简体中文界面', keywords: 'lang language zh-cn 简体 中文 chinese', action: function () { switchLanguage('zh-CN'); } },
      { group: g.lang, title: '語言 / Language: 繁體中文', desc: '切換至繁體中文介面', keywords: 'lang language zh-tw 繁體 繁体 中文 traditional', action: function () { switchLanguage('zh-TW'); } },
      { group: g.lang, title: 'Language: English', desc: 'Switch interface to English', keywords: 'lang language en english 英文 英语 英語', action: function () { switchLanguage('en'); } },
      { group: g.lang, title: '言語 / Language: 日本語', desc: '表示言語を日本語に切り替え', keywords: 'lang language ja jp japanese 日文 日语 日本語', action: function () { switchLanguage('ja'); } },

      { group: g.theme, title: t('theme.carbon'), desc: 'Matte Carbon + International Signal Orange', keywords: 'theme dark carbon orange 皮肤 暗色 曜石 信号橙 カーボン テーマ', action: function () { applyTheme('carbon'); } },
      { group: g.theme, title: t('theme.braun'), desc: 'Dieter Rams Warm Anodized Grey + Burnt Orange', keywords: 'theme light braun grey field 皮肤 博朗 暖灰 亮色 ブラウン テーマ', action: function () { applyTheme('braun'); } },
      { group: g.theme, title: t('theme.oscillo'), desc: 'Lab CRT Phosphor Oscilloscope Green', keywords: 'theme oscillo terminal green crt 皮肤 示波器 绿屏 オシロ テーマ', action: function () { applyTheme('oscillo'); } },

      {
        group: g.fun,
        title: t('nav.soundAria'),
        desc: 'Web Audio API mechanical click & ratchet feedback',
        keywords: 'sound audio mute 音效 声音 机械 効果音',
        action: function () {
          if (global.ToolboxSound) {
            var on = global.ToolboxSound.toggle();
            syncSoundUI();
            showToast(on ? t('toast.soundOn') : t('toast.soundOff'));
          }
        }
      },
      { group: g.fun, title: t('about.artIntro'), desc: 'Golden-ratio film-burn overexposure opening + painting showcase', keywords: 'art intro burn exposure painting 曝光 名画 开场 露光', action: function () { if (global.ShoganCinema) { global.ShoganCinema.replayIntro(); } } },
      { group: g.fun, title: t('about.swarm'), desc: 'Multi-cursor Figma-style live page construction animation', keywords: 'swarm build cursor agent 重播 构建 光标 动画 構築', action: function () { if (global.ToolboxSwarm) { global.ToolboxSwarm.start({ force: true }); } } },
      { group: g.fun, title: t('about.urge'), desc: 'urge / coffee', keywords: 'urge coffee nudge 催更 咖啡 せかす', action: triggerUrge },
      { group: g.fun, title: t('about.tip'), desc: t('toast.tip'), keywords: 'tip sponsor donate reward coffee 打赏 赞助 投喂 投げ銭', action: triggerTip },
      { group: g.fun, title: t('about.zen'), desc: 'Fullscreen Apple Standby clock', keywords: 'zen clock standby 禅 时钟 专注 時計', action: openZenMode },
      { group: g.fun, title: 'Zero Gravity (gravity)', desc: 'Float cards for 3.5 seconds', keywords: 'gravity float matrix 失重 漂浮 彩蛋 無重力', action: triggerGravity },

      { group: g.nav, title: 'cn-academic-report Before / After', desc: t('flag.compareHint'), keywords: 'flagship compare before after 对比 主打 比較', action: function () { scrollToId('flagship'); } },
      { group: g.nav, title: 'NO.02 · repo-city', desc: t('works.t1Desc'), keywords: 'repo city 3d isometric metropolis 城市 测绘 代码 立体', action: function () { scrollToId('works'); openTileModal(1); } },
      { group: g.nav, title: 'NO.03 · sonora-studio (Live)', desc: t('works.t2Desc'), keywords: 'sonora studio music piano midi audio transcribe guzheng 声律 音乐 乐器 扒谱 简谱 五线谱 古筝 演奏', action: function () { window.open('sonora-studio/', '_blank', 'noopener'); } },
      { group: g.nav, title: 'NO.04 · morph-forge (Live)', desc: t('works.t3Desc'), keywords: 'morph forge convert file image png jpg webp ico bmp pdf merge split docx markdown html mp4 mp3 wav gif ffmpeg 万象 转换 格式 图片 文档 音视频', action: function () { window.open('morph-forge/', '_blank', 'noopener'); } },
      { group: g.nav, title: t('pulse.title'), desc: t('pulse.sub'), keywords: 'github pulse live 动态 仓库 活動', action: function () { scrollToId('pulse'); fetchGithubPulse(true); } },
      { group: g.nav, title: 'GitHub @JuanShogan', desc: 'https://github.com/JuanShogan', keywords: 'github open repo 主页', action: function () { window.open('https://github.com/JuanShogan', '_blank', 'noopener'); } }
    ];
  }

  var filteredCommands = [];
  var selectedCmdIdx = 0;

  function renderCmdList() {
    if (!cmdList) { return; }
    if (!filteredCommands.length) {
      cmdList.innerHTML = '<li class="cmd-empty">' + escapeHtml(t('cmd.empty')) + '</li>';
      return;
    }
    cmdList.innerHTML = filteredCommands.map(function (item, idx) {
      var cls = 'cmd-item' + (idx === selectedCmdIdx ? ' active' : '') + (item.secret ? ' is-secret' : '');
      return (
        '<li class="' + cls + '" role="option" data-cmd-idx="' + idx + '">' +
          '<div class="cmd-item-main">' +
            '<strong>' + escapeHtml(item.title) + '</strong>' +
            '<span>' + escapeHtml(item.desc) + '</span>' +
          '</div>' +
          '<em class="cmd-group">' + escapeHtml(item.group) + '</em>' +
        '</li>'
      );
    }).join('');
  }

  function buildSecretCommands(kw) {
    if (!kw || kw.indexOf('kskbl') === -1) { return []; }
    var packs = {
      'zh-CN': {
        title: '✦ KSKBL // 解锁隐藏彩蛋档案（含原声 BGM）',
        desc: '秘密口令已命中 · 按 Enter 或点击即刻开播音频并展开 7 张珍藏影像',
        group: 'SECRET',
        toast: '✦ 口令 KSKBL 已解锁 · 原声 BGM 已开播'
      },
      'zh-TW': {
        title: '✦ KSKBL // 解鎖隱藏彩蛋檔案（含原聲 BGM）',
        desc: '秘密口令已命中 · 按 Enter 或點擊即刻開播音訊並展開 7 張珍藏影像',
        group: 'SECRET',
        toast: '✦ 口令 KSKBL 已解鎖 · 原聲 BGM 已開播'
      },
      'en': {
        title: '✦ KSKBL // Unlock Secret Vault (+ BGM)',
        desc: 'Passcode matched · Press Enter or click to play BGM & open 7 photos',
        group: 'SECRET',
        toast: '✦ Passcode KSKBL accepted · BGM playing'
      },
      'ja': {
        title: '✦ KSKBL // 隠しアーカイブ解錠（BGM付き）',
        desc: 'パスコード一致 · Enter またはクリックでBGM再生＆7枚の秘蔵画廊へ',
        group: 'SECRET',
        toast: '✦ KSKBL 認証完了 · BGM 再生中'
      }
    };
    var copy = packs[getLang()] || packs['zh-CN'];
    return [{
      secret: true,
      group: copy.group,
      title: copy.title,
      desc: copy.desc,
      keywords: 'kskbl',
      action: function () {
        if (global.ShoganVault && typeof global.ShoganVault.open === 'function') {
          global.ShoganVault.open({ autoPlay: true, standalone: false });
          showToast(copy.toast);
        } else {
          sound('success');
          global.location.href = 'kskbl.html';
        }
      }
    }];
  }

  function filterCommands(q) {
    var all = buildCommands();
    var kw = (q || '').trim().toLowerCase();
    var matched = !kw ? all : all.filter(function (c) {
      return (c.title + ' ' + c.desc + ' ' + c.keywords + ' ' + c.group).toLowerCase().indexOf(kw) !== -1;
    });
    var secrets = buildSecretCommands(kw);
    filteredCommands = secrets.length ? secrets.concat(matched) : matched;
    selectedCmdIdx = 0;
    renderCmdList();
  }

  function openCmdPalette() {
    if (!cmdPalette) { return; }
    setLangMenuOpen(false);
    sound('pop');
    updateThemeIndicator();
    syncCmdSwarmBar();
    cmdPalette.classList.add('open');
    cmdPalette.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (cmdInput) {
      cmdInput.value = '';
      filterCommands('');
      window.setTimeout(function () { cmdInput.focus(); }, 20);
    }
  }

  function closeCmdPalette() {
    if (!cmdPalette || !cmdPalette.classList.contains('open')) { return; }
    cmdPalette.classList.remove('open');
    cmdPalette.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  function executeCommand(idx) {
    var cmd = filteredCommands[idx];
    if (!cmd) { return; }
    closeCmdPalette();
    cmd.action();
  }

  if (cmdTrigger) { cmdTrigger.addEventListener('click', openCmdPalette); }
  if (heroCmdBtn) { heroCmdBtn.addEventListener('click', openCmdPalette); }
  if (footCmdBtn) { footCmdBtn.addEventListener('click', openCmdPalette); }
  if (cmdClose) { cmdClose.addEventListener('click', closeCmdPalette); }
  if (cmdPalette) {
    cmdPalette.addEventListener('click', function (e) {
      if (e.target === cmdPalette) { closeCmdPalette(); }
    });
  }
  if (cmdInput) {
    cmdInput.addEventListener('input', function () { filterCommands(cmdInput.value); });
    cmdInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredCommands.length) {
          selectedCmdIdx = (selectedCmdIdx + 1) % filteredCommands.length;
          sound('tick');
          renderCmdList();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredCommands.length) {
          selectedCmdIdx = (selectedCmdIdx - 1 + filteredCommands.length) % filteredCommands.length;
          sound('tick');
          renderCmdList();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCommand(selectedCmdIdx);
      }
    });
  }
  if (cmdList) {
    cmdList.addEventListener('click', function (e) {
      var li = e.target.closest('.cmd-item[data-cmd-idx]');
      if (!li) { return; }
      executeCommand(parseInt(li.getAttribute('data-cmd-idx'), 10) || 0);
    });
  }

  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdPalette && cmdPalette.classList.contains('open')) {
        closeCmdPalette();
      } else {
        if (global.ShoganVault && global.ShoganVault.isOpen && global.ShoganVault.isOpen()) {
          global.ShoganVault.close();
        }
        closeTileModal();
        closeZenMode();
        openCmdPalette();
      }
    } else if (e.key === 'Escape') {
      if (global.ShoganVault && global.ShoganVault.isOpen && global.ShoganVault.isOpen()) {
        return;
      }
      setLangMenuOpen(false);
      closeCmdPalette();
      closeTileModal();
      closeZenMode();
    }
  });

  /* ── 13. 滚动主循环 ── */
  var nav = document.getElementById('nav');
  var navLinksBox = document.getElementById('navLinks');
  var navIndicator = document.getElementById('navIndicator');
  var navSectionLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-links a[data-section]')
  );
  var scrollProgress = document.getElementById('scrollProgress');
  var backTop = document.getElementById('backTop');
  var backTopRing = document.getElementById('backTopRing');
  var ringCircumference = 2 * Math.PI * 17;
  var themedSections = Array.prototype.slice.call(document.querySelectorAll('[data-nav-theme]'));
  var scaleTargets = Array.prototype.slice.call(document.querySelectorAll('[data-scroll-scale]'));

  if (backTop) {
    backTop.addEventListener('click', function () {
      sound('click');
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  function updateNavIndicator(activeLink) {
    if (!navIndicator || !navLinksBox) { return; }
    if (!activeLink) { navIndicator.classList.remove('visible'); return; }
    var boxRect = navLinksBox.getBoundingClientRect();
    var linkRect = activeLink.getBoundingClientRect();
    navIndicator.style.width = linkRect.width + 'px';
    navIndicator.style.transform = 'translate3d(' + (linkRect.left - boxRect.left).toFixed(1) + 'px, -50%, 0)';
    navIndicator.classList.add('visible');
  }

  var ticking = false;
  function onScroll() {
    if (ticking) { return; }
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var progress = docH > 0 ? Math.min(Math.max(y / docH, 0), 1) : 0;

      if (scrollProgress) { scrollProgress.style.transform = 'scaleX(' + progress.toFixed(4) + ')'; }
      if (backTop) {
        backTop.classList.toggle('visible', y > 420);
        if (backTopRing) {
          backTopRing.style.strokeDashoffset = (ringCircumference * (1 - progress)).toFixed(2);
        }
      }

      if (nav) {
        nav.classList.toggle('scrolled', y > 36);
        if (currentTheme === 'braun') {
          nav.classList.add('nav-light');
        } else if (currentTheme === 'oscillo') {
          nav.classList.remove('nav-light');
        } else {
          var navProbe = 58;
          var isLight = false;
          for (var i = 0; i < themedSections.length; i++) {
            var rect = themedSections[i].getBoundingClientRect();
            if (rect.top <= navProbe && rect.bottom > navProbe) {
              isLight = themedSections[i].getAttribute('data-nav-theme') === 'light';
              break;
            }
          }
          nav.classList.toggle('nav-light', isLight);
        }
      }

      var activeLink = null;
      var triggerY = window.innerHeight * 0.34;
      navSectionLinks.forEach(function (link) {
        var sec = document.getElementById(link.getAttribute('data-section'));
        if (sec) {
          var r = sec.getBoundingClientRect();
          if (r.top <= triggerY && r.bottom > 90) { activeLink = link; }
        }
      });
      navSectionLinks.forEach(function (link) { link.classList.toggle('active', link === activeLink); });
      updateNavIndicator(activeLink);

      if (!reduceMotion && scaleTargets.length) {
        var vh = window.innerHeight;
        scaleTargets.forEach(function (el) {
          if (!el.classList.contains('in')) { return; }
          var rect = el.getBoundingClientRect();
          var dist = Math.abs((rect.top + rect.height / 2) - vh / 2) / vh;
          el.style.transform = 'scale(' + Math.max(0.94, 1.03 - dist * 0.14).toFixed(3) + ')';
        });
      }

      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* ── 14. 订阅语言变化 + 启动初始化 ── */
  function syncAllLocalizedModules() {
    renderPipeline(activePipelineIdx, false);
    renderChipNote(false);
    updateThemeIndicator();
    syncCmdSwarmBar();
    updateZenClock();
    if (activeModalIdx !== null) { populateTileModal(activeModalIdx, false); }
    if (lastGhPayload) {
      renderGithubPulse(lastGhPayload.live ? lastGhPayload : getFallbackGh());
    }
    if (cmdPalette && cmdPalette.classList.contains('open')) {
      filterCommands(cmdInput ? cmdInput.value : '');
    }
    // 语言切换后导航文字宽度变化，立即重测滑动高亮胶囊位置
    window.requestAnimationFrame(onScroll);
  }

  if (global.ToolboxI18n) {
    global.ToolboxI18n.onChange(syncAllLocalizedModules);
    global.ToolboxI18n.apply();
  }

  syncAllLocalizedModules();
  fetchGithubPulse(false);
  onScroll();
})(window);
