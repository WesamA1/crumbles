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
      b.textContent = dark ? "Light" : "Dark";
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
