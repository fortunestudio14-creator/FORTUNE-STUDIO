/* Small "Admin" button on the public site. It only appears on devices where the owner signed in to /admin. */
(function () {
  "use strict";
  try {
    if (window.top !== window.self) return; // not inside the editor preview
    if (/cmsedit=1/.test(location.search)) return;
    if (localStorage.getItem("fs_owner") !== "1") return;
  } catch (e) { return; }
  function add() {
    var a = document.createElement("a");
    a.href = "/admin";
    a.id = "fsOwner";
    a.title = "Open the admin (only you see this button)";
    a.setAttribute("aria-label", "Open admin");
    a.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg><span>Admin</span>';
    var s = document.createElement("style");
    s.textContent = "#fsOwner{position:fixed;left:14px;top:50%;transform:translateY(-50%);z-index:2147483000;display:flex;align-items:center;gap:6px;padding:8px 11px;border-radius:999px;background:rgba(16,17,20,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#f4f1ec;border:1px solid rgba(230,191,156,.45);font:600 12.5px/1 Inter,system-ui,-apple-system,Segoe UI,sans-serif;text-decoration:none;box-shadow:0 8px 24px -8px rgba(0,0,0,.6);opacity:.82;transition:opacity .15s,transform .15s}#fsOwner:hover{opacity:1;transform:translateY(-50%) scale(1.04)}#fsOwner svg{color:#e6bf9c}@media(max-width:700px){#fsOwner span{display:none}#fsOwner{padding:9px}}";
    document.head.appendChild(s);
    document.body.appendChild(a);
  }
  if (document.body) add(); else document.addEventListener("DOMContentLoaded", add);
})();
