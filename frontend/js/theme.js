/* ═══════════════════════════════════════════════════════════
   🌙 Theme Toggle — Light / Dark Mode
   ═══════════════════════════════════════════════════════════ */

(function () {
  const STORAGE_KEY = "elura-theme";

  // Apply saved theme immediately (before paint)
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("themeToggle");
    if (!toggle) return;

    const icon = toggle.querySelector(".icon");
    const current = document.documentElement.getAttribute("data-theme");

    // Set initial icon
    if (current === "dark") {
      icon.textContent = "🌙";
    } else {
      icon.textContent = "☀️";
    }

    toggle.addEventListener("click", () => {
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";

      if (isDark) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem(STORAGE_KEY, "light");
        icon.textContent = "☀️";
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem(STORAGE_KEY, "dark");
        icon.textContent = "🌙";
      }

      // Animate icon
      icon.style.transform = "rotate(360deg) scale(0)";
      setTimeout(() => {
        icon.style.transform = "rotate(0deg) scale(1)";
      }, 250);
    });
  });
})();
