/* Light / dark theme. Runs in <head> so the page never flashes the wrong colours. */
(function () {
  var KEY = "crumbles-theme", root = document.documentElement, t = null;
  try { t = localStorage.getItem(KEY); } catch (e) {}
  if (t !== "dark" && t !== "light") {
    t = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  root.dataset.theme = t;
  document.addEventListener("DOMContentLoaded", function () {
    var b = document.getElementById("theme");
    if (!b) return;
    var paint = function () {
      var dark = root.dataset.theme === "dark";
      var sw = '<circle cx="9" cy="17" r="3"/><circle cx="31" cy="17" r="3"/><path d="M0 17H6M34 17H46M60 17H76"/>';
      b.innerHTML = '<svg viewBox="0 0 76 26" aria-hidden="true">' + sw + (dark
        ? '<path d="M12 15L27 6"/><path d="M46 10V24L60 17ZM60 10V24"/>'
        : '<path d="M12 17H28"/><path class="ti-lamp" d="M46 10V24L60 17Z"/><path d="M60 10V24"/>' +
          '<path class="ti-rays" d="M55 8L60 2M57 2H60V5M63 10L68 4M65 4H68V7"/>') +
        '</svg>' + (dark ? "Light" : "Dark");
      b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    };
    b.addEventListener("click", function () {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(KEY, root.dataset.theme); } catch (e) {}
      paint();
    });
    paint();
  });
  // Paper is always light: print in the light palette, then put the theme back.
  var before = null;
  window.addEventListener("beforeprint", function () { before = root.dataset.theme; root.dataset.theme = "light"; });
  window.addEventListener("afterprint", function () { if (before) root.dataset.theme = before; });
})();
