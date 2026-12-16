/* Homepage hero: hello changes language region by region, and each region stamps its own ink stamp into a passport page */
(function () {
  var page = document.getElementById("jhPage"), hero = document.querySelector(".jh");
  if (!page || !hero) return;
  var REG = [
    { w: "Namaste", lang: "hi", s: "Hello in Hindi, across Delhi and the north", r: "Delhi", c: "#f4b942", c2: "#ff7a3d", ink: "#b23a2a", shape: "circle", icon: "gate" },
    { w: "Vanakkam", lang: "ta", s: "Hello in Tamil, in Tamil Nadu", r: "Tamil Nadu", c: "#ffb627", c2: "#ff4f79", ink: "#b0600d", shape: "rect", icon: "gopuram" },
    { w: "Khamma Ghani", lang: "mwr", s: "A royal hello in Marwari, Rajasthan", r: "Rajasthan", c: "#ff6fa5", c2: "#ffb36b", ink: "#a8305f", shape: "oval", icon: "mahal" },
    { w: "Julley", lang: "lbj", s: "Hello in Ladakhi, high in the Himalaya", r: "Ladakh", c: "#7fd4ff", c2: "#c4b5ff", ink: "#2c5aa0", shape: "hex", icon: "peaks" },
    { w: "Namaskaram", lang: "ml", s: "Hello in Malayalam, Kerala", r: "Kerala", c: "#6fe0a0", c2: "#e6f06a", ink: "#2b7445", shape: "circle2", icon: "boat" },
    { w: "Nomoskar", lang: "bn", s: "Hello in Bengali, West Bengal", r: "West Bengal", c: "#ff6b5e", c2: "#ffe3c2", ink: "#7d2430", shape: "ticket", icon: "bridge" }
  ];
  var SLOTS = [[28, 28, -9], [73, 27, 7], [27, 57, 6], [72, 56, -12], [29, 84, -4], [71, 84, 10]];
  var STEP = 4300;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

  var ICONS = {
    gate: '<path d="M8 58V20h44v38H40V34q-10-12-20 0v24z"/><path d="M5 20h50M10 20v-6h40v6M18 14V8h24v6"/><path d="M2 58h56M25 26h10"/>',
    gopuram: '<path d="M14 58h32l-3-12H17zM17 46h26l-3-11H20zM20 35h20l-3-10H23zM23 25h14l-2-8H25z"/><path d="M25 17q5-9 10 0M27 11V7M30 10V5M33 11V7M27 58v-7q3-4 6 0v7M4 58h52"/><path d="M20 52h3M37 52h3M23 41h2M35 41h2"/>',
    mahal: '<path d="M8 58V30h6v-8h6v-8h6V9h8v5h6v8h6v8h6v28z"/><path d="M25 9q5-7 10 0"/><path d="M12 52v-5q2-3 4 0v5M20 52v-5q2-3 4 0v5M28 52v-5q2-3 4 0v5M36 52v-5q2-3 4 0v5M44 52v-5q2-3 4 0v5M16 40v-4q2-3 4 0v4M24 40v-4q2-3 4 0v4M32 40v-4q2-3 4 0v4M40 40v-4q2-3 4 0v4M22 28v-3q2-3 4 0v3M34 28v-3q2-3 4 0v3M2 58h56"/>',
    peaks: '<path d="M2 50l16-24 8 10 10-18 22 32"/><path d="M14 32l4-6 4 5M32 24l4-6 5 7"/><path d="M23 58h14v-4H23zM25 54q5-9 10 0M30 45v-6M28 41h4"/><path d="M4 12q16 8 32-2"/><path d="M9 14.5l1 4 3-3M16 16l1 4 3-3.5M23 15.5l1 4 3-4M30 13l1 4 3-4"/><path d="M2 58h56"/>',
    boat: '<path d="M12 46h34l-4 6H16z"/><path d="M15 46q14-13 28 0M21 44v2M29 40v6M37 44v2"/><path d="M47 46q-2-17-8-28"/><path d="M39 18q-10-4-16 2M39 18q-4-10-12-12M39 18q6-10 14-8M39 18q10-2 16 6"/><path d="M4 56q6-2 12 0t12 0 12 0 12 0"/>',
    bridge: '<path d="M2 44h56M14 44V16M46 44V16"/><path d="M2 40l12-24 16 18 16-18 12 24"/><path d="M14 16l8 28M46 16l-8 28M8 44l6-14M52 44l-6-14M20 30h20"/><path d="M4 53q8-2 16 0t16 0 16 0"/>'
  };
  function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function stamp(reg, i) {
    var id = "jhs" + i + "_" + Date.now() % 100000, name = esc(reg.r.toUpperCase()), word = esc(reg.w.toUpperCase());
    var frame = "", text = "";
    var arcs = '<path id="' + id + 't" d="M30 100a70 70 0 0 1 140 0"/><path id="' + id + 'b" d="M24 100a76 76 0 0 0 152 0"/>';
    if (reg.shape === "circle" || reg.shape === "circle2") {
      frame = '<circle cx="100" cy="100" r="94" stroke-width="5"/><circle cx="100" cy="100" r="86" stroke-width="1.6"' + (reg.shape === "circle2" ? ' stroke-dasharray="4 4"' : "") + '/><circle cx="100" cy="100" r="58" stroke-width="2"/>';
      text = '<text font-size="15" font-weight="800" letter-spacing="3"><textPath href="#' + id + 't" startOffset="50%" text-anchor="middle">' + name + '</textPath></text>' +
        '<text font-size="12" font-weight="700" letter-spacing="2"><textPath href="#' + id + 'b" startOffset="50%" text-anchor="middle">★ ' + word + ' ★</textPath></text>';
    } else if (reg.shape === "oval") {
      frame = '<ellipse cx="100" cy="100" rx="96" ry="78" stroke-width="5"/><ellipse cx="100" cy="100" rx="88" ry="70" stroke-width="1.6"/>';
      text = '<text x="100" y="52" font-size="15" font-weight="800" letter-spacing="3" text-anchor="middle">' + name + '</text><text x="100" y="162" font-size="11" font-weight="700" letter-spacing="2" text-anchor="middle">' + word + '</text>';
    } else if (reg.shape === "hex") {
      frame = '<path d="M100 6l84 47v94l-84 47-84-47V53z" stroke-width="5"/><path d="M100 16l75 42v84l-75 42-75-42V58z" stroke-width="1.6"/>';
      text = '<text x="100" y="52" font-size="16" font-weight="800" letter-spacing="3" text-anchor="middle">' + name + '</text><text x="100" y="160" font-size="11" font-weight="700" letter-spacing="2" text-anchor="middle">' + word + '</text>';
    } else if (reg.shape === "rect") {
      frame = '<rect x="8" y="22" width="184" height="156" rx="16" stroke-width="5"/><rect x="17" y="31" width="166" height="138" rx="10" stroke-width="1.6"/>';
      text = '<text x="100" y="56" font-size="15" font-weight="800" letter-spacing="3" text-anchor="middle">' + name + '</text><text x="100" y="161" font-size="11" font-weight="700" letter-spacing="2" text-anchor="middle">' + word + '</text>';
    } else {
      frame = '<path d="M24 22h152a14 14 0 0 0 14 14v128a14 14 0 0 0-14 14H24a14 14 0 0 0-14-14V36a14 14 0 0 0 14-14z" stroke-width="5"/><path d="M30 32h140v136H30z" stroke-width="1.4" stroke-dasharray="2 4"/>';
      text = '<text x="100" y="58" font-size="14" font-weight="800" letter-spacing="3" text-anchor="middle">' + name + '</text><text x="100" y="160" font-size="11" font-weight="700" letter-spacing="2" text-anchor="middle">' + word + '</text>';
    }
    var date = '<rect x="52" y="124" width="96" height="17" rx="2" stroke-width="1.6"/><text x="100" y="137" font-size="11" font-weight="700" letter-spacing="1.5" text-anchor="middle" stroke="none" fill="' + reg.ink + '">' + today + '</text>';
    return '<svg viewBox="0 0 200 200"><defs>' + arcs + '</defs><g filter="url(#jhInk)" fill="none" stroke="' + reg.ink + '" stroke-linecap="round" stroke-linejoin="round">' + frame +
      '<g transform="translate(70 60)" stroke-width="2.4">' + ICONS[reg.icon] + '</g>' + date +
      '<g fill="' + reg.ink + '" stroke="none" font-family="Plus Jakarta Sans,system-ui,sans-serif">' + text + '</g></g></svg>';
  }
  // one shared ink filter: wobbly edges and speckled, uneven ink
  var defs = document.createElement("div");
  defs.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="jhInk" x="-5%" y="-5%" width="110%" height="110%">' +
    '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="2.6" result="d"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="11" result="s"/><feColorMatrix in="s" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.6 1.9" result="m"/>' +
    '<feComposite in="d" in2="m" operator="in"/></filter></svg>';
  document.body.appendChild(defs.firstChild);

  var hello = document.getElementById("jhHello"), hw = document.getElementById("jhW"), hs = document.getElementById("jhS"), hr = document.getElementById("jhR"), pn = document.getElementById("jhPn"), pp = document.getElementById("jhPP");
  var cur = -1, pageNo = 1, timer = null, running = false;
  function setText(reg, instant) {
    hero.style.setProperty("--acc", reg.c); hero.style.setProperty("--acc2", reg.c2);
    function t() { hw.textContent = reg.w; hw.lang = reg.lang; hs.textContent = reg.s; hr.textContent = "Stamped in " + reg.r; }
    if (instant) t(); else { hello.classList.add("swap"); setTimeout(function () { t(); hello.classList.remove("swap"); }, 450); }
  }
  function place(i, animate) {
    var reg = REG[i], sl = SLOTS[i], el = document.createElement("div");
    el.className = "jh-st"; el.style.left = sl[0] + "%"; el.style.top = sl[1] + "%";
    el.style.setProperty("--r", (sl[2] + (Math.random() * 6 - 3)).toFixed(1) + "deg");
    el.innerHTML = stamp(reg, i);
    page.appendChild(el);
    if (animate) {
      el.classList.add("in");
      setTimeout(function () { page.classList.remove("jh-pg-thump"); void page.offsetWidth; page.classList.add("jh-pg-thump"); }, 330);
    }
  }
  function next(first) {
    cur = (cur + 1) % REG.length;
    if (cur === 0 && !first) {
      // page full: clear it with a page turn, then start again
      page.querySelectorAll(".jh-st").forEach(function (s) { s.classList.add("out"); });
      pp.classList.add("wipe");
      setTimeout(function () { page.querySelectorAll(".jh-st").forEach(function (s) { s.remove(); }); pp.classList.remove("wipe"); pn.textContent = "Page " + (++pageNo); place(0, true); }, 800);
    } else place(cur, !first || true);
    setText(REG[cur], first);
  }
  function loop() { clearTimeout(timer); if (running) timer = setTimeout(function () { next(); loop(); }, STEP); }
  function start() { if (running) return; running = true; loop(); }
  function stop() { running = false; clearTimeout(timer); }
  if (reduce) { REG.forEach(function (r, i) { place(i, false); }); cur = 0; setText(REG[0], true); return; }
  next(true);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { if (e[0].isIntersecting && !document.hidden) start(); else stop(); }).observe(pp);
  else start();
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
  window.__jh = { fill: function (n) { stop(); while (cur < n - 1) next(); }, next: next };
})();
