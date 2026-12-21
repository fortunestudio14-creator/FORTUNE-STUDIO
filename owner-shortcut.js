/* Secret admin access on the public site: ONLY on devices where the owner signed in to /admin.
   Nothing is shown on the page. Triple-click the logo (computer) or hold it 1 second (phone) to open the admin. */
(function () {
  "use strict";
  try {
    if (window.top !== window.self || /cmsedit=1/.test(location.search)) return;
    if (localStorage.getItem("fs_owner") !== "1") return;
  } catch (e) { return; }
  function go() { location.href = "/admin"; }
  function bind() {
    var logo = document.querySelector("#nv .lg") || document.querySelector("nav a[href='#top']");
    if (!logo) return;
    logo.addEventListener("click", function (e) { if (e.detail >= 3) { e.preventDefault(); go(); } });
    var t = 0;
    logo.addEventListener("touchstart", function () { t = setTimeout(go, 1000); }, { passive: true });
    ["touchend", "touchmove", "touchcancel"].forEach(function (n) { logo.addEventListener(n, function () { clearTimeout(t); }, { passive: true }); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind); else bind();
})();
