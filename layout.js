(function () {
  const path = window.location.pathname.split("/").pop() || "index.html";
  const isAct = (p) => (p === "index.html" && (path === "" || path === "index.html")) || path.includes(p.replace(".html", "")) ? "active" : "";

  const headerMount = document.getElementById("bioHeader");
  const footerMount = document.getElementById("bioFooter");

  if (headerMount) {
    headerMount.innerHTML = `
      <div id="bioProgress" class="bio-progress no-print"></div>
      <div class="promo-ribbon no-print text-center"><div class="container"><span data-i18n="ribbon"></span></div></div>

      <header class="split-header no-print">
        <nav class="navbar navbar-expand-lg py-2">
          <div class="container align-items-center">
            <button class="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#bioNav" aria-label="Menu">
              <span class="navbar-toggler-icon"></span>
            </button>
            <a class="navbar-brand mx-auto d-lg-none" href="index.html"><span class="brand-wordmark">SOUSSARA®</span></a>

            <div class="collapse navbar-collapse" id="bioNav">
              <ul class="navbar-nav me-auto gap-lg-1">
                <li class="nav-item"><a class="nav-link ${isAct("index.html")}" href="index.html" data-i18n="nav_home"></a></li>
                <li class="nav-item"><a class="nav-link ${isAct("boutique.html")}" href="boutique.html" data-i18n="nav_shop"></a></li>
                <li class="nav-item"><a class="nav-link ${isAct("coffrets.html")}" href="coffrets.html" data-i18n="nav_bundles"></a></li>
                <li class="nav-item"><a class="nav-link ${isAct("journal.html")}" href="journal.html" data-i18n="nav_journal"></a></li>
                <li class="nav-item"><a class="nav-link ${isAct("a-propos.html")}" href="a-propos.html" data-i18n="nav_about"></a></li>
                <li class="nav-item"><a class="nav-link ${isAct("commande.html")}" href="commande.html" data-i18n="nav_order"></a></li>
              </ul>

              <a class="navbar-brand mx-auto d-none d-lg-block text-center" href="index.html">
                <span class="brand-wordmark">SOUSSARA®</span>
                <span class="brand-tagline">Maison Botanique • Maroc</span>
              </a>

              <div class="d-flex align-items-center justify-content-end gap-2 ms-auto mt-2 mt-lg-0">
                <button type="button" id="langToggleBtn" class="lang-switch-btn">العربية (AR)</button>
                <button type="button" class="header-icon-btn" data-bs-toggle="offcanvas" data-bs-target="#wishlistDrawer" title="Favoris">
                  <i class="bi bi-heart"></i>
                  <span id="wishBadge" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size:0.62rem;">0</span>
                </button>
                <button type="button" id="cartTriggerBtn" class="cart-pill-btn" data-bs-toggle="offcanvas" data-bs-target="#cartDrawer">
                  <i class="bi bi-bag"></i>
                  <span data-i18n="cart_label"></span>
                  <span id="cartCountBadge" class="count-badge">0</span>
                </button>
              </div>
            </div>
          </div>
        </nav>
      </header>
    `;
  }

  if (footerMount) {
    footerMount.innerHTML = `
      <footer class="bio-footer pt-5 pb-4 mt-5 no-print">
        <div class="container">
          <div class="row g-4 pb-4 border-bottom border-light border-opacity-10">
            <div class="col-lg-4">
              <div class="brand-wordmark text-white mb-2">SOUSSARA®</div>
              <p class="small opacity-75 mb-3" data-i18n="footer_desc"></p>
              <div class="d-flex gap-2">
                <span class="badge bg-light bg-opacity-10 border border-light border-opacity-25">100% Bio Maroc</span>
                <span class="badge bg-light bg-opacity-10 border border-light border-opacity-25">COD 24h-48h</span>
              </div>
            </div>
            <div class="col-6 col-lg-2">
              <h6 class="text-white fw-bold mb-3 small text-uppercase" data-i18n="nav_shop"></h6>
              <ul class="list-unstyled d-grid gap-2">
                <li><a href="boutique.html" data-i18n="filter_all"></a></li>
                <li><a href="coffrets.html" data-i18n="nav_bundles"></a></li>
                <li><a href="journal.html" data-i18n="nav_journal"></a></li>
              </ul>
            </div>
            <div class="col-6 col-lg-3">
              <h6 class="text-white fw-bold mb-3 small text-uppercase" data-i18n="nav_order"></h6>
              <ul class="list-unstyled d-grid gap-2">
                <li><a href="commande.html" data-i18n="cod_title"></a></li>
                <li><a href="commande.html#track-box" data-i18n="track_title"></a></li>
                <li><a href="a-propos.html" data-i18n="nav_about"></a></li>
              </ul>
            </div>
            <div class="col-lg-3">
              <h6 class="text-white fw-bold mb-3 small text-uppercase">Service Client</h6>
              <ul class="list-unstyled small d-grid gap-2 opacity-75">
                <li><i class="bi bi-whatsapp text-amber me-2"></i>+212 6 36 40 98 70</li>
                <li><i class="bi bi-envelope text-amber me-2"></i>bonjour@soussara.ma</li>
                <li><i class="bi bi-truck text-amber me-2"></i>Casablanca • Marrakech • Tout le Maroc</li>
              </ul>
            </div>
          </div>
          <div class="pt-3 text-center small opacity-75" data-i18n="footer_copy"></div>
        </div>
      </footer>

      <div class="offcanvas offcanvas-end" tabindex="-1" id="cartDrawer">
        <div class="offcanvas-header border-bottom">
          <h5 class="offcanvas-title font-serif fw-bold fs-4" data-i18n="cart_title"></h5>
          <button type="button" class="btn-close" data-bs-dismiss="offcanvas"></button>
        </div>
        <div class="offcanvas-body d-flex flex-column justify-content-between">
          <div>
            <div id="freeShipContainer" class="mb-3 p-3 rounded-3 bg-cream-alt">
              <div id="freeShipMsg" class="xsmall fw-bold mb-1"></div>
              <div class="progress" style="height:6px;"><div id="freeShipBar" class="progress-bar bg-success" style="width:0%;"></div></div>
            </div>
            <div id="cartItemsContainer" class="d-grid gap-3"></div>
          </div>
          <div class="pt-3 border-top mt-3">
            <div class="d-flex justify-content-between fw-bold fs-5 mb-3">
              <span data-i18n="cart_subtotal"></span>
              <span id="cartSubtotalEl" class="text-amber">0 DH</span>
            </div>
            <a href="commande.html" class="btn btn-forest w-100 py-3" data-i18n="cart_checkout"></a>
          </div>
        </div>
      </div>

      <div class="offcanvas offcanvas-end" tabindex="-1" id="wishlistDrawer">
        <div class="offcanvas-header border-bottom">
          <h5 class="offcanvas-title font-serif fw-bold fs-4" data-i18n="wish_title"></h5>
          <button type="button" class="btn-close" data-bs-dismiss="offcanvas"></button>
        </div>
        <div class="offcanvas-body"><div id="wishlistContainer" class="d-grid gap-3"></div></div>
      </div>

      <div id="bioToast" class="bio-toast"><i class="bi bi-check-circle-fill text-amber"></i><span id="bioToastText"></span></div>
      <a href="https://wa.me/212636409870?text=Bonjour%20Soussara%2C%20je%20souhaite%20commander..." target="_blank" rel="noopener" class="wa-btn no-print" title="WhatsApp"><i class="bi bi-whatsapp"></i></a>
    `;
  }

  window.bioImgFallback = function (imgEl, label) {
    const p = imgEl.parentElement;
    if (!p || p.querySelector(".bio-fallback-box")) return;
    imgEl.style.display = "none";
    const div = document.createElement("div");
    div.className = "bio-fallback-box";
    div.innerHTML = `<i class="bi bi-flower1 fs-3 text-amber mb-1"></i><span class="xsmall opacity-75">${label}</span>`;
    p.appendChild(div);
  };
})();
