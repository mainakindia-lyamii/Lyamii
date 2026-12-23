/* Plan My Trip: step progress and the live "your trip so far" ticket. */
(function () {
  "use strict";
  var f = document.getElementById("pf");
  if (!f) { return; }
  var blocks = [].slice.call(f.querySelectorAll(".blk[data-step]"));
  var n = document.getElementById("pbN"), bar = document.getElementById("pbF");
  function val(name) { var e = f.elements[name]; return e ? String(e.value || "").trim() : ""; }
  function all(name) { return [].slice.call(f.querySelectorAll("input[name=" + name + "]:checked")).map(function (i) { return i.value; }); }
  function set(id, text) {
    var d = document.getElementById(id); if (!d) { return; }
    var t = text || d.getAttribute("data-e") || "";
    if (d.textContent !== t) { d.textContent = t; d.classList.remove("pop"); void d.offsetWidth; d.classList.add("pop"); }
    d.classList.toggle("e", !text);
  }
  function plural(k, one, many) { k = +k || 0; return k + " " + (k === 1 ? one : many); }
  function update() {
    var dest = all("dest"), style = all("style");
    var done = [
      dest.length > 0,
      style.length > 0,
      !!val("dates") || (val("len") && val("len") !== "Not sure yet"),
      true,
      !!val("note"),
      !!val("name") && !!val("contact")
    ];
    /* "Who's travelling" counts as done once the visitor has touched it */
    done[3] = f.dataset.who === "1";
    var c = 0;
    blocks.forEach(function (b, i) { b.classList.toggle("done", !!done[i]); if (done[i]) { c++; } });
    if (n) { n.textContent = c + " of " + blocks.length; }
    if (bar) { bar.style.width = (c / blocks.length * 100) + "%"; }
    set("tkDest", dest.join(", "));
    set("tkStyle", style.join(", "));
    set("tkWhen", val("dates") + (f.elements.flex && f.elements.flex.checked ? (val("dates") ? " (flexible)" : "Flexible") : ""));
    set("tkLen", val("len") === "Not sure yet" ? "" : val("len"));
    var who = plural(val("adults") || 0, "adult", "adults") + (+val("kids") > 0 ? ", " + plural(val("kids"), "child", "children") : "");
    set("tkWho", who);
    set("tkStay", val("stay") === "Not sure yet" ? "" : val("stay"));
  }
  f.addEventListener("input", function (e) {
    if (e.target.closest && e.target.closest('.blk[data-step="4"]')) { f.dataset.who = "1"; }
    update();
  });
  f.addEventListener("change", function (e) {
    if (e.target.closest && e.target.closest('.blk[data-step="4"]')) { f.dataset.who = "1"; }
    update();
  });
  /* links like plan-my-trip.html#Nepal pre-select a destination (the page script does this too) */
  setTimeout(update, 0);
})();
