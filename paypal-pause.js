/* Temporary PayPal pause. Until PAUSE_UNTIL the PayPal option is hidden and customers pay by card, Apple Pay or Google Pay.
   After that moment the script does nothing, so PayPal comes back by itself. To end the pause early, delete the
   <script src="/paypal-pause.js"> line at the end of index.html. */
(function () {
  var PAUSE_UNTIL = Date.UTC(2026, 11, 18, 0, 0, 0); // Dec 17 2026, 7:00 PM in Scranton (midnight UTC). Month is 0-based.
  if (Date.now() >= PAUSE_UNTIL) return;
  try {
    var pp = document.querySelector('input[name="paymethod"][value="paypal"]');
    var card = document.querySelector('input[name="paymethod"][value="card"]');
    if (!pp) return;
    if (card) card.checked = true;
    var label = pp.closest("label");
    if (label) label.style.display = "none";
    var list = label && label.parentNode;
    if (list && list.parentNode) {
      var note = document.createElement("p");
      note.style.cssText = "margin:10px 2px 0;font-size:.9rem;opacity:.8";
      note.textContent = "PayPal is temporarily unavailable until December 17. Please pay by card, Apple Pay or Google Pay, or call 570-309-5776 and we will help you.";
      list.parentNode.insertBefore(note, list.nextSibling);
    }
    document.querySelectorAll(".fortune-pay-foot span").forEach(function (s) {
      if (s.innerHTML.indexOf("PayPal") > -1) s.innerHTML = s.innerHTML.replace(/Stripe\s*(&amp;|&)\s*PayPal/, "Stripe");
    });
  } catch (e) { console.warn("paypal pause", e); }
})();
