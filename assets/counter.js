/* English Zone — animated counters (any element with data-count) */
(function () {
  var els = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  if (!els.length) return;
  var fmt = new Intl.NumberFormat("en-US");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function finish(el) { el.textContent = fmt.format(parseInt(el.dataset.count, 10) || 0); }
  if (reduce) { els.forEach(finish); return; }

  els.forEach(function (el, idx) {
    var target = parseInt(el.dataset.count, 10) || 0;
    var dur = 1300 + idx * 110;
    var t0 = Date.now();
    var card = el.closest(".stat, .card, .day");
    if (card) {
      card.classList.add("counter-pop");
      setTimeout(function () { card.classList.remove("counter-pop"); }, 650);
    }
    el.textContent = "0";
    var timer = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt.format(Math.round(target * eased));
      if (k >= 1) { clearInterval(timer); finish(el); }
    }, 24);
    setTimeout(function () { clearInterval(timer); finish(el); }, dur + 400);
  });
})();
