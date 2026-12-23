/* ================= v33 · QUEBRA-BLOCOS, TIRO AO ALVO, COME-PONTOS, ESQUADRÃO ECO ================= */
(function(){
"use strict";
var V = window.__v33;
window.__v33actions = window.__v33actions || {};
window.__v33handle = function(b, act, e){
  var f = window.__v33actions[act];
  if(f){ f(b, e); return; }
  if(window.__v33handleNight) window.__v33handleNight(b, act);
};
function dirHandler(b){
  var S = V.getAX(); if(!S || S.dead) return;
  var map = { up: {x:0,y:-1}, down: {x:0,y:1}, left: {x:-1,y:0}, right: {x:1,y:0} };
  var d = map[b.getAttribute("data-d")]; if(!d) return;
  if(S.type === "snake" && !(d.x === -S.dir.x && d.y === -S.dir.y)) S.nextDir = d;
  if(S.type === "pac") S.want = d;
  if(S.type === "sapo") S.hop = d;
  if(S.type === "nave"){ S.shipX += d.x * 22; }
  if(S.type === "corrida"){ S.px += d.x * 36; }
}
window.__v33actions.dir = dirHandler;

/* ---------------- QUEBRA-BLOCOS DO VALE ---------------- */
V.START.blocks = function(){
  var st = V.stage(); if(!st) return;
  st.innerHTML = V.cab("QUEBRA-BLOCOS DO VALE", "linear-gradient(90deg,#7c3a21,#c96a2e)", "#ffd28e",
    '<div class="arc-screen"><h4>QUEBRA-BLOCOS DO VALE</h4><p style="color:#9fb6d8">Mova o mouse (ou o dedo) sobre a tela, ou use ◀ ▶. Quebre todos os blocos para subir de fase — a bolinha acelera.</p>'
    + V.hud('<span>Pontos: <b id="bkScore">0</b></span><span>Fase: <b id="bkLevel">1</b></span><span>Vidas: <b id="bkLives">3</b></span><span>Recorde: <b>' + V.score("blocks") + '</b></span>')
    + '<canvas id="bkCv" class="v33-canvas" width="360" height="300"></canvas>'
    + '<div class="v33-pad"><button type="button" data-v33="bk" data-d="left">◀</button><button type="button" data-v33="bk" data-d="right">▶</button></div>'
    + '<div class="v33-msg" id="bkMsg"></div></div>');
  var cv = document.getElementById("bkCv"); if(!cv) return;
  var ctx = cv.getContext("2d");
  var COLORS = ["#e5484d", "#f2997a", "#f2d06b", "#57d977", "#4f83cc"];
  var S = { type: "blocks", dead: false, raf: 0, score: 0, level: 1, lives: 3, px: 150, pw: 62, ball: null, bricks: [] };
  V.setAX(S);
  function buildLevel(){
    S.bricks = [];
    var rows = Math.min(6, 4 + Math.floor(S.level / 2));
    for(var r = 0; r < rows; r++) for(var c = 0; c < 8; c++)
      S.bricks.push({ x: 8 + c * 43, y: 34 + r * 17, w: 39, h: 13, hp: (S.level >= 3 && r === 0) ? 2 : 1, color: COLORS[r % COLORS.length] });
    var sp = 2.4 + S.level * 0.35;
    S.ball = { x: 180, y: 240, vx: sp * (Math.random() < 0.5 ? -1 : 1), vy: -sp };
  }
  buildLevel();
  function syncHud(){
    var a = document.getElementById("bkScore"); if(a) a.textContent = S.score;
    var b = document.getElementById("bkLevel"); if(b) b.textContent = S.level;
    var c = document.getElementById("bkLives"); if(c) c.textContent = S.lives;
  }
  function end(win){
    S.dead = true;
    var best = V.best("blocks", S.score);
    V.endMsg("bkMsg", '<span style="color:' + (win ? "#b9f2c0" : "#ffb3ba") + '">' + (win ? "Você limpou o céu do vale!" : "Fim de jogo") + " — " + S.score + " pontos · fase " + S.level + ". Seu recorde: " + best + ".</span>");
    V.beep(win ? 1046 : 160, 0.25, win ? "sine" : "sawtooth", 0.06);
  }
  cv.addEventListener("pointermove", function(e){
    var r = cv.getBoundingClientRect();
    S.px = Math.max(0, Math.min(360 - S.pw, (e.clientX - r.left) * (360 / r.width) - S.pw / 2));
  });
  window.__v33actions.bk = function(b){ S.px = Math.max(0, Math.min(360 - S.pw, S.px + (b.getAttribute("data-d") === "left" ? -26 : 26))); };
  function loop(){
    if(S.dead || V.getAX() !== S || !cv.isConnected || !V.vidaOn()) return;
    var b = S.ball;
    b.x += b.vx; b.y += b.vy;
    if(b.x < 6){ b.x = 6; b.vx *= -1; } if(b.x > 354){ b.x = 354; b.vx *= -1; }
    if(b.y < 6){ b.y = 6; b.vy *= -1; }
    if(b.y > 292){
      S.lives--; syncHud(); V.beep(180, 0.2, "sawtooth", 0.05);
      if(S.lives <= 0){ draw(); end(false); return; }
      S.ball = { x: S.px + S.pw / 2, y: 240, vx: 2.4 + S.level * 0.35, vy: -(2.4 + S.level * 0.35) }; b = S.ball;
    }
    if(b.vy > 0 && b.y >= 268 && b.y <= 280 && b.x >= S.px && b.x <= S.px + S.pw){
      var rel = (b.x - (S.px + S.pw / 2)) / (S.pw / 2);
      var sp = Math.min(6.5, Math.hypot(b.vx, b.vy) + 0.06);
      var ang = rel * 1.05;
      b.vx = sp * Math.sin(ang); b.vy = -sp * Math.cos(ang); b.y = 267;
      V.beep(520, 0.05);
    }
    for(var i = 0; i < S.bricks.length; i++){
      var br = S.bricks[i];
      if(br.hp > 0 && b.x > br.x && b.x < br.x + br.w && b.y > br.y && b.y < br.y + br.h){
        br.hp--; S.score += 10; b.vy *= -1; syncHud(); V.beep(760, 0.05);
        if(S.bricks.every(function(x){ return x.hp <= 0; })){
          S.score += 150; S.level++; syncHud();
          V.endMsg("bkMsg", '<span style="color:#f2d06b">Fase limpa! +150 · fase ' + S.level + "</span>");
          buildLevel();
        }
        break;
      }
    }
    draw();
    S.raf = requestAnimationFrame(loop);
  }
  function draw(){
    ctx.fillStyle = "#141021"; ctx.fillRect(0, 0, 360, 300);
    ctx.fillStyle = "rgba(255,255,255,.5)";
    for(var i = 0; i < 26; i++){ ctx.fillRect((i * 67) % 360, (i * 41) % 120, 2, 2); }
    S.bricks.forEach(function(br){ if(br.hp > 0){ ctx.fillStyle = br.hp === 2 ? "#e8e8f2" : br.color; ctx.fillRect(br.x, br.y, br.w, br.h); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(br.x, br.y, br.w, 3); } });
    ctx.fillStyle = "#f2d06b"; ctx.fillRect(S.px, 272, S.pw, 9);
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(S.ball.x, S.ball.y, 6, 0, 6.29); ctx.fill();
  }
  draw(); S.raf = requestAnimationFrame(loop);
};

/* ---------------- TIRO AO ALVO DA FEIRA ---------------- */
V.START.target = function(){
  var st = V.stage(); if(!st) return;
  st.innerHTML = V.cab("TIRO AO ALVO DA FEIRA", "linear-gradient(90deg,#5e2129,#a33327)", "#ffb3a0",
    '<div class="arc-screen"><h4>TIRO AO ALVO DA FEIRA</h4><p style="color:#9fb6d8">45 segundos: toque nos alvos antes que sumam. Anel dourado +30 · alvo +10 · <b style="color:#ff9d9d">bomba −20</b> e quebra o combo. 5 acertos seguidos ligam o combo ×2.</p>'
    + V.hud('<span>Pontos: <b id="tgScore">0</b></span><span>Tempo: <b id="tgTime">45</b></span><span>Combo: <b id="tgCombo">×1</b></span><span>Recorde: <b>' + V.score("target") + '</b></span>')
    + '<canvas id="tgCv" class="v33-canvas" width="360" height="260" style="cursor:crosshair"></canvas>'
    + '<div class="v33-msg" id="tgMsg"></div></div>');
  var cv = document.getElementById("tgCv"); if(!cv) return;
  var ctx = cv.getContext("2d");
  var S = { type: "target", dead: false, raf: 0, score: 0, combo: 0, targets: [], startAt: 0, lastSpawn: 0, shake: 0 };
  V.setAX(S);
  function spawn(now){
    var kind = Math.random();
    S.targets.push({ x: 30 + Math.random() * 300, y: 30 + Math.random() * 200, r: 17 + Math.random() * 8, born: now, life: 950 + Math.random() * 350, kind: kind < 0.13 ? "gold" : (kind < 0.28 ? "bomb" : "norm") });
  }
  cv.addEventListener("pointerdown", function(e){
    if(S.dead) return;
    var r = cv.getBoundingClientRect();
    var x = (e.clientX - r.left) * (360 / r.width), y = (e.clientY - r.top) * (260 / r.height);
    var now = performance.now();
    for(var i = S.targets.length - 1; i >= 0; i--){
      var t = S.targets[i];
      if(Math.hypot(x - t.x, y - t.y) <= t.r){
        S.targets.splice(i, 1);
        if(t.kind === "bomb"){ S.score = Math.max(0, S.score - 20); S.combo = 0; S.shake = 8; V.beep(110, 0.2, "sawtooth", 0.07); }
        else {
          S.combo++;
          var mult = S.combo >= 5 ? 2 : 1;
          S.score += (t.kind === "gold" ? 30 : 10) * mult;
          V.beep(t.kind === "gold" ? 1180 : 760, 0.07);
        }
        syncHud(); return;
      }
    }
    S.combo = 0; syncHud();
  });
  function syncHud(){
    var a = document.getElementById("tgScore"); if(a) a.textContent = S.score;
    var c = document.getElementById("tgCombo"); if(c) c.textContent = "×" + (S.combo >= 5 ? 2 : 1) + " (" + S.combo + ")";
  }
  function loop(now){
    if(S.dead || V.getAX() !== S || !cv.isConnected || !V.vidaOn()) return;
    if(!S.startAt) S.startAt = now;
    var left = 45 - (now - S.startAt) / 1000;
    var te = document.getElementById("tgTime"); if(te) te.textContent = Math.max(0, Math.ceil(left));
    if(left <= 0){
      S.dead = true;
      var best = V.best("target", S.score);
      V.endMsg("tgMsg", '<span style="color:#b9f2c0">Tempo! ' + S.score + " pontos. Seu recorde: " + best + ".</span>");
      V.beep(1046, 0.2, "sine", 0.06); draw(now); return;
    }
    if(now - S.lastSpawn > 640){ S.lastSpawn = now; spawn(now); }
    S.targets = S.targets.filter(function(t){ return now - t.born < t.life; });
    draw(now);
    S.raf = requestAnimationFrame(loop);
  }
  function draw(now){
    ctx.save();
    if(S.shake > 0){ ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake); S.shake *= 0.8; }
    ctx.fillStyle = "#1d1420"; ctx.fillRect(-10, -10, 380, 280);
    ctx.fillStyle = "#2c1e33"; for(var i = 0; i < 6; i++) ctx.fillRect(i * 62, 0, 30, 260);
    S.targets.forEach(function(t){
      var p = (now - t.born) / t.life;
      var r = t.r * (p > 0.8 ? (1 - (p - 0.8) * 3) : 1);
      if(t.kind === "bomb"){
        ctx.fillStyle = "#14161c"; ctx.beginPath(); ctx.arc(t.x, t.y, r, 0, 6.29); ctx.fill();
        ctx.fillStyle = "#ff9d9d"; ctx.font = "bold " + Math.round(r) + "px serif"; ctx.textAlign = "center"; ctx.fillText("✸", t.x, t.y + r * 0.35);
      } else {
        var cols = t.kind === "gold" ? ["#f2d06b", "#fff3a0", "#b8860b"] : ["#e5484d", "#fff", "#31456b"];
        for(var k = 0; k < 3; k++){ ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.arc(t.x, t.y, r * (1 - k * 0.3), 0, 6.29); ctx.fill(); }
      }
    });
    ctx.restore();
  }
  S.raf = requestAnimationFrame(loop);
};

/* ---------------- COME-PONTOS DO VALE ---------------- */
var PAC_MAP = [
  "###############",
  "#......#......#",
  "#.##.#.#.#.##.#",
  "#o...#...#...o#",
  "##.#.##.##.#.##",
  "#....#...#....#",
  "#.##.#.###.#.##",
  "#......G......#",
  "#.##.#.###.#.##",
  "#....#.....#..#",
  "##.#.##.##.#.##",
  "#o...#.....#o.#",
  "###############"
];
V.START.pac = function(){
  var st = V.stage(); if(!st) return;
  st.innerHTML = V.cab("COME-PONTOS DO VALE", "linear-gradient(90deg,#8a6d00,#c9a227)", "#fff3a0",
    '<div class="arc-screen"><h4>COME-PONTOS DO VALE</h4><p style="color:#9fb6d8">Setas/WASD ou direcional. Coma todos os pontos das ruas; o super-ponto (◉ grande) deixa os Vigias vulneráveis por 6s (+200 cada). A fruta do mirante vale +100.</p>'
    + V.hud('<span>Pontos: <b id="pcScore">0</b></span><span>Fase: <b id="pcLevel">1</b></span><span>Vidas: <b id="pcLives">3</b></span><span>Recorde: <b>' + V.score("pac") + '</b></span>')
    + '<canvas id="pcCv" class="v33-canvas" width="360" height="312"></canvas>'
    + '<div class="v33-pad"><button type="button" data-v33="dir" data-d="left">◀</button><button type="button" data-v33="dir" data-d="up">▲</button><button type="button" data-v33="dir" data-d="down">▼</button><button type="button" data-v33="dir" data-d="right">▶</button></div>'
    + '<div class="v33-msg" id="pcMsg"></div></div>');
  var cv = document.getElementById("pcCv"); if(!cv) return;
  var ctx = cv.getContext("2d");
  var T = 24, W = 15, H = 13;
  var S = { type: "pac", dead: false, score: 0, level: 1, lives: 3, dots: {}, total: 0, fright: 0, fruit: null, fruitAt: 0, p: null, ghosts: [], want: {x:1,y:0} };
  V.setAX(S);
  function buildDots(){
    S.dots = {}; S.total = 0;
    for(var y = 0; y < H; y++) for(var x = 0; x < W; x++){
      var ch = PAC_MAP[y][x];
      if(ch === "." || ch === "o"){ S.dots[x + "," + y] = (ch === "o") ? 2 : 1; S.total++; }
    }
  }
  function resetPos(){
    S.p = { x: 7, y: 10, dir: {x:1,y:0} };
    S.ghosts = [ { x: 6, y: 7, dir: {x:1,y:0}, color: "#b06bb5" }, { x: 8, y: 7, dir: {x:-1,y:0}, color: "#5ec8d8" } ];
    S.fright = 0;
  }
  buildDots(); resetPos();
  function wall(x, y){ return PAC_MAP[y] && PAC_MAP[y][x] === "#"; }
  function syncHud(){
    var a = document.getElementById("pcScore"); if(a) a.textContent = S.score;
    var b = document.getElementById("pcLevel"); if(b) b.textContent = S.level;
    var c = document.getElementById("pcLives"); if(c) c.textContent = S.lives;
  }
  function die(){
    S.lives--; syncHud(); V.beep(160, 0.3, "sawtooth", 0.06);
    if(S.lives <= 0){
      S.dead = true;
      var best = V.best("pac", S.score);
      V.endMsg("pcMsg", '<span style="color:#ffb3ba">Os Vigias te pegaram — ' + S.score + " pontos · fase " + S.level + ". Seu recorde: " + best + ".</span>");
      return;
    }
    V.endMsg("pcMsg", '<span style="color:#ffb3ba">Pego! Restam ' + S.lives + " vidas.</span>");
    resetPos();
  }
  V.tEvery(function(){
    if(S.dead || V.getAX() !== S || !cv.isConnected || !V.vidaOn()) return;
    if(S.want && !wall(S.p.x + S.want.x, S.p.y + S.want.y)) S.p.dir = S.want;
    if(!wall(S.p.x + S.p.dir.x, S.p.y + S.p.dir.y)){ S.p.x += S.p.dir.x; S.p.y += S.p.dir.y; }
    var key = S.p.x + "," + S.p.y;
    if(S.dots[key]){
      if(S.dots[key] === 2){ S.score += 50; S.fright = 24; V.beep(300, 0.15, "sine", 0.06); }
      else { S.score += 10; V.beep(880, 0.03, "square", 0.02); }
      delete S.dots[key]; S.total--; syncHud();
      if(S.total <= 0){
        S.level++; S.score += 200; buildDots(); resetPos(); syncHud();
        V.endMsg("pcMsg", '<span style="color:#f2d06b">Rua limpa! +200 · fase ' + S.level + " — os Vigias estão mais rápidos.</span>");
      }
    }
    if(S.fruit && S.p.x === S.fruit.x && S.p.y === S.fruit.y){ S.score += 100; S.fruit = null; syncHud(); V.beep(1180, 0.12); }
    if(!S.fruit && Math.random() < 0.02) S.fruit = { x: 7, y: 5, until: Date.now() + 5000 };
    if(S.fruit && Date.now() > S.fruit.until) S.fruit = null;
    draw();
  }, 135);
  V.tEvery(function(){
    if(S.dead || V.getAX() !== S || !cv.isConnected || !V.vidaOn()) return;
    if(S.fright > 0) S.fright--;
    S.ghosts.forEach(function(g){
      var opts = [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}].filter(function(d){ return !wall(g.x + d.x, g.y + d.y) && !(d.x === -g.dir.x && d.y === -g.dir.y); });
      if(!opts.length) opts = [{x:-g.dir.x, y:-g.dir.y}];
      var pick;
      if(S.fright > 0 || Math.random() < 0.35) pick = opts[Math.floor(Math.random() * opts.length)];
      else {
        opts.sort(function(a, b){ return (Math.abs(g.x + a.x - S.p.x) + Math.abs(g.y + a.y - S.p.y)) - (Math.abs(g.x + b.x - S.p.x) + Math.abs(g.y + b.y - S.p.y)); });
        pick = opts[0];
      }
      g.dir = pick; g.x += pick.x; g.y += pick.y;
      if(g.x === S.p.x && g.y === S.p.y){
        if(S.fright > 0){ S.score += 200; g.x = 7; g.y = 7; syncHud(); V.beep(1240, 0.12); }
        else die();
      }
    });
    draw();
  }, 190);
  function draw(){
    ctx.fillStyle = "#0a0a18"; ctx.fillRect(0, 0, 360, 312);
    for(var y = 0; y < H; y++) for(var x = 0; x < W; x++){
      if(PAC_MAP[y][x] === "#"){ ctx.fillStyle = "#274b9e"; ctx.fillRect(x * T + 2, y * T + 2, T - 4, T - 4); ctx.fillStyle = "#3a63b8"; ctx.fillRect(x * T + 2, y * T + 2, T - 4, 3); }
      var d = S.dots[x + "," + y];
      if(d){ ctx.fillStyle = d === 2 ? "#fff3a0" : "#f2d06b"; ctx.beginPath(); ctx.arc(x * T + T / 2, y * T + T / 2, d === 2 ? 6 : 2.6, 0, 6.29); ctx.fill(); }
    }
    if(S.fruit){ ctx.font = "15px serif"; ctx.textAlign = "center"; ctx.fillText("🍒", S.fruit.x * T + T / 2, S.fruit.y * T + T / 2 + 5); }
    ctx.fillStyle = "#ffe14d";
    ctx.beginPath();
    var a0 = 0.35 + S.p.dir.x * 0, mouth = 0.32 * (1 + Math.sin(Date.now() / 90) * 0.4);
    var base = Math.atan2(S.p.dir.y, S.p.dir.x);
    ctx.moveTo(S.p.x * T + T / 2, S.p.y * T + T / 2);
    ctx.arc(S.p.x * T + T / 2, S.p.y * T + T / 2, 9, base + mouth, base + 6.28 - mouth);
    ctx.closePath(); ctx.fill();
    S.ghosts.forEach(function(g){
      ctx.fillStyle = S.fright > 0 ? "#3a63ff" : g.color;
      ctx.beginPath(); ctx.arc(g.x * T + T / 2, g.y * T + T / 2 - 1, 9, 3.14, 0); ctx.fill();
      ctx.fillRect(g.x * T + T / 2 - 9, g.y * T + T / 2 - 1, 18, 9);
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(g.x * T + T / 2 - 3.5, g.y * T + T / 2 - 2, 2.6, 0, 6.29); ctx.arc(g.x * T + T / 2 + 3.5, g.y * T + T / 2 - 2, 2.6, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#14142c"; ctx.beginPath(); ctx.arc(g.x * T + T / 2 - 3.5, g.y * T + T / 2 - 2, 1.3, 0, 6.29); ctx.arc(g.x * T + T / 2 + 3.5, g.y * T + T / 2 - 2, 1.3, 0, 6.29); ctx.fill();
    });
  }
  draw();
};
document.addEventListener("keydown", function(e){
  var S = V.getAX(); if(!S || S.dead || !V.vidaOn()) return;
  var map = { ArrowUp: {x:0,y:-1}, w: {x:0,y:-1}, W: {x:0,y:-1}, ArrowDown: {x:0,y:1}, s: {x:0,y:1}, S: {x:0,y:1}, ArrowLeft: {x:-1,y:0}, a: {x:-1,y:0}, A: {x:-1,y:0}, ArrowRight: {x:1,y:0}, d: {x:1,y:0}, D: {x:1,y:0} };
  var d = map[e.key]; if(!d) return;
  if(S.type === "pac"){ S.want = d; e.preventDefault(); }
  if(S.type === "sapo"){ S.hop = d; e.preventDefault(); }
  if(S.type === "nave"){ if(d.x) S.shipX += d.x * 20; e.preventDefault(); }
  if(S.type === "heroi"){ if(d.x){ S.keys.x = d.x; S.keys.xAt = Date.now(); } if(d.y < 0) S.keys.jump = true; e.preventDefault(); }
});

/* ---------------- ESQUADRÃO ECO (nave) ---------------- */
V.START.nave = function(){
  var st = V.stage(); if(!st) return;
  st.innerHTML = V.cab("ESQUADRÃO ECO", "linear-gradient(90deg,#12275e,#274b9e)", "#a8c3f0",
    '<div class="arc-screen"><h4>ESQUADRÃO ECO</h4><p style="color:#9fb6d8">Setas ou ◀ ▶ movem a nave; o tiro é automático. Derrube a formação antes que ela desça até você — e desvie dos tiros de volta.</p>'
    + V.hud('<span>Pontos: <b id="nvScore">0</b></span><span>Onda: <b id="nvWave">1</b></span><span>Vidas: <b id="nvLives">3</b></span><span>Recorde: <b>' + V.score("nave") + '</b></span>')
    + '<canvas id="nvCv" class="v33-canvas" width="360" height="300"></canvas>'
    + '<div class="v33-pad"><button type="button" data-v33="dir" data-d="left">◀</button><button type="button" data-v33="dir" data-d="right">▶</button></div>'
    + '<div class="v33-msg" id="nvMsg"></div></div>');
  var cv = document.getElementById("nvCv"); if(!cv) return;
  var ctx = cv.getContext("2d");
  var S = { type: "nave", dead: false, raf: 0, score: 0, wave: 1, lives: 3, shipX: 168, shots: [], eshots: [], foes: [], fdir: 1, lastShot: 0, invuln: 0 };
  V.setAX(S);
  function buildWave(){
    S.foes = [];
    for(var r = 0; r < 4; r++) for(var c = 0; c < 6; c++) S.foes.push({ x: 42 + c * 48, y: 30 + r * 30, alive: true, hue: r });
    S.eshots = [];
  }
  buildWave();
  function syncHud(){
    var a = document.getElementById("nvScore"); if(a) a.textContent = S.score;
    var b = document.getElementById("nvWave"); if(b) b.textContent = S.wave;
    var c = document.getElementById("nvLives"); if(c) c.textContent = S.lives;
  }
  function endGame(){
    S.dead = true;
    var best = V.best("nave", S.score);
    V.endMsg("nvMsg", '<span style="color:#ffb3ba">A esquadrilha caiu — ' + S.score + " pontos · onda " + S.wave + ". Seu recorde: " + best + ".</span>");
    V.beep(150, 0.3, "sawtooth", 0.06);
  }
  var last = 0, fmove = 0;
  function loop(now){
    if(S.dead || V.getAX() !== S || !cv.isConnected || !V.vidaOn()) return;
    var dt = Math.min(32, now - (last || now)); last = now;
    S.shipX = Math.max(14, Math.min(346, S.shipX));
    if(now - S.lastShot > 240){ S.lastShot = now; S.shots.push({ x: S.shipX, y: 258 }); }
    S.shots.forEach(function(s){ s.y -= dt * 0.45; });
    S.shots = S.shots.filter(function(s){ return s.y > -8; });
    fmove += dt;
    var fstep = Math.max(280, 620 - S.wave * 45);
    if(fmove > fstep){
      fmove = 0;
      var dx = S.fdir * 9, edge = false;
      S.foes.forEach(function(f){ if(f.alive && (f.x + dx < 16 || f.x + dx > 344)) edge = true; });
      S.foes.forEach(function(f){ if(!f.alive) return; if(edge) f.y += 13; else f.x += dx; if(f.y > 238) { endGame(); } });
      if(edge) S.fdir *= -1;
      if(Math.random() < 0.55){
        var alive = S.foes.filter(function(f){ return f.alive; });
        if(alive.length){ var sh = alive[Math.floor(Math.random() * alive.length)]; S.eshots.push({ x: sh.x, y: sh.y + 12 }); }
      }
    }
    S.eshots.forEach(function(s){ s.y += dt * 0.16; });
    S.eshots = S.eshots.filter(function(s){ return s.y < 306; });
    S.shots.forEach(function(s){
      S.foes.forEach(function(f){
        if(f.alive && Math.abs(s.x - f.x) < 15 && Math.abs(s.y - f.y) < 11){ f.alive = false; s.y = -99; S.score += 20; syncHud(); V.beep(700, 0.05); }
      });
    });
    if(S.invuln > 0) S.invuln -= dt;
    S.eshots.forEach(function(s){
      if(Math.abs(s.x - S.shipX) < 13 && s.y > 246 && s.y < 272 && S.invuln <= 0){
        s.y = 999; S.lives--; syncHud(); S.invuln = 1200; V.beep(170, 0.2, "sawtooth", 0.06);
        if(S.lives <= 0) endGame();
      }
    });
    if(!S.dead && S.foes.every(function(f){ return !f.alive; })){
      S.wave++; S.score += 100; syncHud(); buildWave();
      V.endMsg("nvMsg", '<span style="color:#f2d06b">Onda limpa! +100 · onda ' + S.wave + "</span>");
    }
    draw();
    if(!S.dead) S.raf = requestAnimationFrame(loop);
  }
  function draw(){
    ctx.fillStyle = "#050914"; ctx.fillRect(0, 0, 360, 300);
    ctx.fillStyle = "rgba(255,255,255,.75)";
    for(var i = 0; i < 40; i++){ ctx.fillRect((i * 89) % 360, (i * 53 + (Date.now() / 30)) % 300, 1.6, 1.6); }
    var hues = ["#ff8a8a", "#f2d06b", "#a7f3c9", "#a8c3f0"];
    S.foes.forEach(function(f){
      if(!f.alive) return;
      ctx.fillStyle = hues[f.hue];
      ctx.beginPath(); ctx.moveTo(f.x - 13, f.y + 7); ctx.lineTo(f.x, f.y - 10); ctx.lineTo(f.x + 13, f.y + 7); ctx.lineTo(f.x + 5, f.y + 2); ctx.lineTo(f.x - 5, f.y + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#0a0f24"; ctx.beginPath(); ctx.arc(f.x, f.y - 1, 2.6, 0, 6.29); ctx.fill();
    });
    ctx.fillStyle = "#ffe14d"; S.shots.forEach(function(s){ ctx.fillRect(s.x - 1.5, s.y - 6, 3, 9); });
    ctx.fillStyle = "#ff9d9d"; S.eshots.forEach(function(s){ ctx.fillRect(s.x - 1.5, s.y, 3, 8); });
    if(!(S.invuln > 0 && Math.floor(Date.now() / 120) % 2 === 0)){
      ctx.fillStyle = "#8ef0ff";
      ctx.beginPath(); ctx.moveTo(S.shipX, 244); ctx.lineTo(S.shipX + 14, 270); ctx.lineTo(S.shipX + 5, 264); ctx.lineTo(S.shipX - 5, 264); ctx.lineTo(S.shipX - 14, 270); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ff7847"; ctx.beginPath(); ctx.arc(S.shipX, 268, 3 + Math.random() * 2, 0, 6.29); ctx.fill();
    }
  }
  draw(); S.raf = requestAnimationFrame(loop);
};
})();
