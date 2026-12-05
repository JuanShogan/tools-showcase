/* ═══════════════════════════════════════════════════════════
   我的工具箱 · 首屏迷你工作台 & Before/After 拖拽对比幕帘
   三个纯前端真能用的小工具（支持中/繁/英/日四语联动）：
     1. 实验报告「去 AI 味」实时检测器（含对应语言的 AI 套话词库与范例）
     2. Word 代码块 84 半角当量红线尺
     3. ffmpeg 常用命令可视化拼装器
   外加主打作品区的 Before/After 拖拽对比幕帘。
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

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

  /* ═══════════════════════════════════════════════════════════
     1. 首屏工作台 Tab 切换
     ═══════════════════════════════════════════════════════════ */
  var wbTabs = Array.prototype.slice.call(document.querySelectorAll('.wb-tab[data-wb]'));
  var wbPanels = Array.prototype.slice.call(document.querySelectorAll('.wb-panel[data-wb-panel]'));
  var wbUrlLabel = document.getElementById('wbUrlLabel');
  var wbUrlMap = {
    ai: 'toolbox://cn-lab-report/ai-smell-check',
    width: 'toolbox://cn-lab-report/code-width-ruler',
    ffmpeg: 'toolbox://media/ffmpeg-builder'
  };

  function switchWorkbenchTab(name, silent) {
    if (!wbTabs.length) { return; }
    wbTabs.forEach(function (tab) {
      var active = tab.getAttribute('data-wb') === name;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    wbPanels.forEach(function (panel) {
      var active = panel.getAttribute('data-wb-panel') === name;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
    if (wbUrlLabel && wbUrlMap[name]) {
      wbUrlLabel.textContent = wbUrlMap[name];
    }
    if (!silent) { sound('click'); }
  }

  wbTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      switchWorkbenchTab(tab.getAttribute('data-wb'));
    });
  });

  /* ═══════════════════════════════════════════════════════════
     2. 工具 A：多语言「去 AI 味」实时检测器
     ═══════════════════════════════════════════════════════════ */
  var aiInput = document.getElementById('aiInput');
  var aiPreview = document.getElementById('aiPreview');
  var aiScoreNum = document.getElementById('aiScoreNum');
  var aiScoreBar = document.getElementById('aiScoreBar');
  var aiVerdict = document.getElementById('aiVerdict');
  var aiHitCount = document.getElementById('aiHitCount');
  var aiSampleMode = 'bad'; // 'bad' | 'good' | 'custom'

  var AI_RULE_PACKS = {
    'zh-CN': [
      {
        label: '八股衔接',
        tip: '直接按因果或时间推进，删掉模板连接词',
        re: /(首先[，,]?|其次[，,]?|最后[，,]?|综上所述|总而言之|值得注意的是|不难看出|由此可见|显而易见)/g
      },
      {
        label: '空洞大词',
        tip: '换成真实数字（错几个、准确率多少、耗时降了多少）',
        re: /(具有重要意义|效果良好|显著提升|不可或缺|卓越的性能|极高的实用价值|取得了良好的效果|极大地提高了)/g
      },
      {
        label: '假升华结尾',
        tip: '写真实收获、取舍或实验局限，比硬拔高更可信',
        re: /(通过本次实验[，,]?我深刻认识[到了]*|深刻体会到了|受益匪浅|为今后的学习打下了坚实基础)/g
      }
    ],
    'zh-TW': [
      {
        label: '八股銜接',
        tip: '直接依因果或時間推進，刪掉範本連接詞',
        re: /(首先[，,]?|其次[，,]?|最後[，,]?|綜上所述|總而言之|值得注意的是|不難看出|由此可見|顯而易見)/g
      },
      {
        label: '空洞大詞',
        tip: '換成真實數字（錯幾個、準確率多少、耗時降了多少）',
        re: /(具有重要意義|效果良好|顯著提升|不可或缺|卓越的效能|極高的實用價值|取得了良好的效果|極大地提高了)/g
      },
      {
        label: '假昇華結尾',
        tip: '寫真實收穫、取捨或實驗局限，比硬拔高更可信',
        re: /(透過本次實驗[，,]?我深刻認識[到了]*|深刻體會到了|受益匪淺|為今後的學習打下了堅實基礎)/g
      }
    ],
    'en': [
      {
        label: 'Filler',
        tip: 'Drop boilerplate transitions and state the cause directly',
        re: /\b(In conclusion|It is worth noting that|Furthermore|Moreover|Needless to say|In summary)\b/gi
      },
      {
        label: 'AI Buzzword',
        tip: 'Replace vague praise with concrete numbers and error counts',
        re: /\b(delve into|delves into|comprehensive tapestry|remarkable significance|significant improvement|plays a pivotal role|indispensable|testament to)\b/gi
      },
      {
        label: 'Hollow Ending',
        tip: 'State real limitations or next steps instead of lofty clichés',
        re: /\b(deeply appreciate the charm of|invaluable insights for the future|paved the way for)\b/gi
      }
    ],
    'ja': [
      {
        label: '定型接続',
        tip: 'テンプレート的なつなぎ言葉を減らし、因果で直接つなぐ',
        re: /(総じて言うと|注目すべきは|まず第一に|次に注目したいのは|以上を踏まえると|言うまでもなく)/g
      },
      {
        label: '抽象誇張',
        tip: '誤分類件数や具体的な精度など実測値に置き換える',
        re: /(非常に重要な意義|顕著な向上|極めて良好な結果|不可欠な役割|高い実用価値)/g
      },
      {
        label: '過剰な結び',
        tip: '美辞麗句ではなく実際の課題や限界を書く方が説得力がある',
        re: /(本実験を通じて深く実感した|今後の学びに大きな糧となった)/g
      }
    ]
  };

  var AI_SAMPLES = {
    'zh-CN': {
      bad: '综上所述，通过本次实验，我深刻认识到了机器学习的魅力。首先，我们对原始数据进行了清洗与归一化；其次，训练后的支持向量机模型效果良好，分类准确率显著提升，具有极高的实用价值。值得注意的是，RBF 核在本任务中不可或缺，由此可见该方法具有重要意义。',
      good: '45 条测试样本里 RBF 核错 4 个，准确率 91.11%，支持向量 42 个，比线性核少错 1 个。三阶多项式核多错了 2 个，我估计是高次项把类间边界弯得过头了，这一点还没有再做网格验证。实验的短板是样本量偏少且只做了一次 7:3 划分，后续改用五折交叉验证结果会更稳。'
    },
    'zh-TW': {
      bad: '綜上所述，透過本次實驗，我深刻認識到了機器學習的魅力。首先，我們對原始資料進行了清理與正規化；其次，訓練後的支援向量機模型效果良好，分類準確率顯著提升，具有極高的實用價值。值得注意的是，RBF 核在本任務中不可或缺，由此可見該方法具有重要意義。',
      good: '45 筆測試樣本裡 RBF 核錯 4 個，準確率 91.11%，支援向量 42 個，比線性核少錯 1 個。三階多項式核多錯了 2 個，我推測是高次項把類間邊界彎得過頭，這點還沒有做網格驗證。實驗的短板是樣本量偏少且只做了一次 7:3 切分，後續改用五折交叉驗證會更穩。'
    },
    'en': {
      bad: 'In conclusion, this experiment delves into a comprehensive tapestry of SVM classification. It is worth noting that the model achieved a significant improvement with remarkable significance. Moreover, the RBF kernel plays a pivotal role and is indispensable, giving us invaluable insights for the future.',
      good: 'On 45 test samples, RBF SVM missed 4 cases (91.11% accuracy, 42 support vectors), one fewer error than the linear kernel. Degree-3 polynomial missed 2 more—likely overfitting the class boundary, though I did not run a full grid check. One clear limit is the small single 70/30 split; 5-fold CV would be steadier.'
    },
    'ja': {
      bad: '総じて言うと、本実験を通じて深く実感したのは機械学習の魅力である。まず第一に前処理を行い、注目すべきは学習後のSVMが極めて良好な結果と顕著な向上を示した点である。RBFカーネルは不可欠な役割を果たしており、非常に重要な意義を持つ。',
      good: '45件のテスト標本でRBFカーネルの誤分類は4件（正解率91.11%、サポートベクタ42個）となり、線形カーネルより1件少なかった。3次多項式は誤分類が2件増え、境界が曲がりすぎた可能性があるがグリッド検証は未実施。単一の7:3分割なので、次は5分割交差検証で確かめたい。'
    }
  };

  function getActiveRules() {
    var lang = getLang();
    var primary = AI_RULE_PACKS[lang] || AI_RULE_PACKS['zh-CN'];
    // 同时兼容中/繁/英/日混合粘贴，确保中文模式下贴英文也能检出
    var all = primary.slice();
    Object.keys(AI_RULE_PACKS).forEach(function (k) {
      if (k !== lang) { all = all.concat(AI_RULE_PACKS[k]); }
    });
    return all;
  }

  function runAiCheck() {
    if (!aiInput || !aiPreview) { return; }
    var text = aiInput.value || '';
    if (!text.trim()) {
      aiPreview.innerHTML = '<span class="wb-empty">' + escapeHtml(t('wb.ai.empty')) + '</span>';
      if (aiScoreNum) { aiScoreNum.textContent = '0%'; }
      if (aiScoreBar) { aiScoreBar.style.width = '0%'; aiScoreBar.dataset.level = 'clean'; }
      if (aiHitCount) { aiHitCount.textContent = t('wb.ai.hits', { n: 0 }); }
      if (aiVerdict) { aiVerdict.textContent = t('wb.ai.wait'); }
      return;
    }

    var matches = [];
    getActiveRules().forEach(function (rule) {
      rule.re.lastIndex = 0;
      var m;
      while ((m = rule.re.exec(text)) !== null) {
        if (m[0].length === 0) { break; }
        matches.push({
          start: m.index,
          end: m.index + m[0].length,
          text: m[0],
          label: rule.label,
          tip: rule.tip
        });
      }
    });

    matches.sort(function (a, b) {
      return a.start - b.start || b.end - a.end;
    });
    var merged = [];
    var cursor = 0;
    matches.forEach(function (item) {
      if (item.start >= cursor) {
        merged.push(item);
        cursor = item.end;
      }
    });

    var html = '';
    var pos = 0;
    merged.forEach(function (item) {
      if (item.start > pos) {
        html += escapeHtml(text.slice(pos, item.start));
      }
      html += '<mark class="ai-mark" title="' + escapeHtml(item.label + ': ' + item.tip) + '">' +
        escapeHtml(item.text) + '<em class="ai-tag">' + escapeHtml(item.label) + '</em></mark>';
      pos = item.end;
    });
    if (pos < text.length) {
      html += escapeHtml(text.slice(pos));
    }
    aiPreview.innerHTML = html.replace(/\n/g, '<br>');

    var hits = merged.length;
    var unitCount = Math.max(text.replace(/\s+/g, '').length, 24);
    var density = hits === 0 ? 0 : Math.min(100, Math.round(hits * 14 + (hits / (unitCount / 40)) * 18));
    var level = density === 0 ? 'clean' : (density < 45 ? 'warn' : 'danger');

    if (aiScoreNum) { aiScoreNum.textContent = density + '%'; }
    if (aiScoreBar) {
      aiScoreBar.style.width = density + '%';
      aiScoreBar.dataset.level = level;
    }
    if (aiHitCount) { aiHitCount.textContent = t('wb.ai.hits', { n: hits }); }
    if (aiVerdict) {
      if (hits === 0) {
        aiVerdict.textContent = t('wb.ai.verdictClean');
      } else if (density < 45) {
        aiVerdict.textContent = t('wb.ai.verdictWarn');
      } else {
        aiVerdict.textContent = t('wb.ai.verdictDanger');
      }
    }
  }

  function loadAiSample(mode) {
    if (!aiInput) { return; }
    var pack = AI_SAMPLES[getLang()] || AI_SAMPLES['zh-CN'];
    aiSampleMode = mode;
    aiInput.value = mode === 'clear' ? '' : (pack[mode] || pack.bad);
    runAiCheck();
  }

  if (aiInput) {
    loadAiSample('bad');
    aiInput.addEventListener('input', function () {
      aiSampleMode = 'custom';
      runAiCheck();
    });
  }

  document.querySelectorAll('[data-ai-action]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-ai-action');
      sound(act === 'good' ? 'success' : 'click');
      loadAiSample(act);
    });
  });

  /* ═══════════════════════════════════════════════════════════
     3. 工具 B：Word 代码块 84 半角当量红线尺
     ═══════════════════════════════════════════════════════════ */
  var codeInput = document.getElementById('codeWidthInput');
  var codeSlider = document.getElementById('codeLimitSlider');
  var codeLimitVal = document.getElementById('codeLimitVal');
  var codeRulerOut = document.getElementById('codeRulerOut');
  var codeRulerSummary = document.getElementById('codeRulerSummary');

  var CODE_SAMPLE = [
    'def train_and_eval(X_tr, y_tr, X_te, y_te, c_val=1.0):',
    '    clf = SVC(kernel="rbf", C=c_val, gamma="scale")',
    '    clf.fit(X_tr, y_tr)',
    '    # 这行特意写得很长：在 A4 默认版心 8pt Consolas 下超过 84 个半角当量就会在 Word 里折行',
    '    acc = accuracy_score(y_te, clf.predict(X_te))',
    '    print(f"C={c_val:.1f} -> acc={acc:.4f}")',
    '    return clf, acc'
  ].join('\n');

  function charUnits(ch) {
    return ch.charCodeAt(0) <= 127 ? 1 : 2;
  }

  function measureLineUnits(line) {
    var expanded = line.replace(/\t/g, '    ');
    var total = 0;
    for (var i = 0; i < expanded.length; i++) {
      total += charUnits(expanded[i]);
    }
    return { text: expanded, units: total };
  }

  function splitAtLimit(expanded, limit) {
    var acc = 0;
    var cut = expanded.length;
    for (var i = 0; i < expanded.length; i++) {
      var u = charUnits(expanded[i]);
      if (acc + u > limit) { cut = i; break; }
      acc += u;
    }
    return { safe: expanded.slice(0, cut), over: expanded.slice(cut) };
  }

  function renderCodeRuler() {
    if (!codeInput || !codeRulerOut) { return; }
    var limit = parseInt(codeSlider ? codeSlider.value : '84', 10) || 84;
    if (codeLimitVal) { codeLimitVal.textContent = t('wb.width.unit', { n: limit }); }

    var lines = (codeInput.value || '').replace(/\r\n/g, '\n').split('\n');
    var overCount = 0;
    var maxSeen = 0;
    var overLabel = t('wb.width.overTag');
    var emptyLabel = t('wb.width.emptyLine');

    var rowsHtml = lines.map(function (raw, idx) {
      var m = measureLineUnits(raw);
      if (m.units > maxSeen) { maxSeen = m.units; }
      var isOver = m.units > limit;
      if (isOver) { overCount++; }
      var parts = splitAtLimit(m.text, limit);
      var pct = Math.min(100, Math.round((m.units / limit) * 100));
      var contentHtml = m.text.length === 0
        ? '<span class="cr-empty">' + escapeHtml(emptyLabel) + '</span>'
        : escapeHtml(parts.safe) + (parts.over ? '<span class="cr-over-seg">' + escapeHtml(parts.over) + '</span>' : '');

      return (
        '<div class="cr-row' + (isOver ? ' is-over' : '') + '">' +
          '<span class="cr-ln">' + String(idx + 1).padStart(2, '0') + '</span>' +
          '<code class="cr-code">' + contentHtml + '</code>' +
          '<span class="cr-meter" title="' + m.units + ' / ' + limit + '">' +
            '<i style="width:' + pct + '%"></i>' +
          '</span>' +
          '<span class="cr-badge">' + m.units + (isOver ? ' ' + escapeHtml(overLabel) : '') + '</span>' +
        '</div>'
      );
    }).join('');

    codeRulerOut.innerHTML = rowsHtml;
    if (codeRulerSummary) {
      if (overCount === 0) {
        codeRulerSummary.textContent = t('wb.width.summaryOk', { lines: lines.length, max: maxSeen, limit: limit });
        codeRulerSummary.dataset.state = 'ok';
      } else {
        codeRulerSummary.textContent = t('wb.width.summaryOver', { over: overCount, max: maxSeen, limit: limit });
        codeRulerSummary.dataset.state = 'over';
      }
    }
  }

  if (codeInput) {
    codeInput.value = CODE_SAMPLE;
    codeInput.addEventListener('input', renderCodeRuler);
    if (codeSlider) {
      codeSlider.addEventListener('input', function () {
        sound('tick');
        renderCodeRuler();
      });
    }
    renderCodeRuler();
  }

  /* ═══════════════════════════════════════════════════════════
     4. 工具 C：ffmpeg 常用命令可视化拼装器
     ═══════════════════════════════════════════════════════════ */
  var ffPresetBtns = Array.prototype.slice.call(document.querySelectorAll('.ff-preset[data-ff]'));
  var ffInputName = document.getElementById('ffInputName');
  var ffQuality = document.getElementById('ffQuality');
  var ffQualityLabel = document.getElementById('ffQualityLabel');
  var ffQualityVal = document.getElementById('ffQualityVal');
  var ffScaleBtns = Array.prototype.slice.call(document.querySelectorAll('.ff-scale[data-scale]'));
  var ffOutput = document.getElementById('ffOutput');
  var ffCopyBtn = document.getElementById('ffCopyBtn');
  var ffNote = document.getElementById('ffNote');

  var ffState = { preset: 'compress', scale: 'keep', quality: 23 };

  var FF_PRESETS = {
    compress: { labelKey: 'wb.ff.labelCompress', noteKey: 'wb.ff.noteCompress', min: 18, max: 32, def: 23, unit: '' },
    gif:      { labelKey: 'wb.ff.labelGif',      noteKey: 'wb.ff.noteGif',      min: 8,  max: 24, def: 15, unit: ' fps' },
    audio:    { labelKey: 'wb.ff.labelAudio',    noteKey: 'wb.ff.noteAudio',    min: 128, max: 320, def: 192, unit: ' kbps' },
    trim:     { labelKey: 'wb.ff.labelTrim',     noteKey: 'wb.ff.noteTrim',     min: 5,  max: 120, def: 15, unitKey: 'wb.ff.unitSec' }
  };

  function buildFfmpegCmd() {
    var rawIn = (ffInputName && ffInputName.value.trim()) || 'demo.mp4';
    var base = rawIn.replace(/\.[^.]+$/, '') || 'output';
    var q = ffState.quality;
    var vfScale = ffState.scale === 'keep' ? '' : 'scale=-2:' + ffState.scale;

    if (ffState.preset === 'compress') {
      var vf = vfScale ? ' -vf "' + vfScale + '"' : '';
      return 'ffmpeg -i "' + rawIn + '"' + vf +
        ' -c:v libx264 -crf ' + q + ' -preset medium -c:a aac -b:a 128k "' + base + '_small.mp4"';
    }
    if (ffState.preset === 'gif') {
      var w = ffState.scale === 'keep' ? '640' : ffState.scale;
      return 'ffmpeg -i "' + rawIn + '" -vf "fps=' + q + ',scale=' + w +
        ':-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" "' + base + '.gif"';
    }
    if (ffState.preset === 'audio') {
      return 'ffmpeg -i "' + rawIn + '" -vn -c:a libmp3lame -b:a ' + q + 'k "' + base + '.mp3"';
    }
    return 'ffmpeg -ss 00:00:05 -i "' + rawIn + '" -t ' + q + ' -c copy "' + base + '_clip.mp4"';
  }

  function renderFfmpeg() {
    if (!ffOutput) { return; }
    var info = FF_PRESETS[ffState.preset];
    var unit = info.unitKey ? t(info.unitKey) : info.unit;
    if (ffQualityLabel) { ffQualityLabel.textContent = t(info.labelKey); }
    if (ffQualityVal) { ffQualityVal.textContent = ffState.quality + unit; }
    if (ffNote) { ffNote.textContent = t(info.noteKey); }
    ffOutput.textContent = buildFfmpegCmd();
  }

  ffPresetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-ff');
      var info = FF_PRESETS[key];
      if (!info) { return; }
      ffState.preset = key;
      ffState.quality = info.def;
      if (ffQuality) {
        ffQuality.min = String(info.min);
        ffQuality.max = String(info.max);
        ffQuality.step = key === 'audio' ? '32' : '1';
        ffQuality.value = String(info.def);
      }
      ffPresetBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
      sound('click');
      renderFfmpeg();
    });
  });

  ffScaleBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      ffState.scale = btn.getAttribute('data-scale') || 'keep';
      ffScaleBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
      sound('click');
      renderFfmpeg();
    });
  });

  if (ffQuality) {
    ffQuality.addEventListener('input', function () {
      ffState.quality = parseInt(ffQuality.value, 10) || 23;
      sound('tick');
      renderFfmpeg();
    });
  }
  if (ffInputName) { ffInputName.addEventListener('input', renderFfmpeg); }
  if (ffCopyBtn && ffOutput) {
    ffCopyBtn.addEventListener('click', function () {
      var cmd = ffOutput.textContent || '';
      var finish = function () {
        sound('success');
        ffCopyBtn.textContent = t('wb.ff.copied');
        ffCopyBtn.classList.add('copied');
        window.setTimeout(function () {
          ffCopyBtn.textContent = t('wb.ff.copy');
          ffCopyBtn.classList.remove('copied');
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cmd).then(finish).catch(finish);
      } else {
        finish();
      }
    });
  }
  renderFfmpeg();

  /* ═══════════════════════════════════════════════════════════
     5. 主打作品 Before / After 拖拽对比幕帘
     ═══════════════════════════════════════════════════════════ */
  var compareEl = document.getElementById('compareCurtain');
  var compareHandle = document.getElementById('compareHandle');
  var compareQuickBtns = Array.prototype.slice.call(document.querySelectorAll('[data-compare-pos]'));

  if (compareEl && compareHandle) {
    var currentPct = 50;
    var lastBucket = 5;
    var dragging = false;

    function setComparePos(pct, withSound) {
      currentPct = Math.min(96, Math.max(4, pct));
      compareEl.style.setProperty('--split', currentPct.toFixed(1) + '%');
      compareHandle.setAttribute('aria-valuenow', String(Math.round(currentPct)));
      var bucket = Math.floor(currentPct / 10);
      if (withSound && bucket !== lastBucket) {
        lastBucket = bucket;
        sound('tick');
      }
      compareQuickBtns.forEach(function (b) {
        var target = parseFloat(b.getAttribute('data-compare-pos'));
        b.classList.toggle('active', Math.abs(target - currentPct) < 8);
      });
    }

    function updateFromClientX(clientX) {
      var rect = compareEl.getBoundingClientRect();
      if (rect.width <= 0) { return; }
      setComparePos(((clientX - rect.left) / rect.width) * 100, true);
    }

    compareEl.addEventListener('pointerdown', function (e) {
      dragging = true;
      compareEl.classList.add('dragging');
      if (compareEl.setPointerCapture) {
        try { compareEl.setPointerCapture(e.pointerId); } catch (_) {}
      }
      updateFromClientX(e.clientX);
    });
    compareEl.addEventListener('pointermove', function (e) {
      if (dragging) { updateFromClientX(e.clientX); }
    });
    function endDrag() {
      if (!dragging) { return; }
      dragging = false;
      compareEl.classList.remove('dragging');
    }
    compareEl.addEventListener('pointerup', endDrag);
    compareEl.addEventListener('pointercancel', endDrag);

    compareHandle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); setComparePos(currentPct - 8, true); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setComparePos(currentPct + 8, true); }
    });

    compareQuickBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        sound('click');
        setComparePos(parseFloat(btn.getAttribute('data-compare-pos')) || 50, false);
      });
    });

    setComparePos(50, false);
  }

  /* ── 订阅语言切换事件，实时更新所有工作台动态文本 ── */
  if (global.ToolboxI18n) {
    global.ToolboxI18n.onChange(function () {
      if (aiSampleMode === 'bad' || aiSampleMode === 'good') {
        loadAiSample(aiSampleMode);
      } else {
        runAiCheck();
      }
      renderCodeRuler();
      renderFfmpeg();
    });
  }

  global.ToolboxWorkbench = {
    switchTab: switchWorkbenchTab
  };
})(window);
