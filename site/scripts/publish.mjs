// copy the built site (out/) to the repository root, which GitHub Pages serves
import { cpSync, rmSync, existsSync, writeFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const site = join(dirname(fileURLToPath(import.meta.url)), '..'), root = join(site, '..'), out = join(site, 'out')
// p/work is never cleared: the films are published there but are not kept in site/public (see .gitignore)
if (existsSync(join(root, 'p'))) for (const f of readdirSync(join(root, 'p'))) if (f !== 'work') rmSync(join(root, 'p', f), { recursive: true, force: true })
for (const p of ['_next', 'home', 'home.html', 'about', 'portfolio', 'privacy', '404', 'index.html', '404.html', 'index.txt',
  'about.html', 'portfolio.html', 'privacy.html', '__next.__PAGE__.txt', '_not-found']) {
  if (existsSync(join(root, p))) rmSync(join(root, p), { recursive: true, force: true })
}
// tag every script and stylesheet the screens load with this build, so no browser keeps an old copy
const { readFileSync, writeFileSync: wf } = await import('node:fs')
const build = readFileSync(join(site, '.build-id'), 'utf8').trim()
for (const f of readdirSync(join(out, 'p')).filter(f => f.endsWith('.html'))) {
  const fp = join(out, 'p', f)
  const html = readFileSync(fp, 'utf8').replace(/((?:src|href)=")((?:transitions|smooth|shared|tv)\.(?:js|css)|vendor\/[^"?]+)(\?v=[^"]*)?"/g, `$1$2?v=${build}"`)
  wf(fp, html)
}
cpSync(out, root, { recursive: true })
// the app's own code (it only handles moving between screens) starts once the first screen has loaded, or on the
// first tap, or after 2.5 s: until then the whole connection goes to what the visitor is looking at
const pages = ['index.html', '404.html', ...['home', 'about', 'portfolio', 'contacts', 'privacy', '404', '_not-found'].map(d => d + '/index.html')]
for (const pg of pages) {
  const fp = join(root, pg); if (!existsSync(fp)) continue
  const list = []
  let html = readFileSync(fp, 'utf8')
    .replace(/<link rel="preload" as="script"[^>]*>/g, '')
    .replace(/<script src="([^"]*\/_next\/[^"]+)"(?: id="[^"]*")? async=""><\/script>/g, (m, src) => { if (!list.includes(src)) list.push(src); return '' })
  if (!list.length) throw new Error('no app scripts found in ' + pg)
  // the site used to live under /Portfolio/: an old link goes on to the same page at its new address
  if (pg.startsWith('404')) html = html.replace(/<head>/, `<head><script>(function(){var m=location.pathname.match(/^\\/Portfolio(\\/.*)?$/);if(m)location.replace((m[1]&&m[1]!=='/'?m[1]:'/home/')+location.search+location.hash)})()</script>`)
  html = html.replace('</body>', () => `<script>(function(){var on=0,L=${JSON.stringify(list)};function go(){if(on)return;on=1;L.forEach(function(u){var s=document.createElement('script');s.src=u;s.async=true;document.head.appendChild(s)})}` +
    `window.__startApp=go;var b=window.__boot;if(!b||b.loaded)go();else{b.el.addEventListener('load',go);setTimeout(go,2500)}})()</script></body>`)
  wf(fp, html)
}
writeFileSync(join(root, '.nojekyll'), '')
console.log('published to', root)
