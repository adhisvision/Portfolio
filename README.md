# Adhithyan Sivakumar — portfolio site

Live: https://adhisvision.github.io/Portfolio/

The site is a Next.js app (in `site/`) that never reloads between pages: each screen (Contacts, About,
Portfolio, Privacy) stays live, and moving between them is one continuous animation.

- `site/components/Shell.tsx` — the app shell: keeps the screens ready and hands over from one to the next
- `site/public/p/*.html` — the screens themselves (all the animation work)
- `site/public/p/transitions.js` — the leaving and arriving animations

## Change and publish

```bash
cd site
npm install
npm run dev            # http://localhost:3000/Portfolio/
npm run publish-site   # builds and copies the site to the repository root
```

Then commit and push: GitHub Pages serves the repository root.

## Project videos

The originals stay in the private repository `Happy-Identity/adhi-media`. The site only carries web copies made from
them (at most 1280 px, watermarked, plus an 8-second silent hover loop, a cover and three stills), in `p/work/`.
To add a project: encode its web copies the same way into `site/public/p/work/` (cover as `<name>-cover.webp`, plus a
768 x 480 crop of it as `<name>-card.webp` for the wall), add it to `PROJECTS` in `site/public/p/portfolio.html`, then
`npm run publish-site`. Publishing never deletes anything from `p/work/`.

## Loading speed

- `site/lib/boot.ts` opens the first screen straight from the HTML; the app's own code starts after it has loaded.
- Fonts are served from `site/public/p/fonts/`; pictures are WebP (the JPGs are kept as the originals).
- `site/public/p/tv.js` draws the TV frame once and every screen reuses it.
