/* English Zone — extra game: Listen & Choose (uses the browser speech synthesis, free) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function toast(m) { var t = $("#toast"); if (!t) { t = el("div", "toast"); t.id = "toast"; document.body.appendChild(t); } t.textContent = m; t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove("show"); }, 1500); }
  function burst() {
    var w = el("div", "confetti"); document.body.appendChild(w);
    var c = ["#0f766e", "#C8102E", "#f59e0b", "#15803d", "#1d4ed8"];
    for (var i = 0; i < 55; i++) { var p = el("i", "cf"); p.style.left = Math.random() * 100 + "%"; p.style.background = c[i % c.length]; p.style.animationDuration = (1.4 + Math.random() * 1.5) + "s"; w.appendChild(p); }
    setTimeout(function () { w.remove(); }, 3000);
  }

  function speak(text, lang) {
    if (!("speechSynthesis" in window)) { toast("المتصفح لا يدعم النطق — اقرأ الكلمة مع المعلم"); return; }
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = lang || "en-US";
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  }

  function listen(root) {
    var items = JSON.parse(root.dataset.items || "[]");
    if (!items.length) return;
    var i = 0, score = 0;
    var box = el("div", "quiz-box");
    box.innerHTML = '<div class="quiz-hud"><span>🎧 كلمة <b id="li">1</b>/' + items.length +
      '</span><span>⭐ النقاط <b id="ls">0</b></span></div><div class="ez-prog"><i id="lprog"></i></div>' +
      '<div style="text-align:center;margin:18px 0">' +
      '<button class="ez-listen-btn" id="lplay">🔊 استمع للكلمة</button>' +
      '<p class="meta" style="color:#6b7280;font-size:13px;margin-top:8px" id="lhint">اضغط للاستماع ثم اختر الكلمة الصحيحة</p></div>' +
      '<div class="qopts" id="lopts"></div><div class="fb" id="lfb"></div>';
    root.appendChild(box);

    function render() {
      var it = items[i];
      $("#li").textContent = i + 1; var lp = $("#lprog"); if (lp) lp.style.width = (i / items.length * 100) + "%";
      $("#lfb").textContent = "";
      var opts = $("#lopts"); opts.innerHTML = "";
      shuffle(it.o.slice()).forEach(function (w, k) {
        var b = el("button", "opt", '<span class="key">' + "ABCD"[k] + "</span>" + w);
        b.dataset.ok = w === it.a ? "1" : "0";
        b.addEventListener("click", function () {
          if (b.parentElement.dataset.locked) return;
          opts.dataset.locked = "1";
          var ok = b.dataset.ok === "1";
          $$(".opt", opts).forEach(function (o) { if (o.dataset.ok === "1") o.classList.add("ok"); });
          if (!ok) b.classList.add("bad");
          if (ok) { score += 10; $("#ls").textContent = score; }
          $("#lfb").textContent = ok ? "✔ صحيح" : "✘ الكلمة: " + it.a;
          $("#lfb").className = "fb " + (ok ? "ok" : "bad");
          setTimeout(function () {
            delete opts.dataset.locked;
            i++;
            if (i >= items.length) {
              box.innerHTML = '<div class="quiz-end"><div class="ez-medal">🏆</div><h3>أحسنت!</h3><p>النقاط: <b>' + score + "</b></p>" +
                '<button class="btn" id="again">العب مرة أخرى</button></div>';
              $("#again").addEventListener("click", function () { location.reload(); });
              if (score >= items.length * 6) burst();
              return;
            }
            render();
          }, 900);
        });
        opts.appendChild(b);
      });
      speak(it.a);
    }
    $("#lplay").addEventListener("click", function () { speak(items[i].a); });
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    $$("[data-game=listen]").forEach(listen);
  });
})();
