/* English Zone — rewrites any Arabic label that a game script injects on English pages. */
(function () {
  "use strict";
  if ((document.documentElement.lang || "").indexOf("en") !== 0) return;
  var MAP = [
    ["الحركات", "Moves"], ["الأزواج", "Pairs"], ["أطول تتابع", "Longest"], ["التتابع", "Streak"],
    ["الزمن", "Time"], ["النقاط", "Score"], ["السؤال", "Question"], ["جملة", "Sentence"],
    ["كلمة", "Word"], ["تحقق", "Check"], ["تخطي", "Skip"], ["أحسنت", "Well done"],
    ["العب مرة أخرى", "Play again"], ["حركة", "moves"], ["زوج صحيح", "Correct pair"],
    ["صحيح", "Correct"], ["الإجابة", "Answer"], ["الترتيب غير صحيح — جرّب مرة أخرى", "Wrong order — try again"],
    ["جرّب مرة أخرى", "Try again"], ["أنهيت اللعبة في", "You finished the game in"]
  ];

  function swap(node) {
    if (node.nodeType === 3) {
      var t = node.nodeValue, changed = false;
      MAP.forEach(function (pair) {
        if (t.indexOf(pair[0]) !== -1) { t = t.split(pair[0]).join(pair[1]); changed = true; }
      });
      if (changed) node.nodeValue = t;
    } else if (node.nodeType === 1 && node.childNodes) {
      Array.prototype.forEach.call(node.childNodes, swap);
    }
  }

  function run() { swap(document.body); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  new MutationObserver(function () { run(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
