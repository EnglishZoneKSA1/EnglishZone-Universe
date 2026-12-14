/* English Zone — educational games engine (vanilla JS, no dependencies) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function toast(msg) {
    var t = $("#toast");
    if (!t) { t = el("div", "toast", ""); t.id = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove("show"); }, 1500);
  }
  function burst() {
    var w = el("div", "confetti", ""); document.body.appendChild(w);
    var c = ["#0f766e", "#C8102E", "#f59e0b", "#15803d", "#1d4ed8"];
    for (var i = 0; i < 60; i++) {
      var p = el("i", "cf"); p.style.left = Math.random() * 100 + "%";
      p.style.background = c[i % c.length];
      p.style.animationDuration = (1.4 + Math.random() * 1.6) + "s";
      p.style.animationDelay = (Math.random() * .4) + "s";
      w.appendChild(p);
    }
    setTimeout(function () { w.remove(); }, 3200);
  }

  /* ---------------- MEMORY ---------------- */
  function memory(root) {
    var pairs = JSON.parse(root.dataset.pairs || "[]");
    if (!pairs.length) return;
    var deck = [];
    pairs.forEach(function (p, i) {
      deck.push({ k: i, kind: "a", text: p[0] });
      deck.push({ k: i, kind: "b", text: p[1], img: p[2] || null });
    });
    shuffle(deck);
    var board = el("div", "mem-grid"), moves = 0, found = 0, lock = false, first = null;
    var hud = el("div", "hud", '<span>🎯 الحركات <b id="mv">0</b></span><span>⭐ الأزواج <b id="fd">0</b>/' + pairs.length + "</span>");
    var prog = el("div", "ez-prog", "<i></i>"); root.appendChild(prog);
    root.appendChild(hud);
    root.appendChild(board);
    deck.forEach(function (card) {
      var c = el("button", "mem-card");
      c.innerHTML = '<span class="face front">?</span><span class="face back">' +
        (card.img ? '<img src="' + card.img + '" alt="">' : card.text) + "</span>";
      c.addEventListener("click", function () {
        if (lock || c.classList.contains("done") || c === first) return;
        c.classList.add("flip");
        if (!first) { first = c; first._k = card.k; return; }
        moves++; var mv = $("#mv"); if (mv) mv.textContent = moves;
        if (first._k === card.k) {
          first.classList.add("done"); c.classList.add("done");
          first = null; found++;
          var fd = $("#fd"); if (fd) fd.textContent = found; prog.firstChild.style.width = (found / pairs.length * 100) + "%";
          toast("✔ زوج صحيح");
          if (found === pairs.length) { burst(); toast("🎉 أنهيت اللعبة في " + moves + " حركة"); }
        } else {
          lock = true;
          var a = first; first = null;
          setTimeout(function () {
            a.classList.remove("flip"); c.classList.remove("flip"); lock = false;
          }, 650);
        }
      });
      board.appendChild(c);
    });
  }

  /* ---------------- QUIZ RUSH ---------------- */
  function quiz(root) {
    var qs = JSON.parse(root.dataset.questions || "[]");
    if (!qs.length) return;
    var i = 0, score = 0, streak = 0, best = 0, timer = null, left = 20;
    var box = el("div", "quiz-box");
    box.innerHTML = '<div class="quiz-hud"><span>🎯 سؤال <b id="qi">1</b>/' + qs.length +
      '</span><span>⭐ النقاط <b id="qs">0</b></span><span>🔥 التتابع <b id="qst">0</b></span>' +
      '<span class="qtime"><i id="qbar"></i></span></div><div class="ez-prog"><i id="qprog"></i></div>' +
      '<h3 class="qstem" id="qstem"></h3><div class="qopts" id="qopts"></div>' +
      '<div class="fb" id="qfb"></div>';
    root.appendChild(box);

    function tick() {
      left -= 0.1;
      var bar = $("#qbar"); if (bar) bar.style.width = Math.max(0, (left / 20) * 100) + "%";
      if (left <= 0) { clearInterval(timer); answer(null); }
    }
    function answer(btn) {
      clearInterval(timer);
      var q = qs[i];
      var ok = btn && btn.dataset.ok === "1";
      $$(".qopts .opt", box).forEach(function (o) {
        if (o.dataset.ok === "1") o.classList.add("ok");
      });
      if (btn && !ok) btn.classList.add("bad");
      var fb = $("#qfb");
      if (ok) { score += 10 + Math.max(0, Math.round(left)); streak++; best = Math.max(best, streak); }
      else streak = 0;
      fb.textContent = ok ? "✔ صحيح! +" + (10 + Math.round(left)) : "✘ الإجابة: " + q.a;
      fb.className = "fb " + (ok ? "ok" : "bad");
      $("#qs").textContent = score; $("#qst").textContent = streak;
      setTimeout(next, 900);
    }
    function next() {
      i++;
      if (i >= qs.length) { finish(); return; }
      render();
    }
    function render() {
      var q = qs[i];
      $("#qi").textContent = i + 1; var qp = $("#qprog"); if (qp) qp.style.width = (i / qs.length * 100) + "%";
      var st = $("#qstem"); st.classList.remove("in"); void st.offsetWidth; st.classList.add("in");
      $("#qstem").textContent = q.q;
      var opts = $("#qopts"); opts.innerHTML = "";
      shuffle(q.o.slice()).forEach(function (o, k) {
        var b = el("button", "opt", '<span class="key">' + "ABCD"[k] + "</span>" + o);
        b.dataset.ok = o === q.a ? "1" : "0";
        b.addEventListener("click", function () { if (!b.disabled) { $$(".qopts .opt", box).forEach(function (x) { x.disabled = true; }); answer(b); } });
        opts.appendChild(b);
      });
      $("#qfb").textContent = "";
      left = 20; clearInterval(timer); timer = setInterval(tick, 100);
    }
    function finish() {
      box.innerHTML = '<div class="quiz-end"><div class="ez-medal">🏆</div><h3>انتهت اللعبة</h3>' +
        '<p>النقاط: <b>' + score + "</b> · أطول تتابع: <b>" + best + "</b></p>" +
        '<button class="btn" id="again">العب مرة أخرى</button></div>';
      $("#again").addEventListener("click", function () { location.reload(); });
      if (score >= qs.length * 8) burst();
    }
    render();
  }

  /* ---------------- SCRAMBLE ---------------- */
  function scramble(root) {
    var items = JSON.parse(root.dataset.items || "[]");
    if (!items.length) return;
    var idx = 0, score = 0;
    var box = el("div", "scr-box");
    box.innerHTML = '<div class="quiz-hud"><span>🎯 كلمة <b id="si">1</b>/' + items.length +
      '</span><span>النقاط: <b id="ss">0</b></span></div>' +
      '<div class="scr-clue" id="sclue"></div><div class="scr-line" id="sline"></div>' +
      '<div class="scr-bank" id="sbank"></div>' +
      '<div class="row"><button class="btn ghost" id="scheck">تحقق</button>' +
      '<button class="btn ghost" id="sskip">تخطي</button></div><div class="fb" id="sfb"></div>';
    root.appendChild(box);

    function render() {
      var it = items[idx];
      $("#si").textContent = idx + 1;
      $("#sclue").innerHTML = it.img ? '<img src="' + it.img + '" alt="">' : "<b>" + it.clue + "</b>";
      var line = $("#sline"), bank = $("#sbank");
      line.innerHTML = ""; bank.innerHTML = "";
      shuffle(it.w.split("")).forEach(function (ch) {
        var b = el("button", "tok scr-tok", ch);
        b.addEventListener("click", function () {
          if (line.contains(b)) bank.appendChild(b); else line.appendChild(b);
        });
        bank.appendChild(b);
      });
      $("#sfb").textContent = "";
    }
    $("#scheck").addEventListener("click", function () {
      var guess = $$(".scr-tok", $("#sline")).map(function (t) { return t.textContent; }).join("");
      var want = items[idx].w;
      if (guess.toLowerCase() === want.toLowerCase()) {
        score += 10; $("#ss").textContent = score;
        $("#sfb").textContent = "✔ صحيح"; $("#sfb").className = "fb ok";
        toast("✔ " + want); next();
      } else {
        $("#sfb").textContent = "✘ جرّب مرة أخرى"; $("#sfb").className = "fb bad";
      }
    });
    $("#sskip").addEventListener("click", next);
    function next() {
      idx++;
      if (idx >= items.length) {
        box.innerHTML = '<div class="quiz-end"><div class="ez-medal">🏆</div><h3>أحسنت!</h3><p>النقاط: <b>' + score + "</b></p>" +
          '<button class="btn" id="again">العب مرة أخرى</button></div>';
        $("#again").addEventListener("click", function () { location.reload(); });
        burst(); return;
      }
      setTimeout(render, 450);
    }
    render();
  }

  /* ---------------- SENTENCE BUILDER (race) ---------------- */
  function builder(root) {
    var items = JSON.parse(root.dataset.items || "[]");
    if (!items.length) return;
    var idx = 0, score = 0, t0 = Date.now();
    var box = el("div", "bld-box");
    box.innerHTML = '<div class="quiz-hud"><span>🎯 جملة <b id="bi">1</b>/' + items.length +
      '</span><span>النقاط: <b id="bs">0</b></span></div>' +
      '<div class="bld-line" id="bline"></div><div class="bld-bank" id="bbank"></div>' +
      '<div class="row"><button class="btn ghost" id="bcheck">تحقق</button></div><div class="fb" id="bfb"></div>';
    root.appendChild(box);

    function render() {
      var it = items[idx];
      $("#bi").textContent = idx + 1;
      var line = $("#bline"), bank = $("#bbank");
      line.innerHTML = ""; bank.innerHTML = "";
      shuffle(it.toks.slice()).forEach(function (w) {
        var b = el("button", "tok bld-tok", w);
        b.addEventListener("click", function () { if (line.contains(b)) bank.appendChild(b); else line.appendChild(b); });
        bank.appendChild(b);
      });
      $("#bfb").textContent = "";
    }
    $("#bcheck").addEventListener("click", function () {
      var guess = $$(".bld-tok", $("#bline")).map(function (t) { return t.textContent; }).join(" ").replace(/\s+/g, " ").trim();
      var want = items[idx].s.replace(/\s+/g, " ").trim();
      if (guess.toLowerCase().replace(/[.!?]$/, "") === want.toLowerCase().replace(/[.!?]$/, "")) {
        score += 15; $("#bs").textContent = score;
        $("#bfb").textContent = "✔ صحيح"; $("#bfb").className = "fb ok";
        idx++;
        if (idx >= items.length) {
          var secs = Math.round((Date.now() - t0) / 1000);
          box.innerHTML = '<div class="quiz-end"><div class="ez-medal">🏆</div><h3>أنهيت كل الجمل 🎉</h3><p>النقاط: <b>' + score +
            "</b> · الزمن: <b>" + secs + "s</b></p><button class='btn' id='again'>العب مرة أخرى</button></div>";
          $("#again").addEventListener("click", function () { location.reload(); });
          burst(); return;
        }
        setTimeout(render, 500);
      } else {
        $("#bfb").textContent = "✘ الترتيب غير صحيح — جرّب مرة أخرى";
        $("#bfb").className = "fb bad";
      }
    });
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    $$("[data-game]").forEach(function (root) {
      var g = root.dataset.game;
      if (g === "memory") memory(root);
      if (g === "quiz") quiz(root);
      if (g === "scramble") scramble(root);
      if (g === "builder") builder(root);
    });
  });
})();
