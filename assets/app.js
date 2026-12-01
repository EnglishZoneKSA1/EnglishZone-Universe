var isEN = (document.documentElement.lang || '').indexOf('en') === 0;
var LBL = isEN ? {tasks:'interactive tasks', score:'Score', reset:'Reset', check:'Check'}
               : {tasks:'نشاط تفاعلي', score:'الدرجة', reset:'إعادة', check:'تحقق'};
/* English Zone Interactive — tiny engine (no libraries) */
(function () {
  "use strict";

  var state = { total: 0, done: 0, score: 0 };
  var toastEl = null;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove("show"); }, 1600);
  }

  function refresh() {
    var p = state.total ? Math.round(state.done / state.total * 100) : 0;
    var bar = $("#prog"); if (bar) bar.style.width = p + "%";
    var sc = $("#score"); if (sc) sc.textContent = state.score + " / " + state.total;
    var pc = $("#pct"); if (pc) pc.textContent = p + "%";
    if (state.total && state.done === state.total) celebrate();
  }

  function celebrate() {
    var wrap = document.createElement("div");
    wrap.className = "confetti";
    document.body.appendChild(wrap);
    var colors = ["#0f766e", "#111", "#b45309", "#15803d"];
    for (var i = 0; i < 46; i++) {
      var c = document.createElement("i");
      c.className = "cf";
      c.style.left = Math.random() * 100 + "%";
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = (1.6 + Math.random() * 1.4) + "s";
      c.style.animationDelay = (Math.random() * .5) + "s";
      wrap.appendChild(c);
    }
    setTimeout(function () { wrap.remove(); }, 3400);
    toast("🎉 أحسنت! أكملت ورقة العمل");
  }


  function saveProgress() {
    try {
      var all = JSON.parse(localStorage.getItem("ezProgress") || "{}");
      var key = location.pathname;
      all[key] = {
        title: (document.title || "").split("·")[0].trim(),
        s: state.score, t: state.total, d: state.done,
        p: state.total ? Math.round(state.score / state.total * 100) : 0,
        when: new Date().toISOString()
      };
      localStorage.setItem("ezProgress", JSON.stringify(all));
    } catch (e) { }
  }

  function mark(q, ok, why) {
    if (q.dataset.done) return;
    q.dataset.done = "1";
    state.done++;
    if (ok) state.score++;
    var fb = q.querySelector(".fb");
    if (fb) {
      fb.textContent = ok ? "✔ Correct" : ("✘ " + (why || "Try again after you study the rule"));
      fb.className = "fb " + (ok ? "ok" : "bad");
    }
    q.classList.add(ok ? "pop" : "shake");
    setTimeout(function () { q.classList.remove("pop", "shake"); }, 420);
    refresh();
    saveProgress();
  }

  /* multiple choice (also used for odd-one-out) */
  function initMcq(root) {
    $$(".q[data-type=mcq]", root).forEach(function (q) {
      $$(".opt", q).forEach(function (opt) {
        opt.addEventListener("click", function () {
          if (q.dataset.done) return;
          var ok = opt.dataset.ok === "1";
          $$(".opt", q).forEach(function (o) {
            o.classList.remove("sel");
            if (o.dataset.ok === "1") o.classList.add("ok");
          });
          if (!ok) opt.classList.add("bad");
          mark(q, ok, q.dataset.explain);
        });
      });
    });
  }

  /* true / false */
  function initTf(root) {
    $$(".q[data-type=tf]", root).forEach(function (q) {
      $$(".opt", q).forEach(function (opt) {
        opt.addEventListener("click", function () {
          if (q.dataset.done) return;
          var ok = opt.dataset.val === q.dataset.answer;
          $$(".opt", q).forEach(function (o) {
            if (o.dataset.val === q.dataset.answer) o.classList.add("ok");
          });
          if (!ok) opt.classList.add("bad");
          mark(q, ok, "Answer: " + (q.dataset.answer === "T" ? "True" : "False"));
        });
      });
    });
  }

  /* gap fill (typed) */
  function initGap(root) {
    $$(".q[data-type=gap]", root).forEach(function (q) {
      var input = q.querySelector("input.blank");
      var check = q.querySelector(".check");
      if (!input) return;
      function verify() {
        if (q.dataset.done) return;
        var accept = (q.dataset.answer || "").split("|").map(function (s) { return s.trim().toLowerCase(); });
        var val = (input.value || "").trim().toLowerCase().replace(/\s+/g, " ");
        var ok = accept.indexOf(val) !== -1;
        input.style.borderColor = ok ? "#15803d" : "#b91c1c";
        mark(q, ok, "Answer: " + (q.dataset.answer || "").split("|")[0]);
      }
      if (check) check.addEventListener("click", verify);
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") verify(); });
    });
  }

  /* matching (click a word, then its picture/meaning) */
  function initMatch(root) {
    $$(".q[data-type=match]", root).forEach(function (q) {
      var items = $$(".pair", q);
      var left = items.filter(function (p) { return p.dataset.side === "a"; });
      var total = left.length, solved = 0, misses = 0, pickA = null;
      items.forEach(function (p) {
        p.addEventListener("click", function () {
          if (p.classList.contains("done")) return;
          if (p.dataset.side === "a") {
            $$(".pair.sel", q).forEach(function (x) { x.classList.remove("sel"); });
            p.classList.add("sel");
            pickA = p;
            return;
          }
          if (!pickA) { toast("Choose a word first"); return; }
          if (p.dataset.k === pickA.dataset.k) {
            p.classList.add("done"); pickA.classList.add("done");
            p.classList.remove("sel"); pickA.classList.remove("sel");
            pickA = null; solved++;
            toast("✔ Correct pair");
            if (solved === total) mark(q, misses === 0, "Review the pairs you missed");
          } else {
            misses++;
            p.classList.add("shake");
            setTimeout(function () { p.classList.remove("shake"); }, 350);
            toast("✘ Not the right pair");
          }
        });
      });
    });
  }

  /* sentence building */
  function initOrder(root) {
    $$(".q[data-type=order]", root).forEach(function (q) {
      var bank = q.querySelector(".bank");
      var line = q.querySelector(".line");
      var check = q.querySelector(".check");
      var target = (q.dataset.answer || "").trim();
      $$(".tok", bank).forEach(function (t) {
        t.addEventListener("click", function () {
          if (line.contains(t)) { bank.appendChild(t); } else { line.appendChild(t); }
        });
      });
      if (check) check.addEventListener("click", function () {
        if (q.dataset.done) return;
        var val = $$(".tok", line).map(function (t) { return t.textContent; }).join(" ").replace(/\s+/g, " ").trim();
        var ok = val.toLowerCase().replace(/[.!?]$/, "") === target.toLowerCase().replace(/[.!?]$/, "");
        mark(q, ok, "Answer: " + target);
      });
    });
  }

  /* spelling */
  function initSpell(root) {
    $$(".q[data-type=spell]", root).forEach(function (q) {
      var input = q.querySelector("input.blank");
      var check = q.querySelector(".check");
      function verify() {
        if (q.dataset.done) return;
        var ok = (input.value || "").trim().toLowerCase() === (q.dataset.answer || "").toLowerCase();
        input.style.borderColor = ok ? "#15803d" : "#b91c1c";
        mark(q, ok, "Correct spelling: " + q.dataset.answer);
      }
      if (check) check.addEventListener("click", verify);
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") verify(); });
    });
  }

  function boot() {
    state.total = $$(".q[data-type]").length;
    var cp = $("#card-progress");
    if (cp) cp.textContent = state.total + " " + LBL.tasks;
    initMcq(document); initTf(document); initGap(document); initMatch(document);
    initOrder(document); initSpell(document);
    refresh();
    var ta = $("#writing");
    if (ta) {
      var wq = ta.closest(".q");
      if (wq) { wq.dataset.type = "write"; state.total++; }
    }
    var reset = $("#reset");
    if (reset) reset.addEventListener("click", function () { location.reload(); });
  }

  document.addEventListener("DOMContentLoaded", boot);
  window.EZ = { toast: toast, state: state };
})();
