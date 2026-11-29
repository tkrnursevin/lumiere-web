const SHOPIER_STORE_URL = "https://www.shopier.com/lumierecollection";

// HTML elemanları
const productList = document.getElementById("product-list");
const filterButtons = document.querySelectorAll(".filter-button");
const searchInput = document.getElementById("product-search");
const sortSelect = document.getElementById("sort-select");
const backToTopBtn = document.getElementById("back-to-top");
const loadMoreContainer = document.getElementById("load-more-container");
const loadMoreBtn = document.getElementById("load-more-btn");

// Modal elemanları
const productModal = document.getElementById("product-modal");
const modalClose = document.getElementById("modal-close");
const modalImg = document.getElementById("modal-img");
const modalCategory = document.getElementById("modal-category");
const modalTitle = document.getElementById("modal-title");
const modalPrice = document.getElementById("modal-price");
const modalDescription = document.getElementById("modal-description");
const modalAction = document.getElementById("modal-action");
const modalCopyLinkBtn = document.getElementById("modal-copy-link");

// Ekran boyutuna göre ilk iki sıradaki ürün sayısını belirle (Mobil: 2, Masaüstü: 6)
function getInitialVisibleCount() {
    return window.innerWidth <= 768 ? 2 : 6;
}

// Durum değişkenleri
let products = [];
let activeCategory = "all";
let searchTerm = "";
let sortOrder = "default";
let currentModalUrl = SHOPIER_STORE_URL;
let visibleCount = getInitialVisibleCount();

// XSS koruması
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
    if (!Number.isFinite(amount) || amount <= 0) {
        return "Fiyat için Shopier'e göz at";
    }
    return new Intl.NumberFormat("tr-TR", {
        style: "currency",
        currency: "TRY",
        maximumFractionDigits: 2
    }).format(amount);
}

// Stok kontrolü
function isProductAvailable(stockStatus) {
    if (typeof stockStatus === "boolean") return stockStatus;
    if (typeof stockStatus === "number") return stockStatus > 0;

    const status = String(stockStatus ?? "").toLowerCase();
    return !["out_of_stock", "outofstock", "sold_out", "sold out", "false", "0", "stokta yok"].includes(status);
}

// Kategori etiketini Türkçeleştir
function getCategoryLabel(category) {
    const labels = {
        canta: "Çanta",
        aksesuar: "Aksesuar",
        taki: "Takı",
        diger: "Özel Tasarım"
    };
    return labels[category] || "El Yapımı";
}

// Yükleme sırasında Skeleton kartları göster
function renderSkeletons(count = getInitialVisibleCount()) {
    productList.innerHTML = Array.from({ length: count })
        .map(() => `
            <article class="product-card skeleton-card" aria-hidden="true">
                <div class="product-image skeleton-box"></div>
                <div class="product-info">
                    <div class="skeleton-line short"></div>
                    <div class="skeleton-line title"></div>
                    <div class="skeleton-line"></div>
                    <div class="product-footer">
                        <div class="skeleton-line price"></div>
                        <div class="skeleton-line btn"></div>
                    </div>
                </div>
            </article>
        `)
        .join("");
}

// Ürün detay modalını aç
function openProductModal(product) {
    const name = product.title || "İsimsiz Ürün";
    const description = product.description?.trim() || "El emeğiyle özenle hazırlanmış özgün Lumière tasarımı.";
    const image = getSafeUrl(product.image);
    const productUrl = getSafeUrl(product.url);
    const price = formatPrice(product.price);
    const available = isProductAvailable(product.stockStatus);

    currentModalUrl = productUrl;
    modalImg.src = image;
    modalImg.alt = name;
    modalCategory.textContent = getCategoryLabel(product.category);
    modalTitle.textContent = name;
    modalPrice.textContent = price;
    modalDescription.textContent = description;

    if (modalCopyLinkBtn) {
        modalCopyLinkBtn.textContent = "Ürün Bağlantısını Kopyala";
    }

    modalAction.innerHTML = available
        ? `<a href="${escapeHTML(productUrl)}" target="_blank" rel="noopener noreferrer" class="main-button modal-buy-btn">Shopier'de Güvenli Satın Al ↗</a>`
        : `<span class="sold-out">Bu parça şu an tükendi</span>`;

    productModal.classList.add("open");
    productModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

// Modalı kapat
function closeProductModal() {
    productModal.classList.remove("open");
    productModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

// Ürün kartı oluştur
function createProductCard(product, index) {
    const name = escapeHTML(product.title || "İsimsiz Ürün");
    const description = escapeHTML(product.description || "");
    const categoryLabel = escapeHTML(getCategoryLabel(product.category));
    const image = getSafeUrl(product.image);
    const productUrl = getSafeUrl(product.url);
    const price = formatPrice(product.price);
    const available = isProductAvailable(product.stockStatus);

    return `
        <article class="product-card" data-index="${index}">
            <div class="product-image quick-view-trigger" data-index="${index}" title="Detayları incele">
                <img
                    src="${image}"
                    alt="${name}"
                    loading="lazy"
                    onerror="this.style.display='none'"
                >
                <span class="quick-view-badge">Detayları Gör</span>
            </div>

            <div class="product-info">
                <span class="product-category">${categoryLabel}</span>

                <h3 class="product-name quick-view-trigger" data-index="${index}">${name}</h3>

                <p class="product-description">${description}</p>

                <div class="product-footer">
                    <span class="product-price">${escapeHTML(price)}</span>

                    <div class="card-actions">
                        <button
                            type="button"
                            class="detail-button quick-view-trigger"
                            data-index="${index}"
                        >Detay</button>

                        ${
                            available
                                ? `<a
                                    href="${escapeHTML(productUrl)}"
                                    class="buy-button"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >Shopier'de Al ↗</a>`
                                : `<span class="sold-out">Tükendi</span>`
                        }
                    </div>
                </div>
            </div>
        </article>
    `;
}

// Ürünleri filtrele, sırala ve ekrana bas
function renderProducts() {
    let filteredProducts = [...products];

    if (activeCategory !== "all") {
        filteredProducts = filteredProducts.filter(
            product => product.category === activeCategory
        );
    }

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

    if (sortOrder === "price-asc") {
        filteredProducts.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortOrder === "price-desc") {
        filteredProducts.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }

    if (filteredProducts.length === 0) {
        productList.innerHTML = `
            <p class="empty-message">
                Aradığın kriterlere uygun bir model bulamadık. Filtreleri sıfırlamayı deneyebilirsin.
            </p>
        `;
        if (loadMoreContainer) loadMoreContainer.style.display = "none";
        return;
    }

    const initialLimit = getInitialVisibleCount();
    const visibleProducts = filteredProducts.slice(0, visibleCount);
    const remainingCount = filteredProducts.length - visibleProducts.length;

    productList.innerHTML = visibleProducts
        .map((product, index) => createProductCard(product, index))
        .join("");

    // Devamını Görüntüle / Daha Az Göster butonunu yönet
    if (loadMoreContainer && loadMoreBtn) {
        if (filteredProducts.length > initialLimit) {
            loadMoreContainer.style.display = "flex";
            loadMoreBtn.textContent = remainingCount > 0
                ? `Devamını Görüntüle (+${remainingCount})`
                : "Daha Az Göster";
        } else {
            loadMoreContainer.style.display = "none";
        }
    }

    // Görsel, başlık veya Detay butonuna tıklanınca modalı aç
    document.querySelectorAll(".quick-view-trigger").forEach(el => {
        el.addEventListener("click", () => {
            const idx = Number(el.dataset.index);
            if (visibleProducts[idx]) {
                openProductModal(visibleProducts[idx]);
            }
        });
    });
}

// Shopier API üzerinden ürünleri yükle
async function loadProducts() {
    renderSkeletons();

    try {
        const response = await fetch("/api/products");
        if (!response.ok) throw new Error("Ürünler yüklenemedi.");

        const data = await response.json();
        products = Array.isArray(data)
            ? data
            : Array.isArray(data.products)
                ? data.products
                : [];

        visibleCount = getInitialVisibleCount();
        renderProducts();
    } catch (error) {
        console.error("Ürün yükleme hatası:", error);
        productList.innerHTML = `
            <p class="error-message">
                Koleksiyon şu an yüklenemiyor. Dilersen tüm ürünlere doğrudan
                <a href="${SHOPIER_STORE_URL}" target="_blank" rel="noopener noreferrer" class="text-link">Shopier mağazamızdan</a> ulaşabilirsin.
            </p>
        `;
    }
}

// Olay dinleyicileri
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(item => item.classList.remove("active"));
        button.classList.add("active");
        activeCategory = button.dataset.filter;
        visibleCount = getInitialVisibleCount();
        renderProducts();
    });
});

if (searchInput) {
    searchInput.addEventListener("input", () => {
        searchTerm = searchInput.value.trim().toLocaleLowerCase("tr-TR");
        visibleCount = getInitialVisibleCount();
        renderProducts();
    });
}

if (sortSelect) {
    sortSelect.addEventListener("change", () => {
        sortOrder = sortSelect.value;
        visibleCount = getInitialVisibleCount();
        renderProducts();
    });
}

if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", () => {
        const step = getInitialVisibleCount();
        const totalFiltered = products.filter(product => {
            const matchesCategory = activeCategory === "all" || product.category === activeCategory;
            const searchableText = `${product.title || ""} ${product.description || ""} ${product.category || ""}`.toLocaleLowerCase("tr-TR");
            const matchesSearch = !searchTerm || searchableText.includes(searchTerm);
            return matchesCategory && matchesSearch;
        }).length;

        if (visibleCount >= totalFiltered) {
            visibleCount = step;
            renderProducts();
            document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
        } else {
            visibleCount += step;
            renderProducts();
        }
    });
}

if (modalClose) {
    modalClose.addEventListener("click", closeProductModal);
}

if (productModal) {
    productModal.addEventListener("click", (e) => {
        if (e.target === productModal) closeProductModal();
    });
}

if (modalCopyLinkBtn) {
    modalCopyLinkBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(currentModalUrl);
            modalCopyLinkBtn.textContent = "Bağlantı Kopyalandı ✓";
            setTimeout(() => {
                modalCopyLinkBtn.textContent = "Ürün Bağlantısını Kopyala";
            }, 2200);
        } catch {
            modalCopyLinkBtn.textContent = "Kopyalanamadı";
        }
    });
}

window.addEventListener("scroll", () => {
    if (backToTopBtn) {
        backToTopBtn.classList.toggle("visible", window.scrollY > 450);
    }
});

if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && productModal.classList.contains("open")) {
        closeProductModal();
    }
});

// Başlat
loadProducts();