/* Magazines hero: a printing press. Paper unrolls on the left, passes cyan, magenta, yellow and black rollers,
   and leaves on the right as finished magazine pages. Drag to run it, hold a loupe over the dots, tap a page to read it.
   Draws only while the hero is on screen. Without WebGL 2 the pages are shown as a plain strip. */
(function () {
  "use strict";
  var hero = document.getElementById("press"), M = window.LYAMII_MAGAZINES || []; if (!hero || !M.length) { return; }
  var cv = hero.querySelector("canvas"), cap = document.getElementById("pressNow"), stopB = document.getElementById("pressStop");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, small = innerWidth < 760, hover = matchMedia("(hover:hover)").matches;
  /* pages on the paper: covers first, then a spread from each magazine in turn */
  var L = [], want = small ? 12 : 18, step = [1, 5, 3, 9, 7, 4, 10, 8, 6, 2, 11, 12];
  /* mix the pile, so that magazines of one series do not follow each other */
  M = M.map(function (m, i) { var h = Math.ceil(M.length / 2); return M[i % 2 ? h + (i >> 1) : i >> 1]; });
  for (var a = 0; a < step.length && L.length < want; a++) { for (var b = 0; b < M.length && L.length < want; b++) { var pg = (M[b].show || step)[a]; if (pg && pg <= M[b].pages) { L.push([M[b], pg]); } } }
  function titleOf(p) { var i = p[0].inside.filter(function (x) { return x[0] <= p[1]; }).pop(); return p[1] === 1 ? p[0].title + ", the cover" : i[1].split(":")[0] + ", in " + p[0].title; }
  function src(p) { return "/mag/pages/" + p[0].id + "/" + p[1] + "-s.webp"; }

  var gl = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  function plain() {
    hero.classList.add("flat"); var d = document.createElement("div"); d.className = "pr-flat"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = L.slice(0, 8).map(function (p) { return '<img src="' + src(p) + '" alt="" width="512" height="724">'; }).join(""); cv.replaceWith(d); if (stopB) { stopB.hidden = true; }
  }
  if (!gl) { plain(); return; }

  /* ---------- the path of the paper, seen from above (x to the right, z towards you) ---------- */
  var PW = .7068, GAP = .055, PITCH = PW + GAP, MAR = .062, R = .135, REEL = .46, path = [], rolls = [], total = 0, marks = [];
  function build() {
    path = []; rolls = []; marks = [];
    var ang = .2, sp = .43, x = -1.95, z = -1.75, i, c = [{ x: x - .78, z: z - .52, r: REEL, o: -1, k: -1 }];
    for (i = 0; i < 7; i++) { c.push({ x: x + Math.cos(ang) * sp * i, z: z + Math.sin(ang) * sp * i, r: R, o: i % 2 ? -1 : 1, k: i % 2 ? -1 : i / 2 }); }
    var e = c[7]; c.push({ x: e.x + .62, z: e.z - .92, r: 1.02, o: -1, k: -2 });      /* invisible: turns the paper to face you */
    var th = 1.3, s = 0, pts = [];
    function put(px, pz, d) { var q = pts[pts.length - 1]; if (q) { s += Math.hypot(px - q[0], pz - q[1]); } pts.push([px, pz, d, s]); }
    for (i = 0; i < c.length; i++) {
      var A = c[i], B = c[i + 1], out;
      if (B) { var dx = B.x - A.x, dz = B.z - A.z, len = Math.hypot(dx, dz); out = Math.atan2(dz, dx) - Math.asin(Math.max(-1, Math.min(1, (B.o * B.r - A.o * A.r) / len))); } else { out = .06; }
      var n = Math.max(3, Math.ceil(Math.abs(out - th) * A.r / .02)), s0 = s;
      for (var j = 0; j <= n; j++) { var t = th + (out - th) * j / n; put(A.x + A.o * A.r * Math.sin(t), A.z - A.o * A.r * Math.cos(t), t); }
      if (A.k >= 0) { marks[A.k] = (s0 + s) / 2; }
      if (A.k > -2) { rolls.push({ x: A.x, z: A.z, r: A.r, k: A.k, s: (s0 + s) / 2, a: (th + out) / 2, reel: i === 0 }); }
      th = out;
    }
    var q = pts[pts.length - 1]; for (i = 1; i <= 60; i++) { put(q[0] + Math.cos(th) * i * .06, q[1] + Math.sin(th) * i * .06, th); }
    path = pts; total = s;
  }
  build();

  /* ---------- drawing ---------- */
  var HEAD = "#version 300 es\nprecision highp float;precision highp sampler2DArray;\nuniform mat4 mvp;\n", N = L.length;
  var INK = "const vec3 IC=vec3(.0,.64,.9),IM=vec3(.9,.0,.47),IY=vec3(1.,.9,.0),IK=vec3(.09,.075,.07);" +
    "vec4 cmyk(vec3 c){float k=1.-max(c.r,max(c.g,c.b));k=k*k*(1.6-.6*k);vec3 p=(1.-c-k)/max(1.-k,.02);return clamp(vec4(p,k),0.,1.);}";
  var S = {
    web: ["layout(location=0)in vec4 p;layout(location=1)in vec2 n;out vec2 st;out vec2 nm;out vec3 wp;void main(){st=vec2(p.w,p.y);nm=n;wp=p.xyz;gl_Position=mvp*vec4(p.xyz,1.);}",
      "in vec2 st;in vec2 nm;in vec3 wp;out vec4 o;uniform sampler2DArray tx;uniform float off,fade;uniform vec4 at;uniform vec3 loupe;uniform float ready[" + N + "];" + INK +
      "const float PW=" + PW + ",G=" + GAP + ",P=" + PITCH + ",N=" + N + ".;" +
      "float dots(vec2 q,float v,float a,float fr,float hard){mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 g=r*q*fr;float w=max(length(fwidth(g)),.001);float d=length(fract(g)-.5);float rad=v<.5?sqrt(v/3.1416):.7071-sqrt((1.-v)/3.1416)*.72+.02;" +
      "float x=1.-smoothstep(rad-w*.6,rad+w*.6,d);if(v<.02)x=0.;return mix(v,x,hard*(1.-smoothstep(.45,1.1,w)));}" +
      "void main(){float s=st.x,y=st.y;float ld=length(vec2(s,y)-loupe.xy);float inl=loupe.z>0.?1.-smoothstep(loupe.z-.004,loupe.z,ld):0.;vec2 e=vec2(s,y);if(inl>.5)e=loupe.xy+(e-loupe.xy)/2.7;" +
      "float u=(e.x-off)/P,id=floor(u);vec2 uv=vec2((fract(u)*P-G*.5)/PW,.5-e.y);float lay=mod(id,N);int li=int(lay+.5);" +
      "vec4 on=smoothstep(at-.02,at+.05,vec4(s));vec3 paper=vec3(.985,.975,.945);vec4 v=vec4(0.);" +
      "float inside=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);vec2 q=vec2(uv.x*PW,uv.y);" +
      "vec2 gx=dFdx(st)*vec2(1./P,1.),gy=dFdy(st)*vec2(1./P,1.);vec3 tex=textureGrad(tx,vec3(uv,lay),gx,gy).rgb;float rd=ready[li];" +
      "float loose=1.-smoothstep(at.w,at.w+.5,s);" +
      "if(inside>.5&&rd>0.){v.x=cmyk(textureGrad(tx,vec3(uv+vec2(.006,.003)*loose,lay),gx,gy).rgb).x;v.y=cmyk(textureGrad(tx,vec3(uv+vec2(-.005,.004)*loose,lay),gx,gy).rgb).y;v.z=cmyk(textureGrad(tx,vec3(uv+vec2(.002,-.006)*loose,lay),gx,gy).rgb).z;v.w=cmyk(tex).w;v*=rd;}" +
      "float fr=inl>.5?64.:78.;vec4 d=vec4(dots(q,v.x,.26,fr,1.),dots(q,v.y,1.31,fr,1.),dots(q,v.z,0.,fr,1.),dots(q,v.w,.785,fr,1.))*on;" +
      /* colour patches and register marks in the margins */
      "if(inside<.5){float m=abs(e.y)-.5;if(m>.014&&m<.048){float c=floor(uv.x*24.);if(c>=1.&&c<5.){float g=step(.12,fract(uv.x*24.));if(c==1.)d.x=g*on.x;if(c==2.)d.y=g*on.y;if(c==3.)d.z=g*on.z;if(c==4.)d.w=g*on.w;}" +
      "vec2 r=vec2((uv.x-.5)*PW,m-.031);float l=length(r),w=fwidth(l);float t=max(1.-smoothstep(.0012,.0012+w,abs(l-.009)),max(1.-smoothstep(.0008,.0008+w,min(abs(r.x),abs(r.y))),0.)*step(l,.016));d=max(d,on*t);}}" +
      "vec3 c=paper*mix(vec3(1.),IC,d.x)*mix(vec3(1.),IM,d.y)*mix(vec3(1.),IY,d.z)*mix(vec3(1.),IK,d.w);" +
      "float dry=smoothstep(at.w+.08,at.w+.75,s)*inside*rd*(1.-inl);c=mix(c,tex,dry*.94);" +
      "vec3 n=normalize(vec3(nm.x,0.,nm.y));float l=dot(n,normalize(vec3(-.35,.25,.9)));float lit=.56+.5*max(l,0.);if(gl_FrontFacing)lit*=.8;" +
      "float wet=exp(-pow((s-at.w-.3)/.35,2.))*smoothstep(at.w,at.w+.25,s);lit+=wet*.1*pow(max(dot(n,normalize(vec3(.45,.1,.9))),0.),18.);c*=mix(lit,1.,inl*.8);" +
      "if(loupe.z>0.){float w=fwidth(ld);float rim=1.-smoothstep(.009,.009+w,abs(ld-loupe.z-.006));c=mix(c,vec3(.08),rim);c*=1.-.35*(1.-smoothstep(loupe.z+.01,loupe.z+.07,ld))*step(loupe.z+.01,ld);c+=inl*.12*smoothstep(.75,1.,ld/loupe.z);}" +
      "o=vec4(c*fade,fade);}"],
    roll: ["layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform vec4 c;uniform float hh;out vec3 nm,q;void main(){vec3 w=vec3(c.x+p.x*c.z,p.y*hh,c.y+p.z*c.z);nm=n;q=p;gl_Position=mvp*vec4(w,1.);}",
      "in vec3 nm,q;out vec4 o;uniform sampler2DArray tx;uniform vec4 c;uniform float kind,s0,a0,off,hh,fade;" + INK + "const float PW=" + PW + ",G=" + GAP + ",P=" + PITCH + ",N=" + N + ".;" +
      "void main(){vec3 n=normalize(nm);vec3 col;float cap=step(.5,abs(n.y));float ang=atan(-n.x,n.z)+3.14159265;float l=max(dot(n,normalize(vec3(-.4,.35,.85))),0.);float sp=pow(max(dot(n,normalize(vec3(-.25,.1,.96))),0.),40.);float sp2=pow(max(dot(n,normalize(vec3(.62,.05,.78))),0.),30.);" +
      "if(kind>-.5){vec3 ink=kind<.5?IC:kind<1.5?IM:kind<2.5?IY:IK;float s=s0+c.z*(ang-a0);float u=(s-off)/P;vec2 uv=vec2((fract(u)*P-G*.5)/PW,.5-q.y*hh);vec4 v=cmyk(texture(tx,vec3(uv,mod(floor(u),N))).rgb);float k=kind<.5?v.x:kind<1.5?v.y:kind<2.5?v.z:v.w;" +
      "float i=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);col=mix(ink*1.02+.05,ink*.62,smoothstep(.15,.75,k)*i*.8);col*=.5+.62*l;col+=sp*.6+sp2*.18;if(cap>.5)col=ink*.8+.08;}" +
      "else if(kind<-1.5){float r=length(q.xz);col=vec3(.985,.975,.945)*(.6+.45*l);if(cap>.5){col=vec3(.93,.91,.86)*(.9+.1*sin(r*230.));if(r<.24)col=vec3(.62,.45,.28);if(r<.17)col=vec3(.12);}}" +
      "else{float b=.5+.5*sin(ang*3.+.6);col=mix(vec3(.36,.39,.42),vec3(.86,.89,.91),b*l+.12);col+=sp*.5;if(cap>.5)col=vec3(.7,.73,.75);}" +
      "if(cap>.5&&kind>-1.5){float r=length(q.xz);if(r<.36)col=vec3(.2);if(r<.28)col=vec3(.78,.8,.82);}o=vec4(col*fade,fade);}"],
    floor: ["layout(location=0)in vec4 p;layout(location=1)in vec2 n;uniform float side;out float a;out float s;void main(){float k=p.y>0.?1.:-1.;a=k;s=p.w;vec2 w=p.xz+n*k*.34+vec2(.1,-.05);gl_Position=mvp*vec4(w.x,-.66,w.y,1.);}",
      "in float a;in float s;out vec4 o;uniform float fade;void main(){float d=exp(-a*a*4.)-.018;o=vec4(0.,.03,.06,max(d,0.)*.34*fade);o.rgb*=o.a;}"]
  };
  function prog(k) {
    var p = gl.createProgram(); [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].forEach(function (t, i) { var s = gl.createShader(t); gl.shaderSource(s, HEAD + S[k][i]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { throw new Error(k + i + gl.getShaderInfoLog(s)); } gl.attachShader(p, s); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { throw new Error(gl.getProgramInfoLog(p)); }
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var x = gl.getActiveUniform(p, i).name; u[x.replace("[0]", "")] = gl.getUniformLocation(p, x); } return { p: p, u: u };
  }
  function vao(data, sizes) {
    var v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    var st = sizes[0] + sizes[1]; gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, sizes[0], gl.FLOAT, false, st * 4, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, sizes[1], gl.FLOAT, false, st * 4, sizes[0] * 4); return { v: v, n: data.length / st };
  }
  var web, cyl, P = {}, tex;
  function setup() {
    Object.keys(S).forEach(function (k) { P[k] = prog(k); });
    var d = [], i, h = .5 + MAR; path.forEach(function (p) { var nx = -Math.sin(p[2]), nz = Math.cos(p[2]); d.push(p[0], -h, p[1], p[3], nx, nz, p[0], h, p[1], p[3], nx, nz); }); web = vao(d, [4, 2]);
    d = []; for (i = 0; i < 48; i++) {
      var a = i / 48 * 6.28318, b = (i + 1) / 48 * 6.28318, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      d.push(ca, -1, sa, ca, 0, sa, cb, -1, sb, cb, 0, sb, cb, 1, sb, cb, 0, sb, ca, -1, sa, ca, 0, sa, cb, 1, sb, cb, 0, sb, ca, 1, sa, ca, 0, sa, 0, 1, 0, 0, 1, 0, ca, 1, sa, 0, 1, 0, cb, 1, sb, 0, 1, 0);
    } cyl = vao(d, [3, 3]);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGB8, 512, 724, N);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var ax = gl.getExtension("EXT_texture_filter_anisotropic"); if (ax) { gl.texParameterf(gl.TEXTURE_2D_ARRAY, ax.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  try { setup(); } catch (e) { if (window.console) { console.warn(e); } plain(); return; }

  /* page pictures come in one by one; the paper stays blank until each arrives */
  var ready = new Float32Array(N), since = [], dirty = false;
  function load(i) {
    if (i >= N) { return; } var im = new Image(); im.decoding = "async"; im.onerror = function () { load(i + 3); };
    im.onload = function () { (im.decode ? im.decode().catch(function () { }) : Promise.resolve()).then(function () { gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 512, 724, 1, gl.RGB, gl.UNSIGNED_BYTE, im); dirty = true; since[i] = performance.now(); wake(); load(i + 3); }); };
    im.src = src(L[i]);
  }

  /* ---------- camera ---------- */
  var W = 1, H = 1, dpr = 1, mvp = new Float32Array(16), eye = [0, 0, 0], f = 1, mx = 0, my = 0, sway = 0;
  function camera() {
    var wide = W > 900, ph = wide ? Math.min(H * .5, W * .258) : W * .66;   /* finished page height, in pixels */
    var last = path[path.length - 1], z1 = last[1] - 1.8 * Math.sin(last[2]), D = 2.75; f = ph * D;
    var xe = path[path.length - 60][0];                                      /* where the finished paper begins */
    eye = [xe + (wide ? -.86 : -.4) + sway, .74, z1 + D];
    mx = W * (wide ? .5 : .5); my = H - (wide ? 26 : 22) - ph * 1.33;
    var n = .2, fr = 14, A = 2 * f / W, B = 2 * f / H, cx = mx / W * 2 - 1, cy = 1 - my / H * 2;
    /* clip = projection with an off-centre horizon */
    mvp.set([A, 0, 0, 0, 0, B, 0, 0, -cx, -cy, -(fr + n) / (fr - n), -1, -A * eye[0] + cx * eye[2], -B * eye[1] + cy * eye[2], (fr + n) / (fr - n) * eye[2] - 2 * fr * n / (fr - n), eye[2]]);
  }
  function size() { var r = hero.getBoundingClientRect(); var c = cv.getBoundingClientRect(); W = c.width; H = c.height; if (!W || !r.width) { return; } dpr = Math.min(2, devicePixelRatio || 1); var a = Math.round(W * dpr), b = Math.round(H * dpr); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } wake(); }

  /* which spot of the paper is under the pointer */
  function hit(px, py) {
    var dx = (px - mx) / f, best = null;
    for (var i = 1; i < path.length; i++) {
      var a = path[i - 1], b = path[i], ax = a[0] - eye[0] + (a[1] - eye[2]) * dx, bx = b[0] - eye[0] + (b[1] - eye[2]) * dx;
      if ((ax <= 0) !== (bx <= 0)) { var t = ax / (ax - bx), z = eye[2] - (a[1] + (b[1] - a[1]) * t); if (z > .1 && (!best || z < best.z)) { best = { z: z, s: a[3] + (b[3] - a[3]) * t }; } }
    }
    if (!best) { return null; } best.y = eye[1] - (py - my) / f * best.z; return Math.abs(best.y) > .5 + MAR ? null : best;
  }
  function pageAt(s) { return L[((Math.floor((s - off) / PITCH) % N) + N) % N]; }

  /* ---------- running ---------- */
  var off = marks[3] + .1, vel = 0, BASE = .15, run = !calm, raf = 0, last = 0, seen = false, lp = null, lz = 0, dr = null, from = 0, said = "", held = false;
  function wake() { if (!raf && seen && !document.hidden) { raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; var dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!from) { from = now; }
    var busy = run, goal = run && !held ? (lp && lz > .02 ? BASE * .22 : BASE) : 0;
    if (!dr) { vel += (goal - vel) * (1 - Math.exp(-dt * 2.2)); if (Math.abs(vel - goal) > .002) { busy = true; } off += vel * dt; }
    var z = lp && !dr ? .17 : 0; lz += (z - lz) * (1 - Math.exp(-dt * 12)); if (Math.abs(z - lz) > .002) { busy = true; } else { lz = z; }
    if (dirty) { dirty = false; gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); }
    for (var i = 0; i < N; i++) { if (since[i] && ready[i] < 1) { ready[i] = calm ? 1 : Math.min(1, (now - since[i]) / 500); busy = true; } }
    camera(); draw(calm ? 1 : Math.min(1, (now - from) / 700)); if (now - from < 700) { busy = true; } words(); if (busy) { wake(); }
  }
  var ROLLH = .5 + MAR + .05;
  function draw(fade) {
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    var p = P.floor; gl.disable(gl.DEPTH_TEST); gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.mvp, false, mvp); gl.uniform1f(p.u.fade, fade); gl.bindVertexArray(web.v); gl.blendEquation(gl.MAX); gl.drawArrays(gl.TRIANGLE_STRIP, 0, web.n); gl.blendEquation(gl.FUNC_ADD);
    gl.enable(gl.DEPTH_TEST);
    p = P.roll; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.mvp, false, mvp); gl.uniform1f(p.u.off, off); gl.uniform1f(p.u.fade, fade); gl.bindVertexArray(cyl.v);
    rolls.forEach(function (r) { var h = r.reel ? .5 + MAR : ROLLH + (r.k < 0 ? -.02 : .03); gl.uniform4f(p.u.c, r.x, r.z, r.r - (r.reel ? .004 : .006), 0); gl.uniform1f(p.u.hh, h); gl.uniform1f(p.u.kind, r.reel ? -2 : r.k < 0 ? -1 : r.k); gl.uniform1f(p.u.s0, r.s); gl.uniform1f(p.u.a0, r.a); gl.drawArrays(gl.TRIANGLES, 0, cyl.n); });
    p = P.web; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.mvp, false, mvp); gl.uniform1f(p.u.off, off); gl.uniform1f(p.u.fade, fade); gl.uniform4f(p.u.at, marks[0], marks[1], marks[2], marks[3]); gl.uniform1fv(p.u.ready, ready);
    gl.uniform3f(p.u.loupe, lp ? lp.s : 0, lp ? lp.y : 0, lz > .01 && lp ? lz : 0); gl.bindVertexArray(web.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, web.n);
  }
  function words() { if (!cap) { return; } var c = lp || hit(W * (W > 900 ? .81 : .74), my + f * .74 / 2.75); if (!c) { return; } var p = pageAt(c.s), t = titleOf(p); if (t !== said) { said = t; cap.textContent = t; } }

  /* ---------- hands on ---------- */
  function at(e) { var r = cv.getBoundingClientRect(); return hit(e.clientX - r.left, e.clientY - r.top); }
  cv.addEventListener("pointerdown", function (e) { if (e.button) { return; } var h = at(e); if (!h) { return; } dr = { id: e.pointerId, x: e.clientX, y: e.clientY, s: h.s, moved: false, lt: e.timeStamp, lx: h.s, v: 0 }; });
  cv.addEventListener("pointermove", function (e) {
    var h = at(e);
    if (dr && e.pointerId === dr.id) {
      if (!dr.moved && Math.abs(e.clientX - dr.x) > 7) { dr.moved = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* gone */ } cv.classList.add("drag"); }
      if (dr.moved) { var s = h ? h.s : dr.lx + (e.movementX || 0) / f * 2.75, d = Math.max(-.5, Math.min(.5, s - dr.lx)); off += d; dr.v = dr.v * .6 + .4 * d / Math.max(.004, (e.timeStamp - dr.lt) / 1000); dr.lx = s; dr.lt = e.timeStamp; lp = null; wake(); } return;
    }
    if (hover && e.pointerType === "mouse") { lp = h; cv.style.cursor = h ? "" : "default"; wake(); }
  });
  function up(e) {
    if (!dr || e.pointerId !== dr.id) { return; } var d = dr; dr = null; tapped = null; cv.classList.remove("drag");
    if (d.moved) { vel = Math.max(-2.5, Math.min(2.5, d.v)); wake(); return; }
    tapped = e.type === "pointerup" ? pageAt(d.s) : null;
  }
  /* open on the click, not on lifting the finger: otherwise a phone sends the same tap on to the reader, which zooms */
  var tapped = null;
  cv.addEventListener("click", function () { var p = tapped; tapped = null; if (p && window.LYAMII_READ) { window.LYAMII_READ(p[0].id, p[1]); } });
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("pointerleave", function () { if (!dr) { lp = null; wake(); } });
  function label() { stopB.textContent = run ? "Stop the press" : "Start the press"; }
  if (stopB) { label(); stopB.addEventListener("click", function () { run = !run; label(); wake(); }); }
  document.addEventListener("visibilitychange", wake);
  window.LYAMII_PRESS = { hold: function (x) { held = x; wake(); } };
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); if (cv.isConnected) { plain(); } });
  (window.ResizeObserver ? new ResizeObserver(size).observe(cv) : addEventListener("resize", size));
  new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) { last = performance.now(); size(); wake(); } }).observe(cv);
  size(); load(0); load(1); load(2);
})();
