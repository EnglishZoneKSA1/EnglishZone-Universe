/* English Zone — Arcade games (football · bike race · anti-graffiti)
   Canvas motion graphics, HUD chips, progress ring. Data: [{"q","o":[],"a"}] */
(function () {
  "use strict";
  var EN = (document.documentElement.lang || "").indexOf("en") === 0;
  var T = EN
    ? { score: "Score", q: "Question", correct: "Correct!", wrong: "Answer:", again: "Play again",
        finished: "Great job!", yes: "GOAL!", clean: "CLEAN!", streak: "Streak" }
    : { score: "النقاط", q: "سؤال", correct: "صحيح!", wrong: "الإجابة:", again: "العب مرة أخرى",
        finished: "أحسنت!", yes: "هدف!", clean: "نظيف!", streak: "متتالي" };

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function confetti() {
    var w = document.createElement("div"); w.className = "arc-confetti"; document.body.appendChild(w);
    var c = ["#0f766e", "#f59e0b", "#ef4444", "#15803d", "#1d4ed8"];
    for (var i = 0; i < 46; i++) {
      var p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = c[i % c.length];
      p.style.animationDuration = (0.9 + Math.random() * 1.1) + "s";
      p.style.animationDelay = (Math.random() * 0.25) + "s";
      p.style.width = (5 + Math.random() * 6) + "px";
      p.style.height = (8 + Math.random() * 8) + "px";
      w.appendChild(p);
    }
    setTimeout(function () { w.remove(); }, 2400);
  }

  function toast(msg, cls) {
    var el = document.querySelector(".arc-toast");
    if (!el) { el = document.createElement("div"); el.className = "arc-toast"; document.body.appendChild(el); }
    el.textContent = msg; el.className = "arc-toast show " + (cls || "");
    clearTimeout(el._t); el._t = setTimeout(function () { el.className = "arc-toast"; }, 1300);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  /* ---------- shared shell ---------- */
  function shell(root, items, draw) {
    var wrap = document.createElement("div"); wrap.className = "arc";
    wrap.innerHTML =
      '<div class="arc-hud">' +
        '<div class="chip"><span class="ic">🎯</span>' + T.q + ' <b id="arc-q">1</b><span class="tot">/' + items.length + '</span></div>' +
        '<div class="chip"><span class="ic">⭐</span>' + T.score + ' <b id="arc-s">0</b></div>' +
        '<div class="chip"><span class="ic">🔥</span>' + T.streak + ' <b id="arc-k">0</b></div>' +
      '</div>' +
      '<div class="arc-stage"><canvas class="arc-cv" width="960" height="450"></canvas>' +
        '<div class="arc-ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" class="bg"/>' +
        '<circle cx="22" cy="22" r="18" class="fg" id="arc-ring"/></svg><span id="arc-pct">0%</span></div>' +
      '</div>' +
      '<div class="arc-ask"><p class="arc-stem" id="arc-stem"></p><div class="arc-opts" id="arc-opts"></div></div>';
    root.appendChild(wrap);

    var cv = wrap.querySelector(".arc-cv"), ctx = cv.getContext("2d");
    var st = { i: 0, score: 0, streak: 0, fx: 0, fxKind: "", t: 0, prog: 0, shake: 0 };
    var ring = wrap.querySelector("#arc-ring");

    var last = 0, raf = 0;
    function loop(ts) { var dt = Math.min(48, ts - last || 16); last = ts; st.t += dt; draw(ctx, cv, st); raf = requestAnimationFrame(loop); }
    raf = requestAnimationFrame(loop);

    function paintHud() {
      wrap.querySelector("#arc-q").textContent = st.i + 1;
      wrap.querySelector("#arc-s").textContent = st.score;
      wrap.querySelector("#arc-k").textContent = st.streak;
      var pct = Math.round(100 * st.i / items.length);
      wrap.querySelector("#arc-pct").textContent = pct + "%";
      var C = 2 * Math.PI * 18;
      ring.style.strokeDasharray = C;
      ring.style.strokeDashoffset = C * (1 - st.i / items.length);
    }

    function render() {
      var it = items[st.i];
      var stem = wrap.querySelector("#arc-stem");
      stem.textContent = it.q;
      stem.classList.remove("in"); void stem.offsetWidth; stem.classList.add("in");
      var box = wrap.querySelector("#arc-opts"); box.innerHTML = "";
      shuffle(it.o.slice()).forEach(function (opt, idx) {
        var b = document.createElement("button"); b.className = "arc-opt";
        b.innerHTML = '<span class="key">' + String.fromCharCode(65 + idx) + "</span>" + opt;
        b.dataset.ok = opt === it.a ? "1" : "0";
        b.addEventListener("click", function () {
          if (box.dataset.locked) return;
          box.dataset.locked = "1";
          var ok = b.dataset.ok === "1";
          b.classList.add(ok ? "ok" : "bad");
          Array.prototype.forEach.call(box.children, function (c) { if (c.dataset.ok === "1") c.classList.add("ok"); });
          if (ok) { st.score += 10; st.streak += 1; st.fxKind = "good"; toast(T.correct + "  +10", "good"); confetti(); }
          else { st.streak = 0; st.fxKind = "bad"; st.shake = 1; toast(T.wrong + " " + it.a, "bad"); }
          st.fx = 1; st.fxT = 0;
          paintHud();
          setTimeout(function () {
            delete box.dataset.locked;
            st.i++; st.fx = 0; st.fxKind = ""; st.shake = 0;
            if (st.i >= items.length) return finish();
            paintHud(); render();
          }, 950);
        });
        box.appendChild(b);
      });
    }

    function finish() {
      wrap.querySelector(".arc-ask").innerHTML =
        '<div class="arc-end"><div class="arc-medal">🏅</div><h3>' + T.finished + '</h3>' +
        '<p>' + T.score + ': <b>' + st.score + '</b> / ' + items.length * 10 + '</p>' +
        '<button class="btn" id="arc-again">' + T.again + '</button></div>';
      wrap.querySelector("#arc-again").addEventListener("click", function () { location.reload(); });
      confetti();
    }

    paintHud(); render();
    return { stop: function () { cancelAnimationFrame(raf); } };
  }

  /* ---------- 1. football ---------- */
  function football(root, items) {
    shell(root, items, function (ctx, cv, st) {
      var W = cv.width, H = cv.height, t = st.t / 1000;
      var sky = ctx.createLinearGradient(0, 0, 0, H * 0.7);
      sky.addColorStop(0, "#eaf7ee"); sky.addColorStop(1, "#d5ebd9");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      // sun
      ctx.fillStyle = "rgba(255,240,200,.85)"; ctx.beginPath(); ctx.arc(W * 0.86, H * 0.14, 26, 0, 7); ctx.fill();
      // stands
      ctx.fillStyle = "#c3d8c6"; ctx.fillRect(0, H * 0.5, W, H * 0.12);
      for (var i = 0; i < 80; i++) {
        var cx = (i * 29) % W, cy = H * 0.5 + (i % 3) * 9;
        ctx.fillStyle = ["#b6ccb9", "#cbdfce", "#a9c2ad"][i % 3];
        ctx.fillRect(cx, cy, 16, 9);
      }
      // grass stripes
      var gy = H * 0.62;
      ctx.fillStyle = "#cfe6cf"; ctx.fillRect(0, gy, W, H - gy);
      for (var x = 0; x < W; x += 72) {
        ctx.fillStyle = (x / 72) % 2 ? "#c6dfc6" : "#d6ead6";
        ctx.fillRect(x, gy, 72, H - gy);
      }
      // penalty arc
      ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(W / 2, gy + 40, 120, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      // goal
      var gw = 430, gh = 205, gx = W / 2 - gw / 2, gyy = H * 0.22;
      ctx.save();
      ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 8; ctx.strokeRect(gx, gyy, gw, gh);
      ctx.strokeStyle = "rgba(248,250,252,.55)"; ctx.lineWidth = 1.4;
      for (var nx = gx; nx <= gx + gw; nx += 18) { ctx.beginPath(); ctx.moveTo(nx, gyy); ctx.lineTo(nx, gyy + gh); ctx.stroke(); }
      for (var ny = gyy; ny <= gyy + gh; ny += 18) { ctx.beginPath(); ctx.moveTo(gx, ny); ctx.lineTo(gx + gw, ny); ctx.stroke(); }
      ctx.restore();
      // keeper
      var kx = gx + gw / 2 + Math.sin(t * 1.6) * 78, ky = gyy + gh - 8;
      ctx.fillStyle = "#2f3e33";
      ctx.beginPath(); ctx.arc(kx, ky - 56, 15, 0, 7); ctx.fill();
      roundRect(ctx, kx - 16, ky - 44, 32, 40, 9); ctx.fill();
      ctx.fillRect(kx - 20, ky - 8, 12, 8); ctx.fillRect(kx + 8, ky - 8, 12, 8);
      // ball path
      var bx = W / 2, by = H - 64, prog = 0;
      if (st.fx) {
        st.fxT = (st.fxT || 0) + 16;
        prog = Math.min(1, st.fxT / 720);
        var tx = st.fxKind === "good" ? gx + gw / 2 : kx;
        var ty = st.fxKind === "good" ? gyy + gh * 0.55 : ky - 30;
        bx = W / 2 + (tx - W / 2) * prog;
        by = H - 64 + (ty - (H - 64)) * prog - Math.sin(prog * Math.PI) * 110;
      }
      // shadow + ball
      ctx.fillStyle = "rgba(0,0,0,.12)";
      ctx.beginPath(); ctx.ellipse(bx, by + 18, 20, 6, 0, 0, 7); ctx.fill();
      var bg = ctx.createRadialGradient(bx - 4, by - 5, 2, bx, by, 15);
      bg.addColorStop(0, "#ffffff"); bg.addColorStop(1, "#dfe3e8");
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, 20, 0, 7); ctx.fill();
      ctx.strokeStyle = "#333"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#2b2b2b"; ctx.beginPath(); ctx.arc(bx, by, 5, 0, 7); ctx.fill();
      for (var k = 0; k < 5; k++) {
        var a = k * Math.PI * 2 / 5;
        ctx.beginPath(); ctx.arc(bx + Math.cos(a) * 13, by + Math.sin(a) * 13, 3, 0, 7); ctx.fill();
      }
      if (st.fx && st.fxKind === "good") {
        ctx.fillStyle = "rgba(21,128,61,.92)"; ctx.font = "900 54px Segoe UI, system-ui";
        ctx.textAlign = "center"; ctx.fillText("GOAL", W / 2, H * 0.2 - prog * 16);
      }
      if (!st.fx) st.fxT = 0;
    });
  }

  /* ---------- 2. bike ---------- */
  function bike(root, items) {
    shell(root, items, function (ctx, cv, st) {
      var W = cv.width, H = cv.height, s = st.t / 1000;
      var sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#eaf1fb"); sky.addColorStop(0.6, "#f2f7fd"); sky.addColorStop(1, "#e7eef7");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      // clouds
      for (var c = 0; c < 4; c++) {
        var cx = ((c * 280 + s * 26) % (W + 300)) - 150, cy = 50 + c * 26;
        ctx.fillStyle = "rgba(255,255,255,.85)";
        ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7); ctx.arc(cx + 26, cy + 6, 20, 0, 7); ctx.arc(cx - 24, cy + 8, 16, 0, 7); ctx.fill();
      }
      // hills
      for (var l = 0; l < 3; l++) {
        ctx.fillStyle = ["#d6e4f3", "#c6d9ee", "#b4cce7"][l];
        ctx.beginPath(); ctx.moveTo(0, H);
        for (var x = 0; x <= W; x += 18) {
          var y = H * 0.52 + l * 34 + Math.sin(x / 150 + s * (0.25 + l * 0.18)) * (18 - l * 4);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      }
      // trees
      for (var tr = 0; tr < 6; tr++) {
        var tx = ((tr * 210 - s * 60) % (W + 240)) - 120, ty = H * 0.72;
        ctx.fillStyle = "#7f9b7f"; ctx.fillRect(tx - 3, ty - 46, 6, 46);
        ctx.fillStyle = "#93b193"; ctx.beginPath(); ctx.arc(tx, ty - 56, 20, 0, 7); ctx.fill();
      }
      // road
      ctx.fillStyle = "#d8dde4"; ctx.fillRect(0, H * 0.78, W, H);
      ctx.fillStyle = "#f8fafc";
      for (var d = -80; d < W + 80; d += 100) { ctx.fillRect(d + ((s * 260) % 100), H * 0.9, 48, 5); }
      // bike + rider
      var cx = W * 0.28, cy = H * 0.74, a = s * 7;
      ctx.strokeStyle = "#1f2937"; ctx.lineWidth = 5;
      [0, 78].forEach(function (dx) {
        ctx.beginPath(); ctx.arc(cx + dx, cy, 34, 0, 7); ctx.stroke();
        for (var k2 = 0; k2 < 6; k2++) {
          var ang = a + k2 * Math.PI / 3;
          ctx.beginPath(); ctx.moveTo(cx + dx, cy); ctx.lineTo(cx + dx + Math.cos(ang) * 31, cy + Math.sin(ang) * 31);
          ctx.lineWidth = 2.4; ctx.stroke(); ctx.lineWidth = 5;
        }
      });
      ctx.strokeStyle = "#0f766e"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, cy - 26); ctx.lineTo(cx + 38, cy - 40); ctx.lineTo(cx + 74, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 38, cy - 40); ctx.lineTo(cx + 34, cy - 6); ctx.stroke();
      ctx.fillStyle = "#0f766e";
      ctx.beginPath(); ctx.arc(cx + 36, cy - 62, 12, 0, 7); ctx.fill();
      roundRect(ctx, cx + 28, cy - 52, 16, 26, 7); ctx.fill();
      // speed lines
      ctx.strokeStyle = "rgba(15,118,110,.25)"; ctx.lineWidth = 3;
      for (var sl = 0; sl < 4; sl++) {
        var sx = cx - 40 - sl * 26, sy2 = cy - 10 + sl * 8;
        ctx.beginPath(); ctx.moveTo(sx, sy2); ctx.lineTo(sx - 26, sy2); ctx.stroke();
      }
      if (st.fx && st.fxKind === "good") {
        st.fxT = (st.fxT || 0) + 16;
        var up = Math.min(70, st.fxT / 8);
        ctx.fillStyle = "rgba(15,118,110,.9)"; ctx.font = "900 30px Segoe UI, system-ui"; ctx.textAlign = "center";
        ctx.fillText("+10", W * 0.62, H * 0.26 - up);
      } else { st.fxT = 0; }
    });
  }

  /* ---------- 3. anti-graffiti ---------- */
  function graffiti(root, items) {
    shell(root, items, function (ctx, cv, st) {
      var W = cv.width, H = cv.height, t = st.t / 1000;
      // wall
      var wall = ctx.createLinearGradient(0, 0, 0, H);
      wall.addColorStop(0, "#f7f7f8"); wall.addColorStop(1, "#eceef1");
      ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
      for (var y = 0; y < H; y += 30) {
        ctx.strokeStyle = "#e0e3e8"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        for (var x = ((y / 30) % 2 ? 45 : 0); x < W; x += 90) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 30); ctx.stroke();
        }
      }
      // splats
      var cols = ["#e11d48", "#7c3aed", "#0ea5e9", "#f59e0b", "#22c55e"];
      for (var i = 0; i < 8; i++) {
        var cx = 90 + (i * 137) % (W - 180), cy = 80 + (i * 67) % (H - 190);
        ctx.fillStyle = cols[i % cols.length] + "5c";
        ctx.beginPath(); ctx.ellipse(cx, cy, 30 + (i % 3) * 10, 24 + (i % 2) * 12, i, 0, 7); ctx.fill();
        ctx.fillStyle = cols[(i + 2) % cols.length] + "4d";
        ctx.beginPath(); ctx.arc(cx + 34, cy + 12, 8, 0, 7); ctx.fill();
      }
      // sponge with shine
      var sx = W * 0.5 + Math.sin(t * 1.4) * 190, sy = H * 0.55 + Math.cos(t * 1.1) * 80;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.sin(t) * 0.25);
      ctx.fillStyle = st.fx && st.fxKind === "good" ? "#15803d" : "#1f2937";
      roundRect(ctx, -40, -24, 80, 48, 10); ctx.fill();
      ctx.fillStyle = "#34d399"; roundRect(ctx, -34, 8, 68, 9, 4); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.28)"; roundRect(ctx, -30, -18, 26, 10, 5); ctx.fill();
      ctx.restore();
      if (st.fx && st.fxKind === "good") {
        for (var p = 0; p < 12; p++) {
          var ang = p * 0.9 + t, r = 30 + p * 4;
          ctx.fillStyle = "rgba(21,128,61,.45)";
          ctx.beginPath(); ctx.arc(sx + Math.cos(ang) * r, sy + Math.sin(ang) * r, 3.5, 0, 7); ctx.fill();
        }
        ctx.fillStyle = "rgba(21,128,61,.92)"; ctx.font = "900 34px Segoe UI, system-ui";
        ctx.textAlign = "center"; ctx.fillText("CLEAN!", W / 2, 62);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-arcade]").forEach(function (root) {
      var items;
      try { items = JSON.parse(root.dataset.items || "[]"); } catch (e) { items = []; }
      if (!items.length) return;
      var kind = root.dataset.arcade;
      if (kind === "football") football(root, items);
      else if (kind === "bike") bike(root, items);
      else if (kind === "graffiti") graffiti(root, items);
    });
  });
})();
