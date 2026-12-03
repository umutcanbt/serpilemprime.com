/*
 * Scene — ürün + tasarım + gölgeyi tek bir canvas'a çizer (Fabric kullanmadan).
 * Ana sayfadaki tanıtım ve "Hazır Ürünler" kartları bunu kullanır; editörle aynı Garments + Effects motoru.
 */
(function (global) {
  'use strict';
  var sources = {};

  function source(url, removeWhite) {
    var key = url + '|' + (removeWhite ? 1 : 0);
    if (!sources[key]) {
      sources[key] = Garments.loadImage(url).then(function (img) {
        return Effects.prepareSource(img, { removeWhite: removeWhite, maxSize: 900 });
      });
    }
    return sources[key];
  }

  // opts: { shape, hex, effect, design (url), removeWhite, scale, flokColor, metal, side }
  function draw(canvas, opts) {
    var side = opts.side || (Garments.hasSide(opts.shape, 'front') ? 'front' : 'back');
    var jobs = [Garments.images(opts.shape, side, opts.hex)];
    if (opts.design) jobs.push(source(opts.design, opts.removeWhite !== false));
    return Promise.all(jobs).then(function (r) {
      var imgs = r[0], src = r[1];
      var ctx = canvas.getContext('2d');
      var k = canvas.width / Garments.W;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(imgs.base, 0, 0, canvas.width, canvas.height);
      if (src) {
        var a = Garments.SHAPES[opts.shape].area[side];
        var art = Effects.render(src, opts.effect, { flokColor: opts.flokColor, metal: opts.metal });
        var ratio = opts.scale || 0.9;
        var s = Math.min((a.w * ratio) / art.width, (a.h * ratio) / art.height);
        var w = art.width * s, h = art.height * s;
        var props = Effects.objectProps(opts.effect, Garments.luminance(opts.hex) > 0.5);
        ctx.save();
        ctx.globalAlpha = props.opacity;
        ctx.globalCompositeOperation = props.gco;
        // Tasarım baskı alanının üst-ortasına yerleşir (göğüs hizası)
        var top = a.y + Math.min((a.h - h) / 2, a.h * 0.08);
        ctx.drawImage(art, (a.x + (a.w - w) / 2) * k, top * k, w * k, h * k);
        ctx.restore();
      }
      ctx.drawImage(imgs.shade, 0, 0, canvas.width, canvas.height);
    });
  }

  global.Scene = { draw: draw };
})(window);
