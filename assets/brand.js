/* English Zone — brand footer with the three logos on every page */
(function () {
  "use strict";
  function inject() {
    if (document.querySelector(".brandbar")) return;
    var base = document.documentElement.getAttribute("data-base") || "";
    var bar = document.createElement("div");
    bar.className = "brandbar";
    bar.innerHTML =
      '<div class="bb-inner">' +
      '<img src="' + base + 'assets/riyada.png" alt="الريادة للتدريب">' +
      '<img src="' + base + 'assets/logo.png" alt="English Zone">' +
      '<img src="' + base + 'assets/masar.png" alt="مسار">' +
      "</div>" +
      '<div class="bb-copy">English Zone — Al-Jafr, Al-Ahsa · 054 608 8130 · 054 877 5199' +
      ' &nbsp;|&nbsp; Masar — Al-Hofuf · 055 223 2207 · 053 611 1332</div>';
    document.body.appendChild(bar);
  }
  document.addEventListener("DOMContentLoaded", inject);
})();
