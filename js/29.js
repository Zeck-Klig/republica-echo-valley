/* ================= v35 · foto persistente, timers consistentes, reiniciar no fliperama, criaturas desenhadas, mapa expandido ================= */
(function(){
"use strict";
function qs35(s, r){ return (r || document).querySelector(s); }
function qsa35(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

/* ---------- pontes de banco/inventário (garantia para Casa, Cozinha & Pets e Mercado) ---------- */
if(typeof window.v32Debit !== "function" && typeof bankStore === "function" && typeof bankSave === "function"){
  window.v32Debit = function(user, amt, toName, desc){
    var s = bankStore();
    if(user !== "REMOVIDO"){
      if(s.bal[user] == null) s.bal[user] = 150000;
      if(s.bal[user] < amt) return false;
      s.bal[user] -= amt;
    }
    s.tx.unshift({ id: "tx-" + Date.now(), when: (typeof todayBR === "function" ? todayBR() : "") + " · " + (typeof evNowTime === "function" ? evNowTime() : ""), from: user, to: toName, amt: amt, desc: desc, kind: "compra" });
    bankSave(s); return true;
  };
  window.v32Credit = function(user, amt, desc){
    var s = bankStore();
    if(s.bal[user] == null) s.bal[user] = 150000;
    s.bal[user] += amt;
    s.tx.unshift({ id: "tx-" + Date.now(), when: (typeof todayBR === "function" ? todayBR() : "") + " · " + (typeof evNowTime === "function" ? evNowTime() : ""), from: "REMOVIDO", to: user, amt: amt, desc: desc, kind: "salario" });
    bankSave(s);
  };
}
if(typeof window.invCount !== "function" && typeof whgFichaOf === "function"){
  window.invAddItem = function(user, nome, desc){
    if(!whgFichaOf(user)) whgSaveFicha(user, { inventario: [], vals: {} });
    invMutate(user, function(fc){
      var found = null;
      fc.inventario.forEach(function(it){ if(it.nome === nome) found = it; });
      if(found) found.qtd = (found.qtd || 1) + 1;
      else fc.inventario.push({ nome: nome, qtd: 1, desc: desc || "", peso: "" });
    });
  };
  window.invCount = function(user, nome){
    var f = whgFichaOf(user); if(!f || !f.inventario) return 0;
    var q = 0; f.inventario.forEach(function(it){ if(it.nome === nome) q += (it.qtd || 1); }); return q;
  };
  window.invConsume = function(user, nome, qtd){
    invMutate(user, function(fc){
      for(var i = fc.inventario.length - 1; i >= 0 && qtd > 0; i--){
        if(fc.inventario[i].nome === nome){
          var take = Math.min(qtd, fc.inventario[i].qtd || 1);
          fc.inventario[i].qtd -= take; qtd -= take;
          if(fc.inventario[i].qtd <= 0) fc.inventario.splice(i, 1);
        }
      }
    });
  };
}

/* ---------- foto de perfil: chave própria pequena, reaplicada no carregamento e no login ---------- */
if(typeof CITIZENS !== "undefined" && typeof evGet === "function" && typeof evSet === "function"){
  var AVKEY = "avatars_v1";
  function avLoad(){ return evGet(AVKEY, {}); }
  var avStore = avLoad();
  CITIZENS.forEach(function(c){ var s = avStore[c.username]; if(s && s.a && c.avatar !== s.a) c.avatar = s.a; });
  var avSnap = {};
  CITIZENS.forEach(function(c){ avSnap[c.username] = c.avatar || ""; });
  function avSync(){
    var st = avLoad(), dirty = false;
    CITIZENS.forEach(function(c){
      var a = c.avatar || "";
      if(a && a !== (avSnap[c.username] || "")){ st[c.username] = { a: a, t: Date.now() }; avSnap[c.username] = a; dirty = true; }
    });
    if(dirty) evSet(AVKEY, st);
  }
  setInterval(avSync, 700);
  document.addEventListener("submit", function(){ setTimeout(avSync, 80); }, true);
  document.addEventListener("click", function(e){
    if(e.target && e.target.closest && e.target.closest("[data-master-avatar-save]")) setTimeout(avSync, 80);
  }, true);
  if(typeof citizenLoginSuccess === "function"){
    var avPrevLogin = citizenLoginSuccess;
    citizenLoginSuccess = function(c){
      try{
        var st = avLoad(); var s = c && st[c.username];
        if(s && s.a && c.avatar !== s.a) c.avatar = s.a;
      }catch(err){}
      avPrevLogin(c);
    };
  }
}

/* ---------- trocar de aba/jogo apaga os timers do outro framework ---------- */
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var tabBtn = t.closest("[data-vida-tab]");
  if(tabBtn){
    window.vidaTab = tabBtn.getAttribute("data-vida-tab");
    if(window.__v33){
      window.__v33.kill();
      var j = window.__v33.getJ && window.__v33.getJ();
      if(j){ j.dead = true; if(window.__v33.setJ) window.__v33.setJ(null); }
    }
  }
}, true);

/* ---------- fliperama: botão de reiniciar dentro da máquina ---------- */
var arcCurType = null, arcCurSys = null;
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var b = t.closest("[data-arc-start]");
  if(b) arcCurType = b.getAttribute("data-arc-start");
}, true);
if(window.__v33 && window.__v33.START){
  Object.keys(window.__v33.START).forEach(function(k){
    var orig = window.__v33.START[k];
    window.__v33.START[k] = function(){ arcCurType = k; arcCurSys = "v33"; return orig.apply(null, arguments); };
  });
}
if(window.__v32start){
  Object.keys(window.__v32start).forEach(function(k){
    var orig = window.__v32start[k];
    window.__v32start[k] = function(){ arcCurType = k; arcCurSys = "v32"; return orig.apply(null, arguments); };
  });
}
function arcRestart(){
  if(!arcCurType) return;
  var type = arcCurType;
  if(window.__v32kill) window.__v32kill();
  if(window.__v33) window.__v33.kill();
  if(arcCurSys === "v32" && window.__v32start && window.__v32start[type]){ window.__v32start[type](); return; }
  if(window.__v33 && window.__v33.START && window.__v33.START[type]){ window.__v33.START[type](); return; }
  if(window.__v32start && window.__v32start[type]){ window.__v32start[type](); return; }
}
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var rb = t.closest("[data-v35-restart]");
  if(rb){ e.preventDefault(); e.stopPropagation(); arcRestart(); }
}, true);
setInterval(function(){
  var st = document.getElementById("arcStage");
  if(!st) return;
  var crt = st.querySelector(".crt");
  if(crt && !crt.querySelector("[data-v35-restart]")){
    var bar = document.createElement("div");
    bar.className = "v35-restart-bar";
    bar.innerHTML = '<button type="button" class="v35-restart-btn" data-v35-restart="1">↻ Reiniciar jogo</button>';
    crt.insertBefore(bar, crt.firstChild);
  }
}, 600);
/* ---------- mecânico v35: objetivo e passo a passo óbvios ---------- */
if(window.__v33 && window.__v33.JOBSTART){
  var V = window.__v33;
  var MPARTS = [
    { n: "Vela de ignição", tool: "Chave de vela", svg: '<svg viewBox="0 0 48 48"><rect x="20" y="4" width="8" height="10" fill="#c9ccd4"/><rect x="15" y="14" width="18" height="12" fill="#8a8f98"/><path d="M24 26v8l-5 8" stroke="#f2d06b" stroke-width="3" fill="none"/></svg>' },
    { n: "Pistão", tool: "Torquímetro", svg: '<svg viewBox="0 0 48 48"><rect x="12" y="6" width="24" height="16" rx="3" fill="#b9bec9"/><line x1="12" y1="12" x2="36" y2="12" stroke="#7c828e" stroke-width="2"/><rect x="21" y="22" width="6" height="14" fill="#8a8f98"/><circle cx="24" cy="40" r="4" fill="#f2d06b"/></svg>' },
    { n: "Correia dentada", tool: "Chave inglesa", svg: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="none" stroke="#3a3f4a" stroke-width="7" stroke-dasharray="5 3"/><circle cx="24" cy="24" r="6" fill="#8a8f98"/></svg>' },
    { n: "Filtro de óleo", tool: "Chave de filtro", svg: '<svg viewBox="0 0 48 48"><rect x="14" y="10" width="20" height="28" rx="5" fill="#4f83cc"/><rect x="14" y="16" width="20" height="4" fill="#bfe3f2"/><rect x="19" y="4" width="10" height="7" fill="#8a8f98"/></svg>' },
    { n: "Bateria", tool: "Chave de boca 10", svg: '<svg viewBox="0 0 48 48"><rect x="7" y="14" width="34" height="24" rx="3" fill="#31456b"/><rect x="12" y="8" width="7" height="7" fill="#c9ccd4"/><rect x="29" y="8" width="7" height="7" fill="#c9ccd4"/><text x="14" y="33" font-size="14" fill="#fff">+</text><text x="29" y="33" font-size="14" fill="#fff">−</text></svg>' },
    { n: "Radiador", tool: "Alicate de mangueira", svg: '<svg viewBox="0 0 48 48"><rect x="8" y="8" width="32" height="32" rx="3" fill="#5ec8d8"/><path d="M16 8v32M24 8v32M32 8v32M8 16h32M8 24h32M8 32h32" stroke="#2a7a94" stroke-width="2"/></svg>' }
  ];
  var MTOOLS = ["Chave de vela", "Torquímetro", "Chave inglesa", "Chave de filtro", "Chave de boca 10", "Alicate de mangueira", "Martelo de borracha", "Fita isolante"];
  var MJOB = { id: "mecanico", name: "Mecânico", place: "Oficina do Tonho", diff: "Muito Alta", hours: 4, min: 5000, max: 16000 };
  window.__v33actions = window.__v33actions || {};
  V.JOBSTART.mecanico = function(){
    var st = document.getElementById("gameStage"); if(!st) return;
    var J = { job: MJOB, ok: 0, err: 0, extra: "", dead: false, motors: 0, parts: 0, order: [], step: 0, toolSel: null, timeLeft: 90, timeTotal: 90 };
    V.setJ(J);
    function nowBanner(){
      var el = qs35("[data-m35-now]", st); if(!el) return;
      if(J.step >= J.order.length){ el.innerHTML = "<p><strong>Motor completo!</strong> O próximo carro já está entrando na oficina…</p>"; return; }
      var p = MPARTS[J.order[J.step]];
      el.innerHTML = "<p><strong>Passo " + (J.step + 1) + " de " + J.order.length + ":</strong> pegue a ferramenta <strong>" + p.tool + "</strong> na caixa de ferramentas e depois clique na peça <strong>" + p.n + "</strong> para encaixá-la no <strong>encaixe " + (J.step + 1) + "</strong> do motor.</p>";
    }
    function stepsSync(){
      var sc = qs35("[data-m35-steps]", st); if(!sc) return;
      sc.innerHTML = J.order.map(function(pi, i){
        var cls = i < J.step ? "done" : (i === J.step ? "now" : "");
        return '<span class="' + cls + '">' + (i + 1) + ". " + MPARTS[pi].n + " · " + MPARTS[pi].tool + "</span>";
      }).join("");
    }
    function newMotor(){
      J.order = V.shuffle([0, 1, 2, 3, 4, 5]);
      J.step = 0; J.toolSel = null;
      var t = qs35("[data-m35-title]", st);
      if(t) t.textContent = "Consertar: motor nº " + (J.motors + 1) + " do carro do cliente";
      var tl = qs35("[data-mech-tools]", st);
      if(tl) tl.innerHTML = V.shuffle(MTOOLS.slice()).map(function(x){ return '<button type="button" data-v33="tool" data-d="' + x + '">' + x + "</button>"; }).join("");
      var en = qs35("[data-mech-engine]", st);
      if(en) en.innerHTML = J.order.map(function(pi, i){ return '<div class="v33-slot' + (i === 0 ? " next" : "") + '" data-mslot="' + i + '">encaixe ' + (i + 1) + " — " + MPARTS[pi].n + "<br><small>ferramenta: " + MPARTS[pi].tool + "</small></div>"; }).join("");
      var pt = qs35("[data-mech-parts]", st);
      if(pt) pt.innerHTML = V.shuffle(MPARTS.map(function(p, i){ return i; })).map(function(pi){ return '<button type="button" class="v33-part" data-v33="part" data-d="' + pi + '">' + MPARTS[pi].svg + MPARTS[pi].n + "<br><small>usa: " + MPARTS[pi].tool + "</small></button>"; }).join("");
      J.extra = "Motor nº " + (J.motors + 1) + " · siga o passo destacado em amarelo.";
      stepsSync(); nowBanner(); V.jobHud();
    }
    st.innerHTML = '<div class="game-stage"><h4>⚙ Oficina do Tonho — turno de mecânico</h4>'
      + '<p><strong>Objetivo:</strong> montar o motor do carro do cliente peça por peça, na ordem da lista. Para cada passo: <strong>1)</strong> clique na ferramenta certa na caixa, <strong>2)</strong> clique na peça certa na bancada. Ela encaixa no motor com um brilho verde. Ferramenta ou peça errada = falha e −3s. Motor completo = +8s e entra o próximo carro.</p>'
      + '<div data-hud-wrap>' + V.jobHudHTML(90) + "</div>"
      + '<h4 data-m35-title style="color:#f2d06b;margin:10px 0 0">Consertar: motor nº 1 do carro do cliente</h4>'
      + '<div class="v35-mech-steps" data-m35-steps></div>'
      + '<div class="v35-mech-now" data-m35-now></div>'
      + '<div class="shelf-tag">Caixa de ferramentas — clique na ferramenta do passo atual</div><div class="v33-tools" data-mech-tools></div>'
      + '<div class="shelf-tag">Bloco do motor — cada encaixe mostra a peça e a ferramenta dele</div><div class="v33-engine" data-mech-engine></div>'
      + '<div class="shelf-tag">Bancada — clique na peça do passo atual</div><div class="v33-parts" data-mech-parts></div></div>';
    J.mechNewMotor = newMotor;
    newMotor();
    V.startTimedJob(MJOB, 90, function(){
      V.finishJob(MJOB, MJOB.min + J.motors * 1100 + J.parts * 90 - J.err * 250, J.motors + " motores montados · " + J.parts + " peças encaixadas · " + J.err + " falhas");
    });
    window.__v33actions.tool = function(b){
      var J2 = V.getJ(); if(!J2 || J2.dead || J2.job.id !== "mecanico") return;
      J2.toolSel = b.getAttribute("data-d");
      qsa35("[data-v33='tool']", st).forEach(function(x){ x.classList.toggle("sel", x === b); });
      var want = MPARTS[J2.order[J2.step]];
      J2.extra = "Ferramenta na mão: <b>" + J2.toolSel + "</b>. Agora clique na peça <b>" + (want ? want.n : "") + "</b>.";
      V.beep(500, 0.04, "square", 0.02); V.jobHud();
    };
    window.__v33actions.part = function(b){
      var J2 = V.getJ(); if(!J2 || J2.dead || J2.job.id !== "mecanico") return;
      var pi = +b.getAttribute("data-d");
      var want = J2.order[J2.step];
      if(pi !== want){
        J2.err++; J2.timeLeft = Math.max(0, J2.timeLeft - 3);
        J2.extra = "✗ Peça errada! O passo " + (J2.step + 1) + " pede <b>" + MPARTS[want].n + "</b> (não " + MPARTS[pi].n + "). −3s";
        b.classList.add("v33-shake"); V.tLater(function(){ b.classList.remove("v33-shake"); }, 320);
        V.beep(160, 0.15, "sawtooth", 0.05); V.jobHud(); return;
      }
      if(J2.toolSel !== MPARTS[pi].tool){
        J2.err++; J2.timeLeft = Math.max(0, J2.timeLeft - 3);
        J2.extra = "✗ Ferramenta errada para " + MPARTS[pi].n + " — pegue a <b>" + MPARTS[pi].tool + "</b> na caixa. −3s";
        b.classList.add("v33-shake"); V.tLater(function(){ b.classList.remove("v33-shake"); }, 320);
        V.beep(160, 0.15, "sawtooth", 0.05); V.jobHud(); return;
      }
      var slot = qs35('[data-mslot="' + J2.step + '"]', st);
      if(slot){ slot.classList.add("filled", "v35-flash-ok"); slot.classList.remove("next"); slot.innerHTML = MPARTS[pi].svg + MPARTS[pi].n + " ✓"; }
      b.classList.add("used");
      J2.step++; J2.parts++; J2.ok = J2.parts;
      V.beep(840, 0.07);
      if(J2.step >= J2.order.length){
        J2.motors++; J2.timeLeft += 8;
        J2.extra = "✓ Motor pronto e ligando de primeira! +8s · próximo carro…";
        V.beep(660, 0.1); V.tLater(function(){ V.beep(990, 0.12); }, 100);
        stepsSync(); nowBanner(); V.jobHud();
        V.tLater(function(){ if(!J2.dead) J2.mechNewMotor(); }, 800);
      } else {
        var nxt = qs35('[data-mslot="' + J2.step + '"]', st); if(nxt) nxt.classList.add("next");
        J2.extra = "✓ Encaixou! Passo " + (J2.step + 1) + ": <b>" + MPARTS[J2.order[J2.step]].n + "</b> com <b>" + MPARTS[J2.order[J2.step]].tool + "</b>.";
        stepsSync(); nowBanner(); V.jobHud();
      }
    };
  };
}
/* ---------- criaturas desenhadas em SVG (pet virtual + Criaturas do Vale) ---------- */
function creatureSVG(sp, size, mood, fx){
  var dark = "#26331f";
  var body = sp.body, belly = sp.belly, acc = sp.accent || "rgba(0,0,0,.18)";
  var sil = !!sp.sil;
  if(sil){ body = "#26304a"; belly = "#26304a"; acc = "#26304a"; }
  var eyeFill = sp.glowEyes ? "#ffd97a" : dark;
  var s = '<span class="v35-creature ' + (fx || "") + '"><svg width="' + size + '" height="' + Math.round(size * 0.92) + '" viewBox="0 0 120 110" role="img" aria-label="' + (sp.name || "criatura do vale") + '">';
  if(sp.tail === "curl") s += '<path d="M90 74 q20-4 16-20" stroke="' + body + '" stroke-width="8" fill="none" stroke-linecap="round"/>';
  if(sp.tail === "fin") s += '<path d="M92 66 l20-10 -4 16 4 14z" fill="' + body + '"/>';
  if(sp.tail === "leaf") s += '<path d="M90 72 q18-12 22 2 q-12 8-22-2" fill="' + (sil ? body : "#5da24a") + '"/>';
  if(sp.tail === "flame") s += '<path d="M92 78 q10-12 4-22 q10 8 6 22 q-4 8-10 0" fill="' + (sil ? body : "#f2994a") + '"/>';
  if(sp.ear === "round") s += '<circle cx="38" cy="30" r="9" fill="' + body + '"/><circle cx="82" cy="30" r="9" fill="' + body + '"/><circle cx="38" cy="30" r="4.4" fill="' + belly + '"/><circle cx="82" cy="30" r="4.4" fill="' + belly + '"/>';
  if(sp.ear === "point") s += '<path d="M34 34 l-4-16 14 8z" fill="' + body + '"/><path d="M86 34 l4-16-14 8z" fill="' + body + '"/>';
  if(sp.ear === "leaf") s += '<path d="M60 16 q4-14 18-14 q-2 14-12 18z" fill="' + (sil ? body : "#5da24a") + '"/><path d="M58 16 q-6-12-18-10 q4 12 14 14z" fill="' + (sil ? body : "#6fbf57") + '"/>';
  if(sp.ear === "fin") s += '<path d="M60 12 q10 9 0 18 q-10-9 0-18" fill="' + (sil ? body : "#3e8ef7") + '"/>';
  if(sp.ear === "spark") s += '<path d="M60 2 l3.4 8.6 9.2.4-7.2 5.6 2.4 8.8-7.8-5-7.8 5 2.4-8.8-7.2-5.6 9.2-.4z" fill="' + (sil ? body : "#f2c94c") + '"/>';
  if(sp.ear === "flame") s += '<path d="M60 30 q10-14 3-24 q12 10 9 22 q-2 10-12 8 q-9-2-8-12 q6 4 8 6z" fill="' + (sil ? body : "#f2762e") + '"/>';
  if(sp.ear === "puff") s += '<circle cx="42" cy="24" r="10" fill="' + body + '"/><circle cx="62" cy="18" r="12" fill="' + body + '"/><circle cx="80" cy="25" r="9" fill="' + body + '"/>';
  if(sp.ear === "crescent") s += '<path d="M88 8 a13 13 0 1 0 6 24 a10.5 10.5 0 1 1-6-24" fill="' + (sil ? body : "#ffd97a") + '"/>';
  if(sp.ear === "swirl") s += '<path d="M44 20 a10 10 0 1 1 10 10 a7 7 0 1 0-7-7" fill="none" stroke="' + (sil ? body : "#90a4ae") + '" stroke-width="3.4"/>';
  s += '<ellipse cx="60" cy="68" rx="35" ry="29" fill="' + body + '"/>';
  s += '<ellipse cx="23" cy="75" rx="7" ry="11" fill="' + body + '" transform="rotate(18 23 75)"/><ellipse cx="97" cy="75" rx="7" ry="11" fill="' + body + '" transform="rotate(-18 97 75)"/>';
  if(!sil) s += '<path d="M50 41 q2-7 8-6 M59 39 q3-6 9-4" stroke="' + body + '" stroke-width="3.6" fill="none" stroke-linecap="round"/>';
  if(sp.cloud) s += '<circle cx="36" cy="88" r="11" fill="' + body + '"/><circle cx="60" cy="93" r="12" fill="' + body + '"/><circle cx="84" cy="88" r="11" fill="' + body + '"/>';
  s += '<ellipse cx="60" cy="79" rx="20" ry="15" fill="' + belly + '"/>';
  if(!sil && sp.pattern === "spots") s += '<circle cx="34" cy="58" r="4.6" fill="' + acc + '"/><circle cx="88" cy="64" r="3.8" fill="' + acc + '"/><circle cx="80" cy="46" r="3" fill="' + acc + '"/>';
  if(!sil && sp.pattern === "stripes") s += '<path d="M36 50 q6 5 0 11 M48 44 q6 5 0 12 M86 52 q-6 5 0 11" stroke="' + acc + '" stroke-width="3" fill="none"/>';
  if(!sil && sp.pattern === "cracks") s += '<path d="M38 52 l7 6-5 6 M84 48 l-6 7 4 6" stroke="' + acc + '" stroke-width="2.2" fill="none"/>';
  s += '<ellipse cx="42" cy="99" rx="9" ry="4.6" fill="' + body + '"/><ellipse cx="78" cy="99" rx="9" ry="4.6" fill="' + body + '"/>';
  if(!sil){
    if(mood === "sleepy"){
      s += '<path d="M40 58 q7 5 14 0 M66 58 q7 5 14 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
      s += '<circle cx="60" cy="70" r="3.4" fill="none" stroke="' + dark + '" stroke-width="2.2"/>';
      s += '<text x="90" y="36" font-size="15" fill="#7fb2e0" font-weight="700" class="v35-zzz" style="transform-box:fill-box">z</text><text x="100" y="25" font-size="11" fill="#7fb2e0" font-weight="700" class="v35-zzz" style="transform-box:fill-box">z</text>';
    } else if(mood === "sick"){
      s += '<path d="M39 51 l13 11 M52 51 l-13 11 M68 51 l13 11 M81 51 l-13 11" stroke="' + dark + '" stroke-width="3" stroke-linecap="round"/>';
      s += '<path d="M50 74 q5 3 10 0 q5-3 10 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
      s += '<ellipse cx="60" cy="70" rx="32" ry="25" fill="#86a860" opacity=".16"/>';
      s += '<path d="M95 38 q4 6 0 9 q-4-3 0-9" fill="#7fb2e0"/>';
    } else {
      if(sp.glowEyes){ s += '<circle class="v35-eye" cx="46" cy="57" r="6.2" fill="' + eyeFill + '"/><circle class="v35-eye" cx="74" cy="57" r="6.2" fill="' + eyeFill + '"/><circle cx="48.2" cy="54.4" r="2.1" fill="#fff" opacity=".9"/><circle cx="76.2" cy="54.4" r="2.1" fill="#fff" opacity=".9"/>'; }
      else { s += '<g class="v35-eye"><circle cx="46" cy="57" r="7.2" fill="#fff"/><circle cx="46" cy="57" r="4.5" fill="' + eyeFill + '"/><circle cx="46" cy="57.8" r="2.4" fill="#171310"/><circle cx="43.5" cy="54.3" r="1.8" fill="#fff"/><circle cx="48.3" cy="59.5" r="0.95" fill="#fff"/></g><g class="v35-eye"><circle cx="74" cy="57" r="7.2" fill="#fff"/><circle cx="74" cy="57" r="4.5" fill="' + eyeFill + '"/><circle cx="74" cy="57.8" r="2.4" fill="#171310"/><circle cx="71.5" cy="54.3" r="1.8" fill="#fff"/><circle cx="76.3" cy="59.5" r="0.95" fill="#fff"/></g>'; }
      if(mood === "happy") s += '<path d="M50 68 q10 9 20 0" stroke="' + dark + '" stroke-width="2.8" fill="none" stroke-linecap="round"/><circle cx="36" cy="66" r="4" fill="#f2a0a0" opacity=".65"/><circle cx="84" cy="66" r="4" fill="#f2a0a0" opacity=".65"/>';
      else if(mood === "sad") s += '<path d="M50 74 q10-8 20 0" stroke="' + dark + '" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
      else if(mood === "hungry") s += '<path d="M50 70 q5-4 10 0 q5 4 10 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
      else if(mood === "eat") s += '<ellipse cx="60" cy="71" rx="6" ry="5" fill="' + dark + '"/>';
      else s += '<path d="M52 69 q8 6 16 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    }
  }
  s += "</svg></span>";
  return s;
}
function clamp100(v){ return Math.max(0, Math.min(100, Math.round(v))); }

/* ----- Meu Bichinho do Vale: bichinho desenhado ----- */
if(window.__v33 && window.__v33.START){
  var V2 = window.__v33;
  window.__v33actions = window.__v33actions || {};
  V2.START.pet = function(){
    var st = V2.stage(); if(!st) return;
    function petStore(){ return evGet("pet_v33", {}); }
    function petRec(){
      var s = petStore(); var u = V2.user();
      if(!s[u]) s[u] = { name: "Bolota", hunger: 70, happy: 70, energy: 80, clean: 80, xp: 0, lastDay: "" };
      var r = s[u];
      var today = (typeof todayBR === "function") ? todayBR() : "";
      if(r.lastDay && r.lastDay !== today){ r.hunger = clamp100(r.hunger - 25); r.happy = clamp100(r.happy - 18); r.clean = clamp100(r.clean - 22); r.energy = clamp100(r.energy - 12); }
      r.lastDay = today;
      evSet("pet_v33", s);
      return r;
    }
    var r = petRec();
    var S = { type: "pet", dead: false, eatUntil: 0 };
    V2.setAX(S);
    function level(){ return 1 + Math.floor(r.xp / 40); }
    function petSpec(){
      var pal = [["#b08968", "#e8dcc8"], ["#7fb2e0", "#dceffb"], ["#a7c957", "#eef5cf"], ["#e8913a", "#ffe3c2"], ["#b06bb5", "#f3d9f7"], ["#5ec8d8", "#dcf7fb"]];
      var c = pal[(level() - 1) % pal.length];
      return { name: r.name, body: c[0], belly: c[1], ear: "round", pattern: "spots", tail: "curl", accent: "rgba(0,0,0,.16)" };
    }
    function mood(){
      if(Date.now() < S.eatUntil) return "eat";
      if(r.energy < 25) return "sleepy";
      if(r.hunger < 30) return "hungry";
      if(r.clean < 30 || r.happy < 30) return "sad";
      if(r.happy > 80 && r.hunger > 60) return "happy";
      return "ok";
    }
    function moodTxt(){
      var m = mood();
      if(m === "eat") return "comendo feliz da vida";
      if(m === "sleepy") return "caindo de sono";
      if(m === "hungry") return "com a barriga roncando";
      if(m === "sad") return r.clean < 30 ? "precisando de um banho" : "meio tristinho";
      if(m === "happy") return "radiante!";
      return "tranquilo";
    }
    function stat(label, val, color){
      return '<div class="v33-stat"><span style="width:86px">' + label + '</span><span class="bar"><i style="width:' + val + '%;background:' + color + '"></i></span><b>' + val + "%</b></div>";
    }
    function render(){
      var lv = level();
      var m = mood();
      var size = 120 + lv * 14;
      var stage = '<div class="v35-pet-stage">' + creatureSVG(petSpec(), size, m, m === "happy" ? "happy" : "")
        + (m === "eat" ? '<svg width="52" height="34" viewBox="0 0 52 34" style="vertical-align:bottom;margin-left:-8px"><ellipse cx="26" cy="24" rx="22" ry="8" fill="#c94f4f"/><ellipse cx="26" cy="20" rx="17" ry="6" fill="#e8a81c"/><circle cx="19" cy="16" r="4.6" fill="#b07a45"/><circle cx="28" cy="14" r="5.4" fill="#b07a45"/><circle cx="36" cy="17" r="4" fill="#b07a45"/></svg>' : "")
        + "</div>";
      st.innerHTML = V2.cab("MEU BICHINHO DO VALE", "linear-gradient(90deg,#7a4a7e,#b06bb5)", "#f3c6ff",
        '<div class="arc-screen"><h4>MEU BICHINHO DO VALE</h4>'
        + '<p style="color:#9fb6d8">Ele fica salvo no seu nome e sente a sua falta: volte todo dia para cuidar. Nome dele: <input id="petName" value="' + esc(r.name) + '" style="background:#131c38;color:#fff;border:1px solid #3b4a7a;border-radius:6px;padding:3px 8px;width:130px"> <button type="button" class="v32-btn" data-v33="pet" data-d="rename">Renomear</button></p>'
        + stage
        + '<p style="text-align:center;color:#f3c6ff;font-family:var(--mono)">' + esc(r.name) + " · nível " + lv + " · está " + moodTxt() + " · XP " + r.xp + "</p>"
        + stat("Fome", r.hunger, "#f2997a") + stat("Felicidade", r.happy, "#f2d06b") + stat("Energia", r.energy, "#8ef0ff") + stat("Limpeza", r.clean, "#a7f3c9")
        + '<div class="v33-pad">'
        + '<button type="button" data-v33="pet" data-d="feed">Alimentar</button>'
        + '<button type="button" data-v33="pet" data-d="play">Brincar</button>'
        + '<button type="button" data-v33="pet" data-d="bath">Banho</button>'
        + '<button type="button" data-v33="pet" data-d="sleep">Dormir</button>'
        + '</div><div class="v33-msg" id="petMsg"></div></div>');
    }
    S.petRender = render;
    render();
    window.__v33actions.pet = function(b){
      if(V2.getAX() !== S) return;
      var act = b.getAttribute("data-d");
      var msg = "";
      if(act === "rename"){
        var inp = document.getElementById("petName");
        if(inp && inp.value.trim()){ r.name = inp.value.trim().slice(0, 24); msg = "Agora ele se chama " + r.name + "."; }
      }
      else if(act === "feed"){ r.hunger = clamp100(r.hunger + 30); r.clean = clamp100(r.clean - 4); r.xp += 4; S.eatUntil = Date.now() + 1100; msg = r.name + " comeu tudinho e fez um barulhinho feliz."; V2.beep(660, 0.08); }
      else if(act === "play"){
        if(r.energy < 15){ msg = r.name + " está exausto demais para brincar — ponha para dormir."; }
        else { r.happy = clamp100(r.happy + 25); r.energy = clamp100(r.energy - 12); r.hunger = clamp100(r.hunger - 6); r.xp += 6; msg = "Vocês brincaram de correr atrás da própria sombra. Ele venceu."; V2.beep(880, 0.08); }
      }
      else if(act === "bath"){ r.clean = 100; r.happy = clamp100(r.happy + 5); r.xp += 3; msg = "Banho tomado — cheirando a sabonete de erva-doce."; V2.beep(990, 0.08, "sine"); }
      else if(act === "sleep"){ r.energy = clamp100(r.energy + 42); r.hunger = clamp100(r.hunger - 8); r.xp += 2; msg = r.name + " dormiu enroladinho, sonhando com o vale."; V2.beep(440, 0.12, "sine", 0.04); }
      var s2 = petStore(); s2[V2.user()] = r; evSet("pet_v33", s2);
      V2.best("pet", level() * 100 + r.xp);
      render();
      V2.endMsg("petMsg", '<span style="color:#f3c6ff">' + esc(msg) + "</span>");
      if(act === "feed") setTimeout(function(){ if(V2.getAX() === S) render(); }, 1200);
    };
  };

  /* ----- Criaturas do Vale: criaturinhas desenhadas ----- */
  var CREATURES35 = [
    { n: "Nublim", el: "Névoa", hp: 22, atk: 5, d: "Um punhado de nuvem que desceu demais e esqueceu como subir.", vis: { body: "#dfe9f5", belly: "#ffffff", ear: "puff", cloud: true } },
    { n: "Pedrisco", el: "Pedra", hp: 30, atk: 4, d: "Uma pedra do rio que acordou com pernas. Lenta, teimosa, leal.", vis: { body: "#9aa0a8", belly: "#c9ccd4", pattern: "cracks", accent: "rgba(0,0,0,.28)" } },
    { n: "Faísca", el: "Luz", hp: 18, atk: 7, d: "Um estalo de luz que aparece onde a Frequência encosta no mundo.", vis: { body: "#f7d774", belly: "#fff3b0", ear: "spark", tail: "curl" } },
    { n: "Folhito", el: "Mata", hp: 24, atk: 5, d: "Folhas costuradas pelo vento em forma de bicho. Cheira a chuva.", vis: { body: "#7fbf5f", belly: "#cdeac0", ear: "leaf", pattern: "spots", tail: "leaf" } },
    { n: "Maréu", el: "Rio", hp: 26, atk: 6, d: "Vive na curva do Rio Echo e canta com a boca cheia de água.", vis: { body: "#6cb6dd", belly: "#d8f0fb", ear: "fin", pattern: "stripes", tail: "fin", accent: "rgba(20,60,110,.35)" } },
    { n: "Ventisca", el: "Vento", hp: 20, atk: 6, d: "Só se vê pelo redemoinho de poeira que levanta ao passar.", vis: { body: "#cfd8dc", belly: "#f4f7f8", ear: "swirl", pattern: "stripes", tail: "curl", accent: "rgba(70,90,100,.3)" } },
    { n: "Sombrilo", el: "Sombra", hp: 24, atk: 7, d: "A sombra de alguma coisa que nunca esteve lá. Não projeta a própria.", vis: { body: "#5b4a77", belly: "#8d7bb0", ear: "crescent", tail: "curl", glowEyes: true } },
    { n: "Brasino", el: "Brasa", hp: 28, atk: 6, d: "Mora nas cinzas das fogueiras da feira. Acende quando está feliz.", vis: { body: "#e2703a", belly: "#ffb27a", ear: "flame", pattern: "spots", tail: "flame", accent: "rgba(90,30,0,.3)" } }
  ];
  function visOf(c){ var v = {}; for(var k in c.vis) v[k] = c.vis[k]; v.name = c.n; return v; }
  V2.START.criaturas = function(){
    var st = V2.stage(); if(!st) return;
    function criStore(){ return evGet("criaturas_v33", {}); }
    function criRec(){
      var s = criStore(); var u = V2.user();
      if(!s[u]) s[u] = { coll: {}, wins: 0, balls: 5 };
      evSet("criaturas_v33", s);
      return s[u];
    }
    var rec = criRec();
    var S = { type: "criaturas", dead: false, mode: "explore", foe: null, foeHp: 0, myHp: 34, myMax: 34, foeFx: "", myFx: "" };
    V2.setAX(S);
    function criSave(){ var s = criStore(); s[V2.user()] = rec; evSet("criaturas_v33", s); }
    function myPartner(){
      var names = Object.keys(rec.coll);
      if(names.length){ for(var i = 0; i < CREATURES35.length; i++) if(CREATURES35[i].n === names[0]) return CREATURES35[i]; }
      return { n: "Bolotinha", el: "Vale", hp: 34, atk: 6, d: "Seu companheiro de sempre.", vis: { body: "#b08968", belly: "#e8dcc8", ear: "round", pattern: "spots", tail: "curl", accent: "rgba(0,0,0,.16)" } };
    }
    function score(){ return rec.wins * 100 + Object.keys(rec.coll).length * 50; }
    function bar(v, m, color){ return '<span style="display:inline-block;width:130px;height:9px;background:#131c38;border:1px solid #3b4a7a;border-radius:5px;vertical-align:middle;overflow:hidden"><i style="display:block;height:100%;width:' + Math.max(0, Math.round(v / m * 100)) + '%;background:' + color + '"></i></span>'; }
    function render(){
      var partner = myPartner();
      var h = '<div class="arc-screen"><h4>CRIATURAS DO VALE</h4>'
        + '<p style="color:#9fb6d8">Companheiro: <b style="color:#fff">' + esc(partner.n) + '</b> · Vitórias: <b style="color:#fff">' + rec.wins + '</b> · Esferas Eco: <b style="color:#fff">' + rec.balls + '</b> · Recorde: <b style="color:#fff">' + V2.score("criaturas") + "</b></p>";
      if(S.mode === "explore"){
        h += '<div style="text-align:center;padding:10px 6px">' + creatureSVG(visOf(partner), 110, "happy", "happy")
          + '<p style="color:#cfe3ff">A mata do vale farfalha. Criaturas originais de Echo Valley vivem entre as árvores e a beira do rio — explore para encontrar uma.</p>'
          + '<button type="button" class="v32-btn gold" data-v33="cri" data-d="explore">Explorar a mata</button></div>';
      } else if(S.foe){
        var f = S.foe;
        var foeMood = S.foeHp <= f.hp * 0.3 ? "sad" : "ok";
        var myMood = S.myHp <= S.myMax * 0.3 ? "sad" : "ok";
        h += '<div style="text-align:center;padding:8px">'
          + creatureSVG(visOf(f), 132, foeMood, S.foeFx)
          + '<p style="color:#fff;margin:2px"><b>' + esc(f.n) + '</b> · ' + esc(f.el) + " · PV " + bar(S.foeHp, f.hp, "#e5484d") + " " + Math.max(0, S.foeHp) + "/" + f.hp + "</p>"
          + '<p style="color:#9fb6d8;font-size:.86rem">' + esc(f.d) + "</p>"
          + creatureSVG(visOf(partner), 92, myMood, S.myFx)
          + '<p style="color:#fff">' + esc(partner.n) + " · PV " + bar(S.myHp, S.myMax, "#57d977") + " " + Math.max(0, S.myHp) + "/" + S.myMax + "</p>"
          + '<div class="v33-pad">'
          + '<button type="button" data-v33="cri" data-d="atk1">Investida</button>'
          + '<button type="button" data-v33="cri" data-d="atk2">Golpe do elemento (' + esc(partner.el) + ')</button>'
          + '<button type="button" data-v33="cri" data-d="capture">Capturar · Esfera Eco (' + rec.balls + ')</button>'
          + '<button type="button" data-v33="cri" data-d="flee">Fugir</button>'
          + "</div></div>";
      }
      S.foeFx = ""; S.myFx = "";
      h += '<div class="v33-msg" id="criMsg"></div>'
        + '<h4 style="color:#a7f3c9;margin:12px 0 2px">Sua coleção</h4><div class="v35-coll-draw">'
        + CREATURES35.map(function(c){
            var have = rec.coll[c.n];
            if(have) return '<div class="v35-cre-card">' + creatureSVG(visOf(c), 64, "happy", "") + "<br><b>" + esc(c.n) + "</b><br>" + esc(c.el) + " · ×" + have + "</div>";
            var sil = visOf(c); sil.sil = true;
            return '<div class="v35-cre-card miss">' + creatureSVG(sil, 64, "ok", "") + "<br><b>???</b><br>ainda não encontrada</div>";
          }).join("")
        + "</div></div>";
      st.innerHTML = V2.cab("CRIATURAS DO VALE", "linear-gradient(90deg,#14532d,#1f7a44)", "#a7f3c9", h);
    }
    S.criRender = render;
    render();
    function foeTurn(msg){
      var f = S.foe; if(!f || S.foeHp <= 0) return;
      var dmg = Math.max(2, f.atk + Math.floor(Math.random() * 4) - 2);
      S.myHp -= dmg;
      S.foeFx = "v35-atk"; S.myFx = "v35-hurt";
      msg += " " + f.n + " revidou e tirou " + dmg + " PV do seu companheiro.";
      if(S.myHp <= 0){
        S.mode = "explore"; S.foe = null; S.myHp = S.myMax;
        msg += " Seu companheiro desmaiou de cansaço — descansou e se recuperou por completo.";
        V2.beep(160, 0.25, "sawtooth", 0.05);
      }
      criSave(); render();
      V2.endMsg("criMsg", '<span style="color:#cfe3ff">' + esc(msg) + "</span>");
    }
    window.__v33actions.cri = function(b){
      if(V2.getAX() !== S) return;
      var act = b.getAttribute("data-d");
      var partner = myPartner();
      if(act === "explore"){
        var f = CREATURES35[Math.floor(Math.random() * CREATURES35.length)];
        S.foe = f; S.foeHp = f.hp; S.mode = "battle"; S.foeFx = "happy";
        render();
        V2.endMsg("criMsg", '<span style="color:#f2d06b">Um(a) ' + esc(f.n) + " selvagem apareceu entre as árvores!</span>");
        V2.beep(520, 0.1, "triangle");
        return;
      }
      if(!S.foe) return;
      if(act === "flee"){
        S.mode = "explore"; S.foe = null; render();
        V2.endMsg("criMsg", '<span style="color:#cfe3ff">Você recuou para a trilha. A mata finge que nada aconteceu.</span>');
        return;
      }
      if(act === "capture"){
        if(rec.balls <= 0){ V2.endMsg("criMsg", '<span style="color:#ffb3ba">Sem Esferas Eco! Vença batalhas para ganhar mais (+1 por vitória).</span>'); return; }
        rec.balls--;
        var chance = 0.25 + 0.6 * (1 - S.foeHp / S.foe.hp);
        if(Math.random() < chance){
          rec.coll[S.foe.n] = (rec.coll[S.foe.n] || 0) + 1;
          var nm = S.foe.n;
          S.mode = "explore"; S.foe = null;
          criSave(); V2.best("criaturas", score());
          render();
          V2.endMsg("criMsg", '<span style="color:#b9f2c0">Capturou! ' + esc(nm) + " entrou para a sua coleção.</span>");
          V2.beep(1046, 0.15, "sine", 0.06);
        } else {
          criSave();
          foeTurn("A esfera balançou, balançou… e " + S.foe.n + " escapou!");
          V2.beep(300, 0.12, "square", 0.05);
        }
        return;
      }
      if(act === "atk1" || act === "atk2"){
        var dmg = act === "atk1" ? Math.max(3, partner.atk + Math.floor(Math.random() * 4)) : Math.max(4, partner.atk + 2 + Math.floor(Math.random() * 5));
        S.foeHp -= dmg;
        S.myFx = "v35-atk"; S.foeFx = "v35-hurt";
        var msg = partner.n + " usou " + (act === "atk1" ? "Investida" : "Golpe do elemento") + " e tirou " + dmg + " PV!";
        V2.beep(act === "atk1" ? 700 : 920, 0.07);
        if(S.foeHp <= 0){
          rec.wins++; rec.balls++;
          var nm2 = S.foe.n;
          S.mode = "explore"; S.foe = null; S.myHp = Math.min(S.myMax, S.myHp + 6);
          criSave(); var sc = V2.best("criaturas", score());
          render();
          V2.endMsg("criMsg", '<span style="color:#b9f2c0">Vitória sobre ' + esc(nm2) + "! +1 Esfera Eco · seu companheiro recuperou 6 PV. Pontos da coleção: " + sc + ".</span>");
          V2.beep(1174, 0.14, "sine", 0.06);
          return;
        }
        foeTurn(msg);
      }
    };
  };
}
/* ---------- mapa da cidade expandido: pontos espalhados, pergaminho RPG, grade e bússola ---------- */
if(typeof PLACES !== "undefined"){
  var anchor35 = null;
  PLACES.forEach(function(p){ if(p.anomaly || p.id === "rua-sem-saida") anchor35 = p; });
  var orig35 = PLACES.map(function(p){ return { x: p.x, y: p.y }; });
  PLACES.forEach(function(p){
    if(p === anchor35) return;
    p.x = 50 + (p.x - 50) * 1.17;
    p.y = 47 + (p.y - 47) * 1.17;
  });
  var MW = 1600, MH = 1120, MIND = 97;
  for(var it35 = 0; it35 < 520; it35++){
    var moved35 = false;
    for(var i35 = 0; i35 < PLACES.length; i35++){
      for(var j35 = i35 + 1; j35 < PLACES.length; j35++){
        var a35 = PLACES[i35], b35 = PLACES[j35];
        var ax35 = a35.x / 100 * MW, ay35 = a35.y / 100 * MH, bx35 = b35.x / 100 * MW, by35 = b35.y / 100 * MH;
        var dx35 = bx35 - ax35, dy35 = by35 - ay35;
        var d35 = Math.sqrt(dx35 * dx35 + dy35 * dy35);
        if(d35 < MIND){
          if(d35 < 0.01){ dx35 = (i35 % 5) - 2; dy35 = (j35 % 5) - 2; d35 = Math.sqrt(dx35 * dx35 + dy35 * dy35) || 1; }
          var push35 = (MIND - d35) / 2, ux35 = dx35 / d35, uy35 = dy35 / d35;
          if(a35 !== anchor35){ a35.x -= ux35 * push35 / MW * 100; a35.y -= uy35 * push35 / MH * 100; }
          if(b35 !== anchor35){ b35.x += ux35 * push35 / MW * 100; b35.y += uy35 * push35 / MH * 100; }
          moved35 = true;
        }
      }
    }
    PLACES.forEach(function(p){
      if(p === anchor35) return;
      p.x = Math.max(3.5, Math.min(96.5, p.x));
      p.y = Math.max(4.5, Math.min(95.5, p.y));
    });
    if(!moved35) break;
  }
  PLACES.forEach(function(p, idx){
    if(p === anchor35) return;
    var ox = orig35[idx].x, oy = orig35[idx].y;
    var ddx = p.x - ox, ddy = p.y - oy;
    if(Math.abs(ddx) > 9.5) p.x = ox + (ddx > 0 ? 9.5 : -9.5);
    if(Math.abs(ddy) > 12) p.y = oy + (ddy > 0 ? 12 : -12);
    p.x = Math.max(3.5, Math.min(96.5, p.x));
    p.y = Math.max(4.5, Math.min(95.5, p.y));
  });
}
if(typeof buildMapSVG === "function"){
  var bms35 = buildMapSVG;
  buildMapSVG = function(){
    var svg = bms35();
    svg = svg.replace('fill="#e9ebdd"', 'fill="#eadfc2"');
    var ex = "";
    ex += '<defs><radialGradient id="v35vig" cx="50%" cy="46%" r="75%"><stop offset="62%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#5a4632" stop-opacity="0.16"/></radialGradient></defs>';
    /* relevo suave */
    ex += '<g fill="#ddd2ae" opacity="0.5"><ellipse cx="1240" cy="240" rx="180" ry="60"/><ellipse cx="300" cy="820" rx="200" ry="55"/><ellipse cx="1420" cy="760" rx="150" ry="48"/></g>';
    ex += '<g fill="none" stroke="#c9ba8d" stroke-width="2" opacity="0.6"><path d="M1080 240 a160 52 0 0 1 320 0"/><path d="M140 820 a200 48 0 0 1 400 0"/><path d="M1290 760 a150 42 0 0 1 300 0"/></g>';
    /* Serra do Vento Escuro (noroeste) */
    ex += '<g stroke="#8a7a5a" stroke-width="2" stroke-linejoin="round">';
    var peaks = [[70,150,64],[150,128,84],[248,142,72],[348,120,92],[452,138,70],[548,126,80]];
    peaks.forEach(function(pk){
      ex += '<path d="M' + (pk[0] - pk[2] / 2) + ' ' + pk[1] + ' L' + pk[0] + ' ' + (pk[1] - pk[2] * 0.78) + ' L' + (pk[0] + pk[2] / 2) + ' ' + pk[1] + ' Z" fill="#c3b28c"/>';
      ex += '<path d="M' + (pk[0] - 11) + ' ' + (pk[1] - pk[2] * 0.78 + 17) + ' L' + pk[0] + ' ' + (pk[1] - pk[2] * 0.78) + ' L' + (pk[0] + 11) + ' ' + (pk[1] - pk[2] * 0.78 + 17) + ' L' + (pk[0] + 4) + ' ' + (pk[1] - pk[2] * 0.78 + 11) + ' L' + pk[0] + ' ' + (pk[1] - pk[2] * 0.78 + 16) + ' L' + (pk[0] - 5) + ' ' + (pk[1] - pk[2] * 0.78 + 10) + ' Z" fill="#fbf7ea"/>';
    });
    ex += '</g><text x="86" y="182" font-size="21" fill="#6d5c3a" font-style="italic" font-family="Georgia,serif">Serra do Vento Escuro</text>';
    /* Mata do Eco (nordeste): pinheiros desenhados */
    ex += '<g>';
    var treePos = [[1150,300],[1210,262],[1275,300],[1330,258],[1395,296],[1450,252],[1185,338],[1305,340],[1420,336],[1510,300],[1245,208],[1360,204],[1470,196],[1560,262]];
    treePos.forEach(function(tp){
      ex += '<path d="M' + tp[0] + ' ' + (tp[1] - 26) + ' l11 20 h-6 l10 16 h-30 l10-16 h-6z" fill="#4a7a44"/><rect x="' + (tp[0] - 2) + '" y="' + (tp[1] + 8) + '" width="4" height="8" fill="#6d4a26"/>';
    });
    ex += '</g><text x="1246" y="382" font-size="21" fill="#2f6131" font-style="italic" font-family="Georgia,serif">Mata do Eco</text>';
    /* riacho da serra até o rio */
    ex += '<path d="M430 190 C 470 320, 420 430, 500 540 C 570 640, 520 760, 640 850 C 700 895, 760 920, 830 946" fill="none" stroke="#8fb9d8" stroke-width="6" opacity="0.75" stroke-linecap="round"/>';
    /* cartucho do título */
    ex += '<g><rect x="586" y="14" width="428" height="52" rx="8" fill="rgba(251,247,234,.96)" stroke="#8a6d2f" stroke-width="2.4"/><rect x="594" y="22" width="412" height="36" rx="5" fill="none" stroke="#b9a06a" stroke-width="1.2"/>'
      + '<text x="800" y="49" text-anchor="middle" font-size="25" letter-spacing="7" fill="#4a3d20" font-family="Georgia,serif" font-weight="700">ECHO VALLEY</text></g>';
    /* grade de coordenadas */
    ex += '<g font-family="Georgia,serif" font-size="16" fill="#8a7a5a" font-weight="700">';
    var cols = ["A","B","C","D","E","F","G","H"];
    for(var ci = 0; ci < 8; ci++){ ex += '<text x="' + (100 + ci * 200) + '" y="88" text-anchor="middle">' + cols[ci] + '</text><text x="' + (100 + ci * 200) + '" y="1062" text-anchor="middle">' + cols[ci] + "</text>"; }
    for(var ri = 0; ri < 6; ri++){ ex += '<text x="34" y="' + (105 + ri * 200) + '" text-anchor="middle">' + (ri + 1) + '</text><text x="1566" y="' + (105 + ri * 200) + '" text-anchor="middle">' + (ri + 1) + "</text>"; }
    ex += '</g>';
    /* rosa dos ventos desenhada (canto do rio) */
    ex += '<g transform="translate(1478,1004)"><circle r="47" fill="rgba(251,247,234,.94)" stroke="#8a6d2f" stroke-width="2.2"/><circle r="38" fill="none" stroke="#b9a06a" stroke-width="1"/>'
      + '<g fill="#8a6d2f"><path d="M0-40 L6 0 L0 40 L-6 0Z"/><path d="M-40 0 L0 6 L40 0 L0-6Z" opacity=".55"/><path d="M-27-27 L-3-3 L27 27 L3 3Z" opacity=".4"/><path d="M27-27 L3-3 L-27 27 L-3 3Z" opacity=".4"/></g>'
      + '<circle r="6.5" fill="#4a3d20"/><text y="-52" text-anchor="middle" font-size="17" fill="#4a3d20" font-family="Georgia,serif" font-weight="700">N</text></g>';
    /* cantos ornamentados + vinheta */
    ex += '<g fill="none" stroke="#8a6d2f" stroke-width="2.6"><path d="M8 46 q0-38 38-38 M10 60 q2-40 40-50" opacity=".8"/><path d="M1592 46 q0-38-38-38 M1590 60 q-2-40-40-50" opacity=".8"/><path d="M8 1074 q0 38 38 38 M10 1060 q2 40 40 50" opacity=".8"/><path d="M1592 1074 q0 38-38 38 M1590 1060 q-2 40-40 50" opacity=".8"/></g>';
    ex += '<rect x="0" y="0" width="1600" height="1120" fill="url(#v35vig)" pointer-events="none"/>';
    svg = svg.replace(/<\/svg>\s*$/, ex + "</svg>");
    return svg;
  };
  if(typeof buildMapArt === "function") buildMapArt();
}
/* nomes dos pontos ao aproximar o zoom + classe de zoom no mapa */
setInterval(function(){
  var page = document.getElementById("page-map");
  if(page && typeof mapScale !== "undefined") page.classList.toggle("v35-zoomed", mapScale >= 0.72);
  var layer = document.getElementById("mapPins");
  if(layer) qsa35(".pin", layer).forEach(function(pin){
    if(!pin.querySelector(".v35-pin-name")){
      var s = document.createElement("span");
      s.className = "v35-pin-name";
      s.textContent = pin.getAttribute("aria-label") || "";
      pin.appendChild(s);
    }
  });
}, 800);
})();
