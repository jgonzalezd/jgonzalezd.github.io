/* jgonzalez.dev pages other than the home page (layout: default): pixel glyphs, the outline panel,
   console-style code blocks, the copy button, reading progress on the current file tab, the 404 path. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia('(min-width: 1100px)');

  /* ---------- pixel glyphs ---------- */
  var PX = {
    jg: ['..###.###.', '...#.#...#', '...#.#....', '...#.#.###', '#..#.#...#', '#..#.#...#', '.##...###.'],
    copy: ['####...', '#..#...', '#.#####', '#.#...#', '###...#', '..#...#', '..#####'],
    ok: ['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....', '.......'],
    plus: ['..###..', '..###..', '#######', '#######', '#######', '..###..', '..###..']
  };
  function rects(name) {
    var s = '';
    (PX[name] || []).forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] === '#') s += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02"/>'; });
    return '<g fill="currentColor">' + s + '</g>';
  }
  $$('[data-px]').forEach(function (s) { s.innerHTML = rects(s.getAttribute('data-px')); });

  /* ---------- film grain for the CRT layer ---------- */
  try {
    var c = doc.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d'), id = x.createImageData(128, 128), seed = 7;
    for (var i = 0; i < id.data.length; i += 4) { seed = (seed * 16807) % 2147483647; var v = seed % 256; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    x.putImageData(id, 0, 0); root.style.setProperty('--grain', 'url(' + c.toDataURL() + ')');
  } catch (err) {}

  /* ---------- copy the email address ---------- */
  var status = $('#status');
  function copyText(text, onDone) {
    function fallback() {
      var ta = doc.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      doc.body.appendChild(ta); ta.select(); var ok = false; try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); onDone(ok);
    }
    try { navigator.clipboard.writeText(text).then(function () { onDone(true); }, fallback); } catch (e) { fallback(); }
  }
  $$('[data-copy]').forEach(function (btn) {
    var lbl = $('.lbl', btn), label = lbl.textContent, ico = $('.ico svg', btn);
    btn.addEventListener('click', function () {
      var addr = btn.closest('[data-copyscope]').querySelector('.addr');
      copyText(addr.textContent.trim(), function (ok) {
        if (!ok) { var r = doc.createRange(); r.selectNodeContents(addr); var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); }
        lbl.textContent = ok ? 'Copied' : 'Selected, press Ctrl+C'; btn.classList.toggle('ok', ok);
        if (ok && ico) ico.innerHTML = rects('ok');
        if (status) status.textContent = ok ? 'Email address copied' : 'Email address selected';
        setTimeout(function () { lbl.textContent = label; btn.classList.remove('ok'); if (ico) ico.innerHTML = rects('copy'); }, 2000);
      });
    });
  });

  /* ---------- code blocks: a file-tab bar with the language and a copy button ---------- */
  $$('.prose div.highlighter-rouge').forEach(function (block) {
    var m = /language-([\w+#-]+)/.exec(block.className), lang = m ? m[1] : 'text';
    if (lang === 'plaintext') lang = 'text';
    var bar = doc.createElement('div'); bar.className = 'code-bar';
    bar.innerHTML = '<span class="code-lang">' + lang + '</span><button class="code-copy" type="button"><svg class="px-svg" viewBox="0 0 7 7" aria-hidden="true">' + rects('copy') + '</svg><span>Copy code</span></button>';
    block.insertBefore(bar, block.firstChild);
    var btn = $('.code-copy', bar), lbl = $('span', btn);
    btn.addEventListener('click', function () {
      var code = $('.rouge-code pre', block) || $('pre code', block) || $('pre', block);
      copyText(code.textContent.replace(/\n$/, ''), function (ok) {
        lbl.textContent = ok ? 'Copied' : 'Copy failed';
        if (status) status.textContent = ok ? 'Code copied' : 'Copy failed';
        setTimeout(function () { lbl.textContent = 'Copy code'; }, 1800);
      });
    });
  });

  /* ---------- outline panel: built from the body's headings (posts mix h1, h2 and h3) ---------- */
  var panel = $('#outline'), list = $('#olList'), prose = $('#prose');
  var openBtn = $('#olOpen'), closeBtn = $('#olClose'), links = [], heads = [];
  if (panel && list && prose) {
    heads = $$('h1[id], h2[id], h3[id]', prose);
    // the main level is the shallowest heading level used at least twice; anything above it counts as main too
    var count = {}; heads.forEach(function (h) { var l = +h.tagName.charAt(1); count[l] = (count[l] || 0) + 1; });
    var levels = Object.keys(count).map(Number).sort(), top = levels.filter(function (l) { return count[l] >= 2; })[0] || levels[0], n2 = 0;
    heads.forEach(function (h) {
      var is2 = +h.tagName.charAt(1) <= top; if (is2) n2++;
      var li = doc.createElement('li'), a = doc.createElement('a');
      a.href = '#' + h.id; a.className = is2 ? 'h2' : 'h3';
      a.innerHTML = '<span class="n">' + (is2 ? ('0' + n2).slice(-2) : '') + '</span><span></span>';
      a.lastChild.textContent = h.textContent.trim();
      a.addEventListener('click', function () { if (!wide.matches) setOpen(false); });
      li.appendChild(a); list.appendChild(li); links.push(a);
    });
    function setOpen(open) {
      if (wide.matches) root.classList.toggle('no-console', !open);
      else panel.classList.toggle('open', open);
      if (openBtn) openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && !wide.matches && closeBtn) closeBtn.focus();
      if (!open && openBtn) openBtn.focus();
    }
    if (openBtn) openBtn.addEventListener('click', function () { setOpen(true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) setOpen(false); });
  }
  var current = -1;
  function markOutline() {
    if (!heads.length) return;
    var idx = 0, line = (parseFloat(getComputedStyle(root).getPropertyValue('--top')) || 40) + 90;
    for (var i = 0; i < heads.length; i++) if (heads[i].getBoundingClientRect().top <= line) idx = i;
    if (idx === current) return; current = idx;
    links.forEach(function (a, k) { if (k === idx) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    var a = links[idx], body = a && a.closest('.ol-body');
    if (body) { var ar = a.getBoundingClientRect(), br = body.getBoundingClientRect(); if (ar.top < br.top || ar.bottom > br.bottom) body.scrollTop += ar.top - br.top - br.height / 3; }
  }

  /* ---------- the current file tab shows reading progress and stays in view ---------- */
  var tab = $('.tabs [aria-current="page"]:last-of-type') || $('.tabs [aria-current="page"]');
  var strip = $('.tabs'), article = $('.read') || $('.listing') || $('main');
  if (tab && strip && strip.scrollWidth > strip.clientWidth) strip.scrollLeft = Math.max(0, tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2);
  if (strip) strip.addEventListener('wheel', function (e) { if (strip.scrollWidth > strip.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); window.scrollBy(0, e.deltaY * (e.deltaMode === 1 ? 16 : 1)); } }, { passive: false });
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (tab && article) {
      var r = article.getBoundingClientRect(), total = Math.max(1, r.height - innerHeight * .6);
      tab.style.setProperty('--p', Math.max(0, Math.min(1, -r.top / total)).toFixed(3));
    }
    markOutline();
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- 404: echo the address that was not found ---------- */
  var nf = $('#nfPath');
  if (nf) { try { nf.textContent = decodeURIComponent(location.pathname); } catch (err) { nf.textContent = location.pathname; } }

  if (reduce) root.classList.add('reduced');
})();
