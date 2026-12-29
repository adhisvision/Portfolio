/* His work is not for taking: no "Save image/video as…" on a right click, no dragging pictures out.
   Links and form fields keep their normal menu (open in a new tab, paste). */
(function () {
  const free = e => { const t = e.target; return t && t.closest && !t.closest('img, video, canvas, picture') && t.closest('a[href], input, textarea'); };
  addEventListener('contextmenu', e => { if (!free(e)) e.preventDefault(); }, true);
  addEventListener('dragstart', e => { if (e.target && e.target.closest && e.target.closest('img, video, canvas, picture, a')) e.preventDefault(); }, true);
})();
