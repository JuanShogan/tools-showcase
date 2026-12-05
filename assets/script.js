/* ═══════════════════════════════════════════════════════════
   我的工具箱 · 主交互脚本（零依赖原生 JS）
   - 滚动渐入、阅读进度条、明暗导航自适应与滑动高亮胶囊
   - 机械触感音效开关联动
   - GitHub 实时公开动态流（带 localStorage 缓存与离线/限流优雅降级）
   - 全局 ⌘K / Ctrl+K 命令面板（导航、迷你工具直达、3 套氛围皮肤、催更/禅时钟/失重彩蛋）
   - 作品位详情弹窗、4 阶段流水线、规格数字递增、技术栈说明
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

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ── 1. 页脚年份 & 平台快捷键文案 ── */
  var yearEl = document.getElementById('year');
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }

  var isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  var cmdKeyHint = document.getElementById('cmdKeyHint');
  if (cmdKeyHint) { cmdKeyHint.textContent = isMac ? '⌘K' : 'Ctrl K'; }
  document.querySelectorAll('.inline-kbd').forEach(function (el) {
    el.textContent = isMac ? '⌘K' : 'Ctrl K';
  });

  /* ── 2. 轻量全局 Toast ── */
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
      showToast(on ? '机械触感音效已开启（可体验滑块与按钮微音）' : '机械触感音效已静音');
    });
  }

  /* ── 4. 三套氛围皮肤系统（午夜极光 / 暖纸墨迹 / 复古绿屏） ── */
  var THEME_KEY = 'toolbox_theme_v1';
  var THEMES = [
    { id: 'aurora', name: '午夜极光', meta: '#000000' },
    { id: 'paper', name: '暖纸墨迹', meta: '#f6f3ec' },
    { id: 'terminal', name: '复古绿屏', meta: '#040b06' }
  ];
  var currentTheme = 'aurora';
  var cmdThemeIndicator = document.getElementById('cmdThemeIndicator');

  function applyTheme(id, silent) {
    var found = THEMES.filter(function (t) { return t.id === id; })[0] || THEMES[0];
    currentTheme = found.id;
    document.documentElement.setAttribute('data-theme', found.id);
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) { metaTheme.setAttribute('content', found.meta); }
    if (cmdThemeIndicator) { cmdThemeIndicator.textContent = '当前皮肤：' + found.name; }
    try { localStorage.setItem(THEME_KEY, found.id); } catch (_) {}
    onScroll();
    if (!silent) {
      sound('pop');
      showToast('已切换氛围皮肤：' + found.name);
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
  if (aboutThemeCycleBtn) {
    aboutThemeCycleBtn.addEventListener('click', cycleTheme);
  }

  /* ── 5. 滚动渐入 ── */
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

  /* ── 6. 规格数字缓动递增 ── */
  var countEls = document.querySelectorAll('.count-num');
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-target'), 10) || 0;
    if (reduceMotion || target === 0) {
      el.textContent = String(target);
      return;
    }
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
    countEls.forEach(function (el) {
      el.textContent = el.getAttribute('data-target') || '0';
    });
  }

  /* ── 7. 鼠标聚光与磁性按钮 ── */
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

  /* ── 8. 开发标准 4 阶段流水线 ── */
  var pipelineNodes = Array.prototype.slice.call(document.querySelectorAll('.pipeline-node'));
  var pipelineFill = document.getElementById('pipelineFill');
  var pipelineCounter = document.getElementById('pipelineCounter');
  var pipelineDetail = document.getElementById('pipelineDetail');

  var pipelineStages = [
    {
      fill: '0%',
      step: '阶段 01 / 04',
      title: '已完成 · 核心功能与场景定型',
      desc: '针对日常高频重复劳动完成原型验证，确认每个工具只聚焦解决一件痛点，不堆砌多余功能。'
    },
    {
      fill: '34%',
      step: '阶段 02 / 04',
      title: '正在进行 · 代码打磨与边界修复',
      desc: '去掉多余依赖，统一错误处理和中文路径兼容，确保拿来就能稳定跑起来。'
    },
    {
      fill: '68%',
      step: '阶段 03 / 04',
      title: '待开始 · 补齐文档与上手示例',
      desc: '补全安装方式、运行截图与常见避坑说明，尽量做到看两眼 README 就能用上手。'
    },
    {
      fill: '100%',
      step: '阶段 04 / 04',
      title: '最终目标 · 免费开源与上架展示',
      desc: '整理 Release 与源码仓库，替换掉本页占位模块，开放下载并持续维护。'
    }
  ];

  pipelineNodes.forEach(function (node) {
    node.addEventListener('click', function () {
      var idx = parseInt(node.getAttribute('data-stage'), 10) || 0;
      var data = pipelineStages[idx];
      if (!data) { return; }
      sound('click');
      pipelineNodes.forEach(function (n, i) {
        n.classList.toggle('done', i < idx);
        n.classList.toggle('active', i === idx);
        n.setAttribute('aria-selected', i === idx ? 'true' : 'false');
        var icon = n.querySelector('.node-dot i');
        if (icon) { icon.textContent = i < idx ? '✓' : String(i + 1); }
      });
      if (pipelineFill) { pipelineFill.style.width = data.fill; }
      if (pipelineCounter) { pipelineCounter.textContent = data.step; }
      if (pipelineDetail) {
        pipelineDetail.classList.add('swapping');
        window.setTimeout(function () {
          var t = pipelineDetail.querySelector('.pipeline-detail-title');
          var d = pipelineDetail.querySelector('.pipeline-detail-desc');
          if (t) { t.textContent = data.title; }
          if (d) { d.textContent = data.desc; }
          pipelineDetail.classList.remove('swapping');
        }, 150);
      }
    });
  });

  /* ── 9. GitHub 实时公开动态流（15 分钟本地缓存 + 离线/限流兜底） ── */
  var GH_USER = 'JuanShogan';
  var GH_CACHE_KEY = 'toolbox_gh_pulse_v1';
  var GH_CACHE_TTL = 15 * 60 * 1000;

  var ghStatusBadge = document.getElementById('ghStatusBadge');
  var ghReposGrid = document.getElementById('ghReposGrid');
  var ghEventsList = document.getElementById('ghEventsList');
  var ghHeatmap = document.getElementById('ghHeatmap');
  var ghRefreshBtn = document.getElementById('ghRefreshBtn');

  var LANG_COLORS = {
    Python: '#3572A5',
    JavaScript: '#f1e05a',
    HTML: '#e34c26',
    CSS: '#563d7c',
    TypeScript: '#3178c6',
    Shell: '#89e051'
  };

  var FALLBACK_GH = {
    live: false,
    repos: [
      {
        name: 'cn-lab-report',
        html_url: 'https://github.com/JuanShogan/cn-lab-report',
        description: '中文实验报告技能与零依赖 Word/OMML 排版工具集：只填模板 / 去 AI 味 / 公式编辑器 / 多语言代码块 / 三线表',
        language: 'Python',
        stargazers_count: 1,
        pushed_at: new Date().toISOString()
      },
      {
        name: 'tools-showcase',
        html_url: 'https://github.com/JuanShogan/tools-showcase',
        description: '个人开源工具展示站与在线迷你工作台，纯静态零构建，托管于 Cloudflare Pages',
        language: 'JavaScript',
        stargazers_count: 1,
        pushed_at: new Date().toISOString()
      }
    ],
    events: [
      {
        repo: 'JuanShogan/tools-showcase',
        url: 'https://github.com/JuanShogan/tools-showcase',
        msg: '升级交互工作台、Before/After 拖拽对比、命令面板与机械音效',
        date: new Date().toISOString()
      },
      {
        repo: 'JuanShogan/cn-lab-report',
        url: 'https://github.com/JuanShogan/cn-lab-report',
        msg: 'v2.0.0：新增多语言高亮、LaTeX 直转原生 OMML 与 inspect/check CLI',
        date: new Date(Date.now() - 2 * 86400000).toISOString()
      },
      {
        repo: 'JuanShogan/tools-showcase',
        url: 'https://github.com/JuanShogan/tools-showcase',
        msg: '前端视觉与交互动画升级（自适应明暗导航、流水线与详情弹窗）',
        date: new Date(Date.now() - 4 * 86400000).toISOString()
      }
    ]
  };

  function relativeTime(iso) {
    var ts = Date.parse(iso);
    if (!ts) { return '近期'; }
    var diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) { return '刚刚'; }
    if (diffSec < 3600) { return Math.floor(diffSec / 60) + ' 分钟前'; }
    if (diffSec < 86400) { return Math.floor(diffSec / 3600) + ' 小时前'; }
    var days = Math.floor(diffSec / 86400);
    if (days < 30) { return days + ' 天前'; }
    return Math.floor(days / 30) + ' 个月前';
  }

  function renderHeatmap(events) {
    if (!ghHeatmap) { return; }
    var counts = new Array(28).fill(0);
    var now = Date.now();
    (events || []).forEach(function (ev) {
      var ts = Date.parse(ev.date);
      if (!ts) { return; }
      var dayAgo = Math.floor((now - ts) / 86400000);
      if (dayAgo >= 0 && dayAgo < 28) {
        counts[27 - dayAgo] += 1;
      }
    });
    // 如果 API 事件稀少，用轻度节奏点缀视觉而非死黑
    var hasAny = counts.some(function (c) { return c > 0; });
    if (!hasAny) { counts[27] = 2; counts[24] = 1; counts[20] = 1; }
    ghHeatmap.innerHTML = counts.map(function (c) {
      var lvl = c === 0 ? 0 : (c === 1 ? 1 : (c === 2 ? 2 : 3));
      return '<i data-lvl="' + lvl + '"></i>';
    }).join('');
  }

  function renderGithubPulse(payload) {
    if (ghStatusBadge) {
      ghStatusBadge.textContent = payload.live
        ? '已实时同步 @' + GH_USER + ' · GitHub 公开动态'
        : '@' + GH_USER + ' · 本地工坊快照（离线或接口限流自动兜底）';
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
            '<p>' + escapeHtml(r.description || '持续整理打磨中的开源工具仓库。') + '</p>' +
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

    // 先渲染兜底数据避免空白闪烁，再异步尝试拉取真实 GitHub 公开动态
    renderGithubPulse(FALLBACK_GH);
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
          events.push({
            repo: repoName,
            url: repoUrl,
            msg: (headCommit.message || '').split('\n')[0],
            date: ev.created_at
          });
        } else if (ev.type === 'CreateEvent') {
          events.push({
            repo: repoName,
            url: repoUrl,
            msg: '新建 ' + (ev.payload && ev.payload.ref_type ? ev.payload.ref_type : '仓库'),
            date: ev.created_at
          });
        } else if (ev.type === 'ReleaseEvent') {
          events.push({
            repo: repoName,
            url: repoUrl,
            msg: '发布新版本 ' + (ev.payload && ev.payload.release ? ev.payload.release.tag_name : ''),
            date: ev.created_at
          });
        }
      });

      var liveData = {
        live: true,
        repos: repos,
        events: events.length ? events : FALLBACK_GH.events
      };
      renderGithubPulse(liveData);
      try {
        localStorage.setItem(GH_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: liveData }));
      } catch (_) {}
      if (forceRefresh) {
        sound('success');
        showToast('GitHub 公开动态已刷新');
      }
    }).catch(function () {
      if (forceRefresh) {
        showToast('GitHub 接口暂时限流或离线，已展示本地快照');
      }
    });
  }

  if (ghRefreshBtn) {
    ghRefreshBtn.addEventListener('click', function () {
      sound('click');
      fetchGithubPulse(true);
    });
  }
  fetchGithubPulse(false);

  /* ── 10. 作品位详情毛玻璃弹窗 ── */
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

  var tileMeta = [
    {
      badge: '已上线 · v2.0.0',
      title: 'cn-lab-report',
      percent: 100,
      url: 'https://github.com/JuanShogan/cn-lab-report',
      cta: '前往 cn-lab-report 仓库',
      desc: '中文实验/上机报告写作技能与零依赖 Word 工具集。支持 Antigravity、Claude Code、Codex、DSH 及纯对话提示词，内置模板 inspect 与六条红线 check 体检。',
      tasks: [
        { state: 'done', text: '零依赖 LaTeX → Word 原生 OMML 公式编辑器对象' },
        { state: 'done', text: 'Python 3.12+ / C / C++ / Java / SQL 多语言高亮代码块' },
        { state: 'done', text: '表格式模板单元格尾段防损坏 + 17 项回归测试全绿' }
      ]
    },
    {
      badge: '开发中 · 02',
      title: '作品位 02（音视频轻量工具）',
      percent: 60,
      url: 'https://github.com/JuanShogan',
      cta: '去 GitHub 关注动态',
      desc: '围绕 yt-dlp 与 ffmpeg 的轻量图形化封装，主打单文件低占用、中文文件名安全处理和一键压体积。',
      tasks: [
        { state: 'done', text: '核心下载与转码链路在本地跑通' },
        { state: 'doing', text: '排查异常文件名与中文路径边界' },
        { state: 'todo', text: '补充图文上手指南与打包发布' }
      ]
    },
    {
      badge: '开发中 · 03',
      title: '作品位 03（桌面轻量提醒器）',
      percent: 50,
      url: 'https://github.com/JuanShogan',
      cta: '去 GitHub 关注动态',
      desc: '低内存占用、零打扰的托盘状态监测与提醒工具，目标是做一件自己愿意长期常驻后台的小软件。',
      tasks: [
        { state: 'done', text: '基础轮询与系统原生通知验证' },
        { state: 'doing', text: '打磨配置界面与静默免打扰规则' },
        { state: 'todo', text: '完成多 DPI 分辨率实机测试' }
      ]
    },
    {
      badge: '开发中 · 04',
      title: '作品位 04（快捷指令启动器）',
      percent: 78,
      url: 'https://github.com/JuanShogan',
      cta: '去 GitHub 关注动态',
      desc: '把日常重复命令、脚本与路径收进快捷键面板，功能本体已基本完成，正在完善默认配置与文档。',
      tasks: [
        { state: 'done', text: '核心快捷键与模糊匹配链路完成' },
        { state: 'done', text: '完成常见异常场景自检' },
        { state: 'doing', text: '整理使用文档与开箱预设' }
      ]
    }
  ];

  var lastTriggerEl = null;
  function openTileModal(idx, triggerEl) {
    var item = tileMeta[idx];
    if (!item || !tileModal) { return; }
    sound('pop');
    lastTriggerEl = triggerEl || null;
    if (modalBadge) { modalBadge.textContent = item.badge; }
    if (modalTitle) { modalTitle.textContent = item.title; }
    if (modalDesc) { modalDesc.textContent = item.desc; }
    if (modalPercent) { modalPercent.textContent = item.percent + '%'; }
    if (modalPrimaryBtn) { modalPrimaryBtn.href = item.url; }
    if (modalPrimaryText) { modalPrimaryText.textContent = item.cta; }
    if (modalProgressFill) {
      modalProgressFill.style.width = '0%';
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          modalProgressFill.style.width = item.percent + '%';
        });
      });
    }
    if (modalChecklist) {
      modalChecklist.innerHTML = item.tasks.map(function (t) {
        var mark = t.state === 'done' ? '✓' : (t.state === 'doing' ? '•' : '○');
        return '<li class="' + t.state + '"><i>' + mark + '</i><span>' + escapeHtml(t.text) + '</span></li>';
      }).join('');
    }
    tileModal.classList.add('open');
    tileModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (modalClose) { modalClose.focus(); }
  }

  function closeTileModal() {
    if (!tileModal || !tileModal.classList.contains('open')) { return; }
    tileModal.classList.remove('open');
    tileModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastTriggerEl) { lastTriggerEl.focus(); }
  }

  document.querySelectorAll('.tile[data-tile-id]').forEach(function (tile) {
    tile.addEventListener('click', function () {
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

  /* ── 11. 关于区技术栈胶囊 & 快捷彩蛋按钮 ── */
  var chipBtns = Array.prototype.slice.call(document.querySelectorAll('.chips .chip'));
  var chipNote = document.getElementById('chipNote');

  chipBtns.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var isSame = chip.classList.contains('active');
      chipBtns.forEach(function (c) { c.classList.remove('active'); });
      sound('pop');
      if (!chipNote) { return; }
      chipNote.classList.add('fading');
      window.setTimeout(function () {
        if (isSame) {
          chipNote.textContent = '点击上方技术标签，看看我常用它解决什么问题';
          chipNote.classList.remove('highlight');
        } else {
          chip.classList.add('active');
          chipNote.textContent = chip.textContent + ' — ' + (chip.getAttribute('data-tip') || '');
          chipNote.classList.add('highlight');
        }
        chipNote.classList.remove('fading');
      }, 140);
    });
  });

  /* ── 12. 趣味彩蛋：催更计数器 / 禅模式全屏时钟 / 卡片失重漂浮 ── */
  var URGE_KEY = 'toolbox_urge_count';
  function triggerUrge() {
    var cnt = 0;
    try { cnt = parseInt(localStorage.getItem(URGE_KEY) || '0', 10) || 0; } catch (_) {}
    cnt += 1;
    try { localStorage.setItem(URGE_KEY, String(cnt)); } catch (_) {}
    sound('success');
    var msgs = [
      '收到第 1 次催更！键盘已经开始冒火星了 ⌨️',
      '收到第 2 次催更！正在疯狂修最后一个边界 Bug…',
      '收到第 3 次催更！咖啡已续杯，马上写完文档 ☕',
      '已经催更 ' + cnt + ' 次啦！欢迎直接去 GitHub 提 Issue 一起折腾 🚀'
    ];
    showToast(msgs[Math.min(cnt - 1, msgs.length - 1)]);
  }

  var aboutUrgeBtn = document.getElementById('aboutUrgeBtn');
  if (aboutUrgeBtn) { aboutUrgeBtn.addEventListener('click', triggerUrge); }

  // 禅模式时钟
  var zenOverlay = document.getElementById('zenOverlay');
  var zenTime = document.getElementById('zenTime');
  var zenDate = document.getElementById('zenDate');
  var zenQuote = document.getElementById('zenQuote');
  var zenExit = document.getElementById('zenExit');
  var zenTimer = null;
  var ZEN_QUOTES = [
    '少做无意义的重复劳动，把时间留给有意思的事。',
    '好工具应该安静、克制、拿起来就顺手。',
    '慢一点打磨边界，胜过急着放出半成品。'
  ];

  function updateZenClock() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    if (zenTime) {
      zenTime.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }
    if (zenDate) {
      var days = ['日', '一', '二', '三', '四', '五', '六'];
      zenDate.textContent = d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' +
        d.getDate() + ' 日 · 星期' + days[d.getDay()];
    }
  }

  function openZenMode() {
    if (!zenOverlay) { return; }
    sound('pop');
    if (zenQuote) {
      zenQuote.textContent = ZEN_QUOTES[Math.floor(Math.random() * ZEN_QUOTES.length)];
    }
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

  // 失重漂浮彩蛋
  var gravityTimer = null;
  function triggerGravity() {
    if (reduceMotion) {
      showToast('已检测到系统“减少动态效果”，跳过失重漂浮');
      return;
    }
    sound('pop');
    document.body.classList.add('zero-gravity');
    showToast('失重模式启动 3.5 秒 — 卡片飘起来了 ✦');
    window.clearTimeout(gravityTimer);
    gravityTimer = window.setTimeout(function () {
      document.body.classList.remove('zero-gravity');
    }, 3500);
  }

  /* ── 13. 全局 ⌘K / Ctrl+K 命令面板 ── */
  var cmdPalette = document.getElementById('cmdPalette');
  var cmdInput = document.getElementById('cmdInput');
  var cmdList = document.getElementById('cmdList');
  var cmdClose = document.getElementById('cmdClose');
  var cmdTrigger = document.getElementById('cmdTrigger');
  var heroCmdBtn = document.getElementById('heroCmdBtn');
  var footCmdBtn = document.getElementById('footCmdBtn');

  function scrollToId(id) {
    var el = document.getElementById(id);
    if (el) { el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); }
  }

  function jumpToWorkbench(tabKey) {
    if (global.ToolboxWorkbench) { global.ToolboxWorkbench.switchTab(tabKey, false); }
    scrollToId('playground');
  }

  var COMMANDS = [
    {
      group: '在线工作台',
      title: '去 AI 味实时体检器',
      desc: '检测实验报告里的套话衔接与空洞大词',
      keywords: 'ai lab report 检测 去味',
      action: function () { jumpToWorkbench('ai'); }
    },
    {
      group: '在线工作台',
      title: 'Word 84 字符红线尺',
      desc: '逐行测算代码半角当量，防止粘进 Word 折行',
      keywords: 'code width 84 代码 红线 折行',
      action: function () { jumpToWorkbench('width'); }
    },
    {
      group: '在线工作台',
      title: 'ffmpeg 常用命令拼装器',
      desc: '压体积 / 转 GIF / 抽 MP3 / 无损裁剪一键生成',
      keywords: 'ffmpeg video gif mp3 视频 压缩',
      action: function () { jumpToWorkbench('ffmpeg'); }
    },
    {
      group: '氛围皮肤',
      title: '皮肤：午夜极光（默认）',
      desc: '苹果深空黑 + 冰蓝极光 + 亮色作品画廊',
      keywords: 'theme dark aurora 皮肤 暗色 默认',
      action: function () { applyTheme('aurora'); }
    },
    {
      group: '氛围皮肤',
      title: '皮肤：暖纸墨迹',
      desc: '温润米白纸张与炭墨排版，像一份排版考究的实验报告',
      keywords: 'theme light paper 皮肤 亮色 纸张 墨迹',
      action: function () { applyTheme('paper'); }
    },
    {
      group: '氛围皮肤',
      title: '皮肤：复古绿屏终端',
      desc: '经典 CRT 荧光绿极客终端质感',
      keywords: 'theme terminal green matrix hacker 皮肤 终端 绿屏',
      action: function () { applyTheme('terminal'); }
    },
    {
      group: '交互与彩蛋',
      title: '开启 / 关闭机械触感微音效',
      desc: '原生 Web Audio 合成机械轴轻响与棘轮刻度声',
      keywords: 'sound audio mute 音效 声音 机械',
      action: function () {
        if (global.ToolboxSound) {
          var on = global.ToolboxSound.toggle();
          syncSoundUI();
          showToast(on ? '机械触感音效已开启' : '机械触感音效已静音');
        }
      }
    },
    {
      group: '交互与彩蛋',
      title: '催更作者 (urge)',
      desc: '给工具箱作者递一杯虚拟冰美式并记录催更次数',
      keywords: 'urge coffee 催更 咖啡',
      action: triggerUrge
    },
    {
      group: '交互与彩蛋',
      title: '进入禅模式全屏时钟 (zen)',
      desc: '极简 Apple Standby 风格全屏专注时钟',
      keywords: 'zen clock standby 禅 时钟 专注',
      action: openZenMode
    },
    {
      group: '交互与彩蛋',
      title: '触发失重漂浮彩蛋 (gravity)',
      desc: '让页面上的卡片轻盈漂浮 3.5 秒',
      keywords: 'gravity float matrix 失重 漂浮 彩蛋',
      action: triggerGravity
    },
    {
      group: '快速跳转',
      title: '查看 cn-lab-report 改前/改后对比',
      desc: '拖动幕帘直观对比实验报告排版前后效果',
      keywords: 'flagship compare before after 对比 主打',
      action: function () { scrollToId('flagship'); }
    },
    {
      group: '快速跳转',
      title: '刷新 GitHub 实时公开动态',
      desc: '跳到 Build in Public 专区并重新拉取动态',
      keywords: 'github pulse live 动态 仓库',
      action: function () { scrollToId('pulse'); fetchGithubPulse(true); }
    },
    {
      group: '快速跳转',
      title: '访问 @JuanShogan 的 GitHub 主页',
      desc: '在新标签页打开 github.com/JuanShogan',
      keywords: 'github open repo 主页',
      action: function () { window.open('https://github.com/JuanShogan', '_blank', 'noopener'); }
    }
  ];

  var filteredCommands = COMMANDS.slice();
  var selectedCmdIdx = 0;

  function renderCmdList() {
    if (!cmdList) { return; }
    if (!filteredCommands.length) {
      cmdList.innerHTML = '<li class="cmd-empty">没有匹配到指令，试试输入 theme / ai / ffmpeg / zen</li>';
      return;
    }
    cmdList.innerHTML = filteredCommands.map(function (item, idx) {
      return (
        '<li class="cmd-item' + (idx === selectedCmdIdx ? ' active' : '') + '" role="option" data-cmd-idx="' + idx + '">' +
          '<div class="cmd-item-main">' +
            '<strong>' + escapeHtml(item.title) + '</strong>' +
            '<span>' + escapeHtml(item.desc) + '</span>' +
          '</div>' +
          '<em class="cmd-group">' + escapeHtml(item.group) + '</em>' +
        '</li>'
      );
    }).join('');
  }

  function filterCommands(q) {
    var kw = (q || '').trim().toLowerCase();
    if (!kw) {
      filteredCommands = COMMANDS.slice();
    } else {
      filteredCommands = COMMANDS.filter(function (c) {
        var hay = (c.title + ' ' + c.desc + ' ' + c.keywords + ' ' + c.group).toLowerCase();
        return hay.indexOf(kw) !== -1;
      });
    }
    selectedCmdIdx = 0;
    renderCmdList();
  }

  function openCmdPalette() {
    if (!cmdPalette) { return; }
    sound('pop');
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
    cmdInput.addEventListener('input', function () {
      filterCommands(cmdInput.value);
    });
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
        closeTileModal();
        closeZenMode();
        openCmdPalette();
      }
    } else if (e.key === 'Escape') {
      closeCmdPalette();
      closeTileModal();
      closeZenMode();
    }
  });

  /* ── 14. 滚动主循环：进度条 / 导航明暗自适应 / 滑动指示器 / 巨字微缩放 / 回顶环 ── */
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
    if (!activeLink) {
      navIndicator.classList.remove('visible');
      return;
    }
    var boxRect = navLinksBox.getBoundingClientRect();
    var linkRect = activeLink.getBoundingClientRect();
    var x = linkRect.left - boxRect.left;
    navIndicator.style.width = linkRect.width + 'px';
    navIndicator.style.transform = 'translate3d(' + x.toFixed(1) + 'px, -50%, 0)';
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

      if (scrollProgress) {
        scrollProgress.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
      }

      if (backTop) {
        backTop.classList.toggle('visible', y > 420);
        if (backTopRing) {
          backTopRing.style.strokeDashoffset = (ringCircumference * (1 - progress)).toFixed(2);
        }
      }

      if (nav) {
        nav.classList.toggle('scrolled', y > 36);
        if (currentTheme === 'paper') {
          nav.classList.add('nav-light');
        } else if (currentTheme === 'terminal') {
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
          if (r.top <= triggerY && r.bottom > 90) {
            activeLink = link;
          }
        }
      });
      navSectionLinks.forEach(function (link) {
        link.classList.toggle('active', link === activeLink);
      });
      updateNavIndicator(activeLink);

      if (!reduceMotion && scaleTargets.length) {
        var vh = window.innerHeight;
        scaleTargets.forEach(function (el) {
          if (!el.classList.contains('in')) { return; }
          var rect = el.getBoundingClientRect();
          var center = rect.top + rect.height / 2;
          var dist = Math.abs(center - vh / 2) / vh;
          var scale = Math.max(0.94, 1.03 - dist * 0.14).toFixed(3);
          el.style.transform = 'scale(' + scale + ')';
        });
      }

      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
})(window);
