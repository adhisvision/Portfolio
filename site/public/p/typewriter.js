/* After a message is sent: an old typewriter comes up over the form, types the thank-you, the paper pops out
   and gets its SENT stamp, and the form comes back empty. About 8 seconds. Drawn in code; no pictures.
   Use: await typeThanks(form, name) */
(function () {
  const TOTAL = 8000;   // typing about 3.6 s, then the finished paper stays about 2.4 s to be read
  const css = `
@font-face { font-family: "Special Elite"; src: url(fonts/special-elite.woff2) format("woff2"); font-display: block; }
.form { position: relative; }
.form.is-typing > *:not(.tw) { opacity: 0; pointer-events: none; transition: opacity .22s steps(3); }
.form.is-back > *:not(.tw) { animation: tw-form .45s steps(5) both; }
@keyframes tw-form { from { opacity: 0; } to { opacity: 1; } }
.tw { position: absolute; left: 50%; bottom: 0; z-index: 5; width: calc(var(--u) * 100); height: calc(var(--u) * 55); margin-left: calc(var(--u) * -50); pointer-events: none; filter: sepia(.16) contrast(1.03); }
.tw svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; display: block; }
.tw-machine { position: absolute; inset: 0; }
.tw-shadow { position: absolute; left: 4%; right: 4%; bottom: -1.5%; height: 7%; border-radius: 50%; background: radial-gradient(closest-side, rgba(40, 26, 14, .55), rgba(40, 26, 14, 0)); }
.tw-slot { position: absolute; left: -30%; right: -30%; bottom: calc(100% - var(--u) * 8.4); height: 300vh; overflow: hidden; }
.tw-slot.is-open { overflow: visible; }
.tw-paper { position: absolute; left: 50%; bottom: 0; box-sizing: border-box; width: calc(var(--u) * 56); height: calc(var(--u) * 43.5); margin-left: calc(var(--u) * -28); padding: calc(var(--u) * 5) calc(var(--u) * 5) 0; color: #2a211b;
  font: 400 calc(var(--u) * 3.35) / calc(var(--u) * 5.1) "Special Elite", "Courier New", monospace; white-space: pre; text-align: left; letter-spacing: 0;
  background: linear-gradient(90deg, rgba(120, 84, 44, .16), transparent 7% 93%, rgba(120, 84, 44, .18)), radial-gradient(circle at 78% 22%, rgba(150, 108, 58, .14), transparent 24%), #f6eedb;
  box-shadow: 0 calc(var(--u) * .4) calc(var(--u) * 1.4) rgba(40, 28, 16, .3); }
.tw-paper span { display: block; height: calc(var(--u) * 5.1); }
.tw-paper span.s { text-align: right; }
.tw-stamp { position: absolute; left: 9%; bottom: 6%; padding: .2em .45em .02em; border: calc(var(--u) * .45) solid; border-radius: calc(var(--u) * .9); color: #b2341f; font-size: calc(var(--u) * 4.9); line-height: 1.25; letter-spacing: .08em; opacity: 0; mix-blend-mode: multiply; }
.tw .k { transition: transform .07s steps(2); }
.tw .k.is-down { transform: translateY(7px); transition-duration: .01s; }
.tw .arm { opacity: 0; } .tw .arm.is-up { opacity: 1; }
.tw-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }`;
  const style = document.createElement('style'); style.textContent = css; document.head.append(style);

  const key = (x, y, c) => `<g class="k" data-k="${c}"><ellipse cx="${x}" cy="${y + 8}" rx="25" ry="23" fill="#120d0a" opacity=".6"/><circle cx="${x}" cy="${y}" r="25" fill="url(#twChrome)"/><circle cx="${x}" cy="${y}" r="20.5" fill="url(#twKey)"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-family="Special Elite, Courier New, monospace" font-size="22" fill="#2b211a">${c}</text></g>`;
  const row = (s, y, x0, d) => [...s].map((c, i) => key(x0 + i * d, y, c)).join('');
  const defs = `<defs>
    <linearGradient id="twBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0583a"/><stop offset=".12" stop-color="#b8432a"/><stop offset=".6" stop-color="#a23720"/><stop offset="1" stop-color="#6d2110"/></linearGradient>
    <linearGradient id="twDeck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17110e"/><stop offset="1" stop-color="#33271f"/></linearGradient>
    <linearGradient id="twRoll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15100d"/><stop offset=".3" stop-color="#5a4d43"/><stop offset=".55" stop-color="#2a211c"/><stop offset="1" stop-color="#0d0907"/></linearGradient>
    <linearGradient id="twChrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf5e6"/><stop offset=".45" stop-color="#a89c88"/><stop offset=".55" stop-color="#6f6453"/><stop offset="1" stop-color="#d9cdb6"/></linearGradient>
    <radialGradient id="twKey" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#fbf3df"/><stop offset=".75" stop-color="#e6d8b9"/><stop offset="1" stop-color="#bba985"/></radialGradient></defs>`;
  const bars = Array.from({ length: 21 }, (_, i) => { const a = Math.PI * (1.03 + i / 20 * .94), c = Math.cos(a), s = Math.sin(a); return `<path d="M${500 + c * 40} ${232 + s * 22}L${500 + c * 158} ${232 + s * 88}" stroke="#a1947f" stroke-width="3.2"/>`; }).join('');
  const back = `<svg viewBox="0 0 1000 550" aria-hidden="true">${defs}<g class="car">
    <path d="M118 62L52 18" stroke="url(#twChrome)" stroke-width="11" stroke-linecap="round"/><circle cx="50" cy="17" r="12" fill="#1d1511"/>
    <rect x="66" y="46" width="42" height="66" rx="9" fill="url(#twRoll)"/><rect x="892" y="46" width="42" height="66" rx="9" fill="url(#twRoll)"/>
    <rect x="104" y="58" width="792" height="42" fill="url(#twChrome)"/><rect x="128" y="40" width="744" height="78" rx="8" fill="url(#twRoll)"/></g></svg>`;
  const front = `<svg viewBox="0 0 1000 550" aria-hidden="true">
    <path d="M312 100H688V236H312Z" fill="#17100c"/>
    <path d="M96 128Q98 104 124 104H318Q334 104 342 118Q380 190 500 190Q620 190 658 118Q666 104 682 104H876Q902 104 904 128L950 474Q956 536 900 536H100Q44 536 50 474Z" fill="url(#twBody)"/>
    <path d="M326 102H674L692 236H308Z" fill="#17100c"/>${bars}
    <path class="arm" d="M500 226L500 92" stroke="#d8cdb8" stroke-width="7" stroke-linecap="round"/>
    <path d="M298 232H702L714 262H286Z" fill="url(#twBody)"/>
    <path d="M112 128Q114 118 126 118H312" fill="none" stroke="#f0a184" stroke-width="4" stroke-linecap="round" opacity=".75"/><path d="M688 118H874Q886 118 888 128" fill="none" stroke="#f0a184" stroke-width="4" stroke-linecap="round" opacity=".6"/>
    <circle cx="200" cy="176" r="31" fill="#17100c"/><circle cx="200" cy="176" r="31" fill="none" stroke="url(#twChrome)" stroke-width="6"/><circle cx="200" cy="176" r="8" fill="url(#twChrome)"/>
    <circle cx="800" cy="176" r="31" fill="#17100c"/><circle cx="800" cy="176" r="31" fill="none" stroke="url(#twChrome)" stroke-width="6"/><circle cx="800" cy="176" r="8" fill="url(#twChrome)"/>
    <path d="M122 266H878L908 488Q911 514 886 514H114Q89 514 92 488Z" fill="url(#twDeck)" stroke="#5f1c0d" stroke-width="4"/>
    ${row('QWERTYUIOP', 306, 176, 72)}${row('ASDFGHJKL', 366, 212, 72)}${row('ZXCVBNM', 426, 284, 72)}
    <g class="k" data-k=" "><rect x="290" y="468" width="420" height="30" rx="15" fill="#120d0a" opacity=".6"/><rect x="290" y="461" width="420" height="30" rx="15" fill="url(#twChrome)"/><rect x="295" y="465" width="410" height="21" rx="10" fill="url(#twKey)"/></g></svg>`;

  const wait = ms => new Promise(r => setTimeout(r, ms));
  let busy = false;
  window.typeThanks = async (form, name) => {
    if (busy) return; busy = true;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now();
    const first = String(name).trim().split(/\s+/)[0].slice(0, 17);
    const lines = ['Dear ' + first + ',', 'Thank you! Your message', 'has reached me safely.', 'I will reply very soon.', '— Adhithyan Sivakumar'];
    const u = Math.min(form.clientWidth * .96, form.clientHeight / .92, 560) / 100;
    const tw = document.createElement('div'); tw.className = 'tw'; tw.style.setProperty('--u', u + 'px');
    tw.innerHTML = `<p class="tw-say" role="status"></p><div class="tw-machine"><div class="tw-shadow"></div>${back}</div><div class="tw-slot"><div class="tw-paper" aria-hidden="true">${lines.map((_, i) => `<span${i === 4 ? ' class="s"' : ''}></span>`).join('')}<b class="tw-stamp" style="font-weight:400">SENT</b></div></div><div class="tw-machine">${front}</div>`;
    const $ = q => tw.querySelector(q), paper = $('.tw-paper'), slot = $('.tw-slot'), arm = $('.arm'), out = [...paper.querySelectorAll('span')], car = $('.car'), machine = tw.querySelectorAll('.tw-machine'), stamp = $('.tw-stamp');
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    form.append(tw); form.classList.add('is-typing');
    $('.tw-say').textContent = 'Thank you, ' + first + '. Your message has been sent. I will reply soon.';
    const r = form.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) form.scrollIntoView({ block: r.height > innerHeight ? 'end' : 'center', behavior: calm ? 'auto' : 'smooth' });
    // how far the paper stands out of the roller when line n is being typed
    const at = (n, x = 0) => `translate(${x * u}px, ${(43.5 - 5 - 5.1 * (n + 1) - 1.1) * u}px)`;
    try {
      if (calm) { out.forEach((s, i) => { s.textContent = lines[i]; }); paper.style.transform = at(4.6); await wait(5000); }
      else {
        paper.style.transform = at(0, 3);
        tw.animate([{ transform: 'translateY(46%) rotate(-2deg)', opacity: 0 }, { transform: 'translateY(20%) rotate(1.4deg)', opacity: 1, offset: .35 }, { transform: 'translateY(-3%) rotate(-.8deg)', offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'steps(6)' });
        await wait(480);
        // typing: the clock decides how many letters are out, so it takes the same time on every device
        const all = lines.join('\n'), DUR = 3600, s0 = performance.now(); let n = 0, k = null;
        await new Promise(done => { (function step() {
          const want = Math.min(all.length, Math.ceil((performance.now() - s0) / DUR * all.length));
          if (want > n) {
            n = want; const part = all.slice(0, n).split('\n'), li = part.length - 1, x = 3 - 6 * part[li].length / 24;
            part.forEach((s, i) => { out[i].textContent = s; });
            paper.style.transform = at(li, x); car.style.transform = `translateX(${x * 10}px)`;
            if (k) k.classList.remove('is-down');
            const c = all[n - 1].toUpperCase(); k = tw.querySelector(`.k[data-k="${/[A-Z ]/.test(c) ? c : 'M'}"]`); if (k) k.classList.add('is-down');
            arm.classList.toggle('is-up'); arm.style.transform = '';
          }
          n >= all.length ? done() : setTimeout(step, 28);
        })(); });
        if (k) k.classList.remove('is-down'); arm.classList.remove('is-up'); car.style.transform = '';
        await wait(350);
        // the paper pops out, a little bigger, over the machine, and is stamped
        slot.classList.add('is-open'); slot.style.zIndex = 3;
        const mid = `translate(0, ${29 * u}px) rotate(-2.5deg) scale(1.18)`;
        paper.style.transform = mid;
        paper.animate([{ transform: at(4) }, { transform: `translate(0, ${-9 * u}px) rotate(3deg) scale(1.05)`, offset: .45 }, { transform: `translate(0, ${31 * u}px) rotate(-3.5deg) scale(1.2)`, offset: .82 }, { transform: mid }], { duration: 620, easing: 'steps(9)' });
        machine.forEach(m => m.animate([{ transform: 'none' }, { transform: 'translateY(2.5%)' }, { transform: 'none' }], { duration: 260, easing: 'steps(3)' }));
        await wait(760);
        stamp.style.opacity = .88; stamp.style.transform = 'rotate(-7deg)';
        stamp.animate([{ transform: 'rotate(-15deg) scale(2.1)', opacity: 0 }, { transform: 'rotate(-7deg) scale(.93)', opacity: 1, offset: .7 }, { transform: 'rotate(-7deg)', opacity: .88 }], { duration: 170, easing: 'steps(4)' });
        await wait(Math.max(300, TOTAL - 420 - (performance.now() - t0)));   // time to read it
      }
      const away = tw.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-4%)', opacity: 1, offset: .3 }, { transform: 'translateY(-26%) rotate(1.5deg)', opacity: 0 }], { duration: calm ? 1 : 300, easing: 'steps(6)', fill: 'forwards' });
      await Promise.race([away.finished, wait(500)]).catch(() => {});
    } finally {
      tw.remove(); form.classList.remove('is-typing'); form.classList.add('is-back'); setTimeout(() => form.classList.remove('is-back'), 500); busy = false;
    }
  };
  // the typewriter's letters are fetched when someone starts to write, so they are there in time
  addEventListener('focusin', e => { if (e.target.closest && e.target.closest('#form') && document.fonts) document.fonts.load('16px "Special Elite"').catch(() => {}); }, { once: false, passive: true });
})();
