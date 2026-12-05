/* ═══════════════════════════════════════════════════════════
   SHOGAN LAB 精密造物所 · 纯 Web Audio 机械触感微音引擎（零音频文件）
   默认静音，用户手动开启后提供极其克制的机械微动 / 棘轮刻度反馈。
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'toolbox_sound_enabled';
  var ctx = null;
  var enabled = false;
  var lastTickAt = 0;

  try {
    enabled = localStorage.getItem(STORAGE_KEY) === '1';
  } catch (_) {
    enabled = false;
  }

  function ensureContext() {
    if (!ctx) {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) { return null; }
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playNoiseBurst(audio, duration, freq, q, gainPeak) {
    var length = Math.max(1, Math.floor(audio.sampleRate * duration));
    var buffer = audio.createBuffer(1, length, audio.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      // 指数衰减白噪，模拟键帽/微动瞬间触底
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.28));
    }
    var src = audio.createBufferSource();
    src.buffer = buffer;

    var filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, audio.currentTime);
    filter.Q.setValueAtTime(q, audio.currentTime);

    var gain = audio.createGain();
    gain.gain.setValueAtTime(gainPeak, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, audio.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    src.start();
  }

  function playTone(audio, startFreq, endFreq, duration, gainPeak, type, delay) {
    var now = audio.currentTime + (delay || 0);
    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq && endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  var api = {
    isEnabled: function () {
      return enabled;
    },

    setEnabled: function (val) {
      enabled = Boolean(val);
      try {
        localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
      } catch (_) {}
      var audio = ensureContext();
      if (audio) {
        if (enabled) {
          playTone(audio, 440, 660, 0.08, 0.045, 'triangle', 0);
          playTone(audio, 660, 880, 0.09, 0.04, 'sine', 0.055);
        } else {
          playTone(audio, 520, 320, 0.08, 0.035, 'triangle', 0);
        }
      }
      return enabled;
    },

    toggle: function () {
      return api.setEnabled(!enabled);
    },

    // 清脆机械轴微动声（按钮 / 切换标签）
    click: function () {
      if (!enabled) { return; }
      var audio = ensureContext();
      if (!audio) { return; }
      playNoiseBurst(audio, 0.026, 2200, 1.8, 0.09);
      playTone(audio, 190, 95, 0.035, 0.04, 'triangle', 0);
    },

    // 类似表冠/棘轮的极轻刻度声（滑块 / 对比幕帘拖拽）
    tick: function () {
      if (!enabled) { return; }
      var nowMs = Date.now();
      if (nowMs - lastTickAt < 38) { return; }
      lastTickAt = nowMs;
      var audio = ensureContext();
      if (!audio) { return; }
      playNoiseBurst(audio, 0.014, 3400, 3.0, 0.055);
      playTone(audio, 960, 620, 0.018, 0.018, 'sine', 0);
    },

    // 玻璃气泡轻弹声（打开弹窗 / 命令面板 / 技术标签）
    pop: function () {
      if (!enabled) { return; }
      var audio = ensureContext();
      if (!audio) { return; }
      playTone(audio, 360, 560, 0.075, 0.045, 'sine', 0);
      playNoiseBurst(audio, 0.015, 2600, 2.2, 0.035);
    },

    // 轻快成功提示音（复制成功 / 催更彩蛋 / 无 AI 味通过）
    success: function () {
      if (!enabled) { return; }
      var audio = ensureContext();
      if (!audio) { return; }
      playTone(audio, 587.33, 587.33, 0.09, 0.04, 'sine', 0);
      playTone(audio, 880.0, 880.0, 0.14, 0.045, 'sine', 0.07);
    }
  };

  global.ToolboxSound = api;
})(window);
