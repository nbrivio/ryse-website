(function(){
  window.__ryse = true;
  var d = document, root = d.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cl(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
  function all(q, n){ return [].slice.call((n || d).querySelectorAll(q)); }
  var nav = d.querySelector('header.nav'), stage = d.querySelector('.stage'), beats = all('.beat'), st = d.getElementById('st'), words = [],
      tafeln = all('main>.tafel'), fuss = d.querySelector('footer'), szene = d.querySelector('.szene'), nacht = d.querySelector('.night'),
      rail = d.querySelector('.rail'), marks = all('.rail a'), ziele = marks.map(function(a){ return d.getElementById(a.getAttribute('href').slice(1)); }),
      VH = innerHeight, wartet = 0;

  /* Der Satz im schwarzen Raum wird in Woerter zerlegt. */
  (function split(n){ [].slice.call(n.childNodes).forEach(function(c){
    if (c.nodeType === 3){ var f = d.createDocumentFragment(); c.nodeValue.split(/(\s+)/).forEach(function(w){
      if (!w.trim()){ f.appendChild(d.createTextNode(w)); return; } var s = d.createElement('span'); s.className = 'w'; s.textContent = w; words.push(s); f.appendChild(s); });
      n.replaceChild(f, c); } else split(c); }); })(st);

  /* Der Stapel: jede Tafel bleibt an ihrem Ende stehen. Die Hoehe misst das Skript. */
  var mass = d.createElement('div'); mass.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none'; d.body.appendChild(mass);
  function pins(){ VH = mass.offsetHeight || innerHeight;
    tafeln.forEach(function(t){ var h = t.offsetHeight; t.style.setProperty('--pin', Math.min(0, VH - h) + 'px'); t.style.setProperty('--oy', (h > VH ? h - VH / 2 : h / 2) + 'px'); }); }
  pins(); root.classList.add('stapel'); pins();
  if (window.ResizeObserver){ var ro = new ResizeObserver(function(){ pins(); frage(); }); tafeln.forEach(function(t){ ro.observe(t); }); }

  /* Wo ein Ziel laege, wenn nichts stehen bliebe: daran orientieren sich die Spruenge. */
  function tafelOben(t){ var a = t.previousElementSibling; return a && a.classList.contains('anker') ? a.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(t).marginTop) : 0; }
  function ort(el){ var t = el.closest('.tafel'), y = 0; for (var n = el; n && n !== t; n = n.offsetParent) y += n.offsetTop; return tafelOben(t) + y; }
  function hin(y){ scrollTo({top: Math.max(0, y), behavior: calm ? 'auto' : 'smooth'}); }
  marks.forEach(function(a, i){ a.addEventListener('click', function(e){ var z = ziele[i]; e.preventDefault();
    hin(z.classList.contains('tafel') ? tafelOben(z) + 1 : ort(z.classList.contains('beat') ? z.querySelector('.idx') : z) - VH * .36); z.setAttribute('tabindex', '-1'); z.focus({preventScroll:true}); }); });
  d.querySelector('.nav-in a').addEventListener('click', function(e){ e.preventDefault(); hin(0); });
  /* Faellt der Fokus auf etwas, das unter einer anderen Tafel liegt, holt die Seite es hervor. */
  d.addEventListener('focusin', function(e){ var el = e.target, t = el.closest && el.closest('.tafel'); if (!t || el.getAttribute('tabindex') === '-1') return;
    var n = tafeln[tafeln.indexOf(t) + 1] || fuss, r = el.getBoundingClientRect();
    if (n.getBoundingClientRect().top < r.bottom + 8 || r.top < 0 || r.bottom > VH) scrollTo(0, Math.max(0, ort(el) - VH * .35)); });

  function bild(){
    wartet = 0;
    nav.classList.toggle('scrolled', scrollY > 40);
    /* Schirm im Geraet */
    var mid = VH * (innerWidth <= 860 ? .8 : .72), step = 0;
    beats.forEach(function(b){ if (b.querySelector('.idx').getBoundingClientRect().top < mid) step = +b.dataset.step; });
    if (stage.dataset.step != step) stage.dataset.step = step;
    beats.forEach(function(b){ b.classList.toggle('jetzt', +b.dataset.step === step); });
    /* Satz fuellen */
    var r = st.getBoundingClientRect(), q = calm ? 1 : cl((VH * .92 - r.top) / (VH * .5));
    words.forEach(function(w, n){ w.classList.toggle('on', n < Math.ceil(q * words.length)); });
    /* Beleg: Fortschritt der Szene */
    r = szene.getBoundingClientRect(); szene.style.setProperty('--t', calm ? 1 : cl(-r.top / Math.max(1, r.height - VH)).toFixed(4));
    /* Tafeln treten zurueck, wenn die naechste darueberfaehrt */
    tafeln.forEach(function(t, i){ var n = tafeln[i + 1] || fuss, c = cl((VH - n.getBoundingClientRect().top) / VH);
      if (calm) return;
      t.style.setProperty('--dim', (c * .5).toFixed(3)); t.style.transform = c > .001 && c < 1 ? 'scale(' + (1 - .05 * c).toFixed(4) + ')' : ''; });
    /* Rand */
    if (rail){ var akt = -1, y = VH / 2, ton = 'hell';
      ziele.forEach(function(z, i){ var e = z.classList.contains('beat') ? z.querySelector('.idx') : z; if (e.getBoundingClientRect().top < VH * .62) akt = i; });
      marks.forEach(function(a, i){ if (i === akt) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
      for (var i = tafeln.length - 1; i >= 0; i--){ var b = tafeln[i].getBoundingClientRect(); if (b.top <= y && b.bottom > y){ ton = tafeln[i].dataset.ton; break; } }
      rail.dataset.ton = ton;
      rail.classList.toggle('on', beats[0].querySelector('.idx').getBoundingClientRect().top < VH * .85 && nacht.getBoundingClientRect().top > VH * .45); }
  }
  function frage(){ if (!wartet) wartet = requestAnimationFrame(bild); }
  addEventListener('scroll', frage, {passive:true}); addEventListener('resize', function(){ pins(); frage(); }); bild();

  /* Auftritte: Karten, Saeulen, Zahlen */
  function zahl(v, dec){ var p = v.toFixed(dec).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, "'"); return p.join('.'); }
  function zaehle(el){ var to = +el.dataset.count, dec = +el.dataset.dec || 0, t0 = performance.now();
    (function lauf(now){ var p = cl((now - t0) / 1300), e = 1 - Math.pow(1 - p, 3); el.textContent = zahl(to * e, dec); if (p < 1) requestAnimationFrame(lauf); })(t0); }
  var auftritt = all('.rv,.saeulen,[data-count]');
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (!e.isIntersecting) return; var el = e.target; el.classList.add('in'); io.unobserve(el);
      if (el.dataset.count && !calm) zaehle(el); }); }, {rootMargin:'0px 0px -18% 0px'});
    auftritt.forEach(function(el){ io.observe(el); });
  } else auftritt.forEach(function(el){ el.classList.add('in'); });

  /* Auftakt, Startbild, dann oeffnet sich der Kartenstapel reihum. Ein Tipp uebernimmt. */
  var cards = all('.sc'), i = 0, auto = !calm, t;
  function open(n){ cards.forEach(function(c, k){ c.classList.toggle('open', k === n); }); i = n; }
  cards.forEach(function(c, k){ c.addEventListener('click', function(){ auto = false; clearInterval(t); open(k); }); });
  d.querySelector('.hero').classList.add('in'); stage.classList.add('up');
  setTimeout(function(){ stage.classList.remove('boot'); }, calm ? 0 : 1500);
  if (auto) t = setInterval(function(){ if (auto && stage.dataset.step == 0 && !d.hidden) open((i + 1) % cards.length); }, 2800);

  /* Unter dem Zeiger faerben sich die Kreuze der Tafel */
  if (!calm && matchMedia('(hover: hover)').matches){ var jetzt = null;
    addEventListener('pointermove', function(e){ if (e.pointerType !== 'mouse') return; var t = e.target.closest ? e.target.closest('.tafel') : null;
      if (t !== jetzt){ if (jetzt) jetzt.classList.remove('zeig'); jetzt = t; if (t) t.classList.add('zeig'); }
      if (t){ var r = t.getBoundingClientRect(); t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px'); } }, {passive:true});
    root.addEventListener('pointerleave', function(){ if (jetzt) jetzt.classList.remove('zeig'); jetzt = null; }); }
})();
