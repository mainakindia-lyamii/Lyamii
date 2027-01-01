/* Homepage: Stories of India. Draws a real 3D comic with WebGL 2: pages bend as they turn, and the panel behind is
   printed in comic-style dots taken from the cover. It only draws while something moves and the section is on screen.
   Without WebGL 2 the same buttons step through flat page pictures. */
(function () {
  "use strict";
  var root = document.getElementById("stories"); if (!root) { return; }
  var $ = function (s) { return root.querySelector(s); };
  var stage = $(".st-book"), flat = $(".st-book img"), cv = $(".st-cv"), rail = $(".st-rail"), prevB = $(".st-prev"), nextB = $(".st-next"),
    stat = $(".st-stat"), nameB = $(".st-name b"), nameS = $(".st-name span"), nameM = $(".st-name small"), read = $(".st-read"),
    calm = matchMedia("(prefers-reduced-motion: reduce)"), DIR = "images/comic-pages/";
  var items = [].map.call(rail.querySelectorAll("a"), function (a) {
    var d = a.dataset, k = parseInt(d.k.slice(1), 16);
    return { a: a, id: d.id, t: d.t, c: d.c, p: +d.p, n: +d.n, r: +d.r, k: d.k, rgb: [(k >> 16) / 255, (k >> 8 & 255) / 255, (k & 255) / 255], href: a.getAttribute("href") };
  });
  if (!items.length) { return; }
  var sel = 0, book = items[0], pos = 0, single = false, leaves = [], gl = null, seen = false, near = false, touched = false;

  /* ---------- words and buttons ---------- */
  function count() { return single ? book.n - 1 : (book.n - 1) / 2; }
  function words() {
    var last = pos === count(), s;
    if (pos === 0) { s = "Cover"; }
    else if (single) { s = "Page " + (pos + 1) + " of " + book.p; }
    else { s = "Pages " + (pos * 2) + " and " + (pos * 2 + 1) + " of " + book.p; }
    if (last && book.n < book.p) { s += ". Read on in the PDF"; }
    stat.textContent = s; prevB.disabled = pos === 0; nextB.disabled = last;
    stage.setAttribute("aria-label", book.t + " comic, " + s);
  }
  function label(it) {
    var i = it.t.indexOf(":");
    nameB.textContent = i > 0 ? it.t.slice(0, i) : it.t;
    nameS.textContent = i > 0 ? it.t.slice(i + 1).trim() : ""; nameM.textContent = it.c + ", " + it.p + " pages";
    read.href = it.href; read.setAttribute("aria-label", "Read " + it.t + " (free PDF, opens in a new tab)");
    root.style.backgroundColor = it.k;
  }
  function mark(scroll) {
    items.forEach(function (x, i) { x.a.setAttribute("aria-pressed", i === sel ? "true" : "false"); });
    if (scroll) { var a = items[sel].a; rail.scrollTo({ left: a.offsetLeft - rail.offsetLeft - (rail.clientWidth - a.offsetWidth) / 2, behavior: calm.matches ? "auto" : "smooth" }); }
  }
  function url(it, n) { return DIR + it.id + "-" + n + ".webp"; }
  function showFlat() { if (!gl) { flat.src = url(book, pos + 1); flat.alt = book.t + ", page " + (pos + 1); } }

  /* ---------- turning pages ---------- */
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function build() { leaves = []; for (var i = 0; i < count(); i++) { var on = i < pos ? 1 : 0; leaves.push({ t: on, a: on, b: on, s: 0, d: 0 }); } }
  function send(l, to, ms) { l.a = l.t; l.b = to; l.s = performance.now(); l.d = calm.matches ? 1 : Math.max(180, ms * Math.abs(to - l.t)); wake(); }
  function go(d) {
    if (swap || pos + d < 0 || pos + d > count()) { return; }
    send2(d > 0 ? leaves[pos] : leaves[pos - 1], d > 0 ? 1 : 0); pos += d; words(); showFlat();
  }
  function send2(l, to) { if (l) { send(l, to, 950); } }

  /* ---------- choosing a comic ---------- */
  var swap = null, want = -1;
  function pick(i) {
    if (i === sel && want < 0) { return; }
    sel = i; mark(true); label(items[i]); want = i;
    if (!gl) { settle(i); return; }
    page(items[i], 1).then(function () {
      if (want !== i || swap) { return; }
      startSwap(i);
    }, function () { if (want === i) { settle(i); } });
  }
  function startSwap(i) { if (calm.matches) { bgFrom = bgTo = items[i]; settle(i); return; } bgFrom = bgTo; bgTo = items[i]; swap = { i: i, s: performance.now(), done: false, open: leaves.map(function (l) { return l.t; }) }; wake(); }
  function settle(i) { book = items[i]; pos = 0; build(); size(); words(); showFlat(); if (want === i) { want = -1; } if (gl) { loadRest(book); trim(); } wake(); }

  rail.addEventListener("click", function (e) {
    var a = e.target.closest("a"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) { return; }
    e.preventDefault(); touched = true; pick(items.findIndex(function (x) { return x.a === a; }));
  });
  rail.addEventListener("keydown", function (e) {
    if (e.key === " " && e.target.tagName === "A") { e.preventDefault(); e.target.click(); }
  });
  prevB.addEventListener("click", function () { touched = true; go(-1); });
  nextB.addEventListener("click", function () { touched = true; go(1); });
  $(".st-pager").addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { go(1); e.preventDefault(); } else if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); }
  });

  /* drag a page, or tap a side of the book */
  var dr = null;
  stage.addEventListener("dragstart", function (e) { e.preventDefault(); });
  stage.addEventListener("pointerdown", function (e) { if (e.button || swap) { return; } touched = true; dr = { id: e.pointerId, x: e.clientX, y: e.clientY, l: null, dir: 0, lx: e.clientX, lt: e.timeStamp, v: 0 }; });
  stage.addEventListener("pointermove", function (e) {
    if (!dr || e.pointerId !== dr.id) { return; }
    var dx = e.clientX - dr.x;
    if (!dr.dir && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(e.clientY - dr.y)) {
      dr.dir = dx < 0 ? 1 : -1; dr.l = (gl && leaves[dr.dir > 0 ? pos : pos - 1]) || null;
      try { stage.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } stage.classList.add("drag");
    }
    if (!dr.dir) { return; }
    dr.v = (e.clientX - dr.lx) / Math.max(1, e.timeStamp - dr.lt); dr.lx = e.clientX; dr.lt = e.timeStamp;
    if (dr.l) {
      var m = Math.min(1, Math.max(0, -dx * dr.dir / (W * 1.35))); m = dr.dir > 0 ? m : 1 - m;
      dr.l.t = dr.l.a = dr.l.b = Math.min(.985, Math.max(.015, m)); wake();
    }
  });
  function drop(e, cancel) {
    if (!dr || e.pointerId !== dr.id) { return; }
    var d = dr; dr = null; stage.classList.remove("drag");
    if (!d.dir) {
      if (cancel) { return; }
      var r = stage.getBoundingClientRect(); go((e.clientX - r.left) / r.width < (single ? .3 : .5) ? -1 : 1); return;
    }
    if (!d.l) { if (!gl && !cancel) { go(d.dir); } return; }
    var far = d.dir > 0 ? d.l.t : 1 - d.l.t;
    if (!cancel && (far > .3 || d.v * d.dir < -.35)) { go(d.dir); } else { send(d.l, d.dir > 0 ? 0 : 1, 700); }
  }
  stage.addEventListener("pointerup", function (e) { drop(e, false); });
  stage.addEventListener("pointercancel", function (e) { drop(e, true); });

  /* the book leans a little towards the mouse, and with the scroll on phones */
  var aim = { x: 0, y: 0 }, lean = { x: 0, y: 0 };
  root.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || calm.matches || !gl) { return; }
    var r = root.getBoundingClientRect(); aim.x = (e.clientX - r.left) / r.width * 2 - 1; aim.y = (e.clientY - r.top) / r.height * 2 - 1; wake();
  });
  root.addEventListener("pointerleave", function () { aim.x = aim.y = 0; wake(); });
  if (matchMedia("(hover: none)").matches) {
    addEventListener("scroll", function () {
      if (!seen || calm.matches || !gl) { return; }
      var r = stage.getBoundingClientRect(); aim.y = Math.max(-1, Math.min(1, (r.top + r.height / 2) / innerHeight * 2 - 1)); aim.x = -aim.y * .8; wake();
    }, { passive: true });
  }

  /* ---------- WebGL ---------- */
  var W = 200, H = 300, cx = 0, cy = 0, vw = 1, vh = 1, sw = 1, sh = 1, dpr = 1, P = {}, grid, box, quad, tex = {}, bgFrom = book, bgTo = book, aniso, blank;
  var HEAD = "#version 300 es\nprecision highp float;\n";
  var CAM = "uniform vec2 view,mid,tilt;uniform float shift;" +
    "vec4 cam(vec3 p){p.x+=shift;float c=cos(tilt.y),s=sin(tilt.y);p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);c=cos(tilt.x);s=sin(tilt.x);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);" +
    "float w=(1700.-p.z)/1700.;return vec4((mid.x/view.x*2.-1.)*w+p.x*2./view.x,(1.-mid.y/view.y*2.)*w+p.y*2./view.y,-p.z/2400.*w,w);}";
  var SRC = {
    /* background: each dot takes its size and colour from the cover */
    bg: ["in vec2 q;out vec2 uv;void main(){uv=q;gl_Position=vec4(q*2.-1.,0.,1.);}",
      "in vec2 uv;out vec4 o;uniform vec2 view,mid,reach;uniform vec3 ka,kb;uniform sampler2D ta,tb;uniform float wipe,ra,rb,cell;" +
      "vec3 pic(sampler2D t,vec2 c,float r){float w=max(view.x,view.y/r)*.92;vec2 g=(c-mid)/vec2(w,w*r)+.5;return textureLod(t,clamp(g,.02,.98),4.2).rgb;}" +
      "void main(){vec2 p=vec2(uv.x,1.-uv.y)*view;const mat2 R=mat2(.9272,.3746,-.3746,.9272);vec2 g=R*p/cell,id=floor(g)+.5,c=(id*cell)*R;" +
      "float far=length(vec2(max(mid.x,view.x-mid.x),max(mid.y,view.y-mid.y)))+160.;float front=wipe*far-length(c-mid);float k=smoothstep(0.,110.,front);" +
      "float ring=wipe>0.&&wipe<1.?exp(-pow((front-55.)/70.,2.)):0.;" +
      "vec3 base=mix(ka,kb,k),art=mix(pic(ta,c,ra),pic(tb,c,rb),k);float lum=dot(art,vec3(.3,.59,.11));" +
      "vec2 e=(c-mid)/reach;float m=exp(-dot(e,e)*1.15);float rad=sqrt(lum)*(.2+.46*m)*smoothstep(.02,.3,m)+ring*.2;" +
      "float aa=1.1/cell;float d=1.-smoothstep(rad-aa,rad+aa,length(g-id));d*=step(.03,rad);" +
      "vec3 floorc=base*(.62+.75*m);o=vec4(mix(floorc,mix(base,art,.62)*(1.+ring*.6),d*(.3+.68*m+ring*.4)),1.);}"],
    /* a leaf: the angle changes along the page, so it bends as it turns */
    leaf: ["in vec2 q;out vec2 uv;out vec3 nm;" + CAM + "uniform vec2 dim;uniform float turn,bend,za,zb;const float PI=3.14159265;" +
      "void main(){float t=clamp(turn+.05*sin(PI*turn)*(1.-2.*q.y),0.,1.),th=t*PI,b=bend*sin(2.*PI*t);vec2 p=vec2(0.);float a=th;" +
      "for(int i=0;i<14;i++){float u=(float(i)+.5)/14.*q.x;a=th+b*(u-.3);p+=vec2(cos(a),sin(a))*q.x/14.;}a=th+b*(q.x-.3);" +
      "uv=q;nm=vec3(-sin(a),0.,cos(a));gl_Position=cam(vec3(p.x*dim.x,(q.y-.5)*dim.y,p.y*dim.x+mix(za,zb,t)));}",
      "in vec2 uv;in vec3 nm;out vec4 o;uniform sampler2D front,back;uniform vec2 dim,ready;uniform float cover,under,glare;uniform vec3 end;" +
      "void main(){bool f=gl_FrontFacing;vec3 n=normalize(f?nm:-nm);vec2 g=vec2(f?uv.x:1.-uv.x,1.-uv.y);vec3 paper=f?vec3(.93,.9,.83):end;" +
      "vec3 c=mix(paper,f?texture(front,g).rgb:texture(back,g).rgb,f?ready.x:ready.y);" +
      "float l=.62+.4*max(0.,dot(n,normalize(vec3(-.35,.25,.9))));c*=l;" +
      "if(cover>.5&&f){float s=uv.x*dim.x;c*=1.-.35*exp(-pow((s-9.)/2.2,2.));c+=.1*exp(-pow((s-13.)/2.5,2.));}else c*=1.-.42*exp(-uv.x*16.);" +
      "c*=1.-.34*under*(1.-.7*uv.x);float s=uv.x*.8+uv.y*.5-glare;c+=vec3(1.,.97,.9)*exp(-s*s*22.)*(cover>.5&&f?.17:.05);" +
      "vec2 e=abs(uv-.5)*dim-dim*.5+5.;float r=uv.x>.5?length(max(e,0.))-5.:-1.;float al=1.-smoothstep(-.7,.5,r);if(al<.02)discard;o=vec4(c*al,al);}"],
    /* page block and back cover */
    box: ["in vec3 q;in vec3 n;out vec3 nm,ps;" + CAM + "uniform vec3 lo,hi;void main(){ps=mix(lo,hi,q);nm=n;gl_Position=cam(ps);}",
      "in vec3 nm,ps;out vec4 o;uniform vec3 ink;uniform float lines;void main(){float l=.55+.45*max(0.,dot(nm,normalize(vec3(.3,-.35,.9))));vec3 c=ink;if(lines>.5)c*=.8+.2*step(.45,fract(ps.z*.55));o=vec4(c*l,1.);}"],
    /* soft shadow under the book */
    shade: ["in vec2 q;out vec2 ps;" + CAM + "uniform vec4 area;uniform float z;void main(){ps=mix(area.xy-90.,area.zw+90.,q);gl_Position=cam(vec3(ps,z));}",
      "in vec2 ps;out vec4 o;uniform vec4 area;uniform float dark;void main(){vec2 h=(area.zw-area.xy)*.5-24.,c=(area.zw+area.xy)*.5;float d=length(max(abs(ps-c)-h,0.));o=vec4(0.,0.,0.,dark*pow(1.-smoothstep(0.,112.,d),1.7));}"]
  };
  function program(v, f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) {
      var s = gl.createShader(x[0]); gl.shaderSource(s, HEAD + x[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { throw new Error(gl.getShaderInfoLog(s)); }
      gl.attachShader(p, s);
    });
    gl.bindAttribLocation(p, 0, "q"); gl.bindAttribLocation(p, 1, "n"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { throw new Error(gl.getProgramInfoLog(p) || "link"); }
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p: p, u: u };
  }
  function mesh(data, idx, parts) {
    var a = gl.createVertexArray(); gl.bindVertexArray(a);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    var st = parts.reduce(function (s, x) { return s + x; }, 0) * 4, off = 0;
    parts.forEach(function (n, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, off); off += n * 4; });
    gl.bindVertexArray(null); return { a: a, n: idx.length };
  }
  function draw(m) { gl.bindVertexArray(m.a); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
  function setup() {
    gl = cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "low-power" });
    if (!gl) { return false; }
    try { Object.keys(SRC).forEach(function (k) { P[k] = program(SRC[k][0], SRC[k][1]); }); }
    catch (e) { gl = null; return false; }
    var d = [], ix = [], X = 32, Y = 6, i, j;
    for (j = 0; j <= Y; j++) { for (i = 0; i <= X; i++) { d.push(i / X, j / Y); if (i < X && j < Y) { var a = j * (X + 1) + i; ix.push(a, a + 1, a + X + 2, a, a + X + 2, a + X + 1); } } }
    grid = mesh(d, ix, [2]); quad = mesh([0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3], [2]);
    d = []; ix = [];
    [0, 1, 2].forEach(function (ax) {
      [0, 1].forEach(function (side) {
        var o = d.length / 6, n = [0, 0, 0]; n[ax] = side * 2 - 1;
        [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(function (c) { var q = [0, 0, 0]; q[ax] = side; q[(ax + 1) % 3] = c[0]; q[(ax + 2) % 3] = c[1]; d.push(q[0], q[1], q[2], n[0], n[1], n[2]); });
        ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
      });
    });
    box = mesh(d, ix, [3, 3]);
    aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([238, 230, 212, 255]));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
    return true;
  }
  /* page pictures, loaded only when a comic is opened */
  function page(it, n) {
    var k = it.id + n, x = tex[k];
    if (x) { return x.go; }
    x = tex[k] = { id: it.id, t: null, s: 0 };
    x.go = new Promise(function (ok, no) {
      var im = new Image(); im.decoding = "async"; im.onerror = function () { delete tex[k]; no(); };
      im.onload = function () {
        (im.decode ? im.decode().catch(function () { }) : Promise.resolve()).then(function () {
          if (!gl || tex[k] !== x) { ok(); return; }
          var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          if (aniso) { gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
          x.t = t; x.s = performance.now(); wake(); ok();
        });
      };
      im.src = url(it, n);
    });
    return x.go;
  }
  function loadRest(it) { var n = 1; (function next() { if (book !== it || ++n > it.n) { return; } page(it, n).then(next, function () { }); })(); }
  function trim() { Object.keys(tex).forEach(function (k) { var x = tex[k]; if (x.t && x.id !== book.id && x.id !== bgFrom.id && x.id !== bgTo.id) { gl.deleteTexture(x.t); delete tex[k]; } }); }

  function size() {
    var r = root.getBoundingClientRect(), s = stage.getBoundingClientRect(), one = !gl || s.width < 600;
    if (!r.width) { return; }
    if (one !== single) { var pg = single ? pos + 1 : pos * 2 + (pos ? 0 : 1); single = one; pos = Math.min(count(), single ? pg - 1 : Math.floor(pg / 2)); build(); words(); }
    vw = r.width; vh = r.height; sw = s.width; sh = s.height; cx = s.left - r.left + sw / 2; cy = s.top - r.top + sh / 2 - 6;
    W = Math.min(single ? sw * .67 : sw / 2.28, (sh - 62) / book.r); H = W * book.r;
    if (!gl) { return; }
    dpr = Math.min(2, devicePixelRatio || 1);
    var a = Math.round(vw * dpr), b = Math.round(vh * dpr); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; }
    wake();
  }

  var raf = 0, lastT = 0;
  function wake() { if (gl && !raf && seen) { raf = requestAnimationFrame(frame); } }
  function bindTex(unit, x) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x && x.t ? x.t : blank); }
  function frame(now) {
    raf = 0; if (!gl || !seen) { return; }
    var busy = false, dt = Math.min(50, now - lastT || 16); lastT = now;
    leaves.forEach(function (l) { if (l.t !== l.b) { var x = Math.min(1, Math.max(0, (now - l.s) / l.d)); l.t = l.a + (l.b - l.a) * ease(x); if (x >= 1) { l.t = l.b; } else { busy = true; } } });
    var spin = 0, wipe = 0;
    if (swap) {
      var x = Math.max(0, (now - swap.s) / 900);
      if (x < .4) { var y = x / .4; spin = -y * y * 1.571; leaves.forEach(function (l, i) { l.t = l.a = l.b = swap.open[i] * (1 - ease(Math.min(1, y * 1.3))); }); }
      else { if (!swap.done) { swap.done = true; settle(swap.i); } var z = 1 - Math.min(1, (x - .4) / .6); spin = z * z * z * 1.571; }
      wipe = Math.min(1, x); wipe = wipe * (2 - wipe) * .5 + wipe * wipe * .5; busy = true;
      if (x >= 1) { swap = null; spin = 0; bgFrom = bgTo; trim(); if (want >= 0) { startWanted(); } }
    }
    var f = 1 - Math.pow(.004, dt / 1000 * 1.4); lean.x += (aim.x - lean.x) * f; lean.y += (aim.y - lean.y) * f;
    if (Math.abs(aim.x - lean.x) + Math.abs(aim.y - lean.y) > .004) { busy = true; } else { lean.x = aim.x; lean.y = aim.y; }
    if (paint(now, spin, swap ? wipe : 0)) { busy = true; }
    if (busy) { wake(); }
  }
  function startWanted() { var i = want; if (items[i] === book) { want = -1; return; } page(items[i], 1).then(function () { if (want === i && !swap) { startSwap(i); } }, function () { }); }

  function camera(p, tilt, shift) { gl.useProgram(p.p); gl.uniform2f(p.u.view, vw, vh); gl.uniform2f(p.u.mid, cx, cy); gl.uniform2f(p.u.tilt, tilt[0], tilt[1]); gl.uniform1f(p.u.shift, shift); }
  function paint(now, spin, wipe) {
    var fade = false, a = tex[bgFrom.id + 1], b = tex[bgTo.id + 1], p = P.bg, u = p.u, N = leaves.length, th = Math.min(18, 7 + book.p * .6), i;
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(p.p); bindTex(0, a); bindTex(1, b); gl.uniform1i(u.ta, 0); gl.uniform1i(u.tb, 1);
    gl.uniform2f(u.view, vw, vh); gl.uniform2f(u.mid, cx, cy); gl.uniform2f(u.reach, sw > vw * .9 ? vw * .6 : sw * .56, sw > vw * .9 ? sh * .43 : vh * .62);
    gl.uniform3fv(u.ka, bgFrom.rgb); gl.uniform3fv(u.kb, bgTo.rgb); gl.uniform1f(u.ra, bgFrom.r); gl.uniform1f(u.rb, bgTo.r); gl.uniform1f(u.wipe, bgFrom === bgTo ? 1 : wipe); gl.uniform1f(u.cell, single ? 7 : 9);
    draw(quad);

    var first = N ? leaves[0].t : 0, open = first * first * (3 - 2 * first), left = Math.max(0, -Math.cos(first * Math.PI));
    var tilt = [-.17 + lean.y * -.07, (single ? -.24 : -.3 + .24 * open) + lean.x * .17 + spin], shift = single ? -W / 2 : -W / 2 * (1 - open);
    var glare = .62 - lean.x * .55 + lean.y * .2 - spin * 1.2, cast = 0;
    leaves.forEach(function (l) { cast = Math.max(cast, Math.sin(Math.PI * l.t)); });

    p = P.shade; camera(p, tilt, shift); gl.uniform4f(p.u.area, -W * left, -H / 2 - 16, W + 10, H / 2 - 10); gl.uniform1f(p.u.z, -th - 6); gl.uniform1f(p.u.dark, .62 * Math.max(.15, Math.cos(spin))); draw(quad);
    gl.enable(gl.DEPTH_TEST);
    p = P.box; camera(p, tilt, shift);
    gl.uniform3f(p.u.lo, 0, -H / 2 - 1.5, -th - 2.5); gl.uniform3f(p.u.hi, W + 1.5, H / 2 + 1.5, -th); gl.uniform3f(p.u.ink, book.rgb[0] * .8 + .05, book.rgb[1] * .8 + .05, book.rgb[2] * .8 + .05); gl.uniform1f(p.u.lines, 0); draw(box);
    gl.uniform3f(p.u.lo, 0, -H / 2 + 2, -th); gl.uniform3f(p.u.hi, W - 2.5, H / 2 - 2, -.6); gl.uniform3f(p.u.ink, .96, .92, .83); gl.uniform1f(p.u.lines, 1); draw(box);

    p = P.leaf; camera(p, tilt, shift); u = p.u; gl.uniform1i(u.front, 0); gl.uniform1i(u.back, 1); gl.uniform1f(u.glare, glare);
    if (single) { gl.uniform3f(u.end, book.rgb[0] * 1.25 + .07, book.rgb[1] * 1.25 + .07, book.rgb[2] * 1.25 + .07); } else { gl.uniform3f(u.end, .93, .9, .83); }
    function lit(n) { var x = n && tex[book.id + n]; if (!x || !x.t) { return 0; } var k = Math.min(1, (now - x.s) / 260); if (k < 1) { fade = true; } return Math.max(0, k); }
    function one(t, f, k, bend, za, zb, cover, shade) {
      bindTex(0, tex[book.id + f]); bindTex(1, k && tex[book.id + k]); gl.uniform2f(u.ready, lit(f), lit(k)); gl.uniform2f(u.dim, W, H);
      gl.uniform1f(u.turn, t); gl.uniform1f(u.bend, bend); gl.uniform1f(u.za, za); gl.uniform1f(u.zb, zb); gl.uniform1f(u.cover, cover ? 1 : 0); gl.uniform1f(u.under, shade); draw(grid);
    }
    one(0, book.n, 0, 0, 0, 0, false, cast);
    for (i = N - 1; i >= 0; i--) {
      var t = leaves[i].t, m = t > .001 && t < .999;
      one(t, single ? i + 1 : i * 2 + 1, single ? 0 : i * 2 + 2, i ? .95 : .4, (N - i) * .9, -th + (i + 1) * .9, i === 0, m ? 0 : cast);
    }
    if (!root.classList.contains("gl") && a && a.t) { root.classList.add("gl"); }
    return fade;
  }

  /* ---------- start when the section is close ---------- */
  function hello() {   /* once, when first seen: open the book on a wide screen, lift the cover on a phone */
    if (touched || calm.matches || !gl) { return; }
    var l = leaves[0]; if (!l) { return; }
    if (!single) { go(1); return; }
    send(l, .3, 1900); setTimeout(function () { if (!touched && pos === 0 && leaves[0] === l) { send(l, 0, 2300); } }, 760);
  }
  function begin() {
    if (near) { return; } near = true;
    if (!setup()) { single = true; pos = 0; build(); words(); showFlat(); return; }
    build(); size(); words();
    page(book, 1).then(function () { loadRest(book); }, function () { });
    (window.ResizeObserver ? new ResizeObserver(size).observe(root) : addEventListener("resize", size));
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); gl = null; tex = {}; swap = null; if (want >= 0) { book = items[want]; pos = 0; want = -1; } root.classList.remove("gl"); size(); build(); showFlat(); });
  }
  items.forEach(function (x) { x.a.setAttribute("role", "button"); x.a.removeAttribute("target"); });
  label(book); mark(false); words();
  if (!("IntersectionObserver" in window)) { seen = true; begin(); return; }
  new IntersectionObserver(function (es, o) { if (es.some(function (e) { return e.isIntersecting; })) { o.disconnect(); begin(); } }, { rootMargin: "500px 0px" }).observe(root);
  new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) { size(); wake(); } }).observe(root);
  var hi = new IntersectionObserver(function (es) {
    if (!es.some(function (e) { return e.isIntersecting; })) { return; } hi.disconnect();
    var tries = 0; (function wait() { var ok = tex[book.id + "2"] && tex[book.id + "2"].t; if (ok || !gl) { setTimeout(hello, 500); } else if (tries++ < 40) { setTimeout(wait, 200); } })();
  }, { threshold: .6 }); hi.observe(stage);
})();
