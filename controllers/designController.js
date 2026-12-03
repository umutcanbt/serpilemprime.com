// Baskı önizleme ekranı (/tasarla) ve teklif talebi API'si (/api/teklif).
const productModel = require('../models/productModel');
const techniqueModel = require('../models/techniqueModel');
const patternModel = require('../models/patternModel');
const requestModel = require('../models/requestModel');
const { collectErrors } = require('../validators');
const { savePngDataUrl, removeUpload } = require('../utils/files');
const { clientIp } = require('../middleware/rateLimit');
const { requestNo } = require('../middleware/locals');

async function editor(req, res, next) {
  try {
    const [products, techniques, patterns] = await Promise.all([
      productModel.allWithColors(),
      techniqueModel.all({ activeOnly: true }),
      patternModel.all({ activeOnly: true })
    ]);

    // Tarayıcıdaki editöre gönderilecek veri (yalnızca gerekli alanlar)
    const editorData = {
      products: products.map(p => ({
        id: p.id, name: p.name, slug: p.slug, shape: p.shape,
        colors: p.colors.map(c => ({ id: c.id, name: c.name, hex: c.hex }))
      })),
      techniques: techniques.map(t => ({ id: t.id, name: t.name, effect: t.effect, short: t.short_description, bestFor: t.best_for })),
      patterns: patterns.map(p => ({ id: p.id, title: p.title, category: p.category, src: p.image_path, removeWhite: Boolean(p.remove_white) })),
      initial: {
        product: req.query.urun || null,
        pattern: Number(req.query.desen) || null,
        technique: req.query.teknik || null,
        color: /^[0-9a-fA-F]{6}$/.test(req.query.renk || '') ? '#' + req.query.renk : null,
        option: /^(altin|gumus|bakir|rose|[0-9a-fA-F]{6})$/.test(req.query.secenek || '') ? req.query.secenek : null
      },
      whatsapp: res.locals.settings.whatsapp || '',
      csrf: res.locals.csrfToken,
      siteTitle: res.locals.settings.site_title || 'Serpil Emprime'
    };

    res.render('site/design', {
      title: 'Tasarla — Baskı Önizleme',
      description: 'Ürünü ve rengini seç, görselini yükle veya desen seç; flok, varak, su bazlı, DTF ve dijital baskıda nasıl duracağını gör.',
      editorData,
      techniques
    });
  } catch (err) { next(err); }
}

async function createRequest(req, res, next) {
  const errors = collectErrors(req);
  if (errors) return res.status(422).json({ ok: false, errors, message: 'Lütfen işaretli alanları kontrol edin.' });

  let previewFront = null;
  let previewBack = null;
  try {
    const b = req.body;
    const [product, technique] = await Promise.all([
      productModel.findById(b.product_id),
      techniqueModel.findById(b.technique_id)
    ]);
    if (!product || !product.is_active) return res.status(422).json({ ok: false, errors: { product_id: 'Seçilen ürün bulunamadı.' } });
    if (!technique || !technique.is_active) return res.status(422).json({ ok: false, errors: { technique_id: 'Seçilen baskı tekniği bulunamadı.' } });

    previewFront = await savePngDataUrl(b.preview_front, 'on');
    if (!previewFront) return res.status(422).json({ ok: false, errors: { preview_front: 'Önizleme görseli geçersiz.' } });
    if (b.preview_back) previewBack = await savePngDataUrl(b.preview_back, 'arka');

    // Tasarım JSON'u gerçekten JSON mu?
    let designJson = null;
    if (b.design_json) {
      try { designJson = JSON.stringify(JSON.parse(b.design_json)); } catch { designJson = null; }
    }

    const id = await requestModel.create({
      customer_name: b.customer_name,
      phone: b.phone,
      email: b.email,
      product_id: product.id,
      product_name: product.name,
      color_name: b.color_name,
      color_hex: b.color_hex.toUpperCase(),
      technique_id: technique.id,
      technique_name: technique.name,
      technique_option: b.technique_option,
      quantity: b.quantity,
      sizes: b.sizes,
      note: b.note,
      preview_front: previewFront,
      preview_back: previewBack,
      design_json: designJson,
      ip: clientIp(req)
    });

    res.status(201).json({
      ok: true,
      id,
      requestNo: requestNo(id),
      previewUrl: previewFront,
      message: 'Talebiniz alındı. En kısa sürede sizinle iletişime geçeceğiz.'
    });
  } catch (err) {
    // Hata olursa kaydedilen görselleri geri sil
    await removeUpload(previewFront);
    await removeUpload(previewBack);
    next(err);
  }
}

module.exports = { editor, createRequest };
