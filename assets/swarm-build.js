/* ═══════════════════════════════════════════════════════════
   SHOGAN LAB 精密造物所 · 多光标协同构建动画引擎（Swarm Live Builder）
   纯原生 HiDPI Canvas + 真实 DOM 节点分阶段落位：
     1. 中心光标群聚爆开 + 背景极细十字坐标点阵
     2. 每个真实组件由分配的协作光标从左上角拉出精密工业线框 + 四角句柄 + 实时 W×H 尺寸标签
     3. 全屏工程对齐吸附参考线闪烁
     4. 线框扫描填充 -> 真实前端元素咔嗒显现，选框平滑消散
     5. 底部悬浮控制胶囊（完成后自动收起，常驻入口收纳在 Ctrl+K 控制台）
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function t(key, vars) {
    return global.ToolboxI18n ? global.ToolboxI18n.t(key, vars) : key;
  }

  function sound(fn) {
    if (global.ToolboxSound && typeof global.ToolboxSound[fn] === 'function') {
      global.ToolboxSound[fn]();
    }
  }

  /* ── 按精密工业皮肤读取线框 / 吸附参考线 / 光标配色 ── */
  function getPalette() {
    var theme = document.documentElement.getAttribute('data-theme') || 'carbon';
    if (theme === 'braun') {
      return {
        blue: '#e04400',
        blueSoft: 'rgba(224, 68, 0, 0.10)',
        blueLine: 'rgba(224, 68, 0, 0.36)',
        red: 'rgba(21, 22, 24, 0.45)',
        cross: 'rgba(21, 22, 24, 0.22)',
        cursorFill: '#151618',
        cursorStroke: '#faf9f6',
        pillBg: '#e04400',
        pillText: '#ffffff',
        trail: 'rgba(224, 68, 0, 0.24)'
      };
    }
    if (theme === 'oscillo') {
      return {
        blue: '#2ee59d',
        blueSoft: 'rgba(46, 229, 157, 0.11)',
        blueLine: 'rgba(46, 229, 157, 0.34)',
        red: 'rgba(245, 196, 61, 0.72)',
        cross: 'rgba(46, 229, 157, 0.24)',
        cursorFill: '#07140e',
        cursorStroke: '#6ef5bf',
        pillBg: '#14b875',
        pillText: '#04120a',
        trail: 'rgba(46, 229, 157, 0.26)'
      };
    }
    return {
      blue: '#ff5514',
      blueSoft: 'rgba(255, 79, 0, 0.11)',
      blueLine: 'rgba(255, 95, 28, 0.4)',
      red: 'rgba(242, 241, 237, 0.52)',
      cross: 'rgba(242, 241, 237, 0.2)',
      cursorFill: '#131518',
      cursorStroke: '#f2f1ed',
      pillBg: '#ff4f00',
      pillText: '#ffffff',
      trail: 'rgba(255, 107, 38, 0.24)'
    };
  }

  var AGENT_DOTS = ['#ff4f00', '#ff944d', '#f5b82e', '#22c55e', '#e5e7eb', '#ff6b26'];

  /* ── 收集要逐一构建的真实 DOM 区块（按从上到下编排） ── */
  var TARGET_SELECTORS = [
    '.nav-in',
    '.hero-head .eyebrow',
    '.hero-title',
    '.hero-head .lede',
    '.hero-head .cta-row',
    '.hero-telemetry',
    '.workbench',
    '#flagship .eyebrow',
    '#flagship .giant',
    '#flagship .tagline',
    '#flagship .body-text',
    '#flagship .cta-row',
    '.compare-toolbar',
    '.compare-curtain',
    '.spec-card',
    '#works .eyebrow',
    '#works .section-title',
    '#works .section-sub',
    '.tile',
    '#pulse .eyebrow',
    '#pulse .section-title',
    '#pulse .pulse-panel',
    '.pipeline-stage',
    '#about .eyebrow',
    '#about .section-title',
    '#about .body-text',
    '#about .chips',
    '#about .about-extras',
    '.foot-cols',
    '.legal'
  ];

  function collectTargets() {
    var list = [];
    var seen = new Set();
    TARGET_SELECTORS.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (!seen.has(el)) {
          seen.add(el);
          list.push(el);
        }
      });
    });
    // 按文档纵坐标排序，保证从上往下自然展开
    list.sort(function (a, b) {
      var ra = a.getBoundingClientRect().top + window.scrollY;
      var rb = b.getBoundingClientRect().top + window.scrollY;
      return ra - rb;
    });
    return list;
  }

  /* ── Canvas 叠层与 HUD DOM 引用 ── */
  var canvas = null;
  var ctx = null;
  var hud = null;
  var hudCount = null;
  var hudStatusText = null;
  var hudAutoBtn = null;
  var hudSpeedBtn = null;
  var hudFinishBtn = null;
  var hudReplayBtn = null;
  var hudCloseBtn = null;

  function ensureOverlay() {
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'swarmCanvas';
      canvas.className = 'swarm-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
      ctx = canvas.getContext('2d');
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas, { passive: true });
    }
    hud = document.getElementById('swarmHud');
    hudCount = document.getElementById('swarmAgentCount');
    hudStatusText = document.getElementById('swarmStatusText');
    hudAutoBtn = document.getElementById('swarmAutoBtn');
    hudSpeedBtn = document.getElementById('swarmSpeedBtn');
    hudFinishBtn = document.getElementById('swarmFinishBtn');
    hudReplayBtn = document.getElementById('swarmReplayBtn');
    hudCloseBtn = document.getElementById('swarmCloseBtn');
  }

  var viewW = window.innerWidth;
  var viewH = window.innerHeight;
  function resizeCanvas() {
    if (!canvas || !ctx) { return; }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    canvas.style.width = viewW + 'px';
    canvas.style.height = viewH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ── 缓动函数 ── */
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function clamp01(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }

  /* ── 状态变量 ── */
  var state = {
    running: false,
    finished: false,
    autoScroll: true,
    speed: 1,
    rafId: 0,
    lastTs: 0,
    elapsed: 0,
    introDur: 0.72,
    scrollTargetY: 0,
    userInteractedScroll: false,
    targets: [],    // { el, status: 'pending'|'active'|'done', phaseT, drawDur, wireDur, fadeDur, agentIdx, helperIdx, clickRipple }
    agents: [],     // { x, y, sx, sy, tx, ty, cx, cy, t, dur, trail: [], role: 'idle'|'work', task, color, angle, clickPulse }
    guides: [],     // { type: 'v'|'h', pos, color: 'red'|'blue', life, maxLife }
    crosses: [],    // 开场背景十字标记
    scatterT: 0
  };

  function revealElementDeep(el) {
    el.classList.remove('swarm-pending');
    el.classList.add('swarm-built');
    if (el.classList.contains('reveal')) {
      el.classList.add('in');
    }
    el.querySelectorAll('.reveal').forEach(function (child) {
      child.classList.add('in');
    });
  }

  function createAgents() {
    var isMobile = viewW < 680;
    var count = isMobile ? 10 : 18;
    var cx = viewW * 0.5;
    var cy = viewH * 0.45;
    var agents = [];
    for (var i = 0; i < count; i++) {
      var a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      var rad = 18 + Math.random() * 54;
      var x = cx + Math.cos(a) * rad;
      var y = cy + Math.sin(a) * rad;
      agents.push({
        id: i,
        x: x,
        y: y,
        sx: x,
        sy: y,
        tx: x + Math.cos(a) * (140 + Math.random() * 240),
        ty: y + Math.sin(a) * (110 + Math.random() * 190),
        cx: x,
        cy: y,
        t: 0,
        dur: 0.5 + Math.random() * 0.3,
        trail: [],
        busy: false,
        color: AGENT_DOTS[i % AGENT_DOTS.length],
        angle: 0,
        clickPulse: 0
      });
    }
    if (hudCount) { hudCount.textContent = String(count); }
    return agents;
  }

  function createCrosses() {
    var arr = [];
    var cols = Math.max(5, Math.floor(viewW / 180));
    var rows = Math.max(4, Math.floor(viewH / 160));
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        arr.push({
          x: (c + 0.35 + Math.random() * 0.35) * (viewW / cols),
          y: (r + 0.35 + Math.random() * 0.35) * (viewH / rows),
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    return arr;
  }

  function moveAgent(ag, tx, ty, dur) {
    ag.sx = ag.x;
    ag.sy = ag.y;
    ag.tx = tx;
    ag.ty = ty;
    // 二次贝塞尔弧线控制点，让光标移动带轻微曲线灵动感
    var mx = (ag.sx + tx) * 0.5;
    var my = (ag.sy + ty) * 0.5;
    var dx = tx - ag.sx;
    var dy = ty - ag.sy;
    var bend = (Math.random() - 0.5) * 0.34;
    ag.cx = mx - dy * bend;
    ag.cy = my + dx * bend;
    ag.t = 0;
    ag.dur = Math.max(0.14, dur);
  }

  function pushGuide(type, pos, color, dur) {
    state.guides.push({
      type: type,
      pos: pos,
      color: color,
      life: dur || 0.72,
      maxLife: dur || 0.72
    });
    if (state.guides.length > 18) {
      state.guides.shift();
    }
  }

  function pickIdleAgent() {
    for (var i = 0; i < state.agents.length; i++) {
      if (!state.agents[i].busy) { return state.agents[i]; }
    }
    return null;
  }

  var stateListeners = [];
  function notifyState() {
    updateHudLabels();
    var snap = getSnapshot();
    stateListeners.forEach(function (fn) {
      try { fn(snap); } catch (_) {}
    });
  }

  function getSnapshot() {
    return {
      running: state.running,
      finished: state.finished,
      autoScroll: state.autoScroll,
      speed: state.speed,
      agentCount: state.agents.length || (viewW < 680 ? 10 : 18)
    };
  }

  var hideHudTimer = 0;

  /* ── 启动构建动画 ── */
  function startBuild(opts) {
    opts = opts || {};
    ensureOverlay();
    window.clearTimeout(hideHudTimer);

    if (reduceMotion && !opts.force) {
      finishImmediately(true);
      return;
    }

    stopLoop();
    state.running = true;
    state.finished = false;
    state.elapsed = 0;
    state.scatterT = 0;
    state.userInteractedScroll = false;
    state.guides = [];

    // 回到页面顶部开始总览式构建（临时关闭 CSS smooth-scroll 防止逐帧滚屏抖动）
    document.documentElement.classList.add('swarm-scrolling');
    window.scrollTo({ top: 0, behavior: 'instant' });
    state.scrollTargetY = 0;

    document.body.classList.add('swarm-active');
    canvas.classList.add('active');

    var els = collectTargets();
    state.targets = els.map(function (el) {
      el.classList.remove('swarm-built');
      el.classList.add('swarm-pending');
      return {
        el: el,
        status: 'pending',   // pending -> fly -> draw -> wire -> done
        phaseT: 0,
        flyDur: 0.24 + Math.random() * 0.12,
        drawDur: 0.34 + Math.random() * 0.14,
        wireDur: 0.2 + Math.random() * 0.08,
        fadeT: 0,
        fadeDur: 0.42,
        agent: null,
        helper: null
      };
    });

    state.agents = createAgents();
    state.crosses = createCrosses();

    if (hud) {
      hud.classList.add('visible');
      hud.classList.remove('is-done');
    }
    notifyState();

    state.lastTs = performance.now();
    state.rafId = window.requestAnimationFrame(tick);
  }

  function finishImmediately(skipScrollTop) {
    stopLoop();
    window.clearTimeout(hideHudTimer);
    state.running = false;
    state.finished = true;
    state.guides = [];

    collectTargets().forEach(function (el) {
      revealElementDeep(el);
    });
    document.body.classList.remove('swarm-active');
    document.documentElement.classList.remove('swarm-scrolling');

    if (ctx && canvas) {
      ctx.clearRect(0, 0, viewW, viewH);
      canvas.classList.remove('active');
    }
    if (hud) {
      hud.classList.remove('visible', 'is-done');
    }
    notifyState();
    if (!skipScrollTop && window.scrollY > 120) {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  function stopLoop() {
    if (state.rafId) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
  }

  /* ── 绘制单个 macOS 风格箭头光标 ── */
  function drawCursor(ag, pal, alpha) {
    // 运动尾迹
    if (ag.trail.length > 1) {
      ctx.save();
      for (var i = 1; i < ag.trail.length; i++) {
        var p0 = ag.trail[i - 1];
        var p1 = ag.trail[i];
        var ratio = i / ag.trail.length;
        ctx.strokeStyle = pal.trail;
        ctx.globalAlpha = ratio * 0.45 * alpha;
        ctx.lineWidth = ratio * 2;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 点击波纹
    if (ag.clickPulse > 0) {
      var rp = 1 - ag.clickPulse;
      ctx.save();
      ctx.strokeStyle = pal.blue;
      ctx.globalAlpha = ag.clickPulse * 0.75 * alpha;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ag.x, ag.y, 4 + rp * 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(ag.x, ag.y);
    ctx.rotate(ag.angle);
    ctx.globalAlpha = alpha;

    // 箭头路径（尖端在 0,0）
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 16);
    ctx.lineTo(4.2, 12.2);
    ctx.lineTo(7.4, 18.2);
    ctx.lineTo(10, 16.8);
    ctx.lineTo(6.8, 11);
    ctx.lineTo(12, 10.8);
    ctx.closePath();

    ctx.fillStyle = pal.cursorFill;
    ctx.fill();
    ctx.lineWidth = 1.35;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = pal.cursorStroke;
    ctx.stroke();

    // 光标尾部的极小协同色点
    ctx.beginPath();
    ctx.arc(11.5, 16.5, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = ag.color;
    ctx.fill();

    ctx.restore();
  }

  /* ── 绘制 Figma 蓝色线框 + 四角手柄 + 底部像素尺寸胶囊 ── */
  function drawWireBox(x, y, w, h, pal, alpha, fillAlpha, showScan, scanP) {
    if (w < 2 || h < 2 || alpha <= 0.01) { return; }
    ctx.save();
    ctx.globalAlpha = alpha;

    // 内部淡蓝填充
    if (fillAlpha > 0) {
      ctx.fillStyle = pal.blueSoft;
      ctx.globalAlpha = alpha * fillAlpha;
      ctx.fillRect(x, y, w, h);
    }

    // 扫描光泽条
    if (showScan && h > 20) {
      var sy = y + h * scanP;
      var grad = ctx.createLinearGradient(x, sy - 16, x, sy + 16);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.5, pal.blueSoft);
      grad.addColorStop(1, 'transparent');
      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = grad;
      ctx.fillRect(x, Math.max(y, sy - 16), w, Math.min(32, y + h - Math.max(y, sy - 16)));
    }

    // 1px 主选框
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = pal.blue;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w), Math.round(h));

    // 4 个角手柄（Figma 风格小白框+蓝描边）
    var hs = 5;
    var corners = [
      [x, y], [x + w, y], [x, y + h], [x + w, y + h]
    ];
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = pal.blue;
    ctx.lineWidth = 1.1;
    for (var i = 0; i < 4; i++) {
      ctx.fillRect(corners[i][0] - hs / 2, corners[i][1] - hs / 2, hs, hs);
      ctx.strokeRect(corners[i][0] - hs / 2, corners[i][1] - hs / 2, hs, hs);
    }

    // 底部实时像素尺寸标签（如 482 × 168）
    var label = Math.round(w) + ' × ' + Math.round(h);
    ctx.font = '600 10px "SF Mono", Consolas, ui-monospace, monospace';
    var tw = ctx.measureText(label).width;
    var pw = tw + 12;
    var ph = 17;
    var px = Math.min(Math.max(x + w / 2 - pw / 2, 6), viewW - pw - 6);
    var py = y + h + 6;
    if (py + ph > viewH - 64) { py = Math.max(6, y - ph - 6); }

    ctx.fillStyle = pal.pillBg;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(px, py, pw, ph, 4);
    } else {
      ctx.rect(px, py, pw, ph);
    }
    ctx.fill();

    ctx.fillStyle = pal.pillText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + pw / 2, py + ph / 2 + 0.5);

    ctx.restore();
  }

  /* ── 主动画循环 ── */
  function tick(now) {
    if (!state.running) { return; }
    var rawDt = Math.min((now - state.lastTs) / 1000, 0.05);
    state.lastTs = now;
    var dt = rawDt * state.speed;
    state.elapsed += dt;

    var pal = getPalette();
    ctx.clearRect(0, 0, viewW, viewH);

    // 1. 背景极细十字点阵（开场明显，完成后渐隐）
    var pendingCount = 0;
    var activeCount = 0;
    for (var k = 0; k < state.targets.length; k++) {
      if (state.targets[k].status === 'pending') { pendingCount++; }
      else if (state.targets[k].status !== 'done') { activeCount++; }
    }
    var allBuilt = pendingCount === 0 && activeCount === 0;

    var crossAlpha = allBuilt ? Math.max(0, 1 - state.scatterT * 1.4) : 0.75;
    if (crossAlpha > 0.01) {
      ctx.save();
      ctx.strokeStyle = pal.cross;
      ctx.lineWidth = 1;
      for (var ci = 0; ci < state.crosses.length; ci++) {
        var cr = state.crosses[ci];
        var pulse = 0.45 + 0.55 * Math.sin(state.elapsed * 2.4 + cr.phase);
        ctx.globalAlpha = crossAlpha * pulse * 0.7;
        ctx.beginPath();
        ctx.moveTo(cr.x - 4, cr.y);
        ctx.lineTo(cr.x + 4, cr.y);
        ctx.moveTo(cr.x, cr.y - 4);
        ctx.lineTo(cr.x, cr.y + 4);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. 开场后调度任务：优先给当前视口内的待建元素派发光标，同时控制自动平滑滚动
    if (state.elapsed >= state.introDur && !allBuilt) {
      var maxConcurrent = viewW < 680 ? 3 : 5;
      var firstPending = null;

      for (var ti = 0; ti < state.targets.length; ti++) {
        var tk = state.targets[ti];
        if (tk.status !== 'pending') { continue; }
        if (!firstPending) { firstPending = tk; }

        if (activeCount >= maxConcurrent) { break; }
        var rect = tk.el.getBoundingClientRect();
        // 元素已在视口（或紧邻下方 160px）时立即派工
        if (rect.top < viewH + 140 && rect.bottom > -120) {
          var ag = pickIdleAgent();
          if (!ag) { break; }
          ag.busy = true;
          tk.agent = ag;
          tk.status = 'fly';
          tk.phaseT = 0;
          moveAgent(ag, Math.max(12, rect.left + 6), Math.max(12, rect.top + 6), tk.flyDur);

          // 偶尔再派一个协同光标去点击右下区域
          var helper = pickIdleAgent();
          if (helper && rect.width > 240) {
            helper.busy = true;
            tk.helper = helper;
            moveAgent(helper, rect.left + rect.width * 0.72, rect.top + rect.height * 0.55, tk.flyDur + tk.drawDur * 0.7);
          }

          activeCount++;
        }
      }

      // 自动跟随滚动：如果还有未建元素在视口下方，丝滑推进滚动条（就像视频 00:05~00:16）
      if (state.autoScroll && !state.userInteractedScroll && firstPending) {
        var fpRect = firstPending.el.getBoundingClientRect();
        var maxScroll = Math.max(0, document.documentElement.scrollHeight - viewH);
        if (fpRect.top > viewH * 0.58) {
          var desiredY = Math.min(maxScroll, window.scrollY + fpRect.top - viewH * 0.34);
          if (desiredY > state.scrollTargetY) { state.scrollTargetY = desiredY; }
        }
        var curY = window.scrollY;
        var diffY = state.scrollTargetY - curY;
        if (Math.abs(diffY) > 0.8) {
          var stepY = Math.min(Math.abs(diffY), (260 + Math.abs(diffY) * 1.6) * dt) * (diffY > 0 ? 1 : -1);
          window.scrollTo({ top: curY + stepY, behavior: 'instant' });
        }
      }
    }

    // 3. 更新并绘制所有参考吸附线（红线 / 蓝线）
    for (var gi = state.guides.length - 1; gi >= 0; gi--) {
      var g = state.guides[gi];
      g.life -= dt;
      if (g.life <= 0) {
        state.guides.splice(gi, 1);
        continue;
      }
      var ga = clamp01(g.life / g.maxLife);
      ctx.save();
      ctx.strokeStyle = g.color === 'red' ? pal.red : pal.blueLine;
      ctx.lineWidth = 1;
      ctx.globalAlpha = ga * (g.color === 'red' ? 0.88 : 0.72);
      ctx.beginPath();
      if (g.type === 'v') {
        var vx = Math.round(g.pos) + 0.5;
        ctx.moveTo(vx, 0);
        ctx.lineTo(vx, viewH);
      } else {
        var hy = Math.round(g.pos) + 0.5;
        ctx.moveTo(0, hy);
        ctx.lineTo(viewW, hy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4. 更新每个构建任务并画线框
    for (var i = 0; i < state.targets.length; i++) {
      var task = state.targets[i];
      if (task.status === 'pending') { continue; }

      var r = task.el.getBoundingClientRect();
      var onScreen = r.bottom > -80 && r.top < viewH + 80;

      if (task.status === 'fly') {
        task.phaseT += dt;
        if (task.phaseT >= task.flyDur) {
          task.status = 'draw';
          task.phaseT = 0;
          if (task.agent) { task.agent.clickPulse = 1; }
          if (onScreen) {
            pushGuide('v', r.left, 'blue', 0.65);
            pushGuide('h', r.top, 'blue', 0.65);
            if (Math.random() < 0.65) {
              pushGuide('v', r.left + r.width / 2, 'red', 0.78);
            }
          }
          sound('tick');
        }
      } else if (task.status === 'draw') {
        task.phaseT += dt;
        var pDraw = easeOutCubic(clamp01(task.phaseT / task.drawDur));
        var bw = Math.max(8, r.width * pDraw);
        var bh = Math.max(8, r.height * pDraw);

        if (task.agent) {
          task.agent.x = r.left + bw;
          task.agent.y = r.top + bh;
          task.agent.angle = 0.08;
        }
        if (onScreen) {
          drawWireBox(r.left, r.top, bw, bh, pal, 0.95, 0.55, false, 0);
        }

        if (task.phaseT >= task.drawDur) {
          task.status = 'wire';
          task.phaseT = 0;
          if (task.agent) { task.agent.clickPulse = 1; }
          if (task.helper) { task.helper.clickPulse = 1; }
          if (onScreen) {
            pushGuide('v', r.right, 'blue', 0.55);
            pushGuide('h', r.bottom, 'red', 0.62);
          }
          sound('click');
        }
      } else if (task.status === 'wire') {
        task.phaseT += dt;
        var pWire = clamp01(task.phaseT / task.wireDur);
        if (onScreen) {
          drawWireBox(r.left, r.top, r.width, r.height, pal, 1, 0.85, true, pWire);
        }
        if (task.phaseT >= task.wireDur) {
          // 真实 DOM 元素落位显现！
          revealElementDeep(task.el);
          task.status = 'done';
          task.fadeT = 0;
          if (task.agent) { task.agent.busy = false; task.agent = null; }
          if (task.helper) { task.helper.busy = false; task.helper = null; }
        }
      } else if (task.status === 'done' && task.fadeT < task.fadeDur) {
        task.fadeT += dt;
        var fa = 1 - easeOutCubic(clamp01(task.fadeT / task.fadeDur));
        if (onScreen && fa > 0.02) {
          drawWireBox(r.left, r.top, r.width, r.height, pal, fa * 0.78, fa * 0.25, false, 0);
        }
      }
    }

    // 5. 更新所有协作光标位置并绘制
    var cursorGlobalAlpha = 1;
    if (allBuilt) {
      state.scatterT += dt;
      cursorGlobalAlpha = clamp01(1 - state.scatterT / 0.95);
    }

    for (var ai = 0; ai < state.agents.length; ai++) {
      var ag = state.agents[ai];
      if (ag.clickPulse > 0) {
        ag.clickPulse = Math.max(0, ag.clickPulse - dt * 3.2);
      }

      // 空闲光标持续在画布里平滑穿梭，营造蜂群协作生命感
      if (!ag.busy) {
        ag.t += dt / ag.dur;
        if (ag.t >= 1) {
          if (allBuilt) {
            // 全部构建完成后向外优雅散场
            var ang = Math.atan2(ag.y - viewH * 0.5, ag.x - viewW * 0.5);
            moveAgent(ag, ag.x + Math.cos(ang) * 320, ag.y + Math.sin(ang) * 260, 0.85);
          } else {
            var nx = 40 + Math.random() * (viewW - 80);
            var ny = 60 + Math.random() * (viewH - 130);
            moveAgent(ag, nx, ny, 0.55 + Math.random() * 0.65);
          }
        }
      }

      // fly 阶段或空闲阶段走贝塞尔路径
      var inDrawDrag = ag.busy && state.targets.some(function (tk) {
        return tk.agent === ag && tk.status === 'draw';
      });
      if (!inDrawDrag) {
        if (ag.busy) {
          ag.t = Math.min(1, ag.t + dt / ag.dur);
        }
        var u = easeInOutCubic(clamp01(ag.t));
        var inv = 1 - u;
        var prevX = ag.x;
        var prevY = ag.y;
        ag.x = inv * inv * ag.sx + 2 * inv * u * ag.cx + u * u * ag.tx;
        ag.y = inv * inv * ag.sy + 2 * inv * u * ag.cy + u * u * ag.ty;
        var vx = ag.x - prevX;
        ag.angle = Math.max(-0.22, Math.min(0.22, vx * 0.015));
      }

      ag.trail.push({ x: ag.x, y: ag.y });
      if (ag.trail.length > 7) { ag.trail.shift(); }

      if (cursorGlobalAlpha > 0.02) {
        drawCursor(ag, pal, cursorGlobalAlpha);
      }
    }

    // 6. 全部完成并散场后自动收尾：平滑回顶 + 渐隐底部 HUD（后续入口收纳在 Ctrl+K 面板）
    if (allBuilt && state.scatterT >= 1.0) {
      state.running = false;
      state.finished = true;
      document.body.classList.remove('swarm-active');
      document.documentElement.classList.remove('swarm-scrolling');
      ctx.clearRect(0, 0, viewW, viewH);
      canvas.classList.remove('active');
      if (hud) { hud.classList.add('is-done'); }
      sound('success');
      notifyState();

      // 构建完成后回到页面最顶部
      window.requestAnimationFrame(function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });

      // 短暂展示完成提示后自动收起底部悬浮条，保持画布纯净
      hideHudTimer = window.setTimeout(function () {
        if (hud && !state.running) {
          hud.classList.remove('visible', 'is-done');
        }
      }, 900);
      return;
    }

    state.rafId = window.requestAnimationFrame(tick);
  }

  /* ── 用户主动滚轮/触摸时，礼貌暂停 Auto-scroll 不抢滚动条 ── */
  function onUserScrollIntent() {
    if (state.running && state.autoScroll && !state.userInteractedScroll) {
      state.userInteractedScroll = true;
      state.autoScroll = false;
      notifyState();
    }
  }
  window.addEventListener('wheel', onUserScrollIntent, { passive: true });
  window.addEventListener('touchstart', onUserScrollIntent, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.running && !document.body.classList.contains('modal-open')) {
      finishImmediately(true);
    }
  });

  function toggleAutoScroll() {
    state.autoScroll = !state.autoScroll;
    state.userInteractedScroll = false;
    if (state.autoScroll) { state.scrollTargetY = window.scrollY; }
    notifyState();
    return state.autoScroll;
  }

  function toggleSpeed() {
    state.speed = state.speed === 1 ? 2 : 1;
    notifyState();
    return state.speed;
  }

  /* ── 底部悬浮 HUD 按钮绑定 ── */
  function updateHudLabels() {
    if (!hud) { return; }
    if (hudStatusText) {
      hudStatusText.textContent = state.running
        ? t('swarm.building')
        : t('swarm.complete');
    }
    if (hudAutoBtn) {
      hudAutoBtn.classList.toggle('active', state.autoScroll);
      hudAutoBtn.textContent = t('swarm.autoScroll');
    }
    if (hudSpeedBtn) {
      hudSpeedBtn.textContent = state.speed + 'x';
    }
    if (hudFinishBtn) {
      hudFinishBtn.textContent = t('swarm.finish');
      hudFinishBtn.hidden = !state.running;
    }
    if (hudReplayBtn) {
      hudReplayBtn.textContent = t('swarm.replay');
    }
  }

  function bindHud() {
    ensureOverlay();
    if (hudAutoBtn) {
      hudAutoBtn.addEventListener('click', function () {
        sound('click');
        toggleAutoScroll();
      });
    }
    if (hudSpeedBtn) {
      hudSpeedBtn.addEventListener('click', function () {
        sound('click');
        toggleSpeed();
      });
    }
    if (hudFinishBtn) {
      hudFinishBtn.addEventListener('click', function () {
        sound('click');
        finishImmediately(false);
      });
    }
    if (hudReplayBtn) {
      hudReplayBtn.addEventListener('click', function () {
        sound('pop');
        state.autoScroll = true;
        startBuild({ force: true });
      });
    }
    if (hudCloseBtn) {
      hudCloseBtn.addEventListener('click', function () {
        sound('click');
        if (state.running) { finishImmediately(true); }
        else if (hud) { hud.classList.remove('visible', 'is-done'); }
      });
    }
  }

  if (global.ToolboxI18n) {
    global.ToolboxI18n.onChange(notifyState);
  }

  // 暴露控制接口（给 Ctrl+K 命令面板、关于区按钮调用）
  global.ToolboxSwarm = {
    start: function (opts) { startBuild(opts || { force: true }); },
    finish: function (skipTop) { finishImmediately(Boolean(skipTop)); },
    isRunning: function () { return state.running; },
    getState: getSnapshot,
    toggleAutoScroll: toggleAutoScroll,
    toggleSpeed: toggleSpeed,
    onStateChange: function (fn) {
      if (typeof fn === 'function') { stateListeners.push(fn); }
    }
  };

  // 页面就绪后启动首次多光标构建首秀
  function boot() {
    bindHud();
    if (!reduceMotion) {
      // 轻微延迟一帧确保排版布局就绪
      window.requestAnimationFrame(function () {
        startBuild({ force: false });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
