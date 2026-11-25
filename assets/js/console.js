/* jgonzalez.dev home page behaviour (layout: console). Content comes from #site-data, which
   _layouts/console.html renders from _data/career.yml, delivery.yml and console.yml. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DPR = Math.min(2, window.devicePixelRatio || 1);
  function tok(n) { return getComputedStyle(root).getPropertyValue(n).trim(); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hex(h, a) { h = h.replace('#', ''); var n = parseInt(h, 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function rgb(h) { h = h.replace('#', ''); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function el(tag, attrs, kids) {
    var n = doc.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return n;
  }
  var DATA = {};
  try { DATA = JSON.parse(doc.getElementById('site-data').textContent); } catch (err) { DATA = {}; }
  var CK = DATA.career || {}, Y0 = (CK.range && CK.range.start) || 2010, YN = ((CK.range && CK.range.end) || 2027) - Y0;
  var ROLE_LIST = CK.roles || [], EARLY = ROLE_LIST.filter(function (r) { return r.dither; })[0] || null;
  var NOW = ROLE_LIST.reduce(function (m, r) { return Math.max(m, r.end); }, Y0);
  function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  var C = { mint: tok('--mint'), hi: tok('--mint-hi'), ground: tok('--ground'), deep: tok('--deep'), pale: tok('--pale'), alert: tok('--alert'), orange: tok('--orange'), violet: tok('--violet'), blue: tok('--blue'), amber: tok('--amber'), paleInk: tok('--pale-ink') };

  /* ---------- pixel glyphs (one bitmap set, drawn as SVG rects) ---------- */
  var PX = {
    jg: ['..###.###.', '...#.#...#', '...#.#....', '...#.#.###', '#..#.#...#', '#..#.#...#', '.##...###.'],
    copy: ['####...', '#..#...', '#.#####', '#.#...#', '###...#', '..#...#', '..#####'],
    ok: ['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....', '.......'],
    plus: ['..###..', '..###..', '#######', '#######', '#######', '..###..', '..###..'],
    x: ['##...##', '###.###', '.#####.', '..###..', '.#####.', '###.###', '##...##'],
    dot: ['..###..', '.#####.', '#######', '#######', '#######', '.#####.', '..###..'],
    spec: ['######..', '#....##.', '#.##..##', '#......#', '#.####.#', '#......#', '#.###..#', '########'],
    fail: ['########', '#......#', '#.#..#.#', '#..##..#', '#..##..#', '#.#..#.#', '#......#', '########'],
    layers: ['..####..', '########', '........', '.######.', '########', '........', '.######.', '########'],
    gate: ['#.#..#.#', '########', '#.#..#.#', '#.#..#.#', '########', '#.#..#.#', '#.#..#.#', '#.#..#.#'],
    human: ['..####..', '..####..', '..####..', '...##...', '.######.', '#.####.#', '..#..#..', '..#..#..'],
    phone: ['.#####.', '.#...#.', '.#...#.', '.#...#.', '.#...#.', '.#####.', '.##.##.', '.#####.'],
    key: ['.##.....', '#..#####', '#..#.#.#', '.##.....'],
    chip: ['.#.#.#.', '#######', '.#...#.', '##.#.##', '.#...#.', '#######', '.#.#.#.'],
    live: ['...##...', '.#....#.', '#..##..#', '#.#..#.#', '#.#..#.#', '#..##..#', '.#....#.', '...##...']
  };
  function pxRects(name) {
    var rows = PX[name], s = '';
    rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] === '#') s += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02"/>'; });
    return '<g fill="currentColor">' + s + '</g>';
  }
  function paintGlyphs(scope) { $$('[data-px]', scope).forEach(function (s) { s.innerHTML = pxRects(s.getAttribute('data-px')); }); }
  paintGlyphs();

  /* ---------- textures: film grain + pixel noise for bars ---------- */
  (function () {
    var r = rng(7), c = doc.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d'), id = x.createImageData(128, 128);
    for (var i = 0; i < id.data.length; i += 4) { var v = r() * 255 | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    x.putImageData(id, 0, 0); root.style.setProperty('--grain', 'url(' + c.toDataURL() + ')');
    var p = doc.createElement('canvas'); p.width = 48; p.height = 8; var px = p.getContext('2d'), r2 = rng(11);
    for (var yy = 0; yy < 8; yy++) for (var xx = 0; xx < 48; xx++) { px.fillStyle = 'rgba(4,17,20,' + (r2() * .5).toFixed(2) + ')'; px.fillRect(xx, yy, 1, 1); }
    root.style.setProperty('--pxn', 'url(' + p.toDataURL() + ')');
  })();

  /* ---------- a shared visibility helper ---------- */
  function watch(node, cb, opts) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting, e); }); }, opts || { threshold: 0 }).observe(node);
  }

  /* ======================================================================
     irb console: true facts, typed as each section arrives
     ====================================================================== */
  var Konsole = (function () {
    var body = $('#consoleBody'), panel = $('#console'), btnOpen = $('#irbOpen'), btnClose = $('#irbClose');
    var n = 0, queue = [], typing = false, wide = window.matchMedia('(min-width: 1100px)');
    var BLOCKS = (DATA.console && DATA.console.blocks) || {};
    (function () {
      var dates = (DATA.posts || []).map(function (q) { return '"' + q.date + '"'; });
      var w = ['', '# writing.log', 'julian.posts.first(' + dates.length + ')', '  .map(&:date)'];
      for (var i = 0; i < dates.length; i += 2) w.push((i === 0 ? '=> [' : '    ') + dates.slice(i, i + 2).join(', ') + (i + 2 >= dates.length ? ']' : ','));
      BLOCKS.writing = w;
    })();
    var done = {};
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    var RE = /("(?:[^"\\]|\\.)*"?)|(:[a-z_][a-z_0-9?!]*)|(\b\d[\d_.]*\b)|(\b[A-Z][A-Za-z0-9_]*)|(\.[a-z_][a-z_0-9?!]*)|(\b(?:true|false|nil|require|exit)\b)|(=>)|(#(?!<).*$)/g;
    function hl(s) {
      if (/^\s*#/.test(s)) return '<span class="c-com">' + esc(s) + '</span>';
      var out = /^(=>|    )/.test(s), html = '', last = 0, m; RE.lastIndex = 0;
      while ((m = RE.exec(s))) {
        html += esc(s.slice(last, m.index));
        var t = m[0];
        if (m[5]) html += '.<span class="c-meth">' + esc(t.slice(1)) + '</span>';
        else html += '<span class="' + (m[1] ? 'c-str' : m[2] ? 'c-sym' : m[3] ? 'c-num' : m[4] ? 'c-const' : m[6] ? 'c-kw' : m[7] ? 'c-arrow' : 'c-com') + '">' + esc(t) + '</span>';
        last = m.index + t.length;
      }
      html += esc(s.slice(last));
      return out ? '<span class="c-out">' + html + '</span>' : html;
    }
    function pad(k) { return ('00' + k).slice(-3); }
    function visible() { return wide.matches ? !root.classList.contains('no-console') : panel.classList.contains('open'); }
    function line() {
      n++; var li = el('li'); li.innerHTML = '<span class="ln">' + pad(n) + '</span><code></code>';
      body.appendChild(li); return li.lastChild;
    }
    function bottom() { body.scrollTop = body.scrollHeight; }
    function pump() {
      if (!queue.length) { typing = false; var c = $('.caret', body); if (c) c.remove(); var code = line(); code.innerHTML = '<span class="caret"></span>'; bottom(); return; }
      typing = true;
      var old = $('.caret', body); if (old) { var li = old.closest('li'); if (li && li.textContent.replace(/\d/g, '') === '') { li.remove(); n--; } else old.remove(); }
      var s = queue.shift(), code = line();
      if (reduce || !visible() || s === '') { code.innerHTML = hl(s); bottom(); return pump(); }
      var i = 0, t0 = performance.now(), cps = s.charAt(0) === '=' || s.charAt(0) === ' ' ? .5 : .22;
      (function tick() {
        i = Math.min(s.length, Math.max(i + 1, Math.floor((performance.now() - t0) * cps)));
        code.innerHTML = hl(s.slice(0, i)) + '<span class="caret"></span>'; bottom();
        if (i < s.length) requestAnimationFrame(tick); else { code.innerHTML = hl(s); setTimeout(pump, /^(=>|    )/.test(s) ? 30 : 70); }
      })();
    }
    function wrapL(line) {
      var MAX = (DATA.console && DATA.console.wrap) || 32; if (line.length <= MAX) return [line];
      var out = [], ind = /^(=>|    )/.test(line) ? '    ' : '  ', cur = line;
      while (cur.length > MAX) { var cut = cur.lastIndexOf(' ', MAX); if (cut <= ind.length + 2) cut = MAX; out.push(cur.slice(0, cut)); cur = ind + cur.slice(cut).replace(/^ /, ''); }
      out.push(cur); return out;
    }
    function push(lines) { lines.forEach(function (l) { queue = queue.concat(wrapL(l)); }); if (!typing) pump(); }
    var later = {};
    function soon(key, lines) { clearTimeout(later[key]); later[key] = setTimeout(function () { push(lines); }, 380); }
    function block(k) { if (done[k] || !BLOCKS[k]) return; done[k] = 1; push(BLOCKS[k]); }
    function setOpen(open) {
      if (wide.matches) root.classList.toggle('no-console', !open);
      else panel.classList.toggle('open', open);
      btnOpen.setAttribute('aria-expanded', open ? 'true' : 'false');
      btnClose.textContent = 'Hide console';
      if (open) { bottom(); if (!wide.matches) btnClose.focus(); } else btnOpen.focus();
    }
    btnOpen.addEventListener('click', function () { setOpen(true); });
    btnClose.addEventListener('click', function () { setOpen(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) setOpen(false); });
    btnOpen.setAttribute('aria-expanded', wide.matches ? 'true' : 'false');
    return { block: block, push: push, soon: soon };
  })();

  /* ======================================================================
     Boot sequence, then the hero comes alive
     ====================================================================== */
  var boot = $('#boot');
  function afterBoot() { try { sessionStorage.setItem('jg-booted', '1'); } catch (err) {} Mosaic.start(); Konsole.block('top'); }
  if (reduce || !boot || root.classList.contains('booted')) { if (boot) boot.remove(); setTimeout(afterBoot, 0); }
  else {
    setTimeout(function () {
      var w = innerWidth, h = innerHeight, cs = Math.max(18, Math.round(w / 64));
      var cv = el('canvas'); cv.width = w; cv.height = h;
      var x = cv.getContext('2d'); x.fillStyle = C.deep; x.fillRect(0, 0, w, h);
      boot.classList.add('dis'); boot.appendChild(cv);
      var cols = Math.ceil(w / cs), rows = Math.ceil(h / cs), N = cols * rows, order = [], r = rng(3), k;
      for (k = 0; k < N; k++) order.push(k);
      order.sort(function (a, b) { return ((a % cols) / cols + r() * .7) - ((b % cols) / cols + r() * .7); });
      var t0 = performance.now(), dur = 320, cleared = 0;
      afterBoot();
      setTimeout(function () { if (boot.parentNode) boot.remove(); }, 460);
      (function step() {
        var f = Math.min(1, (performance.now() - t0) / dur), upto = Math.floor(f * N);
        for (; cleared < upto; cleared++) {
          var id = order[cleared], cx = (id % cols) * cs, cy = (id / cols | 0) * cs;
          x.clearRect(cx, cy, cs, cs);
          if (r() < .08 && cleared + 40 < N) { var j = order[Math.min(N - 1, cleared + 40)]; x.fillStyle = hex(C.mint, .55); x.fillRect((j % cols) * cs, (j / cols | 0) * cs, cs - 1, cs - 1); }
        }
        if (f < 1) requestAnimationFrame(step); else if (boot.parentNode) boot.remove();
      })();
    }, 1080);
  }

  /* ======================================================================
     Hero: the career rendered as a pixel mosaic, with alert tags
     ====================================================================== */
  var Mosaic = (function () {
    var wrap = $('#mosaic'), front = $('.mz-front', wrap), back = $('.mz-back', wrap);
    var fx = front.getContext('2d'), bx = back.getContext('2d');
    var box = $('.mz-check', wrap), loupe = $('canvas', box), lx = loupe.getContext('2d'), read = $('.mz-read', wrap);
    var labels = $('.mz-labels', wrap), years = $('.mz-years', wrap), tagsEl = $('.mz-tags', wrap);
    var SEATS = CK.seats || [], SPANS = [], EVENTS = (CK.mosaic && CK.mosaic.events) || [];
    ROLE_LIST.forEach(function (r) { (r.seats || []).forEach(function (st) { SPANS.push([st, r.start, r.end, r.dither ? 'earlier' : r.org]); }); });
    // [text, seat row, year, preferred side (-1 above the row, 1 below), minor (hidden on narrow screens)]
    var TAGS = ((CK.mosaic && CK.mosaic.tags) || []).map(function (t) { return [t.text, t.seat, t.year, t.side, !!t.minor]; });
    var g = {}, cells = [], tagEls = [], started = false, done = false, t0 = 0, vis = true, raf = 0, last = 0;
    var ptr = null, pos = { x: -999, y: -999 }, tourI = -1, tourT = 0;
    var mint = rgb(C.mint), hi = rgb(C.hi), org = rgb(C.orange);

    function layout() {
      var W = wrap.clientWidth, H = wrap.clientHeight;
      front.width = back.width = Math.round(W * DPR); front.height = back.height = Math.round(H * DPR);
      var ref = $('.hero-text'), rr = ref.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), cs = getComputedStyle(ref);
      var narrow = W < 860, labW = narrow ? 0 : 184;
      var x0 = rr.left - wr.left + parseFloat(cs.paddingLeft) + labW, x1 = rr.right - wr.left - parseFloat(cs.paddingRight);
      var cpy = (x1 - x0) / (YN * 4) >= 10 ? 4 : 2, cols = YN * cpy, cell = (x1 - x0) / cols;
      var dataRows = 6 * 4 - 1, y1 = H - cell * (narrow ? 3.2 : 6), y0 = y1 - dataRows * cell;
      g = { W: W, H: H, x0: x0, x1: x1, cell: cell, cpy: cpy, y0: y0, y1: y1, narrow: narrow, cols: cols };
      cells = []; var r = rng(21);
      var cStart = -Math.ceil(x0 / cell), cEnd = Math.ceil((W - x0) / cell), rStart = -Math.ceil(y0 / cell), rEnd = Math.ceil((H - y0) / cell);
      // a pixel skyline behind the data: buildings of random width and height
      var sky = {}, gx2 = cStart, rb = rng(77);
      while (gx2 < cEnd) { var bw2 = 2 + (rb() * 7 | 0), top = rStart + 2 + (rb() * (dataRows * .55 - rStart - 2) | 0); for (var q2 = 0; q2 < bw2; q2++) sky[gx2 + q2] = { top: top, edge: q2 === 0 || q2 === bw2 - 1 }; gx2 += bw2 + (rb() < .3 ? 1 : 0); }
      for (var gy = rStart; gy < rEnd; gy++) for (var gx = cStart; gx < cEnd; gx++) {
        var cx = x0 + gx * cell, cy = y0 + gy * cell, t = Y0 + gx / cpy, seat = -1, sub = gy % 4;
        if (gy >= 0 && gy < dataRows && sub !== 3) seat = (gy / 4) | 0;
        var lit = 0, kind = 0, dith = false;
        if (seat >= 0 && gx >= 0 && gx < cols) {
          for (var k = 0; k < SPANS.length; k++) { var s = SPANS[k]; if (s[0] === seat && t + .5 / cpy > s[1] && t < s[2]) { lit = 1; dith = s[3] === 'earlier'; } }
        }
        if (lit && dith && ((gx + gy) % 2)) lit = 0;
        var base = 0, b = sky[gx];
        if (lit) {
          base = .5 + r() * .5; var rr2 = r(); kind = rr2 < .1 ? 1 : rr2 < .18 ? 2 : 0; if (dith) base *= .72;
          if (seat === 5) EVENTS.forEach(function (e) { if (Math.abs(t + .5 / cpy - e) < .5 / cpy + .01) { kind = 3; base = 1; } });
        } else if (b && gy >= b.top) {
          var inData = gy >= -1 && gy <= dataRows && gx >= -1 && gx <= cols;
          base = (b.edge ? .1 : .045) + r() * .05; if (gy === b.top) base += .06;
          if (r() < .07) { base = .16 + r() * .18; kind = r() < .45 ? 1 : 0; }
          if (inData) base *= .55;
        } else if (r() < .01) base = .05;
        cells.push({ x: cx, y: cy, lit: lit, b: base, k: kind, ph: r() * 6.28, sp: .4 + r() * 1.8 });
      }
      labels.textContent = ''; years.textContent = '';
      if (!narrow) SEATS.forEach(function (s, i) { var sp = el('span', { text: s }); sp.style.left = (x0 - labW) + 'px'; sp.style.top = (y0 + (i * 4 + 1.5) * cell) + 'px'; labels.appendChild(sp); });
      for (var yv = Y0; yv < Y0 + YN; yv += narrow ? 4 : 2) { var ys = el('span', { text: String(yv) }); ys.style.left = (x0 + (yv - Y0) * cpy * cell) + 'px'; ys.style.top = (y1 + cell * .8) + 'px'; years.appendChild(ys); }
      // tags: try a few spots around the anchor so none of them collide
      tagsEl.textContent = ''; tagEls = []; var placed = [];
      TAGS.forEach(function (tg) {
        if (narrow && tg[4]) return;
        var a = el('span', { 'class': 'atag', text: tg[0] }); tagsEl.appendChild(a);
        var w = a.offsetWidth, h = a.offsetHeight, rowC = y0 + (tg[1] * 4 + 1.5) * cell, ax = x0 + (tg[2] - Y0) * cpy * cell;
        var tries = [], d = tg[3];
        [2.2, 4.1, 6].forEach(function (m) { [0, -w * .35, w * .35].forEach(function (dx) { tries.push([dx, d * m * cell]); tries.push([dx, -d * m * cell]); }); });
        var best = null;
        for (var i = 0; i < tries.length && !best; i++) {
          var lx2 = clamp(ax + tries[i][0] - w / 2, 4, W - w - 4), ty = rowC + tries[i][1] - h / 2, rc = [lx2 - 6, ty - 4, lx2 + w + 6, ty + h + 4];
          if (ty < 8 || ty + h > H - 4) continue;
          if (!placed.some(function (p) { return rc[0] < p[2] && rc[2] > p[0] && rc[1] < p[3] && rc[3] > p[1]; })) best = { x: lx2, y: ty, rc: rc };
        }
        if (!best) best = { x: clamp(ax - w / 2, 4, W - w - 4), y: rowC + d * 2.2 * cell - h / 2, rc: [0, 0, 0, 0] };
        placed.push(best.rc);
        a.style.setProperty('--x', best.x + 'px'); a.style.setProperty('--y', best.y + 'px');
        tagEls.push({ el: a, x: best.x + w / 2, y: best.y + h / 2, w: w, h: h, ax: ax, rowC: rowC });
        if (!started || reduce || done) a.classList.add('on');
      });
      var bw = Math.round(cell * 7), bh = Math.round(cell * 6);
      g.bw = bw; g.bh = bh;
      box.style.setProperty('--bw', bw + 'px'); box.style.setProperty('--bh', bh + 'px');
      loupe.width = Math.round((bw - 6) * DPR); loupe.height = Math.round((bh - 6) * DPR);
      drawBack(); draw(performance.now(), true);
      if (done) moveBox(performance.now(), true);
    }
    function drawBack() {
      bx.setTransform(DPR, 0, 0, DPR, 0, 0); bx.clearRect(0, 0, g.W, g.H);
      cells.forEach(function (c) {
        var col = c.k === 1 ? org : c.k === 3 ? hi : mint;
        if (c.lit) { bx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (c.b * .85) + ')'; bx.fillRect(c.x - g.cell * .6, c.y - g.cell * .6, g.cell * 2.2, g.cell * 2.2); }
        else if (c.b > .12) { bx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (c.b * .9) + ')'; bx.fillRect(c.x - g.cell, c.y - g.cell, g.cell * 3, g.cell * 3); }
      });
    }
    function draw(now, still) {
      var t = (now - t0) / 1000, cell = g.cell, gap = Math.max(1, cell * .12);
      var scan = !started ? -1e9 : done || reduce ? 1e9 : lerp(g.x0 - 80, g.x1 + 140, ease(clamp((now - t0) / 1700, 0, 1)));
      fx.setTransform(DPR, 0, 0, DPR, 0, 0); fx.clearRect(0, 0, g.W, g.H);
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i], a = c.b, col = mint;
        if (c.lit) {
          var d = scan - c.x;
          if (d < 0) a = .07;
          else { if (!still) a *= .86 + .14 * Math.sin(t * c.sp + c.ph); if (d < 90) { a = Math.min(1, a + (1 - d / 90) * .8); col = hi; } }
          if (c.k === 1) col = org; else if (c.k === 3) col = hi; else if (c.k === 2 && col === mint) col = hi;
        } else {
          if (a === 0) continue;
          if (!still && c.b > .12) a *= .6 + .4 * Math.sin(t * c.sp * .7 + c.ph);
          if (c.k === 1) col = org;
        }
        if (a < .01) continue;
        fx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a.toFixed(3) + ')';
        fx.fillRect(c.x + gap / 2, c.y + gap / 2, cell - gap, cell - gap);
      }
      if (started && !done && !reduce) {
        if (scan > g.x0 - 80 && scan < g.x1 + 140) {
          var grd = fx.createLinearGradient(scan - 60, 0, scan + 4, 0);
          grd.addColorStop(0, hex(C.mint, 0)); grd.addColorStop(1, hex(C.hi, .5));
          fx.fillStyle = grd; fx.fillRect(scan - 60, g.y0 - cell * 3, 64, g.y1 - g.y0 + cell * 4);
        }
        tagEls.forEach(function (tg) { if (scan > tg.ax) tg.el.classList.add('on'); });
        if (now - t0 > 1750) { done = true; tagEls.forEach(function (tg) { tg.el.classList.add('on'); }); wrap.classList.add('ready'); }
      }
    }
    function timeAt(x) { return Y0 + (x - g.x0) / (g.x1 - g.x0) * YN; }
    function readout(x) {
      var t = timeAt(x), lines = [];
      if (t < Y0) return '<b>Before ' + Y0 + '</b>Outside the timeline';
      if (t >= NOW) t = NOW - .01;
      if (EARLY && t < EARLY.end) return '<b>' + EARLY.dates + '</b>One block of earlier roles:<br>' + andList(EARLY.seats.map(function (i) { return SEATS[i]; }));
      SPANS.forEach(function (s) { if (t >= s[1] && t < s[2] && s[3] !== 'earlier') lines.push(SEATS[s[0]] + ', ' + s[3]); });
      return '<b>' + Math.floor(t) + ' Q' + (Math.floor((t % 1) * 4) + 1) + '</b>' + (lines.length ? lines.join('<br>') : 'Between roles');
    }
    function moveBox(now, snap) {
      var bw = g.bw, bh = g.bh, tx, ty;
      if (ptr) { tx = ptr.x; ty = ptr.y; }
      else {
        if (tourI < 0 || now - tourT > 2600) { tourT = now; tourI = (tourI + 1) % tagEls.length; tagEls.forEach(function (tg, i) { tg.el.classList.toggle('hit', i === tourI); }); }
        var tg = tagEls[tourI]; if (!tg) return;
        var side = tg.rowC > tg.y ? 1 : -1; // hang the box from the tag towards its row, like a scanner locked on it
        tx = tg.x - tg.w / 2 + bw / 2 - 2; ty = tg.y + side * (bh / 2 - 3);
      }
      if (ptr) { tx = clamp(tx, g.x0 + bw / 2, g.x1 - bw / 2); ty = clamp(ty, g.y0 + bh / 2 - g.cell, g.y1 - bh / 2 + g.cell); tx = g.x0 + Math.round((tx - g.x0) / g.cell) * g.cell; ty = g.y0 + Math.round((ty - g.y0) / g.cell) * g.cell; }
      tx = clamp(tx, bw / 2 + 2, g.W - bw / 2 - 2);
      if (snap || pos.x < -900 || reduce) { pos.x = tx; pos.y = ty; } else { pos.x += (tx - pos.x) * .16; pos.y += (ty - pos.y) * .16; }
      box.style.setProperty('--cx', (pos.x - bw / 2) + 'px'); box.style.setProperty('--cy', (pos.y - bh / 2) + 'px');
      if (ptr) {
        read.innerHTML = readout(pos.x);
        var flip = pos.x > g.W - 340;
        read.style.transform = 'translate(' + (flip ? pos.x - bw / 2 - 12 - read.offsetWidth : pos.x + bw / 2 + 12) + 'px,' + (pos.y - bh / 2) + 'px)';
      }
      lx.imageSmoothingEnabled = false; lx.clearRect(0, 0, loupe.width, loupe.height);
      var sw = (bw - 6) / 2, sh = (bh - 6) / 2;
      lx.drawImage(front, (pos.x - sw / 2) * DPR, (pos.y - sh / 2) * DPR, sw * DPR, sh * DPR, 0, 0, loupe.width, loupe.height);
      lx.fillStyle = 'rgba(255,45,70,.1)'; lx.fillRect(0, 0, loupe.width, loupe.height);
    }
    function loop(now) {
      raf = 0;
      if (!vis || doc.hidden) return;
      if (now - last > 32) { last = now; draw(now, false); if (done) moveBox(now); }
      raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }
    wrap.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || !done) return;
      var r = wrap.getBoundingClientRect(); ptr = { x: e.clientX - r.left, y: e.clientY - r.top }; wrap.classList.add('ptr');
      if (!reduce) back.style.transform = 'translate(' + ((ptr.x / g.W - .5) * -14).toFixed(1) + 'px,' + ((ptr.y / g.H - .5) * -8).toFixed(1) + 'px) scale(1.03)';
      tagEls.forEach(function (tg) { tg.el.classList.remove('hit'); });
      if (reduce) moveBox(performance.now(), true);
    });
    wrap.addEventListener('pointerleave', function () { ptr = null; tourT = 0; wrap.classList.remove('ptr'); back.style.transform = ''; });
    watch(wrap, function (on) { vis = on; if (on) kick(); });
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) kick(); });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 120); });
    layout();
    return {
      start: function () {
        if (started) return; started = true; t0 = performance.now(); wrap.classList.add('lit');
        if (reduce) { done = true; tagEls.forEach(function (tg) { tg.el.classList.add('on'); }); wrap.classList.add('ready'); draw(t0, true); moveBox(t0, true); return; }
        tagEls.forEach(function (tg) { tg.el.classList.remove('on'); });
        // timers back up the frame loop, so the resting state arrives even where frames are throttled
        setTimeout(function () { if (!done) { done = true; tagEls.forEach(function (tg) { tg.el.classList.add('on'); }); wrap.classList.add('ready'); draw(performance.now(), true); moveBox(performance.now(), true); } }, 2200);
        kick();
      },
      relayout: layout
    };
  })();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { Mosaic.relayout(); });

  /* ======================================================================
     Pixel statements: raster bleed + decode when they arrive
     ====================================================================== */
  (function () {
    var GLYPHS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789#%&*+=$';
    $$('[data-decode]').forEach(function (node) {
      var lines = $$('.ln', node), finals = lines.map(function (l) { return l.textContent; });
      if (reduce) return;
      node.setAttribute('data-state', 'rest');
      if (!node.getAttribute('aria-label')) node.setAttribute('aria-label', finals.join(' '));
      lines.forEach(function (l) { l.setAttribute('aria-hidden', 'true'); });
      var ran = false;
      watch(node, function (on) {
        if (!on || ran) return; ran = true; node.removeAttribute('data-state');
        var t0 = performance.now(), dur = 1100, r = rng(5);
        (function step(now) {
          var k = clamp((now - t0) / dur, 0, 1);
          lines.forEach(function (l, li) {
            var f = finals[li], kk = clamp(k * 1.25 - li * .12, 0, 1), rev = Math.floor(kk * f.length), s = '';
            for (var i = 0; i < f.length; i++) s += (f[i] === ' ' || i < rev) ? f[i] : GLYPHS[(r() * GLYPHS.length) | 0];
            l.textContent = s;
          });
          node.style.fontVariationSettings = '"BLED" ' + lerp(90, 0, k).toFixed(1) + ', "SCAN" ' + lerp(-53, 0, ease(k)).toFixed(1);
          if (k < 1) requestAnimationFrame(step); else { lines.forEach(function (l, i) { l.textContent = finals[i]; }); node.style.fontVariationSettings = ''; }
        })(t0);
      }, { threshold: .45 });
    });
  })();

  /* ======================================================================
     Career lanes with the skills lens (data and evidence from Lanes)
     ====================================================================== */
  (function () {
    var LENSES = (CK.lenses || []).map(function (l) { return [l.key, l.label, l.symbol]; });
    var KIND = CK.kinds || {}, ROLES = {}, SPAN = {}, ORDER = [];
    ROLE_LIST.forEach(function (r) { ROLES[r.key] = r; SPAN[r.key] = [r.start, r.end]; ORDER.push(r.key); });
    var E = (CK.evidence || []).map(function (e) { return [e.lens, e.role, e.text]; });
    var LNAME = {}, LSYM = {}; LENSES.forEach(function (l) { LNAME[l[0]] = l[1]; LSYM[l[0]] = l[2]; });
    function rolesFor(lens) { var s = {}; E.forEach(function (e) { if (e[0] === lens) s[e[1]] = 1; }); return s; }
    function skillsOf(role) { var s = []; LENSES.forEach(function (l) { if (rolesFor(l[0])[role]) s.push(l[1]); }); return s; }

    var chipsEl = $('#chips');
    [['all', 'All']].concat(LENSES).forEach(function (l, i) {
      var count = l[0] === 'all' ? ORDER.length : Object.keys(rolesFor(l[0])).length;
      var b = el('button', { type: 'button', role: 'radio', 'aria-checked': i === 0 ? 'true' : 'false', tabindex: i === 0 ? '0' : '-1', 'data-lens': l[0], 'class': 'chip' });
      b.appendChild(doc.createTextNode(l[1]));
      b.appendChild(el('span', { 'class': 'n', 'aria-hidden': 'true', text: String(count) }));
      b.appendChild(el('span', { 'class': 'sr-only', text: ', ' + count + (count === 1 ? ' role' : ' roles') }));
      chipsEl.appendChild(b);
    });

    var state = { lens: 'all', role: null }, panel = $('#panel'), lanes = $$('.lane[data-role]'), bars = $$('.bar[data-role]');
    function renderPanel() {
      panel.textContent = ''; var left = el('div'), right;
      if (state.role) {
        var r = ROLES[state.role];
        left.appendChild(el('h3', { text: r.title }));
        left.appendChild(el('p', { 'class': 'sub', text: r.org + ', ' + r.dates + '.' }));
        left.appendChild(el('span', { 'class': 'kindtag', 'data-kind': r.kind }, [el('i', { 'class': 'sw' }), KIND[r.kind] + ' seat']));
        var back = el('button', { type: 'button', 'class': 'back', text: state.lens === 'all' ? 'Back to the summary' : 'Back to ' + LNAME[state.lens] });
        back.addEventListener('click', function () { state.role = null; render(); });
        left.appendChild(el('div', null, [back]));
        right = el('div');
        right.appendChild(el('p', { 'class': 'sub', text: r.about }));
        var ul = el('ul'); r.details.forEach(function (d) { ul.appendChild(el('li', { 'class': 'plain', text: d })); }); right.appendChild(ul);
        var sk = skillsOf(state.role);
        if (sk.length) { var w = el('div', { 'class': 'skills', role: 'list', 'aria-label': 'Skills used in this role' }); sk.forEach(function (s) { w.appendChild(el('span', { role: 'listitem', text: s })); }); right.appendChild(w); }
      } else if (state.lens === 'all') {
        left.appendChild(el('h3', { text: 'All skills' }));
        left.appendChild(el('p', { 'class': 'sub', text: 'Select a skill above to see where I used it.' }));
        right = el('ul');
        (CK.summary || []).forEach(function (t) { right.appendChild(el('li', { 'class': 'plain', text: t })); });
      } else {
        var rs = rolesFor(state.lens), n = Object.keys(rs).length;
        left.appendChild(el('h3', { text: LNAME[state.lens] }));
        left.appendChild(el('p', { 'class': 'sub', text: 'Used in ' + n + (n === 1 ? ' role' : ' roles') + '. The lanes where I used it are lit above.' }));
        right = el('ul');
        E.filter(function (e) { return e[0] === state.lens; }).forEach(function (e) {
          var r2 = ROLES[e[1]];
          right.appendChild(el('li', null, [el('span', { 'class': 'who', 'data-kind': r2.kind }, [el('i', { 'class': 'sw' }), r2.org]), el('span', { text: e[2] })]));
        });
      }
      panel.appendChild(left); panel.appendChild(right);
    }
    function render() {
      var match = state.lens === 'all' ? null : rolesFor(state.lens);
      lanes.forEach(function (ln) { var k = ln.getAttribute('data-role'); ln.setAttribute('data-dim', match && !match[k] ? 'true' : 'false'); ln.classList.toggle('lensed', !!(match && match[k])); });
      bars.forEach(function (b) { b.setAttribute('aria-pressed', state.role === b.getAttribute('data-role') ? 'true' : 'false'); });
      $$('.chip').forEach(function (c) { var on = c.getAttribute('data-lens') === state.lens; c.setAttribute('aria-checked', on ? 'true' : 'false'); c.tabIndex = on ? 0 : -1; });
      renderPanel();
    }
    function sayLens() {
      if (state.lens === 'all') { Konsole.soon('lens', ['lanes.count', '=> 6']); return; }
      var orgs = ORDER.filter(function (k) { return rolesFor(state.lens)[k]; }).map(function (k) { return '"' + ROLES[k].org + '"'; });
      Konsole.soon('lens', ['lanes.using(:' + LSYM[state.lens] + ')', '  .map(&:org)', '=> [' + orgs.join(', ') + ']']);
    }
    chipsEl.addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (!c) return; state.lens = c.getAttribute('data-lens'); state.role = null; render(); sayLens(); });
    chipsEl.addEventListener('keydown', function (e) {
      var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: 'h', End: 'e' };
      if (!(e.key in keys)) return; e.preventDefault();
      var cs = $$('.chip'), i = cs.indexOf(doc.activeElement); if (i < 0) i = 0;
      var d = keys[e.key]; i = d === 'h' ? 0 : d === 'e' ? cs.length - 1 : (i + d + cs.length) % cs.length;
      cs[i].focus(); state.lens = cs[i].getAttribute('data-lens'); state.role = null; render(); sayLens();
    });
    bars.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-role'); state.role = state.role === k ? null : k; render();
        if (state.role) Konsole.push(['lanes.find("' + ROLES[k].org + '").title', '=> "' + ROLES[k].title + '"']);
      });
    });
    render();

    // pointer cursor across the timeline: year readout and the lanes active at that moment
    var graph = $('#graph'), cur = $('.g-cur', graph), curLbl = $('span', cur);
    graph.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var gr = graph.getBoundingClientRect(), track = $('.track', graph).getBoundingClientRect();
      var x = e.clientX; if (x < track.left || x > track.right) { graph.classList.remove('cursor'); lanes.forEach(function (l) { l.classList.remove('hot'); }); return; }
      var t = Y0 + (x - track.left) / track.width * YN; graph.classList.add('cursor');
      cur.style.transform = 'translateX(' + (x - gr.left) + 'px)';
      curLbl.textContent = EARLY && t < EARLY.end ? EARLY.dates : Math.floor(t) + ' Q' + (Math.floor((t % 1) * 4) + 1);
      lanes.forEach(function (l) { var s = SPAN[l.getAttribute('data-role')]; l.classList.toggle('hot', t >= s[0] && t < s[1]); });
    });
    graph.addEventListener('pointerleave', function () { graph.classList.remove('cursor'); lanes.forEach(function (l) { l.classList.remove('hot'); }); });
    // one sweep of light across the bars when the graph first arrives
    if (!reduce) { var swept = false; watch(graph, function (on) { if (on && !swept) { swept = true; graph.style.setProperty('--sw', graph.clientWidth + 'px'); graph.classList.add('sweep'); setTimeout(function () { graph.classList.remove('sweep'); }, 1500); } }, { threshold: .35 }); }
  })();

  /* ======================================================================
     Delivery: 6 stages as a stacked deck, tab pattern as its index
     ====================================================================== */
  (function () {
    var S = (DATA.delivery && DATA.delivery.stages) || [];
    var track = $('#deckTrack'), deck = $('#deck'), stack = $('#stack'), tabs = $$('#stages [role=tab]'), cards = $$('#stack .card'), live = $('#stageLive'), packet = $('#packet');
    var sel = 0, q = 0, mode = '', HH = 54, PK = 12, D = 600, lock = false, vis = false, pulse = [0, 0, 0, 0, 0, 0];
    var glows = cards.map(function (c, i) {
      var cv = el('canvas', { 'class': 'glow', 'aria-hidden': 'true' }), bl = el('canvas', { 'class': 'bloom', 'aria-hidden': 'true' });
      cv.width = bl.width = 56; cv.height = bl.height = 34; c.insertBefore(bl, c.firstChild); c.insertBefore(cv, c.firstChild);
      return { cv: cv, bl: bl, x: cv.getContext('2d'), bx: bl.getContext('2d'), live: c.getAttribute('data-tone') === 'live', seed: i * 1.7 };
    });
    var cV = rgb(C.violet), cB = rgb(C.blue), cR = rgb('#FF2D46'), cM = rgb(C.mint), cH = rgb(C.hi);
    function drawGlow(i, t) {
      var gl = glows[i], w = 56, h = 34, img = gl.x.createImageData(w, h), d = img.data, p = pulse[i], s = gl.seed;
      var blobs = gl.live
        ? [[.66 + .06 * Math.sin(t * .4 + s), .9, .36, cM, 1.1], [.94, .7 + .04 * Math.cos(t * .5), .24, cH, .85], [.28, 1, .3, cB, .6]]
        : [[.64 + .06 * Math.sin(t * .35 + s), .92, .36, cV, 1], [.96, .68 + .05 * Math.cos(t * .45 + s), .24, cB, .75], [.26, 1, .3, cV, .6], [.84 + .02 * Math.sin(t * 1.3), .84, .11 + .05 * p, cR, 1 + .9 * p]];
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
        var r = 0, g = 0, b = 0, u = x / w, v = y / h;
        for (var k = 0; k < blobs.length; k++) { var bb = blobs[k], dx = (u - bb[0]) * 1.4, dy = v - bb[1], f = Math.exp(-(dx * dx + dy * dy) / (bb[2] * bb[2])) * bb[4]; r += bb[3][0] * f; g += bb[3][1] * f; b += bb[3][2] * f; }
        var lum = Math.max(r, g, b) / 255, q2 = Math.round(lum * 5) / 5, sc = lum > 0 ? q2 / lum : 0;
        var o = (y * w + x) * 4; d[o] = Math.min(255, r * sc); d[o + 1] = Math.min(255, g * sc); d[o + 2] = Math.min(255, b * sc); d[o + 3] = Math.min(255, q2 * 255 * 1.1);
      }
      gl.x.putImageData(img, 0, 0); gl.bx.clearRect(0, 0, w, h); gl.bx.drawImage(gl.cv, 0, 0);
    }
    function pickMode() { var w = innerWidth, h = innerHeight; if (w < 900) return 'single'; return (w >= 1100 && h >= 720 && !reduce) ? 'scroll' : 'stack'; }
    function need() { var m = 0; cards.forEach(function (c, i) { m = Math.max(m, i * HH + $('.card-in', c).scrollHeight + (5 - i) * PK + 24); }); return m; }
    function layout() {
      mode = pickMode(); deck.setAttribute('data-mode', mode);
      track.style.height = ''; stack.style.height = '';
      cards.forEach(function (c) { c.style.height = ''; c.style.transform = ''; });
      if (mode === 'single') { applySel(sel, false); return; }
      if (mode === 'scroll') {
        D = stack.clientHeight; var n = need();
        if (n > D) { mode = 'stack'; deck.setAttribute('data-mode', mode); }
        else track.style.height = Math.round(deck.offsetHeight + 5 * innerHeight * .55) + 'px';
      }
      if (mode === 'stack') { D = need(); stack.style.height = D + 'px'; }
      cards.forEach(function (c, i) { var hh = D - i * HH; c.style.height = hh + 'px'; c.style.setProperty('--scrim', Math.round($('.card-in', c).scrollHeight / hh * 100 - 6) + '%'); });
      if (mode === 'stack') q = sel; else fromScroll();
      place(); applySel(sel, false);
    }
    function place() {
      if (mode === 'single') return;
      var kf = Math.floor(q + 1e-6), fr = q - kf;
      cards.forEach(function (c, i) {
        var peek = D - (6 - i) * PK, y = i <= kf ? i * HH : i === kf + 1 ? lerp(peek, i * HH, ease(fr)) : peek;
        c.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
        c.classList.toggle('covered', i < kf || (i === kf && fr > .5));
      });
    }
    function fromScroll() {
      if (mode !== 'scroll') return;
      var total = track.offsetHeight - deck.offsetHeight, stick = parseFloat(getComputedStyle(deck).top) || 0;
      var p = clamp((stick - track.getBoundingClientRect().top) / total, 0, 1);
      var raw = p * 5, k = Math.floor(raw), f = raw - k; if (k >= 5) { k = 5; f = 0; }
      var f2 = clamp((f - .3) / .7, 0, 1); q = k + f2; place();
      var s = f2 > .5 ? Math.min(5, k + 1) : k;
      if (!lock && s !== sel) applySel(s, false);
    }
    function movePacket(i) { var t = tabs[i]; packet.style.setProperty('--py', (t.offsetTop + t.offsetHeight / 2 - 4) + 'px'); }
    function applySel(i, focus) {
      var changed = i !== sel; sel = i;
      tabs.forEach(function (t, k) { var on = k === i; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
      cards.forEach(function (c, k) {
        var on = k === i;
        if (mode === 'single') { c.hidden = !on; c.removeAttribute('aria-hidden'); c.inert = false; }
        else { c.hidden = false; if (on) { c.removeAttribute('aria-hidden'); c.inert = false; } else { c.setAttribute('aria-hidden', 'true'); c.inert = true; } }
      });
      if (focus) tabs[i].focus({ preventScroll: true });
      movePacket(i);
      if (changed) {
        pulse[i] = 1; var c = cards[i]; c.classList.remove('fire'); void c.offsetWidth; c.classList.add('fire');
        var s = S[i], name = $('.st-name', tabs[i]).textContent;
        live.textContent = 'Stage ' + (i + 1) + ' of 6, ' + name.toLowerCase() + '. ' + $('.rule', c).textContent + ' ' + $('.refused', c).textContent;
        Konsole.soon('stage', ['pipeline.stage(:' + s.key + ')', s.result ? '  .result' : '  .refuses', '=> "' + (s.result || s.refuses) + '"']);
        kick();
      }
    }
    function choose(i, focus) {
      if (mode === 'scroll') {
        applySel(i, focus); lock = true;
        var total = track.offsetHeight - deck.offsetHeight, stick = parseFloat(getComputedStyle(deck).top) || 0, top = track.getBoundingClientRect().top + scrollY;
        window.scrollTo({ top: top - stick + total * (i / 5) + 2, behavior: reduce ? 'auto' : 'smooth' });
        var lastY = -1, still = 0;
        (function chk() { var y = scrollY; if (Math.abs(y - lastY) < .5) { if (++still > 8) { lock = false; fromScroll(); return; } } else still = 0; lastY = y; requestAnimationFrame(chk); })();
      } else { applySel(i, focus); q = i; place(); }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { choose(i, false); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % tabs.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i + tabs.length - 1) % tabs.length;
        else if (k === 'Home') n = 0; else if (k === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); choose(n, true); }
      });
    });
    var raf = 0, lastT = 0;
    function loop(now) {
      raf = 0; if (!vis || doc.hidden) return;
      if (now - lastT > 50) { lastT = now; var t = now / 1000; drawGlow(sel, t); for (var k = 0; k < 6; k++) pulse[k] *= .9; }
      raf = requestAnimationFrame(loop);
    }
    function kick() { if (reduce) { drawGlow(sel, 0); return; } if (!raf && vis) raf = requestAnimationFrame(loop); }
    glows.forEach(function (gl, i) { drawGlow(i, 0); });
    watch(deck, function (on) { vis = on; if (on) { Konsole.block('delivery'); kick(); } });
    window.addEventListener('scroll', function () { if (mode === 'scroll') fromScroll(); }, { passive: true });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 140); });
    layout();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(layout);
  })();

  /* ======================================================================
     Products: pixel edges, letter tiles, small pixel illustrations
     ====================================================================== */
  (function () {
    // dithered pixel edges between the dark page and the pale-mint band
    function edge(cv, down) {
      var w = cv.clientWidth, h = cv.clientHeight, cs = 12; cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
      var x = cv.getContext('2d'); x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, w, h);
      var r = rng(down ? 9 : 4), rows = Math.ceil(h / cs);
      for (var y = 0; y < rows; y++) for (var i = 0; i < Math.ceil(w / cs); i++) {
        var f = down ? (y + 1) / (rows + 1) : 1 - (y) / (rows + 1), pr = Math.pow(f, 1.6);
        if (r() < pr) { x.fillStyle = C.pale; x.fillRect(i * cs, y * cs, cs, cs); }
        else if (r() < .05) { x.fillStyle = hex(C.mint, .5); x.fillRect(i * cs + 2, y * cs + 2, cs - 4, cs - 4); }
      }
    }
    var top = $('#products .edge.top'), bot = $('#products .edge.bot');
    function edges() { edge(top, true); edge(bot, false); }
    edges(); var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(edges, 150); });

    // sparkles at the tile grid intersections
    var tiles = $('.tiles'); for (var i = 1; i < 4; i++) [0, 100].forEach(function (y) { var s = el('span', { 'class': 'spark' }); s.innerHTML = '<svg viewBox="0 0 18 18"><path d="M9 0 10.4 7.6 18 9 10.4 10.4 9 18 7.6 10.4 0 9 7.6 7.6Z" fill="currentColor"/></svg>'; s.style.left = (i * 25) + '%'; s.style.top = y + '%'; tiles.appendChild(s); });

    // illustrations built from the real figures

    // letter tiles decode once when the band arrives
    if (!reduce) {
      var G = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789#';
      watch(tiles, function (on) {
        if (!on || tiles.dataset.ran) return; tiles.dataset.ran = '1';
        $$('[data-decode-tile]').forEach(function (tl, idx) {
          var f = tl.textContent, n = 0, r = rng(idx + 30);
          var iv = setInterval(function () { n++; tl.textContent = n > 6 + idx * 3 ? f : G[(r() * G.length) | 0]; if (n > 6 + idx * 3) clearInterval(iv); }, 55);
        });
      }, { threshold: .5 });
      var d3 = $('#dots374'), dots = d3 ? $$('i', d3) : [];
      dots.forEach(function (dt) { dt.style.opacity = '.18'; });
      if (d3) watch(d3, function (on) {
        if (!on || d3.dataset.ran) return; d3.dataset.ran = '1'; var k = 0;
        (function fill() { for (var j = 0; j < 9 && k < dots.length; j++, k++) dots[k].style.opacity = ''; if (k < dots.length) requestAnimationFrame(fill); })();
      }, { threshold: .4 });
    }
  })();

  /* ======================================================================
     File tabs: active section and scroll-progress underlines; pill inversion; console triggers
     ====================================================================== */
  (function () {
    var tabs = $$('.tab'), secs = tabs.map(function (t) { return doc.getElementById(t.getAttribute('data-sec')); });
    var pill = $('#pill'), mint = $('#products'), hero = $('#top'), ticking = false, cur = -1;
    function update() {
      ticking = false;
      var vh = innerHeight, probe = vh * .35, idx = 0;
      secs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= probe) idx = i; });
      if (innerHeight + scrollY >= doc.documentElement.scrollHeight - 4) idx = secs.length - 1;
      secs.forEach(function (s, i) {
        var r = s.getBoundingClientRect(), p = i < idx ? 1 : i > idx ? 0 : clamp((probe - r.top) / Math.max(1, r.height), 0, 1);
        if (i === secs.length - 1 && i === idx) p = Math.max(p, clamp((probe - r.top) / Math.max(1, r.height - vh + probe), 0, 1));
        tabs[i].style.setProperty('--p', p.toFixed(3));
        tabs[i].classList.toggle('seen', i < idx);
      });
      if (idx !== cur) {
        cur = idx; tabs.forEach(function (t, i) { if (i === idx) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
        var a = tabs[idx], bar = a.parentNode; if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: Math.max(0, a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2), behavior: reduce ? 'auto' : 'smooth' });
      }
      var mr = mint.getBoundingClientRect(), pb = vh - 40; pill.classList.toggle('inv', mr.top < pb && mr.bottom > pb);
      pill.classList.toggle('away', hero.getBoundingClientRect().bottom > vh - pill.offsetHeight - 40);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update); update();
    // the narrow tab strip scrolls sideways; a vertical wheel over it still scrolls the page
    var strip = $('.tabs');
    strip.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); window.scrollBy(0, e.deltaY * (e.deltaMode === 1 ? 16 : 1)); } }, { passive: false });
    ['career', 'products', 'writing', 'contact'].forEach(function (id) { watch(doc.getElementById(id), function (on) { if (on) Konsole.block(id); }, { threshold: .12 }); });
  })();

  /* ======================================================================
     Copy the email address, with a selection fallback
     ====================================================================== */
  (function () {
    var status = $('#status');
    $$('[data-copy]').forEach(function (btn) {
      var lbl = $('.lbl', btn), label = lbl.textContent, ico = $('.ico svg', btn) || doc.createElement('i');
      btn.addEventListener('click', function () {
        var addr = btn.closest('[data-copyscope]').querySelector('.addr'), text = addr.textContent.trim();
        function done(ok) {
          lbl.textContent = ok ? 'Copied' : 'Selected, press Ctrl+C'; btn.classList.toggle('ok', ok);
          if (ok) { ico.innerHTML = pxRects('ok'); Konsole.push(['Clipboard.write(julian.email)', '=> "Copied"']); }
          status.textContent = ok ? 'Email address copied' : 'Email address selected';
          setTimeout(function () { lbl.textContent = label; btn.classList.remove('ok'); ico.innerHTML = pxRects('copy'); }, 2000);
        }
        function fallback() {
          var r = doc.createRange(); r.selectNodeContents(addr);
          var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
          var ok = false; try { ok = doc.execCommand('copy'); } catch (err) { ok = false; }
          done(ok);
        }
        try { navigator.clipboard.writeText(text).then(function () { done(true); }, fallback); } catch (err) { fallback(); }
      });
    });
  })();
})();
