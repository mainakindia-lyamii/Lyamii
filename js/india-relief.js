/* Lyamii living relief map: India's real mountains, plains and rivers in 3D, lit by the real sun.
   Heights: AWS Terrain Tiles. Border (India's own view), rivers and cities: Natural Earth, public domain.
   Draws only when something changes, so it costs nothing while you read. */
(function () {
  "use strict";
  var LON0 = 67, LON1 = 98.4, LAT0 = 6, LAT1 = 37.6, ASP = 1115 / 1024, HS = .046, TH = .02, RAD = Math.PI / 180;
  function wx(lon) { return (lon - LON0) / (LON1 - LON0) - .5; }
  function wy(lat) { return (.5 - (LAT1 - lat) / (LAT1 - LAT0)) * ASP; }

  /* where the sun stands overhead right now */
  function sunVec(t) {
    var d = t / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * RAD, q = 280.459 + .98564736 * d;
    var L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD;
    var dec = Math.asin(Math.sin(e) * Math.sin(L)), ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
    var lon = ra - (280.46061837 + 360.98564736629 * d) % 360 * RAD;
    return [Math.cos(dec) * Math.cos(lon), Math.cos(dec) * Math.sin(lon), Math.sin(dec)];
  }
  function sunAt(t, lat, lon) {
    var s = sunVec(t), f = lat * RAD, l = lon * RAD;
    return { el: Math.asin(s[0] * Math.cos(f) * Math.cos(l) + s[1] * Math.cos(f) * Math.sin(l) + s[2] * Math.sin(f)) / RAD, am: -s[0] * Math.sin(l) + s[1] * Math.cos(l) > 0 };
  }

  var HEAD = "#version 300 es\nprecision highp float;precision highp sampler2D;\n";
  var PANE = "uniform sampler2D A;uniform vec2 px;float P(int i,vec2 u){u=clamp(u,px*.75,1.-px*.75);return texture(A,(vec2(float(i%4),float(i/4))+u)*vec2(.25,.5)).r;}\n";
  var QUAD = HEAD + "out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,0,1);}";
  /* paint the land once for this minute of the day: colour by height and region, sun, shadow, moonlight, city lights */
  var BAKE = HEAD + PANE + "in vec2 u;out vec4 o;uniform vec3 S;const float R=0.017453293;\n" +
    "float bl(vec2 q,vec2 c,vec2 r){vec2 d=(q-c)/r;return exp(-dot(d,d));}\n" +
    "void main(){vec2 v=vec2(u.x,1.-u.y);float lon=67.+31.4*v.x,lat=37.6-31.6*v.y;vec2 q=vec2(lon,lat);\n" +
    "float h=P(0,v);vec2 n2=(vec2(P(2,v),P(3,v))*255.-128.)/127.;n2=atanh(clamp(n2,-.985,.985));float ao=(P(4,v)*255.-128.)/127.;\n" +
    "float a=lat*R,l=lon*R;vec3 E=vec3(-sin(l),cos(l),0.),N=vec3(-sin(a)*cos(l),-sin(a)*sin(l),cos(a)),U=vec3(cos(a)*cos(l),cos(a)*sin(l),sin(a));\n" +
    "vec3 s=vec3(dot(S,E),dot(S,N),dot(S,U));float el=s.z;\n" +
    "float dry=clamp(bl(q,vec2(71.6,27.),vec2(3.1,2.6))+.9*bl(q,vec2(77.6,34.4),vec2(3.4,1.9))+.45*bl(q,vec2(75.5,18.5),vec2(3.,3.8)),0.,1.);\n" +
    "float wet=clamp(bl(q,vec2(93.5,26.),vec2(4.6,3.))+bl(q,vec2(76.3,10.8),vec2(1.3,3.2))+.8*bl(q,vec2(73.9,15.8),vec2(.8,3.6))+.5*bl(q,vec2(82.5,20.5),vec2(3.6,3.))+bl(q,vec2(92.8,11.),vec2(1.5,5.)),0.,1.);\n" +
    "vec3 low=mix(vec3(.55,.61,.42),vec3(.86,.72,.50),dry);low=mix(low,vec3(.30,.47,.34),wet*.85);\n" +
    "vec3 mid=mix(vec3(.72,.65,.46),vec3(.84,.66,.45),dry);mid=mix(mid,vec3(.37,.50,.36),wet*.8);\n" +
    "vec3 hi=mix(vec3(.60,.50,.40),vec3(.70,.58,.48),dry);\n" +
    "vec3 c=mix(low,mid,smoothstep(.12,.30,h));c=mix(c,hi,smoothstep(.36,.58,h));float sn=smoothstep(.66,.80,h+ao*.10-n2.y*.012);c=mix(c,vec3(.97,.97,.99),sn);\n" +
    "c=mix(c,vec3(.93,.92,.88),.75*bl(q,vec2(70.2,23.9),vec2(1.1,.32)));\n" +
    "vec3 n=normalize(vec3(n2*.62,1.));vec3 d=normalize(vec3(s.xy,clamp(s.z,.20,.8)));\n" +
    "float day=smoothstep(-.09,.16,el),twi=exp(-pow((el-.01)/.13,2.));\n" +
    "float sh=1.;if(day>.01){vec2 st=normalize(s.xy+1e-5)*vec2(1.,-1./1.089);float tn=clamp(s.z,.13,.9)/max(length(s.xy),.2)*.105;for(int i=1;i<26;i++){float k=float(i)*.0011*(1.+float(i)*.06);float g=P(0,v+st*k)-h-k*tn*14.;sh=min(sh,1.-smoothstep(0.,.05,g));}}\n" +
    "float sun=max(dot(n,d),0.)*mix(.35,1.,sh),nw=max(dot(n,normalize(vec3(-.6,.62,.75))),0.);\n" +
    "vec3 sc=mix(vec3(1.5,.74,.38),vec3(1.22,1.14,1.),smoothstep(.02,.42,el));\n" +
    "vec3 sky=mix(vec3(.10,.15,.33),vec3(.50,.60,.74),day)+twi*vec3(.17,.05,.09);\n" +
    "float oc=clamp(1.+ao*.62,.35,1.35);\n" +
    "vec3 L=sky*(.42+.58*nw)*oc+sc*sun*day*.98*(.86+.14*oc);\n" +
    "L+=(1.-day)*vec3(.13,.19,.38)*pow(nw,1.6)*1.1;\n" +
    "vec3 r=c*L;r=mix(r,vec3(dot(r,vec3(.3,.6,.1)))*vec3(.78,.92,1.3),.45*(1.-day));\n" +
    "float rv=smoothstep(.25,.9,P(6,v));r=mix(r,mix(vec3(.10,.17,.34),vec3(.42,.62,.72),day)+twi*vec3(.35,.18,.12),rv*.75);\n" +
    "float li=P(5,v);float on=1.-smoothstep(-.06,.05,el);r+=on*(vec3(1.,.66,.28)*li*1.5+vec3(1.,.9,.7)*pow(li,3.)*1.2);\n" +
    "r=r/(1.+max(r-.82,0.)*.9);o=vec4(pow(clamp(r,0.,1.),vec3(.92)),1.);}";
  var LANDV = HEAD + PANE + "layout(location=0) in vec2 p;uniform mat4 M;out vec2 u;void main(){u=p;float h=P(0,p);gl_Position=M*vec4(p.x-.5,(.5-p.y)*1.08887,h*" + HS + ",1.);}";
  var LANDF = HEAD + PANE + "in vec2 u;out vec4 o;uniform sampler2D B;uniform float dim;uniform vec3 rim;void main(){float d=(P(1,u)*255.-128.)/127.*12.;float w=max(fwidth(d),.001);float a=smoothstep(-w,w,d+.5);if(a<.02)discard;vec3 c=texture(B,vec2(u.x,1.-u.y)).rgb;c=mix(c,rim,.55*(1.-smoothstep(0.,1.6,d)));o=vec4(c*a,a);}";
  var WALLV = HEAD + PANE + "layout(location=0) in vec3 p;uniform mat4 M;out float z;out vec2 w;void main(){float h=P(0,p.xy)*" + HS + ";z=p.z;w=p.xy;gl_Position=M*vec4(p.x-.5,(.5-p.y)*1.08887,mix(-" + TH + ",h,p.z),1.);}";
  var WALLF = HEAD + "in float z;in vec2 w;out vec4 o;uniform vec3 wa,wb;void main(){vec3 c=mix(wa,wb,z);c*=1.-.10*step(.5,fract(z*4.+sin(w.x*70.)*.12));o=vec4(c,1.);}";
  var SEAV = HEAD + "layout(location=0) in vec2 p;uniform mat4 M;out vec2 u;out vec4 cp;void main(){u=p*2.2-.6;cp=M*vec4(u.x-.5,(.5-u.y)*1.08887,-" + TH + ",1.);gl_Position=cp;}";
  var SEAF = HEAD + PANE + "in vec2 u;in vec4 cp;out vec4 o;uniform vec3 deep,shal,near;uniform vec2 sd;uniform float sk;\n" +
    "void main(){vec2 c=clamp(u,0.,1.);float s=P(7,c)*255.;float ed=1.;\n" +
    "float land=smoothstep(118.,142.,s),k=s/110.;vec3 col=mix(deep,shal,clamp(k*k,0.,1.));\n" +
    "col=mix(col,near*(1.+(s-150.)/255.*.9),land);\n" +
    "float sh=0.;for(int i=0;i<10;i++){float t=float(i)/9.;float d=(P(1,clamp(u+sd*t,0.,1.))*255.-128.)/127.;sh+=smoothstep(-1.,.25,d);}col*=1.-sh*.1*sk;\n" +
    "vec2 q=cp.xy/cp.w;float v=1.-smoothstep(.72,1.,max(abs(q.x),abs(q.y)));v*=1.-smoothstep(.30,.66,length((u-vec2(.5,.5))*vec2(1.,1.02)));float a=ed*v*.94;o=vec4(col*a,a);}";

  function mul(a, b) { var o = new Float32Array(16), i, j, k; for (i = 0; i < 4; i++) { for (j = 0; j < 4; j++) { for (k = 0; k < 4; k++) { o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; } } } return o; }

  function Relief(cv, opt) {
    var gl = cv.getContext("webgl2", {  alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
    if (!gl) { return null; }
    var me = { onframe: null, view: { lat: 22.5, lon: 82.5, dist: 1.75, pitch: 50, yaw: 0, sx: 0, sy: 0 } }, small = opt.small, prog = {}, tex, bake, fbo, mesh = {}, sun = [1, 0, 0], M = new Float32Array(16), W = 1, H = 1, raf = 0, ready = false, hts = null, pal = null, tw, th, px;
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(x)); } return x; }
    function mk(n, v, f) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { throw new Error(gl.getProgramInfoLog(p)); } prog[n] = { p: p, u: {} }; }
    function use(n) { var g = prog[n]; gl.useProgram(g.p); return function (k, v) { if (!(k in g.u)) { g.u[k] = gl.getUniformLocation(g.p, k); } var l = g.u[k]; if (v.length === 16) { gl.uniformMatrix4fv(l, false, v); } else if (v.length === 3) { gl.uniform3fv(l, v); } else if (v.length === 2) { gl.uniform2fv(l, v); } else if (k === "A" || k === "B") { gl.uniform1i(l, v); } else { gl.uniform1f(l, v); } }; }
    function buf(data, size, idx) { var a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0); if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); } gl.bindVertexArray(null); return { a: a, n: idx ? idx.length : data.length / size }; }
    function texture(w, h, src) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (src) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, src); } else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); } ["MIN", "MAG"].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k + "_FILTER"], gl.LINEAR); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }

    me.load = function () {
      var im = new Image(); im.src = opt.base + "images/relief/india-relief-" + (small ? 640 : 1024) + ".webp";
      return Promise.all([im.decode(), fetch(opt.base + "data/india-outline.json").then(function (r) { return r.json(); })]).then(function (r) {
        tw = im.width / 4; th = im.height / 2; px = [1 / tw, 1 / th];
        mk("bake", QUAD, BAKE); mk("land", LANDV, LANDF); mk("wall", WALLV, WALLF); mk("sea", SEAV, SEAF);
        tex = texture(0, 0, im); var bw = small ? 1024 : 2048, bh = Math.round(bw * ASP); bake = texture(bw, bh); bake.w = bw; bake.h = bh;
        fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bake, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        var gw = small ? 260 : 460, gh = Math.round(gw * ASP), v = new Float32Array(gw * gh * 2), ix = [], i, j, k = 0;
        for (j = 0; j < gh; j++) { for (i = 0; i < gw; i++) { v[k++] = i / (gw - 1); v[k++] = j / (gh - 1); } }
        var c = document.createElement("canvas"); c.width = 256; c.height = 279; var q = c.getContext("2d", { willReadFrequently: true });
        q.drawImage(im, tw, 0, tw, th, 0, 0, 256, 279); var m = q.getImageData(0, 0, 256, 279).data;
        q.drawImage(im, 0, 0, tw, th, 0, 0, 256, 279); hts = q.getImageData(0, 0, 256, 279).data;
        for (j = 0; j < gh - 1; j++) { for (i = 0; i < gw - 1; i++) { if (!m[(Math.min(278, j / gh * 279 | 0) * 256 + Math.min(255, i / gw * 256 | 0)) * 4]) { continue; } k = j * gw + i; ix.push(k, k + gw, k + 1, k + 1, k + gw, k + gw + 1); } }
        mesh.land = buf(v, 2, new Uint32Array(ix));
        var w = []; r[1].forEach(function (g) { for (var n = 0; n < g.length - 1; n++) { var a = g[n], b = g[n + 1], ax = (a[0] - LON0) / (LON1 - LON0), ay = (LAT1 - a[1]) / (LAT1 - LAT0), bx = (b[0] - LON0) / (LON1 - LON0), by = (LAT1 - b[1]) / (LAT1 - LAT0); w.push(ax, ay, 0, bx, by, 0, ax, ay, 1, ax, ay, 1, bx, by, 0, bx, by, 1); } });
        mesh.wall = buf(new Float32Array(w), 3); mesh.sea = buf(new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), 2);
        ready = true; me.size(); if (pal) { paint(); } me.draw();
      });
    };
    function paint() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, bake.w, bake.h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindVertexArray(null); var u = use("bake"); u("A", 0); u("px", px); u("S", sun); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    me.sun = function (t, palette) { sun = sunVec(t); pal = palette; if (ready) { paint(); me.draw(); } };
    me.size = function () { var r = cv.getBoundingClientRect(), d = Math.min(small ? 2 : 1.75, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); };
    function camera() {
      var v = me.view, p = v.pitch * RAD, y = v.yaw * RAD, cx = wx(v.lon), cy = wy(v.lat), D = v.dist, cp = Math.cos(p), sp = Math.sin(p);
      var e = [cx + Math.sin(y) * cp * D, cy - Math.cos(y) * cp * D, sp * D], r = [Math.cos(y), Math.sin(y), 0], f = [(cx - e[0]) / D, (cy - e[1]) / D, -e[2] / D];
      var U = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], dot = function (a) { return -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]); };
      var V = [r[0], U[0], -f[0], 0, r[1], U[1], -f[1], 0, r[2], U[2], -f[2], 0, dot(r), dot(U), -dot(f), 1], F = 2.4, n = .05, z = 8, a = W / H;
      /* the shorter side always shows the same amount of land; sx and sy slide the picture inside the frame */
      var P = [F / Math.max(a, 1) * (a < 1 ? 1 / a : 1), 0, 0, 0, 0, F * (a < 1 ? a / a : 1), 0, 0, -v.sx, -v.sy, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0];
      if (a < 1) { P[0] = F; P[5] = F * a; } else { P[0] = F / a; P[5] = F; }
      M = mul(P, V);
    }
    me.camera = camera; me.box = function () { return [W, H]; };
    me.point = function (lat, lon, up) {
      var x = wx(lon), y = wy(lat), h = 0;
      if (hts) { var i = Math.max(0, Math.min(255, (x + .5) * 256 | 0)), j = Math.max(0, Math.min(278, (.5 - y / ASP) * 279 | 0)); h = hts[(j * 256 + i) * 4] / 255 * HS; }
      h += up || 0; var X = M[0] * x + M[4] * y + M[8] * h + M[12], Y = M[1] * x + M[5] * y + M[9] * h + M[13], w = M[3] * x + M[7] * y + M[11] * h + M[15];
      return [(X / w * .5 + .5) * W, (.5 - Y / w * .5) * H];
    };
    function frame() {
      raf = 0; camera(); if (me.onframe) { me.onframe(); } if (!ready || !pal) { return; }
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bake);
      var u = use("sea"); u("A", 0); u("px", px); u("M", M); u("deep", pal.deep); u("shal", pal.shal); u("near", pal.near); u("sd", pal.sd); u("sk", pal.sk); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(mesh.sea.a); gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.enable(gl.DEPTH_TEST); u = use("wall"); u("A", 0); u("px", px); u("M", M); u("wa", pal.wa); u("wb", pal.wb); gl.bindVertexArray(mesh.wall.a); gl.drawArrays(gl.TRIANGLES, 0, mesh.wall.n);
      u = use("land"); u("A", 0); u("B", 1); u("px", px); u("M", M); u("rim", pal.rim); gl.bindVertexArray(mesh.land.a); gl.drawElements(gl.TRIANGLES, mesh.land.n, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null);
    }
    me.draw = function () { if (!raf) { raf = requestAnimationFrame(frame); } };
    me.now = function () { if (raf) { cancelAnimationFrame(raf); } frame(); };
    return me;
  }
  /* The same map for phones and computers without 3D: a finished picture of the same land, with the same light of the day. */
  function Flat(cv, opt) {
    var me = { flat: true, onframe: null, view: { lat: 22.5, lon: 82.5, dist: 1.75, pitch: 90, yaw: 0, sx: 0, sy: 0 } }, x = cv.getContext("2d"), W = 1, H = 1, d = 1, im = null, k = 1, ox = 0, oy = 0, dark = 0, warm = 0, raf = 0;
    me.box = function () { return [W, H]; };
    me.size = function () { var r = cv.getBoundingClientRect(); d = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); };
    me.camera = function () { var v = me.view; k = Math.min(W, H) * 1.2 / v.dist; ox = W / 2 * (1 + v.sx) - wx(v.lon) * k; oy = H / 2 * (1 - v.sy) + wy(v.lat) * k; };
    me.point = function (lat, lon, up) { return [ox + wx(lon) * k, oy - wy(lat) * k - (up || 0) * k * .8]; };
    me.sun = function (t) { var s = sunAt(t, 24, 79); dark = Math.max(0, Math.min(1, (8 - s.el) / 15)); warm = Math.exp(-Math.pow((s.el - 1) / 7, 2)); me.draw(); };
    me.load = function () { var i = new Image(); i.src = opt.base + "images/relief/india-flat.webp"; return i.decode().then(function () { im = i; me.size(); me.now(); }); };
    me.now = function () {
      if (raf) { cancelAnimationFrame(raf); raf = 0; } me.camera(); if (me.onframe) { me.onframe(); } if (!im) { return; }
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = "source-over"; x.save(); x.shadowColor = "rgba(8,18,34,.45)"; x.shadowBlur = 26 * d; x.shadowOffsetY = 12 * d; x.drawImage(im, ox - .5 * k, oy - .5 * ASP * k, k, ASP * k); x.restore();
      x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(12,22,58," + (.66 * dark).toFixed(3) + ")"; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(255,138,70," + (.2 * warm).toFixed(3) + ")"; x.fillRect(0, 0, W, H);
    };
    me.draw = function () { if (!raf) { raf = requestAnimationFrame(function () { raf = 0; me.now(); }); } };
    return me;
  }
  window.LyamiiRelief = { make: Relief, flat: Flat, sunAt: sunAt };
})();
