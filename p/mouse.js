/* The mouse on every page: the arrow of an old computer, in pixels. Over anything clickable, and while the button is held down, it is the
   old pointing hand. Both are our own drawings, 16 x 16 squares, here as small pictures; the browser moves them itself, so nothing runs. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const ARROW = ['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAoklEQVR4XtXW3QqAIAwF4Bm9/ysv/JksKNTSnXnAq4za14wREXFZkByQp6roF4BI+BFg5rSse8KPgMRawp+AtYRfASsJ/wKrJfYRWCWxn8BsiX0FZknABc7RkSyE0LolDRVE1NwY41dAKi1T0lO6KmwFLhCryINgngf1N5YKb9clqhd+ScAF6imYVdFo4AK1BzrO7ZJecCHQG/nDveXTaYALXJPaVgbaS5dmAAAAAElFTkSuQmCC',
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAABI0lEQVR4Xu2b0Q7CIBRDwfj/v4zxEZihBGF3bc+biTHatEeMW04plVSTm8fUvKg/HYADAEKi5rv31gEt1E6Qb4ADoB44QOeAUmol5NwpgMoJ8g1wAMBMqBk6oDsUkDlBvgEOgHrgANMOYHOCfAMcADATapYd8HQnyDfAAVAPHODvDniaE+Qb4ACAmVCz3QHRnSDfAAdAPXCA4w6I5gT5BjgAYCbU3O6Au50g3wAHQD1wgDfwnCUu/kucZet1jPINcACzfWRj2gHtpttrigBCXWMk3wAHAFSWmuFvAeCaoOp7euQE4PWOIt8AB3C0bwHpzgHRNrob+QY4gN0Vi87VPUOrZ/VHnQvkG+AAom90N6t7v2J0H+KIHe/pJ/INcACjPrLzAS+UNIIxpEn4AAAAAElFTkSuQmCC'];
  const HAND = ['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAtUlEQVR4Xu2X0QrAIAgA59j//3KjwFhiaeVmwe5xFOiV5uCQCWQJyFv0nPql79DKJmUeQikAIG8xMeFu4A/gN3BNFJdJf3A/gmEDTH+gRpBmv9jXQA2FmcLIEgZMbrMEmgHIdyWZWMJAgomQhZ4xUvsusY4Bmsnj3Z9CMuNuIAYQbyPEjK2y7sHdANen2VnQCjpTuhsYfg17qU3T7ga4AD6tCncDmr+bqaqonT2yjwEDWNvuBm5eJCxUMIo0vgAAAABJRU5ErkJggg==',
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAABQElEQVR4Xu2awQ7DIAxDy7T//2Wm3gZMDWkaSGa/YzWVYRwTUMthpwqvKPYh/Hj5vToHFCDHOvlxpz6bmq/1OgJKGYa4M6Yb8A6gAG7eSgIFSLJQblAAN2mTQAGSLJQbFMBN2iS8N/zP68PDsfasAO8ACrChBEKxPAMm7g+kjOgx3S/AO4AChCrIDSzPAC0PZMZlRsA7gAJoLflvnBkg7bumfXY1fWaUMvQVzXzgHUABVls0GkMfMFFDKqR9vEf7eyvwDqAAVgtlRzwL/MiEUHO2Zga8AyhAKD9v4MyApqj73tlaY9GBdwAFiG5Rb2Y2ddV3gdGQvlOEdwAFiGbZ1YhngWxINd8D7wAKkM3iTzPTBwzXdt8Pop0VmAFK4EsAXoA7GRAqE7Q1zz6gA74E4AV4PAMCoJoTvAMoQADLbuUDgbQ0hW9fAu0AAAAASUVORK5CYII='];
  const cur = (p, x, y, or) => `cursor: url(${p[0]}) ${x} ${y}, ${or} !important; cursor: image-set(url(${p[0]}) 1x, url(${p[1]}) 2x) ${x} ${y}, ${or} !important;`;
  const css = document.createElement('style'), root = document.documentElement;
  css.textContent = `
.has-cur, .has-cur * { ${cur(ARROW, 1, 1, 'default')} }
.has-cur :is(a, button, label.field, [role=button], canvas.is-hot), .has-cur :is(a, button, label.field, [role=button]) *, .has-cur.is-down, .has-cur.is-down * { ${cur(HAND, 9, 1, 'pointer')} }
.has-cur.has-cur.has-cur.has-cur :is(input:not([type=checkbox], [type=radio], [type=submit], [type=button]), textarea) { cursor: text !important; }`;
  document.head.appendChild(css); root.classList.add('has-cur');
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') root.classList.add('is-down'); }, { passive: true });
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => root.classList.remove('is-down'));
})();
