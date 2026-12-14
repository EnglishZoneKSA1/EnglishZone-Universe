/* English Zone — Wordwall-style activities: random wheel · open the box · missing word */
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
    for (var i = 0; i < 55; i++) { var p = el("i", "cf"); p.style.left = Math.random() * 100 + "%"; p.style.background = c[i % c.length]; p.style.animationDuration = (1.4 + Math.random() * 1.5) + "s"; }
    setTimeout(function () { w.remove(); }, 3000);
  }

  /* ---------- RANDOM WHEEL ---------- */
  function wheel(root) {
    var items = JSON.parse(root.dataset.items || "[]");
    if (!items.length) return;
    var wrap = el("div", "wheel-wrap");
    wrap.innerHTML = '<canvas id="wcv" width="520" height="520" style="max-width:100%"></canvas>' +
      '<div class="row" style="justify-content:center"><button class="btn" id="wspin">🎡 أدر العجلة</button></div>' +
      '<div id="wres" class="wheel-res"></div>';
    root.appendChild(wrap);
    var cv = $("#wcv"), ctx = cv.getContext("2d");
    var N = Math.min(items.length, 8), ang = 0, spinning = false;
    var colors = ["#C8102E", "#0f766e", "#f59e0b", "#1d4ed8", "#15803d", "#7c3aed", "#e11d48", "#0891b2"];
    function draw() {
      var cx = 260, cy = 260, r = 240;
      ctx.clearRect(0, 0, 520, 520);
      for (var i = 0; i < N; i++) {
        var a0 = ang + i * 2 * Math.PI / N, a1 = a0 + 2 * Math.PI / N;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a1); ctx.closePath();
        ctx.fillStyle = colors[i % colors.length]; ctx.fill();
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(a0 + (a1 - a0) / 2);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 15px Segoe UI, sans-serif"; ctx.textAlign = "right";
        var label = items[i].t.length > 18 ? items[i].t.slice(0, 17) + "…" : items[i].t;
        ctx.fillText(label, r - 16, 5); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
      ctx.strokeStyle = "#C8102E"; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy - r - 16); ctx.lineTo(cx - 16, cy - r + 10); ctx.lineTo(cx + 16, cy - r + 10);
      ctx.closePath(); ctx.fillStyle = "#C8102E"; ctx.fill();
    }
    function spin() {
      if (spinning) return;
      spinning = true;
      var target = ang + Math.PI * 2 * (4 + Math.random() * 3) + Math.random() * Math.PI * 2;
      var start = ang, t0 = performance.now(), dur = 2600;
      var res = $("#wres"); if (res) res.textContent = "";
      function frame(t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        ang = start + (target - start) * e;
        draw();
        if (k < 1) requestAnimationFrame(frame);
        else {
          spinning = false;
          var norm = ((Math.PI * 1.5 - ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          var idx = Math.floor(norm / (Math.PI * 2 / N)) % N;
          var it = items[idx];
          if (res) res.innerHTML = '<div class="wheel-card"><div class="wc-q">' + it.t + '</div>' +
            '<div class="wc-a" style="display:none">' + (it.a || "") + '</div>' +
            '<button class="btn ghost" id="wshow">اعرض الإجابة</button></div>';
          var b = $("#wshow");
          if (b) b.addEventListener("click", function () {
            var a = $(".wc-a"); if (a) a.style.display = "block"; b.remove();
            burst();
          });
        }
      }
      requestAnimationFrame(frame);
    }
    $("#wspin").addEventListener("click", spin);
    draw();
  }

  /* ---------- OPEN THE BOX ---------- */
  function openbox(root) {
    var items = JSON.parse(root.dataset.items || "[]");
    if (!items.length) return;
    var grid = el("div", "ob-grid");
    var score = 0, done = 0;
    var hud = el("div", "hud", '<span>🎁 الصناديق <b id="obd">0</b>/' + items.length + '</span><span>⭐ النقاط <b id="obs">0</b></span>');
    root.appendChild(hud); root.appendChild(grid);
    shuffle(items.slice()).forEach(function (it, i) {
      var b = el("button", "ob-box", '<span>' + (i + 1) + '</span>');
      b.addEventListener("click", function () {
        if (b.classList.contains("opened")) return;
        b.classList.add("opened");
        var card = el("div", "ob-card");
        card.innerHTML = '<div class="ob-t">' + it.t + '</div>' +
          '<div class="ob-a" style="display:none">' + (it.a || "") + '</div>' +
          '<div class="row"><button class="btn ghost" id="oba">اعرض الإجابة</button>' +
          '<button class="btn" id="obok">أجبت صحيحًا</button></div>';
        b.innerHTML = ""; b.appendChild(card);
        card.querySelector("#oba").addEventListener("click", function () {
          card.querySelector(".ob-a").style.display = "block"; this.remove();
        });
        card.querySelector("#obok").addEventListener("click", function () {
          score += 10; done++;
          $("#obs").textContent = score; $("#obd").textContent = done;
          if (done === items.length) { burst(); toast("🎉 فتحت كل الصناديق"); }
          this.remove();
        });
      });
      grid.appendChild(b);
    });
  }

  /* ---------- MISSING WORD ---------- */
  function missing(root) {
    var items = JSON.parse(root.dataset.items || "[]");
    if (!items.length) return;
    var i = 0, score = 0;
    var box = el("div", "mw-box");
    box.innerHTML = '<div class="quiz-hud"><span>🎯 جملة <b id="mwi">1</b>/' + items.length + '</span>' +
      '<span>⭐ النقاط <b id="mws">0</b></span></div><div class="ez-prog"><i id="mwprog"></i></div>' +
      '<p class="mw-sentence" id="mwsent"></p><div class="mw-bank" id="mwb"></div><div class="fb" id="mwf"></div>';
    root.appendChild(box);
    function render() {
      var it = items[i];
      $("#mwi").textContent = i + 1; var mp = $("#mwprog"); if (mp) mp.style.width = (i / items.length * 100) + "%";
      var ms = $("#mwsent"); ms.classList.remove("in"); void ms.offsetWidth; ms.classList.add("in");
      $("#mwsent").innerHTML = it.q.replace("______", '<span class="gap-slot">______</span>');
      var bank = $("#mwb"); bank.innerHTML = "";
      shuffle(it.o.slice()).forEach(function (w, k) {
        var b = el("button", "opt", '<span class="key">' + "ABCD"[k] + "</span>" + w);
        b.dataset.ok = w === it.a ? "1" : "0";
        b.addEventListener("click", function () {
          if (box.dataset.locked) return;
          var ok = b.dataset.ok === "1";
          $$("#mwb .opt", box).forEach(function (o) { if (o.dataset.ok === "1") o.classList.add("ok"); });
          if (!ok) b.classList.add("bad");
          var slot = $(".gap-slot");
          if (slot) { slot.textContent = w; slot.style.color = ok ? "#15803d" : "#b91c1c"; }
          $("#mwf").textContent = ok ? "✔ صحيح" : "✘ الصحيح: " + it.a;
          $("#mwf").className = "fb " + (ok ? "ok" : "bad");
          if (ok) { score += 10; $("#mws").textContent = score; }
          box.dataset.locked = "1";
          setTimeout(function () {
            delete box.dataset.locked;
            i++;
            if (i >= items.length) {
              box.innerHTML = '<div class="quiz-end"><div class="ez-medal">🏆</div><h3>أحسنت!</h3><p>النقاط: <b>' + score + "</b></p>" +
                '<button class="btn" id="mwagain">العب مرة أخرى</button></div>';
              $("#mwagain").addEventListener("click", function () { location.reload(); });
              burst(); return;
            }
            render();
          }, 900);
        });
        bank.appendChild(b);
      });
      $("#mwf").textContent = "";
    }
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    $$("[data-game=wheel]").forEach(wheel);
    $$("[data-game=openbox]").forEach(openbox);
    $$("[data-game=missing]").forEach(missing);
  });
})();
