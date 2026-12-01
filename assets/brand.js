/* English Zone — brand logos bar (English Zone · Masar · Riyada), self-styled and compact */
(function () {
  "use strict";
  function rootPath() {
    var m = location.pathname.match(/^\/(EnglishZone-?Universe)\//i);
    return m ? "/" + m[1] + "/" : "/";
  }

  function ensureStyle() {
    if (document.getElementById("bb-style")) return;
    var css = document.createElement("style");
    css.id = "bb-style";
    css.textContent =
      ".brandbar{margin-top:20px;border-top:1px solid #e8e8ed;background:#fff;padding:10px 16px 12px;clear:both}" +
      ".brandbar .bb-inner{display:flex;justify-content:center;align-items:center;gap:26px;flex-wrap:wrap}" +
      ".brandbar .bb-inner img{height:22px!important;width:auto!important;max-height:22px!important;" +
      "max-width:120px!important;object-fit:contain;opacity:.92;display:block}" +
      "@media(max-width:640px){.brandbar{padding:8px 12px 10px}.brandbar .bb-inner{gap:16px}" +
      ".brandbar .bb-inner img{height:18px!important;max-height:18px!important;max-width:96px!important}}" +
      "@media print{.brandbar{padding:6px 0}.brandbar .bb-inner img{height:16px!important;max-height:16px!important}}";
    document.head.appendChild(css);
  }

  function inject() {
    ensureStyle();
    if (document.querySelector(".brandbar")) return;
    var root = rootPath();
    var bar = document.createElement("div");
    bar.className = "brandbar";
    bar.innerHTML =
      '<div class="bb-inner">' +
      '<img src="' + root + 'assets/logo.png" alt="English Zone">' +
      '<img src="' + root + 'assets/masar.png" alt="Masar">' +
      '<img src="' + root + 'assets/riyada.png" alt="Riyada Training">' +
      "</div>";
    document.body.appendChild(bar);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inject);
  else inject();
})();
