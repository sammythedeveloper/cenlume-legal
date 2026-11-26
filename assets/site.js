/* Cenlume shared script: theme memory and mobile menu.
   Load it in <head> (no defer) so the saved theme applies before the page paints. */
(function () {
  var KEY = "cenlume-theme";
  var root = document.documentElement;

  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark")
      root.setAttribute("data-theme", saved);
  } catch (e) {}

  function isDark() {
    var forced = root.getAttribute("data-theme");
    return forced
      ? forced === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var themeBtn = document.getElementById("themeBtn");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var next = isDark() ? "light" : "dark";
        root.setAttribute("data-theme", next);
        try {
          localStorage.setItem(KEY, next);
        } catch (e) {}
      });
    }

    var nav = document.getElementById("nav");
    var menuBtn = document.getElementById("menuBtn");
    if (nav && menuBtn) {
      menuBtn.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
    }
  });
})();
