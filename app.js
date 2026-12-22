(() => {
  const STORAGE_KEY_PRODUCTS = "tbf_products";
  const STORAGE_KEY_CART = "tbf_cart";

  const DEFAULT_PRODUCTS = [
    {
      id: "tbf-tan-reset-100",
      name: "Tan Reset & Brightening Face Wash",
      category: "Cleansers",
      price: 399,
      mrp: 499,
      volume: "100 ml",
      badge: "Bestseller",
      stock: 42,
      image: "product.jpeg",
      description:
        "Daily gel cleanser powered by Niacinamide, Kojic Acid, and AHA to gently reduce sun tan, brighten dull skin, and restore clarity. Suitable for all skin types."
    },
    {
      id: "tbf-barrier-serum-30",
      name: "10% Niacinamide Clarity Serum",
      category: "Serums",
      price: 549,
      mrp: 699,
      volume: "30 ml",
      badge: "New",
      stock: 28,
      image: "product.jpeg",
      description:
        "Lightweight daily serum formulated to minimize visible pores, balance excess oil, and calm post-blemish marks with zero stickiness."
    },
    {
      id: "tbf-hydra-gel-50",
      name: "Bare Hydration Gel Moisturizer",
      category: "Moisturizers",
      price: 479,
      mrp: 599,
      volume: "50 g",
      badge: "Popular",
      stock: 35,
      image: "product.jpeg",
      description:
        "Oil-free ceramide and hyaluronic gel cream designed for humid Indian climates. Locks in 24-hour hydration with a matte, breathable finish."
    },
    {
      id: "tbf-matte-spf-50",
      name: "Invisible Matte Fluid SPF 50+",
      category: "Sunscreen",
      price: 449,
      mrp: 549,
      volume: "50 ml",
      badge: "Zero White Cast",
      stock: 19,
      image: "product.jpeg",
      description:
        "Broad-spectrum PA++++ fluid sunscreen that absorbs in seconds, leaves zero white cast, and layers cleanly under daily wear."
    }
  ];

  // ==================== STORAGE HELPERS ====================
  function getProducts() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_PRODUCTS));
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (_) {}
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    return [...DEFAULT_PRODUCTS];
  }

  function getCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_CART));
      return Array.isArray(saved) ? saved : [];
    } catch (_) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY_CART, JSON.stringify(cart));
  }

  function formatINR(num) {
    return "₹" + Number(num || 0).toLocaleString("en-IN");
  }

  // ==================== INTERACTIVE LOADER ====================
  const loader = document.getElementById("interactiveLoader");
  const tubeWrapper = document.getElementById("tubeWrapper");
  const capBtn = document.getElementById("capBtn");
  const squeezeBtn = document.getElementById("squeezeBtn");
  const formulaDrop = document.getElementById("formulaDrop");
  const splashOverlay = document.getElementById("splashOverlay");
  const loaderPrompt = document.getElementById("loaderPrompt");
  const skipLoaderBtn = document.getElementById("skipLoaderBtn");
  const replayLoaderBtn = document.getElementById("replayLoaderBtn");

  let loaderStep = 1; // 1 = open cap, 2 = squeeze, 3 = finishing

  function setPrompt(stepLabel, message) {
    if (!loaderPrompt) return;
    loaderPrompt.innerHTML = `
      <span class="prompt-step">${stepLabel}</span>
      <p class="prompt-text">${message}</p>
    `;
  }

  const LOADER_SEEN_KEY = "tbf_loader_seen";

  const cameFromAdmin = new URLSearchParams(window.location.search).get("from") === "admin";

  function closeLoader() {
    if (!loader) return;
    loader.classList.add("is-done");
    document.body.classList.remove("loader-active");
  }

  function resetLoader() {
    if (!loader) return;
    loaderStep = 1;
    loader.classList.remove("is-done");
    document.body.classList.add("loader-active");
    tubeWrapper.classList.remove("cap-open", "is-squeezing");
    squeezeBtn.classList.add("hidden");
    formulaDrop.classList.remove("is-oozing");
    splashOverlay.classList.remove("is-splashing");
    // Restart slide-in animation
    tubeWrapper.style.animation = "none";
    void tubeWrapper.offsetHeight;
    tubeWrapper.style.animation = "";
    setPrompt("01 / 02", "Press on the cap to open the website");
  }

  if (loader) {
    if (cameFromAdmin) {
      // Skips loader only when returning from admin.html
      loader.classList.add("is-done");
      document.body.classList.remove("loader-active");
      // Remove ?from=admin from the URL bar so hitting F5 later plays the loader again
      window.history.replaceState({}, document.title, window.location.pathname);
    } else {
      document.body.classList.add("loader-active");
    }
  }

  if (capBtn) {
    capBtn.addEventListener("click", () => {
      if (loaderStep !== 1) return;
      loaderStep = 2;
      tubeWrapper.classList.add("cap-open");
      setTimeout(() => {
        squeezeBtn.classList.remove("hidden");
        setPrompt("02 / 02", "Press the tube to ooze out the formula");
      }, 380);
    });
  }

  if (squeezeBtn) {
    squeezeBtn.addEventListener("click", () => {
      if (loaderStep !== 2) return;
      loaderStep = 3;
      squeezeBtn.classList.add("hidden");
      tubeWrapper.classList.add("is-squeezing");
      formulaDrop.classList.add("is-oozing");
      setPrompt("REVEALING", "Welcome to THE BARE FORMULA™");

      // Trigger fullscreen white splash right as drop lands
      setTimeout(() => {
        splashOverlay.classList.add("is-splashing");
      }, 520);

      // Reveal storefront seamlessly
      setTimeout(() => {
        closeLoader();
      }, 1250);
    });
  }

  if (skipLoaderBtn) {
    skipLoaderBtn.addEventListener("click", closeLoader);
  }

  if (replayLoaderBtn) {
    replayLoaderBtn.addEventListener("click", resetLoader);
  }

  // ==================== CATALOG & FILTERS ====================
  const productGrid = document.getElementById("productGrid");
  const categoryFilters = document.getElementById("categoryFilters");
  let activeCategory = "All";

  function renderFilters(products) {
    if (!categoryFilters) return;
    const categories = ["All", ...new Set(products.map((p) => p.category || "Other"))];
    categoryFilters.innerHTML = categories
      .map(
        (cat) => `
        <button
          type="button"
          data-cat="${cat}"
          class="filter-pill px-4 py-1.5 text-[11px] tracking-[0.14em] uppercase border border-neutral-300 text-neutral-700 hover:border-black hover:text-black transition ${
            cat === activeCategory ? "is-active" : ""
          }"
        >
          ${cat}
        </button>
      `
      )
      .join("");

    categoryFilters.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.cat;
        renderCatalog();
      });
    });
  }

  function renderCatalog() {
    const products = getProducts();
    renderFilters(products);
    if (!productGrid) return;

    const filtered =
      activeCategory === "All"
        ? products
        : products.filter((p) => (p.category || "Other") === activeCategory);

    if (filtered.length === 0) {
      productGrid.innerHTML = `
        <div class="col-span-full py-16 text-center border border-dashed border-neutral-300 text-neutral-500 text-sm">
          No products in this category yet. Add one from <a href="admin.html" class="underline text-black">Admin Suite</a>.
        </div>
      `;
      return;
    }

    productGrid.innerHTML = filtered
      .map(
        (p) => `
        <article class="product-card border border-neutral-200 bg-white flex flex-col">
          <div class="relative bg-[#f6f6f6] p-6 aspect-[4/5] flex items-center justify-center overflow-hidden cursor-pointer" data-qv="${p.id}">
            ${
              p.badge
                ? `<span class="absolute top-3 left-3 bg-black text-white text-[9px] tracking-[0.16em] uppercase px-2.5 py-1">${p.badge}</span>`
                : ""
            }
            <img src="${p.image || "product.jpeg"}" alt="${p.name}" class="max-h-full w-auto object-contain mix-blend-multiply" onerror="this.src='product.jpeg'" />
          </div>
          <div class="p-4 flex flex-col flex-1 justify-between gap-4">
            <div>
              <p class="text-[10px] tracking-[0.16em] uppercase text-neutral-500 mb-1">${p.category || "Skincare"}${p.volume ? " · " + p.volume : ""}</p>
              <h3 class="font-display text-sm font-semibold leading-snug cursor-pointer hover:underline" data-qv="${p.id}">${p.name}</h3>
            </div>
            <div>
              <div class="flex items-baseline gap-2 mb-3">
                <span class="text-base font-semibold">${formatINR(p.price)}</span>
                ${
                  p.mrp && Number(p.mrp) > Number(p.price)
                    ? `<span class="text-xs text-neutral-400 line-through">${formatINR(p.mrp)}</span>`
                    : ""
                }
              </div>
              <button
                type="button"
                data-add="${p.id}"
                class="w-full bg-black text-white py-2.5 text-[11px] tracking-[0.15em] uppercase font-medium hover:bg-neutral-800 transition"
              >
                Add to Bag
              </button>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    productGrid.querySelectorAll("[data-qv]").forEach((el) => {
      el.addEventListener("click", () => openQuickView(el.dataset.qv));
    });

    productGrid.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        addToCart(btn.dataset.add);
        openCart();
      });
    });
  }

  // ==================== QUICK VIEW MODAL ====================
  const qvModal = document.getElementById("quickViewModal");
  const qvImage = document.getElementById("qvImage");
  const qvCategory = document.getElementById("qvCategory");
  const qvName = document.getElementById("qvName");
  const qvPrice = document.getElementById("qvPrice");
  const qvDesc = document.getElementById("qvDesc");
  const qvAddBtn = document.getElementById("qvAddBtn");
  const closeQuickView = document.getElementById("closeQuickView");
  let activeQvId = null;

  function openQuickView(id) {
    const product = getProducts().find((p) => p.id === id);
    if (!product || !qvModal) return;
    activeQvId = id;
    qvImage.src = product.image || "product.jpeg";
    qvImage.alt = product.name;
    qvCategory.textContent = `${product.category || "Skincare"}${product.volume ? " · " + product.volume : ""}`;
    qvName.textContent = product.name;
    qvPrice.textContent = formatINR(product.price);
    qvDesc.textContent = product.description || "Clean, dermatologist-inspired formulation crafted for everyday results.";
    qvModal.classList.remove("hidden");
    qvModal.classList.add("flex");
  }

  function hideQuickView() {
    if (!qvModal) return;
    qvModal.classList.add("hidden");
    qvModal.classList.remove("flex");
    activeQvId = null;
  }

  if (closeQuickView) closeQuickView.addEventListener("click", hideQuickView);
  if (qvModal) {
    qvModal.addEventListener("click", (e) => {
      if (e.target === qvModal) hideQuickView();
    });
  }
  if (qvAddBtn) {
    qvAddBtn.addEventListener("click", () => {
      if (!activeQvId) return;
      addToCart(activeQvId);
      hideQuickView();
      openCart();
    });
  }

  // ==================== CART DRAWER ====================
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartItemsEl = document.getElementById("cartItems");
  const cartCountEl = document.getElementById("cartCount");
  const cartSubtotalEl = document.getElementById("cartSubtotal");
  const checkoutBtn = document.getElementById("checkoutBtn");

  function openCart() {
    if (!cartDrawer || !cartOverlay) return;
    cartOverlay.classList.remove("hidden");
    cartDrawer.classList.remove("translate-x-full");
  }

  function closeCart() {
    if (!cartDrawer || !cartOverlay) return;
    cartOverlay.classList.add("hidden");
    cartDrawer.classList.add("translate-x-full");
  }

  function addToCart(productId) {
    const cart = getCart();
    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }
    saveCart(cart);
    renderCart();
  }

  function updateQty(productId, delta) {
    let cart = getCart();
    cart = cart
      .map((item) =>
        item.id === productId ? { ...item, qty: item.qty + delta } : item
      )
      .filter((item) => item.qty > 0);
    saveCart(cart);
    renderCart();
  }

  function renderCart() {
    const products = getProducts();
    const cart = getCart();

    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartCountEl) cartCountEl.textContent = totalQty;

    if (!cartItemsEl || !cartSubtotalEl) return;

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center text-neutral-500 py-16">
          <p class="font-display text-sm uppercase tracking-[0.16em] mb-2">Your bag is empty</p>
          <p class="text-xs">Add a formula from the catalog to preview checkout.</p>
        </div>
      `;
      cartSubtotalEl.textContent = "₹0";
      return;
    }

    let subtotal = 0;
    cartItemsEl.innerHTML = cart
      .map((item) => {
        const p = products.find((prod) => prod.id === item.id);
        if (!p) return "";
        const lineTotal = Number(p.price) * item.qty;
        subtotal += lineTotal;
        return `
          <div class="flex gap-4 border border-neutral-200 p-3">
            <div class="w-16 h-20 bg-[#f6f6f6] flex items-center justify-center shrink-0">
              <img src="${p.image || "product.jpeg"}" alt="${p.name}" class="max-h-full object-contain mix-blend-multiply" />
            </div>
            <div class="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <h4 class="font-display text-xs font-semibold truncate">${p.name}</h4>
                <p class="text-xs text-neutral-500 mt-0.5">${formatINR(p.price)}</p>
              </div>
              <div class="flex items-center justify-between mt-2">
                <div class="inline-flex items-center border border-neutral-300">
                  <button type="button" data-dec="${p.id}" class="w-6 h-6 text-xs hover:bg-neutral-100">−</button>
                  <span class="px-2.5 text-xs font-medium">${item.qty}</span>
                  <button type="button" data-inc="${p.id}" class="w-6 h-6 text-xs hover:bg-neutral-100">+</button>
                </div>
                <span class="text-xs font-semibold">${formatINR(lineTotal)}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    cartSubtotalEl.textContent = formatINR(subtotal);

    cartItemsEl.querySelectorAll("[data-dec]").forEach((btn) => {
      btn.addEventListener("click", () => updateQty(btn.dataset.dec, -1));
    });
    cartItemsEl.querySelectorAll("[data-inc]").forEach((btn) => {
      btn.addEventListener("click", () => updateQty(btn.dataset.inc, 1));
    });
  }

  if (openCartBtn) openCartBtn.addEventListener("click", openCart);
  if (closeCartBtn) closeCartBtn.addEventListener("click", closeCart);
  if (cartOverlay) cartOverlay.addEventListener("click", closeCart);

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const cart = getCart();
      if (cart.length === 0) {
        alert("Your bag is empty. Add a product first.");
        return;
      }
      alert(
        "Demo Checkout Ready!\n\nIn Phase 2, this connects directly to Razorpay / UPI & automatic Shiprocket fulfillment."
      );
    });
  }

  // Sync automatically if admin.html updates products in another tab
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY_PRODUCTS) {
      renderCatalog();
      renderCart();
    }
  });

  // Initial render
  renderCatalog();
  renderCart();

   // ==================== SCROLL REVEAL OBSERVER ====================
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    revealEls.forEach((el) => {
      el.classList.add("animate-ready");
      observer.observe(el);
    });
  }

  // ==================== WATCH & SHOP REELS ====================
  const STORAGE_KEY_REELS = "tbf_reels";
  const DEFAULT_REELS = [
    {
      id: "reel-1",
      title: "Morning Tan Reset Routine",
      videoUrl: "",
      poster: "product.jpeg",
      productId: "tbf-tan-reset-100"
    },
    {
      id: "reel-2",
      title: "Niacinamide Pore Clarity",
      videoUrl: "",
      poster: "product.jpeg",
      productId: "tbf-barrier-serum-30"
    },
    {
      id: "reel-3",
      title: "Lightweight Gel Texture Test",
      videoUrl: "",
      poster: "product.jpeg",
      productId: "tbf-hydra-gel-50"
    },
    {
      id: "reel-4",
      title: "Zero White Cast SPF Check",
      videoUrl: "",
      poster: "product.jpeg",
      productId: "tbf-matte-spf-50"
    }
  ];

  function getReels() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_REELS));
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (_) {}
    localStorage.setItem(STORAGE_KEY_REELS, JSON.stringify(DEFAULT_REELS));
    return [...DEFAULT_REELS];
  }

  function renderReels() {
    const reelsGrid = document.getElementById("reelsGrid");
    if (!reelsGrid) return;
    const reels = getReels();
    const products = getProducts();

    reelsGrid.innerHTML = reels
      .map((r) => {
        const linked = products.find((p) => p.id === r.productId) || products[0];
        if (!linked) return "";
        const hasVideo = Boolean(r.videoUrl && r.videoUrl.trim());
        return `
          <article class="border border-neutral-200 bg-white flex flex-col overflow-hidden group">
            <div class="relative aspect-[9/14] bg-[#0a0a0a] overflow-hidden">
              ${
                hasVideo
                  ? `<video src="${r.videoUrl}" poster="${r.poster || linked.image || "product.jpeg"}" class="w-full h-full object-cover" autoplay muted loop playsinline></video>
                     <button type="button" data-mute class="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-black/65 text-white text-xs flex items-center justify-center backdrop-blur-sm hover:bg-black transition" aria-label="Toggle sound">🔇</button>`
                  : `<img src="${r.poster || linked.image || "product.jpeg"}" alt="${r.title}" class="w-full h-full object-contain bg-[#f4f4f4] p-6 mix-blend-multiply group-hover:scale-105 transition duration-500" onerror="this.src='product.jpeg'" />
                     <span class="absolute bottom-3 right-3 px-2.5 py-1 bg-black/75 text-white text-[9px] tracking-[0.16em] uppercase">Reel</span>`
              }
              <span class="absolute top-3 left-3 bg-black/75 text-white text-[10px] tracking-[0.14em] uppercase px-2.5 py-1 backdrop-blur-sm">
                ${r.title}
              </span>
            </div>

            <div class="p-4 flex flex-col gap-3 border-t border-neutral-200">
              <button type="button" data-qv="${linked.id}" class="text-left group/link">
                <p class="text-[10px] tracking-[0.16em] uppercase text-neutral-500">Featured in Reel</p>
                <p class="font-display text-xs font-semibold truncate group-hover/link:underline">${linked.name} · ${formatINR(linked.price)}</p>
              </button>
              <button
                type="button"
                data-reel-buy="${linked.id}"
                class="w-full bg-black text-white py-2.5 text-[11px] tracking-[0.16em] uppercase font-medium hover:bg-neutral-800 transition"
              >
                Buy Now →
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    reelsGrid.querySelectorAll("[data-mute]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const video = btn.parentElement.querySelector("video");
        if (!video) return;
        video.muted = !video.muted;
        btn.textContent = video.muted ? "🔇" : "🔊";
      });
    });

    reelsGrid.querySelectorAll("[data-qv]").forEach((el) => {
      el.addEventListener("click", () => openQuickView(el.dataset.qv));
    });

    reelsGrid.querySelectorAll("[data-reel-buy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        addToCart(btn.dataset.reelBuy);
        openCart();
      });
    });
  }

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY_REELS) renderReels();
  });

  renderReels();

})();