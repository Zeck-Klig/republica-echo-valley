/* ================= v33 · BATE NO TOPO, SAPO, CORRIDA, HERÓI ================= */
(function(){
"use strict";
var V = window.__v33;
window.__v33actions = window.__v33actions || {};

/* ---------------- BATE NO TOPO ---------------- */
V.START.topo = function(){
  var st = V.stage(); if(!st) return;
  st.innerHTML = V.cab("BATE NO TOPO", "linear-gradient(90deg,#5e4a12,#9e7b27)", "#ffe98a",
    '<div class="arc-screen"><h4>BATE NO TOPO — AS SOMBRINHAS DO CANTEIRO</h4><p style="color:#9fb6d8">40 segundos: as Sombrinhas sobem dos buracos para espiar o vale. Toque nelas com o martelo antes que sumam. Dourada +30 · <b style="color:#ff9d9d">bomba −15</b>.</p>'
    + V.hud('<span>Pontos: <b id="tpScore">0</b></span><span>Tempo: <b id="tpTime">40</b></span><span>Recorde: <b>' + V.score("topo") + '</b></span>')
    + '<div style="position:relative;max-width:360px;margin:0 auto"><div class="v33-hole-grid" id="tpGrid">'
    + [0,1,2,3,4,5,6,7,8].map(function(i){ return '<div class="v33-hole" data-v33="hole" data-d="' + i + '"><span class="tgt" data-tgt></span></div>'; }).join("")
    + '</div><div class="v33-hammer" id="tpHammer">🔨</div></div>'
    + '<div class="v33-msg" id="tpMsg"></div></div>');
  var S = { type: "topo", dead: false, score: 0, timeLeft: 40, up: {} };
  V.setAX(S);
  var holes = Array.prototype.slice.call(st.querySelectorAll("[data-tgt]"));
  function syncHud(){
    var a = document.getElementById("tpScore"); if(a) a.textContent = S.score;
    var b = document.getElementById("tpTime"); if(b) b.textContent = Math.max(0, Math.ceil(S.timeLeft));
  }
  function pop(){
    if(S.dead) return;
    var i = Math.floor(Math.random() * 9);
    if(S.up[i]) return;
    var kind = Math.random();
    var k = kind < 0.12 ? "gold" : (kind < 0.24 ? "bomb" : "norm");
    S.up[i] = k;
    var el = holes[i];
    el.className = "tgt up " + (k === "norm" ? "" : k);
    el.textContent = k === "bomb" ? "✸" : (k === "gold" ? "★" : "👁");
    V.tLater(function(){ if(S.up[i] === k){ delete S.up[i]; el.classList.remove("up"); } }, 620 + Math.random() * 480);
  }
  V.tEvery(pop, 480);
  V.tEvery(function(){
    if(S.dead || V.getAX() !== S || !V.vidaOn()) return;
    S.timeLeft -= 0.25; syncHud();
    if(S.timeLeft <= 0){
      S.dead = true;
      var best = V.best("topo", S.score);
      V.endMsg("tpMsg", '<span style="color:#b9f2c0">Tempo! ' + S.score + " pontos. Seu recorde: " + best + ".</span>");
      V.beep(1046, 0.2, "sine", 0.06);
    }
  }, 250);
  window.__v33actions.hole = function(b, e){
    if(S.dead || V.getAX() !== S) return;
    var i = +b.getAttribute("data-d");
    var ham = document.getElementById("tpHammer");
    if(ham && e){ var wrap = ham.parentElement.getBoundingClientRect(); ham.style.left = (e.clientX - wrap.left - 8) + "px"; ham.style.top = (e.clientY - wrap.top - 30) + "px"; ham.style.display = "block"; ham.style.transform = "rotate(18deg)"; V.tLater(function(){ ham.style.transform = "rotate(-24deg)"; }, 90); V.tLater(function(){ ham.style.display = "none"; }, 200); }
    var k = S.up[i];
    if(!k) return;
    delete S.up[i]; holes[i].classList.remove("up");
    if(k === "bomb"){ S.score = Math.max(0, S.score - 15); b.classList.add("v33-shake"); V.tLater(function(){ b.classList.remove("v33-shake"); }, 320); V.beep(110, 0.2, "sawtooth", 0.07); }
    else { S.score += (k === "gold" ? 30 : 10); V.beep(k === "gold" ? 1180 : 700, 0.07); }
    syncHud();
  };
};

/* ---------------- SAPO DO RIO ECHO ---------------- */
V.START.sapo = function(){
  var st = V.stage(); if(!st) return;
  st.innerHTML = V.cab("SAPO DO RIO ECHO", "linear-gradient(90deg,#1d5e2e,#2e9e4f)", "#b9f2c0",
    '<div class="arc-screen"><h4>SAPO DO RIO ECHO</h4><p style="color:#9fb6d8">Setas ou direcional, um pulo por vez. Cruze a avenida (carros!), suba nos troncos e tartarugas do rio e ocupe as 5 margens do outro lado. Cair na água ou ser atingido custa uma vida.</p>'
    + V.hud('<span>Pontos: <b id="spScore">0</b></span><span>Nível: <b id="spLevel">1</b></span><span>Vidas: <b id="spLives">3</b></span><span>Recorde: <b>' + V.score("sapo") + '</b></span>')
    + '<canvas id="spCv" class="v33-canvas" width="360" height="312"></canvas>'
    + '<div class="v33-pad"><button type="button" data-v33="dir" data-d="left">◀</button><button type="button" data-v33="dir" data-d="up">▲</button><button type="button" data-v33="dir" data-d="down">▼</button><button type="button" data-v33="dir" data-d="right">▶</button></div>'
    + '<div class="v33-msg" id="spMsg"></div></div>');
  var cv = document.getElementById("spCv"); if(!cv) return;
  var ctx = cv.getContext("2d");
  var T = 24;
  var LANES = [
    { row: 10, dir: 1, sp: 1.5, len: 2, gap: 6, color: "#e5484d" },
    { row: 9, dir: -1, sp: 2.1, len: 3, gap: 7, color: "#f2d06b" },
    { row: 8, dir: 1, sp: 1.2, len: 2, gap: 5, color: "#a8c3f0" },
    { row: 7, dir: -1, sp: 2.6, len: 2, gap: 8, color: "#f2997a" },
    { row: 6, dir: 1, sp: 1.8, len: 3, gap: 6, color: "#c9a7ff" }
  ];
  var RIVERS = [
    { row: 4, dir: 1, sp: 0.8, len: 4, gap: 7, kind: "tronco" },
    { row: 3, dir: -1, sp: 0.6, len: 3, gap: 6, kind: "tartaruga" },
    { row: 2, dir: 1, sp: 1.05, len: 5, gap: 8, kind: "tronco" }
  ];
  var GOALS = [1, 4, 7, 10, 13];
  var S = { type: "sapo", dead: false, score: 0, level: 1, lives: 3, frog: { x: 7, y: 11 }, goals: {}, hop: null, tick: 0 };
  V.setAX(S);
  function syncHud(){
    var a = document.getElementById("spScore"); if(a) a.textContent = S.score;
    var b = document.getElementById("spLevel"); if(b) b.textContent = S.level;
    var c = document.getElementById("spLives"); if(c) c.textContent = S.lives;
  }
  function resetFrog(){ S.frog = { x: 7, y: 11 }; }
  function die(why){
    S.lives--; syncHud(); V.beep(150, 0.25, "sawtooth", 0.06);
    if(S.lives <= 0){
      S.dead = true;
      var best = V.best("sapo", S.score);
      V.endMsg("spMsg", '<span style="color:#ffb3ba">' + why + " Fim de jogo — " + S.score + " pontos · nível " + S.level + ". Seu recorde: " + best + ".</span>");
      return;
    }
    V.endMsg("spMsg", '<span style="color:#ffb3ba">' + why + " Restam " + S.lives + " vidas.</span>");
    resetFrog();
  }
  function items(lane){
    var out = [];
    var cycle = (lane.len + lane.gap) * T;
    var off = (S.tick * lane.sp * lane.dir * (1 + (S.level - 1) * 0.15)) % cycle;
    for(var k = -1; k < 4; k++){
      var x = k * cycle + off;
      if(lane.dir < 0) x = 360 - x - lane.len * T;
      out.push({ x: x, w: lane.len * T });
    }
    return out;
  }
  V.tEvery(function(){
    if(S.dead || V.getAX() !== S || !cv.isConnected || !V.vidaOn()) return;
    S.tick++;
    if(S.hop){
      var nx = S.frog.x + S.hop.x, ny = S.frog.y + S.hop.y;
      if(nx >= 0 && nx < 15 && ny >= 0 && ny < 12){ S.frog.x = nx; S.frog.y = ny; V.beep(500, 0.04, "square", 0.02); }
      S.hop = null;
      if(S.frog.y === 0){
        var gi = GOALS.indexOf(S.frog.x);
        if(gi >= 0 && !S.goals[S.frog.x]){
          S.goals[S.frog.x] = 1; S.score += 100; syncHud(); V.beep(1046, 0.12);
          if(Object.keys(S.goals).length >= 5){ S.level++; S.score += 300; S.goals = {}; syncHud(); V.endMsg("spMsg", '<span style="color:#f2d06b">Todas as margens! +300 · nível ' + S.level + "</span>"); }
          resetFrog();
        } else die("A margem já estava ocupada (ou era mato).");
      }
    }
    var row = S.frog.y;
    if(row >= 6 && row <= 10){
      var lane = LANES[10 - row];
      var fx = S.frog.x * T + T / 2;
      var hit = items(lane).some(function(it){ return fx > it.x + 2 && fx < it.x + it.w - 2; });
      if(hit) die("Um carro da avenida te pegou.");
    }
    if(row >= 2 && row <= 4){
      var rv = RIVERS[4 - row];
      var fx2 = S.frog.x * T + T / 2;
      var onIt = items(rv).some(function(it){ return fx2 > it.x && fx2 < it.x + it.w; });
      if(!onIt) die("O Rio Echo te levou.");
      else {
        S.frog.x += (rv.dir * rv.sp * (1 + (S.level - 1) * 0.15)) / T;
        if(S.frog.x < 0 || S.frog.x > 14) die("A correnteza te levou para fora do vale.");
      }
    }
    draw();
  }, 50);
  function draw(){
    ctx.fillStyle = "#20301c"; ctx.fillRect(0, 0, 360, 312);
    ctx.fillStyle = "#274b9e"; ctx.fillRect(0, 2 * T, 360, 3 * T);
    ctx.fillStyle = "rgba(255,255,255,.12)"; for(var i = 0; i < 12; i++) ctx.fillRect((i * 47 + S.tick * 2) % 360, 2 * T + (i * 29) % 66, 16, 2);
    ctx.fillStyle = "#31456b"; ctx.fillRect(0, 6 * T, 360, 5 * T);
    ctx.fillStyle = "rgba(255,255,255,.35)"; for(var r = 7; r <= 10; r++) for(var d = 0; d < 6; d++) ctx.fillRect(d * 62 + 8, r * T - 1, 26, 2);
    ctx.fillStyle = "#3d5a34"; ctx.fillRect(0, 0, 360, T); ctx.fillRect(0, 5 * T, 360, T); ctx.fillRect(0, 11 * T, 360, T);
    GOALS.forEach(function(gx){
      ctx.fillStyle = S.goals[gx] ? "#57d977" : "#101d0e";
      ctx.fillRect(gx * T + 1, 2, T - 2, T - 4);
      if(S.goals[gx]){ ctx.font = "14px serif"; ctx.textAlign = "center"; ctx.fillText("🐸", gx * T + T / 2, T - 6); }
    });
    RIVERS.forEach(function(rv){
      items(rv).forEach(function(it){
        if(rv.kind === "tronco"){ ctx.fillStyle = "#7a4a2b"; ctx.fillRect(it.x, rv.row * T + 4, it.w, T - 8); ctx.fillStyle = "#96603a"; ctx.fillRect(it.x, rv.row * T + 4, it.w, 4); }
        else { ctx.fillStyle = "#2e9e4f"; for(var s = 0; s < it.w / T; s++){ ctx.beginPath(); ctx.arc(it.x + s * T + T / 2, rv.row * T + T / 2, 9, 0, 6.29); ctx.fill(); } }
      });
    });
    LANES.forEach(function(l){
      items(l).forEach(function(it){
        ctx.fillStyle = l.color; ctx.fillRect(it.x, l.row * T + 3, it.w, T - 6);
        ctx.fillStyle = "#14161c"; var wy = l.row * T + T - 6;
        ctx.beginPath(); ctx.arc(it.x + 12, wy, 4, 0, 6.29); ctx.arc(it.x + it.w - 12, wy, 4, 0, 6.29); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(it.x + (l.dir > 0 ? it.w - 8 : 3), l.row * T + 7, 5, 5);
      });
    });
    ctx.font = "17px serif"; ctx.textAlign = "center";
    ctx.fillText("🐸", S.frog.x * T + T / 2, S.frog.y * T + T - 5);
  }
  draw();
};

/* ---------------- CORRIDA DA ESTRADA VELHA ---------------- */
V.START.corrida = function(){
  var st = V.stage(); if(!st) return;
  st.innerHTML = V.cab("CORRIDA DA ESTRADA VELHA", "linear-gradient(90deg,#3d3d55,#6b6b8f)", "#e3e3ff",
    '<div class="arc-screen"><h4>CORRIDA DA ESTRADA VELHA</h4><p style="color:#9fb6d8">Setas ou ◀ ▶ trocam de faixa. Desvie dos carros e das barreiras, recolha as moedas do pedágio fantasma (+15) e aguente: a velocidade não para de subir.</p>'
    + V.hud('<span>Pontos: <b id="crScore">0</b></span><span>Moedas: <b id="crCoins">0</b></span><span>Vidas: <b id="crLives">3</b></span><span>Recorde: <b>' + V.score("corrida") + '</b></span>')
    + '<canvas id="crCv" class="v33-canvas" width="360" height="300"></canvas>'
    + '<div class="v33-pad"><button type="button" data-v33="dir" data-d="left">◀</button><button type="button" data-v33="dir" data-d="right">▶</button></div>'
    + '<div class="v33-msg" id="crMsg"></div></div>');
  var cv = document.getElementById("crCv"); if(!cv) return;
  var ctx = cv.getContext("2d");
  var LANEX = [70, 180, 290];
  var S = { type: "corrida", dead: false, raf: 0, score: 0, coins: 0, lives: 3, px: 180, lane: 1, speed: 3.2, dist: 0, foes: [], coinsArr: [], invuln: 0, steer: 0 };
  V.setAX(S);
  document.addEventListener("keydown", crKeys); document.addEventListener("keyup", crKeysUp);
  function crKeys(e){ if(V.getAX() !== S) return; if(e.key === "ArrowLeft" || e.key === "a") S.steer = -1; if(e.key === "ArrowRight" || e.key === "d") S.steer = 1; }
  function crKeysUp(e){ if(V.getAX() !== S) return; if(["ArrowLeft", "ArrowRight", "a", "d"].indexOf(e.key) >= 0) S.steer = 0; }
  window.__v33actions.dirCorrida = function(){};
  var lastT = 0, spawnT = 0;
  function syncHud(){
    var a = document.getElementById("crScore"); if(a) a.textContent = S.score;
    var b = document.getElementById("crCoins"); if(b) b.textContent = S.coins;
    var c = document.getElementById("crLives"); if(c) c.textContent = S.lives;
  }
  function endGame(){
    S.dead = true;
    var best = V.best("corrida", S.score);
    V.endMsg("crMsg", '<span style="color:#ffb3ba">Fim da corrida — ' + S.score + " pontos · " + S.coins + " moedas. Seu recorde: " + best + ".</span>");
    V.beep(150, 0.3, "sawtooth", 0.06);
  }
  function loop(now){
    if(S.dead || V.getAX() !== S || !cv.isConnected || !V.vidaOn()) return;
    var dt = Math.min(32, now - (lastT || now)); lastT = now;
    if(S.steer) S.px += S.steer * dt * 0.32;
    S.px = Math.max(38, Math.min(322, S.px));
    S.speed = Math.min(9.5, S.speed + dt * 0.00045);
    S.dist += S.speed * dt / 16;
    S.score = Math.floor(S.dist / 6) + S.coins * 15;
    spawnT += dt;
    if(spawnT > Math.max(420, 950 - S.speed * 55)){
      spawnT = 0;
      var lane = Math.floor(Math.random() * 3);
      if(Math.random() < 0.3) S.coinsArr.push({ x: LANEX[lane], y: -16 });
      else S.foes.push({ x: LANEX[lane], y: -30, sp: 0.35 + Math.random() * 0.5, color: ["#e5484d", "#f2d06b", "#a8c3f0", "#c9a7ff"][Math.floor(Math.random() * 4)], barrier: Math.random() < 0.22 });
    }
    if(S.invuln > 0) S.invuln -= dt;
    S.foes.forEach(function(f){
      f.y += (S.speed - f.sp * 2) * dt / 16;
      if(Math.abs(f.x - S.px) < 34 && Math.abs(f.y - 238) < 36 && S.invuln <= 0){
        S.lives--; S.invuln = 1300; syncHud(); V.beep(140, 0.25, "sawtooth", 0.07); V.noise(0.2);
        f.y = 999;
        if(S.lives <= 0) endGame();
      }
    });
    S.foes = S.foes.filter(function(f){ return f.y < 330; });
    S.coinsArr.forEach(function(c){ c.y += S.speed * dt / 16; if(Math.abs(c.x - S.px) < 30 && Math.abs(c.y - 238) < 32){ S.coins++; c.y = 999; syncHud(); V.beep(1180, 0.07, "sine", 0.05); } });
    S.coinsArr = S.coinsArr.filter(function(c){ return c.y < 330; });
    syncHud();
    draw(now);
    if(!S.dead) S.raf = requestAnimationFrame(loop);
  }
  function car(x, y, color, player){
    ctx.fillStyle = color;
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(x - 17, y - 24, 34, 48, 8); else ctx.rect(x - 17, y - 24, 34, 48);
    ctx.fill();
    ctx.fillStyle = "#bfe3f2"; ctx.fillRect(x - 11, y - 12, 22, 12);
    ctx.fillStyle = "#14161c"; ctx.fillRect(x - 19, y - 16, 5, 12); ctx.fillRect(x + 14, y - 16, 5, 12); ctx.fillRect(x - 19, y + 6, 5, 12); ctx.fillRect(x + 14, y + 6, 5, 12);
    if(player){ ctx.fillStyle = "#f2d06b"; ctx.fillRect(x - 12, y + 14, 24, 5); }
  }
  function draw(now){
    ctx.fillStyle = "#23232f"; ctx.fillRect(0, 0, 360, 300);
    ctx.fillStyle = "#2e4a26"; ctx.fillRect(0, 0, 26, 300); ctx.fillRect(334, 0, 26, 300);
    ctx.fillStyle = "#3a3a48"; ctx.fillRect(26, 0, 308, 300);
    ctx.strokeStyle = "#f2d06b"; ctx.setLineDash([16, 20]); ctx.lineDashOffset = -(now / 6) % 36; ctx.lineWidth = 4;
    [125, 235].forEach(function(x){ ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 300); ctx.stroke(); });
    ctx.setLineDash([]);
    S.coinsArr.forEach(function(c){ ctx.fillStyle = "#f2d06b"; ctx.beginPath(); ctx.arc(c.x, c.y, 8, 0, 6.29); ctx.fill(); ctx.fillStyle = "#b8860b"; ctx.font = "bold 9px sans-serif"; ctx.textAlign = "center"; ctx.fillText("$", c.x, c.y + 3); });
    S.foes.forEach(function(f){ if(f.barrier){ ctx.fillStyle = "#e8a81c"; ctx.fillRect(f.x - 20, f.y - 8, 40, 16); ctx.fillStyle = "#14161c"; for(var i = 0; i < 4; i++) ctx.fillRect(f.x - 20 + i * 11, f.y - 8, 6, 16); } else car(f.x, f.y, f.color, false); });
    if(!(S.invuln > 0 && Math.floor(now / 120) % 2 === 0)) car(S.px, 238, "#4f83cc", true);
  }
  S.raf = requestAnimationFrame(loop);
};

/* ---------------- MISSÃO DO HERÓI DO VALE ---------------- */
var HERO_LEVELS = [
  { plats: [[0,220,360,20],[30,178,70,10],[130,150,70,10],[230,178,70,10],[90,110,60,10],[250,96,70,10]], coins: [[60,160],[165,132],[265,160],[120,92],[285,78]], foes: [[150,196],[255,196]], goal: [322,64] },
  { plats: [[0,220,360,20],[20,180,56,10],[105,146,56,10],[190,180,56,10],[268,140,56,10],[60,104,56,10],[170,76,56,10]], coins: [[45,162],[130,128],[215,162],[292,122],[85,86],[195,58]], foes: [[120,196],[230,196],[285,116]], goal: [330,44] },
  { plats: [[0,220,360,20],[40,176,64,10],[150,150,64,10],[255,176,64,10],[110,104,64,10],[215,84,64,10]], coins: [[70,158],[180,132],[285,158],[140,86],[245,66]], foes: [[90,196],[265,196]], goal: [322,52], boss: true }
];
V.START.heroi = function(){
  var st = V.stage(); if(!st) return;
  st.innerHTML = V.cab("MISSÃO DO HERÓI DO VALE", "linear-gradient(90deg,#6e1423,#b03a2e)", "#ffc4a3",
    '<div class="arc-screen"><h4>MISSÃO DO HERÓI DO VALE</h4><p style="color:#9fb6d8">Setas/WASD: andar e pular (ou os botões). Recolha os cristais ◈, pule na cabeça dos Andarilhos, chegue à bandeira. Na fase 3, o Guardião do Mirante exige 3 pisões.</p>'
    + V.hud('<span>Pontos: <b id="hrScore">0</b></span><span>Fase: <b id="hrLevel">1</b></span><span>Vidas: <b id="hrLives">3</b></span><span>Recorde: <b>' + V.score("heroi") + '</b></span>')
    + '<canvas id="hrCv" class="v33-canvas" width="360" height="240"></canvas>'
    + '<div class="v33-pad"><button type="button" data-v33="hbtn" data-d="left">◀</button><button type="button" data-v33="hbtn" data-d="right">▶</button><button type="button" data-v33="hbtn" data-d="jump">PULAR ⤒</button></div>'
    + '<div class="v33-msg" id="hrMsg"></div></div>');
  var cv = document.getElementById("hrCv"); if(!cv) return;
  var ctx = cv.getContext("2d");
  var S = { type: "heroi", dead: false, raf: 0, score: 0, level: 0, lives: 3, keys: { x: 0, jump: false }, p: null, coins: [], foes: [], boss: null, invuln: 0 };
  V.setAX(S);
  function loadLevel(){
    var L = HERO_LEVELS[S.level];
    S.plats = L.plats;
    S.coins = L.coins.map(function(c){ return { x: c[0], y: c[1], got: false }; });
    S.foes = L.foes.map(function(f){ return { x: f[0], y: f[1], min: f[0] - 34, max: f[0] + 34, dir: 1, alive: true }; });
    S.boss = L.boss ? { x: 285, y: 178, hp: 3, dir: -1, alive: true } : null;
    S.goal = L.goal;
    S.p = { x: 16, y: 196, vx: 0, vy: 0, ground: false };
    var lv = document.getElementById("hrLevel"); if(lv) lv.textContent = S.level + 1;
  }
  loadLevel();
  function syncHud(){
    var a = document.getElementById("hrScore"); if(a) a.textContent = S.score;
    var c = document.getElementById("hrLives"); if(c) c.textContent = S.lives;
  }
  function hurt(){
    if(S.invuln > 0) return;
    S.lives--; syncHud(); S.invuln = 1300; V.beep(150, 0.2, "sawtooth", 0.06);
    if(S.lives <= 0){
      S.dead = true;
      var best = V.best("heroi", S.score);
      V.endMsg("hrMsg", '<span style="color:#ffb3ba">O herói caiu — ' + S.score + " pontos · fase " + (S.level + 1) + ". Seu recorde: " + best + ".</span>");
    } else { S.p.x = 16; S.p.y = 196; S.p.vx = 0; S.p.vy = 0; }
  }
  window.__v33actions.hbtn = function(b){
    if(V.getAX() !== S || S.dead) return;
    var d = b.getAttribute("data-d");
    if(d === "jump") S.keys.jump = true;
    else { S.keys.x = d === "left" ? -1 : 1; V.tLater(function(){ if(S.keys.x === (d === "left" ? -1 : 1)) S.keys.x = 0; }, 260); }
  };
  var lastT = 0;
  function loop(now){
    if(S.dead || V.getAX() !== S || !cv.isConnected || !V.vidaOn()) return;
    var dt = Math.min(32, now - (lastT || now)); lastT = now;
    if(S.keys.xAt && Date.now() - S.keys.xAt > 240) S.keys.x = 0;
    var p = S.p;
    p.vx = S.keys.x * 0.16 * dt;
    if(S.keys.jump && p.ground){ p.vy = -0.52 * dt / 2.2; p.ground = false; }
    S.keys.jump = false;
    p.vy += 0.028 * dt; if(p.vy > 0.62) p.vy = 0.62;
    p.x += p.vx; p.y += p.vy * dt / 8;
    if(p.x < 2) p.x = 2; if(p.x > 342) p.x = 342;
    p.ground = false;
    S.plats.forEach(function(pl){
      var px = p.x, py = p.y;
      if(px + 14 > pl[0] && px < pl[0] + pl[2] && py + 20 >= pl[1] && py + 20 <= pl[1] + 14 && p.vy >= 0){ p.y = pl[1] - 20; p.vy = 0; p.ground = true; }
    });
    if(p.y > 244){ hurt(); }
    if(S.invuln > 0) S.invuln -= dt;
    S.coins.forEach(function(c){ if(!c.got && Math.abs(c.x - (p.x + 7)) < 14 && Math.abs(c.y - (p.y + 10)) < 16){ c.got = true; S.score += 10; syncHud(); V.beep(1180, 0.06, "sine", 0.04); } });
    S.foes.forEach(function(f){
      if(!f.alive) return;
      f.x += f.dir * dt * 0.03; if(f.x < f.min || f.x > f.max) f.dir *= -1;
      if(Math.abs(f.x - p.x) < 15 && Math.abs(f.y - p.y) < 20){
        if(p.vy > 0.12 && p.y + 20 - f.y < 12){ f.alive = false; S.score += 50; p.vy = -0.3; syncHud(); V.beep(840, 0.08); }
        else hurt();
      }
    });
    if(S.boss && S.boss.alive){
      var bs = S.boss;
      bs.x += bs.dir * dt * 0.045; if(bs.x < 190 || bs.x > 330) bs.dir *= -1;
      if(Math.abs(bs.x - p.x) < 26 && Math.abs(bs.y - p.y) < 34){
        if(p.vy > 0.12 && p.y + 20 - bs.y < 14){ bs.hp--; p.vy = -0.34; V.beep(660, 0.1); V.endMsg("hrMsg", '<span style="color:#f2d06b">O Guardião cambaleia! Restam ' + bs.hp + " pisões.</span>"); if(bs.hp <= 0){ bs.alive = false; S.score += 300; syncHud(); } }
        else hurt();
      }
    }
    if(Math.abs(S.goal[0] - p.x) < 14 && Math.abs(S.goal[1] - p.y) < 26){
      if(!S.boss || !S.boss.alive){
        S.score += 150; syncHud();
        if(S.level >= 2){
          S.dead = true;
          var best2 = V.best("heroi", S.score);
          V.endMsg("hrMsg", '<span style="color:#b9f2c0">O vale está a salvo — por esta noite. ' + S.score + " pontos! Seu recorde: " + best2 + ".</span>");
          V.beep(1046, 0.25, "sine", 0.06);
        } else {
          S.level++; loadLevel(); syncHud();
          V.endMsg("hrMsg", '<span style="color:#f2d06b">Fase completa! +150 · fase ' + (S.level + 1) + "</span>");
        }
      } else V.endMsg("hrMsg", '<span style="color:#ffb3ba">O Guardião bloqueia a bandeira!</span>');
    }
    draw(now);
    if(!S.dead) S.raf = requestAnimationFrame(loop);
  }
  function draw(now){
    ctx.fillStyle = S.level === 2 ? "#160d1e" : "#0d1a2e"; ctx.fillRect(0, 0, 360, 240);
    ctx.fillStyle = "rgba(255,255,255,.6)"; for(var i = 0; i < 22; i++) ctx.fillRect((i * 71) % 360, (i * 37) % 110, 1.6, 1.6);
    ctx.fillStyle = "#f4efdc"; ctx.beginPath(); ctx.arc(322, 30, 13, 0, 6.29); ctx.fill();
    S.plats.forEach(function(pl){ ctx.fillStyle = "#5a4632"; ctx.fillRect(pl[0], pl[1], pl[2], pl[3]); ctx.fillStyle = "#2e6b46"; ctx.fillRect(pl[0], pl[1], pl[2], 4); });
    ctx.strokeStyle = "#f2d06b"; ctx.beginPath(); ctx.moveTo(S.goal[0], S.goal[1] + 26); ctx.lineTo(S.goal[0], S.goal[1] - 6); ctx.stroke();
    ctx.fillStyle = "#e5484d"; ctx.beginPath(); ctx.moveTo(S.goal[0], S.goal[1] - 6); ctx.lineTo(S.goal[0] + 14, S.goal[1] - 1); ctx.lineTo(S.goal[0], S.goal[1] + 4); ctx.closePath(); ctx.fill();
    S.coins.forEach(function(c){ if(c.got) return; ctx.fillStyle = "#8ef0ff"; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(now / 300); ctx.fillRect(-5, -5, 10, 10); ctx.restore(); });
    S.foes.forEach(function(f){ if(!f.alive) return; ctx.fillStyle = "#31456b"; ctx.fillRect(f.x - 8, f.y, 16, 14); ctx.fillStyle = "#ff8a8a"; ctx.fillRect(f.x - 5, f.y + 4, 3, 3); ctx.fillRect(f.x + 2, f.y + 4, 3, 3); });
    if(S.boss && S.boss.alive){
      var bs = S.boss;
      ctx.fillStyle = "#4b2a5e"; ctx.fillRect(bs.x - 18, bs.y - 22, 36, 42);
      ctx.fillStyle = "#ff8a8a"; ctx.fillRect(bs.x - 10, bs.y - 12, 6, 6); ctx.fillRect(bs.x + 4, bs.y - 12, 6, 6);
      ctx.fillStyle = "#14161c"; ctx.fillRect(bs.x - 18, bs.y - 30, 36, 5);
      ctx.fillStyle = "#e5484d"; ctx.fillRect(bs.x - 18, bs.y - 30, 36 * (bs.hp / 3), 5);
    }
    if(!(S.invuln > 0 && Math.floor(now / 120) % 2 === 0)){
      var p = S.p;
      ctx.fillStyle = "#e5484d"; ctx.fillRect(p.x, p.y, 14, 20);
      ctx.fillStyle = "#f4c99a"; ctx.fillRect(p.x + 2, p.y + 2, 10, 8);
      ctx.fillStyle = "#26331f"; ctx.fillRect(p.x + 2, p.y, 10, 4);
    }
  }
  S.raf = requestAnimationFrame(loop);
};
})();
