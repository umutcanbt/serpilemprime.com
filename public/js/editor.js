/*
 * Baskı önizleme editörü (/tasarla)
 * Fabric.js canvas'ı üzerinde: arka plan = ürün (Garments.base), üst katman = gölge (Garments.shade),
 * arada müşterinin tasarımları. Baskı tekniği değişince her tasarım Effects ile yeniden işlenir.
 */
(function () {
  'use strict';

  var dataEl = document.getElementById('editor-data');
  if (!dataEl || !window.fabric) return;
  var DATA = JSON.parse(dataEl.textContent);
  var F = window.fabric;
  var W = Garments.W, H = Garments.H;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // ---------------- Durum ----------------
  var state = {
    product: null,
    color: null,
    side: 'front',
    technique: null,
    flokColor: '#F4EBDD',
    metal: 'altin',
    sides: { front: [], back: [] },
    zoom: 1,
    garmentImgs: {},
    fullBody: false // true: tasarım ürünün her yerine (kollar dahil) konabilir, ürün dışına taşan kısım kırpılır
  };

  var FLOK_COLORS = [
    { name: 'Krem', hex: '#F4EBDD' }, { name: 'Beyaz', hex: '#FAFAFA' }, { name: 'Siyah', hex: '#1A1A1A' },
    { name: 'Kırmızı', hex: '#B3262E' }, { name: 'Lacivert', hex: '#1F2A44' }, { name: 'Pudra', hex: '#E8B9B3' },
    { name: 'Hardal', hex: '#C9962E' }, { name: 'Haki', hex: '#5E6B4A' }
  ];
  var FONTS = [
    { name: 'Montserrat', css: 'Montserrat' },
    { name: 'Playfair', css: 'Playfair Display' },
    { name: 'Bebas', css: 'Bebas Neue' },
    { name: 'Pacifico', css: 'Pacifico' }
  ];

  // ---------------- Canvas ----------------
  var canvas = new F.Canvas('design-canvas', {
    preserveObjectStacking: true,
    allowTouchScrolling: true, // telefonda boş alana dokununca sayfa kaysın
    controlsAboveOverlay: true,
    selectionColor: 'rgba(0,0,0,0.06)',
    selectionBorderColor: '#111'
  });

  var guide = new F.Rect({
    left: 0, top: 0, width: 10, height: 10, originX: 'left', originY: 'top',
    fill: 'rgba(255,255,255,0.0)', stroke: 'rgba(120,120,120,0.9)', strokeWidth: 1,
    strokeDashArray: [6, 5], selectable: false, evented: false, excludeFromExport: true, strokeUniform: true
  });
  canvas.add(guide);

  function shapeDef() { return Garments.SHAPES[state.product.shape]; }
  // Ürünün sahip olduğu yüzler (ör. kot ceket fotoğrafında yalnızca arka)
  function sidesOf() { return ['front', 'back'].filter(function (s) { return Garments.hasSide(state.product.shape, s); }); }
  function area(side) { return shapeDef().area[side || state.side]; }
  function garmentLight() { return Garments.luminance(state.color.hex) > 0.5; }

  function fitCanvas() {
    var stage = $('#stage');
    var cs = getComputedStyle(stage);
    var maxW = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var mobile = window.matchMedia('(max-width: 820px)').matches;
    // Telefonda önizleme ekranın üst kısmında sabit durur; yüksekliğin yarısını geçmesin
    var maxH = mobile ? Math.max(260, window.innerHeight * 0.46) : Math.max(380, window.innerHeight - 150);
    var z = Math.min(maxW / W, maxH / H, 1.25);
    state.zoom = z;
    canvas.setDimensions({ width: Math.floor(W * z), height: Math.floor(H * z) });
    canvas.setZoom(z);
    canvas.requestRenderAll();
  }

  function styleControls(obj) {
    obj.set({
      transparentCorners: false, cornerColor: '#ffffff', cornerStrokeColor: '#111111', borderColor: '#111111',
      cornerStyle: 'circle', cornerSize: 12, padding: 4, borderScaleFactor: 1.2
    });
    obj.setControlsVisibility({ mt: false, mb: false, ml: false, mr: false });
  }

  // Ürünün dış hattı: çizimde SVG yolu, fotoğrafta fotoğrafın saydamlık maskesi
  function bodyClip(side) {
    var shp = state.product.shape;
    if (Garments.isPhoto(shp)) {
      var imgs = state.garmentImgs[side];
      if (!imgs || !imgs.mask) return null;
      return new F.FabricImage(imgs.mask, {
        left: 0, top: 0, originX: 'left', originY: 'top', absolutePositioned: true,
        scaleX: W / imgs.mask.naturalWidth, scaleY: H / imgs.mask.naturalHeight
      });
    }
    var d = Garments.bodyPath(shp, side);
    return d ? new F.Path(d, { absolutePositioned: true }) : null;
  }

  // Tasarımın görünebileceği alan: "Kare alan" modunda baskı dikdörtgeni, "Tüm ürün" modunda ürünün silueti
  function clipFor(side) {
    if (state.fullBody) return bodyClip(side);
    var a = area(side);
    if (!a) return bodyClip(side);
    return new F.Rect({ left: a.x, top: a.y, width: a.w, height: a.h, originX: 'left', originY: 'top', absolutePositioned: true });
  }

  function reclipAll() {
    ['front', 'back'].forEach(function (side) {
      state.sides[side].forEach(function (obj) {
        obj.clipPath = clipFor(side) || undefined;
        obj.dirty = true;
      });
    });
  }

  function updateGuide() {
    var a = area();
    guide.visible = !state.fullBody && !!a;
    if (a) {
      guide.set({ left: a.x, top: a.y, width: a.w, height: a.h });
      guide.setCoords();
    }
    canvas.bringObjectToFront(guide);
    var cm = shapeDef().pxPerCm;
    $('#area-size').textContent = state.fullBody ? 'tüm ürün (kollar dahil)' : (a ? Math.round(a.w / cm) + ' × ' + Math.round(a.h / cm) + ' cm' : '');
    $$('[data-mode]').forEach(function (b) { b.classList.toggle('is-active', (b.dataset.mode === 'full') === state.fullBody); });
  }

  function setMode(full) {
    state.fullBody = full;
    reclipAll();
    updateGuide();
    canvas.requestRenderAll();
  }

  // ---------------- Ürün ve renk ----------------
  function loadGarment() {
    var p = state.product, c = state.color;
    var sides = sidesOf();
    return Promise.all(sides.map(function (s) { return Garments.images(p.shape, s, c.hex); })).then(function (r) {
      state.garmentImgs = {};
      sides.forEach(function (s, i) { state.garmentImgs[s] = r[i]; });
      applyGarmentImages();
    });
  }

  function applyGarmentImages() {
    var imgs = state.garmentImgs[state.side];
    if (!imgs) return;
    var bw = imgs.base.naturalWidth || imgs.base.width, bh = imgs.base.naturalHeight || imgs.base.height;
    var opts = { left: 0, top: 0, originX: 'left', originY: 'top', scaleX: W / bw, scaleY: H / bh };
    canvas.backgroundImage = new F.FabricImage(imgs.base, opts);
    canvas.overlayImage = new F.FabricImage(imgs.shade, opts);
    canvas.requestRenderAll();
  }

  function updateSideTabs() {
    var sides = sidesOf();
    $$('[data-side]').forEach(function (b) {
      var ok = sides.indexOf(b.dataset.side) !== -1;
      b.disabled = !ok;
      b.title = ok ? '' : 'Bu ürün görünümünde bu yüz yok';
      b.classList.toggle('is-active', b.dataset.side === state.side);
    });
  }

  function selectProduct(product, keepColor) {
    state.product = product;
    var current = state.color ? state.color.hex.toLowerCase() : '';
    var color = keepColor && product.colors.find(function (c) { return c.hex.toLowerCase() === current; });
    state.color = color || product.colors[0];
    renderProductUI();
    var sides = sidesOf();
    if (sides.indexOf(state.side) === -1) showSide(sides[0]);
    updateSideTabs();
    return loadGarment().then(function () {
      // Var olan tasarımları yeni ürünün baskı alanına uydur
      sides.forEach(function (side) {
        var a = area(side);
        if (state.fullBody || !a) return;
        state.sides[side].forEach(function (obj) {
          var center = obj.getCenterPoint();
          var maxW = a.w * 0.95;
          if (obj.getScaledWidth() > maxW) obj.scale(obj.scaleX * maxW / obj.getScaledWidth());
          obj.setPositionByOrigin(new F.Point(
            Math.min(Math.max(center.x, a.x), a.x + a.w),
            Math.min(Math.max(center.y, a.y), a.y + a.h)
          ), 'center', 'center');
          obj.setCoords();
        });
      });
      reclipAll();
      updateGuide();
      refreshEffects();
    });
  }

  function selectColor(color) {
    state.color = color;
    renderColorUI();
    return loadGarment().then(function () { reclipAll(); refreshEffects(); });
  }

  function showSide(side) {
    if (side === state.side) return;
    canvas.discardActiveObject();
    state.sides[state.side].forEach(function (o) { canvas.remove(o); });
    state.side = side;
    state.sides[side].forEach(function (o) { canvas.add(o); });
    applyGarmentImages();
    updateGuide();
    updateSideTabs();
    updateLayerUI();
    canvas.requestRenderAll();
  }

  // ---------------- Teknik efektleri ----------------
  function techOption() {
    if (!state.technique) return '';
    if (state.technique.effect === 'varak') return state.metal;
    if (state.technique.effect === 'flok') return state.flokColor;
    return '';
  }

  function applyEffect(obj, effect) {
    var light = garmentLight();
    var props = Effects.objectProps(effect, light);
    var d = obj.seData;
    if (d.kind === 'image') {
      var key = effect + '|' + (effect === 'varak' ? state.metal : effect === 'flok' ? state.flokColor : '');
      d.cache = d.cache || {};
      if (!d.cache[key]) d.cache[key] = Effects.render(d.source, effect, { flokColor: state.flokColor, metal: state.metal });
      obj.setElement(d.cache[key]);
    } else if (d.kind === 'text') {
      var fill = d.color, shadow = null;
      if (effect === 'varak') {
        var stops = Effects.METALS[state.metal].stops;
        fill = new F.Gradient({
          type: 'linear', gradientUnits: 'percentage', coords: { x1: 0, y1: 0, x2: 1, y2: 1 },
          colorStops: stops.map(function (c, i) { return { offset: i / (stops.length - 1), color: c }; })
        });
        shadow = new F.Shadow({ color: 'rgba(0,0,0,.3)', offsetX: 0.6, offsetY: 1, blur: 1.5 });
      } else if (effect === 'flok') {
        shadow = new F.Shadow({ color: 'rgba(0,0,0,.4)', offsetX: 1.2, offsetY: 2, blur: 3 });
      } else if (effect === 'dtf') {
        shadow = new F.Shadow({ color: 'rgba(0,0,0,.22)', offsetX: 0.4, offsetY: 0.8, blur: 1 });
      }
      obj.set({ fill: fill, shadow: shadow });
    }
    obj.set({ opacity: props.opacity, globalCompositeOperation: props.gco });
    obj.dirty = true;
  }

  function refreshEffects() {
    if (!state.technique) return;
    ['front', 'back'].forEach(function (side) {
      state.sides[side].forEach(function (obj) { applyEffect(obj, state.technique.effect); });
    });
    canvas.requestRenderAll();
    updateTip();
  }

  function selectTechnique(tech) {
    state.technique = tech;
    renderTechniqueUI();
    refreshEffects();
  }

  // ---------------- Tasarım ekleme ----------------
  function addToSide(obj) {
    var a = area();
    obj.clipPath = clipFor(state.side);
    styleControls(obj);
    state.sides[state.side].push(obj);
    canvas.add(obj);
    canvas.bringObjectToFront(guide);
    if (state.technique) applyEffect(obj, state.technique.effect);
    canvas.setActiveObject(obj);
    canvas.requestRenderAll();
    updateLayerUI();
    toast('Tasarım eklendi. Köşelerden tutarak büyütüp döndürebilirsiniz.');
    return a;
  }

  function addImage(img, meta) {
    var source = Effects.prepareSource(img, { removeWhite: meta.removeWhite });
    var a = area();
    var obj = new F.FabricImage(source, { originX: 'center', originY: 'center' });
    var targetW = a.w * (meta.widthRatio || 0.7);
    var scale = Math.min(targetW / source.width, (a.h * 0.85) / source.height);
    obj.set({ left: a.x + a.w / 2, top: a.y + a.h / 2, scaleX: scale, scaleY: scale });
    obj.seData = { kind: 'image', img: img, source: source, removeWhite: meta.removeWhite, origin: meta.origin, title: meta.title };
    addToSide(obj);
  }

  function addText(text) {
    var a = area();
    var font = FONTS[0];
    var color = garmentLight() ? '#1A1A1A' : '#FAFAFA';
    var obj = new F.IText(text || 'Yazınız', {
      left: a.x + a.w / 2, top: a.y + a.h * 0.3, originX: 'center', originY: 'center',
      fontFamily: font.css, fontSize: 40, fill: color, textAlign: 'center', fontWeight: '700'
    });
    obj.seData = { kind: 'text', color: color, origin: 'text' };
    addToSide(obj);
  }

  function loadPattern(pattern) {
    Garments.loadImage(pattern.src).then(function (img) {
      addImage(img, { removeWhite: pattern.removeWhite, origin: 'pattern:' + pattern.id, title: pattern.title });
      closeModal('#pattern-modal');
    }).catch(function () { toast('Desen yüklenemedi.', true); });
  }

  function handleUpload(file) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return toast('Lütfen PNG, JPG veya WEBP görsel seçin.', true);
    if (file.size > 12 * 1024 * 1024) return toast('Görsel en fazla 12 MB olabilir.', true);
    var reader = new FileReader();
    reader.onload = function () {
      Garments.loadImage(reader.result).then(function (img) {
        addImage(img, { removeWhite: Effects.hasWhiteBackground(img), origin: 'upload', title: file.name });
      }).catch(function () { toast('Görsel açılamadı.', true); });
    };
    reader.readAsDataURL(file);
  }

  // ---------------- Seçili katman işlemleri ----------------
  function active() { var o = canvas.getActiveObject(); return o && o.seData ? o : null; }

  function removeActive() {
    var o = active();
    if (!o) return;
    canvas.remove(o);
    var list = state.sides[state.side];
    list.splice(list.indexOf(o), 1);
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    updateLayerUI();
  }

  function duplicateActive() {
    var o = active();
    if (!o) return;
    var copy;
    if (o.seData.kind === 'image') {
      copy = new F.FabricImage(o.getElement(), { originX: 'center', originY: 'center' });
      copy.seData = Object.assign({}, o.seData);
    } else {
      copy = new F.IText(o.text, { originX: 'center', originY: 'center', fontFamily: o.fontFamily, fontSize: o.fontSize, fontWeight: o.fontWeight, textAlign: 'center' });
      copy.seData = Object.assign({}, o.seData);
    }
    var c = o.getCenterPoint();
    copy.set({ left: c.x + 14, top: c.y + 14, scaleX: o.scaleX, scaleY: o.scaleY, angle: o.angle, flipX: o.flipX });
    addToSide(copy);
  }

  function placeActive(where) {
    var o = active();
    if (!o) return toast('Önce bir tasarım seçin.', true);
    var a = area(), cm = shapeDef().pxPerCm;
    var x = a.x + a.w / 2, y = a.y + a.h / 2;
    if (where === 'top') y = a.y + o.getScaledHeight() / 2 + 6;
    if (where === 'bottom') y = a.y + a.h - o.getScaledHeight() / 2 - 6;
    if (where === 'chest') {
      // sol göğüs (giyen kişinin solu = önden bakınca sağ taraf), yaklaşık 9 cm genişlik
      o.scale(o.scaleX * (9 * cm) / o.getScaledWidth());
      x = a.x + a.w * 0.78;
      y = a.y + o.getScaledHeight() / 2 + 8;
    }
    if (where === 'sleeveL' || where === 'sleeveR') {
      var sl = (shapeDef().sleeves || {})[state.side];
      if (!sl) return toast('Bu üründe kol yerleşimi yok.', true);
      if (!state.fullBody) setMode(true); // kola baskı için "Tüm ürün" moduna geç
      // Giyen kişinin solu: önden bakınca resmin sağı, arkadan bakınca resmin solu
      var wearerLeft = state.side === 'front' ? sl[1] : sl[0];
      var wearerRight = state.side === 'front' ? sl[0] : sl[1];
      var pt = where === 'sleeveL' ? wearerLeft : wearerRight;
      o.scale(o.scaleX * (8 * cm) / o.getScaledWidth());
      x = pt[0];
      y = pt[1];
    }
    o.setPositionByOrigin(new F.Point(x, y), 'center', 'center');
    o.setCoords();
    canvas.requestRenderAll();
    updateLayerUI();
  }

  function setActiveWidthCm(cmValue) {
    var o = active();
    if (!o || !(cmValue > 0)) return;
    var px = cmValue * shapeDef().pxPerCm;
    o.scale(o.scaleX * px / o.getScaledWidth());
    o.setCoords();
    canvas.requestRenderAll();
    updateLayerUI(true);
  }

  // ---------------- Dışa aktarma ----------------
  function renderSide(side, multiplier) {
    if (sidesOf().indexOf(side) === -1) return '';
    var prev = state.side;
    if (side !== prev) showSide(side);
    canvas.discardActiveObject();
    guide.visible = false;
    var prevBg = canvas.backgroundColor;
    canvas.backgroundColor = '#F4F2EE';
    canvas.renderAll();
    var url = canvas.toDataURL({ format: 'png', multiplier: (multiplier || 1.2) / state.zoom });
    canvas.backgroundColor = prevBg;
    guide.visible = !state.fullBody;
    if (side !== prev) showSide(prev);
    canvas.requestRenderAll();
    return url;
  }

  function dataUrlToBlob(url) {
    var parts = url.split(',');
    var bin = atob(parts[1]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: 'image/png' });
  }

  function downloadPng() {
    var url = renderSide(state.side, 1.6);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'serpilemprime-' + state.product.slug + '-' + (state.side === 'front' ? 'on' : 'arka') + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function serialize() {
    var out = {
      product: state.product.slug, color: state.color, technique: state.technique && state.technique.effect, option: techOption(),
      mode: state.fullBody ? 'tum-urun' : 'kare-alan', mainSide: designSides()[0] || sidesOf()[0], sides: {}
    };
    sidesOf().forEach(function (side) {
      out.sides[side] = state.sides[side].map(function (o) {
        var base = {
          left: Math.round(o.left), top: Math.round(o.top), scaleX: +o.scaleX.toFixed(4), scaleY: +o.scaleY.toFixed(4),
          angle: Math.round(o.angle), flipX: !!o.flipX,
          widthCm: +(o.getScaledWidth() / shapeDef().pxPerCm).toFixed(1), heightCm: +(o.getScaledHeight() / shapeDef().pxPerCm).toFixed(1)
        };
        if (o.seData.kind === 'text') return Object.assign(base, { type: 'text', text: o.text, font: o.fontFamily, color: o.seData.color });
        return Object.assign(base, { type: 'image', source: o.seData.origin, title: o.seData.title || '', removeWhite: !!o.seData.removeWhite });
      });
    });
    return out;
  }

  function summaryText(extra) {
    var lines = [
      'Merhaba ' + DATA.siteTitle + ', sitenizdeki önizleme ekranında bir tasarım hazırladım.',
      'Ürün: ' + state.product.name + ' (' + state.color.name + ')',
      'Baskı: ' + state.technique.name + (state.technique.effect === 'varak' ? ' - ' + Effects.METALS[state.metal].name : ''),
      'Ön yüz: ' + state.sides.front.length + ' tasarım, Arka yüz: ' + state.sides.back.length + ' tasarım'
    ];
    return lines.concat(extra || []).join('\n');
  }

  function whatsappUrl(text) {
    var num = (DATA.whatsapp || '').replace(/\D/g, '');
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);
  }

  function shareWhatsapp(extraLines) {
    if (!hasDesign()) return toast('Önce ürüne bir tasarım ekleyin.', true);
    var text = summaryText(extraLines);
    var url = renderSide(state.side, 1.4);
    var file = new File([dataUrlToBlob(url)], 'serpilemprime-tasarim.png', { type: 'image/png' });
    // Mobilde görsel + metin birlikte paylaşılabilir
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], text: text }).catch(function () {});
      return;
    }
    // Masaüstü: görseli indir, WhatsApp'ı metinle aç
    downloadPng();
    window.open(whatsappUrl(text + '\n(Önizleme görselini ekte gönderiyorum.)'), '_blank', 'noopener');
  }

  // Bu ürün görünümünde var olan ve üzerinde tasarım bulunan yüzler
  function designSides() { return sidesOf().filter(function (s) { return state.sides[s].length > 0; }); }
  function hasDesign() { return designSides().length > 0; }

  // ---------------- Karşılaştırma ----------------
  function compare() {
    if (!state.sides[state.side].length) return toast('Karşılaştırmak için bu yüze bir tasarım ekleyin.', true);
    var grid = $('#compare-grid');
    grid.innerHTML = '';
    var current = state.technique;
    DATA.techniques.forEach(function (tech) {
      state.sides[state.side].forEach(function (obj) { applyEffect(obj, tech.effect); });
      var url = renderSide(state.side, 0.9);
      var fig = document.createElement('figure');
      fig.className = 'compare-item' + (current && tech.id === current.id ? ' is-current' : '');
      fig.innerHTML = '<img alt=""><figcaption><strong></strong><span></span><button type="button" class="btn btn-sm">Bunu seç</button></figcaption>';
      fig.querySelector('img').src = url;
      fig.querySelector('img').alt = tech.name + ' baskı önizlemesi';
      fig.querySelector('strong').textContent = tech.name;
      fig.querySelector('span').textContent = tech.short;
      fig.querySelector('button').addEventListener('click', function () { selectTechnique(tech); closeModal('#compare-modal'); });
      grid.appendChild(fig);
    });
    state.sides[state.side].forEach(function (obj) { applyEffect(obj, current.effect); });
    canvas.requestRenderAll();
    openModal('#compare-modal');
  }

  // ---------------- Teklif formu ----------------
  function openQuote() {
    if (!hasDesign()) return toast('Teklif istemeden önce ürüne en az bir tasarım ekleyin.', true);
    $('#quote-summary').textContent = state.product.name + ' · ' + state.color.name + ' · ' + state.technique.name +
      (state.technique.effect === 'varak' ? ' (' + Effects.METALS[state.metal].name + ')' : '');
    $('#quote-preview').src = renderSide(designSides()[0], 0.8);
    $('#quote-form').hidden = false;
    $('#quote-success').hidden = true;
    openModal('#quote-modal');
  }

  function showFieldErrors(form, errors) {
    $$('.field-error', form).forEach(function (el) { el.textContent = ''; });
    $$('.has-error', form).forEach(function (el) { el.classList.remove('has-error'); });
    Object.keys(errors || {}).forEach(function (name) {
      var el = $('[data-error-for="' + name + '"]', form);
      if (el) {
        el.textContent = errors[name];
        var field = el.closest('.field');
        if (field) field.classList.add('has-error');
      } else {
        $('#quote-general-error').textContent = errors[name];
      }
    });
  }

  function clientValidate(form) {
    var errors = {};
    var name = form.customer_name.value.trim();
    var phone = form.phone.value.replace(/[\s()\-.]/g, '');
    if (name.length < 2) errors.customer_name = 'Ad soyad en az 2 karakter olmalı.';
    if (!/^(?:\+?90|0)?[2-5]\d{9}$/.test(phone)) errors.phone = 'Geçerli bir telefon numarası girin (ör. 0532 123 45 67).';
    if (form.email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value)) errors.email = 'Geçerli bir e-posta adresi girin.';
    var q = Number(form.quantity.value);
    if (!(q >= 1 && q <= 100000 && Math.floor(q) === q)) errors.quantity = 'Adet 1 ile 100.000 arasında olmalı.';
    if (!form.kvkk.checked) errors.kvkk = 'Devam etmek için KVKK metnini onaylamalısınız.';
    return errors;
  }

  function submitQuote(ev) {
    ev.preventDefault();
    var form = ev.target;
    $('#quote-general-error').textContent = '';
    var errors = clientValidate(form);
    if (Object.keys(errors).length) return showFieldErrors(form, errors);
    showFieldErrors(form, {});

    var btn = $('button[type="submit"]', form);
    btn.disabled = true;
    btn.textContent = 'Gönderiliyor...';

    var payload = {
      customer_name: form.customer_name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      quantity: Number(form.quantity.value),
      sizes: form.sizes.value.trim(),
      note: form.note.value.trim(),
      kvkk: form.kvkk.checked,
      product_id: state.product.id,
      color_name: state.color.name,
      color_hex: state.color.hex,
      technique_id: state.technique.id,
      technique_option: techOption(),
      preview_front: renderSide(designSides()[0], 1.2),
      preview_back: designSides()[1] ? renderSide(designSides()[1], 1.2) : '',
      design_json: JSON.stringify(serialize())
    };

    fetch('/api/teklif', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': DATA.csrf },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return { ok: false, message: 'Sunucudan beklenmeyen yanıt geldi.' }; });
    }).then(function (json) {
      if (!json.ok) {
        showFieldErrors(form, json.errors || {});
        if (!json.errors) $('#quote-general-error').textContent = json.message || 'Talep gönderilemedi.';
        return;
      }
      $('#quote-form').hidden = true;
      $('#quote-success').hidden = false;
      $('#quote-no').textContent = json.requestNo;
      var link = location.origin + json.previewUrl;
      $('#quote-whatsapp').onclick = function () {
        window.open(whatsappUrl(summaryText(['Talep no: ' + json.requestNo, 'Önizleme: ' + link])), '_blank', 'noopener');
      };
      form.reset();
    }).catch(function () {
      $('#quote-general-error').textContent = 'Bağlantı hatası. İnternet bağlantınızı kontrol edip tekrar deneyin.';
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = 'Teklif iste';
    });
  }

  // ---------------- Arayüz ----------------
  function renderProductUI() {
    $$('[data-product]').forEach(function (el) { el.classList.toggle('is-active', Number(el.dataset.product) === state.product.id); });
    renderColorUI();
  }

  function renderColorUI() {
    var box = $('#color-list');
    box.innerHTML = '';
    state.product.colors.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch' + (c.hex === state.color.hex ? ' is-active' : '');
      b.style.setProperty('--swatch', c.hex);
      b.title = c.name;
      b.setAttribute('aria-label', c.name);
      b.addEventListener('click', function () { selectColor(c); });
      box.appendChild(b);
    });
    $('#color-name').textContent = state.color.name;
  }

  function renderTechniqueUI() {
    $$('[data-technique]').forEach(function (el) { el.classList.toggle('is-active', Number(el.dataset.technique) === state.technique.id); });
    $('#technique-desc').textContent = state.technique.short + (state.technique.bestFor ? ' İdeal: ' + state.technique.bestFor + '.' : '');
    var opt = $('#technique-options');
    opt.innerHTML = '';
    if (state.technique.effect === 'varak') {
      opt.appendChild(optionRow('Varak rengi', Object.keys(Effects.METALS).map(function (k) {
        return { label: Effects.METALS[k].name, swatch: 'linear-gradient(135deg,' + Effects.METALS[k].stops.join(',') + ')', active: state.metal === k, onClick: function () { state.metal = k; renderTechniqueUI(); refreshEffects(); } };
      })));
    } else if (state.technique.effect === 'flok') {
      opt.appendChild(optionRow('Flok rengi', FLOK_COLORS.map(function (c) {
        return { label: c.name, swatch: c.hex, active: state.flokColor === c.hex, onClick: function () { state.flokColor = c.hex; renderTechniqueUI(); refreshEffects(); } };
      })));
    }
    updateTip();
  }

  function optionRow(title, items) {
    var wrap = document.createElement('div');
    wrap.className = 'option-row';
    var label = document.createElement('span');
    label.className = 'option-label';
    label.textContent = title;
    wrap.appendChild(label);
    var list = document.createElement('div');
    list.className = 'swatches';
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch' + (it.active ? ' is-active' : '');
      b.style.setProperty('--swatch', it.swatch);
      b.title = it.label;
      b.setAttribute('aria-label', it.label);
      b.addEventListener('click', it.onClick);
      list.appendChild(b);
    });
    wrap.appendChild(list);
    return wrap;
  }

  function updateTip() {
    var tip = $('#technique-tip');
    if (!state.technique || !state.color) return;
    var msg = '';
    var light = garmentLight();
    if (state.technique.effect === 'su_bazli' && !light) msg = 'Su bazlı baskı koyu kumaşta soluk görünür. Koyu renkler için DTF, flok veya varak önerilir.';
    else if (state.technique.effect === 'flok' || state.technique.effect === 'varak') msg = 'Bu teknik tek renklidir: tasarımın şekli korunur, renkleri seçtiğiniz ' + (state.technique.effect === 'flok' ? 'flok rengine' : 'metale') + ' dönüşür.';
    else if (state.technique.effect === 'dijital' && !light) msg = 'Dijital baskı en canlı sonucu açık renkli kumaşlarda verir.';
    tip.textContent = msg;
    tip.hidden = !msg;
  }

  function updateLayerUI(skipInput) {
    var o = active();
    var panel = $('#layer-panel');
    panel.classList.toggle('is-disabled', !o);
    $('#layer-empty').hidden = !!o;
    $('#layer-tools').hidden = !o;
    $('#text-tools').hidden = !(o && o.seData.kind === 'text');
    $('#image-tools').hidden = !(o && o.seData.kind === 'image');
    $('#chest-btn').hidden = state.side !== 'front';
    var hasSleeves = !!(shapeDef().sleeves || {})[state.side];
    $$('[data-place^="sleeve"]').forEach(function (b) { b.hidden = !hasSleeves; });
    $('#side-count-front').textContent = state.sides.front.length;
    $('#side-count-back').textContent = state.sides.back.length;
    if (!o) return;
    var cm = shapeDef().pxPerCm;
    var w = o.getScaledWidth() / cm, h = o.getScaledHeight() / cm;
    $('#layer-size').textContent = w.toFixed(1).replace('.', ',') + ' × ' + h.toFixed(1).replace('.', ',') + ' cm';
    if (!skipInput) $('#width-cm').value = w.toFixed(1);
    if (o.seData.kind === 'text') {
      $('#text-input').value = o.text;
      $('#text-color').value = o.seData.color;
      $$('[data-font]').forEach(function (b) { b.classList.toggle('is-active', b.dataset.font === o.fontFamily); });
    }
    if (o.seData.kind === 'image') $('#remove-white').checked = !!o.seData.removeWhite;
  }

  var toastTimer;
  function toast(msg, isError) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.toggle('is-error', !!isError);
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2800);
  }

  function openModal(sel) { var m = $(sel); m.hidden = false; document.body.classList.add('modal-open'); var f = $('[autofocus], button, input', m); if (f) f.focus(); }
  function closeModal(sel) { $(sel).hidden = true; if (!$$('.modal:not([hidden])').length) document.body.classList.remove('modal-open'); }

  function renderPatternGrid(category) {
    var grid = $('#pattern-grid');
    grid.innerHTML = '';
    DATA.patterns.filter(function (p) { return !category || p.category === category; }).forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pattern-card';
      b.innerHTML = '<img loading="lazy" alt=""><span></span>';
      b.querySelector('img').src = p.src;
      b.querySelector('img').alt = p.title;
      b.querySelector('span').textContent = p.title;
      b.addEventListener('click', function () { loadPattern(p); });
      grid.appendChild(b);
    });
    $$('[data-pattern-cat]').forEach(function (el) { el.classList.toggle('is-active', (el.dataset.patternCat || '') === (category || '')); });
  }

  // ---------------- Olaylar ----------------
  function bind() {
    $$('[data-product]').forEach(function (el) {
      el.addEventListener('click', function () {
        var p = DATA.products.find(function (x) { return x.id === Number(el.dataset.product); });
        if (p && p !== state.product) selectProduct(p, true);
      });
    });
    $$('[data-technique]').forEach(function (el) {
      el.addEventListener('click', function () {
        selectTechnique(DATA.techniques.find(function (t) { return t.id === Number(el.dataset.technique); }));
      });
    });
    $$('[data-side]').forEach(function (el) { el.addEventListener('click', function () { showSide(el.dataset.side); }); });

    $('#upload-input').addEventListener('change', function (e) { handleUpload(e.target.files[0]); e.target.value = ''; });
    $('#open-patterns').addEventListener('click', function () { renderPatternGrid(''); openModal('#pattern-modal'); });
    $$('[data-pattern-cat]').forEach(function (el) { el.addEventListener('click', function () { renderPatternGrid(el.dataset.patternCat); }); });
    $('#add-text').addEventListener('click', function () { addText('Yazınız'); });

    $('#delete-btn').addEventListener('click', removeActive);
    $('#duplicate-btn').addEventListener('click', duplicateActive);
    $('#flip-btn').addEventListener('click', function () { var o = active(); if (o) { o.set('flipX', !o.flipX); canvas.requestRenderAll(); } });
    $('#forward-btn').addEventListener('click', function () { var o = active(); if (o) { canvas.bringObjectForward(o); canvas.bringObjectToFront(guide); syncOrder(); canvas.requestRenderAll(); } });
    $('#backward-btn').addEventListener('click', function () { var o = active(); if (o) { canvas.sendObjectBackwards(o); syncOrder(); canvas.requestRenderAll(); } });
    $('#reset-rotate').addEventListener('click', function () { var o = active(); if (o) { o.rotate(0); o.setCoords(); canvas.requestRenderAll(); } });
    $$('[data-place]').forEach(function (el) { el.addEventListener('click', function () { placeActive(el.dataset.place); }); });
    $$('[data-mode]').forEach(function (el) { el.addEventListener('click', function () { setMode(el.dataset.mode === 'full'); }); });
    $('#width-cm').addEventListener('change', function (e) { setActiveWidthCm(parseFloat(String(e.target.value).replace(',', '.'))); });

    $('#text-input').addEventListener('input', function (e) {
      var o = active();
      if (o && o.seData.kind === 'text') { o.set('text', e.target.value || ' '); o.setCoords(); canvas.requestRenderAll(); updateLayerUI(true); }
    });
    $('#text-color').addEventListener('input', function (e) {
      var o = active();
      if (o && o.seData.kind === 'text') { o.seData.color = e.target.value; applyEffect(o, state.technique.effect); canvas.requestRenderAll(); }
    });
    $$('[data-font]').forEach(function (b) {
      b.addEventListener('click', function () {
        var o = active();
        if (!o || o.seData.kind !== 'text') return;
        document.fonts.load('40px "' + b.dataset.font + '"').then(function () {
          o.set('fontFamily', b.dataset.font);
          o.initDimensions && o.initDimensions();
          o.setCoords();
          canvas.requestRenderAll();
          updateLayerUI();
        });
      });
    });
    $('#remove-white').addEventListener('change', function (e) {
      var o = active();
      if (!o || o.seData.kind !== 'image') return;
      o.seData.removeWhite = e.target.checked;
      o.seData.source = Effects.prepareSource(o.seData.img, { removeWhite: e.target.checked });
      o.seData.cache = {};
      applyEffect(o, state.technique.effect);
      canvas.requestRenderAll();
    });

    $('#compare-btn').addEventListener('click', compare);
    $('#download-btn').addEventListener('click', function () { if (!hasDesign()) return toast('Önce ürüne bir tasarım ekleyin.', true); downloadPng(); });
    $('#whatsapp-btn').addEventListener('click', function () { shareWhatsapp(); });
    $('#quote-btn').addEventListener('click', openQuote);
    $('#quote-form').addEventListener('submit', submitQuote);
    $('#quote-wa').addEventListener('click', function () { shareWhatsapp(['Sipariş/teklif için bilgi almak istiyorum.']); });

    $$('[data-close]').forEach(function (el) { el.addEventListener('click', function () { closeModal('#' + el.closest('.modal').id); }); });
    $$('.modal').forEach(function (m) { m.addEventListener('click', function (e) { if (e.target === m) closeModal('#' + m.id); }); });

    canvas.on('selection:created', function () { updateLayerUI(); });
    canvas.on('selection:updated', function () { updateLayerUI(); });
    canvas.on('selection:cleared', function () { updateLayerUI(); });
    canvas.on('object:modified', function () { updateLayerUI(); });
    canvas.on('object:scaling', function () { updateLayerUI(); });
    canvas.on('text:changed', function (e) { if (e.target && e.target.seData) { $('#text-input').value = e.target.text; updateLayerUI(true); } });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') $$('.modal:not([hidden])').forEach(function (m) { closeModal('#' + m.id); });
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      var o = active();
      if ((e.key === 'Delete' || e.key === 'Backspace') && o && !o.isEditing && !/INPUT|TEXTAREA|SELECT/.test(tag)) {
        e.preventDefault();
        removeActive();
      }
    });

    if (window.ResizeObserver) new ResizeObserver(fitCanvas).observe($('#stage'));
    window.addEventListener('orientationchange', function () { setTimeout(fitCanvas, 300); });
    window.addEventListener('resize', function () { clearTimeout(fitCanvas._t); fitCanvas._t = setTimeout(fitCanvas, 150); });
  }

  // Canvas'taki sıralamayı state listesine yansıt (katman öne/arkaya)
  function syncOrder() {
    var objs = canvas.getObjects();
    state.sides[state.side].sort(function (a, b) { return objs.indexOf(a) - objs.indexOf(b); });
  }

  // ---------------- Başlat ----------------
  function init() {
    if (!DATA.products.length || !DATA.techniques.length) {
      $('#stage').innerHTML = '<p class="empty">Önizleme için henüz ürün tanımlanmamış.</p>';
      return;
    }
    bind();
    fitCanvas();
    var initial = DATA.initial || {};
    var product = DATA.products.find(function (p) { return p.slug === initial.product; }) || DATA.products[0];
    state.technique = DATA.techniques.find(function (t) { return t.effect === initial.technique; }) || DATA.techniques[0];
    // Hazır ürünlerden gelen renk ve teknik seçeneği (?renk=1D1D1F&secenek=altin)
    if (initial.option) {
      if (Effects.METALS[initial.option]) state.metal = initial.option;
      else state.flokColor = '#' + initial.option.toUpperCase();
    }
    var startColor = initial.color && product.colors.find(function (c) { return c.hex.toLowerCase() === initial.color.toLowerCase(); });
    if (startColor) state.color = startColor;
    selectProduct(product, !!startColor).then(function () {
      renderTechniqueUI();
      if (initial.pattern) {
        var pat = DATA.patterns.find(function (p) { return p.id === initial.pattern; });
        if (pat) loadPattern(pat);
      }
      updateLayerUI();
    });
    // Yazı fontlarını önceden yükle
    FONTS.forEach(function (f) { document.fonts && document.fonts.load('40px "' + f.css + '"'); });
  }

  init();
})();
