/* ================= v33 · COBRINHA APRIMORADA + VIGÍLIA NOTURNA EXPANDIDA ================= */
(function(){
"use strict";
var V = window.__v33, qs = V.qs, qsa = V.qsa, esc = window.esc;

/* ---------------- COBRINHA DO VALE — arcade ---------------- */
V.START.snake = function(){
  var st = V.stage(); if(!st) return;
  st.innerHTML = V.cab("COBRINHA DO VALE", "linear-gradient(90deg,#0e5a6d,#12809a)", "#8ef0ff",
    '<div class="arc-screen"><h4>COBRINHA DO VALE — EDIÇÃO ARCADE</h4>'
    + '<p style="color:#9fb6d8">Setas/WASD ou o direcional. <b style="color:#ff9d9d">Maçã</b> +10 · <b style="color:#f2d06b">Dourada</b> +30 (some rápido!) · <b style="color:#ff7847">Pimenta</b> +15 e turbo · <b style="color:#c9a7ff">Estrela</b> +50 e encolhe. A cada nível: mais rápido e surgem blocos no circuito.</p>'
    + V.hud('<span>Pontos: <b id="snScore">0</b></span><span>Nível: <b id="snLevel">1</b></span><span>Recorde: <b>' + V.score("snake") + '</b></span><span id="snFx"></span>')
    + '<canvas id="snCv" class="v33-canvas" width="360" height="360"></canvas>'
    + '<div class="v33-pad"><button type="button" data-v33="dir" data-d="left">◀</button><button type="button" data-v33="dir" data-d="up">▲</button><button type="button" data-v33="dir" data-d="down">▼</button><button type="button" data-v33="dir" data-d="right">▶</button></div>'
    + '<div class="v33-msg" id="snMsg"></div></div>');
  var cv = document.getElementById("snCv"); if(!cv) return;
  var ctx = cv.getContext("2d");
  var N = 20, cell = 18;
  var S = { type: "snake", dead: false, raf: 0,
    snake: [{x:10,y:10},{x:9,y:10},{x:8,y:10}], prev: [{x:10,y:10},{x:9,y:10},{x:8,y:10}],
    dir: {x:1,y:0}, nextDir: {x:1,y:0}, score: 0, level: 1, stepMs: 150, lastStep: 0, turboUntil: 0,
    food: null, gold: null, goldUntil: 0, chili: null, star: null, obstacles: [] };
  V.setAX(S);
  function freeCell(){
    for(var tries = 0; tries < 80; tries++){
      var p = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) };
      var bad = S.snake.some(function(s){ return s.x === p.x && s.y === p.y; }) || S.obstacles.some(function(o){ return o.x === p.x && o.y === p.y; });
      if(!bad) return p;
    }
    return { x: 1, y: 1 };
  }
  S.food = freeCell();
  function maybeSpecials(now){
    if(!S.gold && Math.random() < 0.012){ S.gold = freeCell(); S.goldUntil = now + 6000; }
    if(S.gold && now > S.goldUntil) S.gold = null;
    if(!S.chili && Math.random() < 0.008) S.chili = freeCell();
    if(!S.star && Math.random() < 0.005) S.star = freeCell();
  }
  function die(){
    S.dead = true;
    var best = V.best("snake", S.score);
    V.endMsg("snMsg", '<span style="color:#ffb3ba">Fim de jogo — ' + S.score + " pontos · nível " + S.level + ". Seu recorde: " + best + '.</span>');
    V.beep(140, 0.3, "sawtooth", 0.06);
  }
  function step(now){
    S.prev = S.snake.map(function(p){ return { x: p.x, y: p.y }; });
    S.dir = S.nextDir;
    var head = { x: S.snake[0].x + S.dir.x, y: S.snake[0].y + S.dir.y };
    var dead = head.x < 0 || head.y < 0 || head.x >= N || head.y >= N
      || S.snake.some(function(p){ return p.x === head.x && p.y === head.y; })
      || S.obstacles.some(function(o){ return o.x === head.x && o.y === head.y; });
    if(dead){ die(); return; }
    S.snake.unshift(head);
    var ate = false, grow = 0;
    if(head.x === S.food.x && head.y === S.food.y){ S.score += 10; grow = 1; ate = true; S.food = freeCell(); V.beep(660, 0.07); }
    if(S.gold && head.x === S.gold.x && head.y === S.gold.y){ S.score += 30; grow = 2; ate = true; S.gold = null; V.beep(990, 0.1); fx("Dourada! +30"); }
    if(S.chili && head.x === S.chili.x && head.y === S.chili.y){ S.score += 15; grow = 1; ate = true; S.chili = null; S.turboUntil = now + 4000; V.beep(520, 0.09, "triangle"); fx("Pimenta! TURBO por 4s"); }
    if(S.star && head.x === S.star.x && head.y === S.star.y){ S.score += 50; ate = true; S.star = null; if(S.snake.length > 5) S.snake.splice(S.snake.length - 2, 2); V.beep(1180, 0.12, "sine", 0.07); fx("Estrela! +50 e encolheu"); }
    if(!ate || grow === 0) S.snake.pop();
    else if(grow === 2) S.snake.push(S.snake[S.snake.length - 1]);
    var newLevel = 1 + Math.floor(S.score / 60);
    if(newLevel > S.level){
      S.level = newLevel;
      var lv = document.getElementById("snLevel"); if(lv) lv.textContent = S.level;
      fx("NÍVEL " + S.level + " — mais rápido, novos blocos!");
      V.beep(880, 0.12); V.tLater(function(){ V.beep(1320, 0.12); }, 110);
      var want = Math.min(12, (S.level - 1) * 2);
      while(S.obstacles.length < want) S.obstacles.push(freeCell());
    }
    var sc = document.getElementById("snScore"); if(sc) sc.textContent = S.score;
    maybeSpecials(now);
  }
  function fx(txt){ var f = document.getElementById("snFx"); if(f){ f.textContent = txt; f.style.color = "#f2d06b"; } }
  function rr(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function draw(now){
    var t = Math.min(1, (now - S.lastStep) / S.stepMs);
    ctx.fillStyle = "#0a1128"; ctx.fillRect(0, 0, 360, 360);
    ctx.strokeStyle = "rgba(80,110,190,.14)"; ctx.lineWidth = 1;
    for(var i = 1; i < N; i++){ ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, 360); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(360, i * cell); ctx.stroke(); }
    ctx.fillStyle = "#31456b";
    S.obstacles.forEach(function(o){ rr(ctx, o.x * cell + 1.5, o.y * cell + 1.5, cell - 3, cell - 3, 3); ctx.fill(); ctx.fillStyle = "#31456b"; });
    function foodDot(p, color, r, emoji){
      if(!p) return;
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(p.x * cell + cell / 2, p.y * cell + cell / 2, r, 0, 6.29); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = "11px serif"; ctx.textAlign = "center"; ctx.fillText(emoji, p.x * cell + cell / 2, p.y * cell + cell / 2 + 4);
    }
    foodDot(S.food, "#e5484d", 7, "🍎" === "" ? "" : "•");
    if(S.gold) foodDot(S.gold, "#f2d06b", 7, "★");
    if(S.chili) foodDot(S.chili, "#ff7847", 6, "!");
    if(S.star) foodDot(S.star, "#c9a7ff", 7, "✦");
    for(var i = S.snake.length - 1; i >= 0; i--){
      var cur = S.snake[i], prv = S.prev[Math.min(i, S.prev.length - 1)] || cur;
      var x = (prv.x + (cur.x - prv.x) * t) * cell, y = (prv.y + (cur.y - prv.y) * t) * cell;
      var f = i / Math.max(1, S.snake.length - 1);
      ctx.fillStyle = i === 0 ? "#a5f3ff" : ("rgb(" + Math.round(46 + f * 30) + "," + Math.round(160 - f * 60) + "," + Math.round(110 - f * 30) + ")");
      rr(ctx, x + 1.5, y + 1.5, cell - 3, cell - 3, i === 0 ? 6 : 5); ctx.fill();
      if(i === 0){
        ctx.fillStyle = "#0a1128";
        var ex = S.dir.x, ey = S.dir.y;
        ctx.beginPath(); ctx.arc(x + cell / 2 + ex * 3 - ey * 4, y + cell / 2 + ey * 3 - ex * 4, 2.1, 0, 6.29); ctx.fill();
        ctx.beginPath(); ctx.arc(x + cell / 2 + ex * 3 + ey * 4, y + cell / 2 + ey * 3 + ex * 4, 2.1, 0, 6.29); ctx.fill();
        if(Math.floor(now / 700) % 3 === 0){ ctx.strokeStyle = "#ff6b81"; ctx.beginPath(); ctx.moveTo(x + cell / 2 + ex * 8, y + cell / 2 + ey * 8); ctx.lineTo(x + cell / 2 + ex * 13, y + cell / 2 + ey * 13); ctx.stroke(); }
      }
    }
  }
  function loop(now){
    if(S.dead || V.getAX() !== S || !cv.isConnected || !V.vidaOn()) return;
    var eff = now < S.turboUntil ? Math.max(60, S.stepMs - 55) : S.stepMs;
    S.stepMs = Math.max(70, 150 - (S.level - 1) * 9);
    if(!S.lastStep) S.lastStep = now;
    if(now - S.lastStep >= eff){ step(now); S.lastStep = now; }
    draw(now);
    S.raf = requestAnimationFrame(loop);
  }
  S.raf = requestAnimationFrame(loop);
};
document.addEventListener("keydown", function(e){
  var S = V.getAX(); if(!S || S.dead || S.type !== "snake" || !V.vidaOn()) return;
  var map = { ArrowUp: {x:0,y:-1}, w: {x:0,y:-1}, W: {x:0,y:-1}, ArrowDown: {x:0,y:1}, s: {x:0,y:1}, S: {x:0,y:1}, ArrowLeft: {x:-1,y:0}, a: {x:-1,y:0}, A: {x:-1,y:0}, ArrowRight: {x:1,y:0}, d: {x:1,y:0}, D: {x:1,y:0} };
  var d = map[e.key]; if(!d) return;
  if(!(d.x === -S.dir.x && d.y === -S.dir.y)) S.nextDir = d;
  e.preventDefault();
});

/* ---------------- VIGÍLIA NOTURNA — EXPANDIDA ---------------- */
var NG_CAMS = ["CAM 1 · PRAÇA DO COMÉRCIO", "CAM 2 · CORREDOR LESTE", "CAM 3 · CORREDOR OESTE", "CAM 4 · PORTA DA SALA"];
var NG_OBJ = [
  "00h — Objetivo: mapear as câmeras. Ele ainda está na praça; poupe energia.",
  "01h — Objetivo: confirme a rota dele. Ele começa a cruzar os corredores.",
  "02h — Objetivo: não gaste luz à toa. Ele testa a porta pela primeira vez.",
  "03h — Objetivo: segure a energia acima de 40%. Ele fica mais rápido.",
  "04h — Objetivo: ele pode fingir recuar e voltar correndo. Porta fechada ao menor sinal.",
  "05h — Objetivo: sobreviva. A última hora é a mais longa — ele sabe disso."
];
var NG_STAGE_TXT = ["Na praça, observando as janelas.", "No corredor — a poucos metros.", "ATRÁS DA PORTA.", "DENTRO."];
function ngScene(cam, S){
  var t = '<div class="cam-top" style="position:relative;z-index:3"><span class="rec">● REC</span><span>' + NG_CAMS[cam] + '</span><span>0' + S.hour + ':00</span></div>';
  if(S.energy <= 0) return t + '<div class="cam-dark" style="position:relative;z-index:2">SEM ENERGIA — CÂMERAS CEGAS</div>';
  var bg = "";
  if(cam === 0) bg = "radial-gradient(ellipse at 50% 108%,#1d2c1a 0 34%,transparent 35%),radial-gradient(circle at 18% 26%,#f2d06b 0 4px,#7a5b21 5px 7px,transparent 8px),linear-gradient(#0a1226 62%,#131f16 62%)";
  else if(cam === 1 || cam === 2) bg = "linear-gradient(90deg,#0d0d16 30%,#23233a 30% 70%,#0d0d16 70%),linear-gradient(#141422 55%,#1e1e30 55%)";
  else bg = "linear-gradient(90deg,#120d0d 38%,#3a2c22 38% 62%,#120d0d 62%),linear-gradient(#1a1214 60%,#241a16 60%)";
  var extra = "";
  if(cam === 0) extra = '<div style="position:absolute;bottom:12%;left:8%;width:52px;height:10px;background:#26331f;border-radius:3px"></div><div style="position:absolute;bottom:12%;right:10%;width:8px;height:64px;background:#1c2b18;border-radius:4px 4px 0 0"></div><div style="position:absolute;top:16%;left:12%;color:#f2d06b;font-size:1.1rem">✦</div>';
  if(cam === 1 || cam === 2) extra = '<div style="position:absolute;top:0;left:50%;transform:translateX(-50%);width:34px;height:100%;background:linear-gradient(#05050c,#101020);border-left:2px solid #2c2c48;border-right:2px solid #2c2c48"></div><div style="position:absolute;top:8%;left:50%;transform:translateX(-50%);color:#8ef0ff;font-size:.7rem;font-family:var(--mono)">SAÍDA</div>';
  if(cam === 3) extra = '<div style="position:absolute;top:6%;left:50%;transform:translateX(-50%);width:110px;height:88%;border:4px solid #574434;border-bottom:none;border-radius:6px 6px 0 0;background:' + (S.light ? "linear-gradient(#4d3b26,#2a1f16)" : "linear-gradient(#17100c,#0d0906)") + '"></div>' + (S.light ? '<div style="position:absolute;top:10%;left:50%;transform:translateX(-50%);width:150px;height:60%;background:radial-gradient(ellipse,rgba(242,208,107,.28),transparent 70%)"></div>' : "");
  var fig = "";
  var figHere = (S.pos === 0 && cam === 0) || (S.pos === 1 && cam === S.side + 1) || (S.pos === 2 && cam === 3);
  if(figHere && !(S.interf > 0)){
    var cls = "v33-fig" + (cam === 3 ? " door" : "") + ((cam === 3 && !S.light) ? " dim" : "");
    fig = '<div class="' + cls + '"></div>';
    if(cam === 3 && !S.light) fig = '<div class="v33-fig door dim"></div>';
  }
  var noiseCls = "v33-noise" + (S.interf > 0 ? " hard" : "");
  return t + '<div class="scene" style="background:' + bg + '">' + extra + fig + '</div><div class="' + noiseCls + '"></div>';
}
V.START.night = function(){
  var st = V.stage(); if(!st) return;
  st.innerHTML = V.cab("VIGÍLIA NOTURNA", "linear-gradient(90deg,#3a0d16,#7c1626)", "#ff8a8a",
    '<div class="arc-screen"><h4>VIGÍLIA NOTURNA — O PASSO FANTASMA (expandida)</h4>'
    + '<p style="color:#9fb6d8">Sobreviva das 00h às 06h. Ele sai da praça, cruza UM dos corredores (leste ou oeste) e para na sua porta. Quatro câmeras, estática, interferências e eventos: trocar de câmera, porta e luz gastam energia — e ele acelera a cada hora.</p>'
    + V.hud('<span>Hora: <b id="ngClock">00:00</b></span><span>Energia: <b id="ngEnergy">100%</b></span><span id="ngDoorState">Porta: aberta</span>')
    + '<div class="v33-eb"><i id="ngEnergyBar" style="width:100%"></i></div>'
    + '<div class="v33-pips" id="ngPips"></div>'
    + '<div class="v33-obj" id="ngObj"></div>'
    + '<div class="v33-camview" id="ngView"></div>'
    + '<div class="v33-cams">'
    + '<button type="button" data-v33="cam" data-d="0">CAM 1 · Praça</button><button type="button" data-v33="cam" data-d="1">CAM 2 · Leste</button><button type="button" data-v33="cam" data-d="2">CAM 3 · Oeste</button><button type="button" data-v33="cam" data-d="3">CAM 4 · Porta</button>'
    + '<button type="button" data-v33="door" id="ngDoorBtn">Fechar porta</button><button type="button" data-v33="nlight" id="ngLightBtn">Luz da porta</button>'
    + '</div><div class="v33-msg" id="ngMsg"></div></div>');
  var S = { type: "night", dead: false, t: 0, hour: 0, energy: 100, cam: 0, door: false, light: false, pos: 0, side: Math.random() < 0.5 ? 0 : 1, moveT: 15, interf: 0, scared: false };
  V.setAX(S);
  function msg(t){ V.endMsg("ngMsg", t ? '<span style="color:#ffb3ba">' + t + "</span>" : ""); }
  function render(){
    var v = document.getElementById("ngView"); if(!v) return;
    v.innerHTML = ngScene(S.cam, S);
    if(S.interf > 0) v.classList.add("v33-glitch"); else v.classList.remove("v33-glitch");
  }
  function sync(){
    var c = document.getElementById("ngClock"); if(c) c.textContent = "0" + S.hour + ":00";
    var e = document.getElementById("ngEnergy"); if(e) e.textContent = Math.max(0, Math.ceil(S.energy)) + "%";
    var b = document.getElementById("ngEnergyBar"); if(b) b.style.width = Math.max(0, S.energy) + "%";
    var d = document.getElementById("ngDoorBtn"); if(d){ d.textContent = S.door ? "Abrir porta" : "Fechar porta"; d.className = S.door ? "danger" : ""; }
    var l = document.getElementById("ngLightBtn"); if(l){ l.textContent = S.light ? "Apagar luz da porta" : "Luz da porta"; }
    var ds = document.getElementById("ngDoorState"); if(ds) ds.textContent = "Porta: " + (S.door ? "FECHADA" : "aberta");
    var p = document.getElementById("ngPips");
    if(p){
      var stages = ["Praça", "Corredor", "Porta", "Sala"];
      p.innerHTML = "<span>Ele está:</span>" + stages.map(function(s2, i){ return '<span class="pip' + (i === S.pos ? " on" : (i < S.pos ? " done" : "")) + '">' + s2 + "</span>"; }).join("") + "<span>— " + NG_STAGE_TXT[S.pos] + "</span>";
    }
    var o = document.getElementById("ngObj"); if(o) o.textContent = NG_OBJ[S.hour] || "";
    qsa("[data-v33='cam']", st).forEach(function(btn){ btn.classList.toggle("on", +btn.getAttribute("data-d") === S.cam); });
  }
  function win(){
    S.dead = true;
    var score = 600 + Math.round(S.energy) * 4;
    var best = V.best("night", score);
    var v = document.getElementById("ngView");
    if(v) v.innerHTML = '<div class="cam-end win" style="position:relative;padding:26px;text-align:center;color:#d9ffe2"><strong style="font-size:1.3rem">06:00 — AMANHECEU</strong><p>Você sobreviveu à vigília com ' + Math.round(S.energy) + '% de energia sobrando.<br>' + score + ' pontos · seu recorde: ' + best + '.</p><p>A máquina desliga sozinha. Ela sempre desliga sozinha às 6h.</p></div>';
    msg(""); V.beep(784, 0.15, "sine", 0.06); V.tLater(function(){ V.beep(1046, 0.2, "sine", 0.06); }, 160);
  }
  function lose(){
    S.dead = true;
    var score = S.hour * 100 + Math.round(S.energy / 2);
    var best = V.best("night", score);
    var v = document.getElementById("ngView");
    if(v) v.innerHTML = '<div class="cam-end lose" style="position:relative;padding:26px;text-align:center;color:#ffd7d7"><div class="v33-fig door" style="position:relative;margin:0 auto 10px;left:auto;transform:none"></div><strong style="font-size:1.3rem">ELE ENTROU.</strong><p>Você aguentou até às 0' + S.hour + ':00.<br>' + score + ' pontos · seu recorde: ' + best + '.</p></div>';
    msg(""); V.noise(0.5); V.beep(98, 0.5, "sawtooth", 0.09);
  }
  function move(){
    if(S.pos < 2){
      var chance = 0.62 + S.hour * 0.05;
      if(Math.random() < chance){ S.pos++; if(S.pos === 1) S.side = Math.random() < 0.5 ? 0 : 1; if(S.pos === 2){ msg("Um baque seco. Ele chegou à porta."); V.beep(120, 0.2, "sine", 0.08); } }
      render();
    } else if(S.door){
      S.pos = Math.random() < 0.55 ? 0 : 1;
      msg("Um baque surdo na porta. Ele recuou — por enquanto.");
      render();
    } else { lose(); return; }
    sync();
  }
  S.ngRender = render; S.ngSync = sync; S.ngMsg = msg;
  render(); sync();
  V.tEvery(function(){
    if(S.dead || V.getAX() !== S || !V.vidaOn()) return;
    S.t++;
    if(S.interf > 0){ S.interf--; if(S.interf === 0) render(); }
    if(S.t % 36 === 0){
      S.hour++;
      if(S.hour >= 6){ sync(); win(); return; }
      msg(""); V.beep(440, 0.1, "sine", 0.04);
      if(Math.random() < 0.5){ S.interf = 6; render(); msg("Interferência forte nas câmeras…"); V.noise(0.25); }
    }
    S.energy -= 0.10 + (S.door ? 0.45 : 0) + (S.light ? 0.25 : 0);
    if(S.energy <= 0){
      S.energy = 0;
      if(S.door || S.light){ S.door = false; S.light = false; msg("A energia acabou. Porta aberta, luz apagada, câmeras no escuro."); render(); }
    }
    if(S.energy > 0 && S.energy < 25 && S.t % 20 === 0) msg("Energia crítica: " + Math.ceil(S.energy) + "%. Economize porta e luz.");
    var ev = Math.random();
    if(ev < 0.006 && !S.scared){ S.scared = true; S.interf = 3; render(); msg("Por um instante, havia um rosto na estática. Só por um instante."); V.noise(0.3); }
    else if(ev < 0.012){ msg("Um sussurro no fone da sala de vigília: \"…cinco…\""); V.beep(196, 0.3, "sine", 0.03); }
    S.moveT--;
    if(S.moveT <= 0){
      S.moveT = Math.max(5, (10 + Math.floor(Math.random() * 8)) - S.hour);
      move(); if(S.dead) return;
      if(S.pos === 2 && S.hour >= 4 && Math.random() < 0.3){ S.moveT = 3; msg("Ele está inquieto atrás da porta…"); }
    }
    sync();
  }, 250);
};
window.__v33handleNight = function(b, act){
  var S = V.getAX(); if(!S || S.dead || S.type !== "night") return false;
  if(act === "cam"){
    var ci = +b.getAttribute("data-d");
    if(ci !== S.cam && S.energy > 0){ S.cam = ci; S.energy = Math.max(0, S.energy - 0.6); S.ngRender(); S.ngSync(); V.noise(0.15); }
    return true;
  }
  if(act === "door"){ if(S.energy > 0){ S.door = !S.door; S.ngRender(); S.ngSync(); V.beep(S.door ? 220 : 330, 0.08, "square", 0.04); } return true; }
  if(act === "nlight"){ if(S.energy > 0){ S.light = !S.light; S.ngRender(); S.ngSync(); } return true; }
  return false;
};
})();
