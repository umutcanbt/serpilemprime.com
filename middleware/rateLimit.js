// Bellekte tutulan basit istek sınırlayıcı (ör. teklif formu ve admin girişi için).
// Aynı IP belirli sürede çok fazla istek atarsa 429 döner.
function clientIp(req) {
  return req.get('cf-connecting-ip') || req.ip || 'bilinmiyor';
}

function rateLimit({ windowMs, max, message }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.reset < now) hits.delete(key);
  }, windowMs).unref();

  return (req, res, next) => {
    const key = clientIp(req);
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.reset < now) {
      entry = { count: 0, reset: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      if (req.originalUrl.startsWith('/api/')) return res.status(429).json({ ok: false, message });
      return res.status(429).render('site/error', { title: 'Çok fazla deneme', code: 429, message });
    }
    next();
  };
}

module.exports = { rateLimit, clientIp };
