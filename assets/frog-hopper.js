/* ═══════════════════════════════════════════════════════════
   SHOGAN LAB // 满屏小跳蛙伴游彩蛋（点击播放 / 暂停 kskbl 原声 BGM）
   - 真实抛物线跳跃物理 + 起跳蓄力压缩 + 落地回弹 + 动态地面阴影
   - 鼠标悬停时主动停稳防躲避，轻轻一点即刻在用户手势内同步出声
   - 播放音乐时进入欢快律动模式（节奏连跳 + 漂浮音符 + 微光状态灯）
   - 零预加载音频（点击才加载 assets/vault/kskbl-bgm.mp3），并与 kskbl 彩蛋自动防串音互斥
   - 兼容 4 语切换、3 套工业皮肤、移动端安全边距与离线双击 index.html
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

  var AUDIO_SRC = 'assets/vault/kskbl-bgm.mp3';
  var SPRITE_SRC = 'assets/frog-hopper.webp';

  var COPY_PACKS = {
    'zh-CN': {
      ariaIdle: '小跳蛙 · 点击播放隐藏彩蛋音乐',
      ariaPlay: '小跳蛙 · 音乐播放中，点击暂停',
      tipIdle: '点我放音乐 ♫',
      tipPlay: '播放中 · 点我暂停',
      toastPlay: '🐸 小跳蛙开唱啦！再次点击小跳蛙可暂停 ♫',
      toastPause: '🐸 小跳蛙先歇一会儿，音乐已暂停'
    },
    'zh-TW': {
      ariaIdle: '小跳蛙 · 點擊播放隱藏彩蛋音樂',
      ariaPlay: '小跳蛙 · 音樂播放中，點擊暫停',
      tipIdle: '點我放音樂 ♫',
      tipPlay: '播放中 · 點我暫停',
      toastPlay: '🐸 小跳蛙開唱啦！再次點擊小跳蛙可暫停 ♫',
      toastPause: '🐸 小跳蛙先歇一會兒，音樂已暫停'
    },
    'en': {
      ariaIdle: 'Hopping Frog · Click to play secret BGM',
      ariaPlay: 'Hopping Frog · BGM playing, click to pause',
      tipIdle: 'Tap for music ♫',
      tipPlay: 'Playing · Tap to pause',
      toastPlay: '🐸 Frog DJ is live! Click the frog again to pause ♫',
      toastPause: '🐸 Frog is taking a breather — music paused'
    },
    'ja': {
      ariaIdle: 'ぴょんぴょんカエル · クリックで隠しBGMを再生',
      ariaPlay: 'ぴょんぴょんカエル · 再生中、クリックで一時停止',
      tipIdle: 'クリックでBGM ♫',
      tipPlay: '再生中 · クリックで停止',
      toastPlay: '🐸 カエルがBGMを再生中！もう一度押すと一時停止 ♫',
      toastPause: '🐸 カエルはひと休み中（BGM一時停止）'
    }
  };

  function getLang() {
    if (global.ToolboxI18n && global.ToolboxI18n.getLang) {
      return global.ToolboxI18n.getLang();
    }
    try { return localStorage.getItem('toolbox_lang_v1') || 'zh-CN'; } catch (_) { return 'zh-CN'; }
  }

  function getCopy() {
    return COPY_PACKS[getLang()] || COPY_PACKS['zh-CN'];
  }

  function sound(fn) {
    if (global.ToolboxSound && typeof global.ToolboxSound[fn] === 'function') {
      global.ToolboxSound[fn]();
    }
  }

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) { return; }
    el.textContent = msg;
    el.classList.add('show');
    global.clearTimeout(showToast._t);
    showToast._t = global.setTimeout(function () {
      el.classList.remove('show');
    }, 2600);
  }

  var reduceMotion = Boolean(
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  /* ── 音频实例（懒加载，首次点击小跳蛙时才请求音频） ── */
  var audioEl = null;
  var isPlaying = false;

  function ensureAudio() {
    if (audioEl) { return audioEl; }
    audioEl = new Audio();
    audioEl.loop = true;
    audioEl.preload = 'auto';
    audioEl.volume = 0.85;
    audioEl.src = AUDIO_SRC;
    audioEl.addEventListener('play', function () {
      isPlaying = true;
      syncUI();
    });
    audioEl.addEventListener('pause', function () {
      isPlaying = false;
      syncUI();
    });
    audioEl.addEventListener('ended', function () {
      isPlaying = false;
      syncUI();
    });
    return audioEl;
  }

  function pauseMusic() {
    if (audioEl && !audioEl.paused) {
      try { audioEl.pause(); } catch (_) {}
    }
    isPlaying = false;
    syncUI();
  }

  function toggleMusic() {
    var a = ensureAudio();
    var copy = getCopy();
    if (a.paused) {
      // 防串音：若 kskbl 彩蛋画廊 BGM 正在播，先暂停它
      if (global.ShoganVault && typeof global.ShoganVault.pauseAudio === 'function') {
        global.ShoganVault.pauseAudio();
      }
      var p = a.play();
      isPlaying = true;
      syncUI();
      if (p && typeof p.then === 'function') {
        p.then(function () {
          isPlaying = true;
          syncUI();
        }).catch(function () {
          isPlaying = false;
          syncUI();
        });
      }
      triggerCelebrationHop();
      burstNotes(5);
      showToast(copy.toastPlay);
    } else {
      a.pause();
      isPlaying = false;
      sound('click');
      syncUI();
      showToast(copy.toastPause);
    }
  }

  /* ── DOM 结构 ── */
  var rootEl = null;
  var liftEl = null;
  var bodyEl = null;
  var shadowEl = null;
  var tipEl = null;
  var notesLayer = null;
  var noteTimer = null;

  /* ── 跳跃物理状态机 ── */
  var state = 'idle'; // idle | crouch | jump | land
  var stateStart = 0;
  var nextHopDelay = 1600;
  var x = 28;
  var startX = 28;
  var targetX = 28;
  var y = 0;
  var jumpPeak = 64;
  var jumpDur = 520;
  var facing = -1; // 原图朝左：1 = 朝左，-1 = 朝右
  var isHovered = false;
  var isEntered = false;
  var rafId = 0;

  function getBounds() {
    var vw = global.innerWidth || document.documentElement.clientWidth || 1280;
    var frogW = vw <= 640 ? 54 : 68;
    var minX = vw <= 640 ? 12 : 20;
    // 右侧留出回到顶部按钮区域，避免停在按钮正下方
    var rightSafe = vw <= 640 ? 74 : 92;
    var maxX = Math.max(minX + 20, vw - frogW - rightSafe);
    return { minX: minX, maxX: maxX, frogW: frogW, vw: vw };
  }

  function clamp(v, lo, hi) {
    return Math.min(Math.max(v, lo), hi);
  }

  function pickNextJump(boosted) {
    var b = getBounds();
    var span = b.maxX - b.minX;
    var minStep = b.vw <= 640 ? 58 : 92;
    var maxStep = Math.min(b.vw <= 640 ? 135 : 225, Math.max(minStep + 20, span * 0.42));
    var step = minStep + Math.random() * (maxStep - minStep);

    // 70% 沿当前方向继续蹦跶，遇到边缘优雅掉头
    var dir = facing === -1 ? 1 : -1;
    if (Math.random() < 0.28) { dir = -dir; }
    if (x + dir * step > b.maxX) { dir = -1; }
    if (x + dir * step < b.minX) { dir = 1; }

    startX = x;
    targetX = clamp(x + dir * step, b.minX, b.maxX);
    if (Math.abs(targetX - startX) < 24 && span > 40) {
      targetX = clamp(startX + (startX < (b.minX + b.maxX) / 2 ? 70 : -70), b.minX, b.maxX);
    }
    facing = targetX >= startX ? -1 : 1;

    if (boosted) {
      jumpPeak = b.vw <= 640 ? 74 : 96;
      jumpDur = 440;
    } else if (isPlaying) {
      jumpPeak = (b.vw <= 640 ? 48 : 62) + Math.random() * 28;
      jumpDur = 390 + Math.random() * 90;
    } else {
      jumpPeak = (b.vw <= 640 ? 38 : 48) + Math.random() * 28;
      jumpDur = 480 + Math.random() * 120;
    }
  }

  function triggerCelebrationHop() {
    if (reduceMotion) { return; }
    var now = performance.now();
    // 原地来个开心小蹦跶（横向略微轻跃，方便用户连续点击）
    var b = getBounds();
    startX = x;
    var tinyShift = (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 18);
    targetX = clamp(x + tinyShift, b.minX, b.maxX);
    facing = targetX >= startX ? -1 : 1;
    jumpPeak = b.vw <= 640 ? 68 : 88;
    jumpDur = 430;
    state = 'jump';
    stateStart = now;
  }

  function spawnNote(offsetX) {
    if (!notesLayer || reduceMotion) { return; }
    var symbols = ['♪', '♫', '♬', '✦'];
    var span = document.createElement('span');
    span.className = 'frog-note';
    span.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    var dx = (offsetX !== undefined ? offsetX : (Math.random() * 34 - 17)).toFixed(1);
    var drift = (Math.random() * 26 - 13).toFixed(1);
    span.style.setProperty('--nx', dx + 'px');
    span.style.setProperty('--ndrift', drift + 'px');
    notesLayer.appendChild(span);
    global.setTimeout(function () {
      if (span.parentNode) { span.parentNode.removeChild(span); }
    }, 1350);
  }

  function burstNotes(count) {
    if (reduceMotion) { return; }
    for (var i = 0; i < count; i++) {
      (function (idx) {
        global.setTimeout(function () {
          spawnNote((idx - (count - 1) / 2) * 12);
        }, idx * 75);
      })(i);
    }
  }

  function syncNoteLoop() {
    global.clearInterval(noteTimer);
    noteTimer = null;
    if (isPlaying && !reduceMotion) {
      noteTimer = global.setInterval(function () {
        if (isPlaying && !document.hidden) {
          spawnNote();
        }
      }, 920);
    }
  }

  function applyPose(posX, posY, sx, sy, tiltDeg) {
    if (!rootEl || !liftEl || !bodyEl || !shadowEl) { return; }
    rootEl.style.transform = 'translate3d(' + posX.toFixed(1) + 'px, 0, 0)';
    liftEl.style.transform = 'translate3d(0, ' + (-posY).toFixed(1) + 'px, 0)';
    var finalSx = (facing * sx).toFixed(3);
    bodyEl.style.transform =
      'rotate(' + tiltDeg.toFixed(2) + 'deg) ' +
      'scale(' + finalSx + ', ' + sy.toFixed(3) + ')';

    // 跳得越高，脚底投影越轻越小
    var liftRatio = clamp(posY / 100, 0, 1);
    var shScale = (1 - liftRatio * 0.42) * (0.94 + sx * 0.08);
    var shAlpha = 1 - liftRatio * 0.58;
    shadowEl.style.transform = 'scale(' + shScale.toFixed(3) + ', 1)';
    shadowEl.style.opacity = shAlpha.toFixed(3);
  }

  function tick(now) {
    rafId = global.requestAnimationFrame(tick);
    if (!isEntered || document.hidden) { return; }

    var elapsed = now - stateStart;

    if (state === 'idle') {
      // 柔和呼吸感
      var breathSpeed = isPlaying ? 0.011 : 0.0038;
      var breathAmp = isPlaying ? 0.048 : 0.024;
      var wave = Math.sin(now * breathSpeed);
      var sy = 1 + wave * breathAmp;
      var sx = 1 - wave * (breathAmp * 0.75);
      applyPose(x, 0, sx, sy, isPlaying ? wave * 2.4 : 0);

      // 悬停时不主动乱跑，确保极易点击
      if (!isHovered && elapsed >= nextHopDelay) {
        pickNextJump(false);
        state = 'crouch';
        stateStart = now;
      }
    } else if (state === 'crouch') {
      var crouchDur = isPlaying ? 95 : 135;
      var p = clamp(elapsed / crouchDur, 0, 1);
      var ease = p * p;
      applyPose(x, 0, 1 + ease * 0.17, 1 - ease * 0.22, 0);
      if (p >= 1) {
        state = 'jump';
        stateStart = now;
      }
    } else if (state === 'jump') {
      var u = clamp(elapsed / jumpDur, 0, 1);
      // 横向略带缓入缓出，纵向标准重力抛物线 4u(1-u)
      var xEase = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      x = startX + (targetX - startX) * xEase;
      y = 4 * u * (1 - u) * jumpPeak;

      var stretch = Math.sin(u * Math.PI);
      var sxJ = 1 - stretch * 0.10;
      var syJ = 1 + stretch * 0.13;
      var tilt = (0.5 - u) * -12 * facing;
      applyPose(x, y, sxJ, syJ, tilt);

      if (u >= 1) {
        x = targetX;
        y = 0;
        state = 'land';
        stateStart = now;
      }
    } else if (state === 'land') {
      var landDur = isPlaying ? 130 : 175;
      var q = clamp(elapsed / landDur, 0, 1);
      // 落地挤压 → 弹性恢复
      var squish = Math.sin(q * Math.PI) * (1 - q * 0.35);
      applyPose(x, 0, 1 + squish * 0.20, 1 - squish * 0.23, 0);
      if (q >= 1) {
        state = 'idle';
        stateStart = now;
        nextHopDelay = isPlaying
          ? (360 + Math.random() * 480)
          : (1450 + Math.random() * 1950);
      }
    }
  }

  function syncUI() {
    if (!rootEl) { return; }
    var copy = getCopy();
    rootEl.classList.toggle('is-playing', isPlaying);
    rootEl.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    rootEl.setAttribute('aria-label', isPlaying ? copy.ariaPlay : copy.ariaIdle);
    if (tipEl) {
      tipEl.textContent = isPlaying ? copy.tipPlay : copy.tipIdle;
    }
    syncNoteLoop();
  }

  function revealFrog() {
    if (isEntered || !rootEl) { return; }
    isEntered = true;
    rootEl.classList.add('is-ready');
    var now = performance.now();
    state = 'idle';
    stateStart = now;
    nextHopDelay = 700;

    if (!reduceMotion) {
      // 出场先轻跳一小步，立刻吸引注意但不唐突
      var b = getBounds();
      startX = b.minX;
      targetX = clamp(b.minX + (b.vw <= 640 ? 44 : 74), b.minX, b.maxX);
      facing = -1;
      jumpPeak = b.vw <= 640 ? 42 : 56;
      jumpDur = 460;
      state = 'jump';
      stateStart = now;
      rafId = global.requestAnimationFrame(tick);
    } else {
      applyPose(x, 0, 1, 1, 0);
    }
  }

  function mount() {
    if (rootEl) { return; }
    var b = getBounds();
    x = b.minX;
    startX = x;
    targetX = x;

    rootEl = document.createElement('button');
    rootEl.id = 'frogHopper';
    rootEl.className = 'frog-hopper';
    rootEl.type = 'button';
    rootEl.setAttribute('aria-pressed', 'false');
    rootEl.innerHTML =
      '<span class="frog-shadow" id="frogShadow" aria-hidden="true"></span>' +
      '<span class="frog-lift" id="frogLift">' +
        '<span class="frog-notes" id="frogNotes" aria-hidden="true"></span>' +
        '<span class="frog-tip" id="frogTip" aria-hidden="true"></span>' +
        '<span class="frog-badge" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="frog-body" id="frogBody">' +
          '<img src="' + SPRITE_SRC + '" alt="Jumping frog" draggable="false" decoding="async">' +
        '</span>' +
      '</span>';

    document.body.appendChild(rootEl);

    liftEl = rootEl.querySelector('#frogLift');
    bodyEl = rootEl.querySelector('#frogBody');
    shadowEl = rootEl.querySelector('#frogShadow');
    tipEl = rootEl.querySelector('#frogTip');
    notesLayer = rootEl.querySelector('#frogNotes');

    syncUI();
    applyPose(x, 0, 1, 1, 0);

    rootEl.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleMusic();
    });
    rootEl.addEventListener('pointerenter', function () {
      isHovered = true;
    });
    rootEl.addEventListener('pointerleave', function () {
      isHovered = false;
      stateStart = performance.now();
    });

    global.addEventListener('resize', function () {
      var nb = getBounds();
      x = clamp(x, nb.minX, nb.maxX);
      startX = clamp(startX, nb.minX, nb.maxX);
      targetX = clamp(targetX, nb.minX, nb.maxX);
      if (reduceMotion) { applyPose(x, 0, 1, 1, 0); }
    }, { passive: true });

    if (global.ToolboxI18n && global.ToolboxI18n.onChange) {
      global.ToolboxI18n.onChange(syncUI);
    }

    // 等首屏曝光开场幕收起后再现身，不抢电影开场戏
    var intro = document.getElementById('artIntroOverlay');
    if (intro && intro.classList.contains('active')) {
      var waitTries = 0;
      var poll = global.setInterval(function () {
        waitTries++;
        if (!intro.classList.contains('active') || waitTries >= 26) {
          global.clearInterval(poll);
          global.setTimeout(revealFrog, 220);
        }
      }, 150);
    } else {
      global.setTimeout(revealFrog, 450);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }

  global.ShoganFrog = {
    toggle: toggleMusic,
    pause: pauseMusic,
    isPlaying: function () { return isPlaying; },
    hopNow: triggerCelebrationHop
  };
})(window);
