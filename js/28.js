/* ================= v34: mais trabalhos, mercado+, casa, cozinha e pets ================= */
(function(){
var V = window.__v33; if(!V) return;
var qs = V.qs, qsa = V.qsa;
function user(){ return (typeof currentCitizen !== "undefined" && currentCitizen && currentCitizen.username) ? currentCitizen.username : null; }
function stage(){ return document.getElementById("gameStage"); }
var CUR = null;

/* ---------- locais novos no mapa ---------- */
(function addPlaces(){
  if(typeof PLACES === "undefined") return;
  var NP = [
    { id: "tecvale", name: "Escritório TecVale", cat: "Comércio", icon: "⌘", x: 62, y: 30, address: "Rua dos Circuitos, 88 — Centro", hours: "Seg a sex · 9h às 18h", desc: "Escritório de tecnologia do vale: mantém os sistemas da Prefeitura, o portal e uma sala de servidores que, segundo os programadores, 'escuta' a rede mesmo desligada. Contrata programadores pela Carteira de Trabalho." },
    { id: "energia", name: "Cooperativa de Energia do Vale", cat: "Serviços", icon: "⚡", x: 85, y: 55, address: "Estrada da Usina, km 2 — Distrito Industrial", hours: "Plantão 24h para emergências", desc: "Cooperativa que distribui a energia de Echo Valley. Os painéis mais antigos têm cabos que ninguém lembra de ter ligado — e que nunca deram defeito. Contrata eletricistas pela Carteira de Trabalho." },
    { id: "coleta", name: "Central de Coleta e Limpeza Urbana", cat: "Serviços", icon: "♻", x: 10, y: 40, address: "Av. do Contorno, 300 — Distrito Oeste", hours: "Seg a sáb · 5h às 17h", desc: "De onde saem os caminhões de coleta antes do sol nascer. Na feira de sábado, a central recolhe o que a cidade descarta — e, de vez em quando, o que a cidade jura que nunca descartou. Contrata coletores pela Carteira de Trabalho." },
    { id: "sitio", name: "Sítio Boa Colheita", cat: "Comércio", icon: "♣", x: 88, y: 82, address: "Estrada do Rio Echo, km 7 — Zona Rural", hours: "Todos os dias · 6h às 18h", desc: "Sítio de milho, hortaliças e um pomar antigo na beira do rio. O espantalho mais velho já foi visto 'descansando' em três canteiros diferentes na mesma semana. Contrata fazendeiros pela Carteira de Trabalho." },
    { id: "petshop", name: "Petshop Bicho Solto", cat: "Comércio", icon: "✿", x: 30, y: 58, address: "Rua do Comércio, 415 — Centro", hours: "Seg a sáb · 8h às 19h", desc: "Petshop completo do Centro: ração, brinquedos, banho e tosa. Os animais da loja são atendidos por quem trabalha aqui pela Carteira de Trabalho — e um dos papagaios só repete frases que ouviu em frequências que a loja não sintoniza." },
    { id: "canil", name: "Canil Municipal de Echo Valley", cat: "Público", icon: "⌂", x: 18, y: 22, address: "Rua dos Pinheiros, 60 — Bairro Norte", hours: "Seg a sáb · 9h às 17h · adoções até às 16h", desc: "Canil municipal: abriga cães, gatos, coelhos e até um papagaio à espera de adoção. Cada animal tem cor, manchas, tamanho e temperamento próprios — nenhum é igual ao outro. Adotar é pelo painel Casa, Cozinha & Pets do portal." },
    { id: "valevet", name: "Clínica Veterinária ValeVet", cat: "Saúde", icon: "✚", x: 70, y: 62, address: "Av. da Saúde, 512 — Bairro Norte", hours: "Seg a sáb · 8h às 20h · urgências 24h", desc: "Clínica veterinária do vale: consultas, tratamento e remédios para os pets da cidade. Pet doente por falta de cuidado é atendido aqui — a consulta pesa mais quanto maior foi o descuido. Também contrata veterinários pela Carteira de Trabalho." }
  ];
  NP.forEach(function(p){ var has = false; PLACES.forEach(function(x){ if(x.id === p.id) has = true; }); if(!has) PLACES.push(p); });
  if(typeof PLACE_PLANS !== "undefined"){
    var PL = {
      "petshop-bicho-solto": { sheet: "Folha EV-PET-01 · planta comercial conferida", rooms: [
        { name: "Salão de vendas", desc: "Prateleiras de ração, brinquedos e caminhas, com o aquário que nunca tem o mesmo número de peixes duas contagens seguidas.", objects: [ { label: "papagaio da loja", kind: "Relato", title: "O papagaio do Bicho Solto", body: "O papagaio da loja repete preços e promoções. Às sextas, perto do fechamento, repete também uma sequência de números que nenhum funcionário ensinou." } ] },
        { name: "Sala de banho e tosa", desc: "Banheiras, secadores e o cheiro bom de shampoo de aveia.", objects: [] } ] },
      canil: { sheet: "Folha EV-CAN-02 · planta pública conferida", rooms: [
        { name: "Baias de adoção", desc: "Baias limpas e identificadas: nome provisório, espécie, porte e temperamento de cada animal à espera de um lar.", objects: [ { label: "ficha da baia 7", kind: "Documento", title: "Baia 7 — ocupante rotativo", body: "A baia 7 consta como ocupada em todas as fichas antigas, sempre por um animal diferente — e sempre já adotado quando alguém vai conferir." } ] },
        { name: "Pátio de exercícios", desc: "Pátio gramado onde os animais brincam e são apresentados aos adotantes.", objects: [] } ] },
      valevet: { sheet: "Folha EV-VET-04 · planta de saúde conferida", rooms: [
        { name: "Recepção e triagem", desc: "Recepção da clínica: é aqui que o preço da consulta é calculado pelo tempo de descuido com o pet.", objects: [] },
        { name: "Consultório 1", desc: "Mesa de exame, estetoscópio e o quadro de tratamentos em andamento, com as doses de remédio de cada paciente.", objects: [ { label: "quadro de tratamentos", kind: "Quadro", title: "Doses e horários", body: "Cada tratamento tem doses contadas. Remédio de pet não se adianta nem se atrasa: se dá na hora certa, até o fim." } ] } ] },
      tecvale: { sheet: "Folha EV-TEC-05 · planta comercial conferida", rooms: [
        { name: "Sala de desenvolvimento", desc: "Mesas com dois monitores, café frio e o quadro de deploys da semana.", objects: [] },
        { name: "Sala de servidores", desc: "Racks refrigerados. Um dos servidores roda um processo sem nome que ninguém admite ter criado.", objects: [] } ] },
      energia: { sheet: "Folha EV-ENE-06 · planta industrial conferida", rooms: [
        { name: "Pátio de painéis", desc: "Painéis de distribuição numerados, com cabos coloridos por circuito — o trabalho do eletricista é aqui.", objects: [] } ] },
      coleta: { sheet: "Folha EV-COL-07 · planta pública conferida", rooms: [
        { name: "Galpão dos caminhões", desc: "Caminhões enfileirados e as rotas do dia pregadas no quadro.", objects: [] } ] },
      sitio: { sheet: "Folha EV-SIT-08 · planta rural conferida", rooms: [
        { name: "Canteiros", desc: "Nove canteiros de milho e hortaliças, a mangueira enrolada no poste e o espantalho — quase sempre no mesmo lugar.", objects: [] },
        { name: "Celeiro", desc: "Ferramentas, sementes e a colheita guardada em caixas marcadas à mão.", objects: [] } ] }
    };
    Object.keys(PL).forEach(function(k){ if(!PLACE_PLANS[k]) PLACE_PLANS[k] = PL[k]; });
  }
})();

/* ---------- trabalhos novos ---------- */
var JOBS34 = [
  { id: "medico", name: "Médico(a)", place: "Hospital Municipal", diff: "Alta", hours: 4, min: 5500, max: 17000, mech: "Leia os sintomas de cada paciente e escolha o diagnóstico certo — cada caso explica o porquê." },
  { id: "programador", name: "Programador(a)", place: "Escritório TecVale", diff: "Média-Alta", hours: 3, min: 4500, max: 15000, mech: "Digite os trechos de código que aparecem na tela, certos e rápidos, antes do prazo do deploy." },
  { id: "eletricista", name: "Eletricista", place: "Cooperativa de Energia do Vale", diff: "Alta", hours: 3, min: 4800, max: 15500, mech: "Conecte os cabos coloridos aos terminais certos do painel. Cabo errado: choque e erro." },
  { id: "lixeiro", name: "Coletor(a) de Limpeza", place: "Central de Coleta e Limpeza Urbana", diff: "Baixa", hours: 2, min: 2200, max: 9500, mech: "Mova a lata e pegue o lixo que cai do céu da feira — o que não é lixo não pode entrar na lata." },
  { id: "fazendeiro", name: "Fazendeiro(a)", place: "Sítio Boa Colheita", diff: "Média", hours: 3, min: 3000, max: 12000, mech: "Prepare o solo, plante, regue e colha cada canteiro no ponto certo — passou do ponto, estraga." },
  { id: "petshop", name: "Atendente de Petshop", place: "Petshop Bicho Solto", diff: "Baixa-Média", hours: 2, min: 2400, max: 9800, mech: "Atenda os bichos da loja: cada um pede uma coisa — comida, banho, brincadeira ou escovação." },
  { id: "veterinario", name: "Veterinário(a)", place: "Clínica Veterinária ValeVet", diff: "Alta", hours: 3, min: 5000, max: 16500, mech: "Examine os pets doentes, leia os sinais e escolha o tratamento certo para cada caso." }
];
var JOB34MAP = {}; JOBS34.forEach(function(j){ JOB34MAP[j.id] = j; });

function startJob34(id){
  var st = stage(); if(!st) return;
  if(window.__v32kill) window.__v32kill();
  V.kill();
  var job = JOB34MAP[id];
  var J = { job: job, dead: false, ok: 0, err: 0, extra: "" };
  V.setJ(J);
  CUR = { kind: id, J: J };
  GAMES34[id](job, J, st);
  st.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function finish34(pay, label){
  if(!CUR || CUR.J.dead) return;
  var job = CUR.J.job;
  CUR = null;
  V.finishJob(job, pay, label);
}
function hud34(){ V.jobHud(); }

/* ----- casos clínicos (médico e veterinário) ----- */
var PATIENTS = [
  { who: "Seu Onofre, 62 anos", sym: ["Febre de 38,5°", "Tosse seca há 3 dias", "Dor no corpo e cansaço"], opts: ["Gripe (influenza)", "Alergia a poeira", "Gastrite"], right: 0, why: "Febre, tosse e dor no corpo juntos são o trio clássico da gripe. Alergia não dá febre, e gastrite é no estômago." },
  { who: "Dona Rita, 45 anos", sym: ["Dor em queimação no estômago", "Piora depois de comer fritura", "Azia frequente à noite"], opts: ["Apendicite", "Gastrite", "Enxaqueca"], right: 1, why: "Queimação no estômago com azia e piora após fritura aponta gastrite. Apendicite dói no canto inferior direito da barriga." },
  { who: "Caio, 19 anos", sym: ["Dor de cabeça forte de um lado só", "Enjoo e incômodo com luz", "Crises que duram horas"], opts: ["Sinusite", "Enxaqueca", "Conjuntivite"], right: 1, why: "Dor unilateral com enjoo e fotofobia é a assinatura da enxaqueca." },
  { who: "Marlene, 30 anos", sym: ["Espirros em sequência", "Coceira nos olhos e no nariz", "Sem febre, piora perto de poeira"], opts: ["Rinite alérgica", "Gripe (influenza)", "Bronquite"], right: 0, why: "Espirros e coceira sem febre, ligados à poeira: rinite alérgica. Gripe derruba e dá febre." },
  { who: "Pedro, 27 anos", sym: ["Tornozelo inchado após torcer no futebol", "Dor ao apoiar o pé", "Sem febre"], opts: ["Fratura exposta", "Entorse de tornozelo", "Tendinite crônica"], right: 1, why: "Torção com inchaço e dor ao apoiar, sem deformidade nem ferida: entorse. O raio-X do hospital confirma que não quebrou." },
  { who: "Lúcia, 55 anos", sym: ["Sede exagerada", "Urina muitas vezes ao dia", "Cansaço e visão turva às vezes"], opts: ["Diabetes descompensada", "Infecção urinária simples", "Anemia"], right: 0, why: "Sede intensa + urina frequente + cansaço é o quadro clássico que pede exame de glicemia: diabetes." },
  { who: "Tomás, 8 anos", sym: ["Manchas vermelhas que coçam após comer camarão", "Lábios inchados", "Começou minutos depois da refeição"], opts: ["Catapora", "Alergia alimentar", "Dengue"], right: 1, why: "Reação minutos após camarão, com coceira e inchaço: alergia alimentar. Caso para observar de perto." },
  { who: "Seu Jorge, 70 anos", sym: ["Falta de ar ao subir escadas", "Tornozelos inchados no fim do dia", "Cansaço que vem piorando"], opts: ["Asma", "Insuficiência cardíaca", "Resfriado comum"], right: 1, why: "Falta de ar aos esforços com inchaço nas pernas em idoso pede investigação do coração: insuficiência cardíaca." },
  { who: "Beatriz, 24 anos", sym: ["Dor e ardência ao urinar", "Vontade de urinar toda hora", "Febre baixa"], opts: ["Infecção urinária", "Pedra nos rins", "Gastrite"], right: 0, why: "Ardência ao urinar com urgência e febre baixa: infecção urinária, a mais comum das três opções." },
  { who: "Raimundo, 51 anos", sym: ["Dor nas costas que desce pela perna", "Piora ao ficar sentado", "Formigamento no pé"], opts: ["Ciática (nervo ciático)", "Cólica renal", "Distensão muscular simples"], right: 0, why: "Dor que irradia da lombar pela perna com formigamento é do nervo ciático: ciática." }
];
var VETCASES = [
  { who: "Thor, cão SRD, 4 anos", sym: ["Não apoia a pata traseira", "Choraminga ao andar", "Comeu e brincou normalmente ontem"], opts: ["Entorse de pata", "Otite", "Intoxicação"], right: 0, why: "Pata poupada e choro ao andar, sem outros sinais: entorse. Repouso, gelo e anti-inflamatório da clínica." },
  { who: "Mingau, gato, 2 anos", sym: ["Coça a orelha sem parar", "Sacode a cabeça", "Secreção escura no ouvido"], opts: ["Sarna de ouvido (ácaros)", "Alergia a ração", "Bolhas de pelo"], right: 0, why: "Coceira intensa com secreção escura é típico de ácaros de ouvido em gatos." },
  { who: "Frida, cadela, 6 anos", sym: ["Vômitos após fuçar o lixo", "Baba mais que o normal", "Apatia desde a manhã"], opts: ["Intoxicação alimentar", "Cinomose", "Torção de estômago"], right: 0, why: "Começo logo depois de fuçar o lixo, com vômito e baba: intoxicação alimentar. Hidratação e observação." },
  { who: "Pompom, coelho, 1 ano", sym: ["Parou de comer feno", "Barriga estufada", "Fezes bem menores que o normal"], opts: ["Estase gastrointestinal", "Sarna", "Problema dentário apenas"], right: 0, why: "Coelho que para de comer com barriga estufada é emergência clássica de estase gastrointestinal." },
  { who: "Louro, papagaio, 9 anos", sym: ["Penas arrepiadas o dia todo", "Fica no fundo da gaiola", "Come bem menos"], opts: ["Estresse/doença respiratória inicial", "Só troca de penas", "Falta de brinquedo"], right: 0, why: "Ave arrepiada e quieta no fundo da gaiola está escondendo doença — aves disfarçam até tarde. Exame e aquecimento." },
  { who: "Simba, gato, 5 anos", sym: ["Vai à caixa de areia toda hora", "Urina pouquinho, com esforço", "Mia de dor na caixa"], opts: ["Obstrução urinária", "Verme comum", "Alergia a areia"], right: 0, why: "Gato macho que tenta urinar e não consegue é emergência: obstrução urinária. Desobstruir já." },
  { who: "Nina, cadela, 3 anos", sym: ["Coceira intensa nas patas", "Lambe as patas até ferir", "Piora na primavera"], opts: ["Dermatite alérgica", "Sarna demodécica", "Fungo de unha"], right: 0, why: "Coceira sazonal concentrada nas patas, com lambedura: dermatite alérgica é a principal suspeita." },
  { who: "Zeca, cão idoso, 11 anos", sym: ["Bebe água demais", "Urina muito", "Perdeu peso mesmo comendo bem"], opts: ["Diabetes canina", "Só idade avançada", "Verme"], right: 0, why: "Sede e urina excessivas com perda de peso em cão idoso pedem glicemia: diabetes canina." }
];
function vetPetOf(who){
  var w = who.toLowerCase();
  var sp = (w.indexOf("gato") >= 0 || w.indexOf("gata") >= 0) ? "Gato" : w.indexOf("coelho") >= 0 ? "Coelho" : w.indexOf("papagaio") >= 0 ? "Papagaio" : "Cachorro";
  var colors = { "Cachorro": "#b07a45", "Gato": "#e8913a", "Coelho": "#e8e0cc", "Papagaio": "#3fa34d" };
  return { sp: sp, name: who.split(",")[0], color: colors[sp], mark: "sem manchas", size: "médio", trait: "" };
}
function clinicScene(job, p){
  if(job.id === "veterinario"){
    return '<div class="v35-scene v35-vet-scene"><div class="v35-scene-tag">Consultório da ValeVet — paciente na mesa de exame</div>'
      + '<div class="v35-exam"><div class="v35-pet-on-table">' + petSVG(vetPetOf(p.who), 104) + '</div><div class="v35-table"></div>'
      + '<div class="v35-kit"><span>estetoscópio</span><span>termômetro</span><span>seringa</span><span>remédios</span></div></div>'
      + '<p class="v35-scene-cap">Examine os sinais no prontuário abaixo e escolha o diagnóstico/tratamento certo.</p></div>';
  }
  return '<div class="v35-scene v35-doc-scene"><div class="v35-scene-tag">Consultório — paciente na maca</div>'
    + '<svg viewBox="0 0 300 120" class="v35-doc-svg" role="img" aria-label="Paciente deitado na maca do consultório">'
    + '<rect x="0" y="0" width="300" height="84" fill="#dcead9"/><rect x="0" y="84" width="300" height="36" fill="#b9a06a"/>'
    + '<rect x="196" y="10" width="86" height="56" rx="4" fill="#fdfcf8" stroke="#8a7a4a" stroke-width="2"/><text x="239" y="26" text-anchor="middle" font-size="8.5" fill="#51614e" font-family="monospace">PRONTUÁRIO</text>'
    + '<line x1="206" y1="36" x2="272" y2="36" stroke="#9db98d" stroke-width="3"/><line x1="206" y1="46" x2="262" y2="46" stroke="#c9bd93" stroke-width="3"/><line x1="206" y1="56" x2="268" y2="56" stroke="#c9bd93" stroke-width="3"/>'
    + '<rect x="18" y="30" width="52" height="34" rx="4" fill="#12291e"/><polyline points="24,48 34,48 39,38 45,56 50,48 64,48" fill="none" stroke="#6cf2b0" stroke-width="2.4"/>'
    + '<g stroke="#5a4632" stroke-width="4"><line x1="96" y1="76" x2="88" y2="102"/><line x1="196" y1="76" x2="204" y2="102"/></g>'
    + '<rect x="84" y="64" width="128" height="13" rx="6" fill="#8a8f98"/><rect x="88" y="52" width="40" height="14" rx="6" fill="#fdfcf8"/>'
    + '<circle cx="106" cy="52" r="11" fill="#e8b08a"/><path d="M96 46 a11 11 0 0 1 20 0 z" fill="#5b4632"/>'
    + '<path d="M118 50 h84 a8 8 0 0 1 8 8 v6 h-100 v-8 a6 6 0 0 1 8-6z" fill="#4f83cc"/>'
    + '<circle cx="102" cy="51" r="1.8" fill="#26331f"/><path d="M100 58 q4 3 8 0" stroke="#26331f" stroke-width="1.4" fill="none"/></svg>'
    + '<p class="v35-scene-cap">Leia os sintomas no prontuário abaixo e toque no diagnóstico certo.</p></div>';
}
function clinicGame(job, J, st, deck, secs, perOk, perErr, title, intro){
  J.deck = V.shuffle(deck.slice()); J.idx = 0; J.answered = false;
  st.innerHTML = '<div class="game-stage"><h4>' + esc(title) + "</h4><p>" + esc(intro) + "</p>" + V.jobHudHTML(secs) + '<div data-clinic></div></div>';
  function show(){
    if(!CUR || J.dead) return;
    var box = qs("[data-clinic]", st); if(!box) return;
    if(J.idx >= J.deck.length){ finish34(job.min + J.ok * perOk - J.err * perErr, J.ok + " diagnósticos certos de " + J.deck.length); return; }
    J.answered = false;
    var p = J.deck[J.idx];
    box.innerHTML = clinicScene(job, p) + '<div class="v34-pat"><h5>Paciente ' + (J.idx + 1) + " de " + J.deck.length + " — " + esc(p.who) + '</h5><div class="v34-sym">' + p.sym.map(function(s){ return "<span>" + esc(s) + "</span>"; }).join("") + '</div><div class="v34-opts">'
      + p.opts.map(function(o, i){ return '<button type="button" class="v32-btn" data-v34="opt" data-i="' + i + '">' + esc(o) + "</button>"; }).join("") + '</div><div data-why></div></div>';
  }
  CUR.show = show;
  show();
  V.startTimedJob(job, secs, function(){ finish34(job.min + J.ok * perOk - J.err * perErr, J.ok + " diagnósticos certos, " + J.err + " errados"); });
}
function clinicAnswer(i){
  if(!CUR || CUR.J.dead || CUR.J.answered) return;
  var J = CUR.J, p = J.deck[J.idx]; if(!p) return;
  J.answered = true;
  var box = qs("[data-why]", stage()); if(!box) return;
  var right = i === p.right;
  if(right){ J.ok++; V.beep(880, 0.08, "sine", 0.04); } else { J.err++; V.beep(180, 0.12, "sawtooth", 0.04); }
  hud34();
  box.innerHTML = '<div class="v34-why' + (right ? "" : " err") + '"><strong>' + (right ? "Diagnóstico certo. " : "Não é esse. O certo era: " + esc(p.opts[p.right]) + ". ") + "</strong>" + esc(p.why) + '<p style="margin:8px 0 0"><button type="button" class="v32-btn gold" data-v34="next">Próximo paciente</button></p></div>';
}

/* ----- programador: jogo de digitação ----- */
var SNIPPETS = [
  'const eco = ouvirFrequencia(101.7);',
  'if (sinal.forte) registrar("contato");',
  'for (let i = 0; i < 3; i++) medir(i);',
  'function sintonizar(f) { return f * 7; }',
  'const torre = mapa.ponto("torre");',
  'while (vento.fraco) aguardar(333);',
  'agente.exemplo(relatorio.encriptar());',
  'let ruido = filtro.aplicar(sinal);',
  'if (hora === "03:33") naoResponder();',
  'console.log("vale online", vale.ok);'
];
function progGame(job, J, st){
  J.snips = V.shuffle(SNIPPETS.slice()); J.si = 0; J.done = 0; J.chars = 0; J.errs = 0;
  st.innerHTML = '<div class="game-stage"><h4>💻 TecVale — deploy das 18h</h4><p>Digite o trecho exatamente como aparece (acentos e pontuação contam). Completou, o próximo trecho entra na fila. Erros de digitação custam tempo de deploy.</p>' + V.jobHudHTML(75)
    + '<div class="v34-code" data-prog-view></div><input class="v34-typein" data-prog-in type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="comece a digitar aqui…"></div>';
  var input = qs("[data-prog-in]", st), view = qs("[data-prog-view]", st);
  function render(){
    if(!CUR || J.dead) return;
    var target = J.snips[J.si % J.snips.length], val = input.value;
    var h = "";
    for(var i = 0; i < target.length; i++){
      var cls = i < val.length ? (val[i] === target[i] ? "ok" : "bad") : (i === val.length ? "cur" : "");
      h += '<span class="' + cls + '">' + esc(target[i]) + "</span>";
    }
    view.innerHTML = h;
  }
  input.addEventListener("input", function(){
    if(!CUR || J.dead) return;
    var target = J.snips[J.si % J.snips.length], val = input.value;
    var errs = 0; for(var i = 0; i < val.length; i++) if(val[i] !== target[i]) errs++;
    if(errs > J.lastErrs){ J.errs += (errs - J.lastErrs); J.err += 0; }
    J.lastErrs = errs;
    if(val === target){
      J.done++; J.ok = J.done; J.chars += target.length; J.si++; J.lastErrs = 0; input.value = "";
      V.beep(1046, 0.07, "sine", 0.04);
      J.extra = J.done + " trecho(s) no ar · " + J.chars + " caracteres certos · " + J.errs + " erros de digitação";
      hud34();
    }
    render();
  });
  J.lastErrs = 0; J.extra = "0 trechos no ar"; hud34(); render();
  setTimeout(function(){ if(input.isConnected) input.focus(); }, 60);
  V.startTimedJob(job, 75, function(){ finish34(job.min + J.done * 1400 + J.chars * 4 - J.errs * 25, J.done + " trechos publicados, " + J.errs + " erros de digitação"); });
}

/* ----- eletricista: cabos coloridos ----- */
var WIRE_COLORS = [ ["vermelho", "#e5484d"], ["azul", "#3e8ef7"], ["amarelo", "#f5c542"], ["verde", "#46a758"], ["roxo", "#8e4ec6"], ["laranja", "#f76b15"] ];
function wireGame(job, J, st){
  J.round = 1; J.connectedTotal = 0;
  st.innerHTML = '<div class="game-stage"><h4>⚡ Cooperativa de Energia — painéis do distrito</h4><p>Toque num plugue colorido e depois no terminal da <strong>mesma cor</strong> do outro lado. Ligar cor errada é choque (e erro). Feche os painéis 1, 2 e 3 — cada um com mais cabos.</p>' + V.jobHudHTML(90) + '<div data-wire></div></div>';
  function renderRound(){
    if(!CUR || J.dead) return;
    var box = qs("[data-wire]", st); if(!box) return;
    var n = 3 + J.round;
    var cols = WIRE_COLORS.slice(0, n);
    var rights = V.shuffle(cols.slice());
    J.sel = null; J.connected = 0; J.need = n; J.cols = cols;
    box.innerHTML = '<p style="font-family:var(--mono)">Painel ' + J.round + " de 3 — " + n + ' cabos</p><div class="v34-wirewrap"><svg class="v34-wiresvg" data-wsvg></svg><div class="v34-wirecol">'
      + cols.map(function(c){ return '<button type="button" class="v34-plug" data-v34="plug" data-c="' + c[0] + '"><span class="dot" style="background:' + c[1] + '"></span>plugue ' + c[0] + "</button>"; }).join("")
      + '</div><div class="v34-wirecol">'
      + rights.map(function(c){ return '<button type="button" class="v34-sock" data-v34="sock" data-c="' + c[0] + '"><span class="dot" style="background:' + c[1] + '"></span>terminal ' + c[0] + "</button>"; }).join("")
      + '</div></div><p data-wire-msg style="font-family:var(--mono);font-size:.85rem;min-height:1.2em"></p>';
  }
  CUR.renderRound = renderRound;
  renderRound();
  V.startTimedJob(job, 90, function(){ finish34(job.min + J.connectedTotal * 260 + (J.round - 1) * 1200 - J.err * 350, J.connectedTotal + " cabos ligados, " + J.err + " choques"); });
}
function wireDraw(fromEl, toEl){
  var st = stage(); if(!st) return;
  var svg = qs("[data-wsvg]", st); if(!svg) return;
  var wrap = svg.parentElement.getBoundingClientRect(), a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  var x1 = a.right - wrap.left, y1 = a.top + a.height / 2 - wrap.top, x2 = b.left - wrap.left, y2 = b.top + b.height / 2 - wrap.top;
  var color = fromEl.getAttribute("data-c");
  var hex = "#f2d06b"; WIRE_COLORS.forEach(function(c){ if(c[0] === color) hex = c[1]; });
  var line = document.createElementNS("http://www.w3.org/2000/svg", "path");
  line.setAttribute("d", "M " + x1 + " " + y1 + " C " + (x1 + 60) + " " + y1 + ", " + (x2 - 60) + " " + y2 + ", " + x2 + " " + y2);
  line.setAttribute("stroke", hex); line.setAttribute("stroke-width", "4"); line.setAttribute("fill", "none"); line.setAttribute("stroke-linecap", "round");
  svg.appendChild(line);
}

/* ----- lixeiro: lixo caindo ----- */
var FALL_GOOD = ["lata", "garrafa", "papelão", "casca de banana", "jornal velho", "copo plástico", "sacola", "bateria velha"];
var FALL_BAD = ["celular", "carteira", "flor", "ursinho", "chave de casa", "óculos"];
function fallGame(job, J, st){
  J.score = 0; J.x = 50; J.items = []; J.spawn = 0;
  st.innerHTML = '<div class="game-stage"><h4>♻ Coleta na feira de sábado</h4><p>Mova a lata com o mouse, o dedo ou as setas ◀ ▶ e pegue só o que é <strong>lixo</strong>. Celular, carteira, flor e ursinho NÃO são lixo: se entrarem na lata, é erro.</p>' + V.jobHudHTML(60)
    + '<div class="v34-fall" data-fall><div class="v34-bin" data-bin style="left:50%">LIXO</div></div>'
    + '<p style="text-align:center;margin-top:8px"><button type="button" class="v32-btn" data-v34="fall-l">◀</button> <button type="button" class="v32-btn" data-v34="fall-r">▶</button></p></div>';
  var area = qs("[data-fall]", st), bin = qs("[data-bin]", st);
  area.addEventListener("pointermove", function(e){
    if(!CUR || J.dead) return;
    var r = area.getBoundingClientRect();
    J.x = Math.max(6, Math.min(94, (e.clientX - r.left) / r.width * 100));
    bin.style.left = J.x + "%";
  });
  V.tEvery(function(){
    if(!CUR || CUR.kind !== "lixeiro" || J.dead || !area.isConnected) return;
    J.spawn++;
    if(J.spawn % 11 === 0){
      var bad = Math.random() < 0.28;
      var name = bad ? FALL_BAD[Math.floor(Math.random() * FALL_BAD.length)] : FALL_GOOD[Math.floor(Math.random() * FALL_GOOD.length)];
      var el = document.createElement("div");
      el.className = "v34-drop" + (bad ? " bad" : "");
      el.textContent = name;
      var ix = 8 + Math.random() * 84;
      el.style.left = ix + "%"; el.style.top = "0px";
      area.appendChild(el);
      J.items.push({ el: el, x: ix, y: 0, bad: bad, name: name });
    }
    var H = area.clientHeight;
    for(var i = J.items.length - 1; i >= 0; i--){
      var it = J.items[i];
      it.y += 3.4 + J.score / 260;
      it.el.style.top = it.y + "px";
      if(it.y > H - 62 && Math.abs(it.x - J.x) < 11){
        if(it.bad){ J.err++; V.beep(170, 0.12, "sawtooth", 0.04); J.extra = "“" + it.name + "” não é lixo! Pontos: " + J.score; }
        else { J.score += it.name === "bateria velha" ? 25 : 10; J.ok = Math.floor(J.score / 10); V.beep(760, 0.05, "sine", 0.03); J.extra = "Pontos: " + J.score; }
        hud34();
        it.el.remove(); J.items.splice(i, 1);
      } else if(it.y > H - 8){ it.el.remove(); J.items.splice(i, 1); }
    }
  }, 50);
  V.startTimedJob(job, 60, function(){ finish34(job.min + J.score * 9 - J.err * 220, J.score + " pontos de coleta, " + J.err + " itens errados na lata"); });
}

/* ----- fazendeiro: plantar e colher ----- */
function farmGame(job, J, st){
  J.plots = []; J.harvest = 0; J.colhidos = 0; J.spoiled = 0;
  for(var i = 0; i < 9; i++) J.plots.push({ s: 0, t: 0 });
  st.innerHTML = '<div class="game-stage"><h4>🌾 Sítio Boa Colheita — canteiros de milho</h4><p>Toque no canteiro para avançar: <strong>preparar → plantar → regar</strong> e esperar crescer. Quando ficar <strong>dourado (maduro)</strong>, toque para colher — se demorar, estraga.</p>' + V.jobHudHTML(100) + '<div class="v34-farm" data-farm></div></div>';
  var labels = ["terra vazia<small>toque: preparar o solo</small>", "solo arado<small>toque: plantar sementes</small>", "sementes na terra<small>toque: regar com o regador</small>", "broto crescendo…<small>água e tempo fazem o resto</small>", "MILHO MADURO<small>toque: COLHER agora!</small>", "passou do ponto<small>toque: limpar o canteiro</small>"];
  function plantSVG(s){
    var soil = '<ellipse cx="40" cy="66" rx="30" ry="8" fill="#6d4a26"/>';
    if(s === 0) return '<svg viewBox="0 0 80 76" class="v35-plant">' + soil + '<path d="M18 64 q22-7 44 0" stroke="#54381c" stroke-width="3" fill="none"/></svg>';
    if(s === 1) return '<svg viewBox="0 0 80 76" class="v35-plant">' + soil + '<path d="M16 62 l48-4 M16 68 l48-3 M18 57 l44-3" stroke="#54381c" stroke-width="2.4"/></svg>';
    if(s === 2) return '<svg viewBox="0 0 80 76" class="v35-plant">' + soil + '<g fill="#f2d06b"><circle cx="28" cy="62" r="2.4"/><circle cx="40" cy="60" r="2.4"/><circle cx="52" cy="62" r="2.4"/></g><path d="M58 18 h14 l-3 10 h-8z" fill="#4f83cc"/><path d="M65 28 q2 8-3 12" stroke="#4f83cc" stroke-width="2.4" fill="none"/><g fill="#7fb2e0"><circle cx="60" cy="46" r="2"/><circle cx="66" cy="50" r="2"/></g></svg>';
    if(s === 3) return '<svg viewBox="0 0 80 76" class="v35-plant">' + soil + '<path d="M40 64 C40 48 40 40 40 30" stroke="#4a7c2f" stroke-width="4" fill="none"/><path d="M40 46 q-12-2-14-12 q11 0 14 8 M40 40 q12-2 14-12 q-11 0-14 8" fill="#6f9e4a"/></svg>';
    if(s === 4) return '<svg viewBox="0 0 80 76" class="v35-plant v35-ripe">' + soil + '<path d="M40 66 C40 46 40 34 40 18" stroke="#4a7c2f" stroke-width="4.4" fill="none"/><path d="M40 44 q-13-2-15-13 q12 0 15 9 M40 36 q13-2 15-13 q-12 0-15 9" fill="#6f9e4a"/><ellipse cx="47" cy="34" rx="6" ry="11" fill="#f2c94c" transform="rotate(18 47 34)"/><path d="M44 26 l3 3 M50 30 l3 3 M43 34 l3 3" stroke="#d9a441" stroke-width="1.6"/></svg>';
    return '<svg viewBox="0 0 80 76" class="v35-plant">' + soil + '<path d="M40 64 C38 50 34 44 28 40" stroke="#7a6a55" stroke-width="3.6" fill="none"/><path d="M33 48 q-9 4-14 0 q6-6 13-4" fill="#8a7a5a"/></svg>';
  }
  function render(){
    if(!CUR || J.dead) return;
    var box = qs("[data-farm]", st); if(!box) return;
    box.innerHTML = J.plots.map(function(p, i){ return '<button type="button" class="v34-plot s' + p.s + '" data-v34="plot" data-i="' + i + '">canteiro ' + (i + 1) + plantSVG(p.s) + labels[p.s] + "</button>"; }).join("");
  }
  CUR.renderFarm = render;
  render();
  V.tEvery(function(){
    if(!CUR || CUR.kind !== "fazendeiro" || J.dead) return;
    var now = Date.now(), changed = false;
    J.plots.forEach(function(p){
      if(p.s === 3 && now - p.t > 9000){ p.s = 4; p.t = now; changed = true; V.beep(980, 0.05, "sine", 0.03); }
      else if(p.s === 4 && now - p.t > 9000){ p.s = 5; changed = true; }
    });
    if(changed) render();
  }, 500);
  V.startTimedJob(job, 100, function(){ finish34(job.min + J.harvest - J.spoiled * 120, J.colhidos + " canteiros colhidos (" + fmtBRL(J.harvest) + " em milho), " + J.spoiled + " estragados"); });
}

/* ----- petshop (trabalho): atender os bichos ----- */
var SHOP_ANIMALS = [
  { n: "Thor (cão)", need: "comida" }, { n: "Mingau (gato)", need: "banho" }, { n: "Frida (cadela)", need: "brincar" },
  { n: "Pompom (coelho)", need: "escovar" }, { n: "Louro (papagaio)", need: "comida" }, { n: "Nina (gata)", need: "brincar" },
  { n: "Bidu (cão)", need: "banho" }, { n: "Mel (cadela)", need: "escovar" }, { n: "Zeca (gato)", need: "comida" }
];
var NEED_TXT = { comida: "está de olho no pote: quer comida!", banho: "voltou do parque coberto de lama: precisa de banho.", brincar: "não para de pular: quer brincar!", escovar: "pelo embolado: precisa de escovação." };
function petshopGame(job, J, st){
  J.deck = V.shuffle(SHOP_ANIMALS.slice()); J.idx = 0;
  st.innerHTML = '<div class="game-stage"><h4>🐾 Bicho Solto — balcão de cuidados</h4><p>Cada bicho da loja pede uma coisa. Leia o pedido e toque no cuidado certo, rápido e sem confundir.</p>' + V.jobHudHTML(75) + '<div data-shop></div></div>';
  function show(){
    if(!CUR || J.dead) return;
    var box = qs("[data-shop]", st); if(!box) return;
    if(J.idx >= J.deck.length) J.deck = V.shuffle(SHOP_ANIMALS.slice()), J.idx = 0;
    var a = J.deck[J.idx];
    var pet = vetPetOf(a.n.replace(/[()]/g, " "));
    var needIcon = { comida: '<svg viewBox="0 0 40 40" class="v35-need-ic"><ellipse cx="20" cy="27" rx="14" ry="6" fill="#c94f4f"/><ellipse cx="20" cy="24" rx="11" ry="4.4" fill="#e8a81c"/><circle cx="15" cy="21" r="3" fill="#b07a45"/><circle cx="22" cy="20" r="3.4" fill="#b07a45"/><circle cx="27" cy="22" r="2.6" fill="#b07a45"/></svg>', banho: '<svg viewBox="0 0 40 40" class="v35-need-ic"><path d="M8 22 h24 l-3 10 h-18z" fill="#7fb2e0"/><path d="M20 6 q6 8 0 12 q-6-4 0-12" fill="#4f83cc"/><circle cx="13" cy="18" r="2.6" fill="#bfe3f2"/><circle cx="26" cy="17" r="2.2" fill="#bfe3f2"/></svg>', brincar: '<svg viewBox="0 0 40 40" class="v35-need-ic"><circle cx="20" cy="20" r="12" fill="#e5484d"/><path d="M10 14 a12 12 0 0 1 16-4 M12 30 a12 12 0 0 0 17-3" stroke="#fdfcf8" stroke-width="3.4" fill="none"/></svg>', escovar: '<svg viewBox="0 0 40 40" class="v35-need-ic"><rect x="10" y="8" width="9" height="22" rx="4" fill="#8e4ec6"/><g stroke="#26331f" stroke-width="1.8"><line x1="23" y1="10" x2="31" y2="10"/><line x1="23" y1="16" x2="31" y2="16"/><line x1="23" y1="22" x2="31" y2="22"/><line x1="23" y1="28" x2="31" y2="28"/></g></svg>' }[a.need];
    box.innerHTML = '<div class="v35-scene v35-shop-scene"><div class="v35-scene-tag">Petshop Bicho Solto — baias, aquário e caminhas</div>'
      + '<div class="v35-shop-row"><div class="v35-cage">' + petSVG(pet, 96) + '<div class="v35-cage-bars"></div></div>'
      + '<div class="v35-shop-side"><div class="v35-aqua"><i></i><i></i><i></i></div><div class="v35-bed"></div></div>'
      + '<div class="v35-need"><span class="v35-need-label">ele quer:</span>' + needIcon + '</div></div>'
      + '<p class="v35-scene-cap">Leia o pedido no cartão e toque no cuidado certo.</p></div>'
      + '<div class="v34-pat"><h5>' + esc(a.n) + "</h5><p>" + esc(NEED_TXT[a.need]) + '</p><div class="v34-opts">'
      + ["comida", "banho", "brincar", "escovar"].map(function(n2){ return '<button type="button" class="v32-btn" data-v34="pact" data-n="' + n2 + '">' + ({ comida: "🍽 Dar comida", banho: "🛁 Dar banho", brincar: "🎾 Brincar", escovar: "🪮 Escovar" })[n2] + "</button>"; }).join("") + "</div></div>";
  }
  CUR.showShop = show;
  show();
  V.startTimedJob(job, 75, function(){ finish34(job.min + J.ok * 430 - J.err * 200, J.ok + " bichos atendidos, " + J.err + " cuidados trocados"); });
}

var GAMES34 = {
  medico: function(job, J, st){ clinicGame(job, J, st, PATIENTS, 110, 1500, 550, "🏥 Hospital Municipal — plantão de clínica geral", "Leia os sintomas de cada paciente e toque no diagnóstico certo. Cada caso explica o porquê ao responder."); },
  veterinario: function(job, J, st){ clinicGame(job, J, st, VETCASES, 110, 1600, 550, "✚ ValeVet — consultas do dia", "Examine cada pet, leia os sinais e toque no tratamento/diagnóstico certo. Cada caso explica o porquê."); },
  programador: progGame,
  eletricista: wireGame,
  lixeiro: fallGame,
  fazendeiro: farmGame,
  petshop: petshopGame
};
/* ---------- mercado expandido ---------- */
var MARKET34 = [
  { n: "Farinha de Trigo do Vale (1kg)", p: 900, cat: "Ingredientes", d: "Farinha fina do moinho do rio, para pães e bolos.", e: "Ingrediente de cozinha" },
  { n: "Ovos Caipira (dúzia)", p: 1400, cat: "Ingredientes", d: "Ovos de galinhas soltas do Sítio Boa Colheita.", e: "Ingrediente de cozinha" },
  { n: "Leite do Vale (1L)", p: 700, cat: "Ingredientes", d: "Leite fresco da cooperativa, garrafa de vidro retornável.", e: "Ingrediente · restaura 1 PV" },
  { n: "Açúcar Cristal (1kg)", p: 800, cat: "Ingredientes", d: "Para adoçar receitas e o café da tarde.", e: "Ingrediente de cozinha" },
  { n: "Cenoura (maço)", p: 600, cat: "Ingredientes", d: "Cenouras doces da horta do Alto.", e: "Ingrediente de cozinha" },
  { n: "Batata (kg)", p: 750, cat: "Ingredientes", d: "Batata firme, boa para sopa, purê e assado.", e: "Ingrediente de cozinha" },
  { n: "Tomate (kg)", p: 850, cat: "Ingredientes", d: "Tomates maduros da estação.", e: "Ingrediente de cozinha" },
  { n: "Queijo do Vale (peça)", p: 1800, cat: "Ingredientes", d: "Queijo curado da fazenda, o mesmo do sanduíche do Terminal.", e: "Ingrediente · restaura 2 PV" },
  { n: "Manteiga da Fazenda", p: 1200, cat: "Ingredientes", d: "Manteiga batida à mão, com sal do vale.", e: "Ingrediente de cozinha" },
  { n: "Fermento de Pão", p: 500, cat: "Ingredientes", d: "Fermento fresco da Padaria Trigo Real.", e: "Ingrediente de cozinha" },
  { n: "Chocolate em Pó", p: 1100, cat: "Ingredientes", d: "Chocolate em pó 50% cacau.", e: "Ingrediente de cozinha" },
  { n: "Frango Inteiro do Sítio", p: 2400, cat: "Ingredientes", d: "Frango caipira inteiro, pronto para assar.", e: "Ingrediente de cozinha" },
  { n: "Arroz do Vale (5kg)", p: 2100, cat: "Ingredientes", d: "Arroz soltinho das várzeas do Rio Echo.", e: "Ingrediente de cozinha" },
  { n: "Feijão Carioca (1kg)", p: 950, cat: "Ingredientes", d: "Feijão novo, cozinha rápido.", e: "Ingrediente de cozinha" },
  { n: "Azeite da Serra", p: 1900, cat: "Ingredientes", d: "Azeite de oliva das encostas, garrafa escura.", e: "Ingrediente de cozinha" },
  { n: "Mel do Apiário Municipal", p: 1600, cat: "Ingredientes", d: "Mel de flores do vale, pote de vidro.", e: "Ingrediente · restaura 1 PV" },
  { n: "Suco de Laranja da Feira", p: 800, cat: "Bebidas", d: "Espremido na hora, garrafa de 500ml.", e: "Tira a sede · restaura 1 PV" },
  { n: "Guaraná do Vale (2L)", p: 650, cat: "Bebidas", d: "Refrigerante de guaraná, o clássico dos almoços de domingo.", e: "Tira a sede" },
  { n: "Chá de Ervas do Mirante", p: 900, cat: "Bebidas", d: "Mistura de ervas do Mirante, caixa com 20 sachês.", e: "Acalma · +foco por 1 cena" },
  { n: "Vela Aromática de Lavanda", p: 1000, cat: "Casa", d: "Vela artesanal para noites de leitura.", e: "Item de casa · decoração" },
  { n: "Planta Decorativa (vaso)", p: 1500, cat: "Casa", d: "Samambaia em vaso de barro, fácil de cuidar.", e: "Item de casa · decoração" },
  { n: "Lâmpada de Led", p: 1100, cat: "Casa", d: "Lâmpada econômica para qualquer cômodo.", e: "Item de casa" },
  { n: "Pilhas AA (par)", p: 700, cat: "Casa", d: "Par de pilhas para controles e lanternas.", e: "Item de casa" },
  { n: "Ração para Cães (2kg)", p: 2600, cat: "Pets", d: "Ração completa para cães adultos.", e: "Comida de pet · alimenta seu cão" },
  { n: "Ração para Gatos (1kg)", p: 2200, cat: "Pets", d: "Ração completa para gatos, sabor frango.", e: "Comida de pet · alimenta seu gato" },
  { n: "Petisco de Frango", p: 900, cat: "Pets", d: "Petiscos macios para recompensar e fazer carinho render.", e: "Item de pet · +felicidade ao usar" },
  { n: "Brinquedo de Corda", p: 800, cat: "Pets", d: "Corda resistente para cabo de guerra.", e: "Item de pet · brincar rende mais" },
  { n: "Shampoo Pet Neutro", p: 1300, cat: "Pets", d: "Shampoo suave para banho de cães e gatos.", e: "Item de pet · banho rende mais" },
  { n: "Caminha Pet Acolchoada", p: 3500, cat: "Pets", d: "Caminha macia para o pet dormir no seu canto.", e: "Item de pet · conforto" },
  { n: "Coleira Nova", p: 1500, cat: "Pets", d: "Coleira ajustável com plaquinha para gravar o nome.", e: "Item de pet" },
  { n: "Areia para Gatos (4kg)", p: 1700, cat: "Pets", d: "Areia aglomerante para a caixa do gato.", e: "Item de pet · higiene" },
  { n: "Sementes de Milho", p: 500, cat: "Sementes", d: "Sementes selecionadas de milho do Sítio Boa Colheita.", e: "Semente · para plantar em casa" },
  { n: "Sementes de Tomate", p: 450, cat: "Sementes", d: "Tomate rasteiro de quintal.", e: "Semente · para plantar em casa" },
  { n: "Sementes de Girassol", p: 400, cat: "Sementes", d: "Girassol alto, para a cerca e para os pássaros.", e: "Semente · para plantar em casa" },
  { n: "Muda de Hortelã", p: 600, cat: "Sementes", d: "Mudinha pronta para o vaso da cozinha.", e: "Semente · para plantar em casa" }
];
function marketMsg(t, ok){ var m = document.getElementById("v34ShopMsg"); if(m){ m.textContent = t; m.className = "v32-msg " + (ok ? "ok" : "err"); } }
function renderMarket34(body){
  if(!body || qs("#v34MarketRoot", body)) return;
  var u = user();
  var cats = [];
  MARKET34.forEach(function(it){ if(cats.indexOf(it.cat) < 0) cats.push(it.cat); });
  var h = '<div class="v32-card" id="v34MarketRoot"><h3>Bom Preço do Vale — novas seções</h3>'
    + "<p>O mercado cresceu: ingredientes para cozinhar em casa, bebidas, itens de casa, seção de pets e sementes. Tudo pago com o saldo do Banco do Vale e guardado no inventário da sua ficha.</p>"
    + (u ? "<p>Seu saldo: <strong data-v34-bal>" + fmtBRL(bankBalance(u)) + "</strong></p>" : "<p>Entre na Área do Cidadão para comprar.</p>")
    + '<div class="v32-msg" id="v34ShopMsg"></div>'
    + cats.map(function(cat){
        return "<h4>" + esc(cat) + '</h4><div class="v32-grid">' + MARKET34.map(function(it, i){
          if(it.cat !== cat) return "";
          return '<div class="v32-prod"><strong>' + esc(it.n) + '</strong><span class="pr">' + fmtBRL(it.p) + "</span><p>" + esc(it.d) + '</p><span class="ef">' + esc(it.e) + "</span>"
            + (u ? '<button type="button" class="v32-btn" data-v34="mbuy" data-i="' + i + '">Comprar</button>' : "") + "</div>";
        }).join("") + "</div>";
      }).join("")
    + "</div>";
  body.insertAdjacentHTML("beforeend", h);
}
function buyMarket34(btn){
  var u = user(); if(!u) return;
  if(btn.getAttribute("data-armed") !== "1"){
    btn.setAttribute("data-armed", "1"); btn.classList.add("confirm");
    var orig = btn.textContent; btn.textContent = "Confirmar compra?";
    setTimeout(function(){ if(btn.isConnected){ btn.removeAttribute("data-armed"); btn.classList.remove("confirm"); btn.textContent = orig; } }, 3200);
    return;
  }
  var it = MARKET34[+btn.getAttribute("data-i")]; if(!it) return;
  if(!v32Debit(u, it.p, "Supermercado Bom Preço do Vale", "Compra — " + it.n)){ marketMsg("Saldo insuficiente no Banco do Vale para comprar " + it.n + ".", false); return; }
  invAddItem(u, it.n, it.cat + " · " + it.e + " · " + it.d);
  var bal = qs("[data-v34-bal]"); if(bal) bal.textContent = fmtBRL(bankBalance(u));
  marketMsg(it.n + " comprado por " + fmtBRL(it.p) + " e guardado no inventário da sua ficha.", true);
  V.beep(920, 0.06, "sine", 0.03);
}

/* ---------- cozinha de casa ---------- */
var RECIPES34 = [
  { dish: "Bolo de Cenoura com Chocolate", need: { "Cenoura (maço)": 1, "Farinha de Trigo do Vale (1kg)": 1, "Ovos Caipira (dúzia)": 1, "Chocolate em Pó": 1 }, sell: 3200, fx: "Restaura 6 PV · +moral", time: "50 min de forno" },
  { dish: "Omelete do Vale", need: { "Ovos Caipira (dúzia)": 1, "Queijo do Vale (peça)": 1 }, sell: 1500, fx: "Restaura 3 PV", time: "10 min de frigideira" },
  { dish: "Sopa de Legumes da Casa", need: { "Batata (kg)": 1, "Cenoura (maço)": 1, "Tomate (kg)": 1 }, sell: 2100, fx: "Restaura 5 PV · aquece por dentro", time: "35 min de panela" },
  { dish: "Pizza Caseira do Vale", need: { "Farinha de Trigo do Vale (1kg)": 1, "Queijo do Vale (peça)": 1, "Tomate (kg)": 1 }, sell: 3400, fx: "Restaura 7 PV · tira a fome", time: "40 min de forno" },
  { dish: "Salada da Horta", need: { "Tomate (kg)": 1, "Cenoura (maço)": 1, "Azeite da Serra": 1 }, sell: 1600, fx: "Restaura 2 PV · leve", time: "10 min de tigela" },
  { dish: "Frango Assado com Batatas", need: { "Frango Inteiro do Sítio": 1, "Batata (kg)": 1 }, sell: 3900, fx: "Restaura 8 PV · tira a fome", time: "1h10 de forno" },
  { dish: "Pão Caseiro da Manhã", need: { "Farinha de Trigo do Vale (1kg)": 1, "Fermento de Pão": 1, "Leite do Vale (1L)": 1 }, sell: 1400, fx: "Restaura 3 PV", time: "1h de crescimento e forno" },
  { dish: "Queijo com Mel do Apiário", need: { "Queijo do Vale (peça)": 1, "Mel do Apiário Municipal": 1 }, sell: 1800, fx: "Restaura 2 PV · +moral", time: "5 min de prato" }
];
function invConsume34(u, nome, qtd){
  invMutate(u, function(f){
    for(var i = f.inventario.length - 1; i >= 0 && qtd > 0; i--){
      var it = f.inventario[i];
      if(it.nome === nome){ var take = Math.min(qtd, it.qtd || 1); it.qtd = (it.qtd || 1) - take; qtd -= take; if(it.qtd <= 0) f.inventario.splice(i, 1); }
    }
  });
}
function cook34(idx){
  var u = user(); if(!u) return;
  var r = RECIPES34[idx]; if(!r) return;
  var keys = Object.keys(r.need);
  for(var i = 0; i < keys.length; i++) if(invCount(u, keys[i]) < r.need[keys[i]]){ casaMsg("Falta ingrediente para " + r.dish + ": " + keys[i] + ". Compre no Mercado.", false); return; }
  keys.forEach(function(k){ invConsume34(u, k, r.need[k]); });
  invAddItem(u, r.dish, "Prato caseiro · " + r.fx + " · vender por " + fmtBRL(r.sell));
  casaMsg(r.dish + " pronto (" + r.time + ") e guardado no seu inventário. Coma para aproveitar o efeito ou venda na própria cozinha.", true);
  V.beep(1046, 0.09, "sine", 0.04);
  renderCasa();
}
function dishAction34(dish, act){
  var u = user(); if(!u) return;
  var r = null; RECIPES34.forEach(function(x){ if(x.dish === dish) r = x; });
  if(!r || invCount(u, dish) < 1) return;
  invConsume34(u, dish, 1);
  if(act === "eat"){ casaMsg("Você comeu " + dish + ". " + r.fx + " — efeito anotado na sua ficha.", true); }
  else { v32Credit(u, r.sell, "Venda de prato caseiro — " + dish); casaMsg(dish + " vendido por " + fmtBRL(r.sell) + " — valor creditado no Banco do Vale.", true); }
  renderCasa();
}

/* ---------- casa que evolui ---------- */
var HOME_ITEMS = [
  { n: "Plantas e Vasos da Varanda", p: 900, kind: "Decoração" }, { n: "Luminária de Chão", p: 1100, kind: "Decoração" },
  { n: "Quadros do Mirante", p: 1400, kind: "Decoração" }, { n: "Tapete do Bazar", p: 2100, kind: "Decoração" },
  { n: "Estante de Livros", p: 3200, kind: "Móvel" }, { n: "Mesa de Jantar para 6", p: 3900, kind: "Móvel" },
  { n: "Sofá Grande de Tecido", p: 4500, kind: "Móvel" }, { n: "Cama King com Cabeceira", p: 5500, kind: "Móvel" },
  { n: "TV de Tela Grande", p: 6800, kind: "Móvel" }, { n: "Geladeira Nova Inox", p: 7200, kind: "Móvel" },
  { n: "Jardim com Fonte", p: 12000, kind: "Ampliação" }, { n: "Escritório em Casa", p: 15000, kind: "Ampliação" },
  { n: "Varanda Gourmet", p: 18000, kind: "Ampliação" }, { n: "Quarto Extra", p: 25000, kind: "Ampliação" },
  { n: "Piscina Pequena no Quintal", p: 30000, kind: "Ampliação" }
];
function homeStore(){ return evGet("home_v34", {}); }
function homeOf(u){ var s = homeStore(); if(!s[u]) s[u] = { owned: [] }; return s[u]; }
function homeLevel(h){
  var spent = 0; h.owned.forEach(function(n){ HOME_ITEMS.forEach(function(it){ if(it.n === n) spent += it.p; }); });
  if(spent >= 60000) return ["Casa dos sonhos do vale", spent];
  if(spent >= 30000) return ["Casa confortável e ampla", spent];
  if(spent >= 12000) return ["Casa aconchegante", spent];
  if(spent >= 3000) return ["Casa com a sua cara", spent];
  return ["Casa simples de Echo Valley", spent];
}
function buyHome34(idx){
  var u = user(); if(!u) return;
  var it = HOME_ITEMS[idx]; if(!it) return;
  var s = homeStore(); if(!s[u]) s[u] = { owned: [] }; var h = s[u];
  if(h.owned.indexOf(it.n) >= 0){ casaMsg("Sua casa já tem: " + it.n + ".", false); return; }
  if(!v32Debit(u, it.p, "Lojas da Cidade", "Casa — " + it.n)){ casaMsg("Saldo insuficiente para " + it.n + " (" + fmtBRL(it.p) + ").", false); return; }
  h.owned.push(it.n); evSet("home_v34", s);
  casaMsg(it.n + " instalado na sua casa por " + fmtBRL(it.p) + ". A casa evoluiu!", true);
  V.beep(1046, 0.09, "sine", 0.04);
  renderCasa();
}

/* ---------- pets únicos ---------- */
var PET_NAMES = {
  "Cachorro": ["Thor", "Mel", "Bidu", "Frida", "Toby", "Nina", "Rex", "Luna", "Zeca", "Pipoca"],
  "Gato": ["Mingau", "Simba", "Lua", "Tom", "Mel", "Nina", "Frajola", "Bento", "Amora", "Zé"],
  "Coelho": ["Pompom", "Cenoura", "Floquinho", "Tila", "Bolota", "Nevasca"],
  "Papagaio": ["Louro", "Verde", "Sol", "Pena", "Rio", "Bico"]
};
var PET_COLORS = {
  "Cachorro": ["#b07a45", "#6b4a2f", "#d9c8a9", "#3d3d3d", "#a85b2a", "#e8e0cc"],
  "Gato": ["#e8913a", "#8a8f98", "#2f2f33", "#f2ead8", "#b08968"],
  "Coelho": ["#e8e0cc", "#b08968", "#8a8f98", "#f7f3e8"],
  "Papagaio": ["#3fa34d", "#2b7fb8", "#e0b73c", "#c94f4f"]
};
var PET_MARKS = ["sem manchas", "pintas pelo corpo", "listras suaves", "meia-máscara no rosto", "mancha sobre um olho", "patas de outra cor"];
var PET_SIZES = ["pequeno", "médio", "grande"];
var PET_TRAITS = ["brincalhão", "dorminhoco", "comilão", "curioso", "carente", "valente", "preguiçoso", "agitado", "desconfiado", "grudento"];
var PET_FEE = { "pequeno": 6000, "médio": 10000, "grande": 15000 };
function hashStr(s){ var h = 0; for(var i = 0; i < s.length; i++){ h = (h * 31 + s.charCodeAt(i)) | 0; } return Math.abs(h); }
function petCandidates(u){
  var s = evGet("pets_v34", {}); var seedBase = (s.__seed && s.__seed[u]) || 0;
  var out = [], species = Object.keys(PET_NAMES);
  for(var k = 0; k < 4; k++){
    /* cada atributo sorteado do seu próprio hash: derivar tudo do mesmo h por
       divisores pequenos fazia os 4 candidatos saírem com porte, mancha e
       jeito idênticos — nenhum pet era único de verdade */
    var base = u + "#" + seedBase + "#" + k;
    var sp = species[hashStr(base + "#especie") % species.length];
    var size = PET_SIZES[hashStr(base + "#porte") % PET_SIZES.length];
    var names = PET_NAMES[sp], ni = hashStr(base + "#nome") % names.length;
    for(var guard = 0; guard < names.length; guard++){
      var clash = false;
      out.forEach(function(o){ if(o.sp === sp && o.name === names[ni]) clash = true; });
      if(!clash) break;
      ni = (ni + 1) % names.length;
    }
    out.push({ sp: sp, name: names[ni], color: PET_COLORS[sp][hashStr(base + "#cor") % PET_COLORS[sp].length], mark: PET_MARKS[hashStr(base + "#mancha") % PET_MARKS.length], size: size, trait: PET_TRAITS[hashStr(base + "#jeito") % PET_TRAITS.length], fee: PET_FEE[size] });
  }
  return out;
}
function petsStore(){ return evGet("pets_v34", {}); }
function petsOf(u){ var s = petsStore(); return s[u] || []; }
function petSVG(p, sz){
  sz = sz || 92;
  if(!p) return "";
  var mood = "ok";
  if(p.sick) mood = "sick";
  else if(p.care && p.born && typeof petStat === "function"){
    var w = Math.min(petStat(p, "fome"), petStat(p, "feliz"), petStat(p, "higiene"), petStat(p, "carinho"));
    if(w < 35) mood = "sad"; else if(w > 78) mood = "happy";
  }
  var col = p.color || "#b08968", dark = "#2b2118";
  var iris = p.sp === "Gato" ? "#2e7d4f" : (p.sp === "Coelho" ? "#8a3a4a" : "#5a3a1e");
  function marksSVG(){
    var d = "rgba(0,0,0,.20)";
    if(p.mark === "pintas pelo corpo") return '<circle cx="30" cy="58" r="4.6" fill="' + d + '"/><circle cx="60" cy="66" r="3.8" fill="' + d + '"/><circle cx="42" cy="50" r="3" fill="' + d + '"/>';
    if(p.mark === "listras suaves") return '<path d="M28 48 q8 5 0 11 M40 44 q8 5 0 12 M58 50 q-7 5 0 10" stroke="' + d + '" stroke-width="3" fill="none"/>';
    if(p.mark === "meia-máscara no rosto") return '<path d="M48 17 a17 17 0 0 1 0 34 z" fill="' + d + '"/>';
    if(p.mark === "mancha sobre um olho") return '<circle cx="39" cy="31" r="6.4" fill="' + d + '"/>';
    if(p.mark === "patas de outra cor") return '<rect x="29" y="72" width="8" height="8" rx="3.4" fill="' + d + '"/><rect x="57" y="72" width="8" height="8" rx="3.4" fill="' + d + '"/>';
    return "";
  }
  function eyesSVG(cy, x1, x2, r){
    x1 = x1 || 38; x2 = x2 || 58; r = r || 6.4;
    if(mood === "sick") return '<path d="M' + (x1 - 5) + ' ' + (cy - 5) + ' l' + (r * 1.6) + ' 8 M' + (x1 + 5) + ' ' + (cy - 5) + ' l-' + (r * 1.6) + ' 8 M' + (x2 - 5) + ' ' + (cy - 5) + ' l' + (r * 1.6) + ' 8 M' + (x2 + 5) + ' ' + (cy - 5) + ' l-' + (r * 1.6) + ' 8" stroke="' + dark + '" stroke-width="2.8" stroke-linecap="round"/>';
    function eye(cx){
      return '<g class="v36eye"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.62) + '" fill="' + iris + '"/><circle cx="' + cx + '" cy="' + (cy + 0.6) + '" r="' + (r * 0.34) + '" fill="#171310"/><circle cx="' + (cx - r * 0.25) + '" cy="' + (cy - r * 0.28) + '" r="' + (r * 0.23) + '" fill="#fff"/><circle cx="' + (cx + r * 0.28) + '" cy="' + (cy + r * 0.25) + '" r="' + (r * 0.12) + '" fill="#fff"/></g>';
    }
    return eye(x1) + eye(x2);
  }
  function browsSVG(){
    if(mood === "sad") return '<path d="M31 22 l12 5 M65 22 l-12 5" stroke="' + dark + '" stroke-width="2.4" stroke-linecap="round"/>';
    if(mood === "sick") return '<path d="M31 24 l12-3 M65 24 l-12-3" stroke="' + dark + '" stroke-width="2.4" stroke-linecap="round"/>';
    if(mood === "happy") return '<path d="M31 23 q6-4 12 0 M53 23 q6-4 12 0" stroke="' + dark + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    return "";
  }
  function blushSVG(){ return mood === "sick" ? "" : '<circle cx="30" cy="42" r="3.6" fill="#f2a0a0" opacity=".65"/><circle cx="66" cy="42" r="3.6" fill="#f2a0a0" opacity=".65"/>'; }
  function mouthSVG(kind){
    if(mood === "sick") return '<path d="M41 48 q4 3 7 0 q3-3 7 0" stroke="#5c6b3a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M47 50 q1 7-2 9 q-3-2-2-6 q1-3 4-3" fill="#8fae5f"/>';
    if(mood === "happy") return kind === "dog"
      ? '<path d="M39 45 q9 8 18 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M43 50 q1 7 5 7 q4 0 5-7 q-5 2.4-10 0" fill="#e77a8a"/>'
      : '<path d="M40 46 q8 7 16 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    if(mood === "sad") return '<path d="M41 51 q7-6 14 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    return '<path d="M42 46 q6 5 12 0" stroke="' + dark + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  }
  var s = '<span class="v36pet mood-' + mood + '"><svg width="' + sz + '" height="' + sz + '" viewBox="0 0 96 96" role="img" aria-label="' + escA((p.sp || "Pet") + " " + (p.name || "")) + '">';
  s += '<ellipse cx="48" cy="87" rx="27" ry="4.6" fill="rgba(0,0,0,.13)"/>';
  var tuft = '<path d="M40 19 q2-6 7-4 M47 17 q3-5 8-3" stroke="' + col + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
  if(p.sp === "Cachorro"){
    s += '<path class="v36wag" d="M71 56 q15-5 13-19" stroke="' + col + '" stroke-width="6.4" fill="none" stroke-linecap="round"/>';
    s += '<ellipse cx="47" cy="61" rx="25" ry="17" fill="' + col + '"/><ellipse cx="47" cy="67" rx="15" ry="10" fill="#ffffff" opacity=".38"/>';
    s += '<rect x="29" y="70" width="8" height="11" rx="3.6" fill="' + col + '"/><rect x="57" y="70" width="8" height="11" rx="3.6" fill="' + col + '"/>';
    s += '<path d="M31 24 q-9 15-1 25 l8-4 q-3-11-3-21z" fill="' + col + '"/><path d="M63 24 q9 15 1 25 l-8-4 q3-11 3-21z" fill="' + col + '"/>';
    s += '<path d="M32 30 q-4 9-1 16 l4-2 q-1-8-1-14z" fill="rgba(0,0,0,.16)"/><path d="M62 30 q4 9 1 16 l-4-2 q1-8 1-14z" fill="rgba(0,0,0,.16)"/>';
    s += '<circle cx="48" cy="34" r="17.4" fill="' + col + '"/>' + tuft + marksSVG();
    s += '<ellipse cx="48" cy="42" rx="8.6" ry="6.4" fill="#ffffff" opacity=".55"/><ellipse cx="48" cy="38" rx="4.2" ry="3.2" fill="#26221e"/>';
    s += eyesSVG(31) + browsSVG() + blushSVG() + mouthSVG("dog");
  } else if(p.sp === "Gato"){
    s += '<path class="v36wag" d="M69 68 q17 1 15-17" stroke="' + col + '" stroke-width="5.2" fill="none" stroke-linecap="round"/>';
    s += '<ellipse cx="47" cy="63" rx="23" ry="15.4" fill="' + col + '"/><ellipse cx="47" cy="68" rx="13.4" ry="8.6" fill="#ffffff" opacity=".38"/>';
    s += '<ellipse cx="35" cy="77" rx="6.4" ry="3.4" fill="' + col + '"/><ellipse cx="59" cy="77" rx="6.4" ry="3.4" fill="' + col + '"/>';
    s += '<path d="M33 27 l-3-14 12 7z" fill="' + col + '"/><path d="M61 27 l3-14-12 7z" fill="' + col + '"/><path d="M34 23 l-1.4-7 6.4 3.6z" fill="#f2a0a0"/><path d="M60 23 l1.4-7-6.4 3.6z" fill="#f2a0a0"/>';
    s += '<circle cx="47" cy="36" r="16.4" fill="' + col + '"/>' + tuft + marksSVG();
    s += eyesSVG(34) + browsSVG() + blushSVG();
    s += '<path d="M44.4 43 h7.2 l-3.6 4.4z" fill="#e77a8a"/>' + mouthSVG("cat");
    s += '<path d="M14 40 h13 M15 46 l12-1.6 M80 40 H67 M79 46 l-12-1.6" stroke="' + dark + '" stroke-width="1.1" opacity=".45"/>';
  } else if(p.sp === "Coelho"){
    s += '<circle cx="70" cy="68" r="6.4" fill="#ffffff" opacity=".85"/>';
    s += '<ellipse cx="47" cy="64" rx="21" ry="14.4" fill="' + col + '"/><ellipse cx="47" cy="69" rx="12" ry="8" fill="#ffffff" opacity=".4"/>';
    s += '<ellipse cx="35" cy="78" rx="6.6" ry="3.2" fill="' + col + '"/><ellipse cx="59" cy="78" rx="6.6" ry="3.2" fill="' + col + '"/>';
    s += '<ellipse cx="39" cy="15" rx="5" ry="14" fill="' + col + '" transform="rotate(-7 39 15)"/><ellipse cx="56" cy="15" rx="5" ry="14" fill="' + col + '" transform="rotate(7 56 15)"/>';
    s += '<ellipse cx="39" cy="17" rx="2.4" ry="9" fill="#f2a0a0" transform="rotate(-7 39 17)"/><ellipse cx="56" cy="17" rx="2.4" ry="9" fill="#f2a0a0" transform="rotate(7 56 17)"/>';
    s += '<circle cx="47" cy="38" r="15.4" fill="' + col + '"/>' + marksSVG();
    s += eyesSVG(36) + browsSVG() + blushSVG();
    s += '<ellipse cx="47" cy="45" rx="3.2" ry="2.4" fill="#e77a8a"/>' + mouthSVG("bun");
    if(mood !== "sick") s += '<rect x="45.4" y="49" width="3.4" height="4.6" rx="1.2" fill="#ffffff" stroke="rgba(0,0,0,.14)"/>';
  } else {
    s += '<path d="M40 74 l-3 12 M48 76 v12 M56 74 l3 12" stroke="' + col + '" stroke-width="4.4" stroke-linecap="round"/>';
    s += '<rect x="16" y="84" width="64" height="4.6" rx="2.3" fill="#7a5a34"/>';
    s += '<ellipse cx="48" cy="56" rx="17" ry="23" fill="' + col + '"/><ellipse cx="48" cy="62" rx="10.4" ry="14" fill="#ffffff" opacity=".4"/>';
    s += '<ellipse cx="33" cy="54" rx="5.4" ry="12" fill="rgba(0,0,0,.16)" transform="rotate(14 33 54)"/>';
    s += '<path d="M40 15 q2-9 8-10 q-1 7-3 10 M48 13 q4-8 10-7 q-2 7-6 9 M55 15 q6-6 11-3 q-4 6-8 7" stroke="' + col + '" stroke-width="3.6" fill="none" stroke-linecap="round"/>';
    s += '<circle cx="48" cy="29" r="12.4" fill="' + col + '"/>' + marksSVG();
    s += eyesSVG(27, 42, 54, 4.6) + browsSVG() + blushSVG();
    s += '<path d="M53 29 l12 3.4-12 5.4z" fill="#e0a73c"/><path d="M53 36.4 l7 1.4-7 3z" fill="#c78f2a"/>';
    if(mood === "sick") s += '<path d="M38 40 q5 3 10 0" stroke="#5c6b3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  }
  if(mood === "sick") s += '<ellipse cx="48" cy="58" rx="30" ry="24" fill="#86a860" opacity=".20"/><path d="M76 22 q4 6 0 9 q-4-3 0-9" fill="#7fb2e0"/>';
  s += "</svg></span>";
  return s;
}
var DECAY = { fome: 150 * 60000, feliz: 180 * 60000, higiene: 240 * 60000, carinho: 210 * 60000 };
var STAT_LBL = { fome: "Fome", feliz: "Felicidade", higiene: "Higiene", carinho: "Carinho" };
function petStat(p, k){ var v = 100 - (Date.now() - (p.care[k] || p.born)) / DECAY[k] * 100; return Math.max(0, Math.min(100, Math.round(v))); }
function petLastCare(p){ return Math.max(p.care.fome || 0, p.care.feliz || 0, p.care.higiene || 0, p.care.carinho || 0, p.born || 0); }
function petMaybeSick(p){
  if(p.sick) return;
  var neglect = Date.now() - petLastCare(p);
  if(neglect > 75 * 60000){ p.sick = { since: Date.now(), neglectH: Math.max(1, Math.round(neglect / 3600000)), doses: 0, nextDose: 0, consultPaid: false }; }
}
function adopt34(idx){
  var u = user(); if(!u) return;
  var cand = petCandidates(u)[idx]; if(!cand) return;
  if(!v32Debit(u, cand.fee, "Canil Municipal de Echo Valley", "Adoção — " + cand.name)){ casaMsg("Saldo insuficiente para a taxa de adoção de " + fmtBRL(cand.fee) + ".", false); return; }
  var s = petsStore(); if(!s[u]) s[u] = [];
  var now = Date.now();
  s[u].push({ id: "pet-" + now, sp: cand.sp, name: cand.name, color: cand.color, mark: cand.mark, size: cand.size, trait: cand.trait, born: now, care: { fome: now, feliz: now, higiene: now, carinho: now }, sick: null });
  if(!s.__seed) s.__seed = {}; s.__seed[u] = (s.__seed[u] || 0) + 1;
  evSet("pets_v34", s);
  casaMsg(cand.name + " (" + cand.sp.toLowerCase() + ", " + cand.trait + ") agora é da sua família! Cuide dele a cada ~30 minutos enquanto estiver no site.", true);
  V.beep(1046, 0.1, "sine", 0.04);
  renderCasa();
}
function rerollPets34(){
  var u = user(); if(!u) return;
  var s = petsStore(); if(!s.__seed) s.__seed = {}; s.__seed[u] = (s.__seed[u] || 0) + 1; evSet("pets_v34", s);
  renderCasa();
}
function care34(pid, stat){
  var u = user(); if(!u) return;
  var s = petsStore(), list = s[u] || [], p = null;
  list.forEach(function(x){ if(x.id === pid) p = x; });
  if(!p || p.sick) return;
  var bonus = "";
  if(stat === "fome"){
    var food = p.sp === "Gato" ? "Ração para Gatos (1kg)" : (p.sp === "Cachorro" ? "Ração para Cães (2kg)" : null);
    if(food && invCount(u, food) > 0){ invConsume34(u, food, 1); bonus = " Você usou 1 " + food + " do inventário — barriga cheia de verdade."; }
  }
  if(stat === "feliz" && invCount(u, "Petisco de Frango") > 0){ invConsume34(u, "Petisco de Frango", 1); bonus = " E um Petisco de Frango pra comemorar."; }
  if(stat === "higiene" && invCount(u, "Shampoo Pet Neutro") > 0){ invConsume34(u, "Shampoo Pet Neutro", 1); bonus = " Banho com Shampoo Pet Neutro — cheiroso por dias."; }
  p.care[stat] = Date.now();
  evSet("pets_v34", s);
  casaMsg("Você cuidou de " + p.name + ": " + STAT_LBL[stat].toLowerCase() + " restaurado." + bonus, true);
  V.beep(880, 0.07, "sine", 0.04);
  renderCasa();
}
function vetPrice(p){ return Math.min(40000, 8000 + (p.sick ? p.sick.neglectH : 1) * 2500); }
function vetConsult34(pid){
  var u = user(); if(!u) return;
  var s = petsStore(), list = s[u] || [], p = null;
  list.forEach(function(x){ if(x.id === pid) p = x; });
  if(!p || !p.sick || p.sick.consultPaid) return;
  var price = vetPrice(p);
  if(!v32Debit(u, price, "Clínica Veterinária ValeVet", "Consulta — " + p.name)){ casaMsg("Saldo insuficiente para a consulta de " + fmtBRL(price) + ".", false); return; }
  p.sick.consultPaid = true; p.sick.doses = 0; p.sick.nextDose = Date.now();
  evSet("pets_v34", s);
  casaMsg("Consulta paga (" + fmtBRL(price) + "). Diagnóstico da ValeVet: exaustão por falta de cuidado. Tratamento: 3 doses de remédio, uma a cada 90 segundos, compradas na clínica a " + fmtBRL(1500) + " cada.", true);
  renderCasa();
}
function vetDose34(pid){
  var u = user(); if(!u) return;
  var s = petsStore(), list = s[u] || [], p = null;
  list.forEach(function(x){ if(x.id === pid) p = x; });
  if(!p || !p.sick || !p.sick.consultPaid) return;
  if(Date.now() < p.sick.nextDose){ casaMsg("Ainda não é hora da próxima dose de " + p.name + ". Remédio tem horário.", false); return; }
  if(!v32Debit(u, 1500, "Clínica Veterinária ValeVet", "Remédio — dose de " + p.name)){ casaMsg("Saldo insuficiente para a dose de " + fmtBRL(1500) + ".", false); return; }
  p.sick.doses++;
  if(p.sick.doses >= 3){
    p.sick = null;
    var now = Date.now();
    p.care = { fome: now - 40 * 60000, feliz: now - 40 * 60000, higiene: now - 40 * 60000, carinho: now - 40 * 60000 };
    casaMsg(p.name + " completou o tratamento e está curado! Volte à rotina de cuidados a cada ~30 minutos.", true);
    V.beep(1046, 0.12, "sine", 0.05);
  } else {
    p.sick.nextDose = Date.now() + 90000;
    casaMsg("Dose " + p.sick.doses + " de 3 aplicada em " + p.name + ". Próxima dose em 90 segundos.", true);
  }
  evSet("pets_v34", s);
  renderCasa();
}
var PETSHOP_ITEMS = [
  { n: "Ração Premium do Bicho Solto", p: 1800, d: "Ração reforçada da loja — enche a barriga por mais tempo." },
  { n: "Petisco de Frango", p: 900, d: "O mesmo do mercado, sempre fresquinho na loja." },
  { n: "Brinquedo de Corda", p: 800, d: "Para brincar junto no pátio." },
  { n: "Shampoo Pet Neutro", p: 1300, d: "Banho cheiroso e sem lágrimas." },
  { n: "Caminha Pet Acolchoada", p: 3500, d: "O canto oficial do pet na sua casa." },
  { n: "Coleira Nova", p: 1500, d: "Com plaquinha para gravar o nome." }
];
function buyPetItem34(idx){
  var u = user(); if(!u) return;
  var it = PETSHOP_ITEMS[idx]; if(!it) return;
  if(!v32Debit(u, it.p, "Petshop Bicho Solto", "Compra — " + it.n)){ casaMsg("Saldo insuficiente para " + it.n + ".", false); return; }
  invAddItem(u, it.n, "Item de pet · " + it.d);
  casaMsg(it.n + " comprado por " + fmtBRL(it.p) + " e guardado no seu inventário.", true);
  renderCasa();
}

/* ---------- aba Casa, Cozinha & Pets ---------- */
var casaMsgTxt = "", casaMsgOk = true;
function casaMsg(t, ok){ casaMsgTxt = t; casaMsgOk = !!ok; var m = document.getElementById("v34CasaMsg"); if(m){ m.textContent = t; m.className = "v32-msg " + (ok ? "ok" : "err"); } }
function openCasaTab(){
  vidaTab = "casa";
  qsa("[data-vida-tab]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-vida-tab") === "casa"); });
  renderCasa();
}
function renderCasa(){
  var body = document.getElementById("vidaBody"); if(!body) return;
  var u = user();
  if(!u){
    body.innerHTML = '<div class="v32-card"><h3>Casa, Cozinha & Pets</h3><p>Entre na <strong>Área do Cidadão</strong> com o seu login de morador ou player para cozinhar em casa, evoluir a sua casa e cuidar dos seus pets.</p></div>';
    return;
  }
  var s = petsStore(), list = petsOf(u), changed = false;
  list.forEach(function(p){ var before = !!p.sick; petMaybeSick(p); if(!!p.sick !== before) changed = true; });
  if(changed) evSet("pets_v34", s);
  var h = homeOf(u), lvl = homeLevel(h);
  var html = '<div id="v34CasaRoot">'
    + '<div class="v32-card"><h3>Sua casa em Echo Valley</h3><p><span class="v34-house-lvl">' + esc(lvl[0]) + "</span> · investido até agora: <strong>" + fmtBRL(lvl[1]) + "</strong> · saldo: <strong>" + fmtBRL(bankBalance(u)) + "</strong></p>"
    + (h.owned.length ? "<p>Sua casa tem: " + h.owned.map(function(n){ return esc(n); }).join(" · ") + "</p>" : "<p>Sua casa ainda está no básico. Compre móveis, decorações e ampliações — tudo sai do saldo do Banco do Vale.</p>")
    + (window.casaVisualHTML ? window.casaVisualHTML(findCitizen(u)) : "")
    + '<div class="v32-grid">' + HOME_ITEMS.map(function(it, i){
        var owned = h.owned.indexOf(it.n) >= 0;
        return '<div class="v32-prod"><strong>' + esc(it.n) + '</strong><span class="pr">' + fmtBRL(it.p) + "</span><p>" + esc(it.kind) + (owned ? " · <strong>já é seu</strong>" : "") + "</p>"
          + (owned ? "" : '<button type="button" class="v32-btn" data-v34="hbuy" data-i="' + i + '">Comprar e instalar</button>') + "</div>";
      }).join("") + "</div></div>"
    + '<div class="v32-card"><h3>Cozinha de casa — livro de receitas</h3><p>Cozinhe com os ingredientes do Mercado. O prato pronto vai para o seu inventário: coma para aproveitar o efeito ou venda de volta pela cozinha.</p><div class="v32-msg" id="v34CasaMsg">' + esc(casaMsgTxt) + "</div>"
    + '<div class="v32-grid">' + RECIPES34.map(function(r, i){
        var needs = Object.keys(r.need).map(function(k){ var have = invCount(u, k); return "<tr><td>" + esc(k) + "</td><td>" + have + " / " + r.need[k] + "</td></tr>"; }).join("");
        var can = Object.keys(r.need).every(function(k){ return invCount(u, k) >= r.need[k]; });
        return '<div class="v32-prod"><strong>' + esc(r.dish) + '</strong><span class="ef">' + esc(r.fx) + " · " + esc(r.time) + '</span><table class="v32-table"><tbody>' + needs + '</tbody></table><button type="button" class="v32-btn gold" data-v34="cook" data-i="' + i + '"' + (can ? "" : " disabled") + ">Cozinhar</button></div>";
      }).join("") + "</div>"
    + (function(){
        var dishes = RECIPES34.filter(function(r){ return invCount(u, r.dish) > 0; });
        if(!dishes.length) return "<p>Nenhum prato pronto no momento — cozinhe um acima.</p>";
        return "<h4>Pratos prontos no seu inventário</h4>" + dishes.map(function(r){
          return '<div class="v34-pat"><strong>' + esc(r.dish) + "</strong> × " + invCount(u, r.dish) + " · " + esc(r.fx) + '<div class="v34-actions"><button type="button" class="v32-btn" data-v34="eat" data-d="' + escA(r.dish) + '">Comer</button><button type="button" class="v32-btn" data-v34="sell" data-d="' + escA(r.dish) + '">Vender por ' + fmtBRL(r.sell) + "</button></div></div>";
        }).join("");
      })()
    + "</div>"
    + '<div class="v32-card"><h3>Meus pets</h3><p>Pets precisam de comida, brincadeira, higiene e carinho <strong>a cada ~30 minutos</strong> enquanto você estiver no site. Quem fica sem cuidado por muito tempo adoece — e aí só a Clínica Veterinária ValeVet resolve, com consulta e remédios pagos.</p>'
    + (list.length ? '<div class="v32-grid">' + list.map(function(p){
        var bars = ["fome", "feliz", "higiene", "carinho"].map(function(k){
          var v = p.sick ? Math.min(petStat(p, k), 18) : petStat(p, k);
          return '<div class="v34-stat"><span style="width:74px">' + STAT_LBL[k] + '</span><span class="bar"><i class="' + (v < 35 ? "low" : "") + '" style="width:' + v + '%"></i></span><span>' + v + "%</span></div>";
        }).join("");
        var sickHtml = "";
        if(p.sick){
          sickHtml = '<div class="v34-why err"><strong>' + esc(p.name) + " está doente</strong> — ficou " + p.sick.neglectH + "h sem cuidado. "
            + (!p.sick.consultPaid
              ? 'Consulta na ValeVet: <strong>' + fmtBRL(vetPrice(p)) + '</strong> (o preço sobe com o tempo de descuido).<div class="v34-actions"><button type="button" class="v32-btn gold" data-v34="vet-consult" data-p="' + p.id + '">Pagar consulta na ValeVet</button></div>'
              : 'Tratamento em andamento: dose ' + p.sick.doses + ' de 3. ' + (Date.now() >= p.sick.nextDose ? "A próxima dose já pode ser dada." : "Próxima dose em " + Math.ceil((p.sick.nextDose - Date.now()) / 1000) + "s.") + '<div class="v34-actions"><button type="button" class="v32-btn gold" data-v34="vet-dose" data-p="' + p.id + '"' + (Date.now() >= p.sick.nextDose ? "" : " disabled") + ">Dar remédio — " + fmtBRL(1500) + "</button></div>")
            + "</div>";
        }
        return '<div class="v34-petcard"><div class="v34-pethead">' + petSVG(p, 92) + "<div><strong style=\"font-size:1.1rem\">" + esc(p.name) + "</strong><br>" + esc(p.sp) + " · porte " + esc(p.size) + "<br>Cor: " + esc(p.color) + " · " + esc(p.mark) + "<br>Jeito: <strong>" + esc(p.trait) + "</strong></div></div>"
          + bars + sickHtml
          + (p.sick ? "" : '<div class="v34-actions"><button type="button" class="v32-btn" data-v34="care" data-p="' + p.id + '" data-s="fome">Alimentar</button><button type="button" class="v32-btn" data-v34="care" data-p="' + p.id + '" data-s="feliz">Brincar</button><button type="button" class="v32-btn" data-v34="care" data-p="' + p.id + '" data-s="higiene">Dar banho</button><button type="button" class="v32-btn" data-v34="care" data-p="' + p.id + '" data-s="carinho">Fazer carinho</button></div>')
          + "</div>";
      }).join("") + "</div>" : "<p>Você ainda não tem pets. Adote no Canil Municipal (abaixo) — cada um é único.</p>")
    + "</div>"
    + '<div class="v32-card"><h3>Canil Municipal — adoção</h3><p>Animais à espera de um lar. Nenhum é igual ao outro: cor, manchas, tamanho e jeito são sorteados para cada um. A taxa de adoção sai do seu saldo.</p><div class="v32-grid">'
    + petCandidates(u).map(function(c, i){
        return '<div class="v34-petcard"><div class="v34-pethead">' + petSVG(c, 80) + "<div><strong>" + esc(c.name) + "</strong><br>" + esc(c.sp) + " · porte " + esc(c.size) + "<br>Cor: " + esc(c.color) + " · " + esc(c.mark) + "<br>Jeito: <strong>" + esc(c.trait) + "</strong></div></div>"
          + '<div class="v34-actions"><button type="button" class="v32-btn gold" data-v34="adopt" data-i="' + i + '">Adotar por ' + fmtBRL(c.fee) + "</button></div></div>";
      }).join("")
    + '</div><p style="margin-top:10px"><button type="button" class="v32-btn" data-v34="reroll">Ver outros animais do canil</button></p></div>'
    + '<div class="v32-card"><h3>Petshop Bicho Solto — itens para o seu pet</h3><p>Itens comprados vão para o seu inventário e são usados automaticamente nos cuidados (ração, petisco e shampoo rendem bônus).</p><div class="v32-grid">'
    + PETSHOP_ITEMS.map(function(it, i){
        return '<div class="v32-prod"><strong>' + esc(it.n) + '</strong><span class="pr">' + fmtBRL(it.p) + "</span><p>" + esc(it.d) + "</p>" + '<button type="button" class="v32-btn" data-v34="pbuy" data-i="' + i + '">Comprar</button></div>';
      }).join("")
    + "</div></div></div>";
  body.innerHTML = html;
  var m = document.getElementById("v34CasaMsg");
  if(m && casaMsgTxt){ m.textContent = casaMsgTxt; m.className = "v32-msg " + (casaMsgOk ? "ok" : "err"); }
}

/* ---------- alerta de cuidado ---------- */
function petAlertTick(){
  var u = user(); if(!u) return;
  var list = petsOf(u);
  var el = document.getElementById("v34PetAlert");
  if(!list.length){ if(el) el.remove(); return; }
  var s = petsStore(), changed = false, worst = null, worstMsg = "";
  list.forEach(function(p){
    var before = !!p.sick; petMaybeSick(p); if(!!p.sick !== before) changed = true;
    if(p.sick){ worst = p; worstMsg = p.name + " está doente! Leve à Clínica ValeVet."; }
  });
  if(changed) evSet("pets_v34", s);
  if(!worst){
    list.forEach(function(p){
      var due = Date.now() - petLastCare(p) > 30 * 60000;
      if(due && !worst){ worst = p; worstMsg = p.name + " está há mais de 30 minutos sem cuidado (comida, brincadeira, banho e carinho)."; }
    });
  }
  if(!worst){ if(el) el.remove(); return; }
  if(!el){
    el = document.createElement("div");
    el.id = "v34PetAlert"; el.className = "v34-alert";
    document.body.appendChild(el);
  }
  el.innerHTML = "<strong>Seus pets precisam de você</strong><br>" + esc(worstMsg) + '<br><button type="button" class="v32-btn gold" data-v34="pet-goto">Cuidar agora</button>';
}
setInterval(petAlertTick, 30000);
setTimeout(petAlertTick, 4000);

/* ---------- roteador de cliques v34 ---------- */
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var js = t.closest("[data-job-start]");
  if(js && JOB34MAP[js.getAttribute("data-job-start")]){ e.stopPropagation(); e.preventDefault(); startJob34(js.getAttribute("data-job-start")); return; }
  var ctab = t.closest('[data-vida-tab="casa"]');
  if(ctab){ e.stopPropagation(); e.preventDefault(); openCasaTab(); return; }
  var b = t.closest("[data-v34]"); if(!b) return;
  var act = b.getAttribute("data-v34");
  if(act === "mbuy"){ buyMarket34(b); return; }
  if(act === "cook"){ cook34(+b.getAttribute("data-i")); return; }
  if(act === "eat"){ dishAction34(b.getAttribute("data-d"), "eat"); return; }
  if(act === "sell"){ dishAction34(b.getAttribute("data-d"), "sell"); return; }
  if(act === "hbuy"){ buyHome34(+b.getAttribute("data-i")); return; }
  if(act === "adopt"){ adopt34(+b.getAttribute("data-i")); return; }
  if(act === "reroll"){ rerollPets34(); return; }
  if(act === "pbuy"){ buyPetItem34(+b.getAttribute("data-i")); return; }
  if(act === "care"){ care34(b.getAttribute("data-p"), b.getAttribute("data-s")); return; }
  if(act === "vet-consult"){ vetConsult34(b.getAttribute("data-p")); return; }
  if(act === "vet-dose"){ vetDose34(b.getAttribute("data-p")); return; }
  if(act === "pet-goto"){ var nb = qs('nav [data-page="vida"], [data-page="vida"]'); if(nb) nb.click(); openCasaTab(); return; }
  if(!CUR || CUR.J.dead) return;
  var J = CUR.J;
  if(act === "opt"){ clinicAnswer(+b.getAttribute("data-i")); return; }
  if(act === "next"){ J.idx++; if(CUR.show) CUR.show(); return; }
  if(act === "pact"){
    if(CUR.kind === "petshop" && J.idx >= J.deck.length){ finish34(J.job.min + J.ok * 430 - J.err * 200, J.ok + " animais atendidos, " + J.err + " erros"); return; }
    var a = J.deck[J.idx];
    if(a && b.getAttribute("data-n") === a.need){ J.ok++; V.beep(880, 0.07, "sine", 0.04); } else { J.err++; V.beep(180, 0.11, "sawtooth", 0.04); }
    J.idx++; hud34(); if(CUR.showShop) CUR.showShop();
    return;
  }
  if(act === "plug"){
    if(b.classList.contains("done")) return;
    qsa("[data-v34='plug']", stage()).forEach(function(x){ x.classList.remove("sel"); });
    b.classList.add("sel"); J.sel = b.getAttribute("data-c"); J.selEl = b;
    return;
  }
  if(act === "sock"){
    if(b.classList.contains("done") || !J.sel) return;
    if(b.getAttribute("data-c") === J.sel){
      b.classList.add("done"); if(J.selEl) J.selEl.classList.add("done");
      wireDraw(J.selEl, b);
      J.connected++; J.connectedTotal++; J.ok = J.connectedTotal; J.sel = null;
      V.beep(920, 0.07, "sine", 0.04); hud34();
      var msg = qs("[data-wire-msg]", stage()); if(msg) msg.textContent = "Circuito ligado. Faltam " + (J.need - J.connected) + " cabos neste painel.";
      if(J.connected >= J.need){
        if(J.round >= 3){ finish34(J.job.min + J.connectedTotal * 260 + 2400 - J.err * 350, J.connectedTotal + " cabos ligados nos 3 painéis, " + J.err + " choques"); }
        else { J.round++; if(CUR.renderRound) CUR.renderRound(); }
      }
    } else {
      J.err++; V.beep(150, 0.15, "sawtooth", 0.05);
      b.classList.add("v33-shake"); setTimeout(function(){ b.classList.remove("v33-shake"); }, 320);
      var msg2 = qs("[data-wire-msg]", stage()); if(msg2) msg2.textContent = "CHOQUE! Esse terminal não é da cor " + J.sel + ".";
      hud34();
    }
    return;
  }
  if(act === "plot"){
    var p = J.plots[+b.getAttribute("data-i")]; if(!p) return;
    if(p.s === 0){ p.s = 1; }
    else if(p.s === 1){ p.s = 2; }
    else if(p.s === 2){ p.s = 3; p.t = Date.now(); }
    else if(p.s === 4){ var v = 900 + Math.floor(Math.random() * 600); J.harvest += v; J.colhidos++; J.ok = J.colhidos; p.s = 0; V.beep(980, 0.06, "sine", 0.04); }
    else if(p.s === 5){ J.spoiled++; p.s = 0; }
    J.extra = "Colhido: " + fmtBRL(J.harvest) + " · " + J.colhidos + " canteiros · " + J.spoiled + " estragados";
    hud34();
    if(CUR.renderFarm) CUR.renderFarm();
    return;
  }
  if(act === "fall-l"){ J.x = Math.max(6, J.x - 9); var bn = qs("[data-bin]", stage()); if(bn) bn.style.left = J.x + "%"; return; }
  if(act === "fall-r"){ J.x = Math.min(94, J.x + 9); var bn2 = qs("[data-bin]", stage()); if(bn2) bn2.style.left = J.x + "%"; return; }
}, true);
document.addEventListener("keydown", function(e){
  if(!CUR || CUR.kind !== "lixeiro" || CUR.J.dead) return;
  var bn = qs("[data-bin]", stage()); if(!bn) return;
  if(e.key === "ArrowLeft"){ CUR.J.x = Math.max(6, CUR.J.x - 6); bn.style.left = CUR.J.x + "%"; }
  if(e.key === "ArrowRight"){ CUR.J.x = Math.min(94, CUR.J.x + 6); bn.style.left = CUR.J.x + "%"; }
});

/* ---------- enhancer: abas, trabalhos, mercado, casa ---------- */
setInterval(function(){
  try{
    var tabs = qs(".vida-tabs");
    if(tabs && !qs('[data-vida-tab="casa"]', tabs)){
      var btn = document.createElement("button");
      btn.type = "button"; btn.setAttribute("data-vida-tab", "casa"); btn.textContent = "Casa, Cozinha & Pets";
      tabs.appendChild(btn);
    }
    qsa("table").forEach(function(tb){
      var firstTh = qs("thead th", tb);
      if(firstTh && firstTh.textContent === "Trabalho" && !tb.getAttribute("data-v34job")){
        tb.setAttribute("data-v34job", "1");
        var u = user();
        var tbody = qs("tbody", tb); if(!tbody) return;
        tbody.insertAdjacentHTML("beforeend", JOBS34.map(function(j){
          return "<tr><td><strong>" + j.name + "</strong></td><td>" + j.place + "</td><td>" + j.diff + "</td><td>" + fmtBRL(j.min) + " a " + fmtBRL(j.max) + " · " + j.hours + "h</td><td>" + j.mech + "</td><td>" + (u ? '<button type="button" class="v32-btn gold" data-job-start="' + j.id + '">Trabalhar</button>' : '<span class="v32-pill">entre para trabalhar</span>') + "</td></tr>";
        }).join(""));
      }
    });
    var body = document.getElementById("vidaBody");
    if(body && vidaTab === "mercado") renderMarket34(body);
    if(body && vidaTab === "casa" && !qs("#v34CasaRoot", body)) renderCasa();
  }catch(err){}
}, 900);
setInterval(function(){
  var root = document.getElementById("v34CasaRoot");
  if(root && root.isConnected && vidaTab === "casa") renderCasa();
}, 30000);

})();
