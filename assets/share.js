/* English Zone — share bar (WhatsApp · Telegram · Copy). Labels follow the page language. */
(function () {
  "use strict";
  var EN = (document.documentElement.lang || "").indexOf("en") === 0;
  var T = EN
    ? { wa: "WhatsApp", tg: "Telegram", cp: "Copy link", done: "Link copied" }
    : { wa: "واتساب", tg: "تيليجرام", cp: "نسخ الرابط", done: "تم النسخ" };

  function build() {
    if (document.querySelector(".sharebar")) return;
    var url = window.location.href.split("#")[0];
    var title = (document.title || "English Zone").split("·")[0].trim();
    var text = title + " — English Zone Interactive\n" + url;

    var wrap = document.createElement("div");
    wrap.className = "sharebar";
    wrap.innerHTML =
      '<a class="sb sb-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' +
      encodeURIComponent(text) + '">' + T.wa + "</a>" +
      '<a class="sb sb-tg" target="_blank" rel="noopener" href="https://t.me/share/url?url=' +
      encodeURIComponent(url) + "&text=" + encodeURIComponent(title) + '">' + T.tg + "</a>" +
      '<button class="sb sb-cp" type="button">' + T.cp + "</button>";
    document.body.appendChild(wrap);

    var cp = wrap.querySelector(".sb-cp");
    cp.addEventListener("click", function () {
      function done() {
        cp.textContent = T.done;
        setTimeout(function () { cp.textContent = T.cp; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, done);
      } else {
        var t = document.createElement("textarea");
        t.value = url;
        document.body.appendChild(t);
        t.select();
        try { document.execCommand("copy"); } catch (e) {}
        t.remove();
        done();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
