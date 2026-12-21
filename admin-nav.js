/* Shared top bar for the private admin pages: same logo and tabs everywhere, so going back is one click. */
(function () {
  "use strict";
  var P = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  var tabs = [["/admin", "✏️", "Editor"], ["/visitors", "📊", "Visitors"], ["/payments", "💵", "Payments"], ["/admin-inbox", "💬", "Inbox"], ["/admin-tests", "🧪", "Tests"]];
  var css = document.createElement("style");
  css.textContent =
    "#fsNav{position:sticky;top:0;z-index:1000;display:flex;align-items:center;gap:10px;padding:9px clamp(12px,3vw,28px);background:rgba(12,13,16,.9);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid #2a2e36;font:500 14px/1.2 Inter,system-ui,-apple-system,Segoe UI,sans-serif;color:#f4f1ec}" +
    "#fsNav .b{display:flex;align-items:center;gap:9px;text-decoration:none;color:inherit;margin-right:6px}#fsNav .b img{height:28px;display:block}" +
    "#fsNav .pill{font-size:10px;font-weight:700;letter-spacing:.14em;color:#17120d;background:linear-gradient(135deg,#e6bf9c,#c99a72);padding:4px 8px;border-radius:999px}" +
    "#fsNav .t{display:flex;gap:3px;padding:3px;background:#101216;border:1px solid #2a2e36;border-radius:12px;overflow-x:auto;scrollbar-width:none}" +
    "#fsNav .t a{display:flex;gap:6px;align-items:center;padding:7px 11px;border-radius:9px;color:#d9d6d0;text-decoration:none;white-space:nowrap}" +
    "#fsNav .t a:hover{background:#1f232a;color:#fff}#fsNav .t a.on{background:linear-gradient(135deg,#e6bf9c,#c99a72);color:#17120d;font-weight:700}" +
    "#fsNav .sp{flex:1}#fsNav .v{padding:8px 12px;border:1px solid #2a2e36;border-radius:10px;color:#f4f1ec;text-decoration:none;white-space:nowrap;background:#1b1e24}#fsNav .v:hover{background:#22262d}" +
    "@media(max-width:760px){#fsNav .t a span{display:none}#fsNav .pill{display:none}#fsNav .v span{display:none}}" +
    /* hide the old duplicated headers/links on each page */
    ".top .brand,.head .brand,.top a.btn[href='/admin'],.top a.btn[href='/payments'],.top a.btn[href='/visitors'],.head .nav a{display:none!important}" +
    ".top{top:var(--fsnav,52px)!important}";
  document.head.appendChild(css);
  var nav = document.createElement("nav");
  nav.id = "fsNav";
  nav.setAttribute("aria-label", "Admin");
  var h = '<a class="b" href="/admin" title="Back to the editor"><img src="/admin-logo.png" alt="Fortune Studio"><span class="pill">Admin</span></a><div class="t">';
  tabs.forEach(function (t) {
    var on = P === t[0] || (t[0] === "/admin" && P === "/admin");
    h += '<a href="' + t[0] + '"' + (on ? ' class="on" aria-current="page"' : "") + ">" + t[1] + " <span>" + t[2] + "</span></a>";
  });
  h += '</div><div class="sp"></div><a class="v" href="/" target="_blank" rel="noopener">↗ <span>View site</span></a>';
  nav.innerHTML = h;
  function put() {
    document.body.insertBefore(nav, document.body.firstChild);
    document.documentElement.style.setProperty("--fsnav", nav.offsetHeight + "px");
  }
  if (document.body) put(); else document.addEventListener("DOMContentLoaded", put);
})();
