# NewsPoster — News Graphic Creator

Vite + React + Tailwind CSS (no TypeScript). Turns current Indian news into professional, customizable social media graphics — theme, font, and layout changer, your own photo uploads, and multi-platform posting.

Important: this app does not generate photos of real people. For the "photo" feature, you upload your own sourced/verified image — the tool just fits it into the layout.

## 1. Get your free news API key (required, ~1 minute)

This app uses GNews (https://gnews.io/register) for current Indian headlines (free tier: 100 requests/day, no card needed).

1. Go to https://gnews.io/register and sign up free.
2. Copy your API key.
3. Open src/api/config.js and paste it in:
   export const GNEWS_API_KEY = "PASTE_YOUR_KEY_HERE";

## 2. Run it

npm install
npm run dev       # local dev server
npm run build     # production build -> dist/
npm run preview   # preview the production build

## Features

- News feed: current Indian headlines by category, or search any topic.
- Auto-generated poster: headline, body, and source citation pulled straight from the article.
- Your own photo, drag-and-drop: the editor shows who the news is about and lets you drop in a photo you've sourced yourself — positioned and cropped into the layout with a focal-point control.
- 6 themes, 5 font pairings, 3 template layouts (Breaking News / Quote Card / Stat Card) — all live-previewed.
- Manual text + size editing for headline and body, in case auto-fill isn't perfect.
- Two export sizes: square (feed) and 9:16 (Story/Reel).
- PNG export, rendered via canvas at full resolution.
- Save/history, stored in localStorage.
- Multi-platform posting (Instagram, Facebook, Twitter/X, LinkedIn) — see the important note below.
- Fully responsive: mobile (tabbed layout), tablet, and desktop (side-by-side panels).

## Important: multi-platform posting, read before connecting accounts

Each platform requires your own developer app and API credentials — registered by you, on that platform's developer portal. This tool doesn't generate or supply credentials; it only stores what you paste in your browser's localStorage and uses it to call each platform's API.

What actually works out of the box:
- Twitter/X and LinkedIn: post directly, once you've connected valid credentials. Handled via two included serverless functions (api/post-twitter.js, api/post-linkedin.js) that sign/relay the request server-side (required for security — signing secrets should never touch browser network traffic).

What needs an extra step:
- Instagram and Facebook: their APIs require the image to already be hosted at a public URL — they fetch it themselves, they don't accept an uploaded/base64 image directly. Since this app generates the poster in your browser, you'll need to upload the exported PNG somewhere public first (e.g. a free image host like imgbb, or your own storage), then use that URL with Instagram/Facebook's API directly. The app is upfront about this in the UI rather than pretending to post and silently failing.

Getting API access per platform (each is separate, and each has its own approval process):
- Twitter/X: developer.x.com — note X moved to pay-per-use pricing in 2026 (~$0.01/post) by default for new developer accounts.
- LinkedIn: developer.linkedin.com — request the w_member_social scope.
- Instagram/Facebook: developers.facebook.com — requires a Business/Creator account, a linked Facebook Page, and Meta App Review (can take 2-4 weeks).

## Structure

api/
  post-twitter.js          Serverless function: signs & posts to Twitter/X (OAuth 1.0a)
  post-linkedin.js         Serverless function: 3-step LinkedIn image post flow
src/
  api/
    config.js               <- YOUR GNEWS API KEY GOES HERE
    newsApi.js               GNews calls, article normalization, subject-name extraction
    socialPost.js            Routes posting requests to the right platform handler
  data/
    presets.js               Themes, font pairings, templates, export sizes
  hooks/
    usePosterEditor.js        Central editor state (theme/font/text/photo selections)
  context/
    HistoryContext.jsx        localStorage-backed saved posts
    ConnectionsContext.jsx    localStorage-backed platform API credentials
  utils/
    exportPoster.js           Canvas-based PNG rendering at full export resolution
  components/
    NewsPanel.jsx             News list, category filter, search
    PosterPreview.jsx         Live on-screen poster preview
    PhotoUploadZone.jsx       Drag-and-drop photo upload + focal point controls
    ControlsPanel.jsx         Tabbed theme/font/text/photo controls
    ExportBar.jsx             Save-to-history + download PNG actions
    ConnectionsModal.jsx      Platform credential entry
    PostToPlatforms.jsx       Multi-platform posting UI + per-platform results

## Deploying to Vercel

Push to a GitHub repo, then import in Vercel — it auto-detects Vite and the api/ folder (needed for Twitter/X and LinkedIn posting). No manual config needed.

Note: like the stock app, the /api routes only run once deployed on Vercel (or via `vercel dev` locally) — plain `npm run dev` won't serve them, so Twitter/X and LinkedIn posting will only work on the live deployment.
