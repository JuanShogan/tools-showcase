#!/usr/bin/env node
/**
 * SHOGAN LAB // 「来点唐曲」批量音频匹配、转码与曲库清单更新脚本（零依赖 Node.js + ffmpeg）
 *
 * 用法：
 *   node scripts/import-tang-audio.mjs                       # 默认扫描 assets/tang/raw/
 *   node scripts/import-tang-audio.mjs "D:\Downloads\tang"   # 扫描任意自定义下载目录
 *   node scripts/import-tang-audio.mjs --bitrate 80k         # 自定义 AAC 码率（默认 64k）
 *   node scripts/import-tang-audio.mjs --include-extra       # 同时收录目录里未匹配到 31 首清单的额外音频
 *   node scripts/import-tang-audio.mjs --force               # 强制重新转码已存在的输出文件
 *   node scripts/import-tang-audio.mjs --dry-run             # 仅预览匹配结果，不转码不写文件
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(ROOT, 'assets', 'tang-manifest.js');
const DEFAULT_RAW_DIR = path.join(ROOT, 'assets', 'tang', 'raw');
const OUT_DIR = path.join(ROOT, 'assets', 'tang', 'tracks');

const MEDIA_EXTS = new Set([
  '.mp4', '.m4a', '.mp3', '.webm', '.mkv', '.flv', '.mov',
  '.wav', '.flac', '.ogg', '.opus', '.aac', '.wma', '.m4s'
]);

const CF_MAX_BYTES = 24 * 1024 * 1024; // Cloudflare Pages 单文件上限 25 MiB，留 1 MiB 余量

function parseArgs(argv) {
  const opts = {
    inputDir: DEFAULT_RAW_DIR,
    bitrate: '64k',
    force: false,
    dryRun: false,
    includeExtra: false
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--force') opts.force = true;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--include-extra') opts.includeExtra = true;
    else if (a === '--bitrate' && argv[i + 1]) { opts.bitrate = argv[++i]; }
    else if (!a.startsWith('-')) opts.inputDir = path.resolve(a);
  }
  return opts;
}

function loadManifest() {
  const code = fs.readFileSync(MANIFEST_PATH, 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  if (!sandbox.window.SHOGAN_TANG_MANIFEST) {
    throw new Error('Failed to load window.SHOGAN_TANG_MANIFEST from ' + MANIFEST_PATH);
  }
  return sandbox.window.SHOGAN_TANG_MANIFEST;
}

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '')
    .replace(/[\s\-_·|｜【】\[\]()（）《》「」“”"'!！?？,，.。:：~～]+/g, '');
}

function formatDuration(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function collectMediaFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      results.push(...collectMediaFiles(full));
    } else if (ent.isFile()) {
      const ext = path.extname(ent.name).toLowerCase();
      if (MEDIA_EXTS.has(ext)) results.push(full);
    }
  }
  return results.sort();
}

function findTrackForFile(filePath, tracks, usedIds) {
  const base = path.basename(filePath, path.extname(filePath));

  // 1. 精确匹配 BV 号（yt-dlp / BBDown / DownKyi 默认文件名常带 BV 号）
  const bvMatch = base.match(/BV[0-9A-Za-z]{10}/i);
  if (bvMatch) {
    const bv = bvMatch[0].toLowerCase();
    const hit = tracks.find(t => !usedIds.has(t.id) && (t.bvid || '').toLowerCase() === bv);
    if (hit) return { track: hit, by: 'bvid' };
  }

  // 2. 精确匹配编号（T01 ~ T31）
  const idMatch = base.match(/\b(T\d{2})\b/i);
  if (idMatch) {
    const tid = idMatch[1].toUpperCase();
    const hit = tracks.find(t => !usedIds.has(t.id) && t.id === tid);
    if (hit) return { track: hit, by: 'id' };
  }

  // 3. 标题规范化模糊匹配（按标题长度降序，优先命中更具体的“完整版/整完版”）
  const normFile = normalizeText(base);
  if (!normFile) return null;

  const candidates = tracks
    .filter(t => !usedIds.has(t.id))
    .map(t => ({
      track: t,
      normTitle: normalizeText(t.title),
      normRaw: normalizeText(t.rawTitle || t.title)
    }))
    .sort((a, b) => b.normTitle.length - a.normTitle.length);

  for (const c of candidates) {
    if (c.normTitle && (normFile === c.normTitle || normFile.includes(c.normTitle) || c.normTitle.includes(normFile) && normFile.length >= 4)) {
      return { track: c.track, by: 'title' };
    }
    if (c.normRaw && (normFile === c.normRaw || normFile.includes(c.normRaw))) {
      return { track: c.track, by: 'rawTitle' };
    }
  }
  return null;
}

function probeDuration(filePath) {
  const r = spawnSync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    filePath
  ], { encoding: 'utf8' });
  if (r.status === 0) {
    const val = parseFloat((r.stdout || '').trim());
    if (Number.isFinite(val) && val > 0) return Math.round(val);
  }
  return null;
}

function transcodeToM4a(inputPath, outputPath, bitrate) {
  const args = [
    '-y',
    '-hide_banner',
    '-loglevel', 'error',
    '-i', inputPath,
    '-vn',
    '-c:a', 'aac',
    '-b:a', bitrate,
    '-ar', '44100',
    '-ac', '2',
    '-movflags', '+faststart',
    outputPath
  ];
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (r.status !== 0) {
    throw new Error(`ffmpeg failed for ${path.basename(inputPath)}: ${r.stderr || r.error}`);
  }
}

function slugifyAscii(str, fallback) {
  const cleaned = String(str || '').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28);
  return cleaned || fallback;
}

function writeManifest(manifest) {
  const today = new Date().toISOString().slice(0, 10);
  manifest.updatedAt = today;

  const trackLines = manifest.tracks.map(t => {
    const obj = {
      id: t.id,
      bvid: t.bvid || '',
      section: t.section,
      title: t.title,
      rawTitle: t.rawTitle || t.title,
      duration: t.duration,
      durationText: t.durationText,
      file: t.file,
      ready: Boolean(t.ready)
    };
    return '      ' + JSON.stringify(obj);
  }).join(',\n');

  const sectionLines = manifest.sections.map(s => '      ' + JSON.stringify(s)).join(',\n');

  const content = `/* ═══════════════════════════════════════════════════════════
   SHOGAN LAB // 「来点唐曲」精选曲库清单（经典非模块化，离线可用）
   来源合集：${manifest.collectionTitle}（${manifest.shortUrl}）
   最后更新：${today}（由 scripts/import-tang-audio.mjs 自动同步）
   ═══════════════════════════════════════════════════════════ */

(function (global) {
  'use strict';

  global.SHOGAN_TANG_MANIFEST = {
    version: ${manifest.version || 1},
    collectionTitle: ${JSON.stringify(manifest.collectionTitle)},
    collectionUrl: ${JSON.stringify(manifest.collectionUrl)},
    shortUrl: ${JSON.stringify(manifest.shortUrl)},
    updatedAt: ${JSON.stringify(today)},
    sections: [
${sectionLines}
    ],
    tracks: [
${trackLines}
    ]
  };
})(window);
`;
  fs.writeFileSync(MANIFEST_PATH, content, 'utf8');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const ffCheck = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
  if (ffCheck.status !== 0) {
    console.error('[ERROR] 未找到 ffmpeg，请确认已安装并加入 PATH。');
    process.exit(1);
  }

  const manifest = loadManifest();
  const baseTracks = manifest.tracks.filter(t => /^T\d{2}$/.test(t.id));
  const files = collectMediaFiles(opts.inputDir);

  console.log(`=== SHOGAN LAB // 唐曲音频批量压制工具 ===`);
  console.log(`扫描目录 : ${opts.inputDir}`);
  console.log(`输出目录 : ${OUT_DIR}`);
  console.log(`目标码率 : AAC ${opts.bitrate} (.m4a, 44.1kHz stereo, faststart)`);
  console.log(`发现素材 : ${files.length} 个音视频文件\n`);

  if (!opts.dryRun) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  const usedIds = new Set();
  const matched = [];
  const unmatched = [];

  for (const f of files) {
    const hit = findTrackForFile(f, baseTracks, usedIds);
    if (hit) {
      usedIds.add(hit.track.id);
      matched.push({ file: f, track: hit.track, by: hit.by });
    } else {
      unmatched.push(f);
    }
  }

  let encodedCount = 0;
  let skippedCount = 0;

  for (const item of matched) {
    const outAbs = path.join(ROOT, item.track.file);
    const label = `${item.track.id} [${item.by}] ${path.basename(item.file)} -> ${item.track.file}`;
    if (opts.dryRun) {
      console.log(`  [MATCH] ${label}`);
      continue;
    }
    if (fs.existsSync(outAbs) && !opts.force) {
      console.log(`  [SKIP ] ${label} (已存在，加 --force 重压)`);
      skippedCount++;
    } else {
      process.stdout.write(`  [BUILD] ${label} ... `);
      transcodeToM4a(item.file, outAbs, opts.bitrate);
      const stat = fs.statSync(outAbs);
      if (stat.size > CF_MAX_BYTES) {
        console.warn(`\n  [WARN ] ${item.track.file} 体积 ${(stat.size / 1048576).toFixed(2)} MB 接近 Cloudflare Pages 25 MiB 上限！`);
      } else {
        console.log(`OK (${(stat.size / 1024).toFixed(0)} KB)`);
      }
      encodedCount++;
    }
  }

  // 可选：收录目录中未匹配到清单的额外本地曲目
  const extraTracks = [];
  if (opts.includeExtra && unmatched.length) {
    let idx = 1;
    for (const f of unmatched) {
      const baseName = path.basename(f, path.extname(f));
      const eid = `X${String(idx).padStart(2, '0')}`;
      const slug = slugifyAscii(baseName, `extra-${idx}`);
      const relOut = `assets/tang/tracks/${eid}-${slug}.m4a`;
      const absOut = path.join(ROOT, relOut);
      if (!opts.dryRun) {
        if (!fs.existsSync(absOut) || opts.force) {
          process.stdout.write(`  [EXTRA] ${eid} ${path.basename(f)} -> ${relOut} ... `);
          transcodeToM4a(f, absOut, opts.bitrate);
          console.log(`OK (${(fs.statSync(absOut).size / 1024).toFixed(0)} KB)`);
          encodedCount++;
        }
      } else {
        console.log(`  [EXTRA] ${eid} ${path.basename(f)} -> ${relOut}`);
      }
      const dur = (!opts.dryRun && fs.existsSync(absOut)) ? (probeDuration(absOut) || 0) : 0;
      extraTracks.push({
        id: eid,
        bvid: '',
        section: 'full',
        title: baseName,
        rawTitle: baseName,
        duration: dur,
        durationText: formatDuration(dur),
        file: relOut,
        ready: !opts.dryRun && fs.existsSync(absOut)
      });
      idx++;
    }
  }

  // 刷新全部曲目 ready 状态与精确时长
  let readyCount = 0;
  let totalBytes = 0;
  const finalTracks = [...baseTracks, ...extraTracks];

  for (const t of finalTracks) {
    const absOut = path.join(ROOT, t.file);
    if (fs.existsSync(absOut)) {
      t.ready = true;
      readyCount++;
      totalBytes += fs.statSync(absOut).size;
      const probed = probeDuration(absOut);
      if (probed) {
        t.duration = probed;
        t.durationText = formatDuration(probed);
      }
    } else {
      t.ready = false;
    }
  }

  manifest.tracks = finalTracks;

  if (!opts.dryRun) {
    writeManifest(manifest);
  }

  console.log('\n=== 处理汇总 ===');
  console.log(`匹配成功 : ${matched.length} 首（新转码 ${encodedCount}，跳过已存在 ${skippedCount}）`);
  if (unmatched.length && !opts.includeExtra) {
    console.log(`未匹配文件: ${unmatched.length} 个（如需一并收录可加 --include-extra）：`);
    unmatched.slice(0, 10).forEach(u => console.log(`  - ${path.basename(u)}`));
  }
  console.log(`曲库就绪 : ${readyCount} / ${finalTracks.length} 首`);
  console.log(`总音频体积: ${(totalBytes / 1048576).toFixed(2)} MB`);
  if (opts.dryRun) {
    console.log('(dry-run 模式：未写入任何文件)');
  } else {
    console.log(`已同步更新: assets/tang-manifest.js`);
  }
}

main();
