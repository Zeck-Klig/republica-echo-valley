/* ============================================================
   Echo Valley — sincronização com o banco MySQL (hospedagem PHP com MySQL)
   ------------------------------------------------------------
   O portal guarda tudo em chaves "evp_*" do localStorage.
   Este arquivo roda ANTES de todos os outros scripts do portal e:
   1. Baixa o estado compartilhado de api.php e grava no
      localStorage, para o portal já abrir com os dados de todos.
   2. Intercepta cada gravação evp_* e envia para o servidor
      (com uma pequena espera para juntar gravações seguidas).
   3. A cada 30s confere se outro jogador mudou algo e avisa
      para recarregar a página.
   A sessão de login (evp_session_v38) NUNCA é sincronizada:
   cada aparelho continua com o seu próprio login.
   Se o banco ainda não estiver configurado, o portal funciona
   como antes, só com o localStorage deste navegador.
   Conflitos: vale o último salvamento de cada chave.
   ============================================================ */
(function () {
  "use strict";
  var SECRET = (typeof window !== "undefined" && window.EV_SYNC_SECRET) || "";
  var API = "api.php";
  var EXCLUDE = { "evp_session_v38": true };
  var enabled = false;
  var snapshot = {};   /* último estado conhecido do servidor */
  var dirty = {};      /* chave -> valor (string) ou null (apagar) */
  var timer = null;
  var retryTimer = null;
  var bannerShownFor = "";

  var origSet = null, origRemove = null;
  try {
    origSet = Storage.prototype.setItem;
    origRemove = Storage.prototype.removeItem;
  } catch (e) { /* sem localStorage: portal segue sem sincronizar */ }

  function isSharedKey(k) {
    return typeof k === "string" && k.indexOf("evp_") === 0 && !EXCLUDE[k];
  }
  function localKeys() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (isSharedKey(k)) out.push(k);
      }
    } catch (e) {}
    return out;
  }
  function writeLocal(k, v) {
    try {
      if (v === null) origRemove.call(localStorage, k);
      else origSet.call(localStorage, k, v);
    } catch (e) {}
  }

  /* ---------- envio para o servidor ---------- */
  function schedule() {
    if (!enabled) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, 800);
  }
  function flush() {
    if (!enabled) return Promise.resolve(false);
    var keys = Object.keys(dirty);
    if (!keys.length) return Promise.resolve(true);
    var items = {};
    keys.forEach(function (k) { items[k] = dirty[k]; });
    return fetch(API + "?action=save", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-EV-Secret": SECRET },
      body: JSON.stringify({ items: items }),
      keepalive: true,
      credentials: "same-origin"
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || !j.ok) throw new Error("resposta inválida");
      keys.forEach(function (k) {
        if (dirty[k] === items[k]) delete dirty[k];
        if (items[k] === null) delete snapshot[k];
        else snapshot[k] = items[k];
      });
      return true;
    }).catch(function (err) {
      if (window.console) console.warn("[Echo Valley] falha ao salvar no servidor, tentando de novo em 5s:", err);
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = setTimeout(flush, 5000);
      return false;
    });
  }
  function flushBeacon() {
    var keys = Object.keys(dirty);
    if (!enabled || !keys.length || !navigator.sendBeacon) return;
    var items = {};
    keys.forEach(function (k) { items[k] = dirty[k]; });
    try {
      var blob = new Blob([JSON.stringify({ items: items, _secret: SECRET })], { type: "text/plain" });
      navigator.sendBeacon(API + "?action=save", blob);
    } catch (e) {}
  }

  /* ---------- carga inicial (síncrona, antes do portal) ---------- */
  function initialLoad() {
    if (!SECRET) return false;
    if (location.protocol !== "http:" && location.protocol !== "https:") return false;
    try {
      var xhr = new XMLHttpRequest();
      xhr.open("GET", API + "?action=load", false); /* síncrono de propósito */
      xhr.setRequestHeader("X-EV-Secret", SECRET);
      xhr.send(null);
      if (xhr.status < 200 || xhr.status >= 300) return false;
      var j = JSON.parse(xhr.responseText);
      if (!j || !j.ok || !j.data) return false;
      snapshot = j.data;
      Object.keys(snapshot).forEach(function (k) {
        if (isSharedKey(k)) writeLocal(k, snapshot[k]);
      });
      /* Dados que só existem neste navegador (ex.: o mundo que o
         mestre já tinha antes do banco) sobem para o servidor. */
      localKeys().forEach(function (k) {
        if (!(k in snapshot)) {
          try { dirty[k] = localStorage.getItem(k); } catch (e) {}
        }
      });
      return true;
    } catch (e) {
      if (window.console) console.warn("[Echo Valley] banco compartilhado indisponível, usando só este navegador:", e);
      return false;
    }
  }

  enabled = !!(origSet && initialLoad());

  if (enabled) {
    Storage.prototype.setItem = function (k, v) {
      origSet.call(this, k, v);
      if (this === localStorage && isSharedKey(k)) { dirty[k] = String(v); schedule(); }
    };
    Storage.prototype.removeItem = function (k) {
      origRemove.call(this, k);
      if (this === localStorage && isSharedKey(k)) { dirty[k] = null; schedule(); }
    };
    if (Object.keys(dirty).length) schedule();
    window.addEventListener("beforeunload", flushBeacon);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") flush();
    });
    setInterval(poll, 30000);
  }

  /* ---------- aviso quando outro jogador muda algo ---------- */
  function poll() {
    if (!enabled || document.visibilityState === "hidden") return;
    fetch(API + "?action=load", {
      headers: { "X-EV-Secret": SECRET },
      credentials: "same-origin",
      cache: "no-store"
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.ok || !j.data) return;
        var changed = [];
        Object.keys(j.data).forEach(function (k) {
          if (!isSharedKey(k) || k in dirty) return;
          if (snapshot[k] !== j.data[k]) changed.push(k);
        });
        Object.keys(snapshot).forEach(function (k) {
          if (!(k in j.data) && !(k in dirty)) changed.push(k);
        });
        if (!changed.length) return;
        changed.forEach(function (k) {
          if (k in j.data) { snapshot[k] = j.data[k]; writeLocal(k, j.data[k]); }
          else { delete snapshot[k]; writeLocal(k, null); }
        });
        showBanner(changed.join(","));
      }).catch(function () {});
  }
  function showBanner(sig) {
    if (sig === bannerShownFor) return;
    bannerShownFor = sig;
    if (!document.body) return;
    var old = document.getElementById("ev-sync-banner");
    if (old) old.remove();
    var bar = document.createElement("div");
    bar.id = "ev-sync-banner";
    bar.setAttribute("style",
      "position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;" +
      "background:#12291e;color:#f2efe7;border:2px solid #c9ab54;border-radius:10px;" +
      "padding:10px 14px;font:14px/1.4 sans-serif;display:flex;gap:10px;" +
      "align-items:center;justify-content:space-between;box-shadow:0 8px 24px rgba(0,0,0,.35)");
    bar.innerHTML = "<span>Outro jogador atualizou os dados da cidade.</span>" +
      "<span><button id='ev-sync-reload' style='margin-right:6px'>Recarregar</button>" +
      "<button id='ev-sync-dismiss'>Agora não</button></span>";
    document.body.appendChild(bar);
    document.getElementById("ev-sync-reload").onclick = function () { location.reload(); };
    document.getElementById("ev-sync-dismiss").onclick = function () { bar.remove(); };
  }

  window.EV_SYNC = {
    enabled: enabled,
    flush: flush,
    pending: function () { return Object.keys(dirty).length; }
  };
})();
