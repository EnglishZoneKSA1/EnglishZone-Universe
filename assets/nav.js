/* English Zone — shared navigation: back button + search link + keyboard shortcuts */
(function () {
  "use strict";
  var EN = (document.documentElement.lang || "").indexOf("en") === 0;
  var T = EN
    ? { back: "Back", search: "Search", home: "Home" }
    : { back: "رجوع", search: "بحث", home: "الرئيسية" };

  function rootPath() {
    var m = location.pathname.match(/^\/(EnglishZone-?Universe)\//i);
    return m ? "/" + m[1] + "/" : "/";
  }

  function isHome() {
    return /\/(index\.html)?$/.test(location.pathname) && !/\/EnglishZone-?Universe\/[a-z]/i.test(location.pathname);
  }

  function ensureStyle() {
    if (document.getElementById("ez-nav-style")) return;
    var css = document.createElement("style");
    css.id = "ez-nav-style";
    css.textContent =
      ".ez-back{display:inline-flex;align-items:center;gap:7px;background:#fff;border:1px solid #e8e8ed;" +
      "border-radius:999px;padding:8px 14px;font:inherit;font-size:13px;font-weight:600;color:#1d1d1f;" +
      "cursor:pointer;transition:.18s;box-shadow:0 1px 2px rgba(0,0,0,.04);white-space:nowrap}" +
      ".ez-back:hover{background:#f7f7f9;transform:translateX(-1px)}" +
      ".ez-back .ar{font-size:15px;line-height:1}" +
      ".ez-search{display:inline-flex;align-items:center;gap:7px;background:#fff;border:1px solid #e8e8ed;" +
      "border-radius:999px;padding:8px 14px;font-size:13px;font-weight:600;color:#4b5563;text-decoration:none;" +
      "transition:.18s}" +
      ".ez-search:hover{color:#111;border-color:#d9d9e0}" +
      ".topbar .ez-tools{margin-inline-start:auto;display:flex;gap:8px;align-items:center}" +
      "@media(max-width:760px){.ez-back span.lbl,.ez-search span.lbl{display:none}" +
      ".ez-back,.ez-search{padding:8px 11px}}" +
      "kbd{background:#f3f4f6;border:1px solid #e5e7eb;border-bottom-width:2px;border-radius:6px;" +
      "padding:1px 6px;font-size:11.5px;font-family:ui-monospace,monospace}";
    document.head.appendChild(css);
  }

  function build() {
    ensureStyle();
    var bar = document.querySelector(".topbar .wrap") || document.querySelector("header .wrap");
    if (!bar) return;
    if (bar.querySelector(".ez-tools")) return;

    var tools = document.createElement("div");
    tools.className = "ez-tools";

    if (!isHome()) {
      var back = document.createElement("button");
      back.className = "ez-back";
      back.type = "button";
      back.innerHTML = '<span class="ar">←</span><span class="lbl">' + T.back + "</span>";
      back.setAttribute("aria-label", T.back);
      back.addEventListener("click", function () {
        if (history.length > 1) history.back();
        else location.href = rootPath() + "index.html";
      });
      tools.appendChild(back);
    }

    var search = document.createElement("a");
    search.className = "ez-search";
    search.href = rootPath() + "search.html";
    search.innerHTML = "🔍<span class=\"lbl\">" + T.search + "</span>";
    tools.appendChild(search);

    var nav = bar.querySelector("nav");
    if (nav) bar.insertBefore(tools, nav);
    else bar.appendChild(tools);
  }

  /* keyboard: 1-6 choose an option, Enter checks, Backspace goes back */
  function keys() {
    document.addEventListener("keydown", function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      var q = document.querySelector(".q[data-type=mcq]");
      if (/^[1-6]$/.test(e.key) && q) {
        var box = q.querySelector(".opts");
        var btn = box && box.children[parseInt(e.key, 10) - 1];
        if (btn) { btn.click(); e.preventDefault(); }
      }
      if (e.key === "Enter") {
        var check = document.querySelector(".q:not(.done) .check, .q .check");
        if (check && !check.disabled) { check.click(); e.preventDefault(); }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { build(); keys(); });
  } else { build(); keys(); }
})();
