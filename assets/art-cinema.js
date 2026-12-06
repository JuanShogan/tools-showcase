/* ═══════════════════════════════════════════════════════════
   SHOGAN LAB · 艺术电影级转场引擎（Art Cinema Prologue）
   零依赖纯原生 HiDPI Canvas + CSS Clip-Path：
     1. Act 0: 黄金螺旋暗幕 -> 首屏胶片过曝灼烧过渡显影
     2. Act 1: 《造物之触》油画景深视差 + 指尖星芒汇聚过曝
     3. Transition: 双向滚动驱动 340 粒子星空星云传送门（无缝切至第二幅名画）
     4. Act 2: 《星夜造物者》梵高星空闪烁 + 笔记本屏幕呼吸微光 + 悬浮 UI 样张卡
     5. Torn Paper: 多层撕裂纸纤维视差转场，无缝切入 SHOGAN LAB 实验台
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  /* ── 有机边缘扰动函数（模拟真实胶片灼烧 & 星空裂口，绝非呆板正圆） ── */
  function organicRadius(angle, baseR, jitter, seed) {
    var n =
      Math.sin(angle * 3 + seed) * 0.42 +
      Math.cos(angle * 5 - seed * 1.3) * 0.28 +
      Math.sin(angle * 8 + seed * 2.1) * 0.18 +
      Math.cos(angle * 13 - seed * 0.7) * 0.12;
    return Math.max(0, baseR * (1 + n * jitter));
  }

  function traceOrganicBlob(ctx, cx, cy, baseR, jitter, seed, steps) {
    var count = steps || 72;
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
  var p1Img = document.getElementById('artP1Img');
  var p2Wrap = document.getElementById('artP2Wrap');
  var p2Img = document.getElementById('artP2Img');
  var portalCanvas = document.getElementById('artPortalCanvas');
  var artSpark = document.getElementById('artSpark');
  var artOverlay1 = document.getElementById('artOverlay1');
  var artOverlay2 = document.getElementById('artOverlay2');
  var artSpecimen = document.getElementById('artSpecimen');
  var artScrollHint = document.getElementById('artScrollHint');
  var artChapterDots = Array.prototype.slice.call(document.querySelectorAll('.art-rail-item[data-art-jump]'));
  var tornSeams = Array.prototype.slice.call(document.querySelectorAll('.torn-paper-seam'));

  if (!prologue) { return; }

  /* ═══════════════════════════════════════════════════════════
     1. Act 0：黄金螺旋暗幕 -> 首屏胶片过曝灼烧过渡转场
     ═══════════════════════════════════════════════════════════ */
  var introCtx = introCanvas ? introCanvas.getContext('2d') : null;
  var introRaf = 0;
  var introActive = false;

  // 预先生成灼烧边缘飞散的炽热火星粒子
  var burnSparks = [];
  for (var bs = 0; bs < 55; bs++) {
    burnSparks.push({
      angle: Math.random() * Math.PI * 2,
      offset: (Math.random() - 0.5) * 0.18,
      size: 1.2 + Math.random() * 2.8,
      speed: 0.85 + Math.random() * 0.45,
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

    // 黄金矩形辅助线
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

    // 斐波那契对数螺旋线
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(255, 225, 185, ' + (alpha * 0.34).toFixed(3) + ')';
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

    // 同心细圆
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
    if (p1Img) { p1Img.style.filter = ''; }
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
    var holdDur = 460;   // 0.46s 黄金螺旋静场
    var burnDur = 1320;  // 1.32s 过曝胶片灼烧撕开黑幕
    var totalDur = holdDur + burnDur;

    function frame(now) {
      if (!introActive) { return; }
      var elapsed = now - startTs;
      var w = window.innerWidth;
      var h = window.innerHeight;
      var diag = Math.hypot(w, h) * 0.72;

      introCtx.clearRect(0, 0, w, h);

      // 黑胶片底幕
      introCtx.globalCompositeOperation = 'source-over';
      introCtx.fillStyle = '#070709';
      introCtx.fillRect(0, 0, w, h);

      var spiralAlpha = elapsed < holdDur
        ? easeOutCubic(clamp01(elapsed / 360))
        : Math.max(0, 1 - (elapsed - holdDur) / 480);
      drawGoldenSpiral(introCtx, w, h, spiralAlpha, elapsed * 0.00025);

      if (elapsed > holdDur) {
        var bp = clamp01((elapsed - holdDur) / burnDur);
        var ep = easeInOutCubic(bp);

        // 3 个非对称胶片灼烧热点（主中心 + 左上副火点 + 右下副火点，还原视频 00:01 真实质感）
        var hotspots = [
          { cx: w * 0.50, cy: h * 0.49, r: ep * diag * 1.16, jitter: 0.24, seed: 1.7 },
          { cx: w * 0.24, cy: h * 0.26, r: Math.max(0, (ep - 0.08) * diag * 0.72), jitter: 0.28, seed: 4.3 },
          { cx: w * 0.76, cy: h * 0.68, r: Math.max(0, (ep - 0.14) * diag * 0.78), jitter: 0.26, seed: 7.9 }
        ];

        // A. 挖空显影出底下的《造物之触》油画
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

        // B. 沿着灼烧边缘叠加炽热过曝高光圈（焦橙外晕 + 白炽内缘）
        var rimFade = Math.sin(bp * Math.PI); // 中段最耀眼，末尾干净消隐
        if (rimFade > 0.02) {
          introCtx.save();
          introCtx.globalCompositeOperation = 'screen';
          for (var j = 0; j < hotspots.length; j++) {
            var h2 = hotspots[j];
            if (h2.r <= 4) { continue; }
            traceOrganicBlob(introCtx, h2.cx, h2.cy, h2.r, h2.jitter, h2.seed, 76);

            // 炽热信号橙灼烧外焰
            introCtx.shadowColor = 'rgba(255, 92, 24, 0.92)';
            introCtx.shadowBlur = 32;
            introCtx.strokeStyle = 'rgba(255, 118, 42, ' + (0.85 * rimFade).toFixed(3) + ')';
            introCtx.lineWidth = 14 * (1 - bp * 0.45);
            introCtx.stroke();

            // 过曝暖白核心边线
            introCtx.shadowColor = 'rgba(255, 246, 224, 0.95)';
            introCtx.shadowBlur = 14;
            introCtx.strokeStyle = 'rgba(255, 252, 242, ' + (0.98 * rimFade).toFixed(3) + ')';
            introCtx.lineWidth = 4.5 * (1 - bp * 0.35);
            introCtx.stroke();
          }

          // 灼烧边缘飞散火星
          var mainH = hotspots[0];
          for (var s = 0; s < burnSparks.length; s++) {
            var sp = burnSparks[s];
            var sr = organicRadius(sp.angle, mainH.r * (1 + sp.offset * 0.4), mainH.jitter, mainH.seed);
            var sx = mainH.cx + Math.cos(sp.angle) * sr;
            var sy = mainH.cy + Math.sin(sp.angle) * sr;
            var tw = 0.5 + 0.5 * Math.sin(elapsed * 0.018 + sp.twinkle);
            introCtx.fillStyle = s % 3 === 0
              ? 'rgba(255, 255, 255, ' + (rimFade * tw).toFixed(3) + ')'
              : 'rgba(255, 155, 64, ' + (rimFade * tw).toFixed(3) + ')';
            introCtx.beginPath();
            introCtx.arc(sx, sy, sp.size, 0, Math.PI * 2);
            introCtx.fill();
          }
          introCtx.restore();
        }

        // C. 同步驱动底下画作从过曝高光平滑压回饱满油画影调
        if (p1Img) {
          var overExp = 1 + Math.pow(1 - bp, 1.8) * 1.15;
          var contrast = 1 + Math.pow(1 - bp, 2) * 0.25;
          var sat = 1 - Math.pow(1 - bp, 2) * 0.32;
          p1Img.style.filter =
            'brightness(' + overExp.toFixed(3) + ') contrast(' + contrast.toFixed(3) + ') saturate(' + sat.toFixed(3) + ')';
        }
      } else if (p1Img) {
        p1Img.style.filter = 'brightness(2.15) contrast(1.25) saturate(0.68)';
      }

      if (elapsed >= totalDur) {
        finishIntro();
        return;
      }
      introRaf = window.requestAnimationFrame(frame);
    }

    introRaf = window.requestAnimationFrame(frame);
  }

  if (introSkip) {
    introSkip.addEventListener('click', finishIntro);
  }
  if (introWrap) {
    introWrap.addEventListener('click', finishIntro);
  }

  /* ═══════════════════════════════════════════════════════════
     2. Act 1 -> Starfield Particle Portal -> Act 2 双向滚动舞台
     ═══════════════════════════════════════════════════════════ */
  var portalCtx = portalCanvas ? portalCanvas.getContext('2d') : null;
  var pw = window.innerWidth;
  var ph = window.innerHeight;

  // 预生成 340 颗星空星云粒子（分布于传送门环带与宇宙背景）
  var stars = [];
  for (var si = 0; si < 340; si++) {
    var ringBias = si < 220; // 220 颗紧贴传送门边缘炸开，120 颗在 Act 2 宇宙中持久闪烁
    stars.push({
      angle: Math.random() * Math.PI * 2,
      radNorm: ringBias ? (0.62 + Math.random() * 0.56) : (0.1 + Math.random() * 1.1),
      bgX: Math.random(),
      bgY: Math.random() * 0.76,
      size: ringBias ? (0.9 + Math.random() * 2.5) : (0.7 + Math.random() * 1.9),
      orbitSpeed: (Math.random() - 0.5) * 0.45,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 1.4 + Math.random() * 2.6,
      hue: si % 9 === 0 ? 'orange' : (si % 4 === 0 ? 'gold' : 'white'),
      isPortal: ringBias
    });
  }

  function resizePortalCanvas() {
    if (!portalCanvas || !portalCtx) { return; }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    pw = window.innerWidth;
    ph = window.innerHeight;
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
    stageInView = rect.bottom > -120 && rect.top < window.innerHeight + 120;

    // 同步多层撕纸边缘的微视差
    if (!reduceMotion && tornSeams.length) {
      var vh = window.innerHeight;
      for (var i = 0; i < tornSeams.length; i++) {
        var seam = tornSeams[i];
        var sr = seam.getBoundingClientRect();
        if (sr.top < vh + 100 && sr.bottom > -100) {
          var sp = clamp01(1 - sr.top / vh);
          var fiber = seam.querySelector('.torn-fiber-back');
          if (fiber) {
            fiber.style.transform = 'translate3d(' + ((sp - 0.5) * 8).toFixed(1) + 'px, ' + ((0.5 - sp) * 7).toFixed(1) + 'px, 0)';
          }
        }
      }
    }
  }

  // 生成有机锯齿多边形 clip-path，让 Painting #2 像星云破洞般从两指间自然晕开
  function buildPortalClipPath(rPct, seed) {
    if (rPct <= 0.2) { return 'circle(0% at 50% 49%)'; }
    if (rPct >= 122) { return 'none'; }
    var aspect = pw / Math.max(ph, 1);
    var pts = [];
    var n = 44;
    for (var i = 0; i < n; i++) {
      var a = (Math.PI * 2 * i) / n;
      var rad = organicRadius(a, rPct, 0.16, seed);
      var x = 50 + (Math.cos(a) * rad) / Math.max(aspect, 0.85);
      var y = 49 + Math.sin(a) * rad;
      pts.push(x.toFixed(2) + '% ' + y.toFixed(2) + '%');
    }
    return 'polygon(' + pts.join(', ') + ')';
  }

  function renderStage(now) {
    var sec = now * 0.001;

    if (stageInView) {
      // 平滑惯性插值
      if (reduceMotion) {
        smoothProgress = targetProgress;
        smoothMX = 0;
        smoothMY = 0;
      } else {
        smoothProgress += (targetProgress - smoothProgress) * 0.15;
        smoothMX += (mouseX - smoothMX) * 0.08;
        smoothMY += (mouseY - smoothMY) * 0.08;
      }

      var p = smoothProgress;

      // ── 1. 画作一《造物之触》景深与微缩放 ──
      if (p1Wrap) {
        var p1Scale = 1.04 + p * 0.12;
        var p1tx = -smoothMX * 16;
        var p1ty = -smoothMY * 11 - p * 18;
        p1Wrap.style.transform = 'translate3d(' + p1tx.toFixed(1) + 'px, ' + p1ty.toFixed(1) + 'px, 0) scale(' + p1Scale.toFixed(4) + ')';
      }

      // 画作一文案随滚动柔和隐退（p: 0.00 -> 0.34）
      if (artOverlay1) {
        var o1 = clamp01(1 - (p - 0.14) / 0.22);
        artOverlay1.style.opacity = o1.toFixed(3);
        artOverlay1.style.transform = 'translate3d(0, ' + (-p * 42).toFixed(1) + 'px, 0)';
        artOverlay1.style.pointerEvents = o1 > 0.2 ? 'auto' : 'none';
      }

      // 底部滚动提示仅在顶部显示
      if (artScrollHint) {
        artScrollHint.style.opacity = clamp01(1 - p / 0.14).toFixed(3);
      }

      // ── 2. 指尖过曝星芒（p: 0.22 -> 0.56） ──
      var portalP = clamp01((p - 0.34) / 0.38); // 0 -> 1 星空传送门展开进度
      var portalEase = easeInOutCubic(portalP);

      if (artSpark) {
        var sparkPeak = p < 0.42
          ? clamp01((p - 0.16) / 0.26)
          : clamp01(1 - (p - 0.42) / 0.18);
        var idleBreath = p < 0.25 ? (0.38 + 0.18 * Math.sin(sec * 2.6)) : 0;
        var sparkOpacity = Math.max(idleBreath, sparkPeak);
        var sparkScale = 0.75 + sparkPeak * 3.4;
        artSpark.style.opacity = sparkOpacity.toFixed(3);
        artSpark.style.transform = 'translate(-50%, -50%) scale(' + sparkScale.toFixed(3) + ')';
      }

      // ── 3. 画作二《星夜造物者》星云有机裁切揭幕（双向滚动可逆！） ──
      if (p2Wrap) {
        var rPct = portalEase * 130;
        p2Wrap.style.clipPath = buildPortalClipPath(rPct, 2.4 + portalEase * 1.4);
        p2Wrap.style.webkitClipPath = p2Wrap.style.clipPath;
        if (p2Img) {
          var p2Scale = 1.12 - portalEase * 0.06 + clamp01((p - 0.7) / 0.3) * 0.05;
          var p2tx = -smoothMX * 14;
          var p2ty = -smoothMY * 10;
          // 刚破洞时带一丝过曝回落质感
          var p2Bright = 1 + Math.sin(portalP * Math.PI) * 0.35;
          p2Img.style.transform = 'translate3d(' + p2tx.toFixed(1) + 'px, ' + p2ty.toFixed(1) + 'px, 0) scale(' + p2Scale.toFixed(4) + ')';
          p2Img.style.filter = p2Bright > 1.01 ? 'brightness(' + p2Bright.toFixed(3) + ')' : '';
        }
      }

      // ── 4. 画作二排印标题 & 底部悬浮 UI 样张卡（还原视频 00:08~00:12） ──
      if (artOverlay2) {
        var o2 = clamp01((p - 0.62) / 0.18);
        var lift2 = (1 - easeOutCubic(o2)) * 28;
        artOverlay2.style.opacity = o2.toFixed(3);
        artOverlay2.style.transform = 'translate3d(0, ' + lift2.toFixed(1) + 'px, 0)';
        artOverlay2.style.pointerEvents = o2 > 0.3 ? 'auto' : 'none';
      }
      if (artSpecimen) {
        var spIn = clamp01((p - 0.72) / 0.22);
        var spY = (1 - easeOutCubic(spIn)) * 74;
        artSpecimen.style.opacity = spIn.toFixed(3);
        artSpecimen.style.transform = 'translate3d(0, ' + spY.toFixed(1) + 'px, 0)';
      }

      // 左侧章节指示高亮
      artChapterDots.forEach(function (btn) {
        var idx = parseInt(btn.getAttribute('data-art-jump'), 10);
        var active = (idx === 0 && p < 0.5) || (idx === 1 && p >= 0.5);
        btn.classList.toggle('active', active);
      });

      // ── 5. HiDPI 星空星云粒子层渲染 ──
      if (portalCtx) {
        portalCtx.clearRect(0, 0, pw, ph);
        var cx = pw * 0.5;
        var cy = ph * 0.49;
        var maxR = Math.hypot(pw, ph) * 0.68;
        var portalR = portalEase * maxR;
        var portalActivity = Math.sin(portalP * Math.PI); // 0 -> 1 -> 0 传送门爆发强度

        // A. 传送门爆发期：暗星云边缘环 + 银白蚀刻轮廓 + 过曝星芒
        if (portalActivity > 0.015 && portalR > 6) {
          portalCtx.save();
          // 柔和深空星云暗晕，复刻视频 00:06/00:19 的暗雾质感
          var neb = portalCtx.createRadialGradient(cx, cy, portalR * 0.45, cx, cy, portalR * 1.22);
          neb.addColorStop(0, 'rgba(6, 7, 14, 0)');
          neb.addColorStop(0.68, 'rgba(8, 10, 18, ' + (portalActivity * 0.72).toFixed(3) + ')');
          neb.addColorStop(0.92, 'rgba(255, 245, 230, ' + (portalActivity * 0.28).toFixed(3) + ')');
          neb.addColorStop(1, 'rgba(6, 7, 14, 0)');
          portalCtx.fillStyle = neb;
          portalCtx.beginPath();
          portalCtx.arc(cx, cy, portalR * 1.25, 0, Math.PI * 2);
          portalCtx.fill();

          // 银白高光裂口边缘
          traceOrganicBlob(portalCtx, cx, cy, portalR, 0.16, 2.4 + portalEase * 1.4, 64);
          portalCtx.strokeStyle = 'rgba(255, 248, 236, ' + (portalActivity * 0.55).toFixed(3) + ')';
          portalCtx.lineWidth = 2.2;
          portalCtx.shadowColor = 'rgba(255, 130, 56, 0.75)';
          portalCtx.shadowBlur = 18;
          portalCtx.stroke();
          portalCtx.restore();
        }

        // B. 340 颗星尘粒子（传送门环带炸散 + 梵高星空常驻闪烁）
        var bgStarAlpha = clamp01((p - 0.56) / 0.24);
        portalCtx.save();
        for (var k = 0; k < stars.length; k++) {
          var st = stars[k];
          var tw = 0.42 + 0.58 * Math.sin(sec * st.twinkleSpeed + st.twinklePhase);
          var sx, sy, alpha, sz;

          if (st.isPortal) {
            if (portalActivity <= 0.015) { continue; }
            var ang = st.angle + portalEase * 1.6 * (st.orbitSpeed >= 0 ? 1 : -1) + sec * st.orbitSpeed * 0.35;
            var r = portalR * st.radNorm;
            sx = cx + Math.cos(ang) * r;
            sy = cy + Math.sin(ang) * r;
            alpha = portalActivity * tw * 0.95;
            sz = st.size * (0.7 + portalActivity * 0.55);
          } else {
            if (bgStarAlpha <= 0.01) { continue; }
            sx = st.bgX * pw - smoothMX * 8;
            sy = st.bgY * ph - smoothMY * 6;
            alpha = bgStarAlpha * tw * 0.78;
            sz = st.size;
          }

          if (st.hue === 'orange') {
            portalCtx.fillStyle = 'rgba(255, 130, 54, ' + alpha.toFixed(3) + ')';
          } else if (st.hue === 'gold') {
            portalCtx.fillStyle = 'rgba(255, 232, 178, ' + alpha.toFixed(3) + ')';
          } else {
            portalCtx.fillStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
          }
          portalCtx.beginPath();
          portalCtx.arc(sx, sy, sz, 0, Math.PI * 2);
          portalCtx.fill();

          // 偶尔给较亮恒星画极细十字星芒
          if (sz > 2.1 && alpha > 0.55) {
            portalCtx.strokeStyle = portalCtx.fillStyle;
            portalCtx.lineWidth = 0.7;
            portalCtx.beginPath();
            portalCtx.moveTo(sx - sz * 2.4, sy);
            portalCtx.lineTo(sx + sz * 2.4, sy);
            portalCtx.moveTo(sx, sy - sz * 2.4);
            portalCtx.lineTo(sx, sy + sz * 2.4);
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
        window.scrollTo({ top: topAbs + scrollable * 0.82, behavior: reduceMotion ? 'auto' : 'smooth' });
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

  /* ── 对外暴露重播接口（供 Ctrl+K 控制台调用） ── */
  global.ShoganCinema = {
    replayIntro: playIntro,
    skipIntro: finishIntro
  };

  /* ── 启动 ── */
  resizeIntroCanvas();
  resizePortalCanvas();
  computeScrollProgress();
  window.requestAnimationFrame(renderStage);

  if (document.readyState === 'complete') {
    playIntro();
  } else {
    window.addEventListener('load', playIntro, { once: true });
  }
})(window);
