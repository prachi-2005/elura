/* ═══════════════════════════════════════════════════════════
   🛍️ Products Page
   ═══════════════════════════════════════════════════════════ */

const API_BASE = window.location.origin;

// ─── Cart Utilities ─────────────────────────────────────
function getCart() {
  return JSON.parse(localStorage.getItem("elura-cart") || "[]");
}

function updateCartBadge() {
  const badge = document.getElementById("cartBadge");
  if (!badge) return;
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  if (count > 0) {
    badge.style.display = "flex";
    badge.textContent = count;
  } else {
    badge.style.display = "none";
  }
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find((item) => item._id === product._id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      _id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1,
    });
  }
  localStorage.setItem("elura-cart", JSON.stringify(cart));
  updateCartBadge();
  showToast(`${product.name} added to cart!`, "success");
}

function showToast(message, type = "") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = "toast show";
  if (type) toast.classList.add("toast-" + type);
  setTimeout(() => {
    toast.className = "toast";
  }, 3000);
}

// ─── Sample products fallback ───────────────────────────
const SAMPLE_PRODUCTS = [
  {
    _id: "sample1",
    name: "Rose Petal Soy Candle",
    price: 599,
    category: "candles",
    image: "images/candle1.png",
  },
  {
    _id: "sample2",
    name: "Resin Jewelry Tray",
    price: 899,
    category: "resin",
    image: "images/resin1.png",
  },
  {
    _id: "sample3",
    name: "Lavender Pillar Candle",
    price: 499,
    category: "candles",
    image: "images/candle2.png",
  },
  {
    _id: "sample4",
    name: "Floral Resin Coasters",
    price: 749,
    category: "resin",
    image: "images/resin2.png",
  },
  {
    _id: "sample5",
    name: "Rose Shaped Candles",
    price: 699,
    category: "candles",
    image: "images/candle3.png",
  },
  {
    _id: "sample6",
    name: "Pressed Flower Bookmark",
    price: 349,
    category: "resin",
    image: "images/resin3.png",
  },
];

let allProducts = [];

// ─── Create Product Card ────────────────────────────────
function createProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";
  card.setAttribute("data-category", product.category || "all");

  const imgSrc = product.image.startsWith("/")
    ? product.image
    : "/" + product.image;

  card.innerHTML = `
    <div class="product-image-wrapper">
      <img src="${imgSrc}" alt="${product.name}" class="product-image" loading="lazy" />
      <span class="product-category-tag">${product.category || "Item"}</span>
    </div>
    <div class="product-info">
      <h3>${product.name}</h3>
      <p class="price">₹${product.price.toLocaleString()}</p>
      <button class="add-to-cart-btn" id="addBtn-${product._id}">
        🛒 Add to Cart
      </button>
    </div>
  `;

  card.querySelector(".add-to-cart-btn").addEventListener("click", (e) => {
    addToCart(product);
    const btn = e.currentTarget;
    btn.innerHTML = "✓ Added!";
    btn.classList.add("added");
    setTimeout(() => {
      btn.innerHTML = "🛒 Add to Cart";
      btn.classList.remove("added");
    }, 1500);
  });

  return card;
}

// ─── Render Products ────────────────────────────────────
function renderProducts(filter = "all") {
  const grid = document.getElementById("productsGrid");
  grid.innerHTML = "";

  const filtered =
    filter === "all"
      ? allProducts
      : allProducts.filter((p) => p.category === filter);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align:center; padding:60px 20px;">
        <p style="font-size:3rem; margin-bottom:12px;">🔍</p>
        <h3 style="color:var(--text-light);">No products found</h3>
      </div>
    `;
    return;
  }

  filtered.forEach((product, i) => {
    const card = createProductCard(product);
    card.style.animationDelay = `${i * 0.08}s`;
    card.style.opacity = "0";
    card.style.animation = `heroFadeIn 0.5s ease ${i * 0.08}s forwards`;
    grid.appendChild(card);
  });
}

// ─── Load Products ──────────────────────────────────────
async function loadProducts() {
  const spinner = document.getElementById("productsSpinner");

  try {
    const res = await fetch(API_BASE + "/api/products");
    const products = await res.json();

    if (spinner) spinner.remove();

    allProducts = products.length > 0 ? products : SAMPLE_PRODUCTS;
    renderProducts("all");

    // Check URL for category param
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    if (cat) {
      renderProducts(cat);
      // Update active filter button
      document.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.classList.remove("active");
        if (btn.dataset.filter === cat) btn.classList.add("active");
      });
    }
  } catch (err) {
    if (spinner) spinner.remove();
    allProducts = SAMPLE_PRODUCTS;
    renderProducts("all");
  }
}

// ─── Filter Buttons ─────────────────────────────────────
function initFilters() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderProducts(btn.dataset.filter);
    });
  });
}

// ─── Auth State UI ──────────────────────────────────────
function updateAuthUI() {
  const token = localStorage.getItem("elura-token");
  const user = JSON.parse(localStorage.getItem("elura-user") || "null");

  const loginBtn = document.getElementById("loginBtn");
  const userGreeting = document.getElementById("userGreeting");
  const userName = document.getElementById("userName");
  const logoutBtn = document.getElementById("logoutBtn");

  if (token && user) {
    if (loginBtn) loginBtn.style.display = "none";
    if (userGreeting) {
      userGreeting.style.display = "inline";
      if (userName) userName.textContent = user.name;
    }
    if (logoutBtn) {
      logoutBtn.style.display = "inline-block";
      logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("elura-token");
        localStorage.removeItem("elura-user");
        showToast("Logged out successfully!", "success");
        setTimeout(() => location.reload(), 800);
      });
    }
  } else {
    if (loginBtn) loginBtn.style.display = "inline-block";
    if (userGreeting) userGreeting.style.display = "none";
    if (logoutBtn) logoutBtn.style.display = "none";
  }
}

// ─── Hamburger ──────────────────────────────────────────
function initHamburger() {
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("active");
      navLinks.classList.remove("open");
    });
  });
}

// ─── Init ───────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  updateAuthUI();
  initHamburger();
  initFilters();
  loadProducts();
});
