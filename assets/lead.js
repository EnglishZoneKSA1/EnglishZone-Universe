/* English Zone — first-visit registration gate (lead capture)
 * - shows once per browser (localStorage flag)
 * - validates: 4-part name, Saudi mobile, required email, service consent, guardian consent
 * - marketing consent is OPTIONAL and never pre-checked (Saudi PDPL friendly)
 * - sends to window.EZ_LEAD_ENDPOINT when configured; otherwise keeps a local queue
 *   and lets the teacher export it as CSV (privacy: nothing is committed to the repo)
 */
(function () {
  /* TEACHER MODE — no gate, no grade lockdown.
     Enabled by the master portal (?t=1) or by the stored teacher flag. */
  /* Default: NO gate anywhere. The form opens only when the link is explicit:
     ...?ezform=1 (or a stored flag was set by the master portal). */
  var EXPLICIT = /[?&]ezform=1/.test(location.search) || !!window.EZ_FORCE_GATE;
  var TEACHER = !EXPLICIT;
  if (TEACHER) {
    try {
      /* Do NOT erase the stored student registration here: the gate is simply
         disabled in teacher mode, but a student who registered must stay
         registered when they visit the home page. */
      document.cookie = "ez_registered=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    } catch (e) {}
    var st = document.createElement("style");
    st.textContent = "#ez-grade-block,#ez-lead-gate,#ez-lead-modal{display:none!important}";
    document.head.appendChild(st);
    return;
  }

  var KEY = "ez_lead_v2";
  var PENDING = "ez_lead_queue_v1";
  var ENDPOINT = (window.EZ_LEAD_ENDPOINT || "").trim();

  function stored() {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; }
  }
  var EZ_COOKIE = "ez_registered_v2";

  function setCookie() {
    try {
      var d = new Date();
      d.setTime(d.getTime() + 365 * 24 * 3600 * 1000);
      document.cookie = EZ_COOKIE + "=1; expires=" + d.toUTCString() + "; path=/; SameSite=Lax";
    } catch (e) {}
  }

  function hasCookie() {
    try { return document.cookie.indexOf(EZ_COOKIE + "=1") !== -1; } catch (e) { return false; }
  }

  function mark(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
    if (d && d.name && d.phone && d.email && d.grade) setCookie();
  }
  function queue(payload) {
    try {
      var q = JSON.parse(localStorage.getItem(PENDING) || "[]");
      q.push(payload);
      localStorage.setItem(PENDING, JSON.stringify(q));
    } catch (e) {}
  }
  function normPhone(v) {
    var s = (v || "").replace(/[\s\-()]/g, "");
    if (/^\+9665\d{8}$/.test(s)) return "0" + s.slice(4);
    if (/^009665\d{8}$/.test(s)) return "0" + s.slice(5);
    if (/^05\d{8}$/.test(s)) return s;
    if (/^5\d{8}$/.test(s)) return "0" + s;
    return "";
  }

  function rootPath() {
    // works from any depth: count "../" occurrences in the script src
    var s = document.currentScript;
    var prefix = "";
    if (s && s.src) {
      var m = s.src.split("/assets/lead.js")[0];
      if (m && m.indexOf("/EnglishZone-Universe/") === -1) {
        var after = s.src.split("/assets/lead.js")[0];
        prefix = "";
      } else {
        prefix = "../";
      }
    }
    return prefix;
  }

  function build(prefix) {
    var el = document.createElement("div");
    el.id = "ez-lead-overlay";
    el.innerHTML =
      '<div class="ez-lead-card" role="dialog" aria-modal="true" aria-labelledby="ez-lead-title">' +
        '<div class="ez-logos">' +
          '<img src="' + prefix + 'assets/masar.png?v=3" alt="مسار">' +
          '<img src="' + prefix + 'assets/riyada.png?v=3" alt="معهد الريادة للتدريب">' +
          '<img src="' + prefix + 'assets/logo.png?v=3" alt="English Zone">' +
        '</div>' +
        '<div class="ez-brand">معهد الريادة للتدريب · English Zone</div>' +
        '<h3 id="ez-lead-title">أهلًا بك في English Zone 👋</h3>' +
        '<p class="ez-sub">سجّل بياناتك مرة واحدة ليفتح لك الموقع كل الأدوات والمواد — ويصلك جديدنا أولًا.</p>' +
        '<div class="ez-field"><label>الاسم الرباعي *</label>' +
          '<input id="ez-name" type="text" placeholder="الاسم الأول - الأب - الجد - العائلة" autocomplete="name"></div>' +
        '<div class="ez-field"><label>رقم الجوال (السعودية) *</label>' +
          '<input id="ez-phone" type="tel" inputmode="numeric" placeholder="05XXXXXXXX" autocomplete="tel"></div>' +
        '<div class="ez-field"><label>البريد الإلكتروني *</label>' +
          '<input id="ez-email" type="email" placeholder="name@example.com" autocomplete="email"></div>' +
        '<div class="ez-field"><label>الصف *</label>' +
          '<select id="ez-grade"><option value="">— اختر —</option>' +
            '<option>الأول الابتدائي</option><option>الثاني الابتدائي</option><option>الثالث الابتدائي</option>' +
            '<option>الرابع الابتدائي</option><option>الخامس الابتدائي</option><option>السادس الابتدائي</option>' +
            '<option>الأول المتوسط</option><option>الثاني المتوسط</option><option>الثالث المتوسط</option>' +
            '<option>الأول الثانوي</option><option>الثاني الثانوي</option><option>الثالث الثانوي</option>' +
            '<option>ولي أمر / معلّم</option></select></div>' +
        '<label class="ez-check"><input id="ez-terms" type="checkbox">' +
          '<span>أوافق على <a href="' + prefix + 'privacy.html" target="_blank">سياسة الخصوصية</a> ومعالجة بياناتي لغرض تقديم الخدمة التعليمية. *</span></label>' +
        '<label class="ez-check"><input id="ez-guardian" type="checkbox">' +
          '<span>أُقرّ بأنني ولي أمر الطالب، أو أن عمري ١٨ سنة أو أكثر. *</span></label>' +
        '<label class="ez-check"><input id="ez-ads" type="checkbox">' +
          '<span>لا مانع لديّ من استقبال رسائل دعائية من <b>English Zone</b> وفق الأنظمة المرعية في المملكة العربية السعودية (اختياري — يمكنك إلغاؤه في أي وقت).</span></label>' +
        '<div class="ez-actions">' +
          '<button class="ez-ok" id="ez-send" disabled>ابدأ الآن</button>' +
        '</div>' +
        '<div class="ez-err" id="ez-err"></div>' +
        '<div class="ez-note">لن نشارك بياناتك مع أي طرف ثالث، ولن نستخدمها إلا للتواصل التعليمي/التسويقي بموافقتك. تحذف بياناتك بطلب واحد.</div>' +
      '</div>';
    document.body.appendChild(el);
    return el;
  }

  function looksGarbage(token) {
    // reject keyboard mash: long runs without a vowel (latin) or > 12 letters
    if (token.length > 14) return true;
    if (/(.)\1{2,}/.test(token)) return true;            // بببب / aaaa
    if (/^[\u0621-\u064A]+$/.test(token)) {
      if (!/[اويى]/.test(token) && token.length > 5) return true;
      return false;
    }
    if (/^[A-Za-z]+$/.test(token)) {
      if (!/[aeiouyAEIOUY]/.test(token) && token.length > 4) return true;
      return false;
    }
    return true;
  }

  function validate() {
    var name = (document.getElementById("ez-name").value || "").trim().replace(/\s+/g, " ");
    var phone = normPhone(document.getElementById("ez-phone").value);
    var email = (document.getElementById("ez-email").value || "").trim();
    var err = document.getElementById("ez-err");
    err.style.display = "none";
    function bad(msg) { err.textContent = msg; err.style.display = "block"; return null; }

    var parts = name.split(" ");
    if (parts.length < 4) return bad("اكتب الاسم الرباعي كاملًا (أربع كلمات).");
    if (name.length < 10) return bad("الاسم قصير جدًا — اكتب الاسم الحقيقي كاملًا.");
    if (!/^[\u0621-\u064A\s'-]+$|^[A-Za-z\s'-]+$/.test(name)) return bad("الاسم يجب أن يكون حروفًا فقط.");
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].length < 2) return bad("كل جزء من الاسم يجب أن يكون حرفين على الأقل.");
      if (looksGarbage(parts[i])) return bad("يبدو الاسم غير حقيقي — اكتب اسمك الحقيقي.");
    }
    var DUMMY = ["test", "testtest", "admin", "user", "name", "aaa", "bbb", "ccc",
                 "example", "demo", "طالب", "اسم", "تجربة", "تجريبي", "لا", "أ"];
    var lower = parts.map(function (x) { return x.toLowerCase(); });
    for (var d = 0; d < lower.length; d++) {
      if (DUMMY.indexOf(lower[d]) !== -1) return bad("اكتب اسمك الحقيقي، لا اسمًا تجريبيًا.");
    }
    if (new Set(lower).size < 3) return bad("لا تُكرّر نفس الكلمة — اكتب الاسم الرباعي الحقيقي.");
    if (lower[0] === lower[1] && lower[1] === lower[2] && lower[2] === lower[3])
      return bad("الاسم مكرّر — اكتب الاسم الرباعي الحقيقي.");
    var realParts = parts.filter(function (x) { return x.length >= 4; });
    if (realParts.length < 2) return bad("اكتب الاسم الأول واسم العائلة كاملين.");
    var suspicious = false;
    for (var k = 0; k < parts.length; k++) {
      if (/[^\u0621-\u064A]/.test(parts[k]) && /^[A-Za-z]+$/.test(parts[k]) === false) suspicious = true;
    }
    if (!phone) return bad("رقم الجوال غير صحيح — اكتبه بهذه الصورة 05XXXXXXXX.");
    if (/^(\d)\1{7}$/.test(phone.slice(1)) || phone === "0500000000") return bad("أدخل رقم جوالك الحقيقي.");
    if (!email) return bad("اكتب البريد الإلكتروني.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad("البريد الإلكتروني غير صحيح.");
    if (!document.getElementById("ez-grade").value) return bad("اختر صفّك الدراسي.");
    if (!document.getElementById("ez-terms").checked) return bad("يجب الموافقة على سياسة الخصوصية.");
    if (!document.getElementById("ez-guardian").checked) return bad("يجب تأكيد أنك ولي أمر أو أن عمرك ١٨+.");
    return {
      name: name, phone: phone, email: email,
      grade: document.getElementById("ez-grade").value,
      ads_consent: document.getElementById("ez-ads").checked,
      guardian_ok: true, terms_ok: true,
      consent_text_version: "v1",
      needs_review: suspicious,
      page: location.href, at: new Date().toISOString()
    };
  }

  function send(payload, prefix) {
    var btn = document.getElementById("ez-send");
    btn.disabled = true;
    btn.textContent = "جارٍ الحفظ…";
    function done() {
      mark(payload);
      try { sessionStorage.removeItem("ez_preview_v1"); } catch (e) {}
      var card = document.querySelector(".ez-lead-card");
      card.innerHTML = '<div class="ez-done"><div class="ez-big">✅</div>' +
        '<h3>تم التسجيل — أهلًا ' + payload.name.split(" ")[0] + '</h3>' +
        '<p class="ez-sub">كل مواد English Zone مفتوحة الآن لك. بالتوفيق!</p>' +
        '<div class="ez-actions" style="justify-content:center">' +
        '<button class="ez-ok" id="ez-close">ابدأ التصفح</button></div></div>';
      document.getElementById("ez-close").onclick = function () {
        document.getElementById("ez-lead-overlay").classList.remove("on");
        document.documentElement.style.overflow = "";
      };
      setTimeout(function () {
        document.getElementById("ez-lead-overlay").classList.remove("on");
      }, 2600);
    }
    if (!ENDPOINT) { queue(payload); setTimeout(done, 500); return; }
    var body = JSON.stringify(payload);
    var isAppsScript = ENDPOINT.indexOf("script.google.com") !== -1;
    if (isAppsScript) {
      // Apps Script does not return CORS headers: send as a simple no-cors request
      // and always keep a local copy so nothing is ever lost.
      queue(payload);
      fetch(ENDPOINT, { method: "POST", mode: "no-cors", body: body })
        .catch(function () {})
        .then(function () { done(); });
      return;
    }
    fetch(ENDPOINT, {
      method: "POST", mode: "cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: body
    }).then(function (r) { return r.ok; }).then(function (ok) {
      if (!ok) queue(payload);
      done();
    }).catch(function () { queue(payload); done(); });
  }

  function csvExport() {
    var q = [];
    try { q = JSON.parse(localStorage.getItem(PENDING) || "[]"); } catch (e) {}
    if (!q.length) { alert("لا توجد بيانات محفوظة على هذا الجهاز."); return; }
    var head = "name,phone,email,grade,ads_consent,at,page\n";
    var body = q.map(function (r) {
      return [r.name, r.phone, r.email, r.grade, r.ads_consent ? "نعم" : "لا", r.at, r.page]
        .map(function (v) { return '"' + String(v || "").replace(/"/g, '""') + '"'; }).join(",");
    }).join("\n");
    var blob = new Blob(["\ufeff" + head + body], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "englishzone-leads.csv";
    a.click();
  }

  var PREVIEW_KEY = "ez_preview_v1";
  var LOCKED = ["/pdfs/", "/print/", "/w/", ".pdf", ".docx",
                "materials/exam-review/colored/", "materials/exam-review/student/",
                "materials/final-revision/student/", "revise/student/"];

  function inPreview() {
    try { return sessionStorage.getItem(PREVIEW_KEY) === "1"; } catch (e) { return false; }
  }

  function lockTools() {  /* PREVIEW_MODE */
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("a");
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (!href || href.charAt(0) === "#") return;
      if (!inPreview()) return;
      if (LOCKED.some(function (k) { return href.indexOf(k) !== -1; })) {
        ev.preventDefault();
        var ov = document.getElementById("ez-lead-overlay");
        if (ov) { ov.classList.add("on"); document.documentElement.style.overflow = "hidden"; }
      }
    }, true);
    var bar = document.createElement("div");
    bar.id = "ez-preview-bar";
    bar.innerHTML = "وضع المعاينة المحدودة — <b>سجّل</b> لفتح PDF وأوراق العمل والطباعة";
    bar.style.cssText = "position:fixed;bottom:0;left:0;right:0;z-index:99998;background:#7C4E27;color:#fff;text-align:center;font-size:12.5px;padding:8px 12px;font-weight:700";
    bar.onclick = function () {
      var ov = document.getElementById("ez-lead-overlay");
      if (ov) { ov.classList.add("on"); document.documentElement.style.overflow = "hidden"; }
    };
    bar.style.cursor = "pointer";
    if (!document.getElementById("ez-preview-bar")) document.body.appendChild(bar);
  }

  function siteRoot() {
    var tag = document.querySelector('script[src*="assets/lead.js"]');
    if (!tag || !tag.src) return "";
    return tag.src.replace(/assets\/lead\.js.*$/, "");
  }


  /* ---------- GRADE SCOPE: registered students only see their own grade ---------- */
  var GRADE_MAP = {
    "الأول الابتدائي": "grade1", "الثاني الابتدائي": "grade2", "الثالث الابتدائي": "grade3",
    "الرابع الابتدائي": "grade4", "الخامس الابتدائي": "grade5", "السادس الابتدائي": "grade6",
    "الأول المتوسط": "inter1", "الثاني المتوسط": "inter2", "الثالث المتوسط": "inter3",
    "الأول الثانوي": "sec1", "الثاني الثانوي": "sec2", "الثالث الثانوي": "sec3"
  };
  var GRADE_LABEL = {};
  Object.keys(GRADE_MAP).forEach(function (k) { GRADE_LABEL[GRADE_MAP[k]] = k; });

  function myGradeKey() {
    var r = stored();
    if (!r || !r.grade) return "";
    return GRADE_MAP[r.grade] || "";
  }

  function pageGradeKey() {
    var p = location.pathname;
    var m = p.match(/(grade[1-6]|inter[1-3]|sec[1-3])(?=[-./]|$)/);
    return m ? m[1] : "";
  }

  function blockedScreen(gradeKey) {
    var label = GRADE_LABEL[gradeKey] || "صفّك";
    var box = document.createElement("div");
    box.id = "ez-grade-block";
    box.innerHTML =
      '<div class="ez-gb-card">' +
        '<div class="ez-gb-icon">🔒</div>' +
        '<h3>هذا الصف غير مشمول بتسجيلك</h3>' +
        '<p>أنت مسجّل في <b>' + label + '</b>، ومواد الصفوف الأخرى لا تُفتح من حسابك.</p>' +
        '<a class="ez-gb-btn" href="' + (siteRoot() || "") + '">اذهب إلى صفّي</a>' +
        '<button class="ez-gb-change" id="ez-gb-change">تغيير صفي</button>' +
      '</div>';
    document.body.appendChild(box);
    var chg = document.getElementById("ez-gb-change");
    if (chg) chg.onclick = function () {
      try { localStorage.removeItem(KEY); sessionStorage.clear(); } catch (e) {}
      document.cookie = EZ_COOKIE + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
      location.href = (siteRoot() || "") + "?ezform=1";
    };
  }

  function scopeHome() {
    var mine = myGradeKey();
    if (!mine) return;
    var cards = document.querySelectorAll('a[href]');
    var hidden = 0;
    var NUM_KEY = {1:"grade1",2:"grade2",3:"grade3",4:"grade4",5:"grade5",6:"grade6",
                   7:"inter1",8:"inter2",9:"inter3",10:"sec1",11:"sec2",12:"sec3"};
    Array.prototype.forEach.call(cards, function (a) {
      var href = a.getAttribute("href") || "";
      var gm = href.match(/materials\/exam-review\/(?:colored|student)\/grade(1[0-2]|[1-9])\.html/);
      if (gm) {
        if (NUM_KEY[gm[1]] !== mine) {
          var holder2 = a.closest(".card, .grade-card, li, .tile") || a;
          if (holder2 && holder2.style.display !== "none") {
            holder2.style.display = "none";
            hidden++;
          }
        }
        return;
      }
      var keys = Object.keys(GRADE_LABEL);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (k !== mine && href.indexOf(k) !== -1 &&
            (href.indexOf("grade/") !== -1 || href.indexOf("pack-") !== -1 ||
             href.indexOf("/" + k + "/") !== -1 || href.indexOf(k + "-") !== -1)) {
          var holder = a.closest(".card, .grade-card, li, .tile") || a;
          if (holder && holder.style.display !== "none") {
            holder.style.display = "none";
            hidden++;
          }
          break;
        }
      }
    });
    return hidden;
  }

  function myGradeBanner(key) {
    if (document.getElementById("ez-grade-banner")) return;
    var label = GRADE_LABEL[key] || "";
    var bar = document.createElement("div");
    bar.id = "ez-grade-banner";
    bar.innerHTML = '<span>🎯 أنت مسجّل في <b>' + label + '</b> — تُعرض لك مواد صفك فقط</span>' +
      '<a href="' + (siteRoot() || "") + 'pack-' + key + '.html">افتح حزمة صفي</a>';
    var main = document.querySelector("main");
    if (main) {
      main.insertBefore(bar, main.firstChild || null);
    } else {
      var hdr = document.querySelector("header, .topbar, .bar");
      if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr.nextSibling);
      else document.body.insertBefore(bar, document.body.firstChild || null);
    }
  }

  function applyGradeScope() {
    try {
    var mine = myGradeKey();
    window.__ezScopeStep = "start:" + mine;
    if (!mine) return;
    var here = pageGradeKey();
    if (here && here !== mine) {
      blockedScreen(mine);
      return;
    }
    var hidden = 0;
    if (!here) {
      hidden = scopeHome();   /* home / plan pages: hide the other grades */
    }
    window.__ezScope = { mine: mine, here: here, hidden: hidden };
    window.__ezScopeStep = "done";
    } catch (e) {
      window.__ezErr = String(e && e.message || e);
    }
  }

  function init() {
    var prefix = document.body.getAttribute("data-ez-root") || siteRoot();
    var el = build(prefix);
    var sendBtn = document.getElementById("ez-send");
    function refresh() {
      var t = document.getElementById("ez-terms").checked;
      var g = document.getElementById("ez-guardian").checked;
      sendBtn.disabled = !(t && g);
    }
    document.getElementById("ez-terms").onchange = refresh;
    document.getElementById("ez-guardian").onchange = refresh;
    var pv = document.getElementById("ez-preview");
    if (pv) pv.onclick = function () {
      try { sessionStorage.setItem(PREVIEW_KEY, "1"); } catch (e) {}
      el.classList.remove("on");
      document.documentElement.style.overflow = "";
      lockTools();
    };
    sendBtn.onclick = function () {
      var payload = validate();
      if (payload) send(payload, prefix);
    };
    var s = stored();
    var force = /[?&]ezform=1/.test(location.search);
    var registered = !!((s && s.name && s.phone && s.email && s.grade) || hasCookie());
    if (registered) { try { sessionStorage.removeItem(PREVIEW_KEY); } catch (e) {} }
    if (inPreview()) lockTools();
    applyGradeScope();
    if (force || !registered) { el.classList.add("on"); document.documentElement.style.overflow = "hidden"; }  /* scrollLock */
    if (/[?&]ezadmin=1/.test(location.search)) {
      var b = document.createElement("button");
      b.textContent = "⬇ تصدير بيانات التسجيل (CSV)";
      b.style.cssText = "position:fixed;bottom:12px;left:12px;z-index:99999;background:#7C4E27;color:#fff;border:0;border-radius:999px;padding:10px 16px;font-weight:800;cursor:pointer";
      b.onclick = csvExport;
      document.body.appendChild(b);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
