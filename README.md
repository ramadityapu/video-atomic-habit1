# Short video render (Remotion + three.js, GitHub Actions)

1. Push repo ini ke GitHub (`public/voice.mp3` + `script.txt` sudah ada).
2. Tab **Actions → Render video → Run workflow**.
3. Hasil: artifact **video** (`out/video.mp4` 1080x1920, 30 fps) + `words.json`.

Ganti voice over: timpa `public/voice.mp3` dan `script.txt` (teks harus sama dengan isi audio), push.
Pengaturan ada di `src/shots.ts`: `SHOT_SEC` (7 dtk per shot), `MAX_CAPTION_WORDS` (2 kata per baris).
Preview lokal: `python scripts/align.py && npm i && npm run studio`.
