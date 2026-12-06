SHOGAN LAB // 「来点唐曲」音频导入说明
========================================

1. 将下载好的音视频文件（支持 .mp4 / .m4a / .mp3 / .webm / .flv / .wav / .flac 等任意格式）
   直接丢进当前目录：D:\projects\tools-showcase\assets\tang\raw\
   （urls-31.txt 里已按顺序列出全部 31 首精华曲目的 B 站链接；文件名只要含 BV 号或中文歌名即可自动配对）

2. 在项目根目录执行一键压制与清单更新（或直接告诉我你放好了让我来跑）：
   node scripts/import-tang-audio.mjs

   如果你下载到了别的文件夹，也可以直接传入路径：
   node scripts/import-tang-audio.mjs "D:\Downloads\tang"

3. 脚本会调用本机 ffmpeg 自动把全部匹配音频压缩为统一轻量 64kbps .m4a 输出到
   assets/tang/tracks/（31 首总计约 24 MB），并自动把 assets/tang-manifest.js 中
   对应曲目的 ready 改为 true。本目录内的原始大文件已在 .gitignore 中自动忽略，不会误提交到 Git。
