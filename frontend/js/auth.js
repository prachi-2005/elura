/* ═══════════════════════════════════════════════════════════
   🔐 Auth Page — Login / Register
   ═══════════════════════════════════════════════════════════ */

const API_BASE = window.location.origin;

// ─── Cart Badge ─────────────────────────────────────────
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

// ─── Toggle Forms ───────────────────────────────────────
function showRegister() {
  document.getElementById("loginForm").style.display = "none";
  document.getElementById("registerForm").style.display = "block";
  clearAlerts();
}

function showLogin() {
  document.getElementById("registerForm").style.display = "none";
  document.getElementById("loginForm").style.display = "block";
  clearAlerts();
}

function clearAlerts() {
  const loginAlert = document.getElementById("loginAlert");
  const registerAlert = document.getElementById("registerAlert");
  if (loginAlert) loginAlert.className = "alert";
  if (registerAlert) registerAlert.className = "alert";
}

function showAlert(id, message, type) {
  const alert = document.getElementById(id);
  alert.textContent = message;
  alert.className = "alert " + type;
}

// ─── Login Handler ──────────────────────────────────────
async function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const submitBtn = document.getElementById("loginSubmit");

  submitBtn.textContent = "Signing in...";
  submitBtn.disabled = true;

  try {
    const res = await fetch(API_BASE + "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem("elura-token", data.token);
      localStorage.setItem("elura-user", JSON.stringify(data.user));
      showAlert("loginAlert", "Login successful! Redirecting...", "success");
      showToast("Welcome back, " + data.user.name + "! 🎉", "success");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 1200);
    } else {
      showAlert("loginAlert", data.message || "Login failed", "error");
      submitBtn.textContent = "Sign In";
      submitBtn.disabled = false;
    }
  } catch (err) {
    showAlert("loginAlert", "Network error. Please try again.", "error");
    submitBtn.textContent = "Sign In";
    submitBtn.disabled = false;
  }
}

// ─── Register Handler ───────────────────────────────────
async function handleRegister(e) {
  e.preventDefault();

  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value;
  const submitBtn = document.getElementById("registerSubmit");

  submitBtn.textContent = "Creating account...";
  submitBtn.disabled = true;

  try {
    const res = await fetch(API_BASE + "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem("elura-token", data.token);
      localStorage.setItem("elura-user", JSON.stringify(data.user));
      showAlert(
        "registerAlert",
        "Account created! Redirecting...",
        "success"
      );
      showToast("Welcome, " + data.user.name + "! 🎉", "success");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 1200);
    } else {
      showAlert(
        "registerAlert",
        data.message || "Registration failed",
        "error"
      );
      submitBtn.textContent = "Create Account";
      submitBtn.disabled = false;
    }
  } catch (err) {
    showAlert("registerAlert", "Network error. Please try again.", "error");
    submitBtn.textContent = "Create Account";
    submitBtn.disabled = false;
  }
}

// ─── Auth State (redirect if logged in) ─────────────────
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
});
