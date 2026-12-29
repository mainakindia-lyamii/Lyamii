/* Lyamii living Earth: a ray-traced globe with real sunlight, real clouds, city lights and any country's flag laid over its land.
   Pictures: NASA Blue Marble and Black Marble, Natural Earth, NOAA global cloud composite (all public domain). No library. */
(function () {
  "use strict";
  var R = Math.PI / 180, TAU = Math.PI * 2;
  function vec(lat, lon) { var a = lat * R, l = lon * R; return [Math.cos(a) * Math.cos(l), Math.cos(a) * Math.sin(l), Math.sin(a)]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.sqrt(dot(a, a)); return [a[0] / l, a[1] / l, a[2] / l]; }
  function lin(a, x, b, y) { return [a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y]; }
  function sunVec(t) {
    var d = t / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * R, q = 280.459 + .98564736 * d, L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = 23.439 * R;
    var dec = Math.asin(Math.sin(e) * Math.sin(L)), lon = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) - (280.46061837 + 360.98564736629 * d) % 360 * R;
    return [Math.cos(dec) * Math.cos(lon), Math.cos(dec) * Math.sin(lon), Math.sin(dec)];
  }
  var VS = "#version 300 es\nout vec2 q;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);q=p;gl_Position=vec4(p,0,1);}";
  var FS = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 q;out vec4 o;
uniform sampler2D D,A,H,F,G;            // day, air (clouds, lights, heights, land), close-up, flag, border and glow
uniform vec2 res,off,apx;uniform float fov,T,flag,hd,theme,lift,cl,shade;uniform vec3 C,X,Y,Z,S,c1,c2,c3,deep;uniform vec4 hb,fb;
const float PI=3.14159265;
float pane(int i,vec2 u){u.x=fract(u.x);u=clamp(u,apx,1.-apx);return texture(A,(u+vec2(float(i%2),float(i/2)))*.5).r;}
float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 stars(vec3 d){vec3 c=vec3(0);for(int k=0;k<2;k++){float s=k==0?150.:300.;vec3 p=d*s,i=floor(p);float h=hash(i);if(h>(k==0?.990:.985)){vec3 w=fract(p)-.5;float r=length(w);c+=smoothstep(k==0?.30:.34,0.,r)*(k==0?1.:.45)*mix(vec3(.75,.85,1.),vec3(1.,.88,.72),fract(h*91.))*(.35+.65*fract(h*317.));}}return c;}
vec2 box(vec2 g,vec4 b){float l=mod(g.x-(b.x+b.y)*.5+540.,360.)-180.+(b.x+b.y)*.5;return vec2((l-b.x)/(b.y-b.x),(b.w-g.y)/(b.w-b.z));}
vec3 lin3(vec3 c){return pow(c,vec3(2.2));}
void main(){
 vec2 p=(q-off)*vec2(res.x/res.y,1.)*tan(fov*.5);if(res.x<res.y)p*=1.;
 vec3 rd=normalize(Z+X*p.x+Y*p.y),n;float b=dot(C,rd),cc=dot(C,C)-1.,ds=b*b-cc;vec3 col=stars(rd)*.9;
 float near=length(C-rd*b);                           // how close this line of sight passes to the centre
 vec3 lim=normalize(C-rd*b);
 if(theme>0.){vec2 v=vec2(dot(lim,X),dot(lim,Y));float t=clamp(.5+.62*v.x-.12*v.y,0.,1.);vec3 au=t<.5?mix(c1,c2,smoothstep(.12,.5,t)):mix(c2,c3,smoothstep(.5,.88,t));
  float g=exp(-max(near-1.,0.)*(b<0.?5.5:9.));col=col*(1.-.5*theme)+theme*(deep*.55+lin3(au)*g*.55);}
 float w=fwidth(near);
 if(b<0.&&near<1.+w){
  float t=-b-sqrt(max(ds,0.));n=normalize(C+rd*t);
  float lat=asin(clamp(n.z,-1.,1.)),lon=atan(n.y,n.x);vec2 u=vec2(lon/(2.*PI)+.5,.5-lat/PI),g=vec2(lon,lat)*57.29578;
  vec2 u2=vec2(fract(u.x+.5)-.5,u.y),dx=dFdx(u),dy=dFdy(u),ex=dFdx(u2),ey=dFdy(u2);if(abs(ex.x)<abs(dx.x))dx=ex;if(abs(ey.x)<abs(dy.x))dy=ey;
  vec3 al=textureGrad(D,u,dx,dy).rgb;
  if(hd>0.){vec2 h=box(g,hb);vec2 e=smoothstep(vec2(0),vec2(.12),h)*smoothstep(vec2(0),vec2(.12),1.-h);float k=e.x*e.y*hd;if(k>0.)al=mix(al,texture(H,h).rgb,k);}
  al=lin3(al);al=mix(al,al*1.45+.012,.9);
  float land=smoothstep(.35,.65,pane(3,u));
  vec3 E=normalize(vec3(-sin(lon),cos(lon),0.)),N=cross(n,E);
  vec2 s=vec2(1./2048.,1./1024.);float hx=pane(2,u+vec2(s.x,0))-pane(2,u-vec2(s.x,0)),hy=pane(2,u-vec2(0,s.y))-pane(2,u+vec2(0,s.y));
  vec3 nb=normalize(n-(E*hx/max(cos(lat),.2)+N*hy)*2.6*land);
  float sl=dot(n,S),day=smoothstep(-.12,.22,sl),dif=max(dot(nb,S),0.);
  // flag cloth
  float fa=0.,fg=0.,fl=0.,sh=0.;vec3 fc=vec3(0);
  if(flag>0.){vec2 f=box(g,fb);if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.){
    float wv=sin(f.x*15.-T*2.6+f.y*5.)*.5+sin(f.x*7.+f.y*11.-T*1.7)*.5,amp=(.0035+.02*(1.-flag))*lift;
    vec2 fw=f+vec2(wv*amp*.6,wv*amp);float open=smoothstep(0.,1.,(flag*1.35-f.x*.95-f.y*.12)*5.);
    vec4 k=texture(F,f);vec3 c=texture(F,fw).a>.5?texture(F,fw).rgb/max(texture(F,fw).a,.01):k.rgb/max(k.a,.01);fa=k.a*open;
    float sd=cos(f.x*15.-T*2.6+f.y*5.)*.6+cos(f.x*7.+f.y*11.-T*1.7)*.4;
    fc=lin3(c)*(1.+sd*.16*lift);vec2 bg=texture(G,f).rg;fl=bg.r*open;fg=pow(clamp(bg.g*1.9,0.,1.),1.6)*smoothstep(.55,1.,flag);
    sh=texture(F,f+vec2(-.007,-.009)*lift).a*(1.-k.a)*open;}}
  float relief=clamp(1.+dot(nb-n,normalize(S+N*.4-E*.5))*2.2,.55,1.5);
  float lumi=dot(al,vec3(.3,.6,.1));
  // clouds, drifting very slowly, with their shadow on the ground
  vec2 cu=u+vec2(T*.00012,0.);float c=pane(0,cu),cs=pane(0,cu+vec2(dot(S,E),-dot(S,N))*vec2(.0022,.0044));
  c*=cl;cs*=cl;c*=1.-.92*max(fa,fg*.8);
  vec3 warm=mix(vec3(1.35,.62,.30),vec3(1.12,1.06,.98),smoothstep(-.02,.38,sl));
  vec3 g0=al*(1.-.55*fg*(1.-fa)*.5);g0*=1.-.5*sh;
  vec3 lit=g0*(warm*dif*2.35*(1.-cs*.55)+vec3(.050,.072,.125)*(1.+.6*day));
  vec3 hv=normalize(S-rd);float sp=pow(max(dot(n,hv),0.),42.)*(1.-land)*day;lit+=warm*sp*.26*(1.-c);
  float li=pane(1,u);float dark=1.-smoothstep(-.16,.06,sl);lit+=vec3(1.,.62,.26)*pow(li,1.35)*1.7*dark*(1.-c*.7);
  vec3 fcol=fc*relief*(.42+.58*day*(.45+.75*dif)+.10*(1.-day))+fc*lumi*.5;fcol+=vec3(1.,.72,.4)*pow(li,1.6)*dark*.8;
  lit=mix(lit,fcol,fa*.94);lit=mix(lit,vec3(1.),fl*.85);lit+=mix(vec3(1),lin3(c2),.35)*fg*(1.-fa)*.34;
  float cd=clamp(dot(n,S)*1.15+.12,0.,1.);vec3 cc3=mix(vec3(.030,.044,.080),warm*1.02,cd);lit=mix(lit,cc3,c*.93);
  float fr=1.-max(dot(n,-rd),0.);vec3 sky=mix(vec3(.10,.28,.75),vec3(.32,.60,1.),fr);
  float hz=exp(-max(sl+.02,0.)*7.)*smoothstep(-.28,-.02,sl);
  lit=mix(lit,sky*(day*.95+.02)+vec3(1.,.36,.12)*hz*.35,clamp(pow(fr,2.6)*.88+.045*day,0.,1.)*(1.-fa*.35));
  col=mix(lit,col,smoothstep(1.-w,1.+w*.5,near));
 }
 if(near>1.-w&&(b<0.)){float dl=dot(lim,S),dd=smoothstep(-.32,.35,dl);float h=max(near-1.,0.);vec3 a=vec3(.26,.55,1.)*exp(-h*46.)*1.05+vec3(.10,.26,.85)*exp(-h*15.)*.30;a+=vec3(1.,.40,.15)*exp(-h*60.)*exp(-pow((dl+.04)/.16,2.))*.8;col+=a*(dd+.03)*smoothstep(1.-w,1.+w,near);}
 col*=shade;col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
 float dn=hash(vec3(gl_FragCoord.xy,1.7))-.5;o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2))+dn/255.,1.);
}`;

  function Earth(cv, opt) {
    var gl = opt.flat ? null : cv.getContext("webgl2", {  alpha: false, antialias: false, powerPreference: "high-performance" });
    var pr, U = {}, tex = {}, me = {}, W = 1, H = 1, small = opt.small, B = opt.base, ready = false, fv = 30 * R;
    var cam = me.cam = { lat: 18, lon: 40, d: 5.4, tilt: 0, head: 0, ox: 0, oy: 0 };
    me.s = { flag: 0, hd: 0, theme: 0, lift: 1, cl: 1, shade: 1, T: 0, c: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], deep: [0, 0, 0], hb: [0, 1, 0, 1], fb: [0, 1, 0, 1], t: Date.now() };
    me.flat = !gl; me.flag = opt.flag || function (cc) { return B + "f/" + cc.toLowerCase() + ".svg"; };
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(x)); } return x; }
    function u(k) { return k in U ? U[k] : (U[k] = gl.getUniformLocation(pr, k)); }
    function put(k, unit, src, mip) {
      var t = tex[k] && tex[k].t || gl.createTexture(); tex[k] = { t: t, u: unit }; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, k === "F" || k === "G");
      if (src) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); } else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, k === "D" ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip && src ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip && src) { gl.generateMipmap(gl.TEXTURE_2D); var an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) { gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); } }
    }
    function img(s) { var i = new Image(); i.src = s; return i.decode().then(function () { return i; }); }
    me.load = function () {
      if (!gl) { return img(B + "day-2048.webp").then(function (i) { me.world = i; }); }
      return Promise.all([img(B + "day-" + (small ? 2048 : 4096) + ".webp"), img(B + "air-" + (small ? 1024 : 2048) + ".webp")]).then(function (r) {
        pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { throw new Error(gl.getProgramInfoLog(pr)); }
        put("D", 0, r[0], true); put("A", 1, r[1]); me.apx = [1 / r[1].width, 2 / r[1].height * .5]; put("H", 2); put("F", 3); put("G", 4); ready = true; me.size();
      });
    };
    var low = 1; me.lower = function () { if (low > .55) { low *= .8; me.size(); } };
    me.size = function () { var r = cv.getBoundingClientRect(), d = Math.min(opt.max || (small ? 1.6 : 1.5), window.devicePixelRatio || 1) * low; W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); };
    var X, Y, Z, C;
    function basis() {
      /* the camera hangs d away from a point on the ground, leaning back by tilt towards the horizon */
      var n = vec(cam.lat, cam.lon), e = norm(cross([0, 0, 1], n)), no = cross(n, e), h = cam.head * R, t = cam.tilt * R, f = lin(no, Math.cos(h), e, Math.sin(h));
      Z = lin(n, -Math.cos(t), f, Math.sin(t)); C = lin(n, 1, Z, -cam.d); X = norm(cross(Z, lin(f, Math.cos(t), n, Math.sin(t)))); Y = cross(X, Z);
    }
    me.point = function (v, up) {
      var p = [v[0] * (1 + (up || 0)) - C[0], v[1] * (1 + (up || 0)) - C[1], v[2] * (1 + (up || 0)) - C[2]], z = dot(p, Z), k = Math.tan(fv / 2), x = dot(p, X) / z / k * H / W + cam.ox, y = dot(p, Y) / z / k + cam.oy;
      var L = Math.sqrt(dot(p, p)), rd = [p[0] / L, p[1] / L, p[2] / L], b = dot(C, rd), ds = b * b - dot(C, C) + 1, hid = z <= 0 || ds > 0 && -b - Math.sqrt(ds) > 0 && -b - Math.sqrt(ds) < L - .0012;
      return [(x * .5 + .5) * W, (.5 - y * .5) * H, !hid];
    };
    me.pick = function (px, py) {
      var k = Math.tan(fv / 2), x = (px / W * 2 - 1 - cam.ox) * W / H * k, y = (1 - py / H * 2 - cam.oy) * k, rd = norm([Z[0] + X[0] * x + Y[0] * y, Z[1] + X[1] * x + Y[1] * y, Z[2] + X[2] * x + Y[2] * y]), b = dot(C, rd), ds = b * b - dot(C, C) + 1;
      if (ds < 0) { return null; } var t = -b - Math.sqrt(ds), n = [C[0] + rd[0] * t, C[1] + rd[1] * t, C[2] + rd[2] * t]; return [Math.asin(n[2]) / R, Math.atan2(n[1], n[0]) / R];
    };
    /* lay the flag over the country's own outline; each separate part of the country gets its own flag */
    me.dress = function (cc, info, plain) {
      return Promise.all([opt.shape ? opt.shape(cc) : fetch(B + "c/" + cc + ".json").then(function (r) { return r.json(); }), img(me.flag(cc)), info.r ? (opt.near ? opt.near(cc) : img(B + "d/" + cc + ".webp")) : null]).then(function (r) {
        var s = r[0], b = s.b, k = Math.max(Math.cos((s.m[1] + s.m[3]) / 2 * R), .2), px = (b[2] - b[0]) * k, py = b[3] - b[1], pad = Math.max(px, py) * .11, w = px + pad * 2, h = py + pad * 2, q = (small ? 1024 : 1600) / Math.max(w, h);
        var cw = Math.round(w * q), ch = Math.round(h * q), x0 = b[0] - pad / k, y1 = b[3] + pad; function mk() { var c = document.createElement("canvas"); c.width = cw; c.height = ch; return c; }
        function P(p) { return [(p[0] - x0) * k * q, (y1 - p[1]) * q]; }
        var f = mk(), fx = f.getContext("2d"), g = mk(), gx = g.getContext("2d"), all = new Path2D(), G = [];
        s.p.forEach(function (ring) {
          var pt = new Path2D(), bx = [1e9, 1e9, -1e9, -1e9]; ring.forEach(function (p, i) { var c = P(p); if (i) { pt.lineTo(c[0], c[1]); } else { pt.moveTo(c[0], c[1]); } bx = [Math.min(bx[0], c[0]), Math.min(bx[1], c[1]), Math.max(bx[2], c[0]), Math.max(bx[3], c[1])]; }); pt.closePath(); all.addPath(pt);
          var gap = Math.max(px, py) * q * .05, hit = G.filter(function (o) { return bx[0] < o.b[2] + gap && bx[2] > o.b[0] - gap && bx[1] < o.b[3] + gap && bx[3] > o.b[1] - gap; });
          var o = { b: bx, p: [pt] }; hit.forEach(function (z) { o.b = [Math.min(o.b[0], z.b[0]), Math.min(o.b[1], z.b[1]), Math.max(o.b[2], z.b[2]), Math.max(o.b[3], z.b[3])]; o.p = o.p.concat(z.p); G.splice(G.indexOf(z), 1); }); G.push(o);
        });
        var land = Math.max.apply(null, s.p.map(function (r2) { var v = 0; for (var i = 1; i < r2.length; i++) { var m = P(r2[i - 1]), n2 = P(r2[i]); v += m[0] * n2[1] - n2[0] * m[1]; } return Math.abs(v) / 2; })), isles = land / (cw * ch) < .006; me.isles = isles; me.off = info.h[1] < s.m[1] - .3 || info.h[1] > s.m[3] + .3 || info.h[2] < s.m[0] - .3 || info.h[2] > s.m[2] + .3;
        if (isles) { fx.save(); fx.lineJoin = fx.lineCap = "round"; fx.lineWidth = Math.max(cw, ch) * .11; fx.stroke(all); fx.fill(all); fx.globalCompositeOperation = "source-in"; if (cw / ch > 1.334) { fx.drawImage(r[1], 0, (ch - cw * .75) / 2, cw, cw * .75); } else { fx.drawImage(r[1], (cw - ch * 1.3334) / 2, 0, ch * 1.3334, ch); } fx.restore(); }
        else { G.forEach(function (o) {
          fx.save(); var c = new Path2D(); o.p.forEach(function (p) { c.addPath(p); }); fx.clip(c); var bw = o.b[2] - o.b[0], bh = o.b[3] - o.b[1], a = 4 / 3, w2 = Math.max(bw, bh * a / 1.7), h2 = Math.max(bh, w2 / a / 1.35); w2 = Math.max(w2, h2 * a / 1.7);
          if (plain) { fx.fillStyle = info.f[0]; fx.fillRect(o.b[0], o.b[1], bw, bh); } else { fx.drawImage(r[1], o.b[0] - (w2 - bw) / 2 - 1, o.b[1] - (h2 - bh) / 2 - 1, w2 + 2, h2 + 2); } fx.restore();
        }); }
        gx.globalCompositeOperation = "lighter"; gx.filter = "blur(" + Math.round(Math.max(cw, ch) * .034) + "px)"; gx.fillStyle = gx.strokeStyle = "#0f0"; gx.lineJoin = gx.lineCap = "round"; if (isles) { gx.lineWidth = Math.max(cw, ch) * .11; gx.stroke(all); } gx.fill(all); gx.filter = "none"; gx.strokeStyle = "#f00"; gx.lineJoin = "round"; gx.lineWidth = Math.max(1.6, Math.max(cw, ch) / 420); gx.stroke(all);
        me.cloth = f; me.near = r[2]; me.box = [x0, x0 + w / k, y1 - h, y1]; if (!gl) { return; } put("F", 3, f); put("G", 4, g); if (r[2]) { put("H", 2, r[2], true); } me.s.hb = info.r || [0, 1, 0, 1]; me.s.hasHd = !!r[2]; me.s.fb = [x0, x0 + w / k, y1 - h, y1];
        var rgb = function (x) { return [1, 3, 5].map(function (i) { return parseInt(x.slice(i, i + 2), 16) / 255; }); }; me.s.c = ["#0b6571", "#2c97a3", "#3f6fc4"].map(rgb); me.s.deep = rgb("#062b33").map(function (v) { return Math.pow(v, 2.2); });
      });
    };
    me.basis = basis; me.fov = fv;
    me.draw = function () {
      basis(); if (!ready || window.__nodraw) { return; } var s = me.s; gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr);
      ["D", "A", "H", "F", "G"].forEach(function (k) { gl.activeTexture(gl.TEXTURE0 + tex[k].u); gl.bindTexture(gl.TEXTURE_2D, tex[k].t); gl.uniform1i(u(k), tex[k].u); });
      gl.uniform2f(u("res"), cv.width, cv.height); gl.uniform2f(u("off"), cam.ox, cam.oy); gl.uniform2fv(u("apx"), me.apx);
      gl.uniform1f(u("fov"), fv); gl.uniform1f(u("T"), s.T); ["flag", "theme", "lift", "cl", "shade"].forEach(function (k) { gl.uniform1f(u(k), s[k]); }); gl.uniform1f(u("hd"), s.hasHd ? s.hd : 0);
      gl.uniform3fv(u("C"), C); gl.uniform3fv(u("X"), X); gl.uniform3fv(u("Y"), Y); gl.uniform3fv(u("Z"), Z); gl.uniform3fv(u("S"), sunVec(s.t)); gl.uniform3fv(u("c1"), s.c[0]); gl.uniform3fv(u("c2"), s.c[1]); gl.uniform3fv(u("c3"), s.c[2]); gl.uniform3fv(u("deep"), s.deep);
      gl.uniform4fv(u("hb"), s.hb); gl.uniform4fv(u("fb"), s.fb); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    me.W = function () { return [W, H]; };
    return me;
  }
  window.LyamiiEarth = { make: Earth, vec: vec, sun: sunVec };
})();
