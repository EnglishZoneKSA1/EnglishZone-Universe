var EN = (document.documentElement.lang || '').indexOf('en') === 0;
var T = EN ? {wa:'WhatsApp', tg:'Telegram', cp:'Copy link', done:'Link copied'}
         : {wa:'واتساب', tg:'تيليجرام', cp:'نسخ الرابط', done:'تم النسخ'};
/* English Zone — one-click WhatsApp share bar (works on every page) */
(function () {
  "use strict";
  function build() {
    if (document.querySelector(".sharebar")) return;
    var url = window.location.href.split("#")[0];
    var title = (document.title || "English Zone").split("·")[0].trim();
    var text = title + " — English Zone Interactive\n" + url;
    var wa = "https://wa.me/?text=" + encodeURIComponent(text);
    var tg = "https://t.me/share/url?url=" + encodeURIComponent(url) + "&text=" + encodeURIComponent(title);
    var cp = document.createElement("div");
    cp.className = "sharebar";
    cp.innerHTML =
      '<a class="sb wa" href="' + wa + '" target="_blank" rel="noopener">' +
      '<svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M19.1 17.6c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.4.1-.6.1-.1.3-.4.5-.6.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.2-.6-.4zM16 3C8.8 3 3 8.8 3 16c0 2.3.6 4.4 1.7 6.3L3 29l6.9-1.8c1.8 1 3.9 1.6 6.1 1.6 7.2 0 13-5.8 13-13S23.2 3 16 3zm0 23.6c-2 0-3.9-.5-5.5-1.5l-.4-.2-4.1 1.1 1.1-4-.3-.4A10.5 10.5 0 0 1 5.4 16C5.4 10.2 10.2 5.4 16 5.4S26.6 10.2 26.6 16 21.8 26.6 16 26.6z"/></svg>' +
      "<span>واتساب</span></a>" +
      '<a class="sb tg" href="' + tg + '" target="_blank" rel="noopener"><span>تيليجرام</span></a>' +
      '<button class="sb cp" type="button"><span>نسخ الرابط</span></button>';
    document.body.appendChild(cp);
    cp.querySelector(".cp").addEventListener("click", function () {
      var done = function () { cp.querySelector(".cp span").textContent = "✓ تم النسخ"; };
      if (navigator.clipboard) { navigator.clipboard.writeText(url).then(done, done); }
      else {
        var t = document.createElement("textarea");
        t.value = url; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); } catch (e) { }
        t.remove(); done();
      }
    });
  }
  document.addEventListener("DOMContentLoaded", build);
})();
