/* Runs straight from the HTML, before React has loaded: it opens the first screen at once, so its picture and text
   don't wait for the app's code. Shell.tsx then takes the same frame over. */
const BASE = process.env.NEXT_PUBLIC_BASE || ''
const BUILD = process.env.NEXT_PUBLIC_BUILD || ''
export const boot = `(function () {
  var root = document.querySelector('.shell'); if (!root || window.__boot) return;
  var seg = location.pathname.replace(/\\/+$/, '').split('/').pop() || '';
  var key = seg === 'contacts' ? 'index' : /^(about|portfolio|privacy)$/.test(seg) ? seg : 'home';
  var sh = window.__shell = { win: function () { return null }, wake: function () {}, show: function () {}, fly: function (k, h) { sh.queued = [k, h]; if (window.__startApp) window.__startApp() } };
  var el = document.createElement('iframe'), b = window.__boot = { key: key, el: el, loaded: false, onload: null };
  el.className = 'screen'; el.name = 'screen-' + key + '-0-' + Date.now().toString(36);
  el.title = key === 'index' ? 'Contacts' : key.charAt(0).toUpperCase() + key.slice(1);
  el.setAttribute('allow', 'autoplay; fullscreen; microphone; camera');
  el.style.zIndex = '2'; el.style.opacity = '1';
  el.addEventListener('load', function () { if (b.loaded) return; b.loaded = true; if (b.onload) b.onload(); });
  el.src = '${BASE}/p/' + key + '.html?v=${BUILD}&shell=1&n=0' + location.hash;
  el.style.pointerEvents = 'none';   // until the page is really there, the mouse belongs to this one: an empty frame would show the normal arrow
  root.appendChild(el);
  var t = setInterval(function () { try { var d = el.contentDocument; if (d && d.body && d.head.querySelector('style')) { clearInterval(t); if (el.style.pointerEvents === 'none' && el.style.opacity !== '0') el.style.pointerEvents = 'auto'; } } catch (e) { clearInterval(t); el.style.pointerEvents = 'auto'; } }, 30);
})()`
