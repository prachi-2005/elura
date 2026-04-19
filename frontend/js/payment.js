/* ═══════════════════════════════════════════════════════════
   💳 Payment Page
   ═══════════════════════════════════════════════════════════ */

const API_BASE = window.location.origin;

// ─── Utilities ──────────────────────────────────────────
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

function showToast(message, type = "") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = "toast show";
  if (type) toast.classList.add("toast-" + type);
  setTimeout(() => {
    toast.className = "toast";
  }, 3000);
}

function showAlert(message, type) {
  const alert = document.getElementById("paymentAlert");
  alert.textContent = message;
  alert.className = "alert " + type;
}

function clearAlert() {
  const alert = document.getElementById("paymentAlert");
  alert.className = "alert";
}

// ─── Load Order Summary ─────────────────────────────────
function loadOrderSummary() {
  const cart = getCart();
  const totalAmount = parseFloat(localStorage.getItem("elura-checkout-total") || "0");

  if (cart.length === 0 || totalAmount <= 0) {
    window.location.href = "cart.html";
    return;
  }

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 999 ? 0 : 99;

  document.getElementById("summaryItems").textContent = totalItems;
  document.getElementById("summarySubtotal").textContent = "₹" + subtotal.toLocaleString();
  document.getElementById("summaryShipping").textContent = shipping === 0 ? "FREE" : "₹" + shipping;
  document.getElementById("summaryTotal").textContent = "₹" + totalAmount.toLocaleString();
  document.getElementById("codAmount").textContent = "₹" + totalAmount.toLocaleString();
}

// ─── Payment Method Switching ───────────────────────────
let currentMethod = "card";

function initPaymentMethods() {
  const radios = document.querySelectorAll('input[name="paymentMethod"]');
  const options = document.querySelectorAll(".payment-method-option");
  const cardForm = document.getElementById("cardForm");
  const upiForm = document.getElementById("upiForm");
  const codForm = document.getElementById("codForm");

  radios.forEach((radio) => {
    radio.addEventListener("change", () => {
      currentMethod = radio.value;

      // Update selected styling
      options.forEach((opt) => opt.classList.remove("selected"));
      radio.closest(".payment-method-option").classList.add("selected");

      // Show/hide forms with animation
      cardForm.style.display = "none";
      upiForm.style.display = "none";
      codForm.style.display = "none";

      if (currentMethod === "card") {
        cardForm.style.display = "block";
        cardForm.style.animation = "fadeSlideUp 0.4s ease forwards";
      } else if (currentMethod === "upi") {
        upiForm.style.display = "block";
        upiForm.style.animation = "fadeSlideUp 0.4s ease forwards";
      } else if (currentMethod === "cod") {
        codForm.style.display = "block";
        codForm.style.animation = "fadeSlideUp 0.4s ease forwards";
      }

      clearAlert();
      validateForm();
    });
  });
}

// ─── Card Number Formatting ─────────────────────────────
function initCardFormatting() {
  const cardNumber = document.getElementById("cardNumber");
  const cardExpiry = document.getElementById("cardExpiry");

  if (cardNumber) {
    cardNumber.addEventListener("input", (e) => {
      let val = e.target.value.replace(/\D/g, "");
      val = val.replace(/(\d{4})(?=\d)/g, "$1 ");
      e.target.value = val.substring(0, 19);
      validateForm();
    });
  }

  if (cardExpiry) {
    cardExpiry.addEventListener("input", (e) => {
      let val = e.target.value.replace(/\D/g, "");
      if (val.length >= 2) {
        val = val.substring(0, 2) + "/" + val.substring(2);
      }
      e.target.value = val.substring(0, 5);
      validateForm();
    });
  }

  // Validate on any input change
  const allInputs = document.querySelectorAll(".payment-form input");
  allInputs.forEach((input) => {
    input.addEventListener("input", validateForm);
  });
}

// ─── Form Validation ────────────────────────────────────
function validateForm() {
  const payBtn = document.getElementById("payBtn");
  let isValid = false;

  if (currentMethod === "card") {
    const cardNumber = document.getElementById("cardNumber").value.replace(/\s/g, "");
    const cardHolder = document.getElementById("cardHolder").value.trim();
    const cardExpiry = document.getElementById("cardExpiry").value.trim();
    const cardCvv = document.getElementById("cardCvv").value.trim();

    isValid =
      cardNumber.length >= 13 &&
      cardHolder.length >= 2 &&
      /^\d{2}\/\d{2}$/.test(cardExpiry) &&
      cardCvv.length >= 3;
  } else if (currentMethod === "upi") {
    const upiId = document.getElementById("upiId").value.trim();
    isValid = upiId.includes("@") && upiId.length >= 5;
  } else if (currentMethod === "cod") {
    isValid = true;
  }

  payBtn.disabled = !isValid;
  payBtn.classList.toggle("disabled", !isValid);

  return isValid;
}

// ─── Handle Payment ─────────────────────────────────────
async function handlePayment() {
  if (!validateForm()) {
    showAlert("Please fill in all required fields correctly.", "error");
    return;
  }

  const totalAmount = parseFloat(localStorage.getItem("elura-checkout-total") || "0");
  const token = localStorage.getItem("elura-token");

  if (!token) {
    showToast("Please login to complete payment", "error");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
    return;
  }

  // Show loading state
  const payBtn = document.getElementById("payBtn");
  const payText = payBtn.querySelector(".pay-btn-text");
  const paySpinner = document.getElementById("paySpinner");

  payBtn.disabled = true;
  payText.textContent = "Processing...";
  paySpinner.style.display = "inline-block";
  clearAlert();

  try {
    const res = await fetch(API_BASE + "/api/payment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({ amount: totalAmount }),
    });

    const data = await res.json();

    // Simulate a brief processing delay for UX
    await new Promise((resolve) => setTimeout(resolve, 1500));

    if (data.status === "success" || data.success) {
      // Clear cart
      localStorage.setItem("elura-cart", "[]");
      localStorage.removeItem("elura-checkout-total");
      updateCartBadge();

      // Show success modal
      const modal = document.getElementById("successModal");
      const modalMessage = document.getElementById("modalMessage");
      modalMessage.textContent = `Your order of ₹${totalAmount.toLocaleString()} has been placed successfully. Thank you for shopping with Elura!`;
      modal.classList.add("active");
    } else {
      showAlert(data.message || "Payment failed. Please try again.", "error");
      payBtn.disabled = false;
      payText.textContent = "Proceed to Pay";
      paySpinner.style.display = "none";
    }
  } catch (err) {
    showAlert("Network error. Please check your connection.", "error");
    payBtn.disabled = false;
    payText.textContent = "Proceed to Pay";
    paySpinner.style.display = "none";
  }
}

// ─── Go Home (after success) ────────────────────────────
function goHome() {
  window.location.href = "index.html";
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
  loadOrderSummary();
  initPaymentMethods();
  initCardFormatting();
  validateForm();
});
