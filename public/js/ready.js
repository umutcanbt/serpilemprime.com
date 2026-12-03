/*
 * Hazır Ürünler: her kartın ön izlemesini çizer, renk / beden / adet seçimine göre
 * WhatsApp sipariş mesajını ve "Önizlemede düzenle" bağlantısını günceller.
 */
(function () {
  'use strict';
  var el = document.getElementById('ready-data');
  if (!el || !window.Scene) return;
  var DATA = JSON.parse(el.textContent);
  var METAL_NAMES = { altin: 'Altın', gumus: 'Gümüş', bakir: 'Bakır', rose: 'Rose' };

  function optionText(item) {
    if (item.effect === 'varak' && METAL_NAMES[item.option]) return ' (' + METAL_NAMES[item.option] + ')';
    return '';
  }

  function render(card, item, color) {
    var canvas = card.querySelector('canvas');
    card.classList.add('is-loading');
    var opts = {
      shape: item.shape, hex: color.hex, effect: item.effect, scale: item.scale,
      design: item.pattern && item.pattern.src, removeWhite: item.pattern ? item.pattern.removeWhite : true
    };
    if (item.effect === 'varak') opts.metal = item.option || 'altin';
    if (item.effect === 'flok') opts.flokColor = item.option || '#F4EBDD';
    Scene.draw(canvas, opts).then(function () { card.classList.remove('is-loading'); });
  }

  function update(card, item) {
    var color = item.colors.find(function (c) { return c.id === Number(card.dataset.colorId); }) || item.colors[0];
    var size = card.querySelector('[name="size"]').value;
    var qty = Math.max(1, Math.min(1000, parseInt(card.querySelector('[name="qty"]').value, 10) || 1));
    card.querySelector('.ready-color-name').textContent = color.name;

    var text = [
      'Merhaba ' + DATA.siteTitle + ', hazır ürünlerinizden sipariş vermek istiyorum:',
      '• Ürün: ' + item.title,
      '• Renk: ' + color.name,
      '• Beden: ' + size,
      '• Adet: ' + qty,
      '• Baskı: ' + item.techniqueName + optionText(item),
      location.origin + '/hazir-urunler#urun-' + item.id
    ].join('\n');
    var num = (DATA.whatsapp || '').replace(/\D/g, '');
    card.querySelector('.ready-whatsapp').href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);

    var params = new URLSearchParams({ urun: item.productSlug, teknik: item.effect, renk: color.hex.replace('#', '') });
    if (item.pattern) params.set('desen', item.pattern.id);
    if (item.option) params.set('secenek', item.option.replace('#', ''));
    card.querySelector('.ready-edit').href = '/tasarla?' + params.toString();
    return color;
  }

  document.querySelectorAll('[data-ready-id]').forEach(function (card) {
    var item = DATA.items.find(function (i) { return i.id === Number(card.dataset.readyId); });
    if (!item || !item.colors.length) return;
    var color = update(card, item);

    // Kart görünür olunca çiz (sayfa hızlı açılsın)
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      render(card, item, color);
    }, { rootMargin: '300px' });
    io.observe(card);

    card.querySelectorAll('.swatch').forEach(function (sw) {
      sw.addEventListener('click', function () {
        card.dataset.colorId = sw.dataset.colorId;
        card.querySelectorAll('.swatch').forEach(function (s) { s.classList.toggle('is-active', s === sw); });
        render(card, item, update(card, item));
      });
    });
    card.querySelectorAll('select, input').forEach(function (inp) {
      inp.addEventListener('change', function () { update(card, item); });
      inp.addEventListener('input', function () { update(card, item); });
    });
  });
})();
