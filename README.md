# Nocturne — AI Data Automation Landing Page

Built for Frontend Battle Phase 1 — "Next-Gen AI Platform Speed Run".

## Stack
Vanilla HTML / CSS / JS — no frameworks, no external UI/animation libraries.

## Run locally
Just open `index.html` in a browser, or serve the folder:
```
python3 -m http.server 8000
```

## Structure
- `index.html` — semantic markup, inline SVG sprite from provided asset pack
- `css/styles.css` — design tokens (palette/fonts from brief) + layout
- `js/pricing.js` — multi-dimensional pricing matrix (tier × cycle × region), isolated DOM updates only
- `js/bento.js` — bento-to-accordion state + Context Lock on breakpoint resize
- `js/main.js` — load orchestration (<500ms) + hero console animation
