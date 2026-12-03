/*
 * Effects — baskı tekniklerinin görsel simülasyonu (Canvas 2D).
 * Girdi: şeffaf arka planlı tasarım (canvas). Çıktı: tekniğe göre işlenmiş yeni canvas.
 *   flok     : tek renk + kadife dokusu (gren) + kabarıklık gölgesi
 *   varak    : metalik gradyan (altın/gümüş/bakır/rose) + parlama bandı
 *   su_bazli : renkler hafif solgun, kumaşa işlemiş (multiply ile kumaş rengini alır)
 *   dtf      : canlı, kontrastlı renkler + hafif film parlaklığı
 *   dijital  : fotoğraf baskı, tüm renk geçişleri
 */
(function (global) {
  'use strict';

  var METALS = {
    altin: { name: 'Altın', stops: ['#7a5a1c', '#c9a13b', '#fff0b3', '#b8892e', '#f2d27a', '#8c6a22'] },
    gumus: { name: 'Gümüş', stops: ['#6f7378', '#c0c4c8', '#ffffff', '#9ea3a8', '#e6e8ea', '#7d8186'] },
    bakir: { name: 'Bakır', stops: ['#6e3418', '#b8683c', '#ffd1b0', '#a55a30', '#e39a6c', '#7a3d1e'] },
    rose: { name: 'Rose', stops: ['#8a5a55', '#d4a19a', '#fff0ec', '#c08a83', '#ecc3bc', '#94635d'] }
  };

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  // Görseli en fazla maxSize piksele küçültüp canvas'a çizer; istenirse beyaz zemini şeffaf yapar
  function prepareSource(img, opts) {
    opts = opts || {};
    var maxSize = opts.maxSize || 1200;
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var k = Math.min(1, maxSize / Math.max(iw, ih));
    var c = makeCanvas(iw * k, ih * k);
    var ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    if (opts.removeWhite) removeWhite(c);
    return c;
  }

  // Beyaza yakın, renksiz pikselleri şeffaf yapar (kenarlarda yumuşak geçiş)
  function removeWhite(c) {
    var ctx = c.getContext('2d');
    var data = ctx.getImageData(0, 0, c.width, c.height);
    var d = data.data;
    for (var i = 0; i < d.length; i += 4) {
      var r = d[i], g = d[i + 1], b = d[i + 2];
      var mn = Math.min(r, g, b), mx = Math.max(r, g, b);
      if (mx - mn < 40) {
        if (mn >= 232) d[i + 3] = 0;
        else if (mn > 190) d[i + 3] = Math.round(d[i + 3] * (232 - mn) / 42);
      }
    }
    ctx.putImageData(data, 0, 0);
    return c;
  }

  // Görselin köşeleri beyazsa "beyaz zemin" var sayılır (yüklenen görsellerde varsayılan ayar için)
  function hasWhiteBackground(img) {
    var c = makeCanvas(40, 40);
    var ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 40, 40);
    var pts = [[1, 1], [38, 1], [1, 38], [38, 38]];
    var white = 0;
    pts.forEach(function (p) {
      var px = ctx.getImageData(p[0], p[1], 1, 1).data;
      if (px[3] > 200 && Math.min(px[0], px[1], px[2]) > 225) white++;
    });
    return white >= 3;
  }

  // Tasarımın kendi büyüklüğüne göre efekt ölçeği (gölge, gren)
  function unit(c) { return Math.max(1, Math.max(c.width, c.height) / 220); }

  // Gren (doku) katmanı: küçük rastgele piksel çizip büyüterek görünür bir doku elde eder
  function grain(w, h, cell, strength) {
    var gw = Math.max(1, Math.round(w / cell)), gh = Math.max(1, Math.round(h / cell));
    var g = makeCanvas(gw, gh);
    var ctx = g.getContext('2d');
    var data = ctx.createImageData(gw, gh);
    for (var i = 0; i < data.data.length; i += 4) {
      var v = Math.random() < 0.5 ? 0 : 255;
      data.data[i] = data.data[i + 1] = data.data[i + 2] = v;
      data.data[i + 3] = Math.round(Math.random() * 255 * strength);
    }
    ctx.putImageData(data, 0, 0);
    return g;
  }

  function tinted(src, fillStyle) {
    var c = makeCanvas(src.width, src.height);
    var ctx = c.getContext('2d');
    ctx.drawImage(src, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = fillStyle;
    ctx.fillRect(0, 0, c.width, c.height);
    return c;
  }

  function metalGradient(ctx, w, h, metal) {
    var stops = (METALS[metal] || METALS.altin).stops;
    var grad = ctx.createLinearGradient(0, 0, w, h);
    stops.forEach(function (color, i) { grad.addColorStop(i / (stops.length - 1), color); });
    return grad;
  }

  function sheen(c, alpha, from, to) {
    var ctx = c.getContext('2d');
    var grad = ctx.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(Math.max(0, from - 0.08), 'rgba(255,255,255,0)');
    grad.addColorStop(from, 'rgba(255,255,255,' + alpha + ')');
    grad.addColorStop(to, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.restore();
  }

  function withShadow(src, color, ox, oy, blur) {
    var out = makeCanvas(src.width, src.height);
    var ctx = out.getContext('2d');
    ctx.shadowColor = color;
    ctx.shadowOffsetX = ox;
    ctx.shadowOffsetY = oy;
    ctx.shadowBlur = blur;
    ctx.drawImage(src, 0, 0);
    return out;
  }

  function filtered(src, filter) {
    var c = makeCanvas(src.width, src.height);
    var ctx = c.getContext('2d');
    ctx.filter = filter;
    ctx.drawImage(src, 0, 0);
    ctx.filter = 'none';
    return c;
  }

  // ---- Teknikler ----
  var renderers = {
    flok: function (src, opts) {
      var u = unit(src);
      var c = tinted(src, opts.flokColor || '#f4ebdd');
      var ctx = c.getContext('2d');
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = 0.55;
      ctx.drawImage(grain(c.width, c.height, Math.max(1, u * 0.45), 0.35), 0, 0, c.width, c.height);
      ctx.globalAlpha = 1;
      sheen(c, 0.12, 0.25, 0.45);
      return withShadow(c, 'rgba(0,0,0,0.38)', u * 0.35, u * 0.55, u * 0.9);
    },
    varak: function (src, opts) {
      var u = unit(src);
      var c = makeCanvas(src.width, src.height);
      var ctx = c.getContext('2d');
      ctx.drawImage(src, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = metalGradient(ctx, c.width, c.height, opts.metal);
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = 0.25;
      ctx.drawImage(grain(c.width, c.height, Math.max(1, u * 0.25), 0.5), 0, 0, c.width, c.height);
      ctx.globalAlpha = 1;
      sheen(c, 0.55, 0.38, 0.5);
      sheen(c, 0.25, 0.72, 0.8);
      return withShadow(c, 'rgba(0,0,0,0.3)', u * 0.12, u * 0.2, u * 0.3);
    },
    su_bazli: function (src) {
      var u = unit(src);
      var c = filtered(src, 'saturate(0.82) contrast(0.95)');
      var ctx = c.getContext('2d');
      // boyanın kumaş liflerine işlediği hafif düzensizlik
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 0.22;
      ctx.drawImage(grain(c.width, c.height, Math.max(1, u * 0.3), 0.6), 0, 0, c.width, c.height);
      ctx.globalAlpha = 1;
      return c;
    },
    dtf: function (src) {
      var u = unit(src);
      var c = filtered(src, 'saturate(1.15) contrast(1.06)');
      sheen(c, 0.12, 0.3, 0.55);
      return withShadow(c, 'rgba(0,0,0,0.25)', u * 0.08, u * 0.14, u * 0.25);
    },
    dijital: function (src) {
      var u = unit(src);
      return filtered(src, 'saturate(1.03) blur(' + (u * 0.12).toFixed(2) + 'px)');
    }
  };

  function render(src, effect, opts) {
    return (renderers[effect] || renderers.dtf)(src, opts || {});
  }

  // Kumaş rengine göre karışım modu ve opaklık (su bazlı ve dijital boya kumaşa işler)
  function objectProps(effect, garmentLight) {
    if (effect === 'su_bazli') return garmentLight ? { gco: 'multiply', opacity: 0.94 } : { gco: 'source-over', opacity: 0.6 };
    if (effect === 'dijital') return garmentLight ? { gco: 'multiply', opacity: 0.98 } : { gco: 'source-over', opacity: 0.9 };
    return { gco: 'source-over', opacity: 1 };
  }

  global.Effects = {
    METALS: METALS,
    makeCanvas: makeCanvas,
    prepareSource: prepareSource,
    removeWhite: removeWhite,
    hasWhiteBackground: hasWhiteBackground,
    render: render,
    objectProps: objectProps
  };
})(window);
