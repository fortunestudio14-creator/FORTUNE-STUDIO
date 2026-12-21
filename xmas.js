/* Holiday animation: light snow + a sleigh with reindeer that flies across the site and drops gifts.
   Runs only from Dec 1 to Jan 1 (Scranton time) and removes itself automatically after that.
   Never blocks clicks, stays light on phones, and respects "reduce motion". */
(function () {
  "use strict";
  var END = "2027-01-02", START = "2026-12-01"; // shows Dec 1 → Jan 1 included
  try {
    var today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
    if (today < START || today >= END) return;
    if (/cmsedit=1/.test(location.search)) return;
  } catch (e) { return; }

  var mobile = Math.min(innerWidth, innerHeight) < 700;
  var calm = false; try { calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {} // gentler version for people who limit motion on their phone
  var css = document.createElement("style");
  css.textContent =
    "#fsX{position:fixed;inset:0;pointer-events:none;z-index:2147482000;overflow:hidden}" +
    "#fsX .sn{position:absolute;top:-12px;border-radius:50%;background:#fff;opacity:.85;will-change:transform;animation:fsFall linear forwards}" +
    "@keyframes fsFall{to{transform:translate3d(var(--dx),110vh,0)}}" +
    "#fsX .sl{position:absolute;left:0;width:" + (mobile ? 220 : 340) + "px;will-change:transform;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35));animation:fsFly var(--t) linear forwards}" +
    "@keyframes fsFly{0%{transform:translate3d(-320px,var(--y0),0) rotate(-4deg)}50%{transform:translate3d(50vw,var(--y1),0) rotate(2deg)}100%{transform:translate3d(calc(100vw + 40px),var(--y2),0) rotate(-3deg)}}" +
    "#fsX .gf{position:absolute;width:22px;height:22px;will-change:transform,opacity;animation:fsDrop 2.6s cubic-bezier(.45,.05,.8,.6) forwards}" +
    "@keyframes fsDrop{0%{transform:translate3d(0,0,0) rotate(0);opacity:1}85%{opacity:1}100%{transform:translate3d(var(--gx),var(--gy),0) rotate(var(--gr));opacity:0}}" +
    "#fsX .bell{animation:fsBob .5s ease-in-out infinite alternate;transform-origin:center}" +
    "@keyframes fsBob{to{transform:translateY(3px)}}" +
    "#fsXoff{position:fixed;right:12px;top:72px;z-index:2147482001;pointer-events:auto;border:0;border-radius:999px;padding:6px 10px;font:600 11px/1 system-ui,-apple-system,Segoe UI,sans-serif;background:rgba(0,0,0,.45);color:#fff;cursor:pointer;opacity:.55}#fsXoff:hover{opacity:1}";
  document.head.appendChild(css);

  var root = document.createElement("div");
  root.id = "fsX";
  root.setAttribute("aria-hidden", "true");

  // Simple original artwork: four reindeer + sleigh, drawn in SVG.
  function deer(x) {
    return '<g transform="translate(' + x + ',0)"><g class="bell">' +
      '<path d="M8 34c4-6 14-8 22-6l6-6 4 2-4 7c3 3 3 8 0 11l2 12h-4l-3-10-12 1-4 9H11l3-10c-5-1-8-5-6-10z" fill="#7a4a2a"/>' +
      '<path d="M34 22l2-9M36 13l-4-4M36 13l5-3M38 18l5-4" stroke="#5a351c" stroke-width="2" stroke-linecap="round" fill="none"/>' +
      '<circle cx="41" cy="25" r="2" fill="' + (x === 0 ? "#ff3b30" : "#2a170b") + '"/></g></g>';
  }
  var sleighSVG =
    '<svg viewBox="0 0 300 70" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M44 36 C70 40 90 40 118 40" stroke="#d9b36c" stroke-width="1.5" fill="none"/>' +
    deer(0).replace('translate(0,0)', 'translate(0,2)') + deer(46).replace('translate(46,0)', 'translate(46,4)') +
    deer(92).replace('translate(92,0)', 'translate(92,1)') +
    '<g transform="translate(150,6)">' +
    '<path d="M6 40h96c8 0 12-6 10-12" stroke="#d9b36c" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<path d="M14 18h70c10 0 16 8 14 20H20c-8 0-12-10-6-20z" fill="#c8102e"/>' +
    '<path d="M18 22h62" stroke="#f3d27a" stroke-width="3"/>' +
    '<rect x="62" y="2" width="16" height="16" rx="2" fill="#2e8b57"/><rect x="69" y="2" width="3" height="16" fill="#f3d27a"/>' +
    '<rect x="44" y="6" width="14" height="12" rx="2" fill="#f3d27a"/><rect x="50" y="6" width="3" height="12" fill="#c8102e"/>' +
    '<circle cx="34" cy="8" r="8" fill="#f2c9a0"/><path d="M24 6c2-10 18-12 22-2" fill="#c8102e"/><circle cx="46" cy="4" r="3" fill="#fff"/>' +
    '<path d="M26 12c2 8 14 8 16 0" fill="#fff"/><rect x="22" y="14" width="24" height="8" rx="3" fill="#c8102e"/>' +
    '</g></svg>';

  var gifts = [["#c8102e", "#f3d27a"], ["#2e8b57", "#f3d27a"], ["#1f5fbf", "#ffffff"], ["#f3d27a", "#c8102e"]];
  function giftSVG(i) {
    var c = gifts[i % gifts.length];
    return '<svg viewBox="0 0 22 22" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="8" width="18" height="13" rx="2" fill="' + c[0] + '"/><rect x="1" y="5" width="20" height="5" rx="1.5" fill="' + c[0] + '"/><rect x="9.5" y="5" width="3" height="16" fill="' + c[1] + '"/><path d="M11 5c-3-5-8-3-5 0M11 5c3-5 8-3 5 0" stroke="' + c[1] + '" stroke-width="1.6" fill="none"/></svg>';
  }

  var flakesOn = 0, maxFlakes = calm ? 6 : (mobile ? 10 : 18), running = true;
  function flake() {
    if (!running || document.hidden || flakesOn >= maxFlakes) return;
    var s = document.createElement("i");
    s.className = "sn";
    var size = 2 + Math.random() * 4, dur = 7 + Math.random() * 8;
    s.style.cssText = "left:" + (Math.random() * 100) + "vw;width:" + size + "px;height:" + size + "px;animation-duration:" + dur + "s;--dx:" + ((Math.random() - .5) * 120) + "px;opacity:" + (.4 + Math.random() * .5);
    flakesOn++;
    s.addEventListener("animationend", function () { s.remove(); flakesOn--; });
    root.appendChild(s);
  }

  function fly() {
    if (!running || document.hidden) return;
    var sl = document.createElement("div");
    sl.className = "sl";
    var t = mobile ? 8 : 11, y = 70 + Math.random() * (innerHeight * .25);
    sl.style.cssText = "--t:" + t + "s;--y0:" + y + "px;--y1:" + (y - 30) + "px;--y2:" + (y + 10) + "px";
    sl.innerHTML = sleighSVG;
    root.appendChild(sl);
    // drop a few gifts along the way
    var drops = mobile ? 3 : 5;
    for (var k = 0; k < drops; k++) (function (k) {
      setTimeout(function () {
        if (!sl.isConnected) return;
        var r = sl.getBoundingClientRect();
        if (r.right < 0 || r.left > innerWidth) return;
        var g = document.createElement("div");
        g.className = "gf";
        g.style.cssText = "left:" + (r.left + r.width * .78) + "px;top:" + (r.top + r.height * .55) + "px;--gx:" + ((Math.random() - .3) * 120) + "px;--gy:" + (innerHeight * .55 + Math.random() * 120) + "px;--gr:" + ((Math.random() - .5) * 540) + "deg";
        g.innerHTML = giftSVG(k + Math.floor(Math.random() * 4));
        g.addEventListener("animationend", function () { g.remove(); });
        root.appendChild(g);
      }, (t * 1000) * (0.18 + k * (0.7 / drops)));
    })(k);
    sl.addEventListener("animationend", function () { sl.remove(); });
  }

  function start() {
    try { if (sessionStorage.getItem("fs_xmas_off") === "1") return; } catch (e) {}
    document.body.appendChild(root);
    var off = document.createElement("button");
    off.id = "fsXoff";
    off.type = "button";
    off.textContent = "❄ Off";
    off.title = "Turn off the holiday animation";
    off.setAttribute("aria-label", "Turn off the holiday animation");
    off.onclick = function () { running = false; root.remove(); off.remove(); try { sessionStorage.setItem("fs_xmas_off", "1"); } catch (e) {} };
    document.body.appendChild(off);
    setInterval(flake, mobile ? 1100 : 650);
    var st = 0; addEventListener("scroll", function () { root.style.visibility = "hidden"; clearTimeout(st); st = setTimeout(function () { root.style.visibility = ""; }, 180); }, { passive: true });
    setTimeout(fly, 1200);
    setInterval(fly, calm ? 25000 : (mobile ? 14000 : 12000));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
