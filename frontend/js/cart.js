/* ═══════════════════════════════════════════════════════════
   🛒 Cart Page
   ═══════════════════════════════════════════════════════════ */

const API_BASE = window.location.origin;

// ─── Cart Utilities ─────────────────────────────────────
function getCart() {
  return JSON.parse(localStorage.getItem("elura-cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("elura-cart", JSON.stringify(cart));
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

function showToast(message, type = "") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = "toast show";
  if (type) toast.classList.add("toast-" + type);
  setTimeout(() => {
    toast.className = "toast";
  }, 3000);
}

// ─── Render Cart ────────────────────────────────────────
function renderCart() {
  const container = document.getElementById("cartContent");
  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="empty-icon">🛒</div>
        <h2>Your Cart is Empty</h2>
        <p>Looks like you haven't added any items yet. Start exploring our collection!</p>
        <a href="products.html" class="btn btn-primary" style="display:inline-flex;margin-top:10px;">Browse Products</a>
      </div>
    `;
    return;
  }

  let itemsHTML = "";
  let subtotal = 0;

  cart.forEach((item) => {
    const imgSrc = item.image.startsWith("/") ? item.image : "/" + item.image;
    const itemTotal = item.price * item.qty;
    subtotal += itemTotal;

    itemsHTML += `
      <div class="cart-item" id="cartItem-${item._id}">
        <img src="${imgSrc}" alt="${item.name}" class="cart-item-image" />
        <div class="cart-item-info">
          <h3>${item.name}</h3>
          <p class="price">₹${item.price.toLocaleString()}</p>
        </div>
        <div class="quantity-controls">
          <button class="qty-btn" onclick="changeQty('${item._id}', -1)">−</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item._id}', 1)">+</button>
        </div>
        <button class="remove-btn" onclick="removeItem('${item._id}')" title="Remove">✕</button>
      </div>
    `;
  });

  const shipping = subtotal > 999 ? 0 : 99;
  const total = subtotal + shipping;

  container.innerHTML = `
    ${itemsHTML}
    <div class="cart-summary">
      <div class="total-row">
        <span>Subtotal</span>
        <span>₹${subtotal.toLocaleString()}</span>
      </div>
      <div class="total-row">
        <span>Shipping</span>
        <span>${shipping === 0 ? "FREE" : "₹" + shipping}</span>
      </div>
      <div class="total-row grand-total">
        <span>Total</span>
        <span>₹${total.toLocaleString()}</span>
      </div>
      <button class="checkout-btn" onclick="handleCheckout(${total})">
        Proceed to Checkout →
      </button>
    </div>
  `;
}

// ─── Change Quantity ────────────────────────────────────
function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find((i) => i._id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    const idx = cart.indexOf(item);
    cart.splice(idx, 1);
  }

  saveCart(cart);
  updateCartBadge();
  renderCart();
}

// ─── Remove Item ────────────────────────────────────────
function removeItem(id) {
  let cart = getCart();
  cart = cart.filter((i) => i._id !== id);
  saveCart(cart);
  updateCartBadge();
  renderCart();
  showToast("Item removed from cart", "");
}

// ─── Checkout → Redirect to Payment Page ────────────────
function handleCheckout(total) {
  const token = localStorage.getItem("elura-token");

  if (!token) {
    showToast("Please login to checkout", "error");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
    return;
  }

  // Store total in localStorage for payment page
  localStorage.setItem("elura-checkout-total", total.toString());

  // Redirect to payment page
  window.location.href = "payment.html";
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
  renderCart();
});
