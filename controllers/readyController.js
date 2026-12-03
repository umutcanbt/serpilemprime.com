// Hazır ürünler sayfası (/hazir-urunler): kartlar, renk/beden/adet seçimi, WhatsApp'tan sipariş
const readyProductModel = require('../models/readyProductModel');
const productModel = require('../models/productModel');

async function list(req, res, next) {
  try {
    const [items, products] = await Promise.all([
      readyProductModel.all({ activeOnly: true }),
      productModel.allWithColors()
    ]);
    const colorsByProduct = {};
    for (const p of products) colorsByProduct[p.id] = p.colors.map(c => ({ id: c.id, name: c.name, hex: c.hex }));

    // Tarayıcıdaki çizim ve sipariş mesajı için gerekli veriler
    const readyData = {
      whatsapp: res.locals.settings.whatsapp || '',
      siteTitle: res.locals.settings.site_title || 'Serpil Emprime',
      items: items.map(r => ({
        id: r.id,
        title: r.title,
        shape: r.product_shape,
        productSlug: r.product_slug,
        productName: r.product_name,
        pattern: r.pattern_image ? { id: r.pattern_id, src: r.pattern_image, removeWhite: Boolean(r.pattern_remove_white) } : null,
        effect: r.technique_effect,
        techniqueName: r.technique_name,
        option: r.technique_option || '',
        scale: Number(r.design_scale) || 0.8,
        colors: colorsByProduct[r.product_id] || [],
        defaultColorId: r.default_color_id
      }))
    };

    res.render('site/ready', {
      title: 'Hazır Ürünler',
      description: 'Serpil Emprime hazır tasarımlı tişört, sweatshirt, kapüşonlu, abiye ve kot ceketler. Rengini ve bedenini seç, WhatsApp\'tan sipariş ver.',
      items, colorsByProduct, readyData
    });
  } catch (err) { next(err); }
}

module.exports = { list };
