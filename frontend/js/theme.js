(function () {
  const STORAGE_KEY = "bb_theme";

  function getInitialTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }

  function ensureThemeButton() {
    if (document.getElementById("themeToggleBtn")) return;

    const btn = document.createElement("button");
    btn.id = "themeToggleBtn";
    btn.className = "theme-toggle";
    btn.type = "button";
    btn.innerHTML = `
      <span class="theme-icon theme-icon-sun" aria-hidden="true">☀️</span>
      <span class="theme-icon theme-icon-moon" aria-hidden="true">🌙</span>
      <span class="theme-toggle-knob" aria-hidden="true"></span>
    `;

    const current = document.documentElement.getAttribute("data-theme") || "light";
    if (current === "dark") btn.classList.add("is-dark");
    btn.setAttribute("aria-label", "Toggle color theme");
    btn.setAttribute("aria-pressed", String(current === "dark"));
    btn.title = current === "dark" ? "Switch to light mode" : "Switch to dark mode";

    btn.addEventListener("click", function () {
      const next =
        (document.documentElement.getAttribute("data-theme") || "light") === "dark"
          ? "light"
          : "dark";
      applyTheme(next);
      btn.classList.toggle("is-dark", next === "dark");
      btn.setAttribute("aria-pressed", String(next === "dark"));
      btn.title = next === "dark" ? "Switch to light mode" : "Switch to dark mode";
    });

    const cartBtn = document.getElementById("cartBtn");
    if (cartBtn && cartBtn.parentElement) {
      cartBtn.parentElement.insertBefore(btn, cartBtn);
      return;
    }

    const headerActions = document.querySelector(".site-header .actions");
    if (headerActions) {
      headerActions.prepend(btn);
      return;
    }

    btn.classList.add("theme-toggle-floating");
    document.body.appendChild(btn);
  }

  applyTheme(getInitialTheme());
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensureThemeButton);
  } else {
    ensureThemeButton();
  }
})();
