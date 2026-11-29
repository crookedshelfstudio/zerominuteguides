// Small crossword player for Viv's Case Notes. No libraries.
(function () {
  document.querySelectorAll(".puzzle[data-src]").forEach(function (box) {
    fetch(box.dataset.src).then(function (r) { return r.json(); }).then(function (p) { build(box, p); });
  });

  function build(box, p) {
    var key = atob(p.key).split("").reverse().join("");
    var grid = box.querySelector(".xw-grid");
    grid.style.gridTemplateColumns = "repeat(" + p.cols + ", var(--xw-cell))";
    var inputs = {}, dir = "A", store = "xw-" + p.id;
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(store) || "{}"); } catch (e) {}
    var shaded = {};
    p.shaded.forEach(function (rc) { shaded[rc[0] + "," + rc[1]] = true; });

    for (var r = 0; r < p.rows; r++) {
      for (var c = 0; c < p.cols; c++) {
        var cell = document.createElement("div");
        cell.className = "xw-cell";
        if (p.blocks[r][c]) { cell.classList.add("xw-block"); grid.appendChild(cell); continue; }
        if (shaded[r + "," + c]) cell.classList.add("xw-shaded");
        if (p.numbers[r][c]) {
          var n = document.createElement("span"); n.className = "xw-num"; n.textContent = p.numbers[r][c]; cell.appendChild(n);
        }
        var inp = document.createElement("input");
        inp.maxLength = 1; inp.autocomplete = "off"; inp.setAttribute("autocapitalize", "characters");
        inp.setAttribute("aria-label", "Row " + (r + 1) + ", column " + (c + 1));
        inp.dataset.r = r; inp.dataset.c = c;
        inp.value = saved[r + "," + c] || "";
        cell.appendChild(inp); grid.appendChild(cell);
        inputs[r + "," + c] = inp;
      }
    }

    function at(r, c) { return inputs[r + "," + c]; }
    function save() {
      var s = {}; Object.keys(inputs).forEach(function (k) { if (inputs[k].value) s[k] = inputs[k].value; });
      try { localStorage.setItem(store, JSON.stringify(s)); } catch (e) {}
      showShaded();
    }
    function showShaded() {
      var out = p.shaded.map(function (rc) { return (at(rc[0], rc[1]).value || "_").toUpperCase(); });
      box.querySelector(".xw-shaded-letters").textContent = "Shaded letters so far: " + out.join(" ");
    }
    function move(inp, step) {
      var r = +inp.dataset.r, c = +inp.dataset.c;
      var dr = dir === "A" ? 0 : step, dc = dir === "A" ? step : 0;
      var next = at(r + dr, c + dc);
      if (next) next.focus();
    }
    function highlight(inp) {
      Object.keys(inputs).forEach(function (k) { inputs[k].parentNode.classList.remove("xw-word"); });
      var r = +inp.dataset.r, c = +inp.dataset.c, dr = dir === "A" ? 0 : 1, dc = dir === "A" ? 1 : 0;
      var rr = r, cc = c;
      while (at(rr - dr, cc - dc)) { rr -= dr; cc -= dc; }
      while (at(rr, cc)) { at(rr, cc).parentNode.classList.add("xw-word"); rr += dr; cc += dc; }
    }

    Object.keys(inputs).forEach(function (k) {
      var inp = inputs[k];
      inp.addEventListener("focus", function () {
        var r = +inp.dataset.r, c = +inp.dataset.c;
        var hasA = at(r, c - 1) || at(r, c + 1), hasD = at(r - 1, c) || at(r + 1, c);
        if (dir === "A" && !hasA) dir = "D";
        if (dir === "D" && !hasD) dir = "A";
        highlight(inp); inp.select();
      });
      inp.addEventListener("click", function () {
        var r = +inp.dataset.r, c = +inp.dataset.c;
        if ((at(r, c - 1) || at(r, c + 1)) && (at(r - 1, c) || at(r + 1, c))) { dir = dir === "A" ? "D" : "A"; highlight(inp); }
      });
      inp.addEventListener("input", function () {
        inp.value = inp.value.replace(/[^a-z]/gi, "").slice(-1).toUpperCase();
        inp.parentNode.classList.remove("xw-wrong", "xw-right");
        save();
        if (inp.value) move(inp, 1);
      });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Backspace" && !inp.value) { move(inp, -1); e.preventDefault(); }
        if (e.key === "ArrowRight") { dir = "A"; move(inp, 1); e.preventDefault(); }
        if (e.key === "ArrowLeft") { dir = "A"; move(inp, -1); e.preventDefault(); }
        if (e.key === "ArrowDown") { dir = "D"; move(inp, 1); e.preventDefault(); }
        if (e.key === "ArrowUp") { dir = "D"; move(inp, -1); e.preventDefault(); }
      });
    });

    function clues(list, sel) {
      var ol = box.querySelector(sel);
      list.forEach(function (x) {
        var li = document.createElement("li");
        li.innerHTML = "<b>" + x.n + "</b> " + x.clue.replace(/</g, "&lt;") + " (" + x.len + ")";
        ol.appendChild(li);
      });
    }
    clues(p.across, ".xw-across"); clues(p.down, ".xw-down");
    showShaded();

    box.querySelector(".xw-check").addEventListener("click", function () {
      var right = 0, filled = 0, total = Object.keys(inputs).length;
      Object.keys(inputs).forEach(function (k) {
        var inp = inputs[k], rc = k.split(","), want = key[(+rc[0]) * p.cols + (+rc[1])];
        inp.parentNode.classList.remove("xw-wrong", "xw-right");
        if (!inp.value) return;
        filled++;
        if (inp.value.toUpperCase() === want) { right++; inp.parentNode.classList.add("xw-right"); }
        else inp.parentNode.classList.add("xw-wrong");
      });
      var msg = box.querySelector(".xw-msg");
      if (right === total) msg.textContent = "Case closed! Every square is right. Now, what does that secret word make you think of?";
      else msg.textContent = right + " of " + total + " squares are right so far" + (filled < total ? " (" + (total - filled) + " still empty)." : ".");
    });
    box.querySelector(".xw-clear").addEventListener("click", function () {
      Object.keys(inputs).forEach(function (k) { inputs[k].value = ""; inputs[k].parentNode.classList.remove("xw-wrong", "xw-right"); });
      box.querySelector(".xw-msg").textContent = ""; save();
    });
  }
})();
