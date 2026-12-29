# Adhithyan Sivakumar — portfolio site

Live: https://adhisvision.github.io/home/

The site is a Next.js app (in `site/`) that never reloads between pages: each screen (Contacts, About,
Portfolio, Privacy) stays live, and moving between them is one continuous animation.

- `site/components/Shell.tsx` — the app shell: keeps the screens ready and hands over from one to the next
- `site/public/p/*.html` — the screens themselves (all the animation work)
- `site/public/p/transitions.js` — the leaving and arriving animations

## Change and publish

```bash
cd site
npm install
npm run dev            # http://localhost:3000/
npm run publish-site   # builds and copies the site to the repository root
```

Then commit and push: GitHub Pages serves the repository root.

## Project videos

The originals stay in the private repository `adhisvision/adhi-media`. The site only carries web copies made from
them (about 720 px on the short side, with a small name mark), in `p/work/`.
To add a project: put the film in `p/work/<name>-film.mp4` and a clean still of the same shape in
`site/public/p/work/<name>-cover.webp`, then add it to `PROJECTS` in `site/public/p/portfolio.html` (`cat`: the category,
`g`: its group, counted from 0, `a`: width / height). `GROUPS` just below holds each group's title and one line. Then
`npm run publish-site`. Publishing never deletes anything from `p/work/`.

## Loading speed

- `site/lib/boot.ts` opens the first screen straight from the HTML; the app's own code starts after it has loaded.
- Fonts are served from `site/public/p/fonts/`; pictures are WebP (the JPGs are kept as the originals).
- `site/public/p/tv.js` draws the TV frame once and every screen reuses it.

## Copyright

© 2026 Adhithyan Sivakumar. All rights reserved. The code, images and videos are not free to use; see [LICENSE](LICENSE).
