// Shows one "Today's Small Step" card per day, by the visitor's own date.
(function () {
  document.querySelectorAll('.today-wrap').forEach(function (wrap) {
    var cards = wrap.querySelectorAll('.today-card');
    if (!cards.length) return;
    var now = new Date();
    var today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var start = Date.UTC(2026, 0, 1);
    var day = Math.floor((today - start) / 86400000);
    var i = ((day % cards.length) + cards.length) % cards.length;
    cards.forEach(function (c, n) { c.hidden = n !== i; });
  });
})();
