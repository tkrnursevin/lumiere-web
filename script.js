
const SHOPIER_STORE_URL = "https://www.shopier.com/lumierecollection";

// HTML elemanları
const productList = document.getElementById("product-list");
const filterButtons = document.querySelectorAll(".filter-button");
const searchInput = document.getElementById("product-search");

// Ürünler
let products = [];
let activeCategory = "all";
let searchTerm = "";

// HTML içeriğini güvenli şekilde göstermek için
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}

// Güvenli bağlantı kontrolü
function getSafeUrl(url) {
    try {
        const parsedUrl = new URL(url);

        if (parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:") {
            return parsedUrl.href;
        }
    } catch {
        // Geçersiz bağlantı varsa mağaza bağlantısı kullanılacak.
    }

    return SHOPIER_STORE_URL;
}

// Fiyat biçimlendirme
function formatPrice(price) {
    const amount = Number(price);

    if (!Number.isFinite(amount)) {
        return "Fiyat bilgisi için Shopier'i ziyaret edin";
    }

    return new Intl.NumberFormat("tr-TR", {
        style: "currency",
        currency: "TRY",
        maximumFractionDigits: 2
    }).format(amount);
}

// Ürünün stok durumunu kontrol et
function isProductAvailable(stockStatus) {
    if (typeof stockStatus === "boolean") {
        return stockStatus;
    }

    if (typeof stockStatus === "number") {
        return stockStatus > 0;
    }

    const status = String(stockStatus ?? "").toLowerCase();

    if (
        ["out_of_stock", "outofstock", "sold_out", "sold out", "false", "0", "stokta yok"].includes(status)
    ) {
        return false;
    }

    return true;
}

// Ürün kartı oluştur
function createProductCard(product) {
    const name = escapeHTML(product.title || "İsimsiz Ürün");
    const description = escapeHTML(product.description || "");
    const category = escapeHTML(product.category || "diger");
    const image = getSafeUrl(product.image);
    const productUrl = getSafeUrl(product.url);
    const price = formatPrice(product.price);
    const available = isProductAvailable(product.stockStatus);

    return `
        <article class="product-card">
            <div class="product-image">
                <img
                    src="${image}"
                    alt="${name}"
                    loading="lazy"
                    onerror="this.style.display='none'"
                >
            </div>

            <div class="product-info">
                <span class="product-category">${category}</span>

                <h3 class="product-name">${name}</h3>

                <p class="product-description">${description}</p>

                <div class="product-footer">
                    <span class="product-price">${escapeHTML(price)}</span>

                    ${
                        available
                            ? `<a
                                href="${escapeHTML(productUrl)}"
                                class="buy-button"
                                target="_blank"
                                rel="noopener noreferrer"
                            >Ürünü İncele</a>`
                            : `<span class="sold-out">Tükendi</span>`
                    }
                </div>
            </div>
        </article>
    `;
}

// Ürünleri ekrana getir
function renderProducts() {
    let filteredProducts = [...products];

    // Kategori filtresi
    if (activeCategory !== "all") {
        filteredProducts = filteredProducts.filter(
            product => product.category === activeCategory
        );
    }

    // Arama filtresi
    if (searchTerm) {
        filteredProducts = filteredProducts.filter(product => {
            const searchableText = `
                ${product.title || ""}
                ${product.description || ""}
                ${product.category || ""}
            `.toLocaleLowerCase("tr-TR");

            return searchableText.includes(searchTerm);
        });
    }

    if (filteredProducts.length === 0) {
        productList.innerHTML = `
            <p class="empty-message">
                Aradığın kriterlere uygun ürün bulunamadı.
            </p>
        `;
        return;
    }

    productList.innerHTML = filteredProducts
        .map(createProductCard)
        .join("");
}

// Shopier API üzerinden ürünleri yükle
async function loadProducts() {
    productList.innerHTML = `
        <p class="loading-message">Koleksiyon yükleniyor...</p>
    `;

    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Ürünler yüklenemedi.");
        }

        const data = await response.json();

        products = Array.isArray(data)
            ? data
            : Array.isArray(data.products)
                ? data.products
                : [];

        renderProducts();

    } catch (error) {
        console.error("Ürün yükleme hatası:", error);

        productList.innerHTML = `
            <p class="error-message">
                Ürünler şu anda yüklenemiyor.
                Lütfen daha sonra tekrar dene.
            </p>
        `;
    }
}

// Kategori butonları
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        activeCategory = button.dataset.filter;

        renderProducts();
    });
});

// Ürün arama
if (searchInput) {
    searchInput.addEventListener("input", () => {
        searchTerm = searchInput.value.trim().toLocaleLowerCase("tr-TR");

        renderProducts();
    });
}

// Sayfa açıldığında ürünleri getir
loadProducts();
