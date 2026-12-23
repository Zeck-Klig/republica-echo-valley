/* ================= v33 · FOTO DE PERFIL (reparo) + FLIPERAMA/JOGOS EXPANDIDOS + TRABALHOS ================= */
(function(){
"use strict";
function qs(s, r){ return (r || document).querySelector(s); }
function qsa(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function v33User(){ return (typeof currentCitizen !== "undefined" && currentCitizen && currentCitizen.username) ? currentCitizen.username : "visitante"; }
function v33IsMaster(u){ return u === "REMOVIDO"; }
function v33Now(){ return (typeof todayBR === "function" ? todayBR() : "") + " · " + (typeof evNowTime === "function" ? evNowTime() : ""); }
function shuffle33(a){ for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function clamp33(v, a, b){ return Math.max(a, Math.min(b, v)); }

/* ---------- (1) FOTO DE PERFIL: captura antes do reset e aplica depois ---------- */
var avSnap = null;
var AV_USER_FIELD = { citizenRegisterForm: "regUser", citNpcForm: "cnUser", resNpcForm: "rnUser" };
document.addEventListener("submit", function(e){
  var f = e.target; if(!f || !f.id) return;
  if(f.id !== "citizenRegisterForm" && f.id !== "citNpcForm" && f.id !== "resNpcForm" && f.id !== "meusDadosForm") return;
  var hid = f.querySelector('input[type="hidden"][id$="AvatarValue"]') || f.querySelector("input.avatar-value");
  var pk = f.querySelector(".avatar-picker");
  var val = null;
  if(typeof avatarPickerValue === "function" && pk) val = avatarPickerValue(pk);
  if(val == null && hid) val = hid.value || "";
  if(val == null) return;
  var user = "";
  if(f.id === "meusDadosForm") user = v33User();
  else { var uEl = document.getElementById(AV_USER_FIELD[f.id]); user = uEl ? uEl.value.trim() : ""; }
  avSnap = { user: user, val: val || "" };
}, true);
document.addEventListener("submit", function(){
  if(!avSnap) return;
  var snap = avSnap; avSnap = null;
  setTimeout(function(){
    if(!snap.user || typeof findCitizen !== "function") return;
    var c = findCitizen(snap.user); if(!c) return;
    if((c.avatar || "") !== snap.val){
      c.avatar = snap.val;
      if(typeof evSaveCitizenRecord === "function") evSaveCitizenRecord(c);
    }
    if(typeof currentCitizen !== "undefined" && currentCitizen && currentCitizen.username === snap.user && typeof renderCitizenPanel === "function") renderCitizenPanel();
  }, 40);
});

/* ---------- som curto (WebAudio) ---------- */
var AC33 = null;
function beep33(freq, dur, type, vol){
  try{
    if(!AC33) AC33 = new (window.AudioContext || window.webkitAudioContext)();
    if(AC33.state === "suspended") AC33.resume();
    var o = AC33.createOscillator(), g = AC33.createGain();
    o.type = type || "square"; o.frequency.value = freq || 440;
    g.gain.value = vol || 0.05;
    o.connect(g); g.connect(AC33.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(0.0001, AC33.currentTime + (dur || 0.12));
    o.stop(AC33.currentTime + (dur || 0.12));
  }catch(e){}
}
function noise33(dur){
  try{
    if(!AC33) AC33 = new (window.AudioContext || window.webkitAudioContext)();
    if(AC33.state === "suspended") AC33.resume();
    var len = Math.floor(AC33.sampleRate * (dur || 0.18));
    var buf = AC33.createBuffer(1, len, AC33.sampleRate);
    var d = buf.getChannelData(0);
    for(var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
    var src = AC33.createBufferSource(); src.buffer = buf;
    var g = AC33.createGain(); g.gain.value = 0.06;
    src.connect(g); g.connect(AC33.destination); src.start();
  }catch(e){}
}

/* ---------- fichas e recordes (mesma loja do v32: evp_arcade_v32) ---------- */
function arcStore33(){ return evGet("arcade_v32", {}); }
function arcRec33(){
  var s = arcStore33(); var k = v33User();
  if(!s[k]) s[k] = { fichas: 10, lastDay: "", scores: {}, plays: 0 };
  var r = s[k]; if(!r.scores) r.scores = {};
  var today = (typeof todayBR === "function") ? todayBR() : "";
  if(r.lastDay !== today){ r.fichas = Math.max(r.fichas || 0, 10); r.lastDay = today; }
  evSet("arcade_v32", s); return r;
}
function arcSpend33(){
  var k = v33User();
  if(v33IsMaster(k)){ var s0 = arcStore33(); if(s0[k]){ s0[k].plays = (s0[k].plays || 0) + 1; evSet("arcade_v32", s0); } return true; }
  var r = arcRec33(); if((r.fichas || 0) <= 0) return false;
  var s = arcStore33(); s[k].fichas--; s[k].plays = (s[k].plays || 0) + 1; evSet("arcade_v32", s); return true;
}
function arcBest33(game, score){
  var s = arcStore33(); var k = v33User(); var r = s[k]; if(!r) return 0;
  if(!r.scores) r.scores = {};
  if(score > (r.scores[game] || 0)) r.scores[game] = score;
  evSet("arcade_v32", s); return r.scores[game] || 0;
}
function arcScore33(game){ var r = arcStore33()[v33User()]; return (r && r.scores && r.scores[game]) || 0; }

/* ---------- estado/timers próprios ---------- */
var AX = null, J33 = null, T33 = [];
function tEvery(fn, ms){ var id = setInterval(fn, ms); T33.push(id); return id; }
function tLater(fn, ms){ var id = setTimeout(fn, ms); T33.push(id); return id; }
function kill33(){
  T33.forEach(function(id){ clearInterval(id); clearTimeout(id); }); T33 = [];
  if(AX){ AX.dead = true; if(AX.raf) cancelAnimationFrame(AX.raf); AX = null; }
  if(J33){ J33.dead = true; J33 = null; }
}
function vidaOn(){
  var pg = document.getElementById("page-vida");
  return !!(pg && !pg.classList.contains("hidden"));
}
function cab33(title, mq, glow, inner){
  return '<div class="cab-play"><div class="cab-marquee" style="background:' + mq + '"><span class="neon" style="color:' + glow + '">' + title + '</span><span class="cab-lights"><i></i><i></i><i></i><i></i><i></i></span></div>'
    + '<div class="crt">' + inner + '<div class="crt-glare"></div></div>'
    + '<div class="cab-deck"><span class="joystick"><span class="base"></span></span><span class="deck-btns"><i class="db-r"></i><i class="db-y"></i><i class="db-b"></i><i class="db-g"></i></span><span class="coin-slot"><span class="slot"></span>FICHA</span></div></div>';
}
function stage33(){ return document.getElementById("arcStage"); }
function hud33(extra){
  return '<div class="v33-hud">' + extra + '</div>';
}
function endMsg33(elId, html){ var m = document.getElementById(elId); if(m) m.innerHTML = html; }

/* ---------- confeitaria no mapa ---------- */
if(typeof PLACES !== "undefined"){
  var hasConf = false; PLACES.forEach(function(p){ if(p.id === "confeitaria") hasConf = true; });
  if(!hasConf) PLACES.push({ id: "confeitaria", name: "Confeitaria Doce Vale", cat: "Comércio", icon: "✿", x: 38, y: 44, address: "Rua das Hortênsias, 40 — Centro", hours: "Seg a sáb · 8h às 20h", desc: "Confeitaria de vitrine florida, famosa pelo bolo de aniversário que nunca é igual ao da encomenda — e sempre melhor. Contrata confeiteiros pela Carteira de Trabalho do portal: o cliente pede massa, formato, cobertura e enfeite, e o bolo sai da bancada na ordem certa." });
  if(typeof PLACE_PLANS !== "undefined" && !PLACE_PLANS["confeitaria"]) PLACE_PLANS["confeitaria"] = { sheet: "Folha EV-CNF-03 · planta comercial conferida", rooms: [
    { name: "Vitrine", meta: "bolos do dia e a encomenda misteriosa", desc: "Vitrine refrigerada com os bolos do dia. No canto, sob uma cúpula, há sempre um bolo sem etiqueta de preço — a dona, Dona Flor, diz que ele 'já tem dono, só não chegou a hora'.", objects: [ { label: "bolo sem etiqueta", kind: "Anotação", title: "O bolo sem etiqueta", body: "O bolo sob a cúpula muda de cobertura de um dia para o outro, sem que ninguém o toque. Dona Flor anota cada mudança num caderninho que não mostra a ninguém." } ] },
    { name: "Bancada de Confeitaria", meta: "onde os pedidos viram bolo", desc: "Bancada de mármore com batedeira, formas de todos os formatos e o quadro de encomendas. É aqui que os confeiteiros do portal montam cada pedido.", objects: [] },
    { name: "Forno e Despensa", meta: "cheiro de baunilha às 3h33", desc: "Fundos com o forno industrial e a despensa de ingredientes. Funcionários juram que às 3h33 o forno apita uma vez, mesmo desligado.", objects: [] }
  ]};
}

/* ---------- definições p/ os ampliadores de tela ---------- */
var V33_CABS = [
  { id: "blocks", name: "QUEBRA-BLOCOS DO VALE", mq: "linear-gradient(90deg,#7c3a21,#c96a2e)", glow: "#ffd28e", d: "Rebata a bolinha, quebre os blocos coloridos do alto da cidade e suba de fase. Três vidas, velocidade crescente." },
  { id: "target", name: "TIRO AO ALVO DA FEIRA", mq: "linear-gradient(90deg,#5e2129,#a33327)", glow: "#ffb3a0", d: "A barraca de tiro da feira livre: alvos sobem e descem depressa. Acerte os anéis, evite as bombas, some combos." },
  { id: "pac", name: "COME-PONTOS DO VALE", mq: "linear-gradient(90deg,#8a6d00,#c9a227)", glow: "#fff3a0", d: "Um labirinto de ruas do vale cheio de pontos luminosos, dois Vigias Sombrios patrulhando e o super-ponto que inverte a caçada." },
  { id: "nave", name: "ESQUADRÃO ECO", mq: "linear-gradient(90deg,#12275e,#274b9e)", glow: "#a8c3f0", d: "Sua nave defende o vale: formações de naves estranhas descem em ondas, atirando de volta. Fases, vidas e céu estrelado." },
  { id: "topo", name: "BATE NO TOPO", mq: "linear-gradient(90deg,#5e4a12,#9e7b27)", glow: "#ffe98a", d: "As Sombrinhas do canteiro central sobem dos buracos para espiar. Acerte com o martelo antes que sumam — e não acerte as bombas." },
  { id: "sapo", name: "SAPO DO RIO ECHO", mq: "linear-gradient(90deg,#1d5e2e,#2e9e4f)", glow: "#b9f2c0", d: "Atravesse a avenida dos caminhões e o Rio Echo sobre troncos e tartarugas até as cinco margens do outro lado." },
  { id: "corrida", name: "CORRIDA DA ESTRADA VELHA", mq: "linear-gradient(90deg,#3d3d55,#6b6b8f)", glow: "#e3e3ff", d: "Desvie dos carros e obstáculos da Estrada Velha, recolha as moedas do pedágio fantasma e aguente a velocidade subir." },
  { id: "heroi", name: "MISSÃO DO HERÓI DO VALE", mq: "linear-gradient(90deg,#6e1423,#b03a2e)", glow: "#ffc4a3", d: "Plataforma e ação em três fases: pule, recolha os cristais do vale, desvie dos Andarilhos e encare o Guardião do Mirante no fim." },
  { id: "pet", name: "MEU BICHINHO DO VALE", mq: "linear-gradient(90deg,#7a4a7e,#b06bb5)", glow: "#f3c6ff", d: "Um bichinho só seu: alimente, brinque, dê banho e ponha para dormir. Ele cresce com o seu cuidado — e fica salvo no seu nome." },
  { id: "criaturas", name: "CRIATURAS DO VALE", mq: "linear-gradient(90deg,#14532d,#1f7a44)", glow: "#a7f3c9", d: "Explore a mata do vale, encontre criaturas originais, batalhe por turnos, capture com a Esfera Eco e complete a sua coleção." }
];
var V33_RANK = [ ["snake","Cobrinha"], ["memory","Memória"], ["night","Vigília"], ["blocks","Quebra-Blocos"], ["target","Tiro ao Alvo"], ["pac","Come-Pontos"], ["nave","Esquadrão"], ["topo","Bate no Topo"], ["sapo","Sapo"], ["corrida","Corrida"], ["heroi","Herói"], ["pet","Bichinho"], ["criaturas","Criaturas"] ];
var CAKE_JOB = { id: "confeiteiro", name: "Confeiteiro(a)", place: "Confeitaria Doce Vale", placeId: "confeitaria", diff: "Média", hours: 3, min: 3500, max: 13000 };

/* ampliador: injeta gabinetes novos, ranking completo e o trabalho de confeiteiro */
setInterval(function(){
  try{
    var body = document.getElementById("vidaBody"); if(!body) return;
    var cabs = qs(".arc-cabs", body);
    if(cabs && !cabs.getAttribute("data-v33")){
      cabs.setAttribute("data-v33", "1");
      var rec = arcRec33();
      cabs.insertAdjacentHTML("beforeend", V33_CABS.map(function(g){
        return '<div class="cab"><div class="cab-marquee" style="background:' + g.mq + '"><span class="neon" style="color:' + g.glow + '">' + g.name + '</span><span class="cab-lights"><i></i><i></i><i></i><i></i><i></i></span></div>'
          + '<div class="cab-view"><p>' + esc(g.d) + '</p></div>'
          + '<div class="cab-deck"><span class="joystick"><span class="base"></span></span><span class="deck-btns"><i class="db-r"></i><i class="db-y"></i><i class="db-b"></i></span><span class="coin-slot"><span class="slot"></span>FICHA</span></div>'
          + '<div class="cab-foot"><span class="ef">Seu recorde: ' + ((rec.scores && rec.scores[g.id]) || 0) + ' pontos</span><button type="button" class="v32-btn gold" data-arc-start="' + g.id + '">Jogar · 1 ficha</button></div></div>';
      }).join(""));
      var ps = qsa(".cab-view p", cabs);
      if(ps[0]) ps[0].textContent = "A cobrinha em nova máquina: cenário de arcade, comidas com efeitos (dourada, pimenta, estrela), obstáculos e níveis com velocidade crescente.";
      if(ps[2]) ps[2].textContent = "Vigília expandida: QUATRO câmeras (praça, dois corredores e a porta), estática e interferência, eventos, objetivos por hora e o Passo Fantasma cada vez mais rápido e ousado.";
    }
    var tables = qsa("table.v32-table", body);
    tables.forEach(function(tb){
      var firstTh = qs("thead th", tb);
      if(firstTh && firstTh.textContent === "Jogador" && !tb.getAttribute("data-v33rank")){
        tb.setAttribute("data-v33rank", "1");
        var s = arcStore33(); var keys = Object.keys(s);
        var head = "<tr><th>Jogador</th>" + V33_RANK.map(function(r){ return "<th>" + r[1] + "</th>"; }).join("") + "</tr>";
        var rows = keys.map(function(k){
          var r = s[k];
          return "<tr><td>" + esc(k === "visitante" ? "Visitante" : (typeof findCitizen === "function" && findCitizen(k) ? findCitizen(k).name : k)) + "</td>" + V33_RANK.map(function(g){ return "<td>" + ((r.scores && r.scores[g[0]]) || 0) + "</td>"; }).join("") + "</tr>";
        }).join("");
        tb.innerHTML = "<thead>" + head + "</thead><tbody>" + (rows || '<tr><td colspan="13">Nenhum recorde ainda.</td></tr>') + "</tbody>";
        var wrap = tb.parentElement; if(wrap) wrap.style.overflowX = "auto";
      }
      var ths = qsa("thead th", tb);
      var isJobs = ths.length && ths[0].textContent === "Trabalho" && !tb.getAttribute("data-v33job");
      if(isJobs){
        tb.setAttribute("data-v33job", "1");
        var u = (typeof currentCitizen !== "undefined" && currentCitizen) ? currentCitizen.username : null;
        var tbody = qs("tbody", tb);
        if(tbody) tbody.insertAdjacentHTML("beforeend", "<tr><td><strong>" + CAKE_JOB.name + "</strong></td><td>" + CAKE_JOB.place + "</td><td>" + CAKE_JOB.diff + "</td><td>" + fmtBRL(CAKE_JOB.min) + " a " + fmtBRL(CAKE_JOB.max) + " · " + CAKE_JOB.hours + "h</td><td>O cliente encomenda o bolo: escolha massa, formato, cobertura e enfeite na ordem certa e monte na bancada, contra o relógio.</td><td>" + (u ? '<button type="button" class="v32-btn gold" data-job-start="confeiteiro">Trabalhar</button>' : '<span class="v32-pill">entre para trabalhar</span>') + "</td></tr>");
      }
    });
  }catch(e){}
}, 900);

/* ---------- arranque dos jogos/trabalhos v33 ---------- */
var V33_START = {};
var V33_JOBSTART = {};
function startV33Arcade(type){
  var st = stage33(); if(!st) return;
  if(!arcSpend33()){
    var am = document.getElementById("arcMsg");
    if(am){ am.textContent = "Sem fichas! Dez fichas novas chegam todo dia — volte amanhã."; am.className = "v32-msg err"; }
    return;
  }
  var rec = arcRec33();
  var af = document.getElementById("arcFichas"); if(af) af.textContent = v33IsMaster(v33User()) ? "∞" : rec.fichas;
  if(window.__v32kill) window.__v32kill();
  kill33();
  V33_START[type]();
  st.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function startV33Job(id){
  var st = document.getElementById("gameStage"); if(!st) return;
  if(window.__v32kill) window.__v32kill();
  kill33();
  V33_JOBSTART[id]();
  st.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var as = t.closest("[data-arc-start]");
  if(as && V33_START[as.getAttribute("data-arc-start")]){ e.stopPropagation(); e.preventDefault(); startV33Arcade(as.getAttribute("data-arc-start")); return; }
  var js = t.closest("[data-job-start]");
  if(js && V33_JOBSTART[js.getAttribute("data-job-start")]){ e.stopPropagation(); e.preventDefault(); startV33Job(js.getAttribute("data-job-start")); return; }
}, true);

/* ---------- fim de turno v33 (mesmo formato de holerite do v32) ---------- */
function stars33(perf){ var n = Math.max(1, Math.min(5, Math.round(perf * 5))); var s = ""; for(var i = 0; i < 5; i++) s += (i < n ? "★" : "☆"); return s; }
function finishJob33(job, rawPay, label){
  if(!J33 || J33.dead) return;
  J33.dead = true;
  var pay = clamp33(Math.round(rawPay), job.min, job.max);
  var perf = (pay - job.min) / Math.max(1, job.max - job.min);
  J33.finalPay = pay; J33.finalPerf = perf; J33.finalLabel = label;
  var st = document.getElementById("gameStage"); if(!st) return;
  st.innerHTML = '<div class="game-stage"><h4>Turno encerrado — ' + esc(job.name) + "</h4>"
    + "<p>Desempenho: <strong>" + esc(label) + "</strong> · Avaliação do turno: <strong>" + stars33(perf) + "</strong></p>"
    + "<p>Valor do turno (" + job.hours + "h): <strong>" + fmtBRL(pay) + "</strong>. Ao registrar, o valor vira um <strong>holerite pendente</strong> na sua carteira — o salário só entra na conta quando o mestre pagar pelo Banco do Vale.</p>"
    + '<p><button type="button" class="v32-btn gold" data-v33="shift-register">Registrar turno na carteira</button> '
    + '<button type="button" class="v32-btn ghost" data-v33="shift-discard" style="color:#f4efdc;border-color:#f4efdc">Descartar</button></p></div>';
}
function registerShift33(){
  if(!J33 || !J33.finalPay) return;
  var u = v33User(); if(u === "visitante") return;
  var s = evGet("jobs_v32", {});
  if(!s[u]) s[u] = { current: null, shifts: [] };
  s[u].current = J33.job.id;
  s[u].shifts.push({ id: "sh-" + Date.now(), job: J33.job.id, jobName: J33.job.name, when: v33Now(), hours: J33.job.hours, score: J33.finalLabel, pay: J33.finalPay, perf: J33.finalPerf, status: "pendente" });
  evSet("jobs_v32", s);
  J33 = null;
  var tab = qs('[data-vida-tab="trabalho"]'); if(tab) tab.click();
}
function jobHud33(){
  if(!J33) return;
  var st = document.getElementById("gameStage"); if(!st) return;
  var t = qs('[data-hud="time"]', st); if(t) t.textContent = Math.max(0, Math.ceil(J33.timeLeft)) + "s";
  var o = qs('[data-hud="ok"]', st); if(o) o.textContent = J33.ok;
  var er = qs('[data-hud="err"]', st); if(er) er.textContent = J33.err;
  var x = qs('[data-hud="extra"]', st); if(x) x.innerHTML = J33.extra || "";
  var b = qs('[data-hud="bar"]', st); if(b && J33.timeTotal) b.style.width = Math.max(0, (J33.timeLeft / J33.timeTotal) * 100) + "%";
}
function jobHudHTML33(seconds){
  return '<div class="game-hud"><span>Tempo: <b data-hud="time">' + seconds + 's</b></span><span>Acertos: <b data-hud="ok">0</b></span><span>Erros: <b data-hud="err">0</b></span><span data-hud="extra"></span></div><div class="game-bar"><i data-hud="bar" style="width:100%"></i></div>';
}
function startTimedJob33(job, seconds, onTimeout){
  J33.timeLeft = seconds; J33.timeTotal = seconds;
  tEvery(function(){
    if(!J33 || J33.dead) return;
    if(!vidaOn()){ kill33(); return; }
    J33.timeLeft -= 0.25; jobHud33();
    if(J33.timeLeft <= 0) onTimeout();
  }, 250);
}

/* expõe utilitários para os blocos seguintes */
window.__v33 = { qs: qs, qsa: qsa, user: v33User, isMaster: v33IsMaster, now: v33Now, shuffle: shuffle33, clamp: clamp33, beep: beep33, noise: noise33, best: arcBest33, score: arcScore33, rec: arcRec33, kill: kill33, tEvery: tEvery, tLater: tLater, vidaOn: vidaOn, cab: cab33, stage: stage33, hud: hud33, endMsg: endMsg33, START: V33_START, JOBSTART: V33_JOBSTART, finishJob: finishJob33, registerShift: registerShift33, jobHud: jobHud33, jobHudHTML: jobHudHTML33, startTimedJob: startTimedJob33, CAKE_JOB: CAKE_JOB,
  getAX: function(){ return AX; }, setAX: function(v){ AX = v; }, getJ: function(){ return J33; }, setJ: function(v){ J33 = v; } };
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var b = t.closest("[data-v33]"); if(!b) return;
  var act = b.getAttribute("data-v33");
  if(act === "shift-register"){ registerShift33(); return; }
  if(act === "shift-discard"){ J33 = null; var tab = qs('[data-vida-tab="trabalho"]'); if(tab) tab.click(); return; }
  if(window.__v33handle) window.__v33handle(b, act, e);
});
})();
