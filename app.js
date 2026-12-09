(function () {
  const BIO = window.ATLAS_BIO;
  let currentLang = localStorage.getItem("soussara_lang") || "fr";
  let cart = JSON.parse(localStorage.getItem("soussara_cart") || "[]");
  let wishlist = JSON.parse(localStorage.getItem("soussara_wish") || "[]");

  const t = (key) => (BIO.i18n[currentLang] && BIO.i18n[currentLang][key]) || BIO.i18n.fr[key] || key;
  const pName = (p) => (currentLang === "ar" ? p.name_ar : p.name_fr);
  const pCat = (p) => (currentLang === "ar" ? p.cat_ar : p.cat_fr);
  const pDesc = (p) => (currentLang === "ar" ? p.desc_ar : p.desc_fr);
  const pBen = (p) => (currentLang === "ar" ? p.benefits_ar : p.benefits_fr);
  const pBadge = (p) => (currentLang === "ar" ? p.badge_ar : p.badge_fr);

  function showToast(msg) {
    const el = document.getElementById("bioToast");
    const txt = document.getElementById("bioToastText");
    if (!el || !txt) return;
    txt.textContent = msg;
    el.classList.add("show");
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function saveState() {
    localStorage.setItem("soussara_cart", JSON.stringify(cart));
    localStorage.setItem("soussara_wish", JSON.stringify(wishlist));
    renderCartDrawer();
    renderWishlistDrawer();
  }

  window.addToCart = function (productId, sizeIndex = 0, qty = 1) {
    const p = BIO.products.find((x) => x.id === productId);
    if (!p) return;
    const sz = p.sizes[sizeIndex] || p.sizes[0];
    const unitPrice = Math.round(p.price * sz.mult);
    const key = `${p.id}-${sz.label}`;
    const existing = cart.find((c) => c.key === key);
    if (existing) existing.qty += qty;
    else cart.push({ key, id: p.id, sizeLabel: sz.label, unitPrice, qty });
    saveState();
    if (window.bounceCartBtn) window.bounceCartBtn();
    showToast(currentLang === "ar" ? `تمت إضافة "${pName(p)}" إلى السلة` : `"${pName(p)}" ajouté au panier`);
  };

  window.toggleWish = function (productId) {
    const idx = wishlist.indexOf(productId);
    if (idx > -1) wishlist.splice(idx, 1);
    else wishlist.push(productId);
    saveState();
    renderPageContent();
  };

  function renderCartDrawer() {
    const container = document.getElementById("cartItemsContainer");
    const badge = document.getElementById("cartCountBadge");
    const subEl = document.getElementById("cartSubtotalEl");
    const freeBar = document.getElementById("freeShipBar");
    const freeMsg = document.getElementById("freeShipMsg");
    if (!container) return;

    const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
    if (badge) badge.textContent = totalQty;
    if (subEl) subEl.textContent = `${subtotal} DH`;

    if (freeBar && freeMsg) {
      const pct = Math.min(100, Math.round((subtotal / 350) * 100));
      freeBar.style.width = `${pct}%`;
      if (subtotal >= 350) {
        freeMsg.innerHTML = `<span class="text-success"><i class="bi bi-truck me-1"></i>${t("cart_free_ship")}</span>`;
      } else {
        const rem = 350 - subtotal;
        freeMsg.textContent = currentLang === "ar" ? `أضف ${rem} درهم للحصول على توصيل مجاني` : `Plus que ${rem} DH pour la livraison gratuite !`;
      }
    }

    if (!cart.length) {
      container.innerHTML = `<p class="text-muted-bio small py-4 text-center">${t("cart_empty")}</p>`;
      return;
    }

    container.innerHTML = cart
      .map((item) => {
        const p = BIO.products.find((x) => x.id === item.id);
        const title = item.customTitle || (p ? pName(p) : "Coffret");
        const img = item.customImage || (p ? p.image : "images/prod-8.jpg");
        return `
          <div class="d-flex gap-3 align-items-center border-bottom pb-3">
            <img src="${img}" alt="${title}" style="width:62px;height:62px;object-fit:cover;border-radius:10px;background:#1c2b22;" onerror="this.style.opacity='0.3'" />
            <div class="flex-grow-1">
              <div class="fw-bold small">${title}</div>
              <div class="xsmall text-muted-bio">${item.sizeLabel} • ${item.unitPrice} DH</div>
              <div class="d-flex align-items-center gap-2 mt-1">
                <button class="btn btn-sm btn-outline-secondary py-0 px-2 cart-qty-btn" data-key="${item.key}" data-delta="-1">-</button>
                <span class="small fw-bold">${item.qty}</span>
                <button class="btn btn-sm btn-outline-secondary py-0 px-2 cart-qty-btn" data-key="${item.key}" data-delta="1">+</button>
                <button class="btn btn-sm text-danger ms-auto p-0 cart-del-btn" data-key="${item.key}"><i class="bi bi-trash"></i></button>
              </div>
            </div>
          </div>`;
      })
      .join("");

    container.querySelectorAll(".cart-qty-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const it = cart.find((x) => x.key === b.dataset.key);
        if (!it) return;
        it.qty += Number(b.dataset.delta);
        if (it.qty <= 0) cart = cart.filter((x) => x.key !== it.key);
        saveState();
      });
    });

    container.querySelectorAll(".cart-del-btn").forEach((b) => {
      b.addEventListener("click", () => {
        cart = cart.filter((x) => x.key !== b.dataset.key);
        saveState();
      });
    });
  }

  function renderWishlistDrawer() {
    const container = document.getElementById("wishlistContainer");
    const badge = document.getElementById("wishBadge");
    if (badge) badge.textContent = wishlist.length;
    if (!container) return;
    if (!wishlist.length) {
      container.innerHTML = `<p class="text-muted-bio small py-4 text-center">${t("wish_empty")}</p>`;
      return;
    }
    container.innerHTML = wishlist
      .map((id) => {
        const p = BIO.products.find((x) => x.id === id);
        if (!p) return "";
        return `
          <div class="d-flex gap-3 align-items-center border-bottom pb-3">
            <a href="produit.html?id=${p.id}"><img src="${p.image}" alt="${pName(p)}" style="width:58px;height:58px;object-fit:cover;border-radius:10px;background:#1c2b22;" /></a>
            <div class="flex-grow-1">
              <a href="produit.html?id=${p.id}" class="fw-bold small text-decoration-none text-forest d-block">${pName(p)}</a>
              <div class="xsmall text-amber fw-bold">${p.price} DH</div>
              <button class="btn btn-forest btn-sm py-1 px-2 mt-1 xsmall" onclick="addToCart(${p.id})">${t("add_cart")}</button>
            </div>
            <button class="btn btn-sm text-danger" onclick="toggleWish(${p.id})"><i class="bi bi-x-lg"></i></button>
          </div>`;
      })
      .join("");
  }

  function productCardHTML(p, colClass = "col-md-6 col-lg-3") {
    const isWished = wishlist.includes(p.id);
    return `
      <div class="${colClass} bio-reveal-item">
        <div class="product-card">
          <div class="product-img-box">
            <span class="product-badge-top">${pBadge(p)}</span>
            <button type="button" class="wishlist-float-btn ${isWished ? "active" : ""}" onclick="event.preventDefault(); toggleWish(${p.id});">
              <i class="bi ${isWished ? "bi-heart-fill" : "bi-heart"}"></i>
            </button>
            <a href="produit.html?id=${p.id}" class="d-block w-100 h-100">
              <img src="${p.image}" alt="${pName(p)}" onerror="bioImgFallback(this, '${p.image}')" />
            </a>
          </div>
          <div class="p-3 d-flex flex-column justify-content-between flex-grow-1">
            <div>
              <div class="d-flex justify-content-between xsmall mb-1">
                <span class="text-amber fw-bold text-uppercase">${pCat(p)}</span>
                <span class="text-warning fw-bold">★ ${p.rating}</span>
              </div>
              <a href="produit.html?id=${p.id}" class="h6 fw-bold mb-1 d-block text-decoration-none text-forest">${pName(p)}</a>
              <p class="xsmall text-muted-bio mb-2">${pDesc(p).slice(0, 68)}...</p>
            </div>
            <div class="pt-2 border-top d-flex justify-content-between align-items-center gap-2">
              <span class="fw-bold text-forest">${p.price} DH</span>
              <div class="d-flex gap-1">
                <a href="produit.html?id=${p.id}" class="btn btn-outline-forest btn-sm px-2 py-1 xsmall">${t("view_page")}</a>
                <button type="button" class="btn btn-forest btn-sm px-3 py-1 xsmall" onclick="addToCart(${p.id})">+ ${t("cart_label")}</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function articleCardHTML(a, colClass) {
    const title = currentLang === "ar" ? a.title_ar : a.title_fr;
    const cat = currentLang === "ar" ? a.cat_ar : a.cat_fr;
    const exc = currentLang === "ar" ? a.excerpt_ar : a.excerpt_fr;
    return `
      <div class="${colClass} bio-reveal-item">
        <a href="article.html?id=${a.id}" class="luxury-card overflow-hidden h-100 d-flex flex-column text-decoration-none text-forest">
          <div class="article-img-box">
            <img src="${a.image}" alt="${title}" onerror="bioImgFallback(this, '${a.image}')" />
          </div>
          <div class="p-4 d-flex flex-column justify-content-between flex-grow-1">
            <div>
              <div class="d-flex justify-content-between xsmall text-amber fw-bold mb-2">
                <span>${cat}</span><span>${a.read}</span>
              </div>
              <h3 class="h5 fw-bold mb-2">${title}</h3>
              <p class="small text-muted-bio mb-3">${exc}</p>
            </div>
            <span class="xsmall fw-bold text-forest">${currentLang === "ar" ? "اقرأ المقال كاملاً ←" : "Lire l'article complet →"}</span>
          </div>
        </a>
      </div>`;
  }

  /* =========================================================
     DEDICATED PRODUCT DETAIL PAGE (produit.html?id=X)
     ========================================================= */
  function renderProductDetailPage() {
    const root = document.getElementById("pdpRoot");
    if (!root) return;
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id")) || 1;
    const p = BIO.products.find((x) => x.id === id) || BIO.products[0];

    document.title = `${pName(p)} | Soussara®`;
    document.getElementById("pdpBreadName").textContent = pName(p);
    document.getElementById("pdpCat").textContent = pCat(p);
    document.getElementById("pdpBadge").textContent = pBadge(p);
    document.getElementById("pdpTitle").textContent = pName(p);
    document.getElementById("pdpRating").textContent = `★ ${p.rating} (${p.reviewsCount} ${currentLang === "ar" ? "تقييم" : "avis"})`;
    document.getElementById("pdpDesc").textContent = pDesc(p);
    document.getElementById("pdpBenefits").textContent = pBen(p);
    document.getElementById("pdpRitual").textContent = currentLang === "ar" ? p.ritual_ar : p.ritual_fr;
    document.getElementById("pdpInci").textContent = currentLang === "ar" ? p.inci_ar : p.inci_fr;

    // 6-Photo Gallery Setup
    let activeImgIdx = 0;
    const mainStage = document.getElementById("pdpMainStage");
    const thumbsRow = document.getElementById("pdpThumbs");

    const drawMainPhoto = () => {
      const src = p.gallery[activeImgIdx];
      const lbl = p.galleryLabels[activeImgIdx] || `Photo ${activeImgIdx + 1}`;
      mainStage.innerHTML = `
        <span class="product-badge-top">${activeImgIdx + 1} / 6 • ${lbl}</span>
        <img src="${src}" alt="${pName(p)} - ${lbl}" onerror="bioImgFallback(this, '${src} (${lbl})')" />
        <button type="button" class="pdp-nav-arrow prev" id="pdpPrevImg"><i class="bi bi-chevron-left"></i></button>
        <button type="button" class="pdp-nav-arrow next" id="pdpNextImg"><i class="bi bi-chevron-right"></i></button>
      `;
      mainStage.querySelector("#pdpPrevImg").onclick = (e) => { e.stopPropagation(); activeImgIdx = (activeImgIdx + 5) % 6; drawMainPhoto(); highlightThumb(); };
      mainStage.querySelector("#pdpNextImg").onclick = (e) => { e.stopPropagation(); activeImgIdx = (activeImgIdx + 1) % 6; drawMainPhoto(); highlightThumb(); };
      mainStage.onclick = () => {
        const lbImg = document.getElementById("pdpLightboxImg");
        if (lbImg) {
          lbImg.src = src;
          new bootstrap.Modal(document.getElementById("pdpLightboxModal")).show();
        }
      };
    };

    const highlightThumb = () => {
      thumbsRow.querySelectorAll(".pdp-thumb").forEach((th, idx) => th.classList.toggle("active", idx === activeImgIdx));
    };

    thumbsRow.innerHTML = p.gallery
      .map((src, idx) => `
        <div class="pdp-thumb ${idx === 0 ? "active" : ""}" data-idx="${idx}" title="${p.galleryLabels[idx]}">
          <img src="${src}" alt="${p.galleryLabels[idx]}" onerror="bioImgFallback(this, '${idx + 1}')" />
        </div>`)
      .join("");

    thumbsRow.querySelectorAll(".pdp-thumb").forEach((th) => {
      th.onclick = () => {
        activeImgIdx = Number(th.dataset.idx);
        drawMainPhoto();
        highlightThumb();
      };
    });
    drawMainPhoto();

    // Size Pills & Qty
    let selectedSizeIdx = 0;
    let qty = 1;
    const sizeWrap = document.getElementById("pdpSizes");
    const priceEl = document.getElementById("pdpPrice");
    const stickyPrice = document.getElementById("stickyPrice");
    const stickyTitle = document.getElementById("stickyTitle");

    const refreshPrice = () => {
      const sz = p.sizes[selectedSizeIdx];
      const unitP = Math.round(p.price * sz.mult);
      priceEl.textContent = `${unitP} DH`;
      if (stickyPrice) stickyPrice.textContent = `${unitP} DH`;
      if (stickyTitle) stickyTitle.textContent = `${pName(p)} (${sz.label})`;
    };

    sizeWrap.innerHTML = p.sizes
      .map((s, idx) => `<button type="button" class="size-pill-btn ${idx === 0 ? "active" : ""}" data-sidx="${idx}">${s.label}</button>`)
      .join("");
    sizeWrap.querySelectorAll(".size-pill-btn").forEach((b) => {
      b.onclick = () => {
        sizeWrap.querySelectorAll(".size-pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        selectedSizeIdx = Number(b.dataset.sidx);
        refreshPrice();
      };
    });
    refreshPrice();

    const qtyDisplay = document.getElementById("pdpQtyVal");
    document.getElementById("pdpQtyMinus").onclick = () => { if (qty > 1) { qty--; qtyDisplay.textContent = qty; } };
    document.getElementById("pdpQtyPlus").onclick = () => { qty++; qtyDisplay.textContent = qty; };

    document.getElementById("pdpAddBtn").onclick = () => addToCart(p.id, selectedSizeIdx, qty);
    document.getElementById("stickyAddBtn").onclick = () => addToCart(p.id, selectedSizeIdx, qty);
    document.getElementById("pdpBuyNowBtn").onclick = () => {
      addToCart(p.id, selectedSizeIdx, qty);
      window.location.href = "commande.html";
    };

    // Reviews
    const revKey = `soussara_reviews_${p.id}`;
    const renderReviews = () => {
      const userRevs = JSON.parse(localStorage.getItem(revKey) || "[]");
      const allRevs = [...userRevs, ...(p.reviews || [])];
      document.getElementById("pdpReviewsList").innerHTML = allRevs
        .map((r) => `
          <div class="p-3 border rounded-3 mb-2 bg-white">
            <div class="d-flex justify-content-between small fw-bold"><span>${r.user}</span><span class="text-warning">${"★".repeat(r.stars)}</span></div>
            <p class="small text-muted-bio mb-0 mt-1">${r.text}</p>
          </div>`)
        .join("");
    };
    renderReviews();

    document.getElementById("pdpReviewForm").onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("revUser").value.trim();
      const txt = document.getElementById("revText").value.trim();
      const stars = Number(document.getElementById("revStars").value);
      if (!name || !txt) return;
      const saved = JSON.parse(localStorage.getItem(revKey) || "[]");
      saved.unshift({ user: name, stars, text: txt });
      localStorage.setItem(revKey, JSON.stringify(saved));
      e.target.reset();
      renderReviews();
      showToast(currentLang === "ar" ? "شكراً! تم نشر تقييمك." : "Merci ! Votre avis a été publié.");
    };

    // Track Recently Viewed + Other Products at Bottom
    let recentIds = JSON.parse(localStorage.getItem("soussara_recent") || "[]").filter((x) => x !== p.id);
    recentIds.unshift(p.id);
    recentIds = recentIds.slice(0, 4);
    localStorage.setItem("soussara_recent", JSON.stringify(recentIds));

    const otherProducts = BIO.products.filter((x) => x.id !== p.id).slice(0, 4);
    document.getElementById("pdpOtherProducts").innerHTML = otherProducts.map((op) => productCardHTML(op, "col-md-6 col-lg-3")).join("");

    const recentProds = recentIds.filter((rid) => rid !== p.id).map((rid) => BIO.products.find((x) => x.id === rid)).filter(Boolean);
    const recentWrap = document.getElementById("pdpRecentWrap");
    if (recentProds.length) {
      recentWrap.classList.remove("d-none");
      document.getElementById("pdpRecentGrid").innerHTML = recentProds.map((rp) => productCardHTML(rp, "col-md-6 col-lg-3")).join("");
    }

    // Sticky Bottom Bar on Scroll
    const stickyBar = document.getElementById("pdpStickyBar");
    window.addEventListener("scroll", () => {
      stickyBar.classList.toggle("show", window.scrollY > 450);
    });
  }

  /* =========================================================
     DEDICATED ARTICLE DETAIL PAGE (article.html?id=X)
     ========================================================= */
  function renderArticleDetailPage() {
    const root = document.getElementById("articlePageRoot");
    if (!root) return;
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id")) || 1;
    const a = BIO.articles.find((x) => x.id === id) || BIO.articles[0];

    const title = currentLang === "ar" ? a.title_ar : a.title_fr;
    const cat = currentLang === "ar" ? a.cat_ar : a.cat_fr;
    const author = currentLang === "ar" ? a.author_ar : a.author_fr;
    const secs = currentLang === "ar" ? a.sections_ar : a.sections_fr;

    document.title = `${title} | Soussara® Journal`;
    document.getElementById("artBreadTitle").textContent = title;
    document.getElementById("artCatBadge").textContent = `${cat} • ${a.read}`;
    document.getElementById("artTitle").textContent = title;
    document.getElementById("artAuthorMeta").textContent = `${author} — ${a.date}`;
    document.getElementById("artCoverBox").innerHTML = `<img src="${a.image}" alt="${title}" onerror="bioImgFallback(this, '${a.image}')" />`;

    document.getElementById("artBodyProse").innerHTML = secs
      .map((s) => {
        if (s.tip) return `<div class="article-callout fw-semibold small">${s.tip}</div>`;
        return `<h2>${s.h}</h2><p>${s.p}</p>`;
      })
      .join("");

    // Products mentioned in this article
    const relProds = (a.relatedProductIds || [1, 2]).map((pid) => BIO.products.find((p) => p.id === pid)).filter(Boolean);
    document.getElementById("artMentionedProducts").innerHTML = relProds.map((p) => productCardHTML(p, "col-md-6")).join("");

    // Other articles
    const otherArts = BIO.articles.filter((x) => x.id !== a.id).slice(0, 3);
    document.getElementById("artRelatedGrid").innerHTML = otherArts.map((oa) => articleCardHTML(oa, "col-lg-4")).join("");

    document.getElementById("copyArtLinkBtn").onclick = () => {
      navigator.clipboard?.writeText(window.location.href);
      showToast(currentLang === "ar" ? "تم نسخ رابط المقال!" : "Lien de l'article copié !");
    };
  }

  /* =========================================================
     ALL PAGES DISPATCHER
     ========================================================= */
  function renderPageContent() {
    const spotlight = document.getElementById("heroSpotlight");
    if (spotlight) {
      const p1 = BIO.products[1];
      spotlight.innerHTML = `
        <div class="d-flex align-items-center gap-3">
          <a href="produit.html?id=${p1.id}"><img src="${p1.image}" alt="${pName(p1)}" style="width:60px;height:60px;border-radius:12px;object-fit:cover;background:#1c2b22;" /></a>
          <div class="flex-grow-1">
            <span class="xsmall text-amber fw-bold text-uppercase">${t("hero_spotlight_tag")}</span>
            <a href="produit.html?id=${p1.id}" class="fw-bold small text-forest d-block text-decoration-none">${pName(p1)}</a>
            <div class="xsmall text-muted-bio">${p1.price} DH</div>
          </div>
          <button class="btn btn-forest btn-sm px-3 xsmall" onclick="addToCart(${p1.id})">${t("hero_quick_add")}</button>
        </div>`;
    }

    const homeProdGrid = document.getElementById("homeProductsGrid");
    if (homeProdGrid) homeProdGrid.innerHTML = BIO.products.slice(0, 4).map((p) => productCardHTML(p)).join("");

    const homeArtGrid = document.getElementById("homeJournalGrid");
    if (homeArtGrid) homeArtGrid.innerHTML = BIO.articles.slice(0, 3).map((a) => articleCardHTML(a, "col-lg-4")).join("");

    const allArtGrid = document.getElementById("allJournalGrid");
    if (allArtGrid) allArtGrid.innerHTML = BIO.articles.map((a) => articleCardHTML(a, "col-md-6")).join("");

    // Bundle Builder
    const b1 = document.getElementById("bundleStep1"), b2 = document.getElementById("bundleStep2"), b3 = document.getElementById("bundleStep3");
    if (b1 && b2 && b3) {
      const s1 = BIO.products.filter((p) => [3, 4, 5].includes(p.id));
      const s2 = BIO.products.filter((p) => [1, 2].includes(p.id));
      const s3 = BIO.products.filter((p) => [6, 7].includes(p.id));
      const fill = (sel, arr) => { const old = sel.value; sel.innerHTML = arr.map((p) => `<option value="${p.id}">${pName(p)} (${p.price} DH)</option>`).join(""); if (old) sel.value = old; };
      fill(b1, s1); fill(b2, s2); fill(b3, s3);

      const calcB = () => {
        const pA = BIO.products.find((x) => x.id === Number(b1.value));
        const pB = BIO.products.find((x) => x.id === Number(b2.value));
        const pC = BIO.products.find((x) => x.id === Number(b3.value));
        const raw = pA.price + pB.price + pC.price;
        const fin = Math.round(raw * 0.85);
        document.getElementById("bundleOldPrice").textContent = `${raw} DH`;
        document.getElementById("bundleNewPrice").textContent = `${fin} DH`;
        document.getElementById("addBundleBtn").onclick = () => {
          const title = currentLang === "ar" ? `باقة: ${pName(pA)} + ${pName(pB)} + ${pName(pC)}` : `Coffret: ${pName(pA)} + ${pName(pB)} + ${pName(pC)}`;
          cart.push({ key: `bundle-${pA.id}-${pB.id}-${pC.id}`, id: 8, customTitle: title, customImage: "images/prod-8.jpg", sizeLabel: "-15%", unitPrice: fin, qty: 1 });
          saveState();
          if (window.bounceCartBtn) window.bounceCartBtn();
          showToast(currentLang === "ar" ? "تمت إضافة الباقة بخصم 15%" : "Coffret -15% ajouté au panier !");
        };
      };
      [b1, b2, b3].forEach((s) => s.onchange = calcB);
      calcB();
    }

    if (document.getElementById("shopCatalogGrid")) window.applyShopFilters();
    if (document.getElementById("checkoutRoot")) { window.renderCheckoutSummary(); window.renderOrderTracker(); }
    renderProductDetailPage();
    renderArticleDetailPage();
  }

  /* SHOP FILTERS */
  if (document.getElementById("shopCatalogGrid")) {
    const catBtns = document.querySelectorAll("#shopCatTabs button");
    const skinSel = document.getElementById("shopSkinFilter");
    const priceRng = document.getElementById("shopPriceRange");
    const priceLbl = document.getElementById("shopPriceVal");
    const sortSel = document.getElementById("shopSort");
    const searchEl = document.getElementById("shopSearch");
    let activeCat = new URLSearchParams(window.location.search).get("cat") || "all";

    window.applyShopFilters = function () {
      const q = (searchEl ? searchEl.value : "").trim().toLowerCase();
      const skin = skinSel ? skinSel.value : "all";
      const maxP = priceRng ? Number(priceRng.value) : 600;
      if (priceLbl) priceLbl.textContent = `${maxP} DH`;

      let list = BIO.products.filter((p) => {
        const okCat = activeCat === "all" || p.category === activeCat;
        const okSkin = skin === "all" || p.skin === skin;
        const okP = p.price <= maxP;
        const okQ = !q || p.name_fr.toLowerCase().includes(q) || p.name_ar.includes(q) || p.desc_fr.toLowerCase().includes(q);
        return okCat && okSkin && okP && okQ;
      });
      if (sortSel) {
        if (sortSel.value === "asc") list.sort((a, b) => a.price - b.price);
        if (sortSel.value === "desc") list.sort((a, b) => b.price - a.price);
      }
      document.getElementById("shopResultCount").textContent = currentLang === "ar" ? `${list.length} منتجات` : `${list.length} soins trouvés`;
      document.getElementById("shopCatalogGrid").innerHTML = list.length
        ? list.map((p) => productCardHTML(p, "col-md-6 col-lg-4")).join("")
        : `<div class="col-12 text-center py-5 text-muted-bio">${currentLang === "ar" ? "لا توجد منتجات مطابقة." : "Aucun soin ne correspond aux filtres."}</div>`;
    };

    catBtns.forEach((b) => {
      b.addEventListener("click", () => {
        catBtns.forEach((x) => { x.classList.remove("btn-forest", "active"); x.classList.add("btn-outline-forest"); });
        b.classList.remove("btn-outline-forest"); b.classList.add("btn-forest", "active");
        activeCat = b.dataset.cat; window.applyShopFilters();
      });
    });
    [skinSel, priceRng, sortSel, searchEl].forEach((el) => { if (el) { el.addEventListener("input", window.applyShopFilters); el.addEventListener("change", window.applyShopFilters); } });
  }

  /* SKIN QUIZ */
  const quizBtn = document.getElementById("runQuizBtn");
  if (quizBtn) {
    quizBtn.addEventListener("click", () => {
      const skin = document.getElementById("qSkin").value;
      const goal = document.getElementById("qGoal").value;
      const ids = goal === "antiage" ? [3, 2, 6] : skin === "oily" ? [3, 4, 1] : [5, 3, 1];
      const recs = ids.map((id) => BIO.products.find((p) => p.id === id));
      document.getElementById("quizResultBox").classList.remove("d-none");
      document.getElementById("quizCardsRow").innerHTML = recs.map((p) => productCardHTML(p, "col-md-4")).join("");
      document.getElementById("quizAddAllBtn").onclick = () => recs.forEach((p) => addToCart(p.id, 0, 1));
    });
  }

  /* CHECKOUT COD */
  if (document.getElementById("checkoutRoot")) {
    let discountPct = 0;
    const citySel = document.getElementById("codCity");
    window.renderCheckoutSummary = function () {
      const subtotal = cart.reduce((a, b) => a + b.unitPrice * b.qty, 0);
      const discAmt = Math.round(subtotal * discountPct);
      const afterDisc = subtotal - discAmt;
      const cityFee = afterDisc >= 350 || afterDisc === 0 ? 0 : (BIO.shippingFees[citySel.value] || 30);
      document.getElementById("coSubtotal").textContent = `${subtotal} DH`;
      document.getElementById("coDiscount").textContent = `-${discAmt} DH`;
      document.getElementById("coShipping").textContent = cityFee === 0 && afterDisc > 0 ? (currentLang === "ar" ? "مجاني" : "Gratuit") : `${cityFee} DH`;
      document.getElementById("coTotal").textContent = `${afterDisc + cityFee} DH`;
      document.getElementById("coCartLines").innerHTML = cart.length
        ? cart.map((c) => { const p = BIO.products.find((x) => x.id === c.id); return `<div class="d-flex justify-content-between small border-bottom py-2"><span>${c.qty}x ${c.customTitle || pName(p)} (${c.sizeLabel})</span><strong>${c.unitPrice * c.qty} DH</strong></div>`; }).join("")
        : `<p class="small text-muted-bio">${t("cart_empty")}</p>`;
    };
    document.getElementById("applyPromoBtn")?.addEventListener("click", () => {
      if (document.getElementById("promoInput").value.trim().toUpperCase() === "SOUSS10") { discountPct = 0.1; showToast("Code SOUSS10 (-10%) appliqué !"); }
      else { discountPct = 0; showToast("Code invalide (essayez SOUSS10)"); }
      window.renderCheckoutSummary();
    });
    citySel?.addEventListener("change", window.renderCheckoutSummary);
    document.getElementById("codCheckoutForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!cart.length) { showToast(t("cart_empty")); return; }
      const orderId = "SRS-" + Math.floor(10000 + Math.random() * 90000);
      const obj = {
        orderId, name: document.getElementById("codName").value.trim(), phone: document.getElementById("codPhone").value.trim(),
        city: citySel.value, address: document.getElementById("codAddress").value.trim(), total: document.getElementById("coTotal").textContent,
        status_fr: "Confirmée — Préparation", status_ar: "مؤكدة — قيد التجهيز", date: new Date().toISOString().slice(0, 10)
      };
      const orders = JSON.parse(localStorage.getItem("soussara_orders") || "[]");
      orders.unshift(obj);
      localStorage.setItem("soussara_orders", JSON.stringify(orders));
      cart = []; saveState(); window.renderCheckoutSummary(); window.renderOrderTracker();
      document.getElementById("invoiceCard").classList.remove("d-none");
      document.getElementById("invId").textContent = obj.orderId;
      document.getElementById("invClient").textContent = `${obj.name} — ${obj.phone}`;
      document.getElementById("invCity").textContent = `${obj.city} (${obj.address})`;
      document.getElementById("invTotal").textContent = obj.total;
      e.target.reset();
    });
    window.renderOrderTracker = function () {
      const orders = JSON.parse(localStorage.getItem("soussara_orders") || "[]");
      document.getElementById("ordersHistoryList").innerHTML = orders.length
        ? orders.map((o) => `<div class="p-3 border rounded-3 mb-2 d-flex justify-content-between align-items-center flex-wrap gap-2"><div><code>${o.orderId}</code> • <strong>${o.name}</strong> (${o.city})<div class="xsmall text-muted-bio">${o.date} • ${o.total}</div></div><span class="badge bg-success-subtle text-success px-3 py-2">${currentLang === "ar" ? o.status_ar : o.status_fr}</span></div>`).join("")
        : `<p class="small text-muted-bio mb-0">${currentLang === "ar" ? "لا توجد طلبات مسجلة بعد." : "Aucune commande enregistrée."}</p>`;
    };
  }

  /* LANGUAGE SWITCHER */
  window.applyLanguage = function (lang) {
    currentLang = lang;
    localStorage.setItem("soussara_lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    const btn = document.getElementById("langToggleBtn");
    if (btn) btn.textContent = lang === "ar" ? "FR (Français)" : "العربية (AR)";
    saveState();
    renderPageContent();
  };

  document.addEventListener("click", (e) => {
    if (e.target && e.target.id === "langToggleBtn") window.applyLanguage(currentLang === "fr" ? "ar" : "fr");
  });

  window.applyLanguage(currentLang);
})();
