/* Holiday lights: a string of Christmas lights hangs under the top menu and twinkles softly.
   Runs Dec 1 -> Jan 1 (Scranton time) only, never blocks clicks, light on phones, then removes itself. */
(function () {
  "use strict";
  var END = "2027-01-02", START = "2026-12-01";
  try {
    var today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
    if (today < START || today >= END) return;
    if (/cmsedit=1/.test(location.search)) return;
    if (sessionStorage.getItem("fs_xmas_off") === "1") return;
  } catch (e) { return; }

  var calm = false; try { calm = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var COLORS = ["#ff3b3b", "#ffd166", "#2ee59d", "#4cc9ff", "#ff7ad9", "#fff3c4"];

  var css = document.createElement("style");
  css.textContent =
    "#fsL{position:fixed;left:0;right:0;top:var(--fsl-top,64px);height:46px;pointer-events:none;z-index:55;overflow:visible}" +
    "#fsL svg{display:block;width:100%;height:46px;overflow:visible}" +
    "#fsL .w{fill:none;stroke:#1d2b22;stroke-width:2.2;stroke-linecap:round}" +
    "#fsL .cap{fill:#3a4a3f}" +
    "#fsL .b{transform-box:fill-box;transform-origin:50% 0;animation:fsTw 2.6s ease-in-out infinite}" +
    "#fsL .g{opacity:.55;animation:fsGl 2.6s ease-in-out infinite}" +
    "@keyframes fsTw{0%,100%{opacity:1}50%{opacity:.45}}" +
    "@keyframes fsGl{0%,100%{opacity:.6}50%{opacity:.12}}" +
    "body:has(#nv.open) #fsL{opacity:0}" +
    "@media(max-width:700px){#fsL,#fsL svg{height:34px}}" +
    "@media(prefers-reduced-motion:reduce){#fsL .b,#fsL .g{animation:none}}";
  document.head.appendChild(css);

  var root = document.createElement("div");
  root.id = "fsL";
  root.setAttribute("aria-hidden", "true");

  function draw() {
    var w = Math.max(320, document.documentElement.clientWidth), mobile = w < 700;
    var h = mobile ? 34 : 46, sag = mobile ? 9 : 12, span = mobile ? 120 : 190, per = mobile ? 4 : 6;
    var loops = Math.max(2, Math.round(w / span)), seg = w / loops, out = [], bulbs = [], k = 0;
    var path = "M0,2";
    for (var i = 0; i < loops; i++) {
      var x0 = i * seg, x1 = x0 + seg;
      path += " Q" + (x0 + seg / 2).toFixed(1) + "," + (2 + sag * 2).toFixed(1) + " " + x1.toFixed(1) + ",2";
      for (var j = 1; j <= per; j++) {
        var t = j / (per + 1), x = x0 + seg * t, y = 2 + sag * 2 * 2 * t * (1 - t); // point on the curve
        var c = COLORS[k % COLORS.length], d = ((k * 0.37) % 2.6).toFixed(2), r = mobile ? 3.6 : 4.6, tilt = ((t - 0.5) * 24).toFixed(1);
        bulbs.push('<g transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') rotate(' + tilt + ')">' +
          '<circle class="g" cx="0" cy="' + (r * 2.1).toFixed(1) + '" r="' + (r * 3.2).toFixed(1) + '" fill="' + c + '" style="animation-delay:-' + d + 's;filter:blur(' + (mobile ? 4 : 6) + 'px)"/>' +
          '<rect class="cap" x="' + (-r * 0.55).toFixed(1) + '" y="0" width="' + (r * 1.1).toFixed(1) + '" height="' + (r * 0.9).toFixed(1) + '" rx="1"/>' +
          '<ellipse class="b" cx="0" cy="' + (r * 2.1).toFixed(1) + '" rx="' + (r * 0.78).toFixed(1) + '" ry="' + (r * 1.25).toFixed(1) + '" fill="' + c + '" style="animation-delay:-' + d + 's"/>' +
          '<ellipse cx="' + (-r * 0.25).toFixed(1) + '" cy="' + (r * 1.6).toFixed(1) + '" rx="' + (r * 0.22).toFixed(1) + '" ry="' + (r * 0.4).toFixed(1) + '" fill="#fff" opacity=".7"/></g>');
        k++;
      }
    }
    out.push('<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><path class="w" d="' + path + '"/>' + bulbs.join("") + "</svg>");
    root.innerHTML = out.join("");
  }
  function place() {
    var nv = document.getElementById("nv");
    var top = nv ? Math.round(nv.getBoundingClientRect().bottom) : 64;
    root.style.setProperty("--fsl-top", Math.max(0, top - 2) + "px");
  }
  function start() {
    draw(); place();
    document.body.appendChild(root);
    var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { draw(); place(); }, 150); }, { passive: true });
    var nv = document.getElementById("nv");
    if (nv && window.ResizeObserver) new ResizeObserver(place).observe(nv);
    addEventListener("scroll", place, { passive: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
