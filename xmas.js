/* Holiday moment: every few minutes Santa's sleigh (gold silhouette) crosses the sky with a sparkle trail,
   drops a few gifts and a short snowfall, then everything disappears again.
   Runs Dec 1 → Jan 1 (Scranton time) only, never blocks clicks, light on phones. */
(function () {
  "use strict";
  var END = "2027-01-02", START = "2026-12-01";
  try {
    var today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
    if (today < START || today >= END) return;
    if (/cmsedit=1/.test(location.search)) return;
    if (sessionStorage.getItem("fs_xmas_off") === "1") return;
  } catch (e) { return; }

  var mobile = Math.min(innerWidth, innerHeight) < 700;
  var calm = false; try { calm = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var FIRST = 3500, EVERY = 3 * 60 * 1000; // first visit after 3.5 s, then every 3 minutes

  var css = document.createElement("style");
  css.textContent =
    "#fsX{position:fixed;inset:0;pointer-events:none;z-index:2147482000;overflow:hidden}" +
    "#fsX .sl{position:absolute;left:0;top:0;width:" + (mobile ? 260 : 420) + "px;will-change:transform,opacity;filter:drop-shadow(0 0 6px rgba(255,214,150,.55)) drop-shadow(0 0 18px rgba(255,190,110,.25));animation:fsFly var(--t) cubic-bezier(.45,.05,.55,.95) forwards}" +
    "@keyframes fsFly{0%{transform:translate3d(-460px,var(--y0),0) rotate(-6deg);opacity:0}8%{opacity:1}50%{transform:translate3d(45vw,var(--y1),0) rotate(-2deg)}92%{opacity:1}100%{transform:translate3d(calc(100vw + 60px),var(--y2),0) rotate(-8deg);opacity:0}}" +
    "#fsX .leg{transform-origin:top center;animation:fsGallop .42s ease-in-out infinite alternate}" +
    "#fsX .leg.b{animation-delay:-.21s}" +
    "@keyframes fsGallop{from{transform:rotate(-16deg)}to{transform:rotate(18deg)}}" +
    "#fsX .sp{position:absolute;width:4px;height:4px;border-radius:50%;background:radial-gradient(circle,#fff6dc 0,#ffd58a 45%,rgba(255,200,120,0) 70%);will-change:transform,opacity;animation:fsSpark 1.4s ease-out forwards}" +
    "@keyframes fsSpark{0%{opacity:1;transform:translate3d(0,0,0) scale(1.3)}100%{opacity:0;transform:translate3d(var(--sx),var(--sy),0) scale(.2)}}" +
    "#fsX .gf{position:absolute;width:20px;height:20px;will-change:transform,opacity;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35));animation:fsDrop 2.8s cubic-bezier(.4,.05,.75,.6) forwards}" +
    "@keyframes fsDrop{0%{transform:translate3d(0,0,0) rotate(0);opacity:0}10%{opacity:1}85%{opacity:1}100%{transform:translate3d(var(--gx),var(--gy),0) rotate(var(--gr));opacity:0}}" +
    "#fsX .sn{position:absolute;top:-10px;border-radius:50%;background:#fff;will-change:transform,opacity;animation:fsFall linear forwards}" +
    "@keyframes fsFall{0%{opacity:0}15%{opacity:var(--o)}100%{transform:translate3d(var(--dx),105vh,0);opacity:0}}";
  document.head.appendChild(css);

  var root = document.createElement("div");
  root.id = "fsX";
  root.setAttribute("aria-hidden", "true");

  // ---- artwork: gold silhouettes (original drawing) ----
  var G = '<defs><linearGradient id="fsGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1cf"/><stop offset=".45" stop-color="#f3c98e"/><stop offset="1" stop-color="#c08a4f"/></linearGradient></defs>';
  function reindeer(x, y, s, lead) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" fill="url(#fsGold)" stroke="url(#fsGold)">' +
      // back legs
      '<g class="leg b" style="transform-box:fill-box"><path d="M14 30 L6 46 L9 47 L18 33Z" stroke="none"/></g>' +
      '<g class="leg" style="transform-box:fill-box"><path d="M20 31 L14 48 L17 48 L24 33Z" stroke="none"/></g>' +
      // body
      '<path d="M8 22 C10 14 22 12 34 13 C42 13 47 15 50 18 C52 23 48 30 40 31 L18 32 C11 32 6 28 8 22Z" stroke="none"/>' +
      '<path d="M8 22 C3 21 1 18 2 15" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      // front legs
      '<g class="leg" style="transform-box:fill-box"><path d="M40 29 L50 42 L47 44 L37 31Z" stroke="none"/></g>' +
      '<g class="leg b" style="transform-box:fill-box"><path d="M44 27 L56 36 L54 39 L42 30Z" stroke="none"/></g>' +
      // neck + head
      '<path d="M44 17 C47 11 50 7 54 4 L58 6 C57 10 54 14 50 19Z" stroke="none"/>' +
      '<path d="M53 2 C57 0 62 1 66 4 C67 6 66 7 63 7 L57 7 C55 7 53 5 53 2Z" stroke="none"/>' +
      (lead ? '<circle cx="67" cy="4.5" r="2.6" fill="#ff5a4a" stroke="none" style="filter:drop-shadow(0 0 4px #ff6b5a)"/>' : '') +
      // antlers
      '<path d="M55 2 L52 -8 M52 -8 L48 -12 M52 -8 L54 -14 M53 -4 L49 -6 M58 2 L60 -7 M60 -7 L58 -12 M60 -7 L65 -10" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '</g>';
  }
  var harness = '<path d="M70 40 C120 44 170 46 222 50" stroke="url(#fsGold)" stroke-width="1.3" fill="none" opacity=".85"/>';
  var sleigh =
    '<g transform="translate(212,20)" fill="url(#fsGold)">' +
    // runner
    '<path d="M4 58 L112 58 C124 58 130 52 128 44" stroke="url(#fsGold)" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
    '<path d="M24 50 L28 58 M86 50 L82 58" stroke="url(#fsGold)" stroke-width="2.4" stroke-linecap="round"/>' +
    // sleigh body with curl
    '<path d="M10 26 C8 16 16 12 22 18 C26 22 26 28 22 30 L104 30 C112 30 116 36 114 44 C112 50 106 52 98 52 L20 52 C12 52 10 40 10 26Z"/>' +
    // gift sack
    '<path d="M66 30 C62 14 72 4 84 6 C96 8 100 20 94 30Z"/>' +
    '<path d="M80 6 C82 2 86 1 88 3" stroke="url(#fsGold)" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    // Santa
    '<path d="M30 30 C28 18 34 10 44 10 C54 10 58 18 56 30Z"/>' +
    '<circle cx="44" cy="6" r="6.5"/>' +
    '<path d="M40 1 C42 -8 52 -10 60 -4 L56 -1 C52 -4 47 -3 46 0Z"/>' +
    '<circle cx="61" cy="-4" r="2.8" fill="#fff6df"/>' +
    '<path d="M38 8 C38 15 50 15 50 8 C48 13 40 13 38 8Z" fill="#fff6df"/>' +
    // arm with reins
    '<path d="M38 18 C30 18 22 20 14 22" stroke="url(#fsGold)" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '</g>';
  var art = '<svg viewBox="-4 -16 360 100" xmlns="http://www.w3.org/2000/svg">' + G +
    reindeer(0, 22, 0.92, true) + reindeer(64, 20, 0.92, false) + reindeer(128, 24, 0.92, false) + harness + sleigh + '</svg>';

  var gifts = [["#b3262e", "#f3d27a"], ["#1f6b45", "#f3d27a"], ["#f3d27a", "#b3262e"], ["#e9e3d6", "#b3262e"]];
  function giftSVG(i) {
    var c = gifts[i % gifts.length];
    return '<svg viewBox="0 0 22 22" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="8" width="18" height="13" rx="2" fill="' + c[0] + '"/><rect x="1" y="5" width="20" height="5" rx="1.5" fill="' + c[0] + '"/><rect x="9.5" y="5" width="3" height="16" fill="' + c[1] + '"/><path d="M11 5c-3-5-8-3-5 0M11 5c3-5 8-3 5 0" stroke="' + c[1] + '" stroke-width="1.6" fill="none"/></svg>';
  }

  function snow(ms) {
    var end = Date.now() + ms, n = 0, max = calm ? 8 : (mobile ? 16 : 30);
    (function add() {
      if (Date.now() > end || !root.isConnected) return;
      if (n < max) {
        var s = document.createElement("i");
        s.className = "sn";
        var size = 2 + Math.random() * 3.5, dur = 6 + Math.random() * 6;
        s.style.cssText = "left:" + (Math.random() * 100) + "vw;width:" + size + "px;height:" + size + "px;animation-duration:" + dur + "s;--dx:" + ((Math.random() - .5) * 120) + "px;--o:" + (.45 + Math.random() * .45);
        n++; s.addEventListener("animationend", function () { s.remove(); n--; });
        root.appendChild(s);
      }
      setTimeout(add, mobile ? 260 : 160);
    })();
  }

  function fly() {
    if (document.hidden || !root.isConnected) return;
    var sl = document.createElement("div");
    sl.className = "sl";
    var t = calm ? 16 : (mobile ? 9 : 12), y = 60 + Math.random() * (innerHeight * .18);
    sl.style.cssText = "--t:" + t + "s;--y0:" + (y + 40) + "px;--y1:" + (y - 20) + "px;--y2:" + (y - 50) + "px";
    sl.innerHTML = art;
    root.appendChild(sl);
    // sparkle trail behind the sleigh
    var sparkT = setInterval(function () {
      if (!sl.isConnected) return clearInterval(sparkT);
      var r = sl.getBoundingClientRect();
      if (r.right < 0 || r.left > innerWidth) return;
      for (var k = 0; k < (mobile ? 1 : 2); k++) {
        var p = document.createElement("i");
        p.className = "sp";
        p.style.cssText = "left:" + (r.left + r.width * .62 + Math.random() * 12) + "px;top:" + (r.top + r.height * (.62 + Math.random() * .2)) + "px;--sx:" + (-30 - Math.random() * 50) + "px;--sy:" + (10 + Math.random() * 40) + "px";
        p.addEventListener("animationend", function () { this.remove(); });
        root.appendChild(p);
      }
    }, calm ? 220 : 70);
    // a few gifts dropped along the way
    var drops = mobile ? 2 : 4;
    for (var k = 0; k < drops; k++) (function (k) {
      setTimeout(function () {
        if (!sl.isConnected) return;
        var r = sl.getBoundingClientRect();
        if (r.right < 0 || r.left > innerWidth) return;
        var g = document.createElement("div");
        g.className = "gf";
        g.style.cssText = "left:" + (r.left + r.width * .78) + "px;top:" + (r.top + r.height * .55) + "px;--gx:" + ((Math.random() - .2) * 90) + "px;--gy:" + (innerHeight * .5 + Math.random() * 120) + "px;--gr:" + ((Math.random() - .5) * 420) + "deg";
        g.innerHTML = giftSVG(k + Math.floor(Math.random() * 4));
        g.addEventListener("animationend", function () { g.remove(); });
        root.appendChild(g);
      }, t * 1000 * (0.25 + k * (0.55 / drops)));
    })(k);
    sl.addEventListener("animationend", function () { sl.remove(); clearInterval(sparkT); });
  }

  function moment() { if (document.hidden) return; snow(calm ? 9000 : 11000); setTimeout(fly, 800); }

  function start() {
    document.body.appendChild(root);
    setTimeout(moment, FIRST);
    setInterval(moment, EVERY);
    var st = 0;
    addEventListener("scroll", function () { root.style.visibility = "hidden"; clearTimeout(st); st = setTimeout(function () { root.style.visibility = ""; }, 180); }, { passive: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
