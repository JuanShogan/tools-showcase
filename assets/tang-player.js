/* ═══════════════════════════════════════════════════════════
   SHOGAN LAB // 「来点唐曲」精密随身音频台（TANG-DECK 31）
   - 经典非模块化零依赖原生 JS，支持 HTTP 与双击 index.html 离线运行
   - 特性：
     * Fisher-Yates 洗牌队列（不连续重复）+ 真实播放历史栈（上一曲/下一曲）
     * 播放/暂停、随机切一首、糖度分区筛选（全部 / 全糖 / 周唐伦）、进度条拖拽、静音
     * 可展开 31 首曲库抽屉 + 本地音频即时选歌试播（URL.createObjectURL）
     * 收起为左下角悬浮药丸（与右下角回到顶部零冲突，切页不中断音乐）
     * 与 kskbl 彩蛋 BGM 自动互斥不串音，支持系统 MediaSession 媒体键
     * 完整联动 4 语（zh-CN / zh-TW / en / ja）与 3 套工业皮肤
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

  var COPY_PACKS = {
    'zh-CN': {
      deckBrand: 'SHOGAN RADIO // TANG-DECK 31',
      playing: '播放中',
      paused: '已暂停',
      pending: '待导入音频',
      localTag: '本地试播',
      btnPrev: '上一曲',
      btnPlay: '播放',
      btnPause: '暂停',
      btnNext: '下一曲',
      btnShuffle: '随机换一首',
      btnList: '展开曲库清单',
      btnMute: '静音切换',
      btnMin: '收起为悬浮药丸',
      btnExpand: '展开播放器',
      btnClose: '关闭播放器',
      btnImport: '＋ 本地试播',
      btnBili: 'B站原曲 ↗',
      drawerTitle: '唐笑🍬 精选曲库',
      readyCount: '站内音频就绪 {ready}/{total}',
      pendingBanner: '当前为 31 首曲库预览（音频待导入 assets/tang/raw/ 后运行压制脚本）。现在也可点右上角「＋ 本地试播」选本机 mp3/m4a 立即实测，或点右侧 ↗ 听 B 站原曲。',
      toastRoll: '🍬 已随机切到：{title}',
      toastPending: '🍬 已抽中《{title}》— 放入音频运行压制脚本即可站内播放，也可点「＋ 本地试播」先听',
      toastLoadedLocal: '✦ 已载入 {n} 首本地音频，开始随机播放！',
      toastAudioErr: '该曲音频文件尚未就绪，已跳过或可前往 B 站收听',
      toastNoTracks: '当前分区暂无曲目',
      toastMuted: '唐曲播放器已静音',
      toastUnmuted: '唐曲播放器已恢复音量',
      toastEmptyPool: '该分区暂无可播曲目'
    },
    'zh-TW': {
      deckBrand: 'SHOGAN RADIO // TANG-DECK 31',
      playing: '播放中',
      paused: '已暫停',
      pending: '待匯入音訊',
      localTag: '本機試播',
      btnPrev: '上一曲',
      btnPlay: '播放',
      btnPause: '暫停',
      btnNext: '下一曲',
      btnShuffle: '隨機換一首',
      btnList: '展開曲庫清單',
      btnMute: '靜音切換',
      btnMin: '收起為懸浮藥丸',
      btnExpand: '展開播放器',
      btnClose: '關閉播放器',
      btnImport: '＋ 本機試播',
      btnBili: 'B站原曲 ↗',
      drawerTitle: '唐笑🍬 精選曲庫',
      readyCount: '站內音訊就緒 {ready}/{total}',
      pendingBanner: '目前為 31 首曲庫預覽（音訊待匯入 assets/tang/raw/ 後執行壓制腳本）。現在也可點右上角「＋ 本機試播」選本機 mp3/m4a 立即實測，或點右側 ↗ 聽 B 站原曲。',
      toastRoll: '🍬 已隨機切到：{title}',
      toastPending: '🍬 已抽中《{title}》— 放入音訊執行壓制腳本即可站內播放，也可點「＋ 本機試播」先聽',
      toastLoadedLocal: '✦ 已載入 {n} 首本機音訊，開始隨機播放！',
      toastAudioErr: '該曲音訊檔尚未就緒，可前往 B 站收聽',
      toastNoTracks: '目前分區暫無曲目',
      toastMuted: '唐曲播放器已靜音',
      toastUnmuted: '唐曲播放器已恢復音量',
      toastEmptyPool: '該分區暫無可播曲目'
    },
    'en': {
      deckBrand: 'SHOGAN RADIO // TANG-DECK 31',
      playing: 'PLAYING',
      paused: 'PAUSED',
      pending: 'AUDIO PENDING',
      localTag: 'LOCAL',
      btnPrev: 'Previous track',
      btnPlay: 'Play',
      btnPause: 'Pause',
      btnNext: 'Next track',
      btnShuffle: 'Shuffle next',
      btnList: 'Toggle playlist',
      btnMute: 'Toggle mute',
      btnMin: 'Minimize to pill',
      btnExpand: 'Expand deck',
      btnClose: 'Close player',
      btnImport: '+ Local Audio',
      btnBili: 'Bilibili ↗',
      drawerTitle: 'Tang Radio · Curated 31',
      readyCount: '{ready}/{total} tracks ready',
      pendingBanner: '31-track curated catalog loaded (drop audio into assets/tang/raw/ and run import script). You can test right now with "+ Local Audio" or open any track on Bilibili ↗.',
      toastRoll: '🍬 Now shuffled: {title}',
      toastPending: '🍬 Picked "{title}" — drop audio & run import script to play inline, or use "+ Local Audio"',
      toastLoadedLocal: '✦ Loaded {n} local audio track(s) — playing now!',
      toastAudioErr: 'Audio file not ready yet — open on Bilibili or import locally',
      toastNoTracks: 'No tracks in this filter',
      toastMuted: 'Tang Radio muted',
      toastUnmuted: 'Tang Radio unmuted',
      toastEmptyPool: 'No tracks in this section'
    },
    'ja': {
      deckBrand: 'SHOGAN RADIO // TANG-DECK 31',
      playing: '再生中',
      paused: '一時停止',
      pending: '音声未読込',
      localTag: 'ローカル',
      btnPrev: '前の曲',
      btnPlay: '再生',
      btnPause: '一時停止',
      btnNext: '次の曲',
      btnShuffle: 'ランダム切替',
      btnList: 'プレイリスト',
      btnMute: 'ミュート切替',
      btnMin: 'ミニ表示へ格納',
      btnExpand: 'デッキを展開',
      btnClose: '閉じる',
      btnImport: '＋ ローカル試聴',
      btnBili: 'Bilibili ↗',
      drawerTitle: '唐笑🍬 厳選31曲',
      readyCount: '準備完了 {ready}/{total}',
      pendingBanner: '31曲リスト読込済み（assets/tang/raw/ へ音声を入れて変換スクリプトを実行するとサイト内再生できます）。「＋ ローカル試聴」で手元の音源を今すぐ試すことも可能です。',
      toastRoll: '🍬 ランダム選曲：{title}',
      toastPending: '🍬 「{title}」を選曲 — 音声変換後にサイト内再生できます（「＋ ローカル試聴」対応）',
      toastLoadedLocal: '✦ ローカル音源 {n} 曲を読み込みました！',
      toastAudioErr: 'この曲の音声ファイルは未準備です',
      toastNoTracks: 'このカテゴリに曲がありません',
      toastMuted: 'ミュートしました',
      toastUnmuted: 'ミュートを解除しました',
      toastEmptyPool: 'このカテゴリに曲がありません'
    }
  };

  function getLang() {
    if (global.ToolboxI18n && global.ToolboxI18n.getLang) {
      return global.ToolboxI18n.getLang();
    }
    try { return localStorage.getItem('toolbox_lang_v1') || 'zh-CN'; } catch (_) { return 'zh-CN'; }
  }

  function uiText(key, vars) {
    var pack = COPY_PACKS[getLang()] || COPY_PACKS['zh-CN'];
    var str = pack[key] !== undefined ? pack[key] : (COPY_PACKS['zh-CN'][key] || key);
    if (!vars) { return str; }
    return str.replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] !== undefined ? String(vars[k]) : '{' + k + '}';
    });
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
    }, 3000);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTime(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[\s\-_·|｜【】\[\]()（）《》「」“”"'!！?？,，.。:：~～]+/g, '');
  }

  /* ── 载入曲库数据（独立克隆，支持运行时挂载本地试播 URL） ── */
  var manifest = global.SHOGAN_TANG_MANIFEST || {
    collectionTitle: '唐笑🍬',
    collectionUrl: 'https://b23.tv/eeGz032',
    sections: [{ id: 'all', label: { 'zh-CN': '全部', 'zh-TW': '全部', 'en': 'All', 'ja': 'すべて' } }],
    tracks: []
  };

  var sections = (manifest.sections || []).slice();
  var tracks = (manifest.tracks || []).map(function (t) {
    return {
      id: t.id,
      bvid: t.bvid || '',
      section: t.section || 'full',
      title: t.title || t.id,
      rawTitle: t.rawTitle || t.title || t.id,
      duration: Number(t.duration) || 0,
      durationText: t.durationText || formatTime(t.duration),
      file: t.file || '',
      ready: Boolean(t.ready),
      blobUrl: '',
      isLocalOnly: false
    };
  });

  function isTrackPlayable(t) {
    return Boolean(t && (t.blobUrl || (t.ready && t.file)));
  }

  function getTrackSrc(t) {
    if (!t) { return ''; }
    return t.blobUrl || (t.ready ? t.file : '');
  }

  function getSectionLabel(secId) {
    var lang = getLang();
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].id === secId) {
        var lbl = sections[i].label || {};
        return lbl[lang] || lbl['zh-CN'] || secId;
      }
    }
    return secId;
  }

  /* ── 播放器状态 ── */
  var audioEl = null;
  var dockEl = null;
  var els = {};
  var isOpen = false;
  var isMinimized = false;
  var isDrawerOpen = false;
  var activeSection = 'all';
  var currentTrack = null;
  var isPlaying = false;
  var isMuted = false;
  var isSeeking = false;
  var localExtraSeq = 0;

  // 洗牌队列与真实播放历史栈
  var shuffleBag = [];
  var playHistory = [];
  var historyPos = -1;

  function getFilteredTracks(secId) {
    var s = secId || activeSection;
    if (s === 'all') { return tracks.slice(); }
    return tracks.filter(function (t) { return t.section === s; });
  }

  function getPlayableCount(list) {
    var arr = list || tracks;
    var n = 0;
    for (var i = 0; i < arr.length; i++) {
      if (isTrackPlayable(arr[i])) { n++; }
    }
    return n;
  }

  function getRollPool() {
    var filtered = getFilteredTracks(activeSection);
    var playable = filtered.filter(isTrackPlayable);
    // 如果当前分区有已就绪音频，优先只在可播曲目中随机；否则在整个分区 31 首里随机预览
    return playable.length ? playable : filtered;
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function refillShuffleBag(avoidId) {
    var pool = getRollPool();
    if (!pool.length) { shuffleBag = []; return; }
    shuffleBag = shuffleArray(pool);
    if (shuffleBag.length > 1 && avoidId && shuffleBag[0].id === avoidId) {
      var swapIdx = 1 + Math.floor(Math.random() * (shuffleBag.length - 1));
      var tmp = shuffleBag[0];
      shuffleBag[0] = shuffleBag[swapIdx];
      shuffleBag[swapIdx] = tmp;
    }
  }

  function popNextShuffledTrack() {
    var pool = getRollPool();
    if (!pool.length) { return null; }
    // 清理不在当前有效池中的袋内元素
    var poolSet = {};
    pool.forEach(function (t) { poolSet[t.id] = true; });
    shuffleBag = shuffleBag.filter(function (t) { return Boolean(poolSet[t.id]); });

    if (!shuffleBag.length) {
      refillShuffleBag(currentTrack ? currentTrack.id : null);
    }
    if (shuffleBag.length > 1 && currentTrack && shuffleBag[0].id === currentTrack.id) {
      var first = shuffleBag.shift();
      shuffleBag.push(first);
    }
    return shuffleBag.shift() || pool[0];
  }

  function pushHistory(track) {
    if (!track) { return; }
    if (historyPos >= 0 && playHistory[historyPos] && playHistory[historyPos].id === track.id) {
      return;
    }
    if (historyPos < playHistory.length - 1) {
      playHistory = playHistory.slice(0, historyPos + 1);
    }
    playHistory.push(track);
    if (playHistory.length > 80) {
      playHistory.shift();
    }
    historyPos = playHistory.length - 1;
  }

  /* ── 音频核心（懒创建，主页未点击前零加载） ── */
  function ensureAudio() {
    if (audioEl) { return audioEl; }
    audioEl = new Audio();
    audioEl.preload = 'metadata';
    audioEl.volume = 0.88;

    audioEl.addEventListener('play', function () {
      isPlaying = true;
      // 互斥暂停 kskbl 彩蛋 BGM，避免双音轨串音
      if (global.ShoganVault && typeof global.ShoganVault.pauseAudio === 'function') {
        global.ShoganVault.pauseAudio();
      }
      updateMediaSession();
      syncUI();
    });

    audioEl.addEventListener('pause', function () {
      isPlaying = false;
      syncUI();
    });

    audioEl.addEventListener('timeupdate', function () {
      if (!isSeeking) { syncProgress(); }
    });

    audioEl.addEventListener('loadedmetadata', function () {
      if (currentTrack && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        currentTrack.duration = Math.round(audioEl.duration);
        currentTrack.durationText = formatTime(currentTrack.duration);
      }
      syncProgress();
    });

    audioEl.addEventListener('ended', function () {
      isPlaying = false;
      nextTrack(true);
    });

    audioEl.addEventListener('error', function () {
      if (!currentTrack || !getTrackSrc(currentTrack)) { return; }
      isPlaying = false;
      showToast(uiText('toastAudioErr'));
      syncUI();
    });

    return audioEl;
  }

  function updateMediaSession() {
    if (!('mediaSession' in navigator) || !currentTrack) { return; }
    try {
      if (typeof global.MediaMetadata === 'function') {
        navigator.mediaSession.metadata = new global.MediaMetadata({
          title: currentTrack.title,
          artist: 'SHOGAN LAB · ' + getSectionLabel(currentTrack.section),
          album: manifest.collectionTitle || '唐笑🍬'
        });
      }
      navigator.mediaSession.setActionHandler('play', function () { resumePlay(); });
      navigator.mediaSession.setActionHandler('pause', function () { pausePlay(); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { prevTrack(); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { nextTrack(false); });
    } catch (_) {}
  }

  function loadAndPlay(track, opts) {
    opts = opts || {};
    if (!track) {
      showToast(uiText('toastNoTracks'));
      return;
    }

    ensureDom();
    currentTrack = track;
    if (!opts.skipHistory) { pushHistory(track); }

    var a = ensureAudio();
    var src = getTrackSrc(track);

    if (src) {
      if (a.getAttribute('data-track-id') !== track.id || a.src !== src) {
        a.setAttribute('data-track-id', track.id);
        a.src = src;
        try { a.currentTime = 0; } catch (_) {}
      }
      if (opts.autoPlay !== false) {
        if (global.ShoganVault && typeof global.ShoganVault.pauseAudio === 'function') {
          global.ShoganVault.pauseAudio();
        }
        var p = a.play();
        if (p && typeof p.then === 'function') {
          p.then(function () {
            isPlaying = true;
            syncUI();
          }).catch(function () {
            isPlaying = false;
            syncUI();
          });
        }
      }
      if (opts.announce) {
        showToast(uiText('toastRoll', { title: track.title }));
      }
    } else {
      // 尚未导入实体音频文件：安全停止旧音轨并展示预览状态，绝不抛出未捕获错误
      try {
        a.pause();
        a.removeAttribute('src');
        a.removeAttribute('data-track-id');
      } catch (_) {}
      isPlaying = false;
      if (opts.announce) {
        showToast(uiText('toastPending', { title: track.title }));
      }
    }

    syncUI();
    renderDrawerList();
  }

  function resumePlay() {
    if (!currentTrack) {
      openRandom({ announce: true });
      return;
    }
    var src = getTrackSrc(currentTrack);
    if (!src) {
      sound('click');
      // 未导入音频时点击播放：打开曲库提示或提示本地试播
      if (!isDrawerOpen) {
        isDrawerOpen = true;
        isMinimized = false;
      }
      showToast(uiText('toastPending', { title: currentTrack.title }));
      syncUI();
      return;
    }
    var a = ensureAudio();
    if (a.getAttribute('data-track-id') !== currentTrack.id) {
      a.setAttribute('data-track-id', currentTrack.id);
      a.src = src;
    }
    if (global.ShoganVault && typeof global.ShoganVault.pauseAudio === 'function') {
      global.ShoganVault.pauseAudio();
    }
    var p = a.play();
    if (p && typeof p.then === 'function') {
      p.catch(function () {});
    }
  }

  function pausePlay() {
    if (audioEl && !audioEl.paused) {
      audioEl.pause();
    }
    isPlaying = false;
    syncUI();
  }

  function togglePlayPause() {
    sound('click');
    if (isPlaying && audioEl && !audioEl.paused) {
      pausePlay();
    } else {
      resumePlay();
    }
  }

  function nextTrack(fromEnded) {
    if (!fromEnded) { sound('click'); }
    if (historyPos >= 0 && historyPos < playHistory.length - 1) {
      historyPos++;
      loadAndPlay(playHistory[historyPos], { skipHistory: true, autoPlay: true, announce: !fromEnded });
      return;
    }
    var next = popNextShuffledTrack();
    if (!next) { showToast(uiText('toastEmptyPool')); return; }
    loadAndPlay(next, { autoPlay: true, announce: !fromEnded });
  }

  function prevTrack() {
    sound('click');
    if (historyPos > 0) {
      historyPos--;
      loadAndPlay(playHistory[historyPos], { skipHistory: true, autoPlay: true, announce: true });
      return;
    }
    // 历史首位时回绕到当前曲库上一首
    var pool = getRollPool();
    if (!pool.length) { showToast(uiText('toastEmptyPool')); return; }
    var idx = currentTrack ? pool.findIndex(function (t) { return t.id === currentTrack.id; }) : 0;
    var prev = pool[(idx - 1 + pool.length) % pool.length];
    loadAndPlay(prev, { autoPlay: true, announce: true });
  }

  function shuffleNext() {
    sound('pop');
    var next = popNextShuffledTrack();
    if (!next) { showToast(uiText('toastEmptyPool')); return; }
    loadAndPlay(next, { autoPlay: true, announce: true });
  }

  function openDock() {
    ensureDom();
    isOpen = true;
    isMinimized = false;
    syncUI();
  }

  function openRandom(opts) {
    opts = opts || {};
    sound('pop');
    ensureDom();
    isOpen = true;
    isMinimized = false;
    var picked = popNextShuffledTrack();
    if (!picked) {
      showToast(uiText('toastNoTracks'));
      syncUI();
      return;
    }
    loadAndPlay(picked, { autoPlay: true, announce: opts.announce !== false });
  }

  function handleTopbarClick() {
    if (!isOpen) {
      openRandom({ announce: true });
      return;
    }
    if (isMinimized) {
      sound('pop');
      isMinimized = false;
      if (currentTrack && isTrackPlayable(currentTrack) && !isPlaying) {
        resumePlay();
      } else {
        syncUI();
      }
      return;
    }
    // 已展开时点击顶栏按钮：有可播音频就切换播放/暂停；未导入音频时随机抽一首新歌
    if (currentTrack && isTrackPlayable(currentTrack)) {
      togglePlayPause();
    } else {
      shuffleNext();
    }
  }

  function closeDock() {
    sound('click');
    pausePlay();
    isOpen = false;
    isMinimized = false;
    isDrawerOpen = false;
    syncUI();
  }

  function toggleMinimize() {
    sound('click');
    isMinimized = !isMinimized;
    if (isMinimized) { isDrawerOpen = false; }
    syncUI();
  }

  function toggleDrawer() {
    sound('click');
    isDrawerOpen = !isDrawerOpen;
    if (isDrawerOpen) { isMinimized = false; }
    syncUI();
    if (isDrawerOpen) { renderDrawerList(); }
  }

  function toggleMute() {
    sound('click');
    isMuted = !isMuted;
    if (audioEl) { audioEl.muted = isMuted; }
    showToast(isMuted ? uiText('toastMuted') : uiText('toastUnmuted'));
    syncUI();
  }

  function setSection(secId) {
    if (activeSection === secId) { return; }
    sound('click');
    activeSection = secId;
    shuffleBag = [];
    renderFilterTabs();
    renderDrawerList();
  }

  /* ── 本地临时选歌试播（支持按 BV 号/标题自动匹配或新增曲目） ── */
  function matchLocalFileToTrack(fileName) {
    var base = String(fileName || '').replace(/\.[^.]+$/, '');
    var bv = base.match(/BV[0-9A-Za-z]{10}/i);
    if (bv) {
      var bvLow = bv[0].toLowerCase();
      for (var i = 0; i < tracks.length; i++) {
        if ((tracks[i].bvid || '').toLowerCase() === bvLow) { return tracks[i]; }
      }
    }
    var idm = base.match(/\b(T\d{2})\b/i);
    if (idm) {
      var tid = idm[1].toUpperCase();
      for (var j = 0; j < tracks.length; j++) {
        if (tracks[j].id === tid) { return tracks[j]; }
      }
    }
    var norm = normalizeText(base);
    if (norm.length >= 3) {
      for (var k = 0; k < tracks.length; k++) {
        var tn = normalizeText(tracks[k].title);
        if (tn && (norm.indexOf(tn) !== -1 || tn.indexOf(norm) !== -1)) {
          return tracks[k];
        }
      }
    }
    return null;
  }

  function handleLocalFiles(fileList) {
    if (!fileList || !fileList.length) { return; }
    var added = [];
    for (var i = 0; i < fileList.length; i++) {
      var f = fileList[i];
      if (!f) { continue; }
      var url = URL.createObjectURL(f);
      var hit = matchLocalFileToTrack(f.name);
      if (hit) {
        if (hit.blobUrl) { try { URL.revokeObjectURL(hit.blobUrl); } catch (_) {} }
        hit.blobUrl = url;
        added.push(hit);
      } else {
        localExtraSeq++;
        var cleanTitle = f.name.replace(/\.[^.]+$/, '');
        var extra = {
          id: 'L' + String(localExtraSeq).padStart(2, '0'),
          bvid: '',
          section: activeSection === 'jay' ? 'jay' : 'full',
          title: cleanTitle,
          rawTitle: cleanTitle,
          duration: 0,
          durationText: '--:--',
          file: '',
          ready: false,
          blobUrl: url,
          isLocalOnly: true
        };
        tracks.unshift(extra);
        added.push(extra);
      }
    }
    if (!added.length) { return; }
    shuffleBag = [];
    sound('success');
    showToast(uiText('toastLoadedLocal', { n: added.length }));
    renderFilterTabs();
    renderDrawerList();
    loadAndPlay(added[0], { autoPlay: true, announce: false });
  }

  /* ── 懒挂载悬浮播放器 DOM ── */
  function ensureDom() {
    if (dockEl) { return; }

    dockEl = document.createElement('aside');
    dockEl.id = 'tangDock';
    dockEl.className = 'tang-dock';
    dockEl.setAttribute('role', 'region');
    dockEl.setAttribute('aria-label', 'Tang Radio Player');
    dockEl.setAttribute('aria-hidden', 'true');

    dockEl.innerHTML =
      '<div class="tang-drawer" id="tangDrawer" aria-hidden="true">' +
        '<div class="tang-drawer-head">' +
          '<div class="tang-drawer-meta">' +
            '<strong id="tangDrawerTitle"></strong>' +
            '<span class="tang-ready-badge" id="tangReadyBadge"></span>' +
          '</div>' +
          '<div class="tang-drawer-actions">' +
            '<button type="button" class="tang-import-btn" id="tangImportBtn"></button>' +
            '<a class="tang-bili-all" id="tangBiliAll" target="_blank" rel="noopener">B站合集 ↗</a>' +
          '</div>' +
        '</div>' +
        '<div class="tang-pending-note" id="tangPendingNote"></div>' +
        '<div class="tang-filters" id="tangFilters" role="tablist"></div>' +
        '<ul class="tang-list" id="tangList" role="listbox"></ul>' +
      '</div>' +

      '<div class="tang-chassis">' +
        '<div class="tang-scrub-wrap">' +
          '<input class="tang-scrub" id="tangScrub" type="range" min="0" max="1000" value="0" aria-label="Seek audio">' +
          '<span class="tang-scrub-fill" id="tangScrubFill"></span>' +
        '</div>' +

        '<div class="tang-main">' +
          '<button type="button" class="tang-disc-btn" id="tangDiscBtn" aria-label="Toggle deck">' +
            '<span class="tang-disc" aria-hidden="true"><i></i></span>' +
          '</button>' +

          '<div class="tang-info">' +
            '<div class="tang-meta-row">' +
              '<span class="tang-code" id="tangCode">T01</span>' +
              '<span class="tang-sugar-tag" id="tangSugarTag">全糖</span>' +
              '<span class="tang-state-pill" id="tangStatePill"></span>' +
              '<span class="tang-clock" id="tangClock">00:00 / 00:00</span>' +
            '</div>' +
            '<div class="tang-title-row">' +
              '<p class="tang-title" id="tangTitle">—</p>' +
              '<a class="tang-track-bili" id="tangTrackBili" target="_blank" rel="noopener">↗</a>' +
            '</div>' +
          '</div>' +

          '<div class="tang-controls">' +
            '<button type="button" class="tang-ctl" id="tangPrevBtn">' +
              '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3h1.6v10H3V3zm2.6 5L13 3.2v9.6L5.6 8z" fill="currentColor"/></svg>' +
            '</button>' +
            '<button type="button" class="tang-ctl primary" id="tangPlayBtn">' +
              '<span class="tang-ico-play" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4.2 2.6L13.4 8l-9.2 5.4V2.6z" fill="currentColor"/></svg></span>' +
              '<span class="tang-ico-pause" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.5 2.8h3.2v10.4H3.5V2.8zm5.8 0h3.2v10.4H9.3V2.8z" fill="currentColor"/></svg></span>' +
            '</button>' +
            '<button type="button" class="tang-ctl" id="tangNextBtn">' +
              '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11.4 3H13v10h-1.6V3zM3 3.2L10.4 8 3 12.8V3.2z" fill="currentColor"/></svg>' +
            '</button>' +
            '<button type="button" class="tang-ctl is-shuffle" id="tangShuffleBtn">' +
              '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11.2 2.5l2.8 2.3-2.8 2.3V5.6H9.9c-.6 0-1.1.3-1.4.8L6.2 10c-.6.9-1.6 1.5-2.7 1.5H2v-1.5h1.5c.6 0 1.1-.3 1.4-.8L7.2 5.6c.6-.9 1.6-1.5 2.7-1.5h1.3V2.5zM2 4.1h1.5c1.1 0 2.1.6 2.7 1.5l.4.6-.9 1.4-.8-1.2c-.3-.5-.8-.8-1.4-.8H2V4.1zm6.8 5.2l.9-1.4.2.3c.3.5.8.8 1.4.8h1.3V7.5l2.8 2.3-2.8 2.3v-1.5h-1.3c-1.1 0-2.1-.6-2.7-1.5l.2.2z" fill="currentColor"/></svg>' +
            '</button>' +
          '</div>' +

          '<div class="tang-utils">' +
            '<button type="button" class="tang-util" id="tangListBtn">' +
              '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.2 3.5h11.6V5H2.2V3.5zm0 3.7h11.6v1.5H2.2V7.2zm0 3.8h7.8v1.5H2.2V11z" fill="currentColor"/></svg>' +
            '</button>' +
            '<button type="button" class="tang-util tang-mute-btn" id="tangMuteBtn">' +
              '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h2.8L8.5 3v10L4.8 10H2V6zm8.4-.7l1.1-1.1A5.2 5.2 0 0 1 13 8a5.2 5.2 0 0 1-1.5 3.8l-1.1-1.1A3.7 3.7 0 0 0 11.5 8c0-1-.4-2-1.1-2.7z" fill="currentColor"/></svg>' +
            '</button>' +
            '<button type="button" class="tang-util" id="tangMinBtn">' +
              '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6.2L8 10.7l4.5-4.5-1.1-1.1L8 8.5 4.6 5.1 3.5 6.2z" fill="currentColor"/></svg>' +
            '</button>' +
            '<button type="button" class="tang-util tang-close-btn" id="tangCloseBtn">✕</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<input type="file" id="tangLocalInput" accept="audio/*,video/mp4,video/webm" multiple hidden>';

    document.body.appendChild(dockEl);

    els = {
      drawer: dockEl.querySelector('#tangDrawer'),
      drawerTitle: dockEl.querySelector('#tangDrawerTitle'),
      readyBadge: dockEl.querySelector('#tangReadyBadge'),
      importBtn: dockEl.querySelector('#tangImportBtn'),
      biliAll: dockEl.querySelector('#tangBiliAll'),
      pendingNote: dockEl.querySelector('#tangPendingNote'),
      filters: dockEl.querySelector('#tangFilters'),
      list: dockEl.querySelector('#tangList'),
      scrub: dockEl.querySelector('#tangScrub'),
      scrubFill: dockEl.querySelector('#tangScrubFill'),
      discBtn: dockEl.querySelector('#tangDiscBtn'),
      code: dockEl.querySelector('#tangCode'),
      sugarTag: dockEl.querySelector('#tangSugarTag'),
      statePill: dockEl.querySelector('#tangStatePill'),
      clock: dockEl.querySelector('#tangClock'),
      title: dockEl.querySelector('#tangTitle'),
      trackBili: dockEl.querySelector('#tangTrackBili'),
      prevBtn: dockEl.querySelector('#tangPrevBtn'),
      playBtn: dockEl.querySelector('#tangPlayBtn'),
      nextBtn: dockEl.querySelector('#tangNextBtn'),
      shuffleBtn: dockEl.querySelector('#tangShuffleBtn'),
      listBtn: dockEl.querySelector('#tangListBtn'),
      muteBtn: dockEl.querySelector('#tangMuteBtn'),
      minBtn: dockEl.querySelector('#tangMinBtn'),
      closeBtn: dockEl.querySelector('#tangCloseBtn'),
      localInput: dockEl.querySelector('#tangLocalInput')
    };

    if (els.biliAll) {
      els.biliAll.href = manifest.collectionUrl || manifest.shortUrl || 'https://b23.tv/eeGz032';
    }

    els.prevBtn.addEventListener('click', prevTrack);
    els.playBtn.addEventListener('click', togglePlayPause);
    els.nextBtn.addEventListener('click', function () { nextTrack(false); });
    els.shuffleBtn.addEventListener('click', shuffleNext);
    els.listBtn.addEventListener('click', toggleDrawer);
    els.muteBtn.addEventListener('click', toggleMute);
    els.minBtn.addEventListener('click', toggleMinimize);
    els.closeBtn.addEventListener('click', closeDock);
    els.discBtn.addEventListener('click', function () {
      if (isMinimized) { toggleMinimize(); } else { toggleDrawer(); }
    });

    els.importBtn.addEventListener('click', function () {
      sound('click');
      els.localInput.value = '';
      els.localInput.click();
    });
    els.localInput.addEventListener('change', function () {
      if (els.localInput.files && els.localInput.files.length) {
        handleLocalFiles(els.localInput.files);
      }
    });

    els.scrub.addEventListener('input', function () {
      isSeeking = true;
      var ratio = Number(els.scrub.value) / 1000;
      els.scrubFill.style.width = (ratio * 100).toFixed(2) + '%';
      if (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        els.clock.textContent = formatTime(ratio * audioEl.duration) + ' / ' + formatTime(audioEl.duration);
      }
    });
    els.scrub.addEventListener('change', function () {
      isSeeking = false;
      if (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        try { audioEl.currentTime = (Number(els.scrub.value) / 1000) * audioEl.duration; } catch (_) {}
      }
    });

    els.filters.addEventListener('click', function (e) {
      var btn = e.target.closest('.tang-filter-btn[data-sec]');
      if (!btn) { return; }
      setSection(btn.getAttribute('data-sec'));
    });

    els.list.addEventListener('click', function (e) {
      if (e.target.closest('.tang-row-ext')) { return; }
      var row = e.target.closest('.tang-row[data-tid]');
      if (!row) { return; }
      var tid = row.getAttribute('data-tid');
      var hit = tracks.filter(function (t) { return t.id === tid; })[0];
      if (hit) {
        sound('click');
        loadAndPlay(hit, { autoPlay: true, announce: !isTrackPlayable(hit) });
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isDrawerOpen) {
        isDrawerOpen = false;
        syncUI();
      }
    });

    renderFilterTabs();
    renderDrawerList();
    syncUI();
  }

  function renderFilterTabs() {
    if (!els.filters) { return; }
    els.filters.innerHTML = sections.map(function (s) {
      var count = s.id === 'all'
        ? tracks.length
        : tracks.filter(function (t) { return t.section === s.id; }).length;
      var active = s.id === activeSection;
      return (
        '<button type="button" role="tab" class="tang-filter-btn' + (active ? ' active' : '') + '"' +
        ' aria-selected="' + (active ? 'true' : 'false') + '" data-sec="' + escapeHtml(s.id) + '">' +
          '<span>' + escapeHtml(getSectionLabel(s.id)) + '</span>' +
          '<em>' + count + '</em>' +
        '</button>'
      );
    }).join('');
  }

  function renderDrawerList() {
    if (!els.list) { return; }
    var list = getFilteredTracks(activeSection);
    var readyTotal = getPlayableCount(tracks);

    if (els.drawerTitle) { els.drawerTitle.textContent = uiText('drawerTitle'); }
    if (els.readyBadge) {
      els.readyBadge.textContent = uiText('readyCount', { ready: readyTotal, total: tracks.length });
      els.readyBadge.classList.toggle('is-ready', readyTotal > 0);
    }
    if (els.importBtn) { els.importBtn.textContent = uiText('btnImport'); }
    if (els.pendingNote) {
      els.pendingNote.textContent = uiText('pendingBanner');
      els.pendingNote.style.display = readyTotal === 0 ? '' : 'none';
    }

    els.list.innerHTML = list.map(function (t) {
      var isCurrent = Boolean(currentTrack && currentTrack.id === t.id);
      var playable = isTrackPlayable(t);
      var cls = 'tang-row' +
        (isCurrent ? ' active' : '') +
        (isCurrent && isPlaying ? ' playing' : '') +
        (playable ? ' ready' : ' pending');
      var bLink = t.bvid
        ? '<a class="tang-row-ext" href="https://www.bilibili.com/video/' + encodeURIComponent(t.bvid) + '/" target="_blank" rel="noopener" title="' + escapeHtml(uiText('btnBili')) + '">↗</a>'
        : '';
      var badge = t.blobUrl
        ? '<span class="tang-row-tag local">' + escapeHtml(uiText('localTag')) + '</span>'
        : '<span class="tang-row-tag ' + escapeHtml(t.section) + '">' + escapeHtml(getSectionLabel(t.section)) + '</span>';

      return (
        '<li class="' + cls + '" role="option" aria-selected="' + (isCurrent ? 'true' : 'false') + '" data-tid="' + escapeHtml(t.id) + '">' +
          '<span class="tang-row-id">' + escapeHtml(t.id) + '</span>' +
          '<span class="tang-row-dot" aria-hidden="true"></span>' +
          '<span class="tang-row-title">' + escapeHtml(t.title) + '</span>' +
          badge +
          '<span class="tang-row-dur">' + escapeHtml(t.durationText || '--:--') + '</span>' +
          bLink +
        '</li>'
      );
    }).join('');
  }

  function syncProgress() {
    if (!els.scrub || !els.scrubFill || !els.clock) { return; }
    var cur = 0;
    var dur = currentTrack ? (currentTrack.duration || 0) : 0;
    if (audioEl && currentTrack && isTrackPlayable(currentTrack)) {
      cur = audioEl.currentTime || 0;
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        dur = audioEl.duration;
      }
    }
    var ratio = dur > 0 ? Math.min(Math.max(cur / dur, 0), 1) : 0;
    els.scrub.value = String(Math.round(ratio * 1000));
    els.scrub.disabled = !(currentTrack && isTrackPlayable(currentTrack));
    els.scrubFill.style.width = (ratio * 100).toFixed(2) + '%';
    els.clock.textContent = formatTime(cur) + ' / ' + formatTime(dur);
  }

  function syncTopbarButtons() {
    var topBtn = document.getElementById('tangTrigger');
    if (topBtn) {
      topBtn.classList.toggle('is-open', isOpen);
      topBtn.classList.toggle('is-playing', isPlaying);
      topBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    }
    document.body.classList.toggle('tang-dock-open', isOpen && !isMinimized);
    document.body.classList.toggle('tang-dock-min', isOpen && isMinimized);
  }

  function syncUI() {
    syncTopbarButtons();
    if (!dockEl) { return; }

    dockEl.classList.toggle('open', isOpen);
    dockEl.classList.toggle('is-playing', isPlaying);
    dockEl.classList.toggle('is-minimized', isMinimized);
    dockEl.classList.toggle('drawer-open', isDrawerOpen);
    dockEl.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    if (els.drawer) {
      els.drawer.setAttribute('aria-hidden', isDrawerOpen ? 'false' : 'true');
    }

    var t = currentTrack || tracks[0];
    var playable = isTrackPlayable(t);

    if (t) {
      els.code.textContent = t.id;
      els.sugarTag.textContent = t.blobUrl ? uiText('localTag') : getSectionLabel(t.section);
      els.sugarTag.setAttribute('data-sec', t.blobUrl ? 'local' : t.section);
      els.title.textContent = t.title;
      els.title.title = t.title;
      if (t.bvid) {
        els.trackBili.href = 'https://www.bilibili.com/video/' + encodeURIComponent(t.bvid) + '/';
        els.trackBili.title = uiText('btnBili');
        els.trackBili.style.display = '';
      } else {
        els.trackBili.style.display = 'none';
      }
    }

    var stateLabel = isPlaying ? uiText('playing') : (playable ? uiText('paused') : uiText('pending'));
    els.statePill.textContent = stateLabel;
    els.statePill.classList.toggle('is-live', isPlaying);
    els.statePill.classList.toggle('is-pending', !playable);

    els.prevBtn.setAttribute('aria-label', uiText('btnPrev'));
    els.prevBtn.title = uiText('btnPrev');
    els.playBtn.setAttribute('aria-label', isPlaying ? uiText('btnPause') : uiText('btnPlay'));
    els.playBtn.title = isPlaying ? uiText('btnPause') : uiText('btnPlay');
    els.playBtn.classList.toggle('is-playing', isPlaying);
    els.nextBtn.setAttribute('aria-label', uiText('btnNext'));
    els.nextBtn.title = uiText('btnNext');
    els.shuffleBtn.setAttribute('aria-label', uiText('btnShuffle'));
    els.shuffleBtn.title = uiText('btnShuffle');
    els.listBtn.setAttribute('aria-label', uiText('btnList'));
    els.listBtn.title = uiText('btnList');
    els.listBtn.classList.toggle('active', isDrawerOpen);
    els.muteBtn.setAttribute('aria-label', uiText('btnMute'));
    els.muteBtn.title = uiText('btnMute');
    els.muteBtn.classList.toggle('muted', isMuted);
    els.minBtn.setAttribute('aria-label', isMinimized ? uiText('btnExpand') : uiText('btnMin'));
    els.minBtn.title = isMinimized ? uiText('btnExpand') : uiText('btnMin');
    els.closeBtn.setAttribute('aria-label', uiText('btnClose'));
    els.closeBtn.title = uiText('btnClose');

    syncProgress();
  }

  /* ── 绑定全站触发入口 & 订阅四语切换 ── */
  function bindTriggers() {
    var topBtn = document.getElementById('tangTrigger');
    if (topBtn) {
      topBtn.addEventListener('click', handleTopbarClick);
    }
    var aboutBtn = document.getElementById('aboutTangBtn');
    if (aboutBtn) {
      aboutBtn.addEventListener('click', function () { openRandom({ announce: true }); });
    }
    var footBtn = document.getElementById('footTangBtn');
    if (footBtn) {
      footBtn.addEventListener('click', function () { openRandom({ announce: true }); });
    }
  }

  if (global.ToolboxI18n && global.ToolboxI18n.onChange) {
    global.ToolboxI18n.onChange(function () {
      renderFilterTabs();
      renderDrawerList();
      syncUI();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindTriggers);
  } else {
    bindTriggers();
  }

  global.ShoganTang = {
    open: openDock,
    openRandom: openRandom,
    handleTopbarClick: handleTopbarClick,
    play: resumePlay,
    pause: pausePlay,
    toggle: togglePlayPause,
    next: function () { nextTrack(false); },
    prev: prevTrack,
    shuffleNext: shuffleNext,
    setSection: setSection,
    toggleDrawer: toggleDrawer,
    toggleMinimize: toggleMinimize,
    close: closeDock,
    isOpen: function () { return isOpen; },
    isPlaying: function () { return isPlaying; },
    getState: function () {
      return {
        open: isOpen,
        minimized: isMinimized,
        drawerOpen: isDrawerOpen,
        playing: isPlaying,
        section: activeSection,
        total: tracks.length,
        ready: getPlayableCount(tracks),
        current: currentTrack ? {
          id: currentTrack.id,
          bvid: currentTrack.bvid,
          section: currentTrack.section,
          title: currentTrack.title,
          playable: isTrackPlayable(currentTrack)
        } : null
      };
    }
  };
})(window);
