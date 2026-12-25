# 30 秒宣傳影片

| 檔案 | 內容 |
|---|---|
| `../party/promo-30s.mp4` | 婚禮・尾牙互動套組，1920×1080，30 fps，網站首屏使用 |
| `../seaside/promo-30s.mp4` | 活動互動 APP・集點套裝，1920×1080，30 fps，網站首屏使用 |
| `../party/img/promo-30s.webp`、`../seaside/img/promo-30s.webp` | 影片封面 |
| `src/` | 影片原始檔，可以改字、改秒數後重新輸出 |

畫面使用網站上現行的 demo（`party/demo.html`、`seaside/*.html`）實際操作擷取，所以 demo 改版後重新執行一次，影片就會跟著更新。人物照片是 `people.js` 畫的插畫；配樂和音效由 `music.py` 合成，沒有使用外部素材。

## 重新輸出

需要 Node.js、Python 3（numpy、scipy）、ffmpeg，以及已安裝的字型：Noto Serif TC、Noto Sans TC、LXGW WenKai TC、IBM Plex Mono（婚禮尾牙的風格另用到 Cactus Classical Serif、Chiron Hei HK、Chiron Sung HK、JetBrains Mono、Saira Stencil One）。

```bash
cd video/src
npm install && npx playwright install chromium
node build.mjs && node cap.mjs && node cap2.mjs   # 從 demo 擷取畫面
node render.mjs a frames-a                        # a＝婚禮尾牙，b＝集點
python3 music.py a frames-a/sfx.json a.wav
bash encode.sh frames-a a.wav amei-party-30s-1080p.mp4
```

網站用的輕量版：

```bash
ffmpeg -i amei-party-30s-1080p.mp4 -vf fps=30 -c:v libx264 -preset slower -crf 28 -pix_fmt yuv420p -c:a aac -b:a 112k -movflags +faststart ../../party/promo-30s.mp4
```

網頁裡的介面圖（婚禮尾牙頁 `f1`–`f4`、`styles/`，活動互動頁 `mode/`）也用同一批畫面產生，demo 改版後執行這行就會一起更新：

```bash
node web-images.mjs
```

檢查單一畫面：`node stills.mjs a out.png 2.9,10.5,22.6`（秒數）。

## 要改的地方

- 字幕：`a.html`、`b.html` 裡的標題文字，出現時間在同檔案的 `kin(...)`、`strip(...)`。
- QR code 連結：`build.mjs` 最後幾行。
- 新人姓名、題目、公司名稱：跟著 demo 走，改 `party/demo.html` 即可。
