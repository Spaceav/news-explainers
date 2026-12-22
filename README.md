# News Explainers (Remotion 9:16 Reels)

A lightweight, data-driven **Remotion** template for vertical `1080×1920` (18s, 30fps, H.264/AAC) news explainer Reels, wired to **GitHub Actions** so videos render in the cloud instead of on your phone.

## Why cloud rendering?
On Android/Termux, Remotion's Linux headless Chromium binary doesn't run natively (Bionic vs. glibc) and requires significant RAM and disk space. Rendering on GitHub Actions uses zero phone storage and gives you a downloadable MP4.

## Files
- `episode.json` — edit this for each video (headline, 3 points, key stat, takeaway, source, brand color)
- `src/NewsExplainer.tsx` — animated 9:16 Reel layout (intro → 3 takeaways → stat & bottom line)
- `src/Root.tsx` — Remotion composition settings (`1080×1920`, `30fps`, `540` frames = 18s)
- `.github/workflows/render-reel.yml` — renders `out/sample-reel.mp4` on GitHub and saves it as an artifact

## Render your sample video on GitHub
1. Create a new empty repository on GitHub (e.g., `news-explainers`).
2. Push this folder:
   ```bash
   cd ~/news-explainers
   git init -b main
   git add .
   git commit -m "Initial Remotion news explainer template"
   git remote add origin https://github.com/YOUR_USERNAME/news-explainers.git
   git push -u origin main
   ```
3. Open your repo on GitHub → **Actions** tab → **Render Sample Reel** → download `sample-reel-mp4` when it finishes.
