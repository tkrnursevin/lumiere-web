module.exports = async function handler(req, res) {
    const token = process.env.SHOPIER_PAT;

    if (!token) {
        return res.status(500).json({ error: "SHOPIER_PAT tanimli degil." });
    }

    try {
        const response = await fetch("https://api.shopier.com/v1/products", {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json"
            }
        });

        if (!response.ok) {
            return res.status(response.status).json({ error: "Shopier API hatasi" });
        }

        const data = await response.json();
        const rawProducts = Array.isArray(data) ? data : (data.products || []);

        const products = rawProducts
            .filter(product => {
                const title = (product.title || product.name || "").toLocaleLowerCase("tr-TR");
                return !title.includes("sepet ödemesi") && !/\bx\d+\b/.test(title);
            })
            .map(product => ({
                id: product.id,
                title: product.title || product.name || "İsimsiz Ürün",
                description: product.description || "",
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
    if (typeof product.price === "object" && product.price !== null) {
        return Number(product.price.price || product.price.amount || 0);
    }
    return Number(product.price || 0);
}