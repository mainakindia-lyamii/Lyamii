/* Lyamii account helper: keeps saved tours and read comics with the guest's account, and clears this device on sign-out. */
(function () {
  "use strict";
  var API = "api/profile.php", CSRF = "", asked = null;
  var K = { uid: "lyamii-uid", saved: "lyamii-saved", savedTodo: "lyamii-saved-todo", comics: "lyamii-comics", comicsTodo: "lyamii-comics-todo", home: "lyamii-home", pass: "lyamii-pass" };
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { if (v === null) { localStorage.removeItem(k); } else { localStorage.setItem(k, JSON.stringify(v)); } } catch (e) {} }
  function list(k) { var v = get(k, []); return Array.isArray(v) ? v.filter(function (x) { return typeof x === "string"; }) : []; }
  /* the shop once used the same name for its own saved items: move those out of the way first */
  (function () { var o = get(K.saved, null); if (o && !Array.isArray(o)) { if (!get("lyamii-shop-saved", null)) { set("lyamii-shop-saved", o); } set(K.saved, null); } })();
  function signedIn() { return /(?:^|; )lyamii_name=[^;]/.test(document.cookie); }
  function send(url, body) {
    return fetch(url, { method: "POST", keepalive: true, credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ csrf: CSRF }, body)) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }, function () { return { ok: false, status: r.status }; }); });
  }
  /* everything personal on this device */
  function wipe() { Object.keys(K).forEach(function (n) { set(K[n], null); }); }

  /* Changes made here while the account could not be reached wait in a small to-do list, and are sent next time. */
  function push(kind) {
    var todo = get(K[kind + "Todo"], {}), add = [], remove = [];
    Object.keys(todo).forEach(function (s) { (todo[s] > 0 ? add : remove).push(s); });
    if (!add.length && !remove.length) { return Promise.resolve(null); }
    return send(API + "?action=" + kind, { add: add, remove: remove }).then(function (j) {
      if (!j.ok) { return null; }
      var now = get(K[kind + "Todo"], {});
      Object.keys(todo).forEach(function (s) { if (now[s] === todo[s]) { delete now[s]; } });
      set(K[kind + "Todo"], now);
      return j[kind];
    }).catch(function () { return null; });
  }
  function apply(kind, server) {
    var todo = get(K[kind + "Todo"], {}), out = (server || []).filter(function (s) { return todo[s] !== -1; });
    Object.keys(todo).forEach(function (s) { if (todo[s] > 0 && out.indexOf(s) < 0) { out.unshift(s); } });
    set(K[kind], out);
    return out;
  }
  function mark(kind, id, on) {
    var a = list(K[kind]).filter(function (x) { return x !== id; }), todo = get(K[kind + "Todo"], {});
    if (on) { a.unshift(id); }
    set(K[kind], a);
    todo[id] = on ? 1 : -1; set(K[kind + "Todo"], todo);
    if (signedIn()) { load().then(function (d) { if (d) { push(kind); } }); }
    return a;
  }
  /* The guest's own data, or null when nobody is signed in. Asked for once per page. */
  function load(again) {
    if (asked && !again) { return asked; }
    asked = fetch(API, { credentials: "same-origin" }).then(function (r) {
      if (r.status === 401) { return null; }
      return r.json().then(function (j) {
        if (!j || !j.ok) { throw new Error("server"); }
        CSRF = j.csrf;
        var was = get(K.uid, "");
        if (was && was !== j.uid) { wipe(); was = ""; }              /* somebody else used this device before */
        if (!was) {                                                  /* first time here: keep what was picked before signing in */
          ["saved", "comics"].forEach(function (k) { var t = {}; list(K[k]).forEach(function (s) { t[s] = 1; }); set(K[k + "Todo"], t); });
          set(K.uid, j.uid);
        }
        j.saved = apply("saved", j.saved); j.comics = apply("comics", j.comics);
        push("saved"); push("comics");
        return j;
      });
    });
    asked.catch(function () { asked = null; });
    return asked;
  }
  function signOut() {
    var go = function () { wipe(); location.href = "login"; };
    return fetch("api/auth.php?action=me", { credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (j) {
      CSRF = j.csrf; return send("api/auth.php?action=logout", {});
    }).then(function (j) { if (j.ok) { go(); return true; } return false; }, function () { return false; });
  }
  window.LyAccount = {
    send: send, csrf: function () { return CSRF; },
    keys: K, get: get, set: set, list: list, signedIn: signedIn, load: load, mark: mark, wipe: wipe, signOut: signOut,
    post: function (action, body) { return send(API + "?action=" + action, body || {}); },
    auth: function (action, body) { return send("api/auth.php?action=" + action, body || {}); }
  };

  /* Comics: opening one remembers it. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="comics/"]'), m = a && /(?:^|\/)comics\/([a-z0-9-]+)\.pdf$/.exec(a.getAttribute("href"));
    if (m) { mark("comics", m[1], true); document.dispatchEvent(new CustomEvent("ly:comic", { detail: m[1] })); }
  });
})();
