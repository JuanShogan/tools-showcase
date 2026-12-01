/* ═══════════════════════════════════════════════════════════
   我的工具箱 · 交互脚本（零依赖原生 JS）
   1. 滚动渐入 + 首屏即时激活
   2. 顶部阅读进度条 + 环形回顶进度按钮
   3. 导航栏明暗分区自适应 + 滑动高亮指示器
   4. 视差微移 + 首屏巨字滚动微缩放（不与 .reveal 冲突）
   5. 鼠标聚光灯 + 3D 微倾舞台 + 磁性按钮
   6. 首屏状态终端轮播 + 开发进度可交互流水线 + 规格数字递增
   7. 作品位详情毛玻璃弹窗 + 技术栈胶囊交互说明
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ── 1. 页脚年份 ── */
  var year = document.getElementById('year');
  if (year) { year.textContent = String(new Date().getFullYear()); }

  /* ── 2. 滚动渐入 ── */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    reveals.forEach(function (el) { revealIO.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ── 3. 首屏终端轮播 & 手动切换 ── */
  var tickerEl = document.getElementById('heroTicker');
  var stageChips = Array.prototype.slice.call(document.querySelectorAll('.stage-chip'));
  var tickerMessages = [
    '正在重构核心模块，剔除多余外部依赖...',
    '正在补全 Windows 中文路径与异常边界回归测试...',
    '正在整理零门槛安装文档与常见问题说明...',
    '等待最终实机抽查，通过后第一时间开源上线...'
  ];
  var tickerIdx = 0;
  var tickerTimer = null;

  function setTicker(idx) {
    tickerIdx = idx % tickerMessages.length;
    stageChips.forEach(function (btn, i) {
      btn.classList.toggle('active', i === tickerIdx);
    });
    if (!tickerEl) { return; }
    tickerEl.classList.add('fading');
    window.setTimeout(function () {
      tickerEl.textContent = tickerMessages[tickerIdx];
      tickerEl.classList.remove('fading');
    }, 180);
  }

  function startTickerAuto() {
    if (reduceMotion || !tickerEl) { return; }
    window.clearInterval(tickerTimer);
    tickerTimer = window.setInterval(function () {
      setTicker(tickerIdx + 1);
    }, 3600);
  }

  stageChips.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = parseInt(btn.getAttribute('data-ticker-idx'), 10) || 0;
      setTicker(idx);
      startTickerAuto();
    });
  });
  startTickerAuto();

  /* ── 4. 开发进度区可交互流水线 ── */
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

  function selectPipelineStage(idx) {
    var data = pipelineStages[idx];
    if (!data) { return; }
    pipelineNodes.forEach(function (node, i) {
      node.classList.toggle('done', i < idx);
      node.classList.toggle('active', i === idx);
      node.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      var icon = node.querySelector('.node-dot i');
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
      }, 160);
    }
  }

  pipelineNodes.forEach(function (node) {
    node.addEventListener('click', function () {
      var idx = parseInt(node.getAttribute('data-stage'), 10) || 0;
      selectPipelineStage(idx);
    });
  });

  /* ── 5. 规格数字缓动递增 ── */
  var countEls = document.querySelectorAll('.count-num');
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-target'), 10) || 0;
    if (reduceMotion || target === 0) {
      el.textContent = String(target);
      return;
    }
    var duration = 1100;
    var start = null;
    function step(ts) {
      if (!start) { start = ts; }
      var p = Math.min((ts - start) / duration, 1);
      // easeOutExpo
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
    }, { threshold: 0.4 });
    countEls.forEach(function (el) { countIO.observe(el); });
  } else {
    countEls.forEach(function (el) {
      el.textContent = el.getAttribute('data-target') || '0';
    });
  }

  /* ── 6. 鼠标跟随聚光、3D 微倾与磁性按钮（仅桌面指针设备） ── */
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

    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        var rx = (-py * 5).toFixed(2);
        var ry = (px * 6).toFixed(2);
        el.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    });

    document.querySelectorAll('.magnetic').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var rect = btn.getBoundingClientRect();
        var dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        var dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
      });
      btn.addEventListener('pointerleave', function () {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* ── 7. 作品位详情毛玻璃弹窗 ── */
  var tileModal = document.getElementById('tileModal');
  var modalClose = document.getElementById('modalClose');
  var modalDone = document.getElementById('modalDone');
  var modalBadge = document.getElementById('modalBadge');
  var modalTitle = document.getElementById('modalTitle');
  var modalDesc = document.getElementById('modalDesc');
  var modalPercent = document.getElementById('modalPercent');
  var modalProgressFill = document.getElementById('modalProgressFill');
  var modalChecklist = document.getElementById('modalChecklist');

  var tileMeta = [
    {
      badge: '开发中 · 01',
      title: '作品位 01',
      percent: 65,
      desc: '媒体与日常文件处理方向的小工具，目前正在清理边缘异常与打包体积，确保开箱即用。',
      tasks: [
        { state: 'done', text: '核心处理流程与本地界面跑通' },
        { state: 'doing', text: '排查异常文件名与中文路径边界' },
        { state: 'todo', text: '补充图文上手指南与打包发布' }
      ]
    },
    {
      badge: '开发中 · 02',
      title: '作品位 02',
      percent: 50,
      desc: '轻量化桌面提醒与状态监测工具，目标是低内存占用、零打扰，值得长期挂在后台。',
      tasks: [
        { state: 'done', text: '基础轮询与系统通知能力验证' },
        { state: 'doing', text: '优化配置面板与静默模式细节' },
        { state: 'todo', text: '完成多分辨率实机验证' }
      ]
    },
    {
      badge: '开发中 · 03',
      title: '作品位 03',
      percent: 78,
      desc: '面向效率场景的快捷指令工具，功能本体已基本完成，当前重点放在文档与默认配置打磨。',
      tasks: [
        { state: 'done', text: '核心指令与快捷键链路完成' },
        { state: 'done', text: '完成主要异常场景自检' },
        { state: 'doing', text: '编写使用文档与常见问题说明' }
      ]
    },
    {
      badge: '开发中 · 04',
      title: '作品位 04',
      percent: 35,
      desc: '自动化脚本与文档生成方向的新坑，目前仍在结构打磨期；有好点子欢迎去 GitHub 交流。',
      tasks: [
        { state: 'done', text: '明确使用场景与精简依赖方案' },
        { state: 'doing', text: '编写核心模块与命令行入口' },
        { state: 'todo', text: '加入回归测试并正式开源' }
      ]
    }
  ];

  var lastTriggerEl = null;

  function openTileModal(idx, triggerEl) {
    var item = tileMeta[idx];
    if (!item || !tileModal) { return; }
    lastTriggerEl = triggerEl || null;
    if (modalBadge) { modalBadge.textContent = item.badge; }
    if (modalTitle) { modalTitle.textContent = item.title; }
    if (modalDesc) { modalDesc.textContent = item.desc; }
    if (modalPercent) { modalPercent.textContent = item.percent + '%'; }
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
        return '<li class="' + t.state + '"><i>' + mark + '</i><span>' + t.text + '</span></li>';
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
      var idx = parseInt(tile.getAttribute('data-tile-id'), 10) || 0;
      openTileModal(idx, tile);
    });
    tile.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        var idx = parseInt(tile.getAttribute('data-tile-id'), 10) || 0;
        openTileModal(idx, tile);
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
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeTileModal(); }
  });

  /* ── 8. 关于区技术栈胶囊交互说明 ── */
  var chipBtns = Array.prototype.slice.call(document.querySelectorAll('.chips .chip'));
  var chipNote = document.getElementById('chipNote');

  chipBtns.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var isSame = chip.classList.contains('active');
      chipBtns.forEach(function (c) { c.classList.remove('active'); });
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
      }, 150);
    });
  });

  /* ── 9. 滚动主循环：进度条 / 导航明暗自适应 / 滑动指示器 / 视差 / 回顶环 ── */
  var nav = document.getElementById('nav');
  var navLinksBox = document.getElementById('navLinks');
  var navIndicator = document.getElementById('navIndicator');
  var navSectionLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-links a[data-section]')
  );
  var scrollProgress = document.getElementById('scrollProgress');
  var backTop = document.getElementById('backTop');
  var backTopRing = document.getElementById('backTopRing');
  var ringCircumference = 2 * Math.PI * 17; // 106.81
  var themedSections = Array.prototype.slice.call(document.querySelectorAll('[data-nav-theme]'));
  var scaleTargets = Array.prototype.slice.call(document.querySelectorAll('[data-scroll-scale]'));

  // 视差作用在子元素（img 或 .placeholder）上，避免覆盖父容器 .reveal 的 transform
  var parallaxItems = [];
  document.querySelectorAll('[data-parallax]').forEach(function (el) {
    var target = el.querySelector('img, .placeholder');
    var factor = parseFloat(el.getAttribute('data-parallax')) || 0;
    if (target && factor !== 0) {
      parallaxItems.push({ el: el, target: target, factor: factor, hasTilt: target.hasAttribute('data-tilt') });
    }
  });

  if (backTop) {
    backTop.addEventListener('click', function () {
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
        // 检测导航栏底边紧下方所在分区的明暗主题，保证锚点跳转即刻切换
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

      // 更新导航激活态与滑动胶囊
      var activeLink = null;
      var triggerY = window.innerHeight * 0.36;
      navSectionLinks.forEach(function (link) {
        var secId = link.getAttribute('data-section');
        var sec = document.getElementById(secId);
        if (sec) {
          var r = sec.getBoundingClientRect();
          if (r.top <= triggerY && r.bottom > 100) {
            activeLink = link;
          }
        }
      });
      navSectionLinks.forEach(function (link) {
        link.classList.toggle('active', link === activeLink);
      });
      updateNavIndicator(activeLink);

      if (!reduceMotion) {
        var vh = window.innerHeight;
        parallaxItems.forEach(function (item) {
          // 鼠标正在 3D 倾斜交互时不与倾斜冲突
          if (item.hasTilt && item.target.matches(':hover')) { return; }
          var rect = item.el.getBoundingClientRect();
          if (rect.bottom < -100 || rect.top > vh + 100) { return; }
          var center = rect.top + rect.height / 2;
          var offset = (center - vh / 2) / vh;
          var shift = (-offset * item.factor * 90).toFixed(2);
          item.target.style.transform = 'translate3d(0, ' + shift + 'px, 0)';
        });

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
})();
