/* ═══════════════════════════════════════════════════════════
   我的工具箱 · 首屏迷你工作台 & Before/After 拖拽对比幕帘
   三个纯前端真能用的小工具：
     1. 实验报告「去 AI 味」实时检测器（联动 cn-lab-report）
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
     2. 工具 A：实验报告「去 AI 味」实时检测器
     ═══════════════════════════════════════════════════════════ */
  var aiInput = document.getElementById('aiInput');
  var aiPreview = document.getElementById('aiPreview');
  var aiScoreNum = document.getElementById('aiScoreNum');
  var aiScoreBar = document.getElementById('aiScoreBar');
  var aiVerdict = document.getElementById('aiVerdict');
  var aiHitCount = document.getElementById('aiHitCount');

  var AI_RULES = [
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
  ];

  var AI_SAMPLES = {
    bad: '综上所述，通过本次实验，我深刻认识到了机器学习的魅力。首先，我们对原始数据进行了清洗与归一化；其次，训练后的支持向量机模型效果良好，分类准确率显著提升，具有极高的实用价值。值得注意的是，RBF 核在本任务中不可或缺，由此可见该方法具有重要意义。',
    good: '45 条测试样本里 RBF 核错 4 个，准确率 91.11%，支持向量 42 个，比线性核少错 1 个。三阶多项式核多错了 2 个，我估计是高次项把类间边界弯得过头了，这一点还没有再做网格验证。实验的短板是样本量偏少且只做了一次 7:3 划分，后续改用五折交叉验证结果会更稳。'
  };

  function runAiCheck() {
    if (!aiInput || !aiPreview) { return; }
    var text = aiInput.value || '';
    if (!text.trim()) {
      aiPreview.innerHTML = '<span class="wb-empty">在左侧粘贴一段实验报告正文，右侧实时标出 AI 味套话。</span>';
      if (aiScoreNum) { aiScoreNum.textContent = '0%'; }
      if (aiScoreBar) { aiScoreBar.style.width = '0%'; aiScoreBar.dataset.level = 'clean'; }
      if (aiHitCount) { aiHitCount.textContent = '0 处命中'; }
      if (aiVerdict) { aiVerdict.textContent = '等待输入正文…'; }
      return;
    }

    // 收集所有命中区间并去重叠
    var matches = [];
    AI_RULES.forEach(function (rule) {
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

    // 拼出高亮 HTML
    var html = '';
    var pos = 0;
    merged.forEach(function (item) {
      if (item.start > pos) {
        html += escapeHtml(text.slice(pos, item.start));
      }
      html += '<mark class="ai-mark" title="' + escapeHtml(item.label + '：' + item.tip) + '">' +
        escapeHtml(item.text) + '<em class="ai-tag">' + escapeHtml(item.label) + '</em></mark>';
      pos = item.end;
    });
    if (pos < text.length) {
      html += escapeHtml(text.slice(pos));
    }
    aiPreview.innerHTML = html.replace(/\n/g, '<br>');

    var hits = merged.length;
    var charCount = Math.max(text.replace(/\s+/g, '').length, 20);
    var density = Math.min(100, Math.round(hits * 14 + (hits / (charCount / 40)) * 18));
    if (hits === 0) { density = 0; }

    var level = density === 0 ? 'clean' : (density < 45 ? 'warn' : 'danger');
    if (aiScoreNum) { aiScoreNum.textContent = density + '%'; }
    if (aiScoreBar) {
      aiScoreBar.style.width = density + '%';
      aiScoreBar.dataset.level = level;
    }
    if (aiHitCount) { aiHitCount.textContent = hits + ' 处命中'; }
    if (aiVerdict) {
      if (hits === 0) {
        aiVerdict.textContent = '干净自然，像真人手写的实验结论 ✓';
      } else if (density < 45) {
        aiVerdict.textContent = '有少量套话，把标红处换成具体数字会更稳';
      } else {
        aiVerdict.textContent = 'AI 味偏重，建议按 cn-lab-report 第 2 条重写';
      }
    }
  }

  if (aiInput) {
    aiInput.value = AI_SAMPLES.bad;
    aiInput.addEventListener('input', runAiCheck);
    runAiCheck();
  }

  document.querySelectorAll('[data-ai-action]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!aiInput) { return; }
      var act = btn.getAttribute('data-ai-action');
      if (act === 'bad') {
        aiInput.value = AI_SAMPLES.bad;
        sound('click');
      } else if (act === 'good') {
        aiInput.value = AI_SAMPLES.good;
        sound('success');
      } else if (act === 'clear') {
        aiInput.value = '';
        sound('click');
      }
      runAiCheck();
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
    var code = ch.charCodeAt(0);
    if (code <= 127) { return 1; }
    // CJK / 全角标点 / 汉字按 2 半角当量计
    return 2;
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
      if (acc + u > limit) {
        cut = i;
        break;
      }
      acc += u;
    }
    return {
      safe: expanded.slice(0, cut),
      over: expanded.slice(cut)
    };
  }

  function renderCodeRuler() {
    if (!codeInput || !codeRulerOut) { return; }
    var limit = parseInt(codeSlider ? codeSlider.value : '84', 10) || 84;
    if (codeLimitVal) { codeLimitVal.textContent = limit + ' 单位'; }

    var lines = (codeInput.value || '').replace(/\r\n/g, '\n').split('\n');
    var overCount = 0;
    var maxSeen = 0;

    var rowsHtml = lines.map(function (raw, idx) {
      var m = measureLineUnits(raw);
      if (m.units > maxSeen) { maxSeen = m.units; }
      var isOver = m.units > limit;
      if (isOver) { overCount++; }
      var parts = splitAtLimit(m.text, limit);
      var pct = Math.min(100, Math.round((m.units / limit) * 100));
      var contentHtml = m.text.length === 0
        ? '<span class="cr-empty">(空行)</span>'
        : escapeHtml(parts.safe) + (parts.over ? '<span class="cr-over-seg">' + escapeHtml(parts.over) + '</span>' : '');

      return (
        '<div class="cr-row' + (isOver ? ' is-over' : '') + '">' +
          '<span class="cr-ln">' + String(idx + 1).padStart(2, '0') + '</span>' +
          '<code class="cr-code">' + contentHtml + '</code>' +
          '<span class="cr-meter" title="' + m.units + ' / ' + limit + '">' +
            '<i style="width:' + pct + '%"></i>' +
          '</span>' +
          '<span class="cr-badge">' + m.units + (isOver ? ' 超宽' : '') + '</span>' +
        '</div>'
      );
    }).join('');

    codeRulerOut.innerHTML = rowsHtml;
    if (codeRulerSummary) {
      if (overCount === 0) {
        codeRulerSummary.textContent = '全部 ' + lines.length + ' 行安全（最长 ' + maxSeen + ' / ' + limit + '）✓';
        codeRulerSummary.dataset.state = 'ok';
      } else {
        codeRulerSummary.textContent = overCount + ' 行超宽会折行（最长 ' + maxSeen + ' / ' + limit + '）';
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

  var ffState = {
    preset: 'compress',
    scale: 'keep',
    quality: 23
  };

  var FF_PRESET_INFO = {
    compress: {
      label: '画质 CRF（越小越清晰）',
      min: 18, max: 32, def: 23, unit: '',
      note: 'H.264 平衡压缩：CRF 23 肉眼几乎无损，体积常能压掉 50%~70%。'
    },
    gif: {
      label: '帧率 FPS',
      min: 8, max: 24, def: 15, unit: ' fps',
      note: '自带 palettegen 调色板，转出来的 GIF 色彩干净不发灰。'
    },
    audio: {
      label: '音频码率',
      min: 128, max: 320, def: 192, unit: ' kbps',
      note: '直接剔除视频流并导出高质量 MP3，适合课堂录像转音频。'
    },
    trim: {
      label: '截取时长（从 00:00:05 起）',
      min: 5, max: 120, def: 15, unit: ' 秒',
      note: '流拷贝模式（-c copy）零重编码，1 秒切完大视频。'
    }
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
    // trim
    return 'ffmpeg -ss 00:00:05 -i "' + rawIn + '" -t ' + q + ' -c copy "' + base + '_clip.mp4"';
  }

  function renderFfmpeg() {
    if (!ffOutput) { return; }
    var info = FF_PRESET_INFO[ffState.preset];
    if (ffQualityLabel) { ffQualityLabel.textContent = info.label; }
    if (ffQualityVal) { ffQualityVal.textContent = ffState.quality + info.unit; }
    if (ffNote) { ffNote.textContent = info.note; }
    ffOutput.textContent = buildFfmpegCmd();
  }

  ffPresetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-ff');
      var info = FF_PRESET_INFO[key];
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
  if (ffInputName) {
    ffInputName.addEventListener('input', renderFfmpeg);
  }
  if (ffCopyBtn && ffOutput) {
    ffCopyBtn.addEventListener('click', function () {
      var cmd = ffOutput.textContent || '';
      var finish = function () {
        sound('success');
        var orig = ffCopyBtn.textContent;
        ffCopyBtn.textContent = '✓ 已复制命令';
        ffCopyBtn.classList.add('copied');
        window.setTimeout(function () {
          ffCopyBtn.textContent = orig;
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
      var pct = ((clientX - rect.left) / rect.width) * 100;
      setComparePos(pct, true);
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
      if (!dragging) { return; }
      updateFromClientX(e.clientX);
    });

    function endDrag() {
      if (!dragging) { return; }
      dragging = false;
      compareEl.classList.remove('dragging');
    }
    compareEl.addEventListener('pointerup', endDrag);
    compareEl.addEventListener('pointercancel', endDrag);

    compareHandle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setComparePos(currentPct - 8, true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setComparePos(currentPct + 8, true);
      }
    });

    compareQuickBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = parseFloat(btn.getAttribute('data-compare-pos')) || 50;
        sound('click');
        setComparePos(target, false);
      });
    });

    setComparePos(50, false);
  }

  // 暴露给命令面板直达切换
  global.ToolboxWorkbench = {
    switchTab: switchWorkbenchTab
  };
})(window);
