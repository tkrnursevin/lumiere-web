# Lumière — Handmade Collection E-Commerce Showcase

El emeği çanta ve aksesuar markası **Lumière** için geliştirilmiş, Shopier API entegrasyonlu full-stack ürün vitrini.

## Özellikler
- **Dinamik Ürün Çekme:** Node.js & Express backend katmanı aracılığıyla Shopier REST API üzerinden gerçek zamanlı ürün, fiyat, stok ve görsel senkronizasyonu.
- **Güvenli Mimari:** API anahtarlarının (PAT) sunucu tarafında (`.env`) izole edilmesi ve XSS korumalı DOM render yapısı.
- **Filtreleme & Arama:** Kategori bazlı anlık filtreleme ve Türkçe karakter duyarlı canlı ürün arama.
- **Responsive Tasarım:** Masaüstü, tablet ve mobil cihazlarla tam uyumlu minimalist arayüz.

## Kullanılan Teknolojiler
- **Frontend:** HTML5, CSS3 (Grid, Flexbox, CSS Variables), Vanilla JavaScript (ES6+)
- **Backend:** Node.js, Express.js
- **Entegrasyon:** Shopier REST API v1

## Kurulum
1. Repoyu klonlayın: `git clone https://github.com/kullaniciadin/lumiere.git`
2. Bağımlılıkları yükleyin: `npm install`
3. `.env` dosyası oluşturup `SHOPIER_PAT=anahtariniz` bilgisini ekleyin.
4. Sunucuyu başlatın: `npm start`v