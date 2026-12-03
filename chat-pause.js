/* Temporary friendly messages while the message inbox (Supabase) is restricted.
   Until PAUSE_UNTIL, if sending a chat message to the team fails, the visitor sees a short friendly note with the phone and email
   instead of a technical error. After that moment the script does nothing, so the chat is back to normal by itself.
   To end it early, delete the <script src="/chat-pause.js"> line at the end of index.html. */
(function () {
  var PAUSE_UNTIL = Date.UTC(2026, 11, 18, 0, 0, 0); // Dec 17 2026, 7:00 PM in Scranton. Keep the same value in /paypal-pause.js
  if (Date.now() >= PAUSE_UNTIL || !window.fetch) return;
  var MSG = {
    en: "Our message inbox is temporarily unavailable until December 17. Please call or text 570-309-5776 or email fortunestudio14@gmail.com and we will answer you.",
    es: "Nuestro buzón de mensajes no está disponible temporalmente hasta el 17 de diciembre. Llama o escribe al 570-309-5776 o envía un correo a fortunestudio14@gmail.com y te respondemos.",
    fr: "Notre boîte de messages est temporairement indisponible jusqu’au 17 décembre. Appelez ou écrivez au 570-309-5776 ou envoyez un e-mail à fortunestudio14@gmail.com et nous vous répondrons.",
    ht: "Bwat mesaj nou an pa disponib pou kounye a jiska 17 desanm. Rele oswa voye tèks nan 570-309-5776 oswa ekri fortunestudio14@gmail.com epi n ap reponn ou."
  };
  function lang() {
    var l = "en";
    try { if (typeof L === "string") l = L; } catch (e) {}
    return MSG[l] ? l : "en";
  }
  var real = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var isInbox = /\/api\/messages(\?|$)/.test(url);
    var p = real(input, init);
    if (!isInbox || Date.now() >= PAUSE_UNTIL) return p;
    function friendly() {
      return new Response(JSON.stringify({ error: MSG[lang()] }), { status: 503, headers: { "Content-Type": "application/json" } });
    }
    return p.then(function (r) { return r.ok ? r : friendly(); }, function () { return friendly(); });
  };
})();
