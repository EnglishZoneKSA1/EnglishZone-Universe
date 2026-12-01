/* English Zone — brand logos bar (three institutes), path-safe */
(function () {
  "use strict";
  function rootPath() {
    var m = location.pathname.match(/^\/(EnglishZone-Universe)\//);
    return m ? "/" + m[1] + "/" : "/";
  }
  function inject() {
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
  document.addEventListener("DOMContentLoaded", inject);
})();
