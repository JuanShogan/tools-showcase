/* ═══════════════════════════════════════════════════════════
   SHOGAN LAB // KSKBL 机密画廊 & 原声 BGM 模块（零依赖原生 JS）
   - 主页 Ctrl+K 命中 kskbl 时在用户手势内同步调用 open({ autoPlay: true })，
     确保全浏览器 0ms 立即出声，避免跨页跳转触发自动播放拦截；
   - 平时不挂载图/音 DOM，主页首屏零额外流量；
   - 同时兼容独立访问 kskbl.html（自动尝试播放，若被拦截则提供一键解锁条与首次点击即播）。
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

  var AUDIO_SRC = 'assets/vault/kskbl-bgm.mp3';
  var THEME_KEY = 'shogan_theme_v2';
  var THEMES = [
    { id: 'carbon',  meta: '#0c0d0f' },
    { id: 'braun',   meta: '#e8e6e0' },
    { id: 'oscillo', meta: '#070d0a' }
  ];

  var COPY_PACKS = {
    'zh-CN': {
      badge: 'ACCESS GRANTED // PASSCODE: KSKBL',
      title: 'KSKBL 机密档案',
      sub: '隐藏口令验证通过。原声 BGM 已同步启动，以下 7 份高能珍藏影像已全量解密，点击任意画面可全屏灯箱检视（支持 ← / → 切图与幻灯片连播）。',
      bgmOn: 'BGM 播放中',
      bgmOff: 'BGM 已暂停',
      bgmBlocked: '▶ 点此开启原声 BGM',
      shuffle: '随机排序',
      slide: '幻灯轮播',
      theme: '换肤',
      back: '← 返回主页',
      zoom: '全屏检视 ↗',
      autoPlay: '▶ 自动播放',
      autoStop: '❚❚ 暂停轮播',
      audioPlaying: 'PLAYING',
      audioPaused: 'PAUSED',
      tags: ['双马尾特写', '合影留念', '调查兵团 · 双马尾', '调查兵团 · 敬礼', '走廊玫瑰', '礼服蝶结', '二次元双拼']
    },
    'zh-TW': {
      badge: 'ACCESS GRANTED // PASSCODE: KSKBL',
      title: 'KSKBL 機密檔案',
      sub: '隱藏口令驗證通過。原聲 BGM 已同步啟動，以下 7 份高能珍藏影像已全量解密，點擊任意畫面可全螢幕燈箱檢視（支援 ← / → 切圖與投影片連播）。',
      bgmOn: 'BGM 播放中',
      bgmOff: 'BGM 已暫停',
      bgmBlocked: '▶ 點此開啟原聲 BGM',
      shuffle: '隨機排序',
      slide: '投影片播放',
      theme: '換膚',
      back: '← 返回主頁',
      zoom: '全螢幕檢視 ↗',
      autoPlay: '▶ 自動播放',
      autoStop: '❚❚ 暫停輪播',
      audioPlaying: 'PLAYING',
      audioPaused: 'PAUSED',
      tags: ['雙馬尾特寫', '合影留念', '調查兵團 · 雙馬尾', '調查兵團 · 敬禮', '走廊玫瑰', '禮服蝶結', '二次元雙拼']
    },
    'en': {
      badge: 'ACCESS GRANTED // PASSCODE: KSKBL',
      title: 'KSKBL Secret Vault',
      sub: 'Passcode accepted & BGM engaged. All 7 classified easter-egg specimens are decrypted. Click any frame for fullscreen inspection (← / → / ESC).',
      bgmOn: 'BGM Playing',
      bgmOff: 'BGM Paused',
      bgmBlocked: '▶ Tap to Play BGM',
      shuffle: 'Shuffle',
      slide: 'Slideshow',
      theme: 'Theme',
      back: '← Back Home',
      zoom: 'Inspect ↗',
      autoPlay: '▶ Autoplay',
      autoStop: '❚❚ Pause',
      audioPlaying: 'PLAYING',
      audioPaused: 'PAUSED',
      tags: ['Twin-Tails Close-Up', 'Duo Portrait', 'Scout Corps · Twin-Tails', 'Scout Corps · Salute', 'Hallway Rose', 'Bow-Tie Vest', 'Anime Diptych']
    },
    'ja': {
      badge: 'ACCESS GRANTED // PASSCODE: KSKBL',
      title: 'KSKBL 機密アーカイブ',
      sub: '隠しパスコード認証完了＆BGM再生中。7点の秘蔵イメージを復号しました。クリックで全画面ライトボックス表示（← / → / ESC 対応）。',
      bgmOn: 'BGM 再生中',
      bgmOff: 'BGM 停止中',
      bgmBlocked: '▶ タップしてBGM再生',
      shuffle: 'シャッフル',
      slide: 'スライドショー',
      theme: 'テーマ',
      back: '← ホームへ',
      zoom: '拡大表示 ↗',
      autoPlay: '▶ 自動再生',
      autoStop: '❚❚ 一時停止',
      audioPlaying: 'PLAYING',
      audioPaused: 'PAUSED',
      tags: ['ツインテール接写', 'ツーショット', '調査兵団・ツインテ', '調査兵団・正装', '廊下のバラ', '蝶ネクタイ', '二次元二枚組']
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

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cycleThemeFallback() {
    if (global.ShoganTheme && typeof global.ShoganTheme.cycle === 'function') {
      global.ShoganTheme.cycle();
      return;
    }
    var cur = document.documentElement.getAttribute('data-theme') || 'carbon';
    var idx = 0;
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === cur) { idx = i; break; }
    }
    var next = THEMES[(idx + 1) % THEMES.length];
    document.documentElement.setAttribute('data-theme', next.id);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) { meta.setAttribute('content', next.meta); }
    try { localStorage.setItem(THEME_KEY, next.id); } catch (_) {}
  }

  /* ── 音频实例（单例，首次触发才设 src，主页零预载） ── */
  var audioEl = null;
  var bgmBlocked = false;
  var unlockBound = false;

  function ensureAudio() {
    if (!audioEl) {
      audioEl = new Audio();
      audioEl.loop = true;
      audioEl.preload = 'auto';
      audioEl.volume = 0.85;
      audioEl.src = AUDIO_SRC;
      audioEl.addEventListener('play', syncAudioUI);
      audioEl.addEventListener('pause', syncAudioUI);
      audioEl.addEventListener('ended', syncAudioUI);
    }
    return audioEl;
  }

  function startAudioSync() {
    if (global.ShoganFrog && typeof global.ShoganFrog.pause === 'function') {
      global.ShoganFrog.pause();
    }
    var a = ensureAudio();
    try { a.currentTime = 0; } catch (_) {}
    var p = a.play();
    bgmBlocked = false;
    syncAudioUI();
    if (p && typeof p.then === 'function') {
      p.then(function () {
        bgmBlocked = false;
        syncAudioUI();
      }).catch(function () {
        bgmBlocked = true;
        syncAudioUI();
        bindFirstGestureUnlock();
      });
    }
  }

  function stopAudio() {
    if (!audioEl) { return; }
    try {
      audioEl.pause();
      audioEl.currentTime = 0;
    } catch (_) {}
    bgmBlocked = false;
    syncAudioUI();
  }

  function pauseAudio() {
    if (!audioEl || audioEl.paused) { return; }
    try { audioEl.pause(); } catch (_) {}
    bgmBlocked = false;
    syncAudioUI();
  }

  function toggleAudio() {
    var a = ensureAudio();
    if (a.paused) {
      if (global.ShoganFrog && typeof global.ShoganFrog.pause === 'function') {
        global.ShoganFrog.pause();
      }
      var p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(function () { bgmBlocked = false; syncAudioUI(); }).catch(function () {});
      }
    } else {
      a.pause();
      bgmBlocked = false;
      syncAudioUI();
    }
  }

  function bindFirstGestureUnlock() {
    if (unlockBound) { return; }
    unlockBound = true;
    var resume = function () {
      unlockBound = false;
      document.removeEventListener('pointerdown', resume, true);
      document.removeEventListener('keydown', resume, true);
      if (isOpen && bgmBlocked && audioEl && audioEl.paused) {
        var p = audioEl.play();
        if (p && typeof p.then === 'function') {
          p.then(function () { bgmBlocked = false; syncAudioUI(); }).catch(function () {});
        }
      }
    };
    document.addEventListener('pointerdown', resume, true);
    document.addEventListener('keydown', resume, true);
  }

  /* ── DOM 状态 ── */
  var rootEl = null;
  var lbEl = null;
  var isOpen = false;
  var isStandalone = false;
  var items = [];
  var currentIdx = 0;
  var slideTimer = null;
  var SLIDE_MS = 3200;

  var els = {};

  function buildItems() {
    var ui = getCopy();
    if (!items.length) {
      items = [1, 2, 3, 4, 5, 6, 7].map(function (n, i) {
        var code = 'KSKBL-' + String(n).padStart(2, '0');
        return {
          num: n,
          id: code,
          src: 'assets/vault/kskbl-' + String(n).padStart(2, '0') + '.jpg',
          tag: ui.tags[i] || code,
          res: ''
        };
      });
    } else {
      items.forEach(function (it) {
        it.tag = ui.tags[it.num - 1] || it.id;
      });
    }
  }

  function syncAudioUI() {
    if (!els.bgmBtn) { return; }
    var ui = getCopy();
    var playing = Boolean(audioEl && !audioEl.paused);
    els.bgmBtn.classList.toggle('is-playing', playing);
    els.bgmBtn.classList.toggle('is-blocked', !playing && bgmBlocked);
    els.bgmBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    if (els.bgmLabel) {
      els.bgmLabel.textContent = playing ? ui.bgmOn : (bgmBlocked ? ui.bgmBlocked : ui.bgmOff);
    }
    if (els.audioStatusVal) {
      els.audioStatusVal.textContent = playing ? ui.audioPlaying : ui.audioPaused;
    }
  }

  function syncCopy() {
    if (!rootEl) { return; }
    var ui = getCopy();
    buildItems();
    els.badge.textContent = ui.badge;
    els.title.textContent = ui.title;
    els.sub.textContent = ui.sub;
    els.lblShuffle.textContent = ui.shuffle;
    els.lblSlide.textContent = ui.slide;
    els.lblTheme.textContent = ui.theme;
    els.backBtn.textContent = ui.back;
    if (els.lbAutoBtn) {
      els.lbAutoBtn.textContent = slideTimer ? ui.autoStop : ui.autoPlay;
    }
    syncAudioUI();
  }

  function ensureDom() {
    if (rootEl) { return; }

    rootEl = document.createElement('div');
    rootEl.id = 'kskblVaultOverlay';
    rootEl.className = 'vault-overlay';
    rootEl.setAttribute('aria-hidden', 'true');
    rootEl.innerHTML =
      '<div class="vault-page">' +
        '<div class="hero-ambient" aria-hidden="true">' +
          '<span class="orb orb-1"></span>' +
          '<span class="orb orb-2"></span>' +
          '<span class="hero-grid"></span>' +
        '</div>' +
        '<nav class="vault-nav" aria-label="Vault Navigation">' +
          '<div class="vault-nav-in">' +
            '<button class="vault-brand" id="vBrandBack" type="button">' +
              '<span class="brand-dot" aria-hidden="true"></span>' +
              '<span>SHOGAN LAB // <em>KSKBL</em></span>' +
            '</button>' +
            '<div class="vault-nav-actions">' +
              '<button class="vault-btn vault-bgm-btn" id="vBgmBtn" type="button" aria-pressed="false">' +
                '<span class="vault-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
                '<span id="vBgmLabel">BGM</span>' +
              '</button>' +
              '<button class="vault-btn" id="vShuffleBtn" type="button">⇄ <span class="vault-btn-label" id="vLblShuffle"></span></button>' +
              '<button class="vault-btn" id="vSlideBtn" type="button">▶ <span class="vault-btn-label" id="vLblSlide"></span></button>' +
              '<button class="vault-btn" id="vThemeBtn" type="button">◐ <span class="vault-btn-label" id="vLblTheme"></span></button>' +
              '<button class="vault-btn primary" id="vBackBtn" type="button"></button>' +
            '</div>' +
          '</div>' +
        '</nav>' +
        '<header class="vault-hero">' +
          '<div class="vault-hero-in">' +
            '<p class="eyebrow"><span class="eyebrow-pill"><span class="live-dot" aria-hidden="true"></span><span id="vBadge"></span></span></p>' +
            '<h1 class="vault-title" id="vTitle"></h1>' +
            '<p class="vault-sub" id="vSub"></p>' +
            '<div class="vault-meta-bar">' +
              '<span><i></i>CODE <b>KSKBL</b></span>' +
              '<span>FILES <b>07 / 07</b></span>' +
              '<span>AUDIO <b id="vAudioStatus">READY</b></span>' +
              '<span>KEYS <b>← → / ESC</b></span>' +
            '</div>' +
          '</div>' +
        '</header>' +
        '<main class="vault-main">' +
          '<div class="vault-masonry" id="vGrid"></div>' +
        '</main>' +
      '</div>';

    lbEl = document.createElement('div');
    lbEl.id = 'kskblLightbox';
    lbEl.className = 'lb-overlay';
    lbEl.setAttribute('aria-hidden', 'true');
    lbEl.setAttribute('role', 'dialog');
    lbEl.setAttribute('aria-modal', 'true');
    lbEl.setAttribute('aria-label', 'KSKBL Lightbox');
    lbEl.innerHTML =
      '<div class="lb-top">' +
        '<div class="lb-meta">' +
          '<em id="vLbCounter">01 / 07</em>' +
          '<span id="vLbCaption"></span>' +
          '<small id="vLbRes"></small>' +
        '</div>' +
        '<div class="lb-controls">' +
          '<button class="lb-ctrl-btn" id="vLbAutoBtn" type="button"></button>' +
          '<button class="lb-ctrl-btn" id="vLbCloseBtn" type="button">ESC ✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="lb-progress"><i id="vLbProgress"></i></div>' +
      '<div class="lb-stage" id="vLbStage">' +
        '<button class="lb-arrow lb-prev" id="vLbPrevBtn" type="button" aria-label="Previous">‹</button>' +
        '<img id="vLbImg" alt="KSKBL Archive Item">' +
        '<button class="lb-arrow lb-next" id="vLbNextBtn" type="button" aria-label="Next">›</button>' +
      '</div>' +
      '<div class="lb-thumbs" id="vLbThumbs"></div>';

    document.body.appendChild(rootEl);
    document.body.appendChild(lbEl);

    els = {
      brandBack: rootEl.querySelector('#vBrandBack'),
      bgmBtn: rootEl.querySelector('#vBgmBtn'),
      bgmLabel: rootEl.querySelector('#vBgmLabel'),
      shuffleBtn: rootEl.querySelector('#vShuffleBtn'),
      slideBtn: rootEl.querySelector('#vSlideBtn'),
      themeBtn: rootEl.querySelector('#vThemeBtn'),
      backBtn: rootEl.querySelector('#vBackBtn'),
      lblShuffle: rootEl.querySelector('#vLblShuffle'),
      lblSlide: rootEl.querySelector('#vLblSlide'),
      lblTheme: rootEl.querySelector('#vLblTheme'),
      badge: rootEl.querySelector('#vBadge'),
      title: rootEl.querySelector('#vTitle'),
      sub: rootEl.querySelector('#vSub'),
      audioStatusVal: rootEl.querySelector('#vAudioStatus'),
      grid: rootEl.querySelector('#vGrid'),
      lbCounter: lbEl.querySelector('#vLbCounter'),
      lbCaption: lbEl.querySelector('#vLbCaption'),
      lbRes: lbEl.querySelector('#vLbRes'),
      lbAutoBtn: lbEl.querySelector('#vLbAutoBtn'),
      lbCloseBtn: lbEl.querySelector('#vLbCloseBtn'),
      lbProgress: lbEl.querySelector('#vLbProgress'),
      lbStage: lbEl.querySelector('#vLbStage'),
      lbPrevBtn: lbEl.querySelector('#vLbPrevBtn'),
      lbNextBtn: lbEl.querySelector('#vLbNextBtn'),
      lbImg: lbEl.querySelector('#vLbImg'),
      lbThumbs: lbEl.querySelector('#vLbThumbs')
    };

    var exitAction = function () {
      sound('click');
      if (isStandalone) {
        stopAudio();
        global.location.href = 'index.html';
      } else {
        closeVault();
      }
    };

    els.brandBack.addEventListener('click', exitAction);
    els.backBtn.addEventListener('click', exitAction);
    els.bgmBtn.addEventListener('click', function () {
      sound('click');
      toggleAudio();
    });
    els.shuffleBtn.addEventListener('click', function () {
      sound('pop');
      for (var i = items.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = items[i]; items[i] = items[j]; items[j] = tmp;
      }
      renderGrid();
    });
    els.slideBtn.addEventListener('click', function () {
      openLightbox(0, true);
    });
    els.themeBtn.addEventListener('click', function () {
      sound('pop');
      cycleThemeFallback();
    });

    els.lbPrevBtn.addEventListener('click', function () {
      sound('tick');
      showSlide(currentIdx - 1);
      if (slideTimer) { startAuto(); }
    });
    els.lbNextBtn.addEventListener('click', function () {
      sound('tick');
      showSlide(currentIdx + 1);
      if (slideTimer) { startAuto(); }
    });
    els.lbCloseBtn.addEventListener('click', closeLightbox);
    els.lbAutoBtn.addEventListener('click', function () {
      sound('click');
      if (slideTimer) { stopAuto(); } else { startAuto(); }
    });
    els.lbStage.addEventListener('click', function (e) {
      if (e.target === els.lbStage) { closeLightbox(); }
    });

    var touchStartX = 0;
    lbEl.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches[0]) { touchStartX = e.touches[0].clientX; }
    }, { passive: true });
    lbEl.addEventListener('touchend', function (e) {
      if (!e.changedTouches || !e.changedTouches[0]) { return; }
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) {
        showSlide(dx > 0 ? currentIdx - 1 : currentIdx + 1);
        if (slideTimer) { startAuto(); }
      }
    }, { passive: true });

    document.addEventListener('keydown', function (e) {
      if (!isOpen) { return; }
      if (lbEl.classList.contains('open')) {
        if (e.key === 'Escape') { e.stopImmediatePropagation(); closeLightbox(); }
        else if (e.key === 'ArrowLeft') { sound('tick'); showSlide(currentIdx - 1); if (slideTimer) { startAuto(); } }
        else if (e.key === 'ArrowRight') { sound('tick'); showSlide(currentIdx + 1); if (slideTimer) { startAuto(); } }
        else if (e.key === ' ') { e.preventDefault(); if (slideTimer) { stopAuto(); } else { startAuto(); } }
        return;
      }
      if (e.key === 'Escape' && !isStandalone) {
        e.stopImmediatePropagation();
        closeVault();
      }
    });

    global.addEventListener('hashchange', function () {
      if (!isStandalone && isOpen && global.location.hash !== '#kskbl') {
        closeVault(true);
      }
    });

    if (global.ToolboxI18n && global.ToolboxI18n.onChange) {
      global.ToolboxI18n.onChange(function () {
        if (rootEl) {
          syncCopy();
          renderGrid();
        }
      });
    }
  }

  function renderGrid() {
    var ui = getCopy();
    els.grid.innerHTML = items.map(function (it, idx) {
      return (
        '<figure class="vault-card" tabindex="0" role="button" data-idx="' + idx + '" style="--delay:' + (idx * 0.05).toFixed(3) + 's">' +
          '<div class="vault-card-head">' +
            '<span class="vault-card-id"><i></i>' + escapeHtml(it.id) + '</span>' +
            '<span class="vault-card-res" data-res-id="' + escapeHtml(it.id) + '">' + escapeHtml(it.res || 'LOADING…') + '</span>' +
          '</div>' +
          '<div class="vault-img-wrap">' +
            '<img src="' + escapeHtml(it.src) + '" alt="' + escapeHtml(it.id + ' - ' + it.tag) + '" loading="lazy" data-item-id="' + escapeHtml(it.id) + '">' +
            '<span class="vault-zoom-tag">' + escapeHtml(ui.zoom) + '</span>' +
          '</div>' +
          '<figcaption class="vault-card-foot">' +
            '<span>SPECIMEN #' + String(idx + 1).padStart(2, '0') + '</span>' +
            '<span class="vault-tag-chip">' + escapeHtml(it.tag) + '</span>' +
          '</figcaption>' +
        '</figure>'
      );
    }).join('');

    els.grid.querySelectorAll('img[data-item-id]').forEach(function (img) {
      var updateRes = function () {
        if (!img.naturalWidth) { return; }
        var id = img.getAttribute('data-item-id');
        var resText = img.naturalWidth + ' × ' + img.naturalHeight;
        items.forEach(function (x) { if (x.id === id) { x.res = resText; } });
        var badge = els.grid.querySelector('[data-res-id="' + id + '"]');
        if (badge) { badge.textContent = resText; }
        if (lbEl && lbEl.classList.contains('open') && items[currentIdx] && items[currentIdx].id === id) {
          els.lbRes.textContent = resText;
        }
      };
      if (img.complete) { updateRes(); }
      else { img.addEventListener('load', updateRes); }
    });

    els.grid.querySelectorAll('.vault-card').forEach(function (card) {
      var open = function () {
        openLightbox(parseInt(card.getAttribute('data-idx'), 10) || 0, false);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });

    renderThumbs();
  }

  function renderThumbs() {
    els.lbThumbs.innerHTML = items.map(function (it, idx) {
      return (
        '<button class="lb-thumb' + (idx === currentIdx ? ' active' : '') + '" type="button" data-thumb="' + idx + '" aria-label="' + escapeHtml(it.id) + '">' +
          '<img src="' + escapeHtml(it.src) + '" alt="' + escapeHtml(it.id) + '">' +
        '</button>'
      );
    }).join('');
    els.lbThumbs.querySelectorAll('.lb-thumb').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sound('tick');
        showSlide(parseInt(btn.getAttribute('data-thumb'), 10) || 0);
        if (slideTimer) { restartProgress(); }
      });
    });
  }

  function showSlide(idx) {
    currentIdx = (idx + items.length) % items.length;
    var it = items[currentIdx];
    els.lbImg.src = it.src;
    els.lbImg.alt = it.id + ' - ' + it.tag;
    els.lbCounter.textContent = String(currentIdx + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
    els.lbCaption.textContent = it.id + ' · ' + it.tag;
    els.lbRes.textContent = it.res || '';
    els.lbThumbs.querySelectorAll('.lb-thumb').forEach(function (b, i) {
      b.classList.toggle('active', i === currentIdx);
    });
  }

  function restartProgress() {
    if (!els.lbProgress) { return; }
    els.lbProgress.style.transition = 'none';
    els.lbProgress.style.width = '0%';
    void els.lbProgress.offsetWidth;
    els.lbProgress.style.transition = 'width ' + SLIDE_MS + 'ms linear';
    els.lbProgress.style.width = '100%';
  }

  function stopAuto() {
    global.clearInterval(slideTimer);
    slideTimer = null;
    if (els.lbAutoBtn) {
      els.lbAutoBtn.classList.remove('active');
      els.lbAutoBtn.textContent = getCopy().autoPlay;
    }
    if (els.lbProgress) {
      els.lbProgress.style.transition = 'none';
      els.lbProgress.style.width = '0%';
    }
  }

  function startAuto() {
    stopAuto();
    if (els.lbAutoBtn) {
      els.lbAutoBtn.classList.add('active');
      els.lbAutoBtn.textContent = getCopy().autoStop;
    }
    restartProgress();
    slideTimer = global.setInterval(function () {
      showSlide(currentIdx + 1);
      restartProgress();
    }, SLIDE_MS);
  }

  function openLightbox(idx, autoStart) {
    sound('pop');
    showSlide(idx);
    lbEl.classList.add('open');
    lbEl.setAttribute('aria-hidden', 'false');
    if (autoStart) { startAuto(); } else { stopAuto(); }
  }

  function closeLightbox() {
    if (!lbEl || !lbEl.classList.contains('open')) { return; }
    stopAuto();
    lbEl.classList.remove('open');
    lbEl.setAttribute('aria-hidden', 'true');
  }

  /* ── 打开 / 关闭彩蛋画廊 ── */
  function openVault(opts) {
    opts = opts || {};
    isStandalone = Boolean(opts.standalone);

    // 1. 优先在用户手势调用栈内同步触发音频播放，确保浏览器 100% 放行不静音自动播放
    if (opts.autoPlay !== false) {
      startAudioSync();
    }

    // 2. 懒挂载画廊 DOM（首次触发才加载图片）
    ensureDom();
    syncCopy();
    renderGrid();

    isOpen = true;
    rootEl.classList.toggle('is-standalone', isStandalone);
    rootEl.classList.add('open');
    rootEl.setAttribute('aria-hidden', 'false');
    rootEl.scrollTop = 0;

    if (!isStandalone) {
      document.body.classList.add('modal-open');
      try {
        if (global.location.hash !== '#kskbl') {
          global.history.pushState({ kskbl: true }, '', '#kskbl');
        }
      } catch (_) {}
    }

    syncAudioUI();
  }

  function closeVault(fromHash) {
    if (!isOpen) { return; }
    closeLightbox();
    stopAudio();
    isOpen = false;
    if (rootEl) {
      rootEl.classList.remove('open');
      rootEl.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('modal-open');
    if (!fromHash && !isStandalone && global.location.hash === '#kskbl') {
      try {
        global.history.replaceState(null, '', global.location.pathname + global.location.search);
      } catch (_) {}
    }
  }

  global.ShoganVault = {
    open: openVault,
    close: closeVault,
    toggleAudio: toggleAudio,
    pauseAudio: pauseAudio,
    isOpen: function () { return isOpen; },
    isPlaying: function () { return Boolean(audioEl && !audioEl.paused); }
  };
})(window);
