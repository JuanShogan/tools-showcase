/* ═══════════════════════════════════════════════════════════
   SHOGAN LAB · 艺术电影级分层交互引擎（Art Cinema Prologue v2）
   零依赖纯原生 HiDPI Canvas + 多层 2.5D 油画编排 + 银版蚀刻双轨：
     0. Act 0: 黄金螺旋暗幕 -> 胶片过曝灼烧过渡显影（支持跳过/重播）
     1. Act 1: 《造物之触》真分层活画——双人物随滚动飞近触指 + 滑板 360° 3D 翻转落地
        + 信号橙键盘脉冲 + 触指电弧与等离子星芒（支持点击滑板 Ollie 翻板彩蛋）
     2. Transition: 双向滚动驱动「古典银版蚀刻线稿环带 + 460 粒子星空星云传送门」
     3. Act 2: 《星夜造物者》真分层活画——旋转梵高星海 + 景深穿插上滑大标题
        + 肖像近景后拉 + 黄铜浑天仪升起律动 + 银色笔记本底边滑入 + 样张卡浮出
     4. Torn Paper: 多层撕裂纸纤维视差覆画 + 宣言样张卡滚动聚合
   完全兼容 file:// 双击离线运行（零 getImageData 跨域污染）。
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function easeOutBack(x) {
    var c1 = 1.35;
    var c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  /* ── 有机边缘扰动函数（模拟真实胶片灼烧 & 星空裂口，非呆板正圆） ── */
  function organicRadius(angle, baseR, jitter, seed) {
    var n =
      Math.sin(angle * 3 + seed) * 0.40 +
      Math.cos(angle * 5 - seed * 1.35) * 0.28 +
      Math.sin(angle * 8 + seed * 2.15) * 0.19 +
      Math.cos(angle * 13 - seed * 0.72) * 0.13;
    return Math.max(0, baseR * (1 + n * jitter));
  }

  function traceOrganicBlob(ctx, cx, cy, baseR, jitter, seed, steps) {
    var count = steps || 76;
    ctx.beginPath();
    for (var i = 0; i <= count; i++) {
      var a = (Math.PI * 2 * i) / count;
      var r = organicRadius(a, baseR, jitter, seed);
      var x = cx + Math.cos(a) * r;
      var y = cy + Math.sin(a) * r;
      if (i === 0) { ctx.moveTo(x, y); }
      else { ctx.lineTo(x, y); }
    }
    ctx.closePath();
  }

  /* ── DOM 引用 ── */
  var introCanvas = document.getElementById('artIntroCanvas');
  var introWrap = document.getElementById('artIntroOverlay');
  var introSkip = document.getElementById('artIntroSkip');

  var prologue = document.getElementById('artPrologue');
  var p1Wrap = document.getElementById('artP1Wrap');
  var p1SkyWrap = document.getElementById('artP1SkyWrap');
  var p1Left = document.getElementById('artP1Left');
  var p1Right = document.getElementById('artP1Right');
  var p1Board = document.getElementById('artP1Board');
  var p1BoardInner = document.getElementById('artP1BoardInner');
  var p1BoardShadow = document.getElementById('artP1BoardShadow');

  var p1EtchWrap = document.getElementById('artP1EtchWrap');
  var p1EtchSkyWrap = document.getElementById('artP1EtchSkyWrap');
  var p1EtchLeft = document.getElementById('artP1EtchLeft');
  var p1EtchRight = document.getElementById('artP1EtchRight');
  var p1EtchBoard = document.getElementById('artP1EtchBoard');
  var p1EtchBoardInner = document.getElementById('artP1EtchBoardInner');

  var p2Wrap = document.getElementById('artP2Wrap');
  var p2CosmosWrap = document.getElementById('artP2CosmosWrap');
  var p2Artisan = document.getElementById('artP2Artisan');
  var p2ArtisanRim = document.getElementById('artArtisanRim');
  var p2Armillary = document.getElementById('artP2Armillary');
  var p2Laptop = document.getElementById('artP2Laptop');
  var p2LaptopGlow = document.getElementById('artLaptopGlow');

  var portalCanvas = document.getElementById('artPortalCanvas');
  var artSpark = document.getElementById('artSpark');
  var artOverlay1 = document.getElementById('artOverlay1');
  var artOverlay2 = document.getElementById('artOverlay2');
  var artP2Head = document.getElementById('artP2Head');
  var artSpecimen = document.getElementById('artSpecimen');
  var artScrollHint = document.getElementById('artScrollHint');
  var artRailFill = document.getElementById('artRailFill');
  var artChapterDots = Array.prototype.slice.call(document.querySelectorAll('.art-rail-item[data-art-jump]'));
  var tornSeams = Array.prototype.slice.call(document.querySelectorAll('.torn-paper-seam'));
  var manifestoSec = document.getElementById('artManifesto');
  var manifestoCards = manifestoSec
    ? Array.prototype.slice.call(manifestoSec.querySelectorAll('.m-card'))
    : [];

  if (!prologue) { return; }

  function playClickSfx(type) {
    try {
      if (global.ToolboxSound && typeof global.ToolboxSound.play === 'function') {
        global.ToolboxSound.play(type || 'click');
      }
    } catch (_) {}
  }

  /* ═══════════════════════════════════════════════════════════
     1. Act 0：黄金螺旋暗幕 -> 胶片过曝灼烧过渡转场
     ═══════════════════════════════════════════════════════════ */
  var introCtx = introCanvas ? introCanvas.getContext('2d') : null;
  var introRaf = 0;
  var introActive = false;

  var burnSparks = [];
  for (var bs = 0; bs < 68; bs++) {
    burnSparks.push({
      angle: Math.random() * Math.PI * 2,
      offset: (Math.random() - 0.5) * 0.22,
      size: 1.1 + Math.random() * 2.9,
      twinkle: Math.random() * Math.PI * 2
    });
  }

  function resizeIntroCanvas() {
    if (!introCanvas || !introCtx) { return; }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth;
    var h = window.innerHeight;
    introCanvas.width = Math.round(w * dpr);
    introCanvas.height = Math.round(h * dpr);
    introCanvas.style.width = w + 'px';
    introCanvas.style.height = h + 'px';
    introCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawGoldenSpiral(ctx, w, h, alpha, rot) {
    if (alpha <= 0.01) { return; }
    ctx.save();
    ctx.strokeStyle = 'rgba(242, 236, 224, ' + (alpha * 0.22).toFixed(3) + ')';
    ctx.lineWidth = 0.85;
    var cx = w * 0.5;
    var cy = h * 0.5;
    var unit = Math.min(w, h) * 0.28;

    var gw = unit * 1.618;
    var gh = unit;
    ctx.strokeRect(cx - gw * 0.5, cy - gh * 0.5, gw, gh);
    ctx.beginPath();
    ctx.moveTo(cx - gw * 0.5 + gh, cy - gh * 0.5);
    ctx.lineTo(cx - gw * 0.5 + gh, cy + gh * 0.5);
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(255, 225, 185, ' + (alpha * 0.36).toFixed(3) + ')';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    var maxTheta = Math.PI * 4.4;
    for (var i = 0; i <= 140; i++) {
      var th = (maxTheta * i) / 140;
      var rad = 3.2 * Math.exp(0.30635 * th);
      var x = Math.cos(th) * rad;
      var y = Math.sin(th) * rad;
      if (i === 0) { ctx.moveTo(x, y); }
      else { ctx.lineTo(x, y); }
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, ' + (alpha * 0.1).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(0, 0, unit * 0.62, 0, Math.PI * 2);
    ctx.arc(0, 0, unit * 1.0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function finishIntro() {
    introActive = false;
    if (introRaf) { window.cancelAnimationFrame(introRaf); introRaf = 0; }
    if (introWrap) {
      introWrap.classList.remove('active');
      introWrap.setAttribute('aria-hidden', 'true');
    }
    if (p1Wrap) { p1Wrap.style.filter = ''; }
    document.body.classList.remove('art-intro-running');
  }

  function playIntro() {
    if (!introWrap || !introCanvas || !introCtx || reduceMotion) {
      finishIntro();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    resizeIntroCanvas();
    introActive = true;
    introWrap.classList.add('active');
    introWrap.setAttribute('aria-hidden', 'false');
    document.body.classList.add('art-intro-running');

    var startTs = performance.now();
    var holdDur = 440;
    var burnDur = 1320;
    var totalDur = holdDur + burnDur;

    function frame(now) {
      if (!introActive) { return; }
      var elapsed = now - startTs;
      var w = window.innerWidth;
      var h = window.innerHeight;
      var diag = Math.hypot(w, h) * 0.74;

      introCtx.clearRect(0, 0, w, h);

      introCtx.globalCompositeOperation = 'source-over';
      introCtx.fillStyle = '#070709';
      introCtx.fillRect(0, 0, w, h);

      var spiralAlpha = elapsed < holdDur
        ? easeOutCubic(clamp01(elapsed / 340))
        : Math.max(0, 1 - (elapsed - holdDur) / 460);
      drawGoldenSpiral(introCtx, w, h, spiralAlpha, elapsed * 0.00028);

      if (elapsed > holdDur) {
        var bp = clamp01((elapsed - holdDur) / burnDur);
        var ep = easeInOutCubic(bp);

        // 4 个非对称胶片灼烧火点（包含右侧炙热主焰与左上/中央裂孔，还原 00:01 真实灼烧质感）
        var hotspots = [
          { cx: w * 0.52, cy: h * 0.48, r: ep * diag * 1.15, jitter: 0.25, seed: 1.7 },
          { cx: w * 0.22, cy: h * 0.28, r: Math.max(0, (ep - 0.06) * diag * 0.78), jitter: 0.29, seed: 4.3 },
          { cx: w * 0.78, cy: h * 0.64, r: Math.max(0, (ep - 0.10) * diag * 0.84), jitter: 0.27, seed: 7.9 },
          { cx: w * 0.66, cy: h * 0.22, r: Math.max(0, (ep - 0.16) * diag * 0.62), jitter: 0.24, seed: 11.2 }
        ];

        introCtx.save();
        introCtx.globalCompositeOperation = 'destination-out';
        for (var i = 0; i < hotspots.length; i++) {
          var hs = hotspots[i];
          if (hs.r <= 2) { continue; }
          traceOrganicBlob(introCtx, hs.cx, hs.cy, hs.r, hs.jitter, hs.seed, 76);
          introCtx.fillStyle = '#000';
          introCtx.fill();
        }
        introCtx.restore();

        var rimFade = Math.sin(bp * Math.PI);
        if (rimFade > 0.02) {
          introCtx.save();
          introCtx.globalCompositeOperation = 'screen';
          for (var j = 0; j < hotspots.length; j++) {
            var h2 = hotspots[j];
            if (h2.r <= 4) { continue; }
            traceOrganicBlob(introCtx, h2.cx, h2.cy, h2.r, h2.jitter, h2.seed, 76);

            introCtx.shadowColor = 'rgba(255, 88, 20, 0.94)';
            introCtx.shadowBlur = 34;
            introCtx.strokeStyle = 'rgba(255, 118, 42, ' + (0.88 * rimFade).toFixed(3) + ')';
            introCtx.lineWidth = 15 * (1 - bp * 0.45);
            introCtx.stroke();

            introCtx.shadowColor = 'rgba(255, 248, 226, 0.98)';
            introCtx.shadowBlur = 15;
            introCtx.strokeStyle = 'rgba(255, 252, 244, ' + (0.98 * rimFade).toFixed(3) + ')';
            introCtx.lineWidth = 4.6 * (1 - bp * 0.35);
            introCtx.stroke();
          }

          var mainH = hotspots[0];
          for (var s = 0; s < burnSparks.length; s++) {
            var sp = burnSparks[s];
            var sr = organicRadius(sp.angle, mainH.r * (1 + sp.offset * 0.42), mainH.jitter, mainH.seed);
            var sx = mainH.cx + Math.cos(sp.angle) * sr;
            var sy = mainH.cy + Math.sin(sp.angle) * sr;
            var tw = 0.5 + 0.5 * Math.sin(elapsed * 0.02 + sp.twinkle);
            introCtx.fillStyle = s % 3 === 0
              ? 'rgba(255, 255, 255, ' + (rimFade * tw).toFixed(3) + ')'
              : 'rgba(255, 152, 58, ' + (rimFade * tw).toFixed(3) + ')';
            introCtx.beginPath();
            introCtx.arc(sx, sy, sp.size, 0, Math.PI * 2);
            introCtx.fill();
          }
          introCtx.restore();
        }

        if (p1Wrap) {
          var overExp = 1 + Math.pow(1 - bp, 1.85) * 1.05;
          var contrast = 1 + Math.pow(1 - bp, 2) * 0.24;
          var sat = 1 - Math.pow(1 - bp, 2) * 0.28;
          p1Wrap.style.filter =
            'brightness(' + overExp.toFixed(3) + ') contrast(' + contrast.toFixed(3) + ') saturate(' + sat.toFixed(3) + ')';
        }
      } else if (p1Wrap) {
        p1Wrap.style.filter = 'brightness(2.05) contrast(1.24) saturate(0.72)';
      }

      if (elapsed >= totalDur) {
        finishIntro();
        return;
      }
      introRaf = window.requestAnimationFrame(frame);
    }

    introRaf = window.requestAnimationFrame(frame);
  }

  if (introSkip) { introSkip.addEventListener('click', finishIntro); }
  if (introWrap) { introWrap.addEventListener('click', finishIntro); }

  /* ═══════════════════════════════════════════════════════════
     2. 互动彩蛋：点击滑板 Ollie 翻板 / 点击浑天仪自转 / 点击机械键盘脉冲
     ═══════════════════════════════════════════════════════════ */
  var boardBonusSpin = 0;      // 目标累计旋转角度（度）
  var boardBonusCurrent = 0;   // 当前平滑值
  var boardPopEnergy = 0;      // 起跳弹力 [0..1]

  function triggerBoardFlip(e) {
    if (e) { e.stopPropagation(); }
    boardBonusSpin += 360;
    boardPopEnergy = 1;
    playClickSfx('tick');
  }
  if (p1Board) {
    p1Board.addEventListener('mousedown', function (e) { e.preventDefault(); });
    p1Board.addEventListener('click', triggerBoardFlip);
    p1Board.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerBoardFlip(e); }
    });
  }

  var armillaryPulse = 0;
  function triggerArmillarySpin(e) {
    if (e) { e.stopPropagation(); }
    armillaryPulse = 1;
    playClickSfx('tick');
  }
  if (p2Armillary) {
    p2Armillary.addEventListener('mousedown', function (e) { e.preventDefault(); });
    p2Armillary.addEventListener('click', triggerArmillarySpin);
    p2Armillary.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerArmillarySpin(e); }
    });
  }

  var kbdPulseTimer = 0;
  function triggerKbdPulse(e) {
    if (e) { e.stopPropagation(); }
    if (!p1Right) { return; }
    p1Right.classList.add('is-pulsing');
    playClickSfx('click');
    window.clearTimeout(kbdPulseTimer);
    kbdPulseTimer = window.setTimeout(function () {
      p1Right.classList.remove('is-pulsing');
    }, 480);
  }
  if (p1Right) {
    p1Right.addEventListener('mousedown', function (e) { e.preventDefault(); });
    p1Right.addEventListener('click', triggerKbdPulse);
    p1Right.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerKbdPulse(e); }
    });
  }

  /* ═══════════════════════════════════════════════════════════
     3. Act 1 -> 银版蚀刻环带 & 星空星云门 -> Act 2 双向滚动主引擎
     ═══════════════════════════════════════════════════════════ */
  var portalCtx = portalCanvas ? portalCanvas.getContext('2d') : null;
  var pw = window.innerWidth;
  var ph = window.innerHeight;
  var unitPx = 14;

  function computeUnitPx() {
    pw = window.innerWidth;
    ph = window.innerHeight;
    if (pw <= 680) {
      unitPx = Math.max(5.8, Math.min(pw * 0.0156, 9));
    } else {
      unitPx = Math.max(8.4, Math.min(Math.min(pw * 0.01, ph * 0.0172), 20));
    }
  }

  // 预生成 460 颗星尘粒子（300 颗用于星空星云裂口爆发，160 颗常驻梵高星空闪烁）
  var stars = [];
  for (var si = 0; si < 460; si++) {
    var ringBias = si < 300;
    stars.push({
      angle: Math.random() * Math.PI * 2,
      radNorm: ringBias ? (0.48 + Math.random() * 0.78) : (0.05 + Math.random() * 1.05),
      bgX: Math.random(),
      bgY: Math.random() * 0.84,
      size: ringBias ? (0.85 + Math.random() * 2.65) : (0.65 + Math.random() * 1.95),
      orbitSpeed: (Math.random() - 0.5) * 0.52,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 1.4 + Math.random() * 2.8,
      hue: si % 11 === 0 ? 'orange' : (si % 4 === 0 ? 'gold' : 'white'),
      isPortal: ringBias
    });
  }

  function resizePortalCanvas() {
    computeUnitPx();
    if (!portalCanvas || !portalCtx) { return; }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    portalCanvas.width = Math.round(pw * dpr);
    portalCanvas.height = Math.round(ph * dpr);
    portalCanvas.style.width = pw + 'px';
    portalCanvas.style.height = ph + 'px';
    portalCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  var targetProgress = 0;
  var smoothProgress = 0;
  var mouseX = 0;
  var mouseY = 0;
  var smoothMX = 0;
  var smoothMY = 0;
  var stageInView = true;

  if (canHover && !reduceMotion) {
    window.addEventListener('pointermove', function (e) {
      mouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    }, { passive: true });
  }

  function computeScrollProgress() {
    var rect = prologue.getBoundingClientRect();
    var scrollable = Math.max(1, rect.height - window.innerHeight);
    targetProgress = clamp01(-rect.top / scrollable);
    stageInView = rect.bottom > -160 && rect.top < window.innerHeight + 160;

    // 同步多层撕纸边缘的微视差
    var vh = window.innerHeight;
    if (!reduceMotion && tornSeams.length) {
      for (var i = 0; i < tornSeams.length; i++) {
        var seam = tornSeams[i];
        var sr = seam.getBoundingClientRect();
        if (sr.top < vh + 120 && sr.bottom > -120) {
          var sp = clamp01(1 - sr.top / vh);
          var fiber = seam.querySelector('.torn-fiber-back');
          if (fiber) {
            fiber.style.transform =
              'translate3d(' + ((sp - 0.5) * 10).toFixed(1) + 'px, ' + ((0.5 - sp) * 8).toFixed(1) + 'px, 0)';
          }
        }
      }
    }

    // 宣言区三张样张卡随滚动优雅聚合（还原视频 00:14~00:15 卡片聚拢手感）
    if (!reduceMotion && manifestoSec && manifestoCards.length) {
      var mr = manifestoSec.getBoundingClientRect();
      if (mr.top < vh + 80 && mr.bottom > -80) {
        var mp = clamp01((vh * 0.92 - mr.top) / (vh * 0.65));
        var me = easeOutCubic(mp);
        var spread = 1 - me;
        for (var ci = 0; ci < manifestoCards.length; ci++) {
          var offsetX = (ci - 1) * spread * 26;
          var offsetY = (ci === 1 ? 18 : 34) * spread;
          var tilt = (ci - 1) * spread * 3.5;
          manifestoCards[ci].style.transform =
            'translate3d(' + offsetX.toFixed(1) + 'px, ' + offsetY.toFixed(1) + 'px, 0) rotate(' + tilt.toFixed(2) + 'deg)';
        }
      }
    }
  }

  // 有机多边形 clip-path 生成器（驱动银版蚀刻环带与星空门有机破洞）
  function buildPortalClipPath(rPct, seed, jitter) {
    if (rPct <= 0.25) { return 'circle(0% at 50% 49%)'; }
    if (rPct >= 126) { return 'none'; }
    var aspect = pw / Math.max(ph, 1);
    var pts = [];
    var n = 48;
    var j = jitter || 0.17;
    for (var i = 0; i < n; i++) {
      var a = (Math.PI * 2 * i) / n;
      var rad = organicRadius(a, rPct, j, seed);
      var x = 50 + (Math.cos(a) * rad) / Math.max(aspect, 0.82);
      var y = 49 + Math.sin(a) * rad;
      pts.push(x.toFixed(2) + '% ' + y.toFixed(2) + '%');
    }
    return 'polygon(' + pts.join(', ') + ')';
  }

  // 触指将近时的电弧微火花（绘制在两指尖之间）
  function drawElectricArc(ctx, x1, y1, x2, y2, alpha, sec) {
    if (alpha <= 0.02) { return; }
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    var bolts = 3;
    for (var b = 0; b < bolts; b++) {
      ctx.beginPath();
      var segs = 9;
      for (var i = 0; i <= segs; i++) {
        var t = i / segs;
        var env = Math.sin(t * Math.PI);
        var jx = lerp(x1, x2, t);
        var jy = lerp(y1, y2, t) +
          Math.sin(t * 14 + sec * (16 + b * 5) + b * 2.1) * (12 * env * (0.5 + b * 0.35));
        if (i === 0) { ctx.moveTo(jx, jy); }
        else { ctx.lineTo(jx, jy); }
      }
      ctx.strokeStyle = b === 0
        ? 'rgba(255, 252, 240, ' + (alpha * 0.92).toFixed(3) + ')'
        : 'rgba(255, 134, 52, ' + (alpha * 0.62).toFixed(3) + ')';
      ctx.lineWidth = b === 0 ? 1.8 : 1.1;
      ctx.shadowColor = b === 0 ? 'rgba(255, 240, 200, 0.95)' : 'rgba(255, 92, 24, 0.85)';
      ctx.shadowBlur = b === 0 ? 14 : 18;
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderStage(now) {
    var sec = now * 0.001;

    if (stageInView) {
      if (reduceMotion) {
        smoothProgress = targetProgress;
        smoothMX = 0;
        smoothMY = 0;
      } else {
        smoothProgress += (targetProgress - smoothProgress) * 0.14;
        smoothMX += (mouseX - smoothMX) * 0.075;
        smoothMY += (mouseY - smoothMY) * 0.075;
        boardBonusCurrent += (boardBonusSpin - boardBonusCurrent) * 0.12;
        boardPopEnergy *= 0.91;
        armillaryPulse *= 0.94;
      }

      var p = smoothProgress;
      var u = unitPx;
      var isMobile = pw <= 680;
      var idleAmp = reduceMotion ? 0 : 1;

      /* ─────────────────────────────────────────────────────────
         BEAT 1：画作一《造物之触》分层动态编排（p: 0.00 -> 0.37）
         p=0.33 时双指精确触碰、滑板落地，0.33->0.38 保留纯净炽热引燃高潮，随后再撕开蚀刻星门
         ───────────────────────────────────────────────────────── */
      var meetP = clamp01(p / 0.33);
      var meetEase = easeInOutCubic(meetP);
      var boardP = clamp01(p / 0.32);
      var boardEase = easeInOutCubic(boardP);
      var liveDamp = 1 - clamp01((p - 0.30) / 0.14); // 触指锁定后减弱漂浮，保证蚀刻对齐

      // 1A. 巴洛克天空云海（远景微推 + 鼠标视差）
      var skyScale = 1.03 + p * 0.14;
      var skyTx = -smoothMX * 10;
      var skyTy = -smoothMY * 7 - p * 22;
      var skyTf = 'translate3d(' + skyTx.toFixed(1) + 'px, ' + skyTy.toFixed(1) + 'px, 0) scale(' + skyScale.toFixed(4) + ')';
      if (p1SkyWrap) { p1SkyWrap.style.transform = skyTf; }
      if (p1EtchSkyWrap) { p1EtchSkyWrap.style.transform = skyTf; }

      // 1B. 左人物（手持信号橙冰美式）：从左侧云端向中央飞近触指
      var spreadU = isMobile ? 10.5 : 15.0;
      var floatL = Math.sin(sec * 1.45) * 6.5 * liveDamp * idleAmp;
      var rotIdleL = Math.sin(sec * 1.05 + 0.5) * 1.2 * liveDamp * idleAmp;
      var lTx = -(1 - meetEase) * spreadU * u - smoothMX * 22;
      var lTy = -(1 - meetEase) * 2.4 * u - Math.sin(meetEase * Math.PI) * 1.8 * u + floatL - smoothMY * 15;
      var lRot = -(1 - meetEase) * 6.8 + rotIdleL;
      var lScale = 0.93 + meetEase * 0.08;
      var leftTf = 'translate3d(' + lTx.toFixed(1) + 'px, ' + lTy.toFixed(1) + 'px, 0) rotate(' + lRot.toFixed(2) + 'deg) scale(' + lScale.toFixed(4) + ')';
      if (p1Left) { p1Left.style.transform = leftTf; }
      if (p1EtchLeft) { p1EtchLeft.style.transform = leftTf; }

      // 1C. 右人物（手提发光机械键盘袋）：从右侧云端向中央飞近触指
      var floatR = Math.sin(sec * 1.38 + 2.0) * 6.8 * liveDamp * idleAmp;
      var rotIdleR = Math.sin(sec * 1.12 + 2.6) * 1.15 * liveDamp * idleAmp;
      var rTx = (1 - meetEase) * spreadU * u - smoothMX * 24;
      var rTy = (1 - meetEase) * 2.6 * u - Math.sin(meetEase * Math.PI) * 1.5 * u + floatR - smoothMY * 16;
      var rRot = (1 - meetEase) * 6.2 + rotIdleR;
      var rScale = 0.93 + meetEase * 0.08;
      var rightTf = 'translate3d(' + rTx.toFixed(1) + 'px, ' + rTy.toFixed(1) + 'px, 0) rotate(' + rRot.toFixed(2) + 'deg) scale(' + rScale.toFixed(4) + ')';
      if (p1Right) { p1Right.style.transform = rightTf; }
      if (p1EtchRight) { p1EtchRight.style.transform = rightTf; }

      // 1D. 独立哑光黑滑板：随滚动从下方划弧 + 360° 3D 翻板精准落至左人物脚下！
      var boardHover = Math.sin(sec * 1.9 + 1.1) * 5.2 * liveDamp * idleAmp;
      var popLift = Math.sin(boardPopEnergy * Math.PI) * -28;
      var bTx = (1 - boardEase) * (isMobile ? 4.5 : 7.2) * u - smoothMX * 30;
      var bTy = (1 - boardEase) * (isMobile ? 12.5 : 15.5) * u - Math.sin(boardEase * Math.PI) * 4.8 * u + boardHover + popLift - smoothMY * 20;
      var bOuterTf = 'translate3d(' + bTx.toFixed(1) + 'px, ' + bTy.toFixed(1) + 'px, 0)';

      // 滚动驱动 360° 旋转落地（-46° -> +372° ≡ +12°），叠加 3D 翻滚透视与点击彩蛋翻板
      var bRotZ = lerp(-46, 372, boardEase) + boardBonusCurrent;
      var bRotX = Math.sin(boardEase * Math.PI) * 54 + Math.sin(boardPopEnergy * Math.PI) * 32;
      var bRotY = Math.sin(boardEase * Math.PI * 2) * 26;
      var bScale = lerp(1.08, 0.97, boardEase) + boardPopEnergy * 0.08;
      var bInnerTf =
        'rotateZ(' + bRotZ.toFixed(1) + 'deg) rotateX(' + bRotX.toFixed(1) + 'deg) rotateY(' + bRotY.toFixed(1) + 'deg) scale(' + bScale.toFixed(3) + ')';

      if (p1Board) { p1Board.style.transform = bOuterTf; }
      if (p1BoardInner) { p1BoardInner.style.transform = bInnerTf; }
      if (p1EtchBoard) { p1EtchBoard.style.transform = bOuterTf; }
      if (p1EtchBoardInner) { p1EtchBoardInner.style.transform = bInnerTf; }
      if (p1BoardShadow) {
        p1BoardShadow.style.opacity = lerp(0.14, 0.56, boardEase).toFixed(3);
      }

      // 1E. 中央黄金框排印随人物飞近优雅隐退（p: 0.04 -> 0.24）
      if (artOverlay1) {
        var o1 = clamp01(1 - (p - 0.05) / 0.19);
        artOverlay1.style.opacity = o1.toFixed(3);
        artOverlay1.inert = o1 < 0.55;
        artOverlay1.style.transform = 'translate3d(0, ' + (-p * 54).toFixed(1) + 'px, 0) scale(' + (1 - (1 - o1) * 0.04).toFixed(3) + ')';
      }

      if (artScrollHint) {
        artScrollHint.style.opacity = clamp01(1 - p / 0.11).toFixed(3);
      }

      /* ─────────────────────────────────────────────────────────
         BEAT 2：指尖引燃 + 古典银版蚀刻线稿环带 + 星空传送门（p: 0.38 -> 0.66）
         ───────────────────────────────────────────────────────── */
      var etchP = clamp01((p - 0.375) / 0.27);
      var etchEase = easeOutCubic(etchP);
      var portalP = clamp01((p - 0.40) / 0.26);
      var portalEase = easeInOutCubic(portalP);

      // 指尖过曝等离子爆发（在双指相触的 p=0.33~0.39 达到最纯亮顶峰！）
      if (artSpark) {
        var sparkPeak = p < 0.38
          ? clamp01((p - 0.20) / 0.15)
          : clamp01(1 - (p - 0.38) / 0.14);
        var idleSpark = p < 0.22 ? (0.14 + 0.09 * Math.sin(sec * 2.8)) : 0;
        var sparkOpacity = Math.max(idleSpark, sparkPeak);
        var sparkScale = 0.52 + Math.pow(sparkPeak, 1.15) * 4.1;
        artSpark.style.opacity = sparkOpacity.toFixed(3);
        artSpark.style.transform = 'translate(-50%, -50%) scale(' + sparkScale.toFixed(3) + ')';
      }

      // 银版蚀刻双轨层：在等离子爆发核心内迅速以满黑底展开（绝不出现半透明灰块），形成发光银白雕刻线稿环带！
      if (p1EtchWrap) {
        if (etchP <= 0.008 || portalP >= 0.995) {
          p1EtchWrap.style.opacity = '0';
          p1EtchWrap.style.clipPath = 'circle(0% at 50% 49%)';
          p1EtchWrap.style.webkitClipPath = 'circle(0% at 50% 49%)';
        } else {
          var etchR = etchEase * 144;
          var etchClip = buildPortalClipPath(etchR, 1.85 + etchEase * 1.55, 0.22);
          p1EtchWrap.style.opacity = clamp01(etchP * 14).toFixed(3);
          p1EtchWrap.style.clipPath = etchClip;
          p1EtchWrap.style.webkitClipPath = etchClip;
        }
      }

      /* ─────────────────────────────────────────────────────────
         BEAT 3：画作二《星夜造物者》多层 2.5D 动态舞台（p: 0.37 -> 1.00）
         ───────────────────────────────────────────────────────── */
      if (p2Wrap) {
        var rPct = portalEase * 134;
        var p2Clip = buildPortalClipPath(rPct, 2.55 + portalEase * 1.45, 0.18);
        p2Wrap.style.clipPath = p2Clip;
        p2Wrap.style.webkitClipPath = p2Clip;

        if (portalP > 0.005) {
          var act2P = clamp01((p - 0.50) / 0.48); // 0 -> 1 贯穿 Act 2 全部编排

          // 3A. 旋转梵高星海背景
          if (p2CosmosWrap) {
            var cRot = lerp(-4.5, 5.2, act2P) + Math.sin(sec * 0.32) * 0.6 * idleAmp;
            var cScale = lerp(1.16, 1.08, act2P);
            var cTx = -smoothMX * 9;
            var cTy = -smoothMY * 6;
            var p2Bright = 1 + Math.sin(portalP * Math.PI) * 0.32;
            p2CosmosWrap.style.transform =
              'translate3d(' + cTx.toFixed(1) + 'px, ' + cTy.toFixed(1) + 'px, 0) rotate(' + cRot.toFixed(2) + 'deg) scale(' + cScale.toFixed(4) + ')';
            p2CosmosWrap.style.filter = p2Bright > 1.01 ? 'brightness(' + p2Bright.toFixed(3) + ')' : '';
          }

          // 3B. 景深穿插巨型标题 SHOGAN Lab（从底部向上流畅游过星海，与前景笔记本形成 Z 轴遮挡层次）
          if (artOverlay2 && artP2Head) {
            var tIn = clamp01((p - 0.55) / 0.13);
            var tYvh = lerp(30, isMobile ? -22 : -18, easeOutCubic(act2P));
            artOverlay2.style.opacity = tIn.toFixed(3);
            artP2Head.style.transform =
              'translate3d(' + (-smoothMX * 12).toFixed(1) + 'px, ' + (tYvh * ph * 0.01).toFixed(1) + 'px, 0)';
          }

          // 3C. 文艺复兴信号橙护目镜造物者肖像（破门而出时近景大特写，随后优雅后拉定格）
          if (p2Artisan) {
            var aEase = easeOutCubic(clamp01((p - 0.50) / 0.36));
            var aBreath = Math.sin(sec * 1.25) * 3.8 * idleAmp;
            var aScale = lerp(1.22, 1.01, aEase);
            var aTx = lerp(isMobile ? -12 : -42, 0, aEase) - smoothMX * 18;
            var aTy = lerp(42, 0, aEase) + aBreath - smoothMY * 12;
            p2Artisan.style.transform =
              'translate3d(' + aTx.toFixed(1) + 'px, ' + aTy.toFixed(1) + 'px, 0) scale(' + aScale.toFixed(4) + ')';
          }

          // 3D. 古铜黄铜浑天仪（左下景深升起 + 天体轻微摆动 + 点击触发自转脉冲）
          if (p2Armillary) {
            var armP = clamp01((p - 0.58) / 0.27);
            var armEase = easeOutCubic(armP);
            var armFloat = Math.sin(sec * 1.15 + 0.8) * 4.5 * idleAmp;
            var armWobble = Math.sin(armillaryPulse * Math.PI * 3) * 14 * armillaryPulse;
            var armTx = lerp(-36, 0, armEase) - smoothMX * 25;
            var armTy = lerp(ph * 0.36, 0, armEase) + armFloat - smoothMY * 16;
            var armRot = lerp(-16, 4.5, armEase) + armWobble;
            var armScale = lerp(0.82, 1.0, armEase) + armillaryPulse * 0.05;
            p2Armillary.style.opacity = clamp01(armP * 2.2).toFixed(3);
            p2Armillary.style.transform =
              'translate3d(' + armTx.toFixed(1) + 'px, ' + armTy.toFixed(1) + 'px, 0) rotate(' + armRot.toFixed(2) + 'deg) scale(' + armScale.toFixed(4) + ')';
          }

          // 3E. 银色铝制笔记本（从视口底边向上滑入前景桌位，同步点亮暖橙屏幕反光！）
          if (p2Laptop) {
            var lapP = clamp01((p - 0.62) / 0.25);
            var lapEase = easeOutCubic(lapP);
            var lapTx = lerp(-24, 0, lapEase) - smoothMX * 32;
            var lapTy = lerp(ph * 0.56, 0, lapEase) - smoothMY * 20;
            var lapRot = lerp(-7.5, 0, lapEase);
            var lapScale = lerp(0.88, 1.0, lapEase);
            p2Laptop.style.opacity = clamp01(lapP * 2.6).toFixed(3);
            p2Laptop.style.transform =
              'translate3d(' + lapTx.toFixed(1) + 'px, ' + lapTy.toFixed(1) + 'px, 0) rotate(' + lapRot.toFixed(2) + 'deg) scale(' + lapScale.toFixed(4) + ')';

            if (p2ArtisanRim) {
              p2ArtisanRim.style.opacity = (lapEase * (0.72 + 0.22 * Math.sin(sec * 1.9))).toFixed(3);
            }
            if (p2LaptopGlow) {
              p2LaptopGlow.style.opacity = (lapEase * 0.95).toFixed(3);
            }
          }

          // 3F. 悬浮 UI 样张卡（从笔记本上方升出，准备跨接撕纸宣言边缘）
          if (artSpecimen) {
            var spP = clamp01((p - 0.77) / 0.19);
            var spEase = easeOutBack(spP);
            var spY = lerp(96, 0, spEase) - smoothMY * 24;
            var spX = -smoothMX * 34;
            var spScale = lerp(0.91, 1.0, easeOutCubic(spP));
            artSpecimen.style.opacity = clamp01(spP * 1.45).toFixed(3);
            artSpecimen.style.transform =
              'translate3d(' + spX.toFixed(1) + 'px, ' + spY.toFixed(1) + 'px, 0) scale(' + spScale.toFixed(4) + ')';
            artSpecimen.classList.toggle('is-ready', spP > 0.35);
          }
        }
      }

      // 左侧章节指示高亮 + 滚动刻度轨
      if (artRailFill) {
        artRailFill.style.transform = 'scaleY(' + (0.06 + p * 0.94).toFixed(3) + ')';
      }
      artChapterDots.forEach(function (btn) {
        var idx = parseInt(btn.getAttribute('data-art-jump'), 10);
        var active = (idx === 0 && p < 0.5) || (idx === 1 && p >= 0.5);
        btn.classList.toggle('active', active);
      });

      /* ─────────────────────────────────────────────────────────
         HiDPI Canvas：指尖电弧 + 暗星云裂口 + 460 颗星尘粒子
         ───────────────────────────────────────────────────────── */
      if (portalCtx) {
        portalCtx.clearRect(0, 0, pw, ph);
        var cx = pw * 0.5;
        var cy = ph * 0.49;
        var maxR = Math.hypot(pw, ph) * 0.70;
        var portalR = portalEase * maxR;
        var portalActivity = Math.sin(portalP * Math.PI);

        // A. 双指接近瞬间（p: 0.20 -> 0.38）绘制指尖能量电弧！
        var arcAlpha = p < 0.33
          ? clamp01((p - 0.20) / 0.11)
          : clamp01(1 - (p - 0.33) / 0.06);
        if (arcAlpha > 0.02) {
          var gapHalf = Math.max(8, (1 - meetEase) * spreadU * u * 0.96);
          drawElectricArc(portalCtx, cx - gapHalf, cy, cx + gapHalf, cy, arcAlpha, sec);
        }

        // B. 传送门爆发期：柔和多层暗星云烟雾团 + 沿裂口自然散落的星尘雾带（去除生硬细矢量描边）
        if (portalActivity > 0.015 && portalR > 6) {
          portalCtx.save();
          // 1) 主深空暗雾环，柔和过渡蚀刻线稿与星海裂口
          var neb = portalCtx.createRadialGradient(cx, cy, portalR * 0.48, cx, cy, portalR * 1.34);
          neb.addColorStop(0, 'rgba(4, 6, 13, 0)');
          neb.addColorStop(0.68, 'rgba(6, 9, 18, ' + (portalActivity * 0.72).toFixed(3) + ')');
          neb.addColorStop(0.86, 'rgba(18, 24, 42, ' + (portalActivity * 0.42).toFixed(3) + ')');
          neb.addColorStop(1, 'rgba(4, 6, 13, 0)');
          portalCtx.fillStyle = neb;
          portalCtx.beginPath();
          portalCtx.arc(cx, cy, portalR * 1.36, 0, Math.PI * 2);
          portalCtx.fill();

          // 2) 沿有机裂口轮廓排布 20 团柔和暗墨星云团 + 暖银星尘雾晕，彻底消解多边形硬边
          var seedNow = 2.55 + portalEase * 1.45;
          var puffCount = 22;
          for (var pf = 0; pf < puffCount; pf++) {
            var pa = (Math.PI * 2 * pf) / puffCount + portalEase * 0.35;
            var pr = organicRadius(pa, portalR, 0.18, seedNow);
            var px = cx + Math.cos(pa) * pr;
            var py = cy + Math.sin(pa) * pr;
            var pRad = Math.max(28, portalR * (0.16 + (pf % 3) * 0.05));
            var pg = portalCtx.createRadialGradient(px, py, 0, px, py, pRad);
            if (pf % 3 === 0) {
              pg.addColorStop(0, 'rgba(244, 248, 255, ' + (portalActivity * 0.20).toFixed(3) + ')');
              pg.addColorStop(0.45, 'rgba(14, 19, 34, ' + (portalActivity * 0.48).toFixed(3) + ')');
            } else {
              pg.addColorStop(0, 'rgba(5, 7, 14, ' + (portalActivity * 0.66).toFixed(3) + ')');
              pg.addColorStop(0.55, 'rgba(9, 13, 25, ' + (portalActivity * 0.34).toFixed(3) + ')');
            }
            pg.addColorStop(1, 'rgba(5, 7, 14, 0)');
            portalCtx.fillStyle = pg;
            portalCtx.beginPath();
            portalCtx.arc(px, py, pRad, 0, Math.PI * 2);
            portalCtx.fill();
          }
          portalCtx.restore();
        }

        // C. 460 颗星尘粒子（裂口爆发漩涡 + 梵高星空常驻闪烁）
        var bgStarAlpha = clamp01((p - 0.52) / 0.22);
        portalCtx.save();
        for (var k = 0; k < stars.length; k++) {
          var st = stars[k];
          var tw = 0.38 + 0.62 * Math.sin(sec * st.twinkleSpeed + st.twinklePhase);
          var sx, sy, alpha, sz;

          if (st.isPortal) {
            if (portalActivity <= 0.015) { continue; }
            var ang = st.angle + portalEase * 1.85 * (st.orbitSpeed >= 0 ? 1 : -1) + sec * st.orbitSpeed * 0.35;
            var r = portalR * st.radNorm;
            sx = cx + Math.cos(ang) * r;
            sy = cy + Math.sin(ang) * r;
            alpha = portalActivity * tw * 0.96;
            sz = st.size * (0.72 + portalActivity * 0.55);
          } else {
            if (bgStarAlpha <= 0.01) { continue; }
            sx = st.bgX * pw - smoothMX * 11;
            sy = st.bgY * ph - smoothMY * 8;
            alpha = bgStarAlpha * tw * 0.82;
            sz = st.size;
          }

          if (st.hue === 'orange') {
            portalCtx.fillStyle = 'rgba(255, 134, 56, ' + alpha.toFixed(3) + ')';
          } else if (st.hue === 'gold') {
            portalCtx.fillStyle = 'rgba(255, 232, 178, ' + alpha.toFixed(3) + ')';
          } else {
            portalCtx.fillStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
          }
          portalCtx.beginPath();
          portalCtx.arc(sx, sy, sz, 0, Math.PI * 2);
          portalCtx.fill();

          if (sz > 2.05 && alpha > 0.52) {
            portalCtx.strokeStyle = portalCtx.fillStyle;
            portalCtx.lineWidth = 0.72;
            portalCtx.beginPath();
            portalCtx.moveTo(sx - sz * 2.5, sy);
            portalCtx.lineTo(sx + sz * 2.5, sy);
            portalCtx.moveTo(sx, sy - sz * 2.5);
            portalCtx.lineTo(sx, sy + sz * 2.5);
            portalCtx.stroke();
          }
        }
        portalCtx.restore();
      }
    }

    window.requestAnimationFrame(renderStage);
  }

  /* ── 左侧艺术画廊索引跳转 ── */
  artChapterDots.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var jump = btn.getAttribute('data-art-jump');
      if (jump === '0') {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      } else if (jump === '1') {
        var rect = prologue.getBoundingClientRect();
        var topAbs = rect.top + window.scrollY;
        var scrollable = Math.max(1, rect.height - window.innerHeight);
        window.scrollTo({ top: topAbs + scrollable * 0.88, behavior: reduceMotion ? 'auto' : 'smooth' });
      } else if (jump) {
        var el = document.getElementById(jump);
        if (el) { el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); }
      }
    });
  });

  window.addEventListener('scroll', computeScrollProgress, { passive: true });
  window.addEventListener('resize', function () {
    resizeIntroCanvas();
    resizePortalCanvas();
    computeScrollProgress();
  }, { passive: true });

  /* ── 对外暴露控制接口（供 Ctrl+K 控制台与调试验证使用） ── */
  global.ShoganCinema = {
    replayIntro: playIntro,
    skipIntro: finishIntro,
    kickflip: triggerBoardFlip,
    spinArmillary: triggerArmillarySpin
  };

  /* ── 启动 ── */
  resizeIntroCanvas();
  resizePortalCanvas();
  computeScrollProgress();
  window.requestAnimationFrame(renderStage);

  function initialIntro() {
    // Only auto-play once per browser session; preserve hash/deep links.
    if (window.location.hash && window.location.hash !== '#top') {
      finishIntro();
      return;
    }
    try {
      if (sessionStorage.getItem('shogan_gallery_intro_v1')) {
        finishIntro();
        return;
      }
      sessionStorage.setItem('shogan_gallery_intro_v1', '1');
    } catch (_) {}
    playIntro();
  }

  if (document.readyState === 'complete') {
    initialIntro();
  } else {
    window.addEventListener('load', initialIntro, { once: true });
  }
})(window);
