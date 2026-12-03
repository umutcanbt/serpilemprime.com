/*
 * Ana sayfa: (1) kahraman alanında aynı tasarımın baskı teknikleri arasında dönen canlı önizlemesi,
 * (2) teknik kartlarındaki küçük örnek kumaşlar. Editörle aynı Garments + Effects motorunu kullanır.
 */
(function () {
  'use strict';
  if (!window.Garments || !window.Effects) return;

  // Her teknik için en iyi görünen kumaş rengi ve desen
  var DEMOS = {
    flok: { hex: '#1F2A44', design: '/seed/patterns/desen-06.jpg', opts: { flokColor: '#F4EBDD' } },
    varak: { hex: '#1B1A1C', design: '/seed/patterns/desen-01.jpg', opts: { metal: 'altin' } },
    su_bazli: { hex: '#F7F7F5', design: '/seed/patterns/desen-09.jpg', opts: {} },
    dtf: { hex: '#1D1D1F', design: '/seed/patterns/desen-19.jpg', opts: {} },
    dijital: { hex: '#EFE8D8', design: '/seed/patterns/desen-14.jpg', opts: {} }
  };

  var sources = {};
  function source(url) {
    if (!sources[url]) sources[url] = Garments.loadImage(url).then(function (img) { return Effects.prepareSource(img, { removeWhite: true, maxSize: 900 }); });
    return sources[url];
  }

  // Ürün + tasarım + gölgeyi tek bir canvas'a çizer
  function drawScene(canvas, shape, hex, effect, demo) {
    return Promise.all([Garments.images(shape, 'front', hex), source(demo.design)]).then(function (r) {
      var imgs = r[0], src = r[1];
      var ctx = canvas.getContext('2d');
      var k = canvas.width / Garments.W;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(imgs.base, 0, 0, canvas.width, canvas.height);
      var a = Garments.SHAPES[shape].area.front;
      var art = Effects.render(src, effect, demo.opts);
      var s = Math.min((a.w * 0.9) / art.width, (a.h * 0.9) / art.height);
      var w = art.width * s, h = art.height * s;
      var props = Effects.objectProps(effect, Garments.luminance(hex) > 0.5);
      ctx.save();
      ctx.globalAlpha = props.opacity;
      ctx.globalCompositeOperation = props.gco;
      ctx.drawImage(art, (a.x + (a.w - w) / 2) * k, (a.y + (a.h - h) / 2) * k, w * k, h * k);
      ctx.restore();
      ctx.drawImage(imgs.shade, 0, 0, canvas.width, canvas.height);
    });
  }

  // ---- Kahraman alanı ----
  var hero = document.getElementById('hero-canvas');
  if (hero) {
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-hero-effect]'));
    var effects = chips.map(function (c) { return c.dataset.heroEffect; }).filter(function (e) { return DEMOS[e]; });
    var index = 0, timer = null;
    var show = function (i) {
      index = i % effects.length;
      var effect = effects[index];
      chips.forEach(function (c) { c.classList.toggle('is-active', c.dataset.heroEffect === effect); });
      hero.classList.add('is-switching');
      drawScene(hero, 'tshirt_foto', DEMOS[effect].hex, effect, DEMOS[effect]).then(function () { hero.classList.remove('is-switching'); });
    };
    var start = function () {
      clearInterval(timer);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(function () { show(index + 1); }, 3200);
    };
    chips.forEach(function (c, i) { c.addEventListener('click', function () { show(i); start(); }); });
    if (effects.length) { show(0); start(); }
  }

  // ---- Teknik kartları ----
  Array.prototype.slice.call(document.querySelectorAll('[data-demo-effect]')).forEach(function (cv) {
    var effect = cv.dataset.demoEffect;
    if (!DEMOS[effect]) return;
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      drawScene(cv, 'tshirt_foto', DEMOS[effect].hex, effect, DEMOS[effect]);
    }, { rootMargin: '200px' });
    io.observe(cv);
  });

  // ---- Hazır ürün kartları (Scene ile çizilir) ----
  if (window.Scene) {
    Array.prototype.slice.call(document.querySelectorAll('[data-ready-canvas]')).forEach(function (cv) {
      var d = cv.dataset;
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        var opts = { shape: d.shape, hex: d.hex, effect: d.effect, design: d.design || null, removeWhite: d.removeWhite === '1', scale: Number(d.scale) || 0.8 };
        if (d.effect === 'varak') opts.metal = d.option || 'altin';
        if (d.effect === 'flok') opts.flokColor = d.option || '#F4EBDD';
        Scene.draw(cv, opts);
      }, { rootMargin: '200px' });
      io.observe(cv);
    });
  }

  // ---- Ürün kartları: küçük ön izlemeler ----
  Array.prototype.slice.call(document.querySelectorAll('[data-garment-thumb]')).forEach(function (img) {
    img.src = Garments.thumbUrl(img.dataset.garmentThumb, img.dataset.color || '#EDEAE4');
  });
})();
