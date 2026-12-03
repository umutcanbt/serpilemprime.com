// Ürün butonları / kartları için küçük ön izlemeler (fotoğraflı üründe fotoğraf, çizimde SVG)
(function () {
  if (!window.Garments) return;
  document.querySelectorAll('[data-garment-thumb]').forEach(function (img) {
    img.src = Garments.thumbUrl(img.dataset.garmentThumb, img.dataset.color || '#E9E6E0');
  });
})();
