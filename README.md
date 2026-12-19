# Mrcocacola21 • Portfolio

Anime-styled one-page portfolio of **Maksym Zienienkov**: 4th-year student at NTU “KhPI”, EPAM university practice and EPAM Campus alumnus.

**Live:** https://mrcocacola21.github.io/Portfolio/

## Sections

Hero • Path (university → EPAM practice → EPAM Campus → own projects) • Stack • Projects (with filters) • About • Contact

## Stack

Plain HTML, CSS and JavaScript: no build step. GSAP + ScrollTrigger and SplitType come from a CDN; icons from Devicon (pinned version).

- Scroll-scrubbed colour theme that blends between sections
- Sakura petals on a canvas, which pauses when FX is off or the tab is hidden
- High / Low FX toggle, `prefers-reduced-motion` support and an automatic FPS guard
- EN / UA: English is the markup itself, Ukrainian lives in `main.js`

## Run locally

```bash
python -m http.server 5510
```

Then open http://localhost:5510.

## Editing

- **Projects**: one `<article class="tile">` per repo in `index.html`: icon from `assets/icons/<key>.webp` (144×144, transparent), `--hue` colour, `data-cat` filter categories (`fullstack`, `realtime`, `data`, `backend`) and `data-href`. Tiles expand on hover (desktop) or tap (phones). Ukrainian text goes under the same `t_*` / `d_*` keys in `main.js`.
- **Art**: images live in `assets/`. On Projects the two pointing girls stand on both sides of the tile grid (beside the page on 1480px+, inside the section on 981–1479px); on small screens one points at the heading and the other points up from the line under the tiles. The Path section uses `assets/waifu-journey.webp`.
