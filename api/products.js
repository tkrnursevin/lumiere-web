module.exports = async function handler(req, res) {
    const token = process.env.SHOPIER_PAT;

    if (!token) {
        return res.status(500).json({ error: "SHOPIER_PAT tanimli degil." });
    }

    try {
        let allRawProducts = [];
        let page = 1;
        let hasMore = true;

        while (hasMore) {
            const response = await fetch(`https://api.shopier.com/v1/products?limit=50&page=${page}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json"
                }
            });

            if (!response.ok) {
                if (page === 1) {
                    return res.status(response.status).json({ error: "Shopier API hatasi" });
                }
                break;
            }

            const data = await response.json();
            const pageProducts = Array.isArray(data) ? data : (data.products || []);

            if (pageProducts.length === 0) {
                hasMore = false;
            } else {
                allRawProducts = allRawProducts.concat(pageProducts);
                if (pageProducts.length < 10) {
                    hasMore = false;
                } else {
                    page++;
                }
            }
        }

        const uniqueProductsMap = new Map();
        for (const item of allRawProducts) {
            if (item && item.id) {
                uniqueProductsMap.set(item.id, item);
            }
        }
        const rawProducts = Array.from(uniqueProductsMap.values());

        const products = rawProducts
            .filter(product => {
                const title = (product.title || product.name || "").toLocaleLowerCase("tr-TR");
                return !title.includes("sepet ödemesi") && !/\bx\d+\b/.test(title);
            })
            .map(product => ({
                id: product.id,
                title: product.title || product.name || "İsimsiz Ürün",
                description: cleanDescription(product.description || ""),
                category: getCategory(product),
                image: getImage(product),
                price: getPrice(product),
                url: product.url || "",
                stockStatus: product.stockStatus ?? product.stock ?? product.isAvailable ?? true
            }));

        res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate");
        return res.status(200).json(products);
    } catch (error) {
        return res.status(500).json({ error: "Sunucu hatasi" });
    }
};

function cleanDescription(rawHtml) {
    return String(rawHtml)
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<\/p>/gi, " ")
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&#039;/gi, "'")
        .replace(/\s+/g, " ")
        .trim();
}

function getCategory(product) {
    const text = `${product.title || ""} ${product.category || ""}`.toLocaleLowerCase("tr-TR");
    if (text.includes("çanta") || text.includes("canta") || text.includes("clutch") || text.includes("bag") || text.includes("kese")) return "canta";
    if (text.includes("takı") || text.includes("taki") || text.includes("kolye") || text.includes("küpe") || text.includes("bileklik")) return "taki";
    if (text.includes("aksesuar") || text.includes("bandana") || text.includes("şapka") || text.includes("anahtarlık")) return "aksesuar";
    return "diger";
}

function getImage(product) {
    if (Array.isArray(product.media) && product.media.length > 0) {
        return product.media[0].url || product.media[0];
    }
    return product.image || product.imageUrl || "";
}

function getPrice(product) {
    const candidates = [
        product.priceData?.price,
        product.priceData?.amount,
        product.price?.price,
        product.price?.amount,
        product.price,
        product.variants?.[0]?.priceData?.price,
        product.variants?.[0]?.price
    ];

    for (const val of candidates) {
        if (val !== undefined && val !== null && val !== "") {
            const parsed = Number(String(val).replace(",", "."));
            if (Number.isFinite(parsed) && parsed > 0) {
                return parsed;
            }
        }
    }
    return 0;
}