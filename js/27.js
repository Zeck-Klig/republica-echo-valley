/* ================= v33 · MECÂNICO+, ENTREGADOR+, CONFEITEIRO + MONTAGEM ARRASTAR-E-ENCAIXAR ================= */
(function(){
"use strict";
var V = window.__v33, qs = V.qs, qsa = V.qsa;
window.__v33actions = window.__v33actions || {};
var MECH_JOB = { id: "mecanico", name: "Mecânico", place: "Oficina do Tonho", diff: "Muito Alta", hours: 4, min: 5000, max: 16000 };
var DELIV_JOB = { id: "entregador", name: "Entregador", place: "Agência dos Correios", diff: "Média-Alta", hours: 3, min: 3000, max: 12500 };

/* ---------------- MECÂNICO — ferramentas certas, encaixe visual, tempo e falhas ---------------- */
var MECH_PARTS33 = [
  { n: "Vela de ignição", tool: "Chave de vela", svg: '<svg viewBox="0 0 48 48"><rect x="20" y="4" width="8" height="10" fill="#c9ccd4"/><rect x="15" y="14" width="18" height="12" fill="#8a8f98"/><path d="M24 26v8l-5 8" stroke="#f2d06b" stroke-width="3" fill="none"/></svg>' },
  { n: "Pistão", tool: "Torquímetro", svg: '<svg viewBox="0 0 48 48"><rect x="12" y="6" width="24" height="16" rx="3" fill="#b9bec9"/><line x1="12" y1="12" x2="36" y2="12" stroke="#7c828e" stroke-width="2"/><rect x="21" y="22" width="6" height="14" fill="#8a8f98"/><circle cx="24" cy="40" r="4" fill="#f2d06b"/></svg>' },
  { n: "Correia dentada", tool: "Chave inglesa", svg: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="none" stroke="#3a3f4a" stroke-width="7" stroke-dasharray="5 3"/><circle cx="24" cy="24" r="6" fill="#8a8f98"/></svg>' },
  { n: "Filtro de óleo", tool: "Chave de filtro", svg: '<svg viewBox="0 0 48 48"><rect x="14" y="10" width="20" height="28" rx="5" fill="#4f83cc"/><rect x="14" y="16" width="20" height="4" fill="#bfe3f2"/><rect x="19" y="4" width="10" height="7" fill="#8a8f98"/></svg>' },
  { n: "Bateria", tool: "Chave de boca 10", svg: '<svg viewBox="0 0 48 48"><rect x="7" y="14" width="34" height="24" rx="3" fill="#31456b"/><rect x="12" y="8" width="7" height="7" fill="#c9ccd4"/><rect x="29" y="8" width="7" height="7" fill="#c9ccd4"/><text x="14" y="33" font-size="14" fill="#fff">+</text><text x="29" y="33" font-size="14" fill="#fff">−</text></svg>' },
  { n: "Radiador", tool: "Alicate de mangueira", svg: '<svg viewBox="0 0 48 48"><rect x="8" y="8" width="32" height="32" rx="3" fill="#5ec8d8"/><path d="M16 8v32M24 8v32M32 8v32M8 16h32M8 24h32M8 32h32" stroke="#2a7a94" stroke-width="2"/></svg>' }
];
var MECH_TOOLS33 = ["Chave de vela", "Torquímetro", "Chave inglesa", "Chave de filtro", "Chave de boca 10", "Alicate de mangueira", "Martelo de borracha", "Fita isolante"];
V.JOBSTART.mecanico = function(){
  var st = document.getElementById("gameStage"); if(!st) return;
  var J = { job: MECH_JOB, ok: 0, err: 0, extra: "", dead: false, motors: 0, parts: 0, order: [], step: 0, toolSel: null, timeLeft: 90, timeTotal: 90 };
  V.setJ(J);
  function render(){
    st.innerHTML = '<div class="game-stage"><h4>⚙ Oficina do Tonho — turno de mecânico (bancada completa)</h4>'
      + '<p>O Tonho entrega a <strong>ordem de serviço</strong> de cada motor. Para cada peça: <strong>1)</strong> pegue a ferramenta certa na caixa, <strong>2)</strong> clique na peça para encaixá-la no bloco. Ferramenta ou peça errada = falha e −3s. Motor completo = +8s e próximo carro na fila.</p>'
      + '<div data-hud-wrap>' + V.jobHudHTML(90) + "</div>"
      + '<div class="order-card" data-mech-order></div>'
      + '<div class="shelf-tag">Caixa de ferramentas — pegue a ferramenta da peça atual</div><div class="v33-tools" data-mech-tools></div>'
      + '<div class="shelf-tag">Bloco do motor</div><div class="v33-engine" data-mech-engine></div>'
      + '<div class="shelf-tag">Bancada — peças</div><div class="v33-parts" data-mech-parts></div></div>';
    newMotor();
  }
  function newMotor(){
    J.order = V.shuffle([0, 1, 2, 3, 4, 5]);
    J.step = 0; J.toolSel = null;
    var oc = qs("[data-mech-order]", st);
    if(oc) oc.innerHTML = "<strong>Ordem de serviço — motor nº " + (J.motors + 1) + ":</strong>" + '<div class="recipe-chips">' + J.order.map(function(pi, i){ return '<span data-chip="' + i + '">' + (i + 1) + ". " + esc(MECH_PARTS33[pi].n) + "</span>"; }).join("") + "</div>";
    var tl = qs("[data-mech-tools]", st);
    if(tl) tl.innerHTML = V.shuffle(MECH_TOOLS33.slice()).map(function(t){ return '<button type="button" data-v33="tool" data-d="' + escA(t) + '">' + esc(t) + "</button>"; }).join("");
    var en = qs("[data-mech-engine]", st);
    if(en) en.innerHTML = J.order.map(function(pi, i){ return '<div class="v33-slot' + (i === 0 ? " next" : "") + '" data-mslot="' + i + '">encaixe ' + (i + 1) + "<br>" + esc(MECH_PARTS33[pi].n) + "</div>"; }).join("");
    var pt = qs("[data-mech-parts]", st);
    if(pt) pt.innerHTML = V.shuffle(MECH_PARTS33.map(function(p, i){ return i; })).map(function(pi){ return '<button type="button" class="v33-part" data-v33="part" data-d="' + pi + '">' + MECH_PARTS33[pi].svg + esc(MECH_PARTS33[pi].n) + "</button>"; }).join("");
    J.extra = "Peça atual: <b>" + MECH_PARTS33[J.order[0]].n + "</b> · ferramenta: <b>" + MECH_PARTS33[J.order[0]].tool + "</b>";
    V.jobHud();
  }
  J.mechNewMotor = newMotor;
  render();
  V.startTimedJob(MECH_JOB, 90, function(){
    V.finishJob(MECH_JOB, MECH_JOB.min + J.motors * 1100 + J.parts * 90 - J.err * 250, J.motors + " motores montados · " + J.parts + " peças encaixadas · " + J.err + " falhas");
  });
  window.__v33actions.tool = function(b){
    var J2 = V.getJ(); if(!J2 || J2.dead || J2.job.id !== "mecanico") return;
    J2.toolSel = b.getAttribute("data-d");
    qsa("[data-v33='tool']", st).forEach(function(x){ x.classList.toggle("sel", x === b); });
    V.beep(500, 0.04, "square", 0.02);
  };
  window.__v33actions.part = function(b){
    var J2 = V.getJ(); if(!J2 || J2.dead || J2.job.id !== "mecanico") return;
    var pi = +b.getAttribute("data-d");
    var want = J2.order[J2.step];
    if(pi !== want){
      J2.err++; J2.timeLeft = Math.max(0, J2.timeLeft - 3);
      J2.extra = "Peça errada! A ordem pede <b>" + MECH_PARTS33[want].n + "</b>. −3s";
      b.classList.add("v33-shake"); V.tLater(function(){ b.classList.remove("v33-shake"); }, 320);
      V.beep(160, 0.15, "sawtooth", 0.05); V.jobHud(); return;
    }
    if(J2.toolSel !== MECH_PARTS33[pi].tool){
      J2.err++; J2.timeLeft = Math.max(0, J2.timeLeft - 3);
      J2.extra = "Ferramenta errada para " + MECH_PARTS33[pi].n + " — o Tonho balança a cabeça. É a <b>" + MECH_PARTS33[pi].tool + "</b>. −3s";
      V.beep(160, 0.15, "sawtooth", 0.05); V.jobHud(); return;
    }
    var slot = qs('[data-mslot="' + J2.step + '"]', st);
    if(slot){ slot.classList.add("filled"); slot.classList.remove("next"); slot.innerHTML = MECH_PARTS33[pi].svg + esc(MECH_PARTS33[pi].n); }
    b.classList.add("used");
    var chips = qsa("[data-chip]", st); if(chips[J2.step]) chips[J2.step].classList.add("got");
    J2.step++; J2.parts++; J2.ok = J2.parts;
    V.beep(840, 0.07);
    if(J2.step >= J2.order.length){
      J2.motors++; J2.timeLeft += 8;
      J2.extra = "Motor pronto e ligando de primeira! +8s · próximo carro…";
      V.beep(660, 0.1); V.tLater(function(){ V.beep(990, 0.12); }, 100);
      V.jobHud();
      V.tLater(function(){ if(!J2.dead) J2.mechNewMotor(); }, 650);
    } else {
      var nxt = qs('[data-mslot="' + J2.step + '"]', st); if(nxt) nxt.classList.add("next");
      J2.extra = "Encaixou! Próxima: <b>" + MECH_PARTS33[J2.order[J2.step]].n + "</b> · ferramenta: <b>" + MECH_PARTS33[J2.order[J2.step]].tool + "</b>";
      V.jobHud();
    }
  };
};

/* ---------------- ENTREGADOR — mapa detalhado, trânsito, atalhos e prazos ---------------- */
var DELIV33 = {
  "Rua das Hortênsias, 12": [14, 22], "Rua das Hortênsias, 21": [24, 70],
  "Av. do Comércio, 300": [46, 28], "Travessa do Sino, 7": [58, 64],
  "Estrada do Mirante, 13": [85, 15], "Rua do Farol, 45": [90, 76],
  "Praça da Matriz, 3": [50, 50], "Rua dos Pinheiros, 88": [30, 86],
  "Av. das Palmeiras, 150": [68, 87], "Rua do Moinho, 9": [9, 50],
  "Beco do Relojoeiro, 4": [38, 11], "Rua Santa Cecília, 27": [77, 42]
};
V.JOBSTART.entregador = function(){
  var st = document.getElementById("gameStage"); if(!st) return;
  var J = { job: DELIV_JOB, ok: 0, err: 0, extra: "", dead: false, packs: [], delivered: 0, routePts: [[50, 96]], timeLeft: 60, timeTotal: 60, elapsed: 0 };
  V.setJ(J);
  st.innerHTML = '<div class="game-stage"><h4>✉ Correios de Echo Valley — turno de entregador (rotas vivas)</h4>'
    + '<p>Os pacotes aparecem no mapa com <strong>destino e prazo</strong> (a barrinha vermelha é o prazo de cada um). Entregue clicando no endereço. <strong>Trânsito</strong> (pin vermelho) prende você por −5s — a não ser que passe antes pelo <strong>atalho</strong> (botão amarelo ◈, +2s). A rota se desenha em curvas a cada entrega, e os prazos apertam com o tempo.</p>'
    + '<div data-hud-wrap>' + V.jobHudHTML(60) + "</div>"
    + '<div class="order-card" data-deliv-card></div>'
    + '<div class="scene city-map" data-deliv-map style="position:relative;height:320px;overflow:hidden">'
    + '<svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 100 100" preserveAspectRatio="none"><rect width="100" height="100" fill="#22331f"/><path d="M0 30 H100 M0 55 H100 M0 80 H100 M20 0 V100 M45 0 V100 M70 0 V100" stroke="#31456b" stroke-width="3.4"/><path d="M0 30 H100 M0 55 H100 M0 80 H100 M20 0 V100 M45 0 V100 M70 0 V100" stroke="#f4efdc" stroke-width="0.5" stroke-dasharray="3 3"/><path d="M88 0 C 84 30, 94 55, 88 100" stroke="#4f83cc" stroke-width="5" fill="none" opacity="0.8"/><circle cx="12" cy="90" r="7" fill="#2e6b46"/><circle cx="60" cy="8" r="6" fill="#2e6b46"/></svg>'
    + '<svg data-route-svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>'
    + '<div data-deliv-pins></div></div></div>';
  var addrs = Object.keys(DELIV33);
  function spawnPack(){
    var free = addrs.filter(function(a){ return !J.packs.some(function(p){ return p.addr === a; }); });
    if(!free.length) return;
    var addr = free[Math.floor(Math.random() * free.length)];
    var base = Math.max(8, 15 - Math.floor(J.delivered / 3));
    J.packs.push({ addr: addr, dl: J.elapsed + base, total: base, traffic: Math.random() < 0.3, cut: false, cutPos: null });
    var p = J.packs[J.packs.length - 1];
    if(p.traffic){
      var pos = DELIV33[addr];
      p.cutPos = [Math.max(4, Math.min(96, pos[0] + (Math.random() < 0.5 ? -11 : 11))), Math.max(6, Math.min(94, pos[1] + (Math.random() < 0.5 ? -12 : 12)))];
    }
  }
  function drawRoute(){
    var svg = qs("[data-route-svg]", st); if(!svg) return;
    var pts = J.routePts;
    if(pts.length < 2){ svg.innerHTML = ""; return; }
    var d = "M " + pts[0][0] + " " + pts[0][1];
    for(var i = 1; i < pts.length; i++){
      var p0 = pts[i - 1], p1 = pts[i];
      var mx = (p0[0] + p1[0]) / 2, my = Math.min(p0[1], p1[1]) - 6;
      d += " Q " + mx + " " + my + " " + p1[0] + " " + p1[1];
    }
    svg.innerHTML = '<path d="' + d + '" fill="none" stroke="#f2d06b" stroke-width="1.3" stroke-dasharray="3.4 2.2" stroke-linejoin="round"/>';
  }
  function render(){
    var pins = qs("[data-deliv-pins]", st); if(!pins) return;
    var h = '<span class="v33-pin done" style="left:50%;top:97%;position:absolute">✉ CORREIOS</span>';
    J.packs.forEach(function(p, i){
      var pos = DELIV33[p.addr];
      var left = Math.max(0, p.dl - J.elapsed);
      h += '<button type="button" class="v33-pin' + (p.traffic && !p.cut ? " traffic" : "") + '" data-v33="daddr" data-d="' + i + '" style="left:' + pos[0] + '%;top:' + pos[1] + '%">✉ ' + esc(p.addr)
        + "<small>" + (p.traffic && !p.cut ? "⚠ TRÂNSITO na rota" : "prazo " + Math.ceil(left) + "s") + '</small><span class="v33-dlbar"><i style="width:' + Math.max(0, left / p.total * 100) + '%"></i></span></button>';
      if(p.traffic && !p.cut && p.cutPos) h += '<button type="button" class="v33-cut" data-v33="cut" data-d="' + i + '" style="left:' + p.cutPos[0] + '%;top:' + p.cutPos[1] + '%" title="Atalho pelo beco">◈</button>';
    });
    pins.innerHTML = h;
    var card = qs("[data-deliv-card]", st);
    if(card) card.innerHTML = "<strong>Pacotes ativos: " + J.packs.length + "</strong> · entregues: " + J.delivered + " · a agência despacha mais pacotes conforme você entrega (até 4 ao mesmo tempo).";
    drawRoute();
  }
  J.delivRender = render;
  spawnPack(); spawnPack();
  render();
  V.startTimedJob(DELIV_JOB, 60, function(){
    V.finishJob(DELIV_JOB, DELIV_JOB.min + J.delivered * 260 - J.err * 160, J.delivered + " entregas concluídas · " + J.err + " problemas (prazos/trânsito)");
  });
  V.tEvery(function(){
    if(!J || J.dead) return;
    J.elapsed += 0.5;
    var expired = J.packs.filter(function(p){ return p.dl < J.elapsed; });
    if(expired.length){
      expired.forEach(function(p){
        J.err++;
        J.packs.splice(J.packs.indexOf(p), 1);
        spawnPack();
      });
      J.extra = "Um pacote passou do prazo e voltou para a agência! (" + expired.length + ")";
      V.beep(180, 0.15, "sawtooth", 0.05);
      V.jobHud();
    }
    render();
  }, 500);
  window.__v33actions.cut = function(b){
    var J2 = V.getJ(); if(!J2 || J2.dead || J2.job.id !== "entregador") return;
    var p = J2.packs[+b.getAttribute("data-d")]; if(!p || !p.traffic || p.cut) return;
    p.cut = true; J2.timeLeft += 2;
    J2.extra = "Atalho pelo beco — rota livre e +2s. Agora entregue em " + p.addr + ".";
    V.beep(920, 0.08); V.jobHud(); J2.delivRender();
  };
  window.__v33actions.daddr = function(b){
    var J2 = V.getJ(); if(!J2 || J2.dead || J2.job.id !== "entregador") return;
    var p = J2.packs[+b.getAttribute("data-d")]; if(!p) return;
    J2.packs.splice(J2.packs.indexOf(p), 1);
    if(p.traffic && !p.cut){
      J2.timeLeft = Math.max(0, J2.timeLeft - 5); J2.err++;
      J2.extra = "Você ficou preso no trânsito da " + p.addr + " (−5s). Da próxima, use o atalho ◈.";
      V.beep(200, 0.15, "sawtooth", 0.05);
    } else {
      J2.extra = "Entrega feita: " + p.addr + (p.traffic ? " (pelo atalho, limpo!)" : "") + ".";
      V.beep(880, 0.07);
    }
    J2.delivered++; J2.ok = J2.delivered;
    J2.routePts.push(DELIV33[p.addr]);
    var want = Math.min(4, 2 + Math.floor(J2.delivered / 4));
    while(J2.packs.length < want) spawnPack();
    V.jobHud(); J2.delivRender();
  };
};

/* ---------------- CONFEITEIRO — montar o bolo do pedido ---------------- */
var CAKE_STEPS = [
  { key: "massa", label: "1 · Massa", opts: ["Baunilha", "Chocolate", "Cenoura"], colors: { "Baunilha": "#f2dfa7", "Chocolate": "#6b3a1e", "Cenoura": "#e8975a" } },
  { key: "formato", label: "2 · Formato", opts: ["Redondo", "Quadrado", "Coração"] },
  { key: "cobertura", label: "3 · Cobertura", opts: ["Chocolate", "Morango", "Limão"], colors: { "Chocolate": "#4a2c14", "Morango": "#ef7d9b", "Limão": "#f7e463" } },
  { key: "enfeite", label: "4 · Enfeite", opts: ["Granulado", "Frutas", "Flores"], icons: { "Granulado": "✦ ✧ ✦", "Frutas": "🍓 🫐 🍒", "Flores": "✿ ❀ ✿" } }
];
var CAKE_CLIENTS = ["Dona Flor (a dona!)", "Seu Onofre", "Marina do correio", "Professor Anselmo", "Júlia da farmácia", "Tomás do terminal", "Uma noiva apressada", "O vigia noturno"];
V.JOBSTART.confeiteiro = function(){
  var job = V.CAKE_JOB;
  var st = document.getElementById("gameStage"); if(!st) return;
  var J = { job: job, ok: 0, err: 0, extra: "", dead: false, cakes: 0, cakeErr: 0, order: null, step: 0, built: {}, client: "", timeLeft: 75, timeTotal: 75 };
  V.setJ(J);
  function cakeSVG(){
    var b = J.built;
    var massa = b.massa ? CAKE_STEPS[0].colors[b.massa] : "#d8cfb8";
    var cob = b.cobertura ? CAKE_STEPS[2].colors[b.cobertura] : null;
    var shape = "";
    if(b.formato === "Quadrado") shape = '<rect x="55" y="70" width="110" height="62" rx="6" fill="' + massa + '"/>' + (cob ? '<rect x="55" y="70" width="110" height="20" rx="6" fill="' + cob + '"/>' : "");
    else if(b.formato === "Coração") shape = '<path d="M110 132 C 60 100 52 66 76 54 C 94 45 110 58 110 70 C 110 58 126 45 144 54 C 168 66 160 100 110 132Z" fill="' + massa + '"/>' + (cob ? '<path d="M110 96 C 84 78 76 62 88 56 C 100 50 110 60 110 68 C 110 60 120 50 132 56 C 144 62 136 78 110 96Z" fill="' + cob + '"/>' : "");
    else shape = '<ellipse cx="110" cy="126" rx="58" ry="14" fill="' + massa + '"/><rect x="52" y="72" width="116" height="52" fill="' + massa + '"/><ellipse cx="110" cy="72" rx="58" ry="14" fill="' + (cob || massa) + '"/>';
    var enf = b.enfeite ? '<text x="110" y="52" text-anchor="middle" font-size="17">' + CAKE_STEPS[3].icons[b.enfeite] + "</text>" : "";
    var candles = b.enfeite ? '<g stroke="#e5484d" stroke-width="3"><line x1="88" y1="58" x2="88" y2="42"/><line x1="110" y1="56" x2="110" y2="38"/><line x1="132" y1="58" x2="132" y2="42"/></g><g fill="#f2d06b"><circle cx="88" cy="39" r="3.4"/><circle cx="110" cy="35" r="3.4"/><circle cx="132" cy="39" r="3.4"/></g>' : "";
    return '<svg viewBox="0 0 220 150" style="width:230px;max-width:100%;display:block;margin:0 auto"><rect x="30" y="132" width="160" height="8" rx="4" fill="#b9a06a"/>' + shape + candles + enf + "</svg>";
  }
  function render(){
    st.innerHTML = '<div class="game-stage"><h4>✿ Confeitaria Doce Vale — turno de confeiteiro</h4>'
      + '<p>A encomenda chega no quadro: monte o bolo escolhendo <strong>massa → formato → cobertura → enfeite</strong>, exatamente como o cliente pediu, antes do tempo acabar. Bolo perfeito rende avaliação máxima.</p>'
      + '<div data-hud-wrap>' + V.jobHudHTML(75) + "</div>"
      + '<div class="order-card" data-cake-order></div>'
      + '<div style="background:linear-gradient(#2b1d33,#1d1424);border-radius:12px;padding:10px;margin-top:8px" data-cake-stage></div>'
      + '<div data-cake-opts></div></div>';
    newOrder();
  }
  function newOrder(){
    J.order = { massa: CAKE_STEPS[0].opts[Math.floor(Math.random() * 3)], formato: CAKE_STEPS[1].opts[Math.floor(Math.random() * 3)], cobertura: CAKE_STEPS[2].opts[Math.floor(Math.random() * 3)], enfeite: CAKE_STEPS[3].opts[Math.floor(Math.random() * 3)] };
    J.client = CAKE_CLIENTS[Math.floor(Math.random() * CAKE_CLIENTS.length)];
    J.step = 0; J.built = {}; J.cakeErr = 0;
    syncCake();
  }
  function syncCake(){
    var oc = qs("[data-cake-order]", st);
    if(oc) oc.innerHTML = "<strong>Encomenda — " + esc(J.client) + ":</strong>" + '<div class="recipe-chips">'
      + CAKE_STEPS.map(function(s, i){ return '<span data-chip="' + i + '" class="' + (i < J.step ? "got" : "") + '">' + s.label + ": <b>" + esc(J.order[s.key]) + "</b></span>"; }).join("") + "</div>"
      + "<p style='margin:0'>Etapa atual: <strong>" + (J.step < 4 ? CAKE_STEPS[J.step].label + " — escolha " + esc(J.order[CAKE_STEPS[J.step].key]) : "pronto!") + "</strong></p>";
    var cs = qs("[data-cake-stage]", st); if(cs) cs.innerHTML = cakeSVG();
    var op = qs("[data-cake-opts]", st);
    if(op && J.step < 4){
      var sDef = CAKE_STEPS[J.step];
      op.innerHTML = '<div class="shelf-tag">' + sDef.label + '</div><div class="v33-cakeopts">' + V.shuffle(sDef.opts.slice()).map(function(o){ return '<button type="button" data-v33="cake" data-d="' + escA(o) + '">' + esc(o) + "</button>"; }).join("") + "</div>";
    } else if(op) op.innerHTML = "";
    V.jobHud();
  }
  J.cakeSync = syncCake; J.cakeNew = newOrder;
  render();
  V.startTimedJob(job, 75, function(){
    V.finishJob(job, job.min + J.cakes * 850 - J.err * 220, J.cakes + " bolos entregues · " + J.err + " erros de montagem");
  });
  window.__v33actions.cake = function(b){
    var J2 = V.getJ(); if(!J2 || J2.dead || J2.job.id !== "confeiteiro") return;
    var sDef = CAKE_STEPS[J2.step]; if(!sDef) return;
    var val = b.getAttribute("data-d");
    if(val !== J2.order[sDef.key]){
      J2.err++; J2.cakeErr++;
      J2.extra = "Não é isso que o cliente pediu! A encomenda quer <b>" + esc(J2.order[sDef.key]) + "</b> nesta etapa.";
      b.classList.add("v33-shake"); V.tLater(function(){ b.classList.remove("v33-shake"); }, 320);
      V.beep(170, 0.14, "sawtooth", 0.05); V.jobHud(); return;
    }
    J2.built[sDef.key] = val; J2.step++;
    V.beep(760 + J2.step * 90, 0.07);
    if(J2.step >= 4){
      J2.cakes++; J2.ok = J2.cakes;
      J2.extra = J2.cakeErr === 0 ? "Bolo perfeito — " + J2.client + " deu 5 estrelas! ★★★★★" : "Bolo entregue (" + J2.cakeErr + " erro(s) no caminho). Próxima encomenda…";
      V.beep(1046, 0.12, "sine", 0.05);
      J2.cakeSync();
      V.tLater(function(){ if(!J2.dead) J2.cakeNew(); }, 900);
    } else J2.cakeSync();
  };
};

/* ---------------- MONTAGEM GAMBIARRA — arrastar e encaixar ---------------- */
var RECIPES33 = [
  { n: "Whogerímetro Gambiarra", need: ["Rádio de válvulas velho", "Fio de cobre (rolo)", "Pilhas grandes (par)"], d: "Aponta a direção geral da Frequência num raio de poucos metros, com a agulha tremendo do jeito certo.", risk: "Apita também para geladeiras e micro-ondas. Leitura falsa em 1 de cada 3 usos." },
  { n: "Sintonizador Serafim Gambiarra", need: ["Antena de telhado", "Cristal de quartzo", "Válvula termiônica"], d: "Sintoniza a Frequência Primeira por alguns segundos de cada vez.", risk: "Descalibra sozinho e pode sintonizar 'de volta': quem usa ouve o próprio nome, dito por ninguém." },
  { n: "Anemógrafo Escuro Gambiarra", need: ["Ímã de alto-falante", "Bobina de cobre", "Placa de circuito de TV"], d: "Mede as rajadas do Vento Escuro e registra a direção num rolo de papel.", risk: "A agulha trava no vermelho de vez em quando — sem motivo, ou com motivo." },
  { n: "Umbroscópio Gambiarra", need: ["Vidro de conserva grande", "Fita isolante", "Fio de cobre (rolo)", "Pilhas grandes (par)"], d: "Uma lente de sombras: por ela, o Passo Fantasma aparece por alguns segundos.", risk: "O vidro trinca um pouco a cada uso. Quando quebrar de vez, não olhe pelo caco." },
  { n: "Mini-Ressuscitador Gambiarra", need: ["Sucata de motor", "Válvula termiônica", "Bobina de cobre"], d: "Reinicia baterias mortas, relógios parados e plantas murchas — às vezes.", risk: "NÃO usar em gente nem em animais. O Zé não assina nada sobre isso." }
];
var ALL_COMPS33 = ["Vidro de conserva grande", "Fita isolante", "Pilhas grandes (par)", "Fio de cobre (rolo)", "Ímã de alto-falante", "Placa de circuito de TV", "Válvula termiônica", "Bobina de cobre", "Antena de telhado", "Cristal de quartzo", "Sucata de motor", "Rádio de válvulas velho"];
function invCount33(user, nome){ var f = (typeof whgFichaOf === "function") ? whgFichaOf(user) : null; if(!f || !f.inventario) return 0; var q = 0; f.inventario.forEach(function(it){ if(it.nome === nome) q += (it.qtd || 1); }); return q; }
function invAdd33(user, nome, desc){
  if(!whgFichaOf(user)) whgSaveFicha(user, { inventario: [], vals: {} });
  invMutate(user, function(fc){ var found = null; fc.inventario.forEach(function(it){ if(it.nome === nome) found = it; }); if(found) found.qtd = (found.qtd || 1) + 1; else fc.inventario.push({ nome: nome, qtd: 1, desc: desc || "", peso: "" }); });
}
function invConsume33(user, nome, qtd){
  invMutate(user, function(fc){ for(var i = fc.inventario.length - 1; i >= 0 && qtd > 0; i--){ if(fc.inventario[i].nome === nome){ var take = Math.min(qtd, fc.inventario[i].qtd || 1); fc.inventario[i].qtd -= take; qtd -= take; if(fc.inventario[i].qtd <= 0) fc.inventario.splice(i, 1); } } });
}
function openCraftGame(idx){
  var r = RECIPES33[idx]; if(!r) return;
  var u = V.user(); if(u === "visitante") return;
  var missing = r.need.filter(function(k){ return invCount33(u, k) < 1; });
  if(missing.length){
    var sm = document.getElementById("shopMsg");
    if(sm){ sm.textContent = "Faltam componentes no seu inventário para montar " + r.n + ": " + missing.join(", ") + "."; sm.className = "v32-msg err"; }
    return;
  }
  var old = document.getElementById("v33CraftOverlay"); if(old) old.remove();
  var decoys = V.shuffle(ALL_COMPS33.filter(function(c){ return r.need.indexOf(c) < 0; })).slice(0, 2);
  var chips = V.shuffle(r.need.concat(decoys));
  var placed = {};
  var ov = document.createElement("div");
  ov.className = "v33-overlay"; ov.id = "v33CraftOverlay";
  ov.innerHTML = '<div class="v33-craftbox"><h3 style="margin-top:0">🔧 Bancada do Ferro-Velho — montar: ' + esc(r.n) + "</h3>"
    + "<p>Arraste cada componente para o encaixe certo do molde (ou toque no componente e depois no encaixe). Componente errado não entra — e o Zé está olhando. Quando todos estiverem no lugar, o botão de montar acende.</p>"
    + '<div class="v33-mold">' + r.need.map(function(k, i){ return '<div class="v33-mslot" role="button" tabindex="0" aria-label="Encaixe para ' + escA(k) + '" data-mslot="' + i + '" data-want="' + escA(k) + '"><span style="font-size:1.5rem;opacity:.55">⚙</span><br>Encaixe: <b>' + esc(k) + '</b><span data-placed></span></div>'; }).join("") + "</div>"
    + '<div class="shelf-tag" style="color:#7a5b21">Componentes na bancada</div><div class="v33-tray">'
    + chips.map(function(c){ return '<span class="v33-chipitem" role="button" tabindex="0" aria-label="Componente ' + escA(c) + '" draggable="true" data-chipitem="' + escA(c) + '">' + esc(c) + "</span>"; }).join("") + "</div>"
    + '<p id="craftMsg" style="min-height:1.3em;font-family:var(--mono);font-size:.86rem"></p>'
    + '<p><button type="button" class="v32-btn gold" id="craftGo" disabled>Montar ferramenta</button> '
    + '<button type="button" class="v32-btn ghost" id="craftClose" style="color:#26331f;border-color:#26331f">Desistir</button></p></div>';
  document.body.appendChild(ov);
  var selChip = null;
  function msg(t, ok){ var m = document.getElementById("craftMsg"); if(m){ m.textContent = t; m.style.color = ok ? "#2e6b46" : "#7c1626"; } }
  function tryPlace(chipEl, slotEl){
    var want = slotEl.getAttribute("data-want");
    var name = chipEl.getAttribute("data-chipitem");
    if(placed[want]) return;
    if(name !== want){
      slotEl.classList.add("v33-shake"); chipEl.classList.add("v33-shake");
      setTimeout(function(){ slotEl.classList.remove("v33-shake"); chipEl.classList.remove("v33-shake"); }, 320);
      msg("Esse componente não encaixa aí — o Zé balança a cabeça.", false);
      V.beep(170, 0.14, "sawtooth", 0.05);
      return;
    }
    placed[want] = true;
    slotEl.classList.add("ok", "v33-glow");
    var pl = slotEl.querySelector("[data-placed]"); if(pl) pl.innerHTML = "<br><b>✔ " + esc(name) + "</b>";
    chipEl.classList.add("placed");
    msg("Encaixou! Um brilho estranho corre pelo molde…", true);
    V.beep(920, 0.09, "sine", 0.05); setTimeout(function(){ V.beep(1240, 0.09, "sine", 0.04); }, 90);
    if(Object.keys(placed).length >= r.need.length){
      var go = document.getElementById("craftGo");
      if(go){ go.disabled = false; go.classList.add("v33-glow"); }
      msg("Todos os componentes no lugar. Pode montar!", true);
    }
  }
  qsa("[data-chipitem]", ov).forEach(function(ch){
    ch.addEventListener("click", function(){
      if(selChip) selChip.classList.remove("sel");
      selChip = ch; ch.classList.add("sel");
    });
    ch.addEventListener("dragstart", function(e){ e.dataTransfer.setData("text/plain", ch.getAttribute("data-chipitem")); selChip = ch; });
  });
  qsa("[data-mslot]", ov).forEach(function(sl){
    sl.addEventListener("click", function(){
      if(!selChip) { msg("Escolha um componente da bancada primeiro.", false); return; }
      tryPlace(selChip, sl);
    });
    sl.addEventListener("dragover", function(e){ e.preventDefault(); sl.classList.add("over"); });
    sl.addEventListener("dragleave", function(){ sl.classList.remove("over"); });
    sl.addEventListener("drop", function(e){
      e.preventDefault(); sl.classList.remove("over");
      var name = e.dataTransfer.getData("text/plain");
      var ch = qs('[data-chipitem="' + name.replace(/"/g, "") + '"]', ov);
      if(ch) tryPlace(ch, sl);
    });
  });
  ov.addEventListener("keydown", function(e){
    if(e.key !== "Enter" && e.key !== " ") return;
    var t = e.target;
    if(t && (t.hasAttribute("data-chipitem") || t.hasAttribute("data-mslot"))){ e.preventDefault(); t.click(); }
  });
  document.getElementById("craftClose").addEventListener("click", function(){ ov.remove(); });
  document.getElementById("craftGo").addEventListener("click", function(){
    r.need.forEach(function(k){ invConsume33(u, k, 1); });
    invAdd33(u, r.n, "Versão gambiarra · " + r.d + " Risco: " + r.risk);
    msg(r.n + " montada e guardada no inventário da sua ficha. Boa sorte — você vai precisar.", true);
    V.beep(1046, 0.15, "sine", 0.06);
    setTimeout(function(){
      ov.remove();
      var tab = qs('[data-vida-tab="gambiarras"]'); if(tab) tab.click();
      var sm2 = document.getElementById("shopMsg");
      if(sm2){ sm2.textContent = r.n + " montada na bancada e guardada no inventário da sua ficha."; sm2.className = "v32-msg ok"; }
    }, 1100);
  });
}
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var cf = t.closest("[data-craft]");
  if(cf){ e.stopPropagation(); e.preventDefault(); openCraftGame(+cf.getAttribute("data-craft")); }
}, true);
})();
