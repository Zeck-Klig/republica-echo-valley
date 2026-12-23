/* ================= v32 · TRABALHO, FLIPERAMA, MERCADO E GAMBIARRAS ================= */
(function(){
"use strict";
function qs(s, r){ return (r || document).querySelector(s); }
function qsa(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function meUser(){ return (typeof currentCitizen !== "undefined" && currentCitizen && currentCitizen.username) ? currentCitizen.username : null; }
function isMaster(u){ return u === "REMOVIDO"; }
function nowStamp(){ return (typeof todayBR === "function" ? todayBR() : "") + " · " + (typeof evNowTime === "function" ? evNowTime() : ""); }
function citizenName(u){ var c = (typeof findCitizen === "function") ? findCitizen(u) : null; return c ? c.name : u; }

/* ---------- locais novos da cidade ---------- */
if(typeof PLACES !== "undefined"){
  var newPlaces = [
    { id:"cafe-aroma", name:"Café Aroma do Vale", cat:"Comércio", icon:"♨", x:26, y:60, address:"Av. do Comércio, 210 — Distrito Comercial", hours:"Seg a sáb · 7h às 19h", desc:"Cafeteria pequena e sempre cheia, famosa pelo Capuccino 03:33 — que só é servido quando o relógio da parede marca uma hora qualquer, porque o relógio está parado há anos e ninguém quer consertar. Contrata baristas pela Carteira de Trabalho do portal." },
    { id:"oficina", name:"Oficina do Tonho — Mecânica Central", cat:"Comércio", icon:"⚙", x:72, y:84, address:"Rua dos Ferreiros, 58 — Distrito Industrial", hours:"Seg a sex · 8h às 18h", desc:"Oficina de bairro com cheiro de óleo e café passado. O Tonho jura que um motor, uma vez, ligou sozinho de madrugada tocando uma única nota. Contrata mecânicos pela Carteira de Trabalho do portal." },
    { id:"fliperama", name:"Fliperama Pixel Vale", cat:"Cultura", icon:"▣", x:52, y:22, address:"Praça do Comércio, 12 — Centro", hours:"Todos os dias · 10h às 22h", desc:"Fliperama retrô com máquinas dos anos 80 restauradas: cobrinha, memória e a vigília noturna. A máquina do fundo, desligada da tomada, aparece ligada em fotos antigas do lugar. Fichas e recordes ficam registrados no portal." },
    { id:"ferro-velho", name:"Ferro-Velho do Zé — Peças & Gambiarras", cat:"Comércio", icon:"♻", x:86, y:74, address:"Estrada Velha, km 2 — saída para o Alto", hours:"Seg a sáb · 8h às 17h", desc:"Montanhas de sucata organizada por um sistema que só o Zé entende. É aqui que se encontram as peças para montar as versões gambiarras das ferramentas de medição do vale — por sua conta e risco, como diz a placa na porta." }
  ];
  newPlaces.forEach(function(p){ var has = false; PLACES.forEach(function(x){ if(x.id === p.id) has = true; }); if(!has) PLACES.push(p); });
}
if(typeof PLACE_PLANS !== "undefined"){
  if(!PLACE_PLANS["cafe-aroma"]) PLACE_PLANS["cafe-aroma"] = { sheet:"Folha EV-CAF-01 · planta comercial conferida", rooms:[
    { name:"Salão", meta:"seis mesas e o relógio parado", desc:"Salão com seis mesas de madeira e o relógio de parede parado numa hora que a dona, Dona Cida, se recusa a revelar 'para não estragar a tradição'.", objects:[
      { label:"relógio parado", kind:"Anotação", title:"O relógio do café", body:"O relógio parou há anos. Dona Cida só diz: 'ele parou na hora certa. Se consertar, ele volta a andar — e a marcar a hora errada, como todos os outros relógios desta cidade.'" } ] },
    { name:"Balcão", meta:"onde os pedidos nascem", desc:"Balcão de fórmica verde com a máquina de espresso herdada do pai de Dona Cida e a lista de receitas pregada na parede.", objects:[] },
    { name:"Torrefação", meta:"fundos · cheiro de café torrado", desc:"Sala dos fundos onde o café é torrado toda terça. O cheiro chega a três quarteirões — e, dizem os vizinhos, acorda gente que não devia acordar.", objects:[] }
  ]};
  if(!PLACE_PLANS["oficina"]) PLACE_PLANS["oficina"] = { sheet:"Folha EV-OFC-02 · planta comercial conferida", rooms:[
    { name:"Box 1", meta:"elevador hidráulico", desc:"Box principal, com o elevador hidráulico e a bancada de peças em ordem de montagem — a ordem é sagrada para o Tonho.", objects:[] },
    { name:"Box 2", meta:"o carro que não sai", desc:"Box onde está, há onze anos, um carro azul aguardando 'uma peça que não fabricam mais'. O Tonho conversa com ele às sextas.", objects:[
      { label:"bilhete no para-brisa", kind:"Bilhete", title:"Bilhete no para-brisa", body:"Bilhete preso no limpador, renovado todo ano com a mesma frase e caligrafia nova:\n“ainda não. Ele ainda não está pronto para voltar.”" } ] },
    { name:"Escritório", meta:"café, papelada e um rádio", desc:"Escritório com a papelada da oficina e um rádio antigo que o Tonho mantém desligado 'porque já ouviu o suficiente'.", objects:[] }
  ]};
  if(!PLACE_PLANS["fliperama"]) PLACE_PLANS["fliperama"] = { sheet:"Folha EV-FLP-04 · planta comercial conferida", rooms:[
    { name:"Salão de Máquinas", meta:"cobrinha, memória e vigília", desc:"Salão com as máquinas retrô restauradas e o placar de recordes na parede — alguns nomes do placar ninguém na cidade reconhece.", objects:[] },
    { name:"Balcão de Fichas", meta:"troca de fichas e prêmios", desc:"Balcão onde se trocam fichas e se retiram prêmios. A gaveta de prêmios tem sempre um item a mais do que o inventário registra.", objects:[] },
    { name:"Sala dos Fundos", meta:"a máquina desligada", desc:"Sala dos fundos com a máquina mais antiga do fliperama, fora da tomada desde 1997. Em fotos antigas do salão, a tela dela aparece acesa — mostrando um jogo que não consta em catálogo nenhum.", objects:[
      { label:"ficha dourada no chão", kind:"Anotação", title:"A ficha dourada", body:"Encostada no rodapé da máquina desligada há uma ficha dourada, sem valor gravado. O dono do fliperama jura que já a jogou fora três vezes. Ela continua no mesmo lugar, virada para a mesma direção." } ] }
  ]};
  if(!PLACE_PLANS["ferro-velho"]) PLACE_PLANS["ferro-velho"] = { sheet:"Folha EV-FVZ-07 · levantamento do pátio", rooms:[
    { name:"Pátio de Sucata", meta:"organizado pelo sistema do Zé", desc:"Pátio com pilhas de motores, geladeiras e antenas, organizado por um sistema que só o Zé entende — e que, conferido duas vezes, nunca deu o mesmo resultado.", objects:[] },
    { name:"Galpão de Peças", meta:"prateleiras até o teto", desc:"Galpão com prateleiras de válvulas, bobinas, ímãs e placas de circuito, cada uma etiquetada à mão.", objects:[] },
    { name:"Bancada de Montagem", meta:"onde as gambiarras nascem", desc:"Bancada com ferro de solda, multímetro e a placa escrita à mão: 'montou, é seu. Funcionou, é milagre. Não processa.'", objects:[
      { label:"placa da bancada", kind:"Bilhete", title:"Regras da bancada", body:"Placa de madeira sobre a bancada, escrita pelo Zé:\n“1. Gambiarra não é defeito, é método. 2. Se apitar para a geladeira, não é a geladeira. 3. Quem montar, assina o termo. O termo sou eu olhando.”" } ] }
  ]};
}

/* ---------- página e navegação ---------- */
var vidaTab = "trabalho";
var vidaTimers = [];
function vidaEvery(fn, ms){ var id = setInterval(fn, ms); vidaTimers.push(id); return id; }
function vidaLater(fn, ms){ var id = setTimeout(fn, ms); vidaTimers.push(id); return id; }
function vidaClearTimers(){ vidaTimers.forEach(function(id){ clearInterval(id); clearTimeout(id); }); vidaTimers = []; if(G){ G.dead = true; G = null; } }
function ensureVidaPage(){
  if(document.getElementById("page-vida")) return;
  var sec = document.createElement("div");
  sec.className = "page hidden"; sec.id = "page-vida";
  sec.innerHTML = '<section class="content-page"><p class="eyebrow">Prefeitura de Echo Valley · Vida na cidade</p><h1>Trabalho, Lazer &amp; Compras</h1>'
    + '<p class="lead">Carteira de trabalho com turnos e holerites, o fliperama da Praça do Comércio, o mercado para encher a despensa e a loja de gambiarras do Ferro-Velho do Zé. Salários e compras passam pelo Banco do Vale; o que se compra e o que se monta vai para o inventário da sua ficha.</p>'
    + '<div class="vida-tabs" role="tablist">'
    + '<button type="button" data-vida-tab="trabalho">Carteira de Trabalho</button>'
    + '<button type="button" data-vida-tab="fliperama">Fliperama Pixel Vale</button>'
    + '<button type="button" data-vida-tab="mercado">Mercado</button>'
    + '<button type="button" data-vida-tab="gambiarras">Loja de Gambiarras</button>'
    + '</div><div id="vidaBody"></div></section>';
  var blog = document.getElementById("page-blog");
  if(blog && blog.parentNode) blog.parentNode.insertBefore(sec, blog.nextSibling);
  else { var app = document.getElementById("app"); if(app) app.appendChild(sec); }
}
function vidaEnsureNav(){
  ensureVidaPage();
  var blogBtn = document.querySelector('.portal-sidebar [data-page="blog"]') || document.querySelector('[data-page="blog"]');
  if(blogBtn && blogBtn.parentNode && !document.querySelector('.portal-sidebar [data-page="vida"]')){
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("data-page", "vida");
    b.textContent = "Trabalho, Lazer & Compras";
    b.addEventListener("click", function(){ navigateTo("vida"); });
    blogBtn.parentNode.insertBefore(b, blogBtn.nextSibling);
  }
  var tabs = document.getElementById("citizenTabs");
  if(tabs && !tabs.querySelector("[data-vida-tab-link]")){
    var tb = document.createElement("button");
    tb.type = "button"; tb.setAttribute("data-vida-tab-link", "1"); tb.textContent = "Trabalho & Lazer";
    tabs.appendChild(tb);
  }
}
setInterval(vidaEnsureNav, 1500);

/* ---------- banco e inventário (pontes) ---------- */
function v32Debit(user, amt, toName, desc){
  var s = bankStore();
  if(!isMaster(user)){
    if(s.bal[user] == null) s.bal[user] = 150000;
    if(s.bal[user] < amt) return false;
    s.bal[user] -= amt;
  }
  s.tx.unshift({ id:"tx-" + Date.now(), when: nowStamp(), from: user, to: toName, amt: amt, desc: desc, kind: "compra" });
  bankSave(s); return true;
}
function v32Credit(user, amt, desc){
  var s = bankStore();
  if(s.bal[user] == null) s.bal[user] = 150000;
  s.bal[user] += amt;
  s.tx.unshift({ id:"tx-" + Date.now(), when: nowStamp(), from: "REMOVIDO", to: user, amt: amt, desc: desc, kind: "salario" });
  bankSave(s);
}
function invAddItem(user, nome, desc){
  if(!whgFichaOf(user)) whgSaveFicha(user, { inventario: [], vals: {} });
  invMutate(user, function(fc){
    var found = null;
    fc.inventario.forEach(function(it){ if(it.nome === nome) found = it; });
    if(found) found.qtd = (found.qtd || 1) + 1;
    else fc.inventario.push({ nome: nome, qtd: 1, desc: desc || "", peso: "" });
  });
}
function invCount(user, nome){
  var f = whgFichaOf(user); if(!f || !f.inventario) return 0;
  var q = 0; f.inventario.forEach(function(it){ if(it.nome === nome) q += (it.qtd || 1); }); return q;
}
function invConsume(user, nome, qtd){
  invMutate(user, function(fc){
    for(var i = fc.inventario.length - 1; i >= 0 && qtd > 0; i--){
      if(fc.inventario[i].nome === nome){
        var take = Math.min(qtd, fc.inventario[i].qtd || 1);
        fc.inventario[i].qtd -= take; qtd -= take;
        if(fc.inventario[i].qtd <= 0) fc.inventario.splice(i, 1);
      }
    }
  });
}

/* ---------- pontes v35 (escopo compartilhado + mata-timers cruzado) ---------- */
window.__v32kill = function(){ vidaClearTimers(); vidaKillArcade(); };
window.__v32start = { snake: startSnake, memory: startMemory, night: startNight };
window.v32Debit = v32Debit; window.v32Credit = v32Credit;
window.invAddItem = invAddItem; window.invCount = invCount; window.invConsume = invConsume;

/* ---------- trabalhos ---------- */
var JOBS = [
  { id:"bibliotecario", name:"Bibliotecário / Arquivista", place:"Biblioteca Pública", placeId:"biblioteca", diff:"Baixa", hours:2, min:2000, max:9000, mech:"Fichas com códigos aparecem embaralhadas: toque nelas em ordem crescente do número, contra o relógio. Organização pura." },
  { id:"barista", name:"Barista", place:"Café Aroma do Vale", placeId:"cafe-aroma", diff:"Média", hours:2, min:2500, max:10000, mech:"Pedidos chegam com a receita da bebida. Toque nos ingredientes na ordem certa para montar cada café antes do tempo acabar." },
  { id:"entregador", name:"Entregador", place:"Agência dos Correios", placeId:"correios", diff:"Média-Alta", hours:3, min:3000, max:12500, mech:"A rota mostra os endereços na ordem de entrega. Toque nos endereços nessa ordem — cuidado com os números parecidos." },
  { id:"farmaceutico", name:"Farmacêutico", place:"Farmácia do Vale — Plantão 24h", placeId:"farmacia-vale", diff:"Alta", hours:3, min:4000, max:14500, mech:"A receita pede remédio, dose e quantidade exatos. Separe na prateleira sem errar: remédio certo na dose errada também é erro." },
  { id:"mecanico", name:"Mecânico", place:"Oficina do Tonho", placeId:"oficina", diff:"Muito Alta", hours:4, min:5000, max:16000, mech:"O motor 'pisca' a ordem das peças na bancada. Memorize e repita a sequência, que cresce a cada rodada. A mecânica mais difícil — e a que mais paga." }
];
function jobById(id){ for(var i = 0; i < JOBS.length; i++) if(JOBS[i].id === id) return JOBS[i]; return null; }
function jobsStore(){ return evGet("jobs_v32", {}); }
function jobsSave(s){ evSet("jobs_v32", s); }
function myJobsRec(create){
  var u = meUser(); if(!u) return null;
  var s = jobsStore();
  if(!s[u] && create){ s[u] = { current: null, shifts: [] }; jobsSave(s); }
  return s[u] || null;
}
function starsFor(perf){
  var n = Math.max(1, Math.min(5, Math.round(perf * 5)));
  var s = ""; for(var i = 0; i < 5; i++) s += (i < n ? "★" : "☆");
  return s;
}
function renderTrabalho(body){
  var u = meUser();
  var h = "";
  if(!u){
    h += '<div class="v32-card"><h3>Carteira de Trabalho — Echo Valley</h3><p>Para trabalhar na cidade, entre primeiro na <strong>Área do Cidadão</strong> com o seu login de morador ou player. É com ele que os turnos, as horas e os holerites ficam registrados no seu nome.</p><p><button type="button" class="v32-btn" data-nav="citizen">Ir para a Área do Cidadão</button></p></div>';
  }
  h += '<div class="v32-card"><h3>Trabalhos da cidade</h3><p>Cada trabalho tem um mini-game próprio: quanto mais difícil a mecânica, maior o pagamento. O turno registra horas e valor como <strong>holerite pendente</strong> — o salário <strong>não</strong> cai sozinho na conta. Quem paga é o mestre (conta REMOVIDO), enviando pelo Banco do Vale; só então o valor aparece no seu saldo.</p>'
    + '<div style="overflow-x:auto"><table class="v32-table"><thead><tr><th>Trabalho</th><th>Local</th><th>Dificuldade</th><th>Pagamento por turno</th><th>Mecânica</th><th></th></tr></thead><tbody>'
    + JOBS.map(function(j){
        return "<tr><td><strong>" + esc(j.name) + "</strong></td><td>" + esc(j.place) + "</td><td>" + esc(j.diff) + "</td><td>" + fmtBRL(j.min) + " a " + fmtBRL(j.max) + " · " + j.hours + "h</td><td>" + esc(j.mech) + "</td>"
          + '<td>' + (u ? '<button type="button" class="v32-btn gold" data-job-start="' + j.id + '">Trabalhar</button>' : '<span class="v32-pill">entre para trabalhar</span>') + "</td></tr>";
      }).join("")
    + "</tbody></table></div>"
    + '<div id="gameStage"></div></div>';
  if(u){
    var rec = myJobsRec(true);
    var pend = 0, paid = 0;
    rec.shifts.forEach(function(sh){ if(sh.status === "pago") paid += sh.pay; else pend += sh.pay; });
    var perfAvg = 0; if(rec.shifts.length){ var sum = 0; rec.shifts.forEach(function(sh){ sum += (sh.perf || 0); }); perfAvg = sum / rec.shifts.length; }
    h += '<div class="v32-card"><h3>Minha carteira de trabalho</h3>'
      + '<div class="kv"><span>Morador: <b>' + esc(citizenName(u)) + "</b> (" + esc(u) + ')</span>'
      + "<span>Emprego atual: <b>" + (rec.current ? esc(jobById(rec.current) ? jobById(rec.current).name : rec.current) : "sem emprego no momento") + "</b></span>"
      + (rec.shifts.length ? "<span>Avaliação: <b>" + starsFor(perfAvg) + "</b></span>" : "")
      + "<span>A receber: <b>" + fmtBRL(pend) + "</b></span><span>Já recebido: <b>" + fmtBRL(paid) + "</b></span></div>"
      + (rec.current ? '<p style="margin-top:10px"><button type="button" class="v32-btn ghost" data-job-quit="1">Pedir demissão do emprego atual</button></p>' : "")
      + "<h4>Histórico de turnos</h4>"
      + (rec.shifts.length ? '<div style="overflow-x:auto"><table class="v32-table"><thead><tr><th>Data</th><th>Trabalho</th><th>Horas</th><th>Desempenho</th><th>Valor</th><th>Situação</th></tr></thead><tbody>'
        + rec.shifts.slice().reverse().map(function(sh){
            return "<tr><td>" + esc(sh.when) + "</td><td>" + esc(sh.jobName) + "</td><td>" + sh.hours + "h</td><td>" + esc(sh.score) + "</td><td>" + fmtBRL(sh.pay) + "</td><td>"
              + (sh.status === "pago" ? '<span class="v32-pill paid">Pago · ' + esc(sh.paidWhen || "") + "</span>" : '<span class="v32-pill pend">Holerite pendente — aguardando o mestre</span>') + "</td></tr>";
          }).join("") + "</tbody></table></div>"
        : "<p>Nenhum turno registrado ainda. Escolha um trabalho acima e complete o mini-game para gerar o primeiro holerite.</p>")
      + "</div>";
    if(isMaster(u)){
      var all = jobsStore(); var rows = "";
      Object.keys(all).forEach(function(user){
        var r = all[user]; var p = 0, n = 0;
        r.shifts.forEach(function(sh){ if(sh.status !== "pago"){ p += sh.pay; n++; } });
        if(p > 0) rows += "<tr><td>" + esc(citizenName(user)) + " (" + esc(user) + ")</td><td>" + n + " turno(s)</td><td>" + fmtBRL(p) + '</td><td><button type="button" class="v32-btn gold" data-pay-salary="' + escA(user) + '">Pagar salário pelo Banco do Vale</button></td></tr>';
      });
      h += '<div class="v32-card"><h3>Holerites pendentes — pagamento do mestre</h3><p>Você é a conta mestre: ao pagar, o valor é <strong>criado</strong> e creditado na conta do morador pelo Banco do Vale (o seu saldo é infinito e não diminui), e os turnos são marcados como pagos.</p>'
        + (rows ? '<div style="overflow-x:auto"><table class="v32-table"><thead><tr><th>Morador</th><th>Turnos pendentes</th><th>Total a pagar</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>" : "<p>Nenhum holerite pendente no momento.</p>")
        + '<div class="v32-msg" id="salaryMsg"></div></div>';
    }
  }
  body.innerHTML = h;
}

/* ---------- mini-games dos trabalhos ---------- */
var G = null;
function stageEl(){ return document.getElementById("gameStage"); }
function hudHTML(g){
  return '<div class="game-hud"><span>Tempo: <b data-hud="time">' + g.timeLeft + 's</b></span><span>Acertos: <b data-hud="ok">' + g.ok + '</b></span><span>Erros: <b data-hud="err">' + g.err + '</b></span><span data-hud="extra">' + (g.extra || "") + "</span></div>"
    + '<div class="game-bar"><i data-hud="bar" style="width:100%"></i></div>';
}
function hudSync(){
  if(!G) return;
  var st = stageEl(); if(!st) return;
  var t = st.querySelector('[data-hud="time"]'); if(t) t.textContent = Math.max(0, Math.ceil(G.timeLeft)) + "s";
  var o = st.querySelector('[data-hud="ok"]'); if(o) o.textContent = G.ok;
  var e = st.querySelector('[data-hud="err"]'); if(e) e.textContent = G.err;
  var x = st.querySelector('[data-hud="extra"]'); if(x) x.innerHTML = G.extra || "";
  var b = st.querySelector('[data-hud="bar"]'); if(b && G.timeTotal) b.style.width = Math.max(0, (G.timeLeft / G.timeTotal) * 100) + "%";
}
function startTimedGame(job, seconds){
  G = { job: job, ok: 0, err: 0, timeLeft: seconds, timeTotal: seconds, dead: false, extra: "" };
  vidaEvery(function(){
    if(!G || G.dead) return;
    G.timeLeft -= 0.25; hudSync();
    if(G.timeLeft <= 0){ if(G.onTimeout) G.onTimeout(); else finishGame(); }
  }, 250);
}
function finishGame(result){
  if(!G || G.dead) return;
  G.dead = true;
  vidaClearTimersKeepG();
  var job = G.job;
  var raw = (result && typeof result.pay === "number") ? result.pay : job.min;
  var pay = Math.max(job.min, Math.min(job.max, Math.round(raw)));
  var perf = (pay - job.min) / Math.max(1, (job.max - job.min));
  var scoreLabel = (result && result.label) ? result.label : (G.ok + " acertos · " + G.err + " erros");
  G.finalPay = pay; G.finalPerf = perf; G.finalLabel = scoreLabel;
  var st = stageEl(); if(!st) return;
  st.innerHTML = '<div class="game-stage"><h4>Turno encerrado — ' + esc(job.name) + "</h4>"
    + "<p>Desempenho: <strong>" + esc(scoreLabel) + "</strong> · Avaliação do turno: <strong>" + starsFor(perf) + "</strong></p>"
    + "<p>Valor do turno (" + job.hours + "h): <strong>" + fmtBRL(pay) + "</strong>. Ao registrar, o valor vira um <strong>holerite pendente</strong> na sua carteira — o salário só entra na conta quando o mestre pagar pelo Banco do Vale.</p>"
    + '<p><button type="button" class="v32-btn gold" data-shift-register="1">Registrar turno na carteira</button> '
    + '<button type="button" class="v32-btn ghost" data-shift-discard="1" style="color:#f4efdc;border-color:#f4efdc">Descartar</button></p></div>';
}
function vidaClearTimersKeepG(){
  vidaTimers.forEach(function(id){ clearInterval(id); clearTimeout(id); }); vidaTimers = [];
}
function registerShift(){
  if(!G || !G.finalPay) return;
  var u = meUser(); if(!u) return;
  var s = jobsStore();
  if(!s[u]) s[u] = { current: null, shifts: [] };
  s[u].current = G.job.id;
  s[u].shifts.push({ id: "sh-" + Date.now(), job: G.job.id, jobName: G.job.name, when: nowStamp(), hours: G.job.hours, score: G.finalLabel, pay: G.finalPay, perf: G.finalPerf, status: "pendente" });
  jobsSave(s);
  G = null;
  vidaRender();
}

/* Barista */
var BARISTA_ING = ["Café", "Leite", "Chocolate", "Chantilly", "Gelo", "Mel", "Canela"];
var BARISTA_DRINKS = [
  { name: "Café do Vale", recipe: ["Café", "Café"] },
  { name: "Latte da Névoa", recipe: ["Café", "Leite", "Leite"] },
  { name: "Mocha do Mirante", recipe: ["Café", "Leite", "Chocolate"] },
  { name: "Capuccino 03:33", recipe: ["Café", "Leite", "Chantilly", "Canela"] },
  { name: "Gelado do Rio Echo", recipe: ["Café", "Gelo", "Mel"] },
  { name: "Doce da Colina", recipe: ["Leite", "Chocolate", "Chantilly", "Mel"] },
  { name: "Preto da Madrugada", recipe: ["Café", "Café", "Chocolate", "Gelo"] }
];
var BARISTA_CUST = [
  { name: "Seu Onofre", hair: "#5b6470" },
  { name: "Dona Cida", hair: "#7a4a2b" },
  { name: "Marina do correio", hair: "#26331f" },
  { name: "Professor Anselmo", hair: "#8a8f98" },
  { name: "Júlia da farmácia", hair: "#9e1b32" },
  { name: "Tomás do terminal", hair: "#31456b" }
];
var ING_STYLE = {
  "Café": { icon: "◉", color: "#4a2c14" },
  "Leite": { icon: "◐", color: "#efe3c2" },
  "Chocolate": { icon: "▦", color: "#6b3a1e" },
  "Chantilly": { icon: "☁", color: "#fff6e0" },
  "Gelo": { icon: "▱", color: "#bfe3f2" },
  "Mel": { icon: "⬡", color: "#e8a81c" },
  "Canela": { icon: "≋", color: "#a05a2c" }
};
function baristaCupSync(){
  var st = stageEl(); if(!st || !G || !G.order) return;
  var fill = st.querySelector("[data-cup-fill]");
  if(fill){
    var layerH = 100 / G.order.recipe.length;
    fill.innerHTML = G.order.recipe.slice(0, G.step).map(function(r){ return '<i style="height:' + layerH + '%;background:' + (ING_STYLE[r] ? ING_STYLE[r].color : "#888") + '"></i>'; }).join("");
  }
  var cap = st.querySelector("[data-cup-cap]");
  if(cap) cap.textContent = G.step + " de " + G.order.recipe.length + " ingredientes";
}
function baristaNextOrder(){
  if(!G || G.dead) return;
  var d = BARISTA_DRINKS[Math.floor(Math.random() * BARISTA_DRINKS.length)];
  G.order = d; G.step = 0; G.orderErr = 0; G.serving = false;
  var cust = BARISTA_CUST[Math.floor(Math.random() * BARISTA_CUST.length)];
  G.cust = cust;
  var st = stageEl(); if(!st) return;
  var face = st.querySelector("[data-cust-face]");
  if(face){ face.style.setProperty("--hair", cust.hair); face.classList.remove("happy", "mad"); }
  var nm = st.querySelector("[data-cust-name]"); if(nm) nm.textContent = cust.name;
  var card = st.querySelector("[data-order-card]");
  if(card){
    card.innerHTML = "<strong>“Um " + esc(d.name) + ", por favor.”</strong>"
      + '<div class="recipe-chips">' + d.recipe.map(function(r, i){ return '<span data-chip="' + i + '">' + esc(r) + "</span>"; }).join("") + "</div>"
      + "<p style='margin:0'>Monte na xícara <strong>na ordem da receita</strong>: toque nos ingredientes da bancada.</p>";
  }
  baristaCupSync();
}
function baristaServed(){
  G.serving = true;
  var st = stageEl(); if(!st) return;
  var stars = G.orderErr === 0 ? 5 : (G.orderErr === 1 ? 4 : 3);
  var face = st.querySelector("[data-cust-face]"); if(face) face.classList.add("happy");
  var card = st.querySelector("[data-order-card]");
  if(card) card.innerHTML = "<strong>" + esc(G.cust ? G.cust.name : "Cliente") + " provou e avaliou:</strong>"
    + '<div class="cust-stars">' + starsFor(stars / 5) + "</div>"
    + "<p style='margin:0'>" + (stars === 5 ? "“Perfeito. Igualzinho ao do cardápio.”" : stars === 4 ? "“Muito bom — quase lá.”" : "“Dá pra beber… mas anota a receita, viu?”") + "</p>";
  vidaLater(function(){ if(G && !G.dead) baristaNextOrder(); }, 1150);
}
function startBarista(job){
  var st = stageEl(); if(!st) return;
  st.innerHTML = '<div class="game-stage"><h4>☕ Balcão do Café Aroma do Vale — turno de barista</h4><p>O cliente pede no balcão e você monta a bebida na xícara, tocando nos ingredientes da bancada na ordem da receita. Tem vapor, tem pressa — e tem avaliação no fim de cada pedido.</p><div data-hud-wrap></div>'
    + '<div class="scene cafe-scene">'
    + '<div class="cafe-top"><div class="customer"><div class="cust-face" data-cust-face><i class="eyes"></i><i class="mouth"></i></div><span class="cust-name" data-cust-name>Cliente</span></div>'
    + '<div class="bubble" data-order-card></div></div>'
    + '<div class="counter-row"><div class="machine"><div class="m-top">AROMA · ESPRESSO</div><div class="m-body"><span class="m-dial"></span><span class="m-light"></span><span class="m-dial"></span></div><div class="m-spout"></div></div>'
    + '<div class="cup-zone"><div class="steam"><i></i><i></i><i></i></div><div class="cup"><div class="fill" data-cup-fill></div></div><span class="cup-cap" data-cup-cap>0 de 0 ingredientes</span></div>'
    + '<div class="counter-note">A xícara enche camada por camada, na cor de cada ingrediente. Erro na ordem azeda o humor do cliente — e o pagamento do turno.</div></div>'
    + '<div class="game-btns ing-station">'
    + BARISTA_ING.map(function(i){ var s = ING_STYLE[i] || { icon: "●" }; return '<button type="button" class="ing-jar" data-ing="' + escA(i) + '"><span class="ing-ic">' + s.icon + '</span>' + esc(i) + "</button>"; }).join("") + "</div></div></div>";
  st.querySelector("[data-hud-wrap]").innerHTML = hudHTML({ timeLeft: 45, ok: 0, err: 0, extra: "" });
  startTimedGame(job, 45);
  G.onTimeout = function(){ finishGame({ pay: job.min + G.ok * 500 - G.err * 300, label: G.ok + " bebidas prontas · " + G.err + " erros" }); };
  baristaNextOrder(); hudSync();
}

/* Entregador */
var DELIV_ADDR = ["Rua das Hortênsias, 12", "Rua das Hortênsias, 21", "Av. do Comércio, 300", "Travessa do Sino, 7", "Estrada do Mirante, 13", "Rua do Farol, 45", "Praça da Matriz, 3", "Rua dos Pinheiros, 88", "Av. das Palmeiras, 150", "Rua do Moinho, 9", "Beco do Relojoeiro, 4", "Rua Santa Cecília, 27"];
function shuffle(a){ for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
var DELIV_POS = {
  "Rua das Hortênsias, 12": [14, 22], "Rua das Hortênsias, 21": [24, 70],
  "Av. do Comércio, 300": [46, 28], "Travessa do Sino, 7": [58, 64],
  "Estrada do Mirante, 13": [85, 15], "Rua do Farol, 45": [90, 76],
  "Praça da Matriz, 3": [50, 50], "Rua dos Pinheiros, 88": [30, 86],
  "Av. das Palmeiras, 150": [68, 87], "Rua do Moinho, 9": [9, 50],
  "Beco do Relojoeiro, 4": [38, 11], "Rua Santa Cecília, 27": [77, 42]
};
function entregadorDrawRoute(){
  var st = stageEl(); if(!st || !G || !G.route) return;
  var svg = st.querySelector("[data-route-svg]");
  if(svg){
    var pts = G.route.slice(0, G.step + 1).map(function(a){ var p = DELIV_POS[a] || [50, 50]; return p[0] + "," + p[1]; }).join(" ");
    svg.innerHTML = G.step > 0 ? '<polyline points="' + pts + '" fill="none" stroke="#f2d06b" stroke-width="1.4" stroke-dasharray="4 2.5" stroke-linejoin="round"/>' : "";
  }
  qsa("[data-addr]", st).forEach(function(b){
    b.classList.toggle("next", b.getAttribute("data-addr") === G.route[G.step] && !b.classList.contains("done"));
  });
}
function entregadorNextRoute(){
  var pool = shuffle(DELIV_ADDR.slice());
  G.route = pool.slice(0, 5); G.step = 0;
  var st = stageEl(); if(!st) return;
  var card = st.querySelector("[data-order-card]");
  if(card){
    card.innerHTML = "<strong>Rota de entregas — nesta ordem:</strong>"
      + '<div class="recipe-chips">' + G.route.map(function(r, i){ return '<span data-chip="' + i + '">' + (i + 1) + ". " + esc(r) + "</span>"; }).join("") + "</div>"
      + "<p style='margin:0'>Siga a rota no mapa: entregue no endereço que está <strong>pulsando</strong>, na ordem. A linha da rota se desenha a cada entrega. Endereço errado: erro e −2s.</p>";
  }
  var grid = st.querySelector("[data-addr-grid]");
  if(grid){
    grid.innerHTML = '<svg class="route-svg" data-route-svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg>'
      + shuffle(G.route.slice()).map(function(a){
          var p = DELIV_POS[a] || [50, 50];
          return '<button type="button" class="map-pin" data-addr="' + escA(a) + '" style="left:' + p[0] + '%;top:' + p[1] + '%">✉ ' + esc(a) + "</button>";
        }).join("");
  }
  entregadorDrawRoute();
}
function startEntregador(job){
  var st = stageEl(); if(!st) return;
  st.innerHTML = '<div class="game-stage"><h4>✉ Rota dos Correios — turno de entregador</h4><p>Complete rotas de 5 entregas pelo mapa de Echo Valley, contra o relógio. Cada rota completa vale ponto.</p><div data-hud-wrap></div><div class="order-card" data-order-card></div><div class="scene city-map" data-addr-grid></div></div>';
  st.querySelector("[data-hud-wrap]").innerHTML = hudHTML({ timeLeft: 50, ok: 0, err: 0, extra: "" });
  startTimedGame(job, 50);
  G.routes = 0;
  G.onTimeout = function(){ finishGame({ pay: job.min + G.routes * 800 - G.err * 200, label: G.routes + " rotas completas · " + G.err + " erros" }); };
  entregadorNextRoute(); hudSync();
}

/* Bibliotecário */
var BIBLIO_COLORS = { EV: "#2e6b46", QB: "#31456b", WH: "#4b2a5e", MV: "#7c3a21" };
function biblioNextSet(){
  var prefs = ["EV", "QB", "WH", "MV"];
  var nums = {};
  G.codes = [];
  while(G.codes.length < 8){
    var n = 40 + Math.floor(Math.random() * 920);
    if(nums[n]) continue; nums[n] = 1;
    G.codes.push({ code: prefs[Math.floor(Math.random() * prefs.length)] + "-" + n, n: n });
  }
  G.sorted = G.codes.slice().sort(function(a, b){ return a.n - b.n; });
  G.step = 0;
  var st = stageEl(); if(!st) return;
  var grid = st.querySelector("[data-code-grid]");
  if(grid) grid.innerHTML = shuffle(G.codes.slice()).map(function(c){
    var pre = c.code.split("-")[0];
    return '<button type="button" class="book" data-code="' + escA(c.code) + '" style="background:' + (BIBLIO_COLORS[pre] || "#445") + '">' + esc(c.code) + "</button>";
  }).join("");
  var sorted = st.querySelector("[data-sorted-row]");
  if(sorted) sorted.innerHTML = "";
}
function biblioFx(code){
  var st = stageEl(); if(!st) return;
  var row = st.querySelector("[data-sorted-row]"); if(!row) return;
  var pre = code.split("-")[0];
  var s = document.createElement("span");
  s.className = "book mini"; s.style.background = BIBLIO_COLORS[pre] || "#445"; s.textContent = code;
  row.appendChild(s);
}
function startBibliotecario(job){
  var st = stageEl(); if(!st) return;
  st.innerHTML = '<div class="game-stage"><h4>▤ Arquivo da Biblioteca Pública — turno de arquivista</h4><p>Oito fichas por leva, encostadas na estante fora de ordem. Toque nos livros em <strong>ordem crescente do número</strong> (o número depois do traço) — cada acerto encaixa o livro na prateleira organizada.</p><div data-hud-wrap></div>'
    + '<div class="scene lib-scene"><div class="shelf-tag">Estante — fichas para organizar</div><div class="book-row" data-code-grid></div>'
    + '<div class="shelf-tag" style="margin-top:12px">Prateleira organizada</div><div class="book-row sorted" data-sorted-row></div></div></div>';
  st.querySelector("[data-hud-wrap]").innerHTML = hudHTML({ timeLeft: 40, ok: 0, err: 0, extra: "" });
  startTimedGame(job, 40);
  G.sets = 0;
  G.onTimeout = function(){ finishGame({ pay: job.min + G.sets * 700 - G.err * 150, label: G.sets + " levas arquivadas · " + G.err + " erros" }); };
  biblioNextSet(); hudSync();
}

/* Farmacêutico */
var PHARMA_MEDS = [
  { n: "Soro do Vale", doses: ["250mg", "500mg"] },
  { n: "Dipirona do Vale", doses: ["500mg", "1g"] },
  { n: "Chá de Hortelã Concentrado", doses: ["10ml", "20ml"] },
  { n: "Pomada de Calêndula", doses: ["30g", "60g"] },
  { n: "Xarope do Rio Echo", doses: ["100ml", "200ml"] },
  { n: "Comprimido Anti-Ruído", doses: ["5mg", "10mg"] }
];
function pharmaNextRx(){
  var m = PHARMA_MEDS[Math.floor(Math.random() * PHARMA_MEDS.length)];
  var dose = m.doses[Math.floor(Math.random() * m.doses.length)];
  var qty = 1 + Math.floor(Math.random() * 3);
  G.rx = { med: m.n, dose: dose, qty: qty, got: 0 };
  var shelf = [m.n + " " + dose];
  m.doses.forEach(function(d){ var s = m.n + " " + d; if(shelf.indexOf(s) < 0) shelf.push(s); });
  while(shelf.length < 8){
    var om = PHARMA_MEDS[Math.floor(Math.random() * PHARMA_MEDS.length)];
    var s2 = om.n + " " + om.doses[Math.floor(Math.random() * om.doses.length)];
    if(shelf.indexOf(s2) < 0) shelf.push(s2);
  }
  G.shelf = shuffle(shelf);
  var st = stageEl(); if(!st) return;
  var card = st.querySelector("[data-order-card]");
  if(card) card.innerHTML = '<div class="rx-head">℞ Receita médica — Farmácia do Vale · plantão</div><strong>Paciente aguardando no balcão</strong>'
    + "<p style='margin:4px 0 0;color:#26331f'>Medicamento: <strong>" + esc(m.n) + "</strong> · Dose: <strong>" + esc(dose) + "</strong> · Quantidade: <strong>" + qty + " caixa(s)</strong></p>"
    + '<div class="recipe-chips rx-chips"><span data-rx-got>Na bandeja: 0 de ' + qty + "</span></div>"
    + "<p style='margin:0;color:#26331f'>Toque no frasco <strong>exato</strong> da prateleira — remédio certo na dose errada também é erro.</p>";
  var grid = st.querySelector("[data-shelf-grid]");
  if(grid) grid.innerHTML = G.shelf.map(function(s){ return bottleHTML(s); }).join("");
  var tray = st.querySelector("[data-rx-tray]");
  if(tray) tray.innerHTML = '<span class="tray-tag">Bandeja do paciente</span>';
}
var PHARMA_COLORS = ["#f2c94c", "#7fd1ae", "#f2997a", "#a8c3f0", "#e3a6d8", "#d9e6a3"];
function bottleHTML(s){
  var idx = 0;
  PHARMA_MEDS.forEach(function(m, i){ if(s.indexOf(m.n) === 0) idx = i; });
  var parts = s.split(" "); var dose = parts.pop(); var name = parts.join(" ");
  return '<button type="button" class="bottle" data-med="' + escA(s) + '" style="--bc:' + PHARMA_COLORS[idx % PHARMA_COLORS.length] + '"><span class="b-name">' + esc(name) + '</span><span class="b-dose">' + esc(dose) + "</span></button>";
}
function pharmaFx(){
  var st = stageEl(); if(!st || !G || !G.rx) return;
  var tray = st.querySelector("[data-rx-tray]"); if(!tray) return;
  var idx = 0; PHARMA_MEDS.forEach(function(m, i){ if(m.n === G.rx.med) idx = i; });
  var s = document.createElement("span");
  s.className = "tray-bottle"; s.style.background = PHARMA_COLORS[idx % PHARMA_COLORS.length];
  tray.appendChild(s);
}
function startFarmaceutico(job){
  var st = stageEl(); if(!st) return;
  st.innerHTML = '<div class="game-stage"><h4>✚ Plantão da Farmácia do Vale — turno de farmacêutico</h4><p>A receita chega no balcão; separe os frascos certos da prateleira e monte a bandeja do paciente, na dose e na quantidade exatas.</p><div data-hud-wrap></div><div class="order-card rx-card" data-order-card></div>'
    + '<div class="scene pharma-scene"><div class="shelf-tag">Prateleira — frascos e caixas</div><div class="bottle-grid" data-shelf-grid></div><div class="rx-tray" data-rx-tray><span class="tray-tag">Bandeja do paciente</span></div></div></div>';
  st.querySelector("[data-hud-wrap]").innerHTML = hudHTML({ timeLeft: 50, ok: 0, err: 0, extra: "" });
  startTimedGame(job, 50);
  G.rxs = 0;
  G.onTimeout = function(){ finishGame({ pay: job.min + G.rxs * 700 - G.err * 400, label: G.rxs + " receitas separadas · " + G.err + " erros" }); };
  pharmaNextRx(); hudSync();
}

/* Mecânico (Simon) */
var MECH_PARTS = ["Vela de ignição", "Pistão", "Correia dentada", "Filtro de óleo", "Bateria", "Radiador"];
var MECH_ICONS = ["⚡", "▣", "◉", "▤", "▦", "▥"];
function mechPlaySeq(){
  G.input = false; G.step = 0;
  var st = stageEl(); if(!st) return;
  var btns = qsa("[data-part]", st);
  var slots = qsa("[data-slot]", st);
  slots.forEach(function(s){ s.classList.remove("filled"); s.textContent = "vazio"; });
  var i = 0;
  G.extra = "Observe a ordem das peças no motor…";
  hudSync();
  function lightNext(){
    if(!G || G.dead) return;
    if(i >= G.seq.length){ G.input = true; G.extra = "Sua vez: monte na mesma ordem (" + G.seq.length + " peças)."; hudSync(); return; }
    btns.forEach(function(b){ b.classList.remove("lit"); });
    slots.forEach(function(s){ s.classList.remove("lit"); });
    var idx = G.seq[i];
    if(btns[idx]) btns[idx].classList.add("lit");
    if(slots[idx]) slots[idx].classList.add("lit");
    i++;
    vidaLater(function(){ btns.forEach(function(b){ b.classList.remove("lit"); }); slots.forEach(function(s){ s.classList.remove("lit"); }); vidaLater(lightNext, 180); }, 520);
  }
  vidaLater(lightNext, 500);
}
function startMecanico(job){
  var st = stageEl(); if(!st) return;
  st.innerHTML = '<div class="game-stage"><h4>⚙ Bancada da Oficina do Tonho — turno de mecânico</h4><p>O motor pisca a ordem de montagem nas peças da bancada. Memorize, repita e veja cada peça encaixar no bloco do motor. A sequência cresce a cada rodada; 3 erros encerram o turno. Complete até 8 rodadas.</p><div data-hud-wrap></div>'
    + '<div class="scene bench-scene"><div class="shelf-tag">Bloco do motor — encaixe na ordem</div><div class="engine">'
    + MECH_PARTS.map(function(p, i){ return '<div class="eng-slot" data-slot="' + i + '">vazio</div>'; }).join("") + '</div>'
    + '<div class="shelf-tag">Bancada — peças</div><div class="game-btns parts-tray">'
    + MECH_PARTS.map(function(p, i){ return '<button type="button" class="part-btn" data-part="' + i + '"><span class="part-ic">' + MECH_ICONS[i] + '</span>' + esc(p) + "</button>"; }).join("") + "</div></div></div>";
  G = { job: job, ok: 0, err: 0, timeLeft: 0, timeTotal: 0, dead: false, extra: "", seq: [], rounds: 0, input: false, step: 0 };
  st.querySelector("[data-hud-wrap]").innerHTML = '<div class="game-hud"><span>Rodadas: <b data-hud="ok">0</b></span><span>Erros: <b data-hud="err">0</b></span><span data-hud="extra"></span></div>';
  G.seq = [Math.floor(Math.random() * 6), Math.floor(Math.random() * 6)];
  mechPlaySeq();
}
function mechEndCheck(){
  if(G.rounds >= 8){ finishGame({ pay: G.job.min + G.rounds * 600 - G.err * 500, label: G.rounds + " rodadas de montagem · " + G.err + " erros" }); return true; }
  if(G.err >= 3){ finishGame({ pay: G.job.min + G.rounds * 600 - G.err * 500, label: G.rounds + " rodadas de montagem · turno encerrado com " + G.err + " erros" }); return true; }
  return false;
}

/* ---------- fliperama ---------- */
var A = null;
function vidaKillArcade(){ if(A){ A.dead = true; A = null; } }
function arcStore(){ return evGet("arcade_v32", {}); }
function arcSave(s){ evSet("arcade_v32", s); }
function arcKey(){ return meUser() || "visitante"; }
function arcRec(){
  var k = arcKey(); var s = arcStore();
  if(!s[k]) s[k] = { fichas: 10, lastDay: "", scores: { snake: 0, memory: 0, reaction: 0 }, plays: 0 };
  var r = s[k];
  if(!r.scores) r.scores = { snake: 0, memory: 0, reaction: 0 };
  if(r.scores.night == null) r.scores.night = 0;
  var today = (typeof todayBR === "function") ? todayBR() : "";
  if(r.lastDay !== today){ r.fichas = Math.max(r.fichas || 0, 10); r.lastDay = today; }
  arcSave(s);
  return r;
}
function arcSpend(){
  if(isMaster(meUser())){ var s0 = arcStore(); var r0 = s0[arcKey()]; if(r0){ r0.plays = (r0.plays || 0) + 1; arcSave(s0); } return true; }
  var s = arcStore(); var r = s[arcKey()];
  if(!r || (r.fichas || 0) <= 0) return false;
  r.fichas--; r.plays = (r.plays || 0) + 1; arcSave(s); return true;
}
function arcBest(game, score){
  var s = arcStore(); var r = s[arcKey()]; if(!r) return 0;
  if(score > (r.scores[game] || 0)) r.scores[game] = score;
  arcSave(s);
  return r.scores[game];
}
function rankingHTML(){
  var s = arcStore(); var keys = Object.keys(s);
  if(!keys.length) return "<p>Nenhum recorde registrado ainda.</p>";
  return '<div style="overflow-x:auto"><table class="v32-table"><thead><tr><th>Jogador</th><th>Cobrinha do Vale</th><th>Memória das Cartas</th><th>Vigília Noturna</th></tr></thead><tbody>'
    + keys.map(function(k){ var r = s[k]; return "<tr><td>" + esc(k === "visitante" ? "Visitante" : citizenName(k)) + "</td><td>" + ((r.scores && r.scores.snake) || 0) + "</td><td>" + ((r.scores && r.scores.memory) || 0) + "</td><td>" + ((r.scores && r.scores.night) || 0) + "</td></tr>"; }).join("")
    + "</tbody></table></div>";
}
function renderFliperama(body){
  var rec = arcRec();
  var u = meUser();
  var games = [
    { id: "snake", name: "COBRINHA DO VALE", mq: "linear-gradient(90deg,#0e5a6d,#12809a)", glow: "#8ef0ff", d: "A cobrinha clássica em circuito fechado, num gabinete de 1986 com a tela curvada. Cada ponto dourado vale 10 — não bata nas paredes nem em você." },
    { id: "memory", name: "MEMÓRIA DAS CARTAS", mq: "linear-gradient(90deg,#4b2a5e,#7b3f9e)", glow: "#e3a6ff", d: "Seis pares escondidos com símbolos do vale, numa máquina de cartas com o CRT meio esverdeado de idade. Pontos por poucos movimentos e pouco tempo." },
    { id: "night", name: "VIGÍLIA NOTURNA", mq: "linear-gradient(90deg,#3a0d16,#7c1626)", glow: "#ff8a8a", d: "A máquina do fundo do salão — aquela que fica desligada da tomada. Seis horas de vigília por câmeras: feche a porta, cuide da energia e não deixe o Passo Fantasma entrar." }
  ];
  body.innerHTML = '<div class="v32-card"><h3>Fliperama Pixel Vale — Praça do Comércio</h3>'
    + "<p>Jogando como <strong>" + esc(u ? citizenName(u) : "visitante") + '</strong> · Fichas: <strong id="arcFichas">' + (isMaster(u) ? "∞" : rec.fichas) + "</strong> — cada jogo custa 1 ficha, e 10 fichas novas chegam todo dia" + (isMaster(u) ? " (conta mestre: fichas infinitas)" : "") + ". Os recordes ficam salvos no seu nome.</p>"
    + '<div class="v32-msg" id="arcMsg"></div>'
    + '<div class="arc-cabs">'
    + games.map(function(g){
        return '<div class="cab"><div class="cab-marquee" style="background:' + g.mq + '"><span class="neon" style="color:' + g.glow + '">' + esc(g.name) + '</span><span class="cab-lights"><i></i><i></i><i></i><i></i><i></i></span></div>'
          + '<div class="cab-view"><p>' + esc(g.d) + '</p></div>'
          + '<div class="cab-deck"><span class="joystick"><span class="base"></span></span><span class="deck-btns"><i class="db-r"></i><i class="db-y"></i><i class="db-b"></i></span><span class="coin-slot"><span class="slot"></span>FICHA</span></div>'
          + '<div class="cab-foot"><span class="ef">Seu recorde: ' + ((rec.scores && rec.scores[g.id]) || 0) + ' pontos</span><button type="button" class="v32-btn gold" data-arc-start="' + g.id + '">Jogar · 1 ficha</button></div></div>';
      }).join("")
    + '</div><div id="arcStage" style="margin-top:14px"></div></div>'
    + '<div class="v32-card"><h3>Recordes do fliperama</h3>' + rankingHTML() + "</div>";
}
function cabChrome(title, mq, glow, inner){
  return '<div class="cab-play"><div class="cab-marquee" style="background:' + mq + '"><span class="neon" style="color:' + glow + '">' + title + '</span><span class="cab-lights"><i></i><i></i><i></i><i></i><i></i></span></div>'
    + '<div class="crt">' + inner + '<div class="crt-glare"></div></div>'
    + '<div class="cab-deck"><span class="joystick"><span class="base"></span></span><span class="deck-btns"><i class="db-r"></i><i class="db-y"></i><i class="db-b"></i><i class="db-g"></i></span><span class="coin-slot"><span class="slot"></span>FICHA</span></div></div>';
}
function startSnake(){
  var st = document.getElementById("arcStage"); if(!st) return;
  st.innerHTML = cabChrome("COBRINHA DO VALE", "linear-gradient(90deg,#0e5a6d,#12809a)", "#8ef0ff",
    '<div class="arc-screen"><h4>COBRINHA DO VALE</h4><p style="color:#9fb6d8">Use as setas do teclado (ou WASD) e os botões abaixo. Coma os pontos dourados.</p><div class="game-hud"><span>Pontos: <b id="snakeScore">0</b></span></div>'
    + '<canvas id="snakeCv" width="320" height="320" style="background:#0e1430;border:2px solid #3b4a7a;border-radius:8px;display:block;margin:0 auto;max-width:100%"></canvas>'
    + '<div class="snake-pad"><button type="button" data-snake-dir="left">◀</button><button type="button" data-snake-dir="up">▲</button><button type="button" data-snake-dir="down">▼</button><button type="button" data-snake-dir="right">▶</button></div><div id="snakeMsg"></div></div>');
  var cv = document.getElementById("snakeCv"); if(!cv) return;
  var ctx = cv.getContext("2d");
  var N = 16, cell = 20;
  A = { type: "snake", dead: false, snake: [{x:8,y:8},{x:7,y:8},{x:6,y:8}], dir: {x:1,y:0}, nextDir: {x:1,y:0}, food: {x:12,y:8}, score: 0 };
  function draw(){
    ctx.fillStyle = "#0e1430"; ctx.fillRect(0, 0, 320, 320);
    ctx.fillStyle = "#f2d06b"; ctx.beginPath(); ctx.arc(A.food.x * cell + 10, A.food.y * cell + 10, 7, 0, 6.29); ctx.fill();
    A.snake.forEach(function(p, i){ ctx.fillStyle = i === 0 ? "#8ef0ff" : "#3f7fbf"; ctx.fillRect(p.x * cell + 2, p.y * cell + 2, cell - 4, cell - 4); });
  }
  function step(){
    if(!A || A.dead || A.type !== "snake") return;
    A.dir = A.nextDir;
    var head = { x: A.snake[0].x + A.dir.x, y: A.snake[0].y + A.dir.y };
    var dead = head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || A.snake.some(function(p){ return p.x === head.x && p.y === head.y; });
    if(dead){
      A.dead = true;
      var best = arcBest("snake", A.score);
      var m = document.getElementById("snakeMsg");
      if(m) m.innerHTML = '<p style="color:#ffb3ba;font-family:var(--mono);margin-top:10px">Fim de jogo — ' + A.score + " pontos. Seu recorde: " + best + ".</p>";
      return;
    }
    A.snake.unshift(head);
    if(head.x === A.food.x && head.y === A.food.y){
      A.score += 10;
      var sc = document.getElementById("snakeScore"); if(sc) sc.textContent = A.score;
      var tries = 0;
      do { A.food = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; tries++; } while(tries < 60 && A.snake.some(function(p){ return p.x === A.food.x && p.y === A.food.y; }));
    } else A.snake.pop();
    draw();
  }
  draw();
  vidaEvery(step, 140);
}
function startMemory(){
  var st = document.getElementById("arcStage"); if(!st) return;
  var syms = ["◉", "☾", "▲", "✚", "♪", "⌂"];
  var deck = shuffle(syms.concat(syms));
  A = { type: "memory", dead: false, deck: deck, matched: 0, moves: 0, lock: false, first: -1, secs: 0 };
  st.innerHTML = cabChrome("MEMÓRIA DAS CARTAS", "linear-gradient(90deg,#4b2a5e,#7b3f9e)", "#e3a6ff",
    '<div class="arc-screen"><h4>MEMÓRIA DAS CARTAS</h4><p style="color:#9fb6d8">Encontre os 6 pares. Menos movimentos e menos tempo valem mais pontos.</p><div class="game-hud"><span>Pares: <b id="memPairs">0/6</b></span><span>Movimentos: <b id="memMoves">0</b></span><span>Tempo: <b id="memTime">0s</b></span></div>'
    + '<div class="mem-grid">' + deck.map(function(s, i){ return '<button type="button" class="mem-card" data-mem="' + i + '">?</button>'; }).join("") + '</div><div id="memMsg"></div></div>');
  vidaEvery(function(){ if(A && !A.dead && A.type === "memory"){ A.secs++; var t = document.getElementById("memTime"); if(t) t.textContent = A.secs + "s"; } }, 1000);
}
/* Vigília Noturna — vigiar câmeras/porta e gerenciar energia até às 06h */
var NIGHT_CAMS = ["CAM 1 · PRAÇA DO COMÉRCIO", "CAM 2 · CORREDOR LESTE", "CAM 3 · PORTA DA SALA"];
function ngFigure(big){
  return '<div class="shadow-figure' + (big ? " big" : "") + '"><i class="sf-eyes"></i></div>';
}
function ngCamHTML(){
  var top = '<div class="cam-top"><span class="rec">● REC</span><span>' + NIGHT_CAMS[A.cam] + '</span><span>0' + A.hour + ':00</span></div>';
  if(A.energy <= 0) return top + '<div class="cam-dark">SEM ENERGIA — CÂMERAS CEGAS</div><div class="cam-static on"></div>';
  var scene = "";
  if(A.cam === 0) scene = '<div class="cam-set praca"><i class="lamp"></i><i class="bench"></i><i class="tree"></i></div>';
  else if(A.cam === 1) scene = '<div class="cam-set corredor"><i class="doorfar"></i></div>';
  else scene = '<div class="cam-set porta"><i class="doorframe"></i>' + (A.light ? '<i class="doorlight"></i>' : "") + "</div>";
  var fig = "";
  if(A.pos === A.cam){
    fig = (A.cam === 2 && !A.light) ? '<div class="shadow-figure dim"><i class="sf-eyes"></i></div>' : ngFigure(false);
  }
  return top + scene + fig + '<div class="cam-static" data-ng-static></div>';
}
function ngRenderCam(){
  var v = document.getElementById("ngCamView"); if(v) v.innerHTML = ngCamHTML();
}
function ngSync(){
  if(!A || A.type !== "night") return;
  var c = document.getElementById("ngClock"); if(c) c.textContent = "0" + A.hour + ":00";
  var e = document.getElementById("ngEnergy"); if(e) e.textContent = Math.max(0, Math.ceil(A.energy)) + "%";
  var b = document.getElementById("ngEnergyBar"); if(b) b.style.width = Math.max(0, A.energy) + "%";
  var d = document.getElementById("ngDoorBtn"); if(d){ d.textContent = A.door ? "Abrir porta" : "Fechar porta"; d.classList.toggle("on", A.door); }
  var l = document.getElementById("ngLightBtn"); if(l){ l.textContent = A.light ? "Apagar luz da porta" : "Luz da porta"; l.classList.toggle("on", A.light); }
  var ds = document.getElementById("ngDoorState"); if(ds) ds.textContent = "Porta: " + (A.door ? "FECHADA" : "aberta");
}
function ngMsg(t){
  var m = document.getElementById("ngMsg"); if(!m) return;
  m.innerHTML = t ? '<p style="color:#ffb3ba;font-family:var(--mono);margin-top:10px">' + t + "</p>" : "";
}
function ngStaticFlash(){
  var s = document.querySelector("[data-ng-static]"); if(!s) return;
  s.classList.add("on"); vidaLater(function(){ s.classList.remove("on"); }, 180);
}
function ngMove(){
  if(A.pos < 2){
    if(Math.random() < 0.68) A.pos++;
    ngRenderCam();
  } else if(A.door){
    A.pos = Math.random() < 0.5 ? 0 : 1;
    ngMsg("Um baque surdo na porta. O que quer que fosse, recuou — por enquanto.");
    ngRenderCam();
  } else { ngLose(); return; }
  ngSync();
}
function ngWin(){
  if(!A || A.dead) return;
  A.dead = true;
  var score = 600 + Math.round(A.energy) * 4;
  var best = arcBest("night", score);
  var v = document.getElementById("ngCamView");
  if(v) v.innerHTML = '<div class="cam-end win"><strong>06:00 — AMANHECEU</strong><p>Você sobreviveu à vigília com ' + Math.round(A.energy) + '% de energia sobrando.<br>' + score + ' pontos · seu recorde: ' + best + '.</p><p>A máquina desliga sozinha. Ela sempre desliga sozinha às 6h.</p></div>';
  ngMsg("");
}
function ngLose(){
  if(!A || A.dead) return;
  A.dead = true;
  var score = A.hour * 100 + Math.round(A.energy / 2);
  var best = arcBest("night", score);
  var v = document.getElementById("ngCamView");
  if(v) v.innerHTML = '<div class="cam-end lose">' + ngFigure(true) + '<strong>ELE ENTROU.</strong><p>Você aguentou até às 0' + A.hour + ':00.<br>' + score + ' pontos · seu recorde: ' + best + '.</p></div>';
  ngMsg("");
}
function ngTick(){
  if(!A || A.dead || A.type !== "night") return;
  A.t++;
  if(A.t % 36 === 0){
    A.hour++;
    if(A.hour >= 6){ ngSync(); ngWin(); return; }
    ngMsg("");
  }
  A.energy -= 0.09 + (A.door ? 0.42 : 0) + (A.light ? 0.22 : 0);
  if(A.energy <= 0){
    A.energy = 0;
    if(A.door || A.light){ A.door = false; A.light = false; ngMsg("A energia acabou. Porta aberta, luz apagada, câmeras no escuro."); ngRenderCam(); }
  }
  A.moveT--;
  if(A.moveT <= 0){ A.moveT = 9 + Math.floor(Math.random() * 9); ngMove(); if(!A || A.dead) return; }
  ngSync();
}
function startNight(){
  var st = document.getElementById("arcStage"); if(!st) return;
  A = { type: "night", dead: false, t: 0, hour: 0, energy: 100, cam: 0, door: false, light: false, pos: 0, moveT: 14 };
  st.innerHTML = cabChrome("VIGÍLIA NOTURNA", "linear-gradient(90deg,#3a0d16,#7c1626)", "#ff8a8a",
    '<div class="arc-screen"><h4>VIGÍLIA NOTURNA — O PASSO FANTASMA</h4>'
    + '<p style="color:#9fb6d8">Sobreviva das 00h às 06h (cada hora ≈ 9 segundos). A Sombra sai da praça, cruza o corredor e para na sua porta: acompanhe pelas câmeras. Na CAM 3, sem a luz da porta, só se veem os olhos. Porta fechada e luz acesa gastam energia — sem energia, tudo abre. Se ela chegar à porta aberta, entra.</p>'
    + '<div class="game-hud"><span>Hora: <b id="ngClock">00:00</b></span><span>Energia: <b id="ngEnergy">100%</b></span><span id="ngDoorState">Porta: aberta</span></div>'
    + '<div class="energy-bar"><i id="ngEnergyBar" style="width:100%"></i></div>'
    + '<div class="cam-view" id="ngCamView"></div>'
    + '<div class="night-controls">'
    + '<button type="button" data-cam="0">CAM 1 · Praça</button><button type="button" data-cam="1">CAM 2 · Corredor</button><button type="button" data-cam="2">CAM 3 · Porta</button>'
    + '<button type="button" data-door="1" id="ngDoorBtn">Fechar porta</button><button type="button" data-nlight="1" id="ngLightBtn">Luz da porta</button>'
    + '</div><div id="ngMsg"></div></div>');
  ngRenderCam(); ngSync();
  vidaEvery(ngTick, 250);
}

/* ---------- mercado ---------- */
var FOODS = [
  { n: "Pão da Padaria Trigo Real", p: 600, d: "Pão de fermentação lenta, ainda morno no balcão.", e: "Tira a fome · restaura 2 PV" },
  { n: "Água Mineral do Rio Echo", p: 300, d: "Engarrafada na nascente, com o rótulo datilografado.", e: "Tira a sede · restaura 1 PV" },
  { n: "Maçã do Pomar do Alto", p: 400, d: "Maçã firme do pomar do Alto do Mirante.", e: "Restaura 1 PV · +energia" },
  { n: "Barra de Cereal do Ciclista", p: 700, d: "A mesma que os ciclistas da estrada velha carregam.", e: "+energia · restaura 1 PV" },
  { n: "Bolo de Fubá da Feira", p: 800, d: "Fatia generosa do bolo da barraca da feira livre.", e: "Restaura 3 PV" },
  { n: "Café Pronto (garrafa térmica)", p: 900, d: "Café forte do Aroma do Vale, para levar.", e: "+energia · foco por 1 cena" },
  { n: "Chocolate do Mirante", p: 1000, d: "Barra de chocolate meio amargo com sal do vale.", e: "Restaura 2 PV · +moral" },
  { n: "Sanduíche do Terminal", p: 1200, d: "Queijo, presunto e o molho verde cuja receita ninguém revela.", e: "Restaura 4 PV" },
  { n: "Sopa da Dona Marta (marmita)", p: 1500, d: "Sopa de legumes do vale em marmita de alumínio.", e: "Restaura 5 PV · aquece por dentro" },
  { n: "Kit Refeição do Trabalhador", p: 2200, d: "Arroz, feijão, proteína do dia e suco — o almoço completo do vale.", e: "Restaura 8 PV · tira a fome" }
];
function shopMsg(txt, ok){
  var m = document.getElementById("shopMsg"); if(!m) return;
  m.textContent = txt; m.className = "v32-msg " + (ok ? "ok" : "err");
}
function renderMercado(body){
  var u = meUser();
  body.innerHTML = '<div class="v32-card"><h3>Supermercado Bom Preço do Vale — Mercado</h3>'
    + (u ? "<p>Seu saldo no Banco do Vale: <strong>" + fmtBRL(bankBalance(u)) + "</strong>. Comprou, pagou: o valor sai do saldo na hora e a comida vai para o <strong>inventário da sua ficha</strong>.</p>"
         : "<p>Entre na Área do Cidadão para comprar com o seu saldo do Banco do Vale — a comida vai para o inventário da sua ficha.</p>")
    + '<div class="v32-msg" id="shopMsg"></div><div class="v32-grid">'
    + FOODS.map(function(f, i){
        return '<div class="v32-prod"><strong>' + esc(f.n) + '</strong><span class="pr">' + fmtBRL(f.p) + "</span><p>" + esc(f.d) + '</p><span class="ef">' + esc(f.e) + "</span>"
          + (u ? '<button type="button" class="v32-btn" data-buy-food="' + i + '">Comprar</button>' : "") + "</div>";
      }).join("")
    + "</div></div>";
}

/* ---------- loja de gambiarras ---------- */
var COMPONENTS = [
  { n: "Vidro de conserva grande", p: 300, d: "Vidro grosso, sem trincas — por enquanto." },
  { n: "Fita isolante", p: 400, d: "Rolo novo. Segura qualquer gambiarra e qualquer segredo." },
  { n: "Pilhas grandes (par)", p: 600, d: "Par de pilhas grandes, carga testada na língua pelo Zé." },
  { n: "Fio de cobre (rolo)", p: 800, d: "Rolo de fio de cobre desencapado na medida." },
  { n: "Ímã de alto-falante", p: 1200, d: "Ímã forte, arrancado de um alto-falante de baile." },
  { n: "Placa de circuito de TV", p: 1500, d: "Placa de uma TV de tubo que só pegava um canal — o errado." },
  { n: "Válvula termiônica", p: 1800, d: "Válvula testada, brilha laranja quando aquece." },
  { n: "Bobina de cobre", p: 2000, d: "Bobina enrolada à mão, contagem de voltas incerta." },
  { n: "Antena de telhado", p: 2200, d: "Antena espinha-de-peixe, retirada de um telhado do Alto." },
  { n: "Cristal de quartzo", p: 2800, d: "Cristal de quartzo bruto, do garimpo fechado do rio." },
  { n: "Sucata de motor", p: 3000, d: "Motor pequeno inteiro, 'funcionando' segundo o Zé." },
  { n: "Rádio de válvulas velho", p: 4500, d: "Rádio de válvulas que liga sozinho em noite de Vento Escuro — desconto já aplicado pelo incômodo." }
];
var RECIPES = [
  { n: "Whogerímetro Gambiarra", need: { "Rádio de válvulas velho": 1, "Fio de cobre (rolo)": 1, "Pilhas grandes (par)": 1 },
    d: "Aponta a direção geral da Frequência num raio de poucos metros, com a agulha tremendo do jeito certo.",
    risk: "Apita também para geladeiras e micro-ondas. Leitura falsa em 1 de cada 3 usos, e trocar a pilha dá um choque leve de presente." },
  { n: "Sintonizador Serafim Gambiarra", need: { "Antena de telhado": 1, "Cristal de quartzo": 1, "Válvula termiônica": 1 },
    d: "Sintoniza a Frequência Primeira por alguns segundos de cada vez — o bastante para ouvir, nunca o bastante para entender.",
    risk: "Descalibra sozinho no meio do uso e pode sintonizar 'de volta': quem usa ouve o próprio nome, às vezes, dito por ninguém." },
  { n: "Anemógrafo Escuro Gambiarra", need: { "Ímã de alto-falante": 1, "Bobina de cobre": 1, "Placa de circuito de TV": 1 },
    d: "Mede as rajadas do Vento Escuro e registra a direção num rolo de papel de calculadora.",
    risk: "A agulha trava no vermelho de vez em quando — sem motivo, ou com motivo. Para saber, só abrindo a caixa, e abrir a caixa zera a medição." },
  { n: "Umbroscópio Gambiarra", need: { "Vidro de conserva grande": 1, "Fita isolante": 1, "Fio de cobre (rolo)": 1, "Pilhas grandes (par)": 1 },
    d: "Uma lente de sombras: olhando por ela, o Passo Fantasma aparece por alguns segundos, como um borrão que anda.",
    risk: "O vidro trinca um pouco a cada uso. Quando quebrar de vez, a regra da bancada é clara: não olhe pelo caco." },
  { n: "Mini-Ressuscitador Gambiarra", need: { "Sucata de motor": 1, "Válvula termiônica": 1, "Bobina de cobre": 1 },
    d: "Reinicia baterias mortas, relógios parados e plantas murchas — às vezes. É o máximo que uma gambiarra deve tentar.",
    risk: "NÃO usar em gente nem em animais. O que ele traz de volta em circuitos ninguém garante que volte igual — e o Zé não assina nada sobre isso." }
];
function renderGambiarras(body){
  var u = meUser();
  var h = '<div class="v32-card"><h3>Ferro-Velho do Zé — Loja de Gambiarras</h3>'
    + "<p>Aqui se encontram as peças para montar as <strong>versões gambiarras</strong> das ferramentas de medição do Whogere. Elas funcionam — mais fracas, instáveis e com riscos que as originais não têm. Componente comprado vai para o seu inventário; ferramenta montada, também.</p>"
    + (u ? "<p>Seu saldo no Banco do Vale: <strong>" + fmtBRL(bankBalance(u)) + "</strong></p>" : "<p>Entre na Área do Cidadão para comprar componentes e montar.</p>")
    + '<div class="v32-msg" id="shopMsg"></div><h4>Componentes</h4><div class="v32-grid">'
    + COMPONENTS.map(function(c, i){
        return '<div class="v32-prod"><strong>' + esc(c.n) + '</strong><span class="pr">' + fmtBRL(c.p) + "</span><p>" + esc(c.d) + "</p>"
          + (u ? '<button type="button" class="v32-btn" data-buy-comp="' + i + '">Comprar</button>' : "") + "</div>";
      }).join("")
    + "</div><h4>Receitas de montagem</h4>"
    + RECIPES.map(function(r, i){
        var needs = Object.keys(r.need).map(function(k){
          var have = u ? invCount(u, k) : 0;
          return "<tr><td>" + esc(k) + "</td><td>" + have + " / " + r.need[k] + "</td></tr>";
        }).join("");
        var can = !!u && Object.keys(r.need).every(function(k){ return invCount(u, k) >= r.need[k]; });
        return '<div class="v32-prod" style="margin-bottom:10px"><strong>' + esc(r.n) + "</strong><p>" + esc(r.d) + '</p><p style="color:#7f1d2d"><strong>Risco:</strong> ' + esc(r.risk) + '</p><table class="v32-table"><tbody>' + needs + "</tbody></table>"
          + (u ? '<button type="button" class="v32-btn gold" data-craft="' + i + '"' + (can ? "" : " disabled") + ">Montar gambiarra</button>" : "") + "</div>";
      }).join("")
    + "</div>";
  body.innerHTML = h;
}
function buyFlow(btn, kind, idx){
  if(btn.getAttribute("data-armed") !== "1"){
    btn.setAttribute("data-armed", "1"); btn.classList.add("confirm");
    var orig = btn.textContent; btn.textContent = "Confirmar compra?";
    vidaLater(function(){ if(btn.isConnected){ btn.removeAttribute("data-armed"); btn.classList.remove("confirm"); btn.textContent = orig; } }, 3200);
    return;
  }
  var u = meUser(); if(!u) return;
  var item = kind === "food" ? FOODS[idx] : COMPONENTS[idx];
  var shopName = kind === "food" ? "Supermercado Bom Preço do Vale" : "Ferro-Velho do Zé";
  if(!v32Debit(u, item.p, shopName, "Compra — " + item.n)){
    vidaRender(); shopMsg("Saldo insuficiente no Banco do Vale para comprar " + item.n + ".", false); return;
  }
  invAddItem(u, item.n, kind === "food" ? ("Comida · " + item.e + " · " + item.d) : ("Componente de gambiarra · " + item.d));
  vidaRender();
  shopMsg(item.n + " comprado por " + fmtBRL(item.p) + " e guardado no inventário da sua ficha.", true);
}

/* ---------- render principal ---------- */
function vidaRender(){
  ensureVidaPage();
  vidaClearTimers();
  vidaKillArcade();
  qsa("[data-vida-tab]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-vida-tab") === vidaTab); });
  var body = document.getElementById("vidaBody"); if(!body) return;
  if(vidaTab === "trabalho") renderTrabalho(body);
  else if(vidaTab === "fliperama") renderFliperama(body);
  else if(vidaTab === "mercado") renderMercado(body);
  else renderGambiarras(body);
}
var _navV32 = navigateTo;
navigateTo = function(pageId){
  _navV32(pageId);
  if(pageId === "vida") vidaRender();
  else { vidaClearTimers(); vidaKillArcade(); }
};

/* ---------- eventos ---------- */
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var tab = t.closest("[data-vida-tab]");
  if(tab){ vidaTab = tab.getAttribute("data-vida-tab"); vidaRender(); return; }
  var gotoTab = t.closest("[data-vida-goto]");
  if(gotoTab){ vidaTab = gotoTab.getAttribute("data-vida-goto") || "trabalho"; navigateTo("vida"); return; }
  if(t.closest("[data-vida-tab-link]")){ navigateTo("vida"); return; }

  var js = t.closest("[data-job-start]");
  if(js){
    var job = jobById(js.getAttribute("data-job-start")); if(!job) return;
    vidaClearTimersKeepG(); if(G){ G.dead = true; G = null; }
    if(window.__v33){ window.__v33.kill(); var jx = window.__v33.getJ && window.__v33.getJ(); if(jx){ jx.dead = true; if(window.__v33.setJ) window.__v33.setJ(null); } }
    if(job.id === "barista") startBarista(job);
    else if(job.id === "entregador") startEntregador(job);
    else if(job.id === "bibliotecario") startBibliotecario(job);
    else if(job.id === "farmaceutico") startFarmaceutico(job);
    else if(job.id === "mecanico") startMecanico(job);
    var stg = stageEl(); if(stg) stg.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return;
  }
  if(t.closest("[data-shift-register]")){ registerShift(); return; }
  if(t.closest("[data-shift-discard]")){ G = null; vidaRender(); return; }
  if(t.closest("[data-job-quit]")){
    var u0 = meUser(); var s0 = jobsStore();
    if(u0 && s0[u0]){ s0[u0].current = null; jobsSave(s0); }
    vidaRender(); return;
  }
  var payBtn = t.closest("[data-pay-salary]");
  if(payBtn){
    var target = payBtn.getAttribute("data-pay-salary");
    var all = jobsStore(); var rec = all[target];
    if(rec){
      var total = 0, n = 0;
      rec.shifts.forEach(function(sh){ if(sh.status !== "pago"){ total += sh.pay; n++; sh.status = "pago"; sh.paidWhen = nowStamp(); } });
      if(total > 0){
        jobsSave(all);
        v32Credit(target, total, "Salário — carteira de trabalho (" + n + " turno(s))");
        vidaRender();
        var sm = document.getElementById("salaryMsg");
        if(sm){ sm.textContent = "Salário pago: " + fmtBRL(total) + " creditados para " + citizenName(target) + " pelo Banco do Vale."; sm.className = "v32-msg ok"; }
      }
    }
    return;
  }

  /* inputs dos mini-games */
  var ing = t.closest("[data-ing]");
  if(ing && G && !G.dead && G.order && !G.serving){
    if(ing.getAttribute("data-ing") === G.order.recipe[G.step]){
      G.step++;
      var chips = qsa("[data-chip]", stageEl());
      if(chips[G.step - 1]) chips[G.step - 1].classList.add("got");
      baristaCupSync();
      if(G.step >= G.order.recipe.length){ G.ok++; hudSync(); baristaServed(); return; }
    } else {
      G.err++; G.orderErr = (G.orderErr || 0) + 1;
      ing.classList.add("wrong"); vidaLater(function(){ ing.classList.remove("wrong"); }, 350);
      var bub = qs("[data-order-card]", stageEl());
      if(bub){ bub.classList.remove("shake"); void bub.offsetWidth; bub.classList.add("shake"); }
      var fc = qs("[data-cust-face]", stageEl());
      if(fc){ fc.classList.add("mad"); vidaLater(function(){ fc.classList.remove("mad"); }, 650); }
    }
    hudSync(); return;
  }
  var ad = t.closest("[data-addr]");
  if(ad && G && !G.dead && G.route){
    if(ad.getAttribute("data-addr") === G.route[G.step]){
      ad.classList.add("done"); ad.disabled = true;
      var chips2 = qsa("[data-chip]", stageEl()); if(chips2[G.step]) chips2[G.step].classList.add("got");
      G.step++;
      entregadorDrawRoute();
      if(G.step >= G.route.length){ G.routes++; G.ok = G.routes; entregadorNextRoute(); }
    } else { G.err++; G.timeLeft = Math.max(0, G.timeLeft - 2); ad.classList.add("wrong"); vidaLater(function(){ ad.classList.remove("wrong"); }, 350); }
    hudSync(); return;
  }
  var cd = t.closest("[data-code]");
  if(cd && G && !G.dead && G.sorted){
    if(cd.getAttribute("data-code") === G.sorted[G.step].code){
      cd.classList.add("done"); cd.disabled = true; G.step++;
      biblioFx(cd.getAttribute("data-code"));
      if(G.step >= G.sorted.length){ G.sets++; G.ok = G.sets; biblioNextSet(); }
    } else { G.err++; cd.classList.add("wrong"); vidaLater(function(){ cd.classList.remove("wrong"); }, 350); }
    hudSync(); return;
  }
  var md = t.closest("[data-med]");
  if(md && G && !G.dead && G.rx){
    if(md.getAttribute("data-med") === G.rx.med + " " + G.rx.dose){
      G.rx.got++;
      pharmaFx();
      var rg = qs("[data-rx-got]", stageEl()); if(rg) rg.textContent = "Na bandeja: " + G.rx.got + " de " + G.rx.qty;
      md.classList.add("done"); vidaLater(function(){ md.classList.remove("done"); }, 250);
      if(G.rx.got >= G.rx.qty){ G.rxs++; G.ok = G.rxs; pharmaNextRx(); }
    } else { G.err++; md.classList.add("wrong"); vidaLater(function(){ md.classList.remove("wrong"); }, 350); }
    hudSync(); return;
  }
  var pt = t.closest("[data-part]");
  if(pt && G && !G.dead && G.job && G.job.id === "mecanico" && G.input){
    var idx = +pt.getAttribute("data-part");
    pt.classList.add("lit"); vidaLater(function(){ pt.classList.remove("lit"); }, 220);
    if(idx === G.seq[G.step]){
      G.step++;
      var slot = qs('[data-slot="' + idx + '"]', stageEl());
      if(slot){ slot.classList.add("filled"); slot.textContent = MECH_ICONS[idx] + " " + MECH_PARTS[idx]; }
      if(G.step >= G.seq.length){
        G.rounds++; G.ok = G.rounds; hudSync();
        if(!mechEndCheck()){ G.seq.push(Math.floor(Math.random() * 6)); mechPlaySeq(); }
      }
    } else {
      G.err++; hudSync();
      if(!mechEndCheck()){ G.input = false; G.extra = "Errou — observe a sequência de novo."; hudSync(); vidaLater(mechPlaySeq, 800); }
    }
    return;
  }

  /* fliperama */
  var as = t.closest("[data-arc-start]");
  if(as){
    var type = as.getAttribute("data-arc-start");
    if(!arcSpend()){
      var am = document.getElementById("arcMsg");
      if(am){ am.textContent = "Sem fichas! Dez fichas novas chegam todo dia — volte amanhã."; am.className = "v32-msg err"; }
      return;
    }
    var rec2 = arcRec();
    var af = document.getElementById("arcFichas"); if(af) af.textContent = isMaster(meUser()) ? "∞" : rec2.fichas;
    if(window.__v33) window.__v33.kill();
    vidaKillArcade();
    if(type === "snake") startSnake();
    else if(type === "memory") startMemory();
    else if(type === "night") startNight();
    var ast = document.getElementById("arcStage"); if(ast) ast.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return;
  }
  var memBtn = t.closest("[data-mem]");
  if(memBtn && A && A.type === "memory" && !A.dead && !A.lock){
    if(memBtn.classList.contains("open") || memBtn.classList.contains("hit")) return;
    var mi = +memBtn.getAttribute("data-mem");
    memBtn.classList.add("open"); memBtn.textContent = A.deck[mi];
    if(A.first < 0){ A.first = mi; return; }
    A.moves++;
    var mv = document.getElementById("memMoves"); if(mv) mv.textContent = A.moves;
    var firstBtn = document.querySelector('[data-mem="' + A.first + '"]');
    if(A.deck[A.first] === A.deck[mi]){
      memBtn.classList.add("hit"); if(firstBtn) firstBtn.classList.add("hit");
      A.matched++; A.first = -1;
      var pr = document.getElementById("memPairs"); if(pr) pr.textContent = A.matched + "/6";
      if(A.matched === 6){
        A.dead = true;
        var score = Math.max(50, 1000 - A.moves * 25 - A.secs * 5);
        var best = arcBest("memory", score);
        var mm = document.getElementById("memMsg");
        if(mm) mm.innerHTML = '<p style="color:#d9ffe2;font-family:var(--mono);margin-top:10px">Completo! ' + A.moves + " movimentos em " + A.secs + "s = " + score + " pontos. Seu recorde: " + best + ".</p>";
      }
    } else {
      A.lock = true;
      var fIdx = A.first; A.first = -1;
      vidaLater(function(){
        [mi, fIdx].forEach(function(i2){
          var b = document.querySelector('[data-mem="' + i2 + '"]');
          if(b && !b.classList.contains("hit")){ b.classList.remove("open"); b.textContent = "?"; }
        });
        if(A) A.lock = false;
      }, 750);
    }
    return;
  }
  var cb = t.closest("[data-cam]");
  if(cb && A && A.type === "night" && !A.dead){
    var ci = +cb.getAttribute("data-cam");
    if(ci !== A.cam){ A.cam = ci; A.energy = Math.max(0, A.energy - 1); ngRenderCam(); ngStaticFlash(); ngSync(); }
    return;
  }
  var db = t.closest("[data-door]");
  if(db && A && A.type === "night" && !A.dead){
    if(A.energy > 0){ A.door = !A.door; ngRenderCam(); ngSync(); }
    return;
  }
  var lb = t.closest("[data-nlight]");
  if(lb && A && A.type === "night" && !A.dead){
    if(A.energy > 0){ A.light = !A.light; ngRenderCam(); ngSync(); }
    return;
  }
  var sd = t.closest("[data-snake-dir]");
  if(sd && A && A.type === "snake" && !A.dead){
    var map = { up: {x:0,y:-1}, down: {x:0,y:1}, left: {x:-1,y:0}, right: {x:1,y:0} };
    var d2 = map[sd.getAttribute("data-snake-dir")];
    if(d2 && !(d2.x === -A.dir.x && d2.y === -A.dir.y)) A.nextDir = d2;
    return;
  }

  /* compras e montagem */
  var bf = t.closest("[data-buy-food]");
  if(bf){ buyFlow(bf, "food", +bf.getAttribute("data-buy-food")); return; }
  var bc = t.closest("[data-buy-comp]");
  if(bc){ buyFlow(bc, "comp", +bc.getAttribute("data-buy-comp")); return; }
  var cf = t.closest("[data-craft]");
  if(cf){
    var u2 = meUser(); if(!u2) return;
    var r = RECIPES[+cf.getAttribute("data-craft")];
    var okAll = Object.keys(r.need).every(function(k){ return invCount(u2, k) >= r.need[k]; });
    if(!okAll){ shopMsg("Faltam componentes no seu inventário para montar " + r.n + ".", false); return; }
    Object.keys(r.need).forEach(function(k){ invConsume(u2, k, r.need[k]); });
    invAddItem(u2, r.n, "Versão gambiarra · " + r.d + " Risco: " + r.risk);
    vidaRender();
    shopMsg(r.n + " montada e guardada no inventário da sua ficha. Boa sorte — você vai precisar.", true);
    return;
  }
});
document.addEventListener("keydown", function(e){
  if(!A || A.dead || A.type !== "snake") return;
  var pg = document.getElementById("page-vida");
  if(!pg || pg.classList.contains("hidden")) return;
  var k = e.key, d = null;
  if(k === "ArrowUp" || k === "w" || k === "W") d = {x:0,y:-1};
  else if(k === "ArrowDown" || k === "s" || k === "S") d = {x:0,y:1};
  else if(k === "ArrowLeft" || k === "a" || k === "A") d = {x:-1,y:0};
  else if(k === "ArrowRight" || k === "d" || k === "D") d = {x:1,y:0};
  if(d){ if(!(d.x === -A.dir.x && d.y === -A.dir.y)) A.nextDir = d; e.preventDefault(); }
});

vidaEnsureNav();
})();
