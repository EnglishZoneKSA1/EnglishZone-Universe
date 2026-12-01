/* English Zone — Arcade games (football · bike race · anti-graffiti).
   Data-driven from data-items: [{q, o:[...], a}] . Canvas motion graphics. */
(function () {
  "use strict";
  var EN = (document.documentElement.lang || "").indexOf("en") === 0;
  var T = EN
    ? { score: "Score", q: "Question", correct: "Correct!", wrong: "Wrong — answer:", again: "Play again",
        finished: "Finished!", of: "of", shoot: "Shoot", next: "Next", yes: "GOAL!", save: "Saved!" }
    : { score: "النقاط", q: "سؤال", correct: "صحيح!", wrong: "خطأ — الإجابة:", again: "العب مرة أخرى",
        finished: "انتهيت!", of: "من", shoot: "سدد", next: "التالي", yes: "هدف!", save: "صدّها الحارس!" };

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function toast(msg, cls) {
    var el = document.querySelector(".arc-toast");
    if (!el) { el = document.createElement("div"); el.className = "arc-toast"; document.body.appendChild(el); }
    el.textContent = msg; el.className = "arc-toast show " + (cls || "");
    clearTimeout(el._t); el._t = setTimeout(function () { el.className = "arc-toast"; }, 1200);
  }

  function confetti() {
    var wrap = document.createElement("div"); wrap.className = "arc-confetti"; document.body.appendChild(wrap);
    var colors = ["#0f766e", "#111", "#b45309", "#15803d"];
    for (var i = 0; i < 40; i++) {
      var p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (1 + Math.random() * 1.2) + "s";
      p.style.animationDelay = (Math.random() * 0.3) + "s";
      wrap.appendChild(p);
    }
    setTimeout(function () { wrap.remove(); }, 2600);
  }

  /* ---------- shared shell ---------- */
  function shell(root, items, draw, onAnswer) {
    var wrap = document.createElement("div"); wrap.className = "arc";
    wrap.innerHTML =
      '<div class="arc-hud"><span>' + T.q + ' <b id="arc-q">1</b>/' + items.length + '</span>' +
      '<span>' + T.score + ': <b id="arc-s">0</b></span></div>' +
      '<canvas class="arc-cv" width="900" height="420"></canvas>' +
      '<div class="arc-ask"><p class="arc-stem" id="arc-stem"></p><div class="arc-opts" id="arc-opts"></div></div>';
    root.appendChild(wrap);
    var cv = wrap.querySelector(".arc-cv"), ctx = cv.getContext("2d");
    var state = { i: 0, score: 0, fx: 0, fxKind: "" };
    var anim = null;

    function step(dt) { state.t = (state.t || 0) + dt; draw(ctx, cv, state); anim = requestAnimationFrame(loop); }
    var last = 0;
    function loop(ts) { var dt = Math.min(50, ts - last || 16); last = ts; step(dt); }
    anim = requestAnimationFrame(loop);

    function render() {
      var it = items[state.i];
      wrap.querySelector("#arc-q").textContent = state.i + 1;
      wrap.querySelector("#arc-s").textContent = state.score;
      var st = wrap.querySelector("#arc-stem"); st.textContent = it.q;
      st.classList.remove("in"); void st.offsetWidth; st.classList.add("in");
      var box = wrap.querySelector("#arc-opts"); box.innerHTML = "";
      shuffle(it.o.slice()).forEach(function (opt) {
        var b = document.createElement("button"); b.className = "arc-opt"; b.textContent = opt;
        b.dataset.ok = opt === it.a ? "1" : "0";
        b.addEventListener("click", function () {
          if (box.dataset.locked) return;
          box.dataset.locked = "1";
          var ok = b.dataset.ok === "1";
          b.classList.add(ok ? "ok" : "bad");
          Array.prototype.forEach.call(box.children, function (c) { if (c.dataset.ok === "1") c.classList.add("ok"); });
          if (ok) { state.score += 10; state.fxKind = "good"; toast(T.correct + " " + T.yes, "good"); confetti(); }
          else { state.fxKind = "bad"; toast(T.wrong + " " + it.a, "bad"); }
          state.fx = 1;
          if (onAnswer) onAnswer(ok, it);
          wrap.querySelector("#arc-s").textContent = state.score;
          setTimeout(function () {
            delete box.dataset.locked;
            state.i++;
            state.fx = 0; state.fxKind = "";
            if (state.i >= items.length) return finish();
            render();
          }, 900);
        });
        box.appendChild(b);
      });
    }

    function finish() {
      wrap.querySelector(".arc-ask").innerHTML =
        '<div class="arc-end"><h3>' + T.finished + '</h3><p>' + T.score + ': <b>' + state.score +
        '</b> / ' + items.length * 10 + '</p><button class="btn" id="arc-again">' + T.again + '</button></div>';
      wrap.querySelector("#arc-again").addEventListener("click", function () { location.reload(); });
    }

    render();
    return { stop: function () { cancelAnimationFrame(anim); } };
  }

  /* ---------- 1. football ---------- */
  function football(root, items) {
    shell(root, items, function (ctx, cv, st) {
      var W = cv.width, H = cv.height;
      var sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#eef6ef"); sky.addColorStop(1, "#dfeae1");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      // grass
      ctx.fillStyle = "#cfe3cf"; ctx.fillRect(0, H * 0.62, W, H);
      for (var x = 0; x < W; x += 60) { ctx.fillStyle = x % 120 === 0 ? "#c6dcc6" : "#d3e6d3"; ctx.fillRect(x, H * 0.62, 60, H); }
      // crowd
      for (var i = 0; i < 60; i++) {
        ctx.fillStyle = i % 3 === 0 ? "#b9c9b9" : "#c9d8c9";
        ctx.fillRect((i * 37) % W, H * 0.55 + (i % 4) * 6, 18, 10);
      }
      // goal
      var gx = W / 2 - 150, gy = H * 0.30, gw = 300, gh = 150;
      ctx.strokeStyle = "#222"; ctx.lineWidth = 6;
      ctx.strokeRect(gx, gy, gw, gh);
      ctx.lineWidth = 1.5; ctx.strokeStyle = "#9aa89a";
      for (var gxi = gx; gxi <= gx + gw; gxi += 20) { ctx.beginPath(); ctx.moveTo(gxi, gy); ctx.lineTo(gxi, gy + gh); ctx.stroke(); }
      for (var gyi = gy; gyi <= gy + gh; gyi += 20) { ctx.beginPath(); ctx.moveTo(gx, gyi); ctx.lineTo(gx + gw, gyi); ctx.stroke(); }
      // keeper
      var kx = gx + gw / 2 + Math.sin((st.t || 0) / 900) * 70;
      ctx.fillStyle = "#3a4a3a";
      ctx.beginPath(); ctx.arc(kx, gy + gh - 26, 9, 0, 7); ctx.fill();
      ctx.fillRect(kx - 7, gy + gh - 18, 14, 30);
      // ball
      var t = st.fx ? Math.min(1, (st.t % 100000) * 0) : 0;
      var bx = W / 2, by = H * 0.80;
      if (st.fx) {
        var p = Math.min(1, (Date.now() % 100000) / 1000);
        var prog = Math.min(1, ((st.fxT = (st.fxT || 0) + 16) / 700));
        bx = W / 2 + (st.fxKind === "good" ? (gx + gw / 2 - W / 2) * prog : (kx - W / 2) * prog);
        by = H * 0.80 + (gy + gh - 20 - H * 0.80) * prog - Math.sin(prog * Math.PI) * 80;
      }
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#333"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bx, by, 12, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(bx, by, 4, 0, 7); ctx.fill();
      if (!st.fx) st.fxT = 0;
      if (st.fx && st.fxKind === "good") {
        ctx.fillStyle = "rgba(21,128,61,.9)"; ctx.font = "bold 46px Segoe UI, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("GOAL", W / 2, H * 0.22);
      }
    }, null);
  }

  /* ---------- 2. bike ---------- */
  function bike(root, items) {
    var shellRef = shell(root, items, function (ctx, cv, st) {
      var W = cv.width, H = cv.height;
      var sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#eef3f8"); sky.addColorStop(1, "#e3ebf3");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      var s = (st.t || 0) / 1000;
      // hills parallax
      for (var layer = 0; layer < 3; layer++) {
        ctx.fillStyle = ["#d6e2ec", "#c8d8e6", "#b9cddd"][layer];
        ctx.beginPath(); ctx.moveTo(0, H);
        for (var x = 0; x <= W; x += 20) {
          var y = H * 0.55 + layer * 30 + Math.sin((x / 160) + s * (0.2 + layer * 0.15)) * (16 - layer * 4);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      }
      // road
      ctx.fillStyle = "#d9d9de"; ctx.fillRect(0, H * 0.78, W, H);
      ctx.fillStyle = "#fff"; for (var d = 0; d < W; d += 80) { var off = (s * 220) % 80; ctx.fillRect(d - off, H * 0.88, 40, 4); }
      // rider
      var cx = W * 0.30, cy = H * 0.74;
      ctx.strokeStyle = "#222"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 66, cy, 26, 0, 7); ctx.stroke();
      var a = s * 6;
      ctx.lineWidth = 3;
      for (var w = 0; w < 2; w++) {
        var wx = cx + w * 66;
        for (var k = 0; k < 6; k++) {
          var ang = a + k * Math.PI / 3;
          ctx.beginPath(); ctx.moveTo(wx, cy); ctx.lineTo(wx + Math.cos(ang) * 24, cy + Math.sin(ang) * 24); ctx.stroke();
        }
      }
      ctx.fillStyle = "#0f766e"; ctx.beginPath(); ctx.arc(cx + 33, cy - 44, 11, 0, 7); ctx.fill();
      ctx.fillRect(cx + 27, cy - 34, 13, 26);
      ctx.strokeStyle = "#0f766e"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, cy - 30); ctx.lineTo(cx + 40, cy - 34); ctx.stroke();
      if (st.fx && st.fxKind === "good") {
        ctx.fillStyle = "rgba(15,118,110,.85)"; ctx.font = "bold 28px Segoe UI, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("+10", W * 0.62, H * 0.28 - Math.min(60, (st.fxT = (st.fxT || 0) + 16) / 6));
      }
      if (!st.fx) st.fxT = 0;
    }, null);
  }

  /* ---------- 3. anti-graffiti ---------- */
  function graffiti(root, items) {
    shell(root, items, function (ctx, cv, st) {
      var W = cv.width, H = cv.height;
      ctx.fillStyle = "#eceff1"; ctx.fillRect(0, 0, W, H);
      // wall bricks
      ctx.strokeStyle = "#dde2e6"; ctx.lineWidth = 1;
      for (var y = 0; y < H; y += 26) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        for (var x = (y / 26) % 2 ? 40 : 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 26); ctx.stroke(); }
      }
      // paint splats
      for (var i = 0; i < 7; i++) {
        var cx = 80 + (i * 127) % (W - 160), cy = 70 + (i * 61) % (H - 160);
        ctx.fillStyle = ["#e11d48", "#7c3aed", "#0ea5e9", "#f59e0b"][i % 4] + "33";
        ctx.beginPath(); ctx.arc(cx, cy, 26 + (i % 3) * 8, 0, 7); ctx.fill();
      }
      // sponge
      var sx = W * 0.5 + Math.sin((st.t || 0) / 420) * 180, sy = H * 0.55 + Math.cos((st.t || 0) / 520) * 90;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.sin((st.t || 0) / 600) * 0.3);
      ctx.fillStyle = st.fx && st.fxKind === "good" ? "#15803d" : "#111";
      ctx.fillRect(-34, -20, 68, 40);
      ctx.fillStyle = "#fff"; ctx.fillRect(-30, 6, 60, 6);
      ctx.restore();
      if (st.fx && st.fxKind === "good") {
        for (var p = 0; p < 10; p++) {
          ctx.fillStyle = "rgba(21,128,61,.5)";
          ctx.beginPath(); ctx.arc(sx + Math.cos(p) * 40, sy + Math.sin(p) * 30, 4, 0, 7); ctx.fill();
        }
        ctx.fillStyle = "rgba(21,128,61,.9)"; ctx.font = "bold 30px Segoe UI, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("CLEAN!", W / 2, 60);
      }
    }, null);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-arcade]").forEach(function (root) {
      var items = JSON.parse(root.dataset.items || "[]");
      if (!items.length) return;
      var kind = root.dataset.arcade;
      if (kind === "football") football(root, items);
      else if (kind === "bike") bike(root, items);
      else if (kind === "graffiti") graffiti(root, items);
    });
  });
})();
