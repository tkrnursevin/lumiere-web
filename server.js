
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// API anahtarı kontrolü
if (!process.env.SHOPIER_PAT) {
    console.error("HATA: SHOPIER_PAT .env dosyasında bulunamadı.");
    process.exit(1);
}

// Middleware
app.use(express.json());

app.use((req, res, next) => {
    if (
        req.path === "/.env" ||
        req.path === "/server.js" ||
        req.path === "/package.json" ||
        req.path === "/package-lock.json"
    ) {
        return res.status(404).send("Not Found");
    }

    next();
});

// Statik dosyalar
app.use(express.static(__dirname));

// Kategori belirleme
function getCategory(product) {
    const categoryText = [
        product.title,
        product.description,
        ...(Array.isArray(product.categories)
            ? product.categories.map(category =>
                typeof category === "string"
                    ? category
                    : category.name || ""
            )
            : [])
    ]
        .join(" ")
        .toLocaleLowerCase("tr-TR");

    if (
        categoryText.includes("çanta") ||
        categoryText.includes("canta") ||
        categoryText.includes("örgü") ||
        categoryText.includes("örgüsü") ||
        categoryText.includes("clutch")
    ) {
        return "canta";
    }

    if (
        categoryText.includes("bileklik") ||
        categoryText.includes("kolye") ||
        categoryText.includes("kelepçe") ||
        categoryText.includes("küpe")
    ) {
        return "taki";
    }

    if (
        categoryText.includes("aksesuar") ||
        categoryText.includes("anahtarlık") ||
        categoryText.includes("bandana") ||
        categoryText.includes("şapka")
    ) {
        return "aksesuar";
    }

    return "diger";
}

// Fiyat bilgisini düzenle
function getPrice(product) {
    const priceData = product.priceData || {};

    const price =
        priceData.discountedPrice ??
        priceData.price ??
        product.price ??
        0;

    if (typeof price === "object" && price !== null) {
        return Number(price.amount ?? price.value ?? 0);
    }

    return Number(price);
}

// Ürün görselini bul
function getImage(product) {
    const media = Array.isArray(product.media)
        ? product.media
        : [];

    const imageMedia = media.find(item =>
        item.type === "image" ||
        item.mimeType?.startsWith("image/") ||
        item.url ||
        item.src
    );

    return (
        imageMedia?.url ||
        imageMedia?.src ||
        imageMedia?.originalUrl ||
        product.image ||
        ""
    );
}

// Shopier ürünlerini getir
app.get("/api/products", async (req, res) => {
    try {
        const response = await fetch(
            "https://api.shopier.com/v1/products?limit=50&page=1&sort=dateDesc",
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${process.env.SHOPIER_PAT}`,
                    Accept: "application/json"
                }
            }
        );

        if (!response.ok) {
            const errorText = await response.text();

            console.error(
                "Shopier API hatası:",
                response.status,
                errorText
            );

            return res.status(response.status).json({
                error: "Shopier ürünleri alınamadı."
            });
        }

        const result = await response.json();

        // API yanıtındaki ürün listesini bul
        const shopierProducts =
            Array.isArray(result)
                ? result
                : Array.isArray(result.data)
                    ? result.data
                    : Array.isArray(result.products)
                        ? result.products
                        : Array.isArray(result.data?.products)
                            ? result.data.products
                            : [];

        // Ürünleri frontend formatına dönüştür
        const products = shopierProducts.map(product => ({
            id: product.id,
            title: product.title || product.name || "İsimsiz Ürün",
            description: product.description || "",
            category: getCategory(product),
            image: getImage(product),
            price: getPrice(product),
            url: product.url || "",
            stockStatus:
                product.stockStatus ??
                product.stock ??
                product.isAvailable ??
                true
        }));

        res.json(products);

    } catch (error) {
        console.error("Ürünleri getirme hatası:", error);

        res.status(500).json({
            error: "Sunucu ürünleri getirirken bir hata oluştu."
        });
    }
});

// Sunucu kontrolü
app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        message: "Lumière sunucusu çalışıyor."
    });
});

// Ana sayfa
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Sunucuyu başlat
app.listen(PORT, () => {
    console.log(`Lumière sunucusu çalışıyor: http://localhost:${PORT}`);
});
