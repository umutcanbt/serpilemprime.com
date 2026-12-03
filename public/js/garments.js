/*
 * Garments — boş ürünlerin (tişört, sweatshirt, kapüşonlu, abiye, kot ceket) SVG çizimleri.
 * Her ürün 600x700'lük bir alanda çizilir. İki katman üretilir:
 *   base  : seçilen renkte ürün + dikiş, yaka, cep gibi detaylar (tasarımın ALTINDA)
 *   shade : gölge ve kırışıklıklar (tasarımın ÜSTÜNDE, böylece baskı kumaşın parçası gibi görünür)
 * Baskı alanları (print area) ve piksel/cm oranı da burada tanımlıdır.
 */
(function (global) {
  'use strict';

  var W = 600, H = 700;

  // ---- Renk yardımcıları ----
  function hexToRgb(hex) {
    var n = parseInt(String(hex).replace('#', ''), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function rgbToHex(c) {
    return '#' + [c.r, c.g, c.b].map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join('');
  }
  // amount < 0 koyulaştırır, > 0 açar
  function shade(hex, amount) {
    var c = hexToRgb(hex);
    var t = amount < 0 ? 0 : 255, p = Math.abs(amount);
    return rgbToHex({ r: c.r + (t - c.r) * p, g: c.g + (t - c.g) * p, b: c.b + (t - c.b) * p });
  }
  function luminance(hex) {
    var c = hexToRgb(hex);
    return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
  }

  // ---- Ürün tanımları ----
  // body.front / body.back : ürünün ana şekli (path)
  // area : baskı alanı (x, y, w, h) — pxPerCm ile gerçek ölçüye çevrilir
  var SHAPES = {
    tshirt: {
      name: 'Tişört', pxPerCm: 5.2,
      body: {
        front: 'M228,70 Q300,128 372,70 L440,90 L540,166 L497,262 L437,233 L440,640 Q300,654 160,640 L163,233 L103,262 L60,166 L160,90 Z',
        back: 'M228,70 Q300,84 372,70 L440,90 L540,166 L497,262 L437,233 L440,640 Q300,654 160,640 L163,233 L103,262 L60,166 L160,90 Z'
      },
      area: { front: { x: 205, y: 140, w: 190, h: 250 }, back: { x: 205, y: 118, w: 190, h: 272 } },
      details: function (side, c) {
        var s = '';
        if (side === 'front') {
          s += path('M228,70 Q300,128 372,70 L381,74 Q300,142 219,74 Z', c.dark, c.line, 0.8);
        } else {
          s += path('M228,70 Q300,84 372,70 L380,74 Q300,96 220,74 Z', c.dark, c.line, 0.8);
        }
        s += stroke('M160,90 Q176,160 163,233', c.line, 1.1) + stroke('M440,90 Q424,160 437,233', c.line, 1.1);
        s += stitch('M73,160 L115,254', c.stitch) + stitch('M527,160 L485,254', c.stitch);
        s += stitch('M162,626 Q300,640 438,626', c.stitch);
        return s;
      },
      behind: { front: 'M228,70 Q300,88 372,70 Q300,128 228,70 Z' },
      folds: ['M196,300 Q206,430 188,590', 'M404,310 Q394,440 412,590', 'M172,246 Q204,262 226,300', 'M428,246 Q396,262 374,300']
    },

    sweatshirt: {
      name: 'Sweatshirt', pxPerCm: 5,
      body: {
        front: 'M228,72 Q300,126 372,72 L438,90 C478,104 496,140 502,180 L546,548 L497,563 L452,300 L452,612 L148,612 L148,300 L103,563 L54,548 L98,180 C104,140 122,104 162,90 Z',
        back: 'M228,72 Q300,86 372,72 L438,90 C478,104 496,140 502,180 L546,548 L497,563 L452,300 L452,612 L148,612 L148,300 L103,563 L54,548 L98,180 C104,140 122,104 162,90 Z'
      },
      area: { front: { x: 200, y: 140, w: 200, h: 262 }, back: { x: 195, y: 122, w: 210, h: 300 } },
      details: function (side, c) {
        var s = ribBand('M148,612 L452,612 L455,652 L145,652 Z', 148, 452, 612, 652, c);
        s += ribBand('M497,563 L546,548 L553,588 L504,602 Z', 0, 0, 0, 0, c) + ribBand('M103,563 L54,548 L47,588 L96,602 Z', 0, 0, 0, 0, c);
        if (side === 'front') s += path('M228,72 Q300,126 372,72 L384,77 Q300,146 216,77 Z', c.dark, c.line, 0.8);
        else s += path('M228,72 Q300,86 372,72 L382,76 Q300,98 218,76 Z', c.dark, c.line, 0.8);
        s += stroke('M162,90 Q178,200 148,300', c.line, 1.1) + stroke('M438,90 Q422,200 452,300', c.line, 1.1);
        return s;
      },
      behind: { front: 'M228,72 Q300,90 372,72 Q300,126 228,72 Z' },
      folds: ['M190,330 Q204,460 186,600', 'M410,330 Q396,460 414,600', 'M120,300 Q132,420 112,540', 'M480,300 Q468,420 488,540']
    },

    hoodie: {
      name: 'Kapüşonlu', pxPerCm: 5,
      body: {
        front: 'M228,72 Q300,126 372,72 L438,90 C478,104 496,140 502,180 L546,548 L497,563 L452,300 L452,612 L148,612 L148,300 L103,563 L54,548 L98,180 C104,140 122,104 162,90 Z',
        back: 'M228,72 Q300,86 372,72 L438,90 C478,104 496,140 502,180 L546,548 L497,563 L452,300 L452,612 L148,612 L148,300 L103,563 L54,548 L98,180 C104,140 122,104 162,90 Z'
      },
      area: { front: { x: 205, y: 152, w: 190, h: 232 }, back: { x: 195, y: 238, w: 210, h: 290 } },
      details: function (side, c) {
        var s = ribBand('M148,612 L452,612 L455,652 L145,652 Z', 148, 452, 612, 652, c);
        s += ribBand('M497,563 L546,548 L553,588 L504,602 Z', 0, 0, 0, 0, c) + ribBand('M103,563 L54,548 L47,588 L96,602 Z', 0, 0, 0, 0, c);
        s += stroke('M162,90 Q178,200 148,300', c.line, 1.1) + stroke('M438,90 Q422,200 452,300', c.line, 1.1);
        if (side === 'front') {
          // kapüşon kenarı, ipler ve kanguru cep
          s += '<path d="M232,84 Q252,126 300,134 Q348,126 368,84" fill="none" stroke="' + c.dark + '" stroke-width="12" stroke-linecap="round"/>';
          s += stroke('M232,84 Q252,126 300,134 Q348,126 368,84', c.line, 0.8);
          s += '<path d="M284,130 L279,236 M316,130 L321,236" stroke="' + c.cord + '" stroke-width="4" stroke-linecap="round" fill="none"/>';
          s += '<path d="M279,236 L278,252 M321,236 L322,252" stroke="#9a9a9a" stroke-width="5.5" stroke-linecap="round" fill="none"/>';
          s += path('M204,468 L396,468 L424,592 L176,592 Z', 'none', c.line, 1.1);
          s += stitch('M210,476 L390,476', c.stitch) + stitch('M206,474 L184,586', c.stitch) + stitch('M394,474 L416,586', c.stitch);
        } else {
          // sırtta duran kapüşon
          s += path('M212,78 Q300,58 388,78 C396,150 362,206 300,216 C238,206 204,150 212,78 Z', c.base, c.line, 1.1);
          s += stitch('M300,64 L300,214', c.stitch);
          s += '<path d="M212,78 Q300,58 388,78 C396,150 362,206 300,216 C238,206 204,150 212,78 Z" fill="url(#hoodShade)"/>';
        }
        return s;
      },
      behindFn: function (side, c) {
        if (side !== 'front') return '';
        return path('M206,94 C196,32 248,10 300,10 C352,10 404,32 394,94 Z', c.base, c.line, 1) +
          path('M232,86 C230,46 262,28 300,28 C338,28 370,46 368,86 Q300,130 232,86 Z', c.inner, 'none', 0);
      },
      folds: ['M190,330 Q200,420 188,460', 'M410,330 Q400,420 412,460', 'M120,300 Q132,420 112,540', 'M480,300 Q468,420 488,540']
    },

    abiye: {
      name: 'Abiye / Elbise', pxPerCm: 4.4,
      body: {
        front: 'M262,58 Q300,92 338,58 L382,72 C414,84 428,112 434,150 L480,404 L448,414 L398,200 L364,262 C398,380 444,520 484,676 Q300,696 116,676 C156,520 202,380 236,262 L202,200 L152,414 L120,404 L166,150 C172,112 186,84 218,72 Z',
        back: 'M262,58 Q300,72 338,58 L382,72 C414,84 428,112 434,150 L480,404 L448,414 L398,200 L364,262 C398,380 444,520 484,676 Q300,696 116,676 C156,520 202,380 236,262 L202,200 L152,414 L120,404 L166,150 C172,112 186,84 218,72 Z'
      },
      area: { front: { x: 150, y: 80, w: 300, h: 592 }, back: { x: 150, y: 74, w: 300, h: 598 } },
      details: function (side, c) {
        var s = stroke('M236,262 Q300,274 364,262', c.line, 1.2);
        s += stroke('M218,72 Q206,140 202,200', c.line, 1) + stroke('M382,72 Q394,140 398,200', c.line, 1);
        s += stitch('M124,394 L150,404', c.stitch) + stitch('M476,394 L450,404', c.stitch);
        s += stitch('M122,664 Q300,684 478,664', c.stitch);
        if (side === 'front') {
          s += '<path d="M262,58 Q300,92 338,58" fill="none" stroke="' + c.dark + '" stroke-width="4"/>';
        } else {
          s += '<path d="M262,58 Q300,72 338,58" fill="none" stroke="' + c.dark + '" stroke-width="4"/>';
          s += stroke('M300,66 L300,300', c.line, 1.4);
          s += '<rect x="296" y="70" width="8" height="14" rx="2" fill="#a8a8a8"/>';
        }
        return s;
      },
      behind: { front: 'M262,58 Q300,74 338,58 Q300,92 262,58 Z' },
      folds: ['M268,290 Q246,480 204,668', 'M300,292 Q302,480 300,684', 'M332,290 Q354,480 396,668', 'M250,300 Q214,470 150,660', 'M350,300 Q386,470 450,660']
    },

    kot: {
      name: 'Kot Ceket', pxPerCm: 5,
      texture: 'twill',
      body: {
        front: 'M232,64 L300,140 L368,64 L436,86 C476,100 494,136 500,176 L546,540 L496,556 L452,296 L452,562 L148,562 L148,296 L104,556 L54,540 L100,176 C106,136 124,100 164,86 Z',
        back: 'M232,64 Q300,56 368,64 L436,86 C476,100 494,136 500,176 L546,540 L496,556 L452,296 L452,562 L148,562 L148,296 L104,556 L54,540 L100,176 C106,136 124,100 164,86 Z'
      },
      area: { front: { x: 160, y: 252, w: 280, h: 262 }, back: { x: 165, y: 218, w: 270, h: 296 } },
      details: function (side, c) {
        var s = '';
        s += stroke('M164,86 Q176,190 148,296', c.line, 1.1) + stroke('M436,86 Q424,190 452,296', c.line, 1.1);
        s += path('M148,522 L452,522 L452,562 L148,562 Z', c.dark, c.line, 1);
        s += stitch('M148,528 L452,528', c.topstitch) + stitch('M148,556 L452,556', c.topstitch);
        s += path('M496,556 L546,540 L551,576 L501,592 Z', c.dark, c.line, 1) + path('M104,556 L54,540 L49,576 L99,592 Z', c.dark, c.line, 1);
        if (side === 'front') {
          s += path('M236,56 L300,140 L262,134 L196,122 L214,82 Z', c.dark, c.line, 1);
          s += path('M364,56 L300,140 L338,134 L404,122 L386,82 Z', c.dark, c.line, 1);
          s += stroke('M300,140 L300,562', c.line, 1.2) + stitch('M309,148 L309,520', c.topstitch);
          s += stitch('M150,176 Q225,168 296,178', c.topstitch) + stitch('M304,178 Q375,168 450,176', c.topstitch);
          s += stitch('M150,182 Q225,174 296,184', c.topstitch) + stitch('M304,184 Q375,174 450,182', c.topstitch);
          s += path('M178,200 L268,200 L268,232 L223,246 L178,232 Z', c.dark, c.line, 1);
          s += path('M332,200 L422,200 L422,232 L377,246 L332,232 Z', c.dark, c.line, 1);
          s += stitch('M223,246 L223,520', c.topstitch) + stitch('M377,246 L377,520', c.topstitch);
          [170, 240, 310, 380, 450, 542].forEach(function (y) { s += button(300, y, 7); });
          s += button(223, 232, 5) + button(377, 232, 5);
        } else {
          s += path('M232,64 Q300,52 368,64 L372,86 Q300,76 228,86 Z', c.dark, c.line, 1);
          s += stitch('M150,170 L300,212 L450,170', c.topstitch) + stitch('M150,177 L300,219 L450,177', c.topstitch);
          s += stitch('M215,330 L215,520', c.topstitch) + stitch('M385,330 L385,520', c.topstitch);
        }
        return s;
      },
      folds: ['M196,300 Q206,420 190,510', 'M404,300 Q394,420 410,510', 'M120,300 Q132,420 112,530', 'M480,300 Q468,420 488,530']
    }
  };

  // Kol merkezleri (önden bakışta [sol, sağ]); "Tüm ürün" modundaki kol yerleşimi için
  SHAPES.tshirt.sleeves = { front: [[121, 188], [479, 188]], back: [[121, 188], [479, 188]] };
  SHAPES.sweatshirt.sleeves = { front: [[112, 330], [488, 330]], back: [[112, 330], [488, 330]] };
  SHAPES.hoodie.sleeves = { front: [[112, 330], [488, 330]], back: [[112, 330], [488, 330]] };
  SHAPES.abiye.sleeves = { front: [[160, 262], [440, 262]], back: [[160, 262], [440, 262]] };
  SHAPES.kot.sleeves = { front: [[112, 330], [488, 330]], back: [[112, 330], [488, 330]] };

  // Gerçek fotoğraflı ürünler (Unsplash lisanslı stok fotoğraflar; arka planı kaldırılmış gri tonlu PNG).
  // Rengi tarayıcıda verilir, fotoğraftaki gölge/kırışıklık ayrı bir katman olarak tasarımın üstüne biner.
  SHAPES.tshirt_foto = {
    name: 'Tişört (fotoğraf)', photo: '/img/garments/tisort-foto.png', ref: 0.9, pxPerCm: 6.6,
    area: { front: { x: 190, y: 175, w: 220, h: 295 } },
    sleeves: { front: [[85, 262], [515, 262]] }
  };
  SHAPES.sweat_foto = {
    name: 'Sweatshirt (fotoğraf)', photo: '/img/garments/sweatshirt-foto.png', ref: 0.92, pxPerCm: 4.9,
    area: { front: { x: 160, y: 190, w: 210, h: 280 } },
    sleeves: { front: [[75, 300], [500, 420]] }
  };
  // Yapay zekâ ile üretilmiş boş ürün fotoğrafları (düz gri zeminde, arka planı kaldırılmış)
  SHAPES.hoodie_foto = {
    name: 'Kapüşonlu (fotoğraf)', photo: '/img/garments/kapusonlu-foto.png', ref: 0.904, pxPerCm: 5.2,
    area: { front: { x: 195, y: 215, w: 210, h: 205 } },
    sleeves: { front: [[100, 380], [500, 380]] }
  };
  SHAPES.abiye_foto = {
    name: 'Abiye (fotoğraf)', photo: '/img/garments/abiye-foto.png', ref: 0.887, pxPerCm: 4.3,
    area: { front: { x: 185, y: 75, w: 230, h: 575 } },
    sleeves: { front: [[205, 180], [395, 180]] }
  };
  SHAPES.kot_foto = {
    name: 'Kot ceket (fotoğraf)', photo: '/img/garments/kot-ceket-arka-foto.png', ref: 0.787, pxPerCm: 5.45,
    area: { back: { x: 150, y: 215, w: 300, h: 310 } },
    sleeves: { back: [[85, 380], [515, 380]] }
  };

  // ---- SVG parça üreticileri ----
  function path(d, fill, strokeColor, width) {
    return '<path d="' + d + '" fill="' + fill + '"' + (width ? ' stroke="' + strokeColor + '" stroke-width="' + width + '" stroke-linejoin="round"' : '') + '/>';
  }
  function stroke(d, color, width) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round"/>';
  }
  function stitch(d, color) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="1.2" stroke-dasharray="4 3" stroke-linecap="round"/>';
  }
  function button(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#b08a4a" stroke="#6f5428" stroke-width="1.2"/>' +
      '<circle cx="' + (x - r * 0.3) + '" cy="' + (y - r * 0.3) + '" r="' + (r * 0.35) + '" fill="#e4c88f" opacity=".7"/>';
  }
  // Ribanalı (fitilli) bant: etek ucu ve manşetler
  function ribBand(d, x1, x2, y1, y2, c) {
    var s = path(d, c.dark, c.line, 0.9);
    if (x2 > x1) {
      for (var x = x1 + 8; x < x2; x += 8) s += '<path d="M' + x + ',' + (y1 + 2) + ' L' + x + ',' + (y2 - 2) + '" stroke="' + c.rib + '" stroke-width="1"/>';
    }
    return s;
  }

  function palette(hex) {
    var lum = luminance(hex);
    return {
      base: hex,
      dark: shade(hex, -0.12),
      inner: shade(hex, -0.38),
      line: lum > 0.55 ? 'rgba(0,0,0,.24)' : 'rgba(0,0,0,.5)',
      stitch: lum > 0.5 ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.2)',
      topstitch: '#d28c3c',
      rib: lum > 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.07)',
      cord: lum > 0.5 ? shade(hex, -0.25) : shade(hex, 0.75)
    };
  }

  function wrap(inner, defs) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1400" viewBox="0 0 ' + W + ' ' + H + '">' +
      '<defs>' + (defs || '') + '</defs>' + inner + '</svg>';
  }

  // Seçilen renkte ürünün alt katmanı
  function baseSvg(shapeKey, side, hex) {
    var shp = SHAPES[shapeKey];
    var c = palette(hex);
    var body = shp.body[side];
    var defs = '';
    var s = '';
    if (shp.behindFn) s += shp.behindFn(side, c);
    if (shp.behind && shp.behind[side]) s += path(shp.behind[side], c.inner, 'none', 0);
    s += path(body, hex, c.line, 1.4);
    if (shp.texture === 'twill') {
      defs += '<pattern id="twill" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">' +
        '<rect width="5" height="5" fill="none"/><line x1="0" y1="0" x2="0" y2="5" stroke="rgba(255,255,255,.13)" stroke-width="1.6"/>' +
        '<line x1="2.5" y1="0" x2="2.5" y2="5" stroke="rgba(0,0,0,.08)" stroke-width="1"/></pattern>';
      s += '<path d="' + body + '" fill="url(#twill)"/>';
    }
    if (shapeKey === 'hoodie') {
      defs += '<linearGradient id="hoodShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>';
    }
    s += shp.details(side, c);
    return wrap(s, defs);
  }

  // Gölge katmanı: tasarımın üstüne binerek kumaş kıvrımı hissi verir
  function shadeSvg(shapeKey, side) {
    var shp = SHAPES[shapeKey];
    var body = shp.body[side];
    var defs =
      '<linearGradient id="sx" x1="0" x2="1" y1="0" y2="0">' +
      '<stop offset="0" stop-color="#000" stop-opacity=".26"/><stop offset=".17" stop-color="#000" stop-opacity="0"/>' +
      '<stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset=".83" stop-color="#000" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>' +
      '<linearGradient id="sy" x1="0" x2="0" y1="0" y2="1">' +
      '<stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".7" stop-color="#000" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>' +
      '<clipPath id="bodyClip"><path d="' + body + '"/></clipPath>';
    var s = '<path d="' + body + '" fill="url(#sx)"/><path d="' + body + '" fill="url(#sy)"/>';
    s += '<g clip-path="url(#bodyClip)">';
    (shp.folds || []).forEach(function (d, i) {
      s += '<path d="' + d + '" fill="none" stroke="#000" stroke-opacity=".07" stroke-width="' + (i % 2 ? 10 : 14) + '" stroke-linecap="round"/>';
      s += '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".05" stroke-width="5" stroke-linecap="round" transform="translate(9,0)"/>';
    });
    s += '</g>';
    return wrap(s, defs);
  }

  function toDataUrl(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = src;
    });
  }

  function canvasOf(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  // Fotoğraftan gölge katmanı: ortalamadan koyu yerler siyah, açık yerler beyaz yarı saydam olur.
  // Düz renkli ürünün üstüne binince "renk x fotoğraftaki ışık" sonucunu verir; aynı katman tasarımın da üstüne biner.
  function buildPhotoShade(img, ref) {
    var c = canvasOf(img.naturalWidth, img.naturalHeight);
    var ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    var data = ctx.getImageData(0, 0, c.width, c.height);
    var d = data.data;
    for (var i = 0; i < d.length; i += 4) {
      var a = d[i + 3] / 255;
      if (!a) continue;
      var s = (d[i] / 255) / ref;
      if (s < 1) { d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = Math.min(255, (1 - s) * 255 * a); }
      else { d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.min(255, (s - 1) * 255 * 0.8 * a); }
    }
    ctx.putImageData(data, 0, 0);
    return c;
  }

  function photoImages(shapeKey, hex) {
    var shp = SHAPES[shapeKey];
    if (!shp._img) shp._img = loadImage(shp.photo);
    return shp._img.then(function (img) {
      if (!shp._shade) shp._shade = buildPhotoShade(img, shp.ref);
      var base = canvasOf(img.naturalWidth, img.naturalHeight);
      var ctx = base.getContext('2d');
      ctx.drawImage(img, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = hex;
      ctx.fillRect(0, 0, base.width, base.height);
      return { base: base, shade: shp._shade, mask: img };
    });
  }

  // Aynı ürün/renk/yüz tekrar istenirse yeniden çizmemek için önbellek
  var cache = {};
  function images(shapeKey, side, hex) {
    var key = shapeKey + '|' + side + '|' + hex;
    if (!cache[key]) {
      if (SHAPES[shapeKey].photo) {
        cache[key] = photoImages(shapeKey, hex);
      } else {
        cache[key] = Promise.all([
          loadImage(toDataUrl(baseSvg(shapeKey, side, hex))),
          loadImage(toDataUrl(shadeSvg(shapeKey, side)))
        ]).then(function (r) { return { base: r[0], shade: r[1] }; });
      }
    }
    return cache[key];
  }

  function hasSide(shapeKey, side) { return Boolean(SHAPES[shapeKey] && SHAPES[shapeKey].area[side]); }
  function isPhoto(shapeKey) { return Boolean(SHAPES[shapeKey] && SHAPES[shapeKey].photo); }
  // "Tüm ürün" modunda tasarımı kırpmak için ürünün dış hattı (çizimlerde SVG yolu)
  function bodyPath(shapeKey, side) { var s = SHAPES[shapeKey]; return s.body ? s.body[side] : null; }
  // Küçük ön izleme: fotoğraflı üründe fotoğrafın kendisi, çizimde SVG
  function thumbUrl(shapeKey, hex) {
    var s = SHAPES[shapeKey];
    if (!s) return '';
    return s.photo ? s.photo.replace('/garments/', '/garments/thumb/') : toDataUrl(baseSvg(shapeKey, 'front', hex || '#EDEAE4'));
  }

  global.Garments = {
    W: W, H: H, SHAPES: SHAPES,
    baseSvg: baseSvg, shadeSvg: shadeSvg, toDataUrl: toDataUrl, images: images, loadImage: loadImage,
    luminance: luminance, shade: shade, hexToRgb: hexToRgb,
    hasSide: hasSide, isPhoto: isPhoto, bodyPath: bodyPath, thumbUrl: thumbUrl
  };
})(window);
