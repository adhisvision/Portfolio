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
  background:
    radial-gradient(circle at 80% 85%, transparent 6.6%, rgba(126, 80, 34, .2) 7.2% 7.9%, rgba(126, 80, 34, .05) 8.4%, transparent 9%),
    radial-gradient(circle at 12% 88%, rgba(122, 76, 32, .3) 0 .5%, transparent 1%), radial-gradient(circle at 91% 58%, rgba(122, 76, 32, .32) 0 .4%, transparent .9%), radial-gradient(circle at 60% 8%, rgba(122, 76, 32, .28) 0 .4%, transparent .8%), radial-gradient(circle at 44% 93%, rgba(122, 76, 32, .26) 0 .6%, transparent 1.1%),
    linear-gradient(transparent 49.6%, rgba(110, 72, 34, .13) 49.9%, rgba(255, 250, 230, .3) 50.3%, transparent 50.8%),
    radial-gradient(ellipse at 50% 50%, transparent 52%, rgba(142, 92, 40, .3) 100%), #ecdcb8;
  box-shadow: 0 calc(var(--u) * .4) calc(var(--u) * 1.4) rgba(40, 28, 16, .3); }
.tw-paper span { display: block; height: calc(var(--u) * 5.1); }
.tw-paper span.s { text-align: right; }
.tw-stamp { position: absolute; left: 9%; bottom: 6%; padding: .2em .45em .02em; border: calc(var(--u) * .45) solid; border-radius: calc(var(--u) * .9); color: #b2341f; font-size: calc(var(--u) * 4.9); line-height: 1.25; letter-spacing: .08em; opacity: 0; mix-blend-mode: multiply; }
.tw .k { transition: transform .07s steps(2); }
.tw .k.is-down { transform: translateY(7px); transition-duration: .01s; }
.tw .arm { opacity: 0; } .tw .arm.is-up { opacity: 1; }
.tw-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }`;
  const style = document.createElement('style'); style.textContent = css; document.head.append(style);

  /* The machine, about 1925: black enamel with gold lines, nickel-rimmed keys, brass ribbon spools, a wooden space bar. */
  const key = (x, y, c, red) => `<g class="k" data-k="${c}"><ellipse cx="${x}" cy="${y + 8}" rx="23" ry="21" fill="#000" opacity=".55"/><circle cx="${x}" cy="${y}" r="23" fill="url(#twNickel)"/><circle cx="${x}" cy="${y}" r="19.5" fill="#0c0806"/><circle cx="${x}" cy="${y}" r="18" fill="url(#${red ? 'twRed' : 'twKey'})"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-family="Special Elite, Courier New, monospace" font-size="22" fill="#2a1d12">${c}</text><path d="M${x - 12} ${y - 8}Q${x} ${y - 18} ${x + 12} ${y - 8}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".5"/></g>`;
  const rods = (s, y, x0) => [...s].map((c, i) => `<path d="M${x0 + i * 66} ${y}L${500 + (x0 + i * 66 - 500) * .93} 288" stroke="#6d6252" stroke-width="3" opacity=".5"/>`).join('');
  const row = (s, y, x0) => [...s].map((c, i) => key(x0 + i * 66, y, c)).join('');
  const ROWS = [['234567890', 312, 236], ['QWERTYUIOP', 358, 203], ['ASDFGHJKL', 404, 226], ['ZXCVBNM', 450, 258]];
  const defs = `<defs>
    <linearGradient id="twBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4038"/><stop offset=".07" stop-color="#241d18"/><stop offset=".45" stop-color="#15100d"/><stop offset=".86" stop-color="#1f1813"/><stop offset="1" stop-color="#080504"/></linearGradient>
    <linearGradient id="twSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".055" stop-color="#fff2d8" stop-opacity=".3"/><stop offset=".1" stop-color="#fff" stop-opacity="0"/><stop offset=".9" stop-color="#fff" stop-opacity="0"/><stop offset=".95" stop-color="#fff2d8" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="twGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9c982"/><stop offset=".5" stop-color="#b08a43"/><stop offset="1" stop-color="#dcb868"/></linearGradient>
    <linearGradient id="twNickel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7efdd"/><stop offset=".42" stop-color="#a3967f"/><stop offset=".55" stop-color="#5f5444"/><stop offset="1" stop-color="#cdbf a5"/></linearGradient>
    <linearGradient id="twRoll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#110c09"/><stop offset=".28" stop-color="#584b40"/><stop offset=".5" stop-color="#2b221c"/><stop offset="1" stop-color="#0a0705"/></linearGradient>
    <linearGradient id="twWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a36b3a"/><stop offset=".35" stop-color="#7d4a24"/><stop offset="1" stop-color="#472612"/></linearGradient>
    <radialGradient id="twBrass" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#f6dc9d"/><stop offset=".45" stop-color="#bd9449"/><stop offset="1" stop-color="#65461a"/></radialGradient>
    <radialGradient id="twKey" cx=".5" cy=".35" r=".78"><stop offset="0" stop-color="#f3e6c6"/><stop offset=".7" stop-color="#dcc698"/><stop offset="1" stop-color="#a98d5b"/></radialGradient>
    <radialGradient id="twRed" cx=".5" cy=".35" r=".78"><stop offset="0" stop-color="#cf5338"/><stop offset=".7" stop-color="#a3361f"/><stop offset="1" stop-color="#611b0c"/></radialGradient></defs>`.replace('#cdbf a5', '#cdbfa5');
  const bars = Array.from({ length: 33 }, (_, i) => { const t = Math.PI * (1.02 + i / 32 * .96), c = Math.cos(t), n = Math.sin(t); return `<path d="M${500 + c * 62} ${242 + n * 34}L${500 + c * 172} ${242 + n * 112}" stroke="${i % 2 ? '#8f826c' : '#b9ab91'}" stroke-width="3.4"/><path d="M${500 + c * 160} ${242 + n * 104}L${500 + c * 174} ${242 + n * 113}" stroke="#d9ccb2" stroke-width="7"/>`; }).join('');
  const spool = (x, d) => `<ellipse cx="${x}" cy="176" rx="66" ry="60" fill="#000" opacity=".5"/><circle cx="${x}" cy="166" r="60" fill="url(#twBrass)"/><circle cx="${x}" cy="166" r="60" fill="none" stroke="#4d3412" stroke-width="2.5"/><circle cx="${x}" cy="166" r="50" fill="#1a100b"/><circle cx="${x}" cy="166" r="50" fill="none" stroke="#a3361f" stroke-width="4" opacity=".75"/><circle cx="${x}" cy="166" r="42" fill="url(#twBrass)"/>${[0, 1, 2, 3, 4].map(i => { const t = d + i * Math.PI * .4; return `<circle cx="${x + Math.cos(t) * 26}" cy="${166 + Math.sin(t) * 26}" r="8.5" fill="#1a100b"/>`; }).join('')}<circle cx="${x}" cy="166" r="10" fill="url(#twNickel)"/><path d="M${x - 7} ${162}L${x + 7} ${170}" stroke="#3a3023" stroke-width="3"/>`;
  const curl = (x, m) => `<g transform="translate(${x} 262) scale(${m} 1)" fill="none" stroke="url(#twGold)" stroke-width="2.6" stroke-linecap="round"><path d="M0 0C24 -16 44 12 66 -3C80 -13 74 -24 64 -19C57 -14 63 -5 71 -8"/><path d="M12 4C32 16 52 4 76 8C98 11 112 0 126 0"/><circle cx="133" cy="0" r="2.4" fill="#d9b566" stroke="none"/></g>`;
  const back = `<svg viewBox="0 0 1000 550" aria-hidden="true">${defs}<g class="car">
    <path d="M122 70C92 66 70 48 44 6" fill="none" stroke="#3b3126" stroke-width="13" stroke-linecap="round"/><path d="M122 70C92 66 70 48 44 6" fill="none" stroke="url(#twGold)" stroke-width="8" stroke-linecap="round"/><circle cx="43" cy="5" r="11" fill="url(#twNickel)"/>
    ${[56, 898].map(x => `<rect x="${x}" y="40" width="46" height="76" rx="8" fill="url(#twWood)"/>${[8, 16, 24, 32, 40].map(d => `<path d="M${x + d} 43V113" stroke="#2c160a" stroke-width="2.4" opacity=".7"/>`).join('')}`).join('')}
    <rect x="100" y="56" width="800" height="44" fill="url(#twNickel)"/><circle cx="116" cy="78" r="26" fill="url(#twBrass)" stroke="#4d3412" stroke-width="2"/><circle cx="884" cy="78" r="26" fill="url(#twBrass)" stroke="#4d3412" stroke-width="2"/>
    <rect x="134" y="38" width="732" height="80" rx="6" fill="url(#twRoll)"/><path d="M134 40H866" stroke="#8b7c69" stroke-width="2" opacity=".5"/></g></svg>`;
  const shell = 'M136 124Q138 106 158 106H842Q862 106 864 124C868 246 896 330 946 462Q964 528 912 530H88Q36 528 54 462C104 330 132 246 136 124Z';
  const front = `<svg viewBox="0 0 1000 550" aria-hidden="true">
    <rect x="92" y="522" width="92" height="22" rx="7" fill="#0a0705"/><rect x="816" y="522" width="92" height="22" rx="7" fill="#0a0705"/>
    <path d="${shell}" fill="url(#twBody)"/><path d="${shell}" fill="url(#twSide)"/>
    <path d="${shell}" fill="none" stroke="#a9793d" stroke-width="3" stroke-dasharray="90 60 22 170 48 210 14 120" opacity=".42"/>
    <path d="M152 132Q154 120 168 120H832Q846 120 848 132C853 250 880 332 928 462Q942 514 902 516H98Q58 514 72 462C120 332 147 250 152 132Z" fill="none" stroke="url(#twGold)" stroke-width="2.8" opacity=".9"/>
    <path d="M160 138C162 254 136 340 86 466M840 138C838 254 864 340 914 466" fill="none" stroke="url(#twGold)" stroke-width="1.3" opacity=".7"/>
    <path d="M306 244C306 158 380 98 500 98S694 158 694 244Z" fill="#090604"/><path d="M306 244C306 158 380 98 500 98S694 158 694 244" fill="none" stroke="url(#twNickel)" stroke-width="7"/>${bars}
    <path d="M430 244C432 208 462 196 500 196S568 208 570 244Z" fill="url(#twNickel)"/><path d="M446 244C448 218 470 208 500 208S552 218 554 244Z" fill="#120c09"/>
    ${spool(222, .3)}${spool(778, .9)}
    <path d="M266 128Q372 96 470 99L530 99Q628 96 734 128" fill="none" stroke="#0c0806" stroke-width="12"/><path d="M266 132Q372 101 470 104L530 104Q628 101 734 132" fill="none" stroke="#a3361f" stroke-width="4"/>
    <path class="arm" d="M500 236L500 90" stroke="#e6dac1" stroke-width="7" stroke-linecap="round"/>
    <rect x="150" y="88" width="700" height="11" rx="2" fill="url(#twGold)"/>${Array.from({ length: 57 }, (_, i) => `<path d="M${164 + i * 12} ${i % 5 ? 93.5 : 90}V99" stroke="#3a2509" stroke-width="1.6"/>`).join('')}
    <rect x="476" y="84" width="7" height="20" rx="2" fill="url(#twNickel)"/><rect x="517" y="84" width="7" height="20" rx="2" fill="url(#twNickel)"/>
    <path d="M292 242H708L716 284H284Z" fill="url(#twBody)"/><path d="M292 243H708" stroke="#8f7a5c" stroke-width="2" opacity=".6"/>
    <text x="500" y="272" text-anchor="middle" font-family="Special Elite, Courier New, monospace" font-size="27" letter-spacing="3" fill="url(#twGold)">Adhi’s Vision</text>${curl(618, .62)}${curl(382, -.62)}
    <path d="M150 288H850L902 494Q905 508 888 508H112Q95 508 98 494Z" fill="#0b0705" stroke="#5d482b" stroke-width="2"/>
    ${ROWS.map(r => rods(...r)).join('')}${ROWS.map(r => row(...r)).join('')}${key(160, 404, '', 1)}${key(826, 404, '', 1)}${key(192, 450, '', 0)}${key(734, 450, '', 0)}${key(800, 450, '', 0)}
    <g class="k" data-k=" "><rect x="270" y="488" width="460" height="24" rx="11" fill="#000" opacity=".6"/><rect x="270" y="480" width="460" height="26" rx="11" fill="url(#twWood)"/><path d="M288 489Q420 484 560 490T712 488M300 498Q460 494 700 499" fill="none" stroke="#3d1f0e" stroke-width="1.6" opacity=".6"/><path d="M284 484H716" stroke="#e0a970" stroke-width="2" stroke-linecap="round" opacity=".55"/></g>
    <path d="M118 420l26 -34M128 430l12 -16M868 372l20 34M690 268l14 -9M176 236l10 18" stroke="#c4a67a" stroke-width="1.5" stroke-linecap="round" opacity=".45"/></svg>`;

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
