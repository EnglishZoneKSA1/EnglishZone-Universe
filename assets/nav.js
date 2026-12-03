/* English Zone — shared navigation: smart Back (parent page), Search, keyboard hints */
(function () {
  "use strict";
  var EN = (document.documentElement.lang || "").indexOf("en") === 0;
  var T = EN
    ? { back: "Back", search: "Search", home: "Home", hint: "Tip: press 1–4 to answer, Enter to check." }
    : { back: "رجوع", search: "بحث", home: "الرئيسية", hint: "نصيحة: اضغط 1–4 للاختيار، وEnter للتحقق." };

  function rootPath() {
    var m = location.pathname.match(/^\/(EnglishZone-?Universe)\//i);
    return m ? "/" + m[1] + "/" : "/";
  }

  /* where should "back" go?  a predictable parent, not the browser history */
  function parentOf() {
    var root = rootPath();
    var path = location.pathname.replace(root, "");
    var m;
    if ((m = path.match(/^(w|g)\/([a-z0-9]+)-u(\d+)/))) return root + "u/" + m[2] + "-u" + m[3] + ".html";
    if ((m = path.match(/^(w|g)\/inter(\d)-u(\d+)/))) return root + "inter" + m[2] + "/inter" + m[2] + "-u" + m[3] + ".html";
    if ((m = path.match(/^inter(\d)\/inter\d-u(\d+)\.html$/))) return root + "grade/inter" + m[1] + "-s1.html";
    if ((m = path.match(/^w\/inter(\d)-(exam|certificate)\.html$/))) return root + "grade/inter" + m[1] + "-s1.html";
    if ((m = path.match(/^plan-inter\d\.html$/))) return root + "index.html";
    if ((m = path.match(/^u\/([a-z0-9]+)-u(\d+)/))) return root + "grade/" + m[1] + "-s1.html";
    if ((m = path.match(/^grade\/([a-z0-9]+)-s1\.html$/))) return root + "index.html";
    if ((m = path.match(/^grade\/([a-z0-9]+)\.html$/))) return root + "index.html";
    if (/^plan|^coverage|^progress|^games\.html/.test(path)) return root + "index.html";
    if (/^search\.html/.test(path)) return root + "index.html";
    return root + "index.html";
  }

  function head() {
    var root = rootPath();
    if (!document.querySelector('link[rel="icon"]')) {
      var icon = document.createElement("link");
      icon.rel = "icon"; icon.href = root + "assets/logo.png";
      document.head.appendChild(icon);
      var apple = document.createElement("link");
      apple.rel = "apple-touch-icon"; apple.href = root + "assets/logo.png";
      document.head.appendChild(apple);
      var man = document.createElement("link");
      man.rel = "manifest"; man.href = root + "manifest.json";
      document.head.appendChild(man);
      var theme = document.createElement("meta");
      theme.name = "theme-color"; theme.content = "#f5f5f7";
      document.head.appendChild(theme);
    }
  }

  function ensureStyle() {
    if (document.getElementById("ez-nav-style")) return;
    var css = document.createElement("style");
    css.id = "ez-nav-style";
    css.textContent =
      ".ez-tools{margin-inline-start:auto;display:flex;gap:8px;align-items:center}" +
      ".ez-back,.ez-home,.ez-search{display:inline-flex;align-items:center;gap:7px;background:#fff;" +
      "border:1px solid #e8e8ed;border-radius:999px;padding:8px 14px;font:inherit;font-size:13px;" +
      "font-weight:600;color:#1d1d1f;cursor:pointer;transition:.18s;box-shadow:0 1px 2px rgba(0,0,0,.04);" +
      "text-decoration:none;white-space:nowrap}" +
      ".ez-back:hover,.ez-home:hover,.ez-search:hover{background:#f7f7f9;border-color:#dcdce2}" +
      ".ez-back:active,.ez-home:active,.ez-search:active{transform:scale(.98)}" +
      ".ez-search{color:#4b5563}" +
      ".topbar .wrap{flex-wrap:wrap}" +
      ".ez-hint{position:fixed;inset-inline-start:18px;bottom:18px;background:#1d1d1f;color:#fff;" +
      "padding:10px 16px;border-radius:999px;font-size:12.5px;box-shadow:0 10px 26px rgba(0,0,0,.22);" +
      "z-index:60;opacity:0;transform:translateY(8px);transition:.3s;cursor:pointer;max-width:80vw}" +
      ".ez-hint.show{opacity:1;transform:none}" +
      "@media(max-width:760px){.ez-back span.lbl,.ez-home span.lbl,.ez-search span.lbl{display:none}" +
      ".ez-back,.ez-home,.ez-search{padding:8px 11px}}";
    document.head.appendChild(css);
  }

  function isHome() {
    var path = location.pathname.replace(rootPath(), "");
    return path === "" || path === "index.html";
  }

  function build() {
    head(); ensureStyle();
    var bar = document.querySelector(".topbar .wrap") || document.querySelector("header .wrap");
    if (!bar) return;
    if (bar.querySelector(".ez-tools")) { injectHint(); return; }

    var tools = document.createElement("div");
    tools.className = "ez-tools";

    if (!isHome()) {
    var back = document.createElement("button");
    back.className = "ez-home";
    back.type = "button";
    back.innerHTML = isHome()
      ? '<span class="ar">🏠</span><span class="lbl">' + T.home + "</span>"
      : '<span class="ar">←</span><span class="lbl">' + T.back + "</span>";
    back.setAttribute("aria-label", isHome() ? T.home : T.back);
    back.addEventListener("click", function () {
      if (isHome()) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      location.href = parentOf();
    });
    tools.appendChild(back);
    }

    var search = document.createElement("a");
    search.className = "ez-search";
    search.href = rootPath() + "search.html";
    search.innerHTML = "🔍<span class=\"lbl\">" + T.search + "</span>";
    tools.appendChild(search);

    var nav = bar.querySelector("nav");
    if (nav) bar.insertBefore(tools, nav); else bar.appendChild(tools);
    injectHint();
  }

  function injectHint() {
    if (document.querySelector(".ez-hint")) return;
    if (!document.querySelector(".q[data-type=mcq]")) return;
    if (window.innerWidth < 900) return;
    if (sessionStorage.getItem("ezHintSeen")) return;
    var h = document.createElement("div");
    h.className = "ez-hint"; h.textContent = T.hint;
    document.body.appendChild(h);
    setTimeout(function () { h.classList.add("show"); }, 900);
    var hide = function () {
      h.classList.remove("show");
      sessionStorage.setItem("ezHintSeen", "1");
      setTimeout(function () { h.remove(); }, 400);
    };
    h.addEventListener("click", hide);
    setTimeout(hide, 8000);
  }

  function keys() {
    document.addEventListener("keydown", function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (/^[1-6]$/.test(e.key)) {
        var q = document.querySelector(".q[data-type=mcq]:not(.done)") || document.querySelector(".q[data-type=mcq]");
        var box = q && q.querySelector(".opts");
        var btn = box && box.children[parseInt(e.key, 10) - 1];
        if (btn) { btn.click(); e.preventDefault(); }
      }
      if (e.key === "Enter") {
        var check = document.querySelector(".q .check:not([disabled])");
        if (check) { check.click(); e.preventDefault(); }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { build(); keys(); });
  } else { build(); keys(); }
})();
