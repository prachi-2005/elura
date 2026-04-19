/* ═══════════════════════════════════════════════════════════
   🏠 Home Page — App.js
   ═══════════════════════════════════════════════════════════ */

// ─── API Base URL (auto-detect) ─────────────────────────
const API_BASE = window.location.origin;

// ─── Utility: Show Toast ────────────────────────────────
function showToast(message, type = "") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = "toast show";
  if (type) toast.classList.add("toast-" + type);
  setTimeout(() => {
    toast.className = "toast";
  }, 3000);
}

// ─── Utility: Get Cart from localStorage ────────────────
function getCart() {
  return JSON.parse(localStorage.getItem("elura-cart") || "[]");
}

// ─── Utility: Update Cart Badge ─────────────────────────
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

// ─── Utility: Add to Cart ───────────────────────────────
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

// ─── Create Product Card HTML ───────────────────────────
function createProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card reveal";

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

  // Add to cart click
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

// ─── Fallback sample products (when DB is empty) ────────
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

// ─── Load Featured Products ─────────────────────────────
async function loadFeaturedProducts() {
  const grid = document.getElementById("featuredGrid");
  const spinner = document.getElementById("featuredSpinner");
  if (!grid) return;

  try {
    const res = await fetch(API_BASE + "/api/products");
    const products = await res.json();

    if (spinner) spinner.remove();

    const displayProducts =
      products.length > 0 ? products.slice(0, 6) : SAMPLE_PRODUCTS;

    displayProducts.forEach((product) => {
      grid.appendChild(createProductCard(product));
    });

    // Trigger reveal animations
    observeReveal();
  } catch (err) {
    if (spinner) spinner.remove();
    // Show sample products if API fails
    SAMPLE_PRODUCTS.forEach((product) => {
      grid.appendChild(createProductCard(product));
    });
    observeReveal();
  }
}

// ─── Scroll Reveal Observer ─────────────────────────────
function observeReveal() {
  const elements = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  );
  elements.forEach((el) => observer.observe(el));
}

// ─── Hamburger Menu ─────────────────────────────────────
function initHamburger() {
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    navLinks.classList.toggle("open");
  });

  // Close menu on link click
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("active");
      navLinks.classList.remove("open");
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

// ─── Init ───────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  updateAuthUI();
  initHamburger();
  loadFeaturedProducts();
  observeReveal();
});
