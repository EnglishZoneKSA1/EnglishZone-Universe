/* English Zone — sorting game: put each word in the right box (click to move) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function toast(m) { var t = $("#toast"); if (!t) { t = el("div", "toast"); t.id = "toast"; document.body.appendChild(t); } t.textContent = m; t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove("show"); }, 1500); }
  function burst() {
    var w = el("div", "confetti"); document.body.appendChild(w);
    var c = ["#0f766e", "#111", "#b45309", "#15803d"];
    for (var i = 0; i < 50; i++) { var p = el("i", "cf"); p.style.left = Math.random() * 100 + "%"; p.style.background = c[i % c.length]; p.style.animationDuration = (1.4 + Math.random() * 1.5) + "s"; w.appendChild(p); }
    setTimeout(function () { w.remove(); }, 3000);
  }

  function sort(root) {
    var data = JSON.parse(root.dataset.items || "[]");
    if (!data.length) return;
    var box = el("div", "sort-wrap");
    box.innerHTML = '<p class="meta" style="color:#6b7280;font-size:13px">اضغط الكلمة ثم اضغط الصندوق المناسب (أو اسحبها).</p>' +
      '<div class="sort-bank" id="sbank"></div>' +
      '<div class="sort-zones"><div class="zone" data-zone="this"><h4>من الوحدة</h4><div class="drop"></div></div>' +
      '<div class="zone" data-zone="other"><h4>ليست من الوحدة</h4><div class="drop"></div></div></div>' +
      '<div class="row"><button class="btn ghost" id="scheck">تحقق</button></div><div class="fb" id="sfb"></div>';
    root.appendChild(box);
    var picked = null;
    shuffle(data.slice()).forEach(function (it) {
      var chip = el("button", "pair tok", it.w);
      chip.dataset.this = it.this ? "1" : "0";
      chip.addEventListener("click", function () {
        $$(".tok.sel", box).forEach(function (x) { x.classList.remove("sel"); });
        chip.classList.add("sel"); picked = chip;
      });
      $("#sbank").appendChild(chip);
    });
    $$(".zone").forEach(function (z) {
      z.addEventListener("click", function () {
        if (!picked) { toast("اختر كلمة أولًا"); return; }
        picked.classList.remove("sel");
        z.querySelector(".drop").appendChild(picked);
        picked = null;
      });
    });
    $("#scheck").addEventListener("click", function () {
      var ok = 0, total = 0, wrong = [];
      $$(".zone").forEach(function (z) {
        $$(".tok", z.querySelector(".drop")).forEach(function (c) {
          total++;
          var isThis = z.dataset.zone === "this";
          var correct = (c.dataset.this === "1") === isThis;
          c.classList.remove("ok", "bad");
          c.classList.add(correct ? "ok" : "bad");
          if (correct) ok++; else wrong.push(c.textContent);
        });
      });
      var leftover = $$("#sbank .tok").length;
      var fb = $("#sfb");
      fb.textContent = "✔ " + ok + " / " + total + (leftover ? " — بقيت " + leftover + " كلمة في البنك" : "");
      fb.className = "fb " + (ok === total && !leftover ? "ok" : "bad");
      if (ok === total && !leftover && total) burst();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    $$("[data-game=sort]").forEach(sort);
  });
})();
