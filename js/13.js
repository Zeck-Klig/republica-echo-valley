/* ================= EXPANSÃO v24 — CADASTRO DE MORADORES, FICHAS WHOGERE E NPCs ================= */
function escA(s){ return esc(s == null ? "" : s).replace(/"/g, "&quot;"); }
function evLines(txt){ return (txt || "").split("\n").map(function(x){ return x.trim(); }).filter(function(x){ return x; }); }

/* ---------- Persistência dos moradores: novos cadastros, edições do mestre e exclusões ---------- */
var EV_BUILTIN_CITIZENS = CITIZENS.map(function(c){ return c.username; });
(function(){
  var deleted = evGet("citizens_deleted", []);
  for(var i = CITIZENS.length - 1; i >= 0; i--){ if(deleted.indexOf(CITIZENS[i].username) >= 0) CITIZENS.splice(i, 1); }
  var edits = evGet("citizens_edits", {});
  CITIZENS.forEach(function(c){
    var st = edits[c.username];
    if(st){ for(var k in st){ if(k !== "username") c[k] = st[k]; } enrichCitizen(c); }
  });
  var extras = evGet("citizens_extra", []);
  extras.forEach(function(c){
    var exists = false;
    for(var j = 0; j < CITIZENS.length; j++) if(CITIZENS[j].username === c.username) exists = true;
    if(!exists){ enrichCitizen(c); Array.prototype.push.call(CITIZENS, c); }
  });
})();
function evSerializeCitizen(c){ try{ return JSON.parse(JSON.stringify(c)); }catch(e){ return null; } }
function evSaveExtraCitizens(){
  var list = [];
  CITIZENS.forEach(function(c){ if(EV_BUILTIN_CITIZENS.indexOf(c.username) < 0){ var s = evSerializeCitizen(c); if(s) list.push(s); } });
  evSet("citizens_extra", list);
}
function evSaveCitizenRecord(c){
  if(!c) return;
  if(EV_BUILTIN_CITIZENS.indexOf(c.username) >= 0){
    var edits = evGet("citizens_edits", {});
    var s = evSerializeCitizen(c);
    if(s){ edits[c.username] = s; evSet("citizens_edits", edits); }
  } else evSaveExtraCitizens();
}
var _evCitizensPush = CITIZENS.push.bind(CITIZENS);
CITIZENS.push = function(){ var r = _evCitizensPush.apply(null, arguments); evSaveExtraCitizens(); return r; };
function evCitizenType(c){
  if(!c) return "comum";
  if(c.accountType === "player") return "player";
  if(c.accountType === "npc" || EV_BUILTIN_CITIZENS.indexOf(c.username) >= 0) return "npc";
  return "comum";
}

/* ---------- dados de vida (profissão/trabalho/renda/rotina) usados pela gestão do mestre ----------
   A função lifeFor do portal vive dentro de uma expansão encapsulada e não é acessível daqui;
   esta cópia local cobre os 5 moradores originais e usa c.lifeData para cadastrados/editados. */
var EV_LIFE_BUILTIN = {"maria.silva":{"profissao":"Merendeira — Escola Municipal","trabalho":"Escola Municipal Professora Helena Prado","renda":"1,5 salário mínimo","rotina":["05h40 — acorda, prepara o café e a marmita da Júlia","06h30 — leva a Júlia à escola e fica para o turno da merenda","13h — volta para casa, cuida do quintal e das contas","18h — ajuda a Júlia com a lição; às quartas, reunião de pais","21h30 — anota as despesas no caderno da cozinha"],"casaNota":"Casa de tijolo à vista, construída pelo pai de Antônio. O quintal tem a mangueira plantada no ano em que Júlia nasceu."},"joao.pereira":{"profissao":"Motoboy e entregador autônomo","trabalho":"Entregas no Centro e no Bairro Norte","renda":"2 salários mínimos (variável)","rotina":["07h — revisa a moto e confere os pedidos do dia","08h às 18h — entregas pela cidade; almoço no Sabor do Vale quando a rota permite","19h — jantar com Carla; série na sala","Sábado de manhã — manutenção da moto na garagem improvisada"],"casaNota":"Casa geminada alugada há 4 anos. João e Carla juntam para a entrada do financiamento."},"ana.costa":{"profissao":"Designer gráfica freelancer","trabalho":"Trabalha de casa, para clientes de fora do vale","renda":"2,5 salários mínimos (variável)","rotina":["08h30 — café com Lua no quintal pequeno","09h às 17h — trabalho no escritório, com pausas para a gata","18h — corrida leve até a orla, três vezes por semana","Noite — leitura na sala; às sextas, videochamada com a mãe"],"casaNota":"Casa pequena e clara, comprada com a herança da avó. Ana pintou cada cômodo de uma cor."},"carlos.mendes":{"profissao":"Comerciante — loja de materiais de construção","trabalho":"Loja Mendes Materiais, Rua do Comércio","renda":"4 salários mínimos","rotina":["06h30 — abre a loja com o primeiro café do bar ao lado","12h — almoço em casa com Rosa, religiosamente","18h30 — fecha a loja; varanda com Rosa ao entardecer","Domingo — churrasco pequeno com Pedro, quando ele vem da capital"],"casaNota":"Casa ampla de esquina, a maior da rua. A varanda é o ponto de encontro dos vizinhos mais antigos."},"lucia.ferreira":{"profissao":"Aposentada — ex-professora da rede municipal","trabalho":"Voluntária na Biblioteca Pública, às terças","renda":"Benefício do INSS + BPC","rotina":["06h — rega o jardim antes do sol esquentar","09h — missa ou visita às amigas da rua, conforme o dia","Terças — voluntariado na biblioteca, na sala infantil","16h — chá da tarde com a vizinha Dona Cida","Domingo — almoço com Marta, quando ela vem visitar"],"casaNota":"Casa da família Ferreira há mais de 50 anos. Lúcia conhece cada rangido do assoalho pelo nome."}};
function evLifeOf(c){
  var empty = { profissao: "", trabalho: "", renda: "", rotina: [], casaNota: "" };
  if(!c) return empty;
  var base = EV_LIFE_BUILTIN[c.username] || empty;
  var ld = c.lifeData || {};
  return {
    profissao: ld.profissao || base.profissao || "",
    trabalho: ld.trabalho || base.trabalho || "",
    renda: ld.renda || base.renda || "",
    rotina: (ld.rotina && ld.rotina.length) ? ld.rotina : (base.rotina || []),
    casaNota: ld.casaNota || base.casaNota || ""
  };
}

/* ---------- Cadastro externo: tipo de conta + campos comuns novos ---------- */
var EV_KNOWN_CITIZENS = {};
CITIZENS.forEach(function(c){ EV_KNOWN_CITIZENS[c.username] = 1; });
document.getElementById("citizenRegisterForm").addEventListener("submit", function(){
  var u = document.getElementById("regUser").value.trim();
  if(EV_KNOWN_CITIZENS[u]) return; /* cadastro duplicado recusado pelo handler original: nada a complementar */
  var c = findCitizen(u);
  if(!c) return;
  EV_KNOWN_CITIZENS[u] = 1;
  var typeEl = document.querySelector('input[name="regType"]:checked');
  c.accountType = (typeEl && typeEl.value === "player") ? "player" : "comum";
  var rg = document.getElementById("regRg").value.trim();
  if(rg) c.rg = rg;
  c.lifeData = {
    profissao: document.getElementById("regJob").value.trim(),
    trabalho: document.getElementById("regWork").value.trim(),
    renda: document.getElementById("regIncome").value.trim(),
    rotina: evLines(document.getElementById("regRoutine").value)
  };
  evSaveExtraCitizens();
  if(currentCitizen === c) renderCitizenPanel();
});

/* ---------- Aba "Minha Ficha de Personagem" no painel do cidadão ---------- */
var _setCitTabV24 = setCitizenTab;
setCitizenTab = function(tab){
  _setCitTabV24(tab);
  var p = document.getElementById("citizenPaneFicha");
  if(p) p.classList.toggle("hidden", tab !== "ficha");
  if(tab === "ficha") whgRenderFichaPane();
};
var _renderCitV24 = renderCitizenPanel;
renderCitizenPanel = function(){
  _renderCitV24();
  var c = currentCitizen;
  var fb = document.getElementById("citizenTabFicha");
  if(fb) fb.classList.toggle("hidden", !(c && c.accountType === "player"));
  if(c && c.accountType === "player" && citizenTab === "ficha") whgRenderFichaPane();
};

/* ---------- Central: aba Moradores & Fichas (só o mestre) ---------- */
CENTRAL_TAB_LABELS.residents = "Moradores & Fichas";
var _setSecTabV24 = setSecureTab;
setSecureTab = function(tab){
  _setSecTabV24(tab);
  var rv = document.getElementById("residentsView");
  if(rv) rv.classList.toggle("hidden", tab !== "residents");
  var tb = document.getElementById("tabResidents");
  if(tb) tb.classList.toggle("active", tab === "residents");
  if(tab === "residents") resRender();
};
var _renderAgentV24 = renderAgentArea;
renderAgentArea = function(){
  _renderAgentV24();
  var tb = document.getElementById("tabResidents");
  if(tb) tb.style.display = isMaster(currentAgent) ? "" : "none";
};
(function(){
  var g = document.querySelector("#agentGuide ol");
  if(g){
    var li = document.createElement("li");
    li.innerHTML = "<strong>Moradores &amp; Fichas (só o mestre REMOVIDO):</strong> gestão dos moradores NPCs da cidade — cadastrar, editar e excluir — e leitura das fichas de personagem dos moradores-players, incluindo a Área do Mestre de cada ficha (invisível para os players).";
    g.appendChild(li);
  }
})();

/* ---------- Fichas: armazenamento ---------- */
function whgFichasAll(){ return evGet("fichas", {}); }
function whgFichaOf(username){
  var f = whgFichasAll()[username] || null;
  /* Rebalanceamento v39: fichas salvas antes da regra única recebem os novos
     atributos fixos da classe (18 pontos) e o PV atual é limitado ao novo máximo. */
  if(f && f.classe && f.balanceV !== "v39" && typeof WHG_CLASSES !== "undefined" && WHG_CLASSES[f.classe]){
    var fx = null, pvMax = null;
    WHG_CLASSES[f.classe].sections.forEach(function(s){ s.items.forEach(function(it){
      if(it.ty === "attrs" && it.fixed) fx = it.fixed;
      if(it.ty === "combat") pvMax = parseInt(it.v.PV, 10);
    }); });
    if(fx){
      f.vals = f.vals || {};
      WHG_ATTRS.forEach(function(a){ f.vals["attr_" + a[0]] = String(fx[a[0]]); });
      if(pvMax && f.vals.pv_atual != null && f.vals.pv_atual !== "" && parseInt(f.vals.pv_atual, 10) > pvMax) f.vals.pv_atual = String(pvMax);
      f.balanceV = "v39";
      whgSaveFicha(username, f);
    }
  }
  return f;
}
function whgSaveFicha(username, ficha){ var all = whgFichasAll(); all[username] = ficha; evSet("fichas", all); }
function whgStampNow(){ return todayBR() + " · " + evNowTime(); }
/* ---------- Textos e estruturas das 8 classes ---------- */
var WHG_MASTER_COMMON = [
  { f: "m_sens", l: "Sensibilidade", ty: "text" },
  { f: "m_sint", l: "Sintonia", ty: "text" },
  { f: "m_ruido", l: "Ruído", ty: "text" },
  { f: "m_exp", l: "Exposição", ty: "text" },
  { f: "m_comp", l: "Compatibilidade", ty: "text" },
  { f: "m_passo", l: "Passo Fantasma", ty: "text" },
  { f: "m_monit", l: "Monitoramento / gatilhos", ty: "area" },
  { f: "m_naodesc", l: "Informações que o personagem ainda não descobriu", ty: "area" },
  { f: "m_conseq", l: "Consequências futuras", ty: "area" }
];
var WHG_CLASS_ORDER = ["exsoldado", "religioso", "cientista", "sensitivo", "agente", "sobrevivente", "jornalista", "cultista"];
var WHG_CLASSES = {
exsoldado: {
  nome: "Ex-Soldado", titulo: "FICHA DE PERSONAGEM — EX-SOLDADO",
  frase: "Você aprendeu a sobreviver antes de aprender a perguntar por quê.",
  intro: [
    "Você já fez parte de uma estrutura que sabe coisas que a população comum não sabe. Você conhece operações, protocolos, armas, investigação e situações em que informações incompletas podem matar pessoas.",
    "Você também ouviu falar de coisas que nunca apareceram nos relatórios oficiais. Entre elas, um nome: WHORGOD. Você não sabe exatamente o que o projeto fazia, mas sabe que existia — e sabe que algumas pessoas ligadas a ele desapareceram, foram transferidas ou simplesmente deixaram de responder. Você não sabe se alguém ainda está procurando por você, mas aprendeu a não ignorar essa possibilidade.",
    "Você serviu nas forças armadas e teve contato indireto com operações relacionadas ao projeto. Em algum momento, você viu coisas que não conseguiu explicar. Depois disso, sua relação com o projeto terminou — ou pelo menos foi o que disseram."
  ],
  seguir: "Não entregue todas as informações que possui. Observe quem pergunta sobre você. Observe quem parece saber mais do que deveria. Se alguém mencionar WHORGOD, não presuma que essa pessoa está do seu lado. E nunca esqueça: algumas pessoas sabem que você esteve lá.",
  sections: [
    { n: "01", t: "Identidade", items: [
      { f: "nome", l: "Nome", ty: "text" }, { f: "idade", l: "Idade", ty: "text" },
      { f: "pronomes", l: "Pronomes", ty: "text" }, { f: "ocupacao", l: "Ocupação atual", ty: "text" },
      { f: "funcao_militar", l: "Antiga função militar", ty: "text" }, { f: "unidade", l: "Unidade / Corporação", ty: "text" },
      { f: "tempo_servico", l: "Tempo de serviço", ty: "text" } ] },
    { n: "02", t: "Características", items: [
      { ty: "attrs", fixed: { FOR: 4, DES: 4, CON: 4, INT: 2, SAB: 3, CAR: 1 } }, { ty: "combat", pvBase: 10, v: { PV: "14", CA: "14", INI: "+4", MOV: "9 m", RM: "8" } } ] },
    { n: "03", t: "Perícias — escolha 5", items: [
      { f: "pericias", ty: "checks", limit: 5, items: ["Armas de Fogo", "Tática Militar", "Atletismo", "Sobrevivência", "Percepção", "Investigação", "Furtividade", "Medicina de Campo", "Intimidação", "Direção", "Explosivos", "Eletrônica", "Interrogatório"] } ] },
    { n: "04", t: "Conhecimento Militar", items: [
      { ty: "info", html: "<p>Você conhece procedimentos que a maioria das pessoas não conhece. Você sabe:</p><ul><li>identificar formação e comportamento básico de equipes armadas;</li><li>reconhecer procedimentos de segurança;</li><li>identificar posições defensivas;</li><li>avaliar rotas de fuga;</li><li>reconhecer quando uma operação está sendo conduzida de maneira profissional;</li><li>reconhecer equipamentos militares básicos;</li><li>identificar sinais de vigilância;</li><li>reconhecer protocolos de comunicação;</li><li>identificar quando alguém está tentando esconder uma operação.</li></ul><p><strong>Conhecimento sobre o Projeto WHORGOD</strong> — você ouviu falar do Projeto, mas não conhece toda a estrutura. O que sabe: o projeto existe; possui ligação com operações de pesquisa e inteligência; alguns assuntos relacionados ao projeto não aparecem em registros públicos; pessoas que trabalharam próximas demais do projeto podem continuar sendo observadas; alguns antigos integrantes simplesmente deixaram de responder. Você não sabe exatamente por quê.</p>" } ] },
    { n: "05", t: "Aviso Pessoal", items: [
      { ty: "info", html: "<p>Você recebeu uma recomendação que nunca esqueceu:</p><p><em>“Se alguém do WHORGOD aparecer perguntando por você, não conte tudo.”</em></p><p>Você não sabe se isso foi uma ameaça, conselho ou paranóia de alguém.</p>" } ] },
    { n: "06", t: "Habilidades", items: [
      { ty: "info", html: "<p><span class='ab-name'>Treinamento de Campo</span><br />Uma vez por combate ou perseguição, você pode realizar um movimento adicional. Esse movimento não permite realizar dois ataques completos.</p><p><span class='ab-name'>Procedimento Tático</span><br />Uma vez por cena, você pode perguntar ao Mestre: “Qual seria a decisão taticamente mais segura nesta situação?” O Mestre responde de acordo com aquilo que seu personagem saberia.</p><p><span class='ab-name'>Sobreviver Sob Pressão</span><br />Quando estiver em perigo imediato, recebe +2 em testes relacionados a fuga, cobertura, sobrevivência e avaliação de ameaça.</p>" } ] },
    { n: "07", t: "Personalidade", items: [
      { f: "pers_mundo", l: "Minha ideia sobre o mundo", ty: "area" }, { f: "pers_qualidade", l: "Minha maior qualidade", ty: "text" },
      { f: "pers_defeito", l: "Meu maior defeito", ty: "text" }, { f: "pers_medo", l: "Meu maior medo", ty: "text" },
      { f: "pers_controle", l: "O que me faz perder o controle", ty: "area" }, { f: "pers_proteger", l: "O que eu faria para proteger alguém", ty: "area" },
      { f: "pers_jamais", l: "O que eu jamais faria", ty: "area" } ] },
    { n: "08", t: "Vínculos", items: [
      { f: "vinc_deixou", l: "Pessoa que deixei para trás", ty: "text" }, { f: "vinc_confia", l: "Pessoa que ainda confio", ty: "text" },
      { f: "vinc_perdoar", l: "Pessoa que não consigo perdoar", ty: "text" }, { f: "vinc_grupo", l: "Por que continuo ajudando este grupo", ty: "area" } ] },
    { n: "09", t: "História", items: [
      { ty: "info", html: "<p>Você participou de operações que nunca apareceram nos jornais. Uma dessas operações envolveu uma instalação relacionada ao Projeto WHORGOD. Durante a operação, você percebeu que alguns soldados começaram a apresentar paranoia, insônia, comportamento estranho, medo de rádios e relatos de vozes. Você também ouviu alguma coisa atrás de uma porta reforçada. Você nunca descobriu o que havia lá. Depois disso, deixou o serviço.</p>" },
      { f: "historia", l: "Minha história, nas minhas palavras", ty: "area" } ] },
    { n: "10", t: "Segredo do Personagem", items: [
      { ty: "info", html: "<p>Você sabe que o WHORGOD não é apenas um projeto científico comum. Você suspeita que eles sabem muito mais do que dizem. Você não sabe o quanto.</p>" },
      { f: "segredo", l: "Meu segredo", ty: "area" } ] },
    { n: "11", t: "Equipamentos Iniciais", items: [
      { f: "equip", ty: "checks", items: ["Arma de fogo autorizada", "Munição", "Faca", "Kit médico", "Lanterna", "Rádio", "Mochila", "Documento de identificação", "Equipamento pessoal"] },
      { f: "equip_outros", l: "Outros", ty: "text" } ] }
  ],
  masterExtra: [
    { f: "mx_observado", l: "Está sendo observado? (Sim / Não)", ty: "text" },
    { f: "mx_interesse", l: "Nível de interesse do WHORGOD", ty: "text" },
    { f: "mx_contato", l: "Último contato registrado", ty: "text" },
    { f: "mx_pessoa", l: "Pessoa do WHORGOD associada", ty: "text" },
    { f: "mx_gatilhos", l: "Gatilhos (rádio · frequência alta · instalação militar · porta reforçada · voz atrás de parede · uniforme WHORGOD · outro)", ty: "area" }
  ]
},
religioso: {
  nome: "O Religioso", titulo: "FICHA DE PERSONAGEM — O RELIGIOSO",
  frase: "Você passou a vida procurando por uma resposta. Agora alguma coisa começou a responder.",
  intro: [
    "Sua fé não é apenas uma parte da sua vida. Ela é a forma como você entende o mundo. Você acredita que existe um caminho correto para a salvação e que as pessoas estão perdidas quando se afastam dele.",
    "Você não é necessariamente uma pessoa má. Mas você acredita que está tentando salvar as pessoas — e, para você, salvar alguém pode significar fazê-lo abandonar aquilo que considera errado. Você pode ser gentil, carismático e acolhedor. Também pode ser insistente. Pode tentar convencer alguém de que sua fé é a única verdadeira. Pode interpretar acontecimentos como sinais. Pode acreditar que sofrimento possui um propósito. Pode enxergar determinadas escolhas como pecado.",
    "Você vivia sua religião de maneira ativa: participava de sua comunidade, realizava orações, estudava sua fé e tentava levar outras pessoas para o mesmo caminho. Talvez tenha escolhido essa vida por convicção. Talvez por medo. Talvez porque alguma coisa aconteceu e você acreditou ter recebido um sinal."
  ],
  seguir: "Sua fé deve ser importante para você. Você não precisa convencer todos imediatamente, mas você acredita que existe uma verdade e um caminho de salvação. Quando algo inexplicável acontecer, sua primeira tendência será procurar significado dentro daquilo em que acredita. E se alguém estiver perdido, você vai querer mostrar o caminho.",
  sections: [
    { n: "01", t: "Identidade", items: [
      { f: "nome", l: "Nome", ty: "text" }, { f: "idade", l: "Idade", ty: "text" },
      { f: "pronomes", l: "Pronomes", ty: "text" }, { f: "religiao", l: "Religião / tradição", ty: "text" },
      { f: "funcao", l: "Função religiosa", ty: "text" }, { f: "comunidade", l: "Comunidade", ty: "text" } ] },
    { n: "02", t: "Características", items: [
      { ty: "attrs", fixed: { FOR: 1, DES: 1, CON: 4, INT: 2, SAB: 5, CAR: 5 } }, { ty: "combat", pvBase: 6, v: { PV: "10", CA: "11", INI: "+1", MOV: "9 m", RM: "10" } } ] },
    { n: "03", t: "Perícias", items: [
      { f: "pericias", ty: "checks", items: ["Teologia", "Ocultismo", "Persuasão", "Empatia", "Intuição", "Liderança", "História", "Investigação", "Medicina", "Percepção"] } ] },
    { n: "04", t: "Sua Fé", items: [
      { f: "fe_alem", l: "O que você acredita que existe além do mundo físico?", ty: "area" },
      { f: "fe_salvador", l: "O que você acredita ser o “Salvador”?", ty: "area" },
      { f: "fe_salvo", l: "O que significa ser salvo?", ty: "area" },
      { f: "fe_pecado", l: "Qual é seu maior pecado?", ty: "area" },
      { f: "fe_abandonar", l: "O que você não consegue abandonar?", ty: "area" } ] },
    { n: "05", t: "Rituais", items: [
      { ty: "info", html: "<p><span class='ab-name'>Ritual I — Oração de Escuta</span><br />Objetivo: tentar ouvir o Salvador. Preparação: silêncio, objeto de fé, concentração, repetição de oração conhecida. Teste: SAB + Teologia. Sucesso: uma sensação ou resposta. Sucesso alto: mensagem parcialmente compreensível. Falha: nada acontece. Falha crítica: algo responde. Custo: pode gerar Ruído.</p><p><span class='ab-name'>Ritual II — Vigília</span><br />O personagem permanece acordado durante determinado período realizando oração contínua. Pode revelar padrões, sonhos acordados, ruídos, palavras e símbolos. O Mestre determina o resultado.</p><p><span class='ab-name'>Ritual III — O Chamado</span><br />O personagem tenta estabelecer uma conexão consciente. Requisito: local isolado. Custo: +1 Ruído mínimo. Existe uma possibilidade de resposta — o personagem não sabe qual.</p><p><span class='ab-name'>Ritual IV — A Resposta</span><br />Disponível somente após determinada descoberta. O personagem faz uma pergunta. O Mestre pode responder através de voz, sonho, rádio, texto, outra pessoa, coincidência ou símbolo. A resposta pode ser verdadeira, incompleta ou interpretada incorretamente.</p>" } ] },
    { n: "06", t: "Mandamento Pessoal", items: [
      { ty: "info", html: "<p>Você acredita que recebeu uma ordem. Essa ordem pode ou não ter vindo do Salvador. Você ainda não sabe.</p>" },
      { f: "mandamento", l: "A ordem que acredito ter recebido", ty: "area" } ] },
    { n: "07", t: "Habilidade — Oração", items: [
      { ty: "info", html: "<p><span class='ab-name'>Oração</span><br />Uma vez por sessão, você pode realizar uma oração especial. O Mestre determina se nada acontece, algo acontece, algo responde ou algo acontece de maneira diferente do esperado.</p>" } ] },
    { n: "08", t: "Personalidade", items: [
      { f: "pers_virtude", l: "Minha maior virtude", ty: "text" }, { f: "pers_pecado", l: "Meu maior pecado", ty: "text" },
      { f: "pers_medo", l: "Meu maior medo", ty: "text" }, { f: "pers_desmorona", l: "O que faria minha fé desmoronar", ty: "area" },
      { f: "pers_cresce", l: "O que faria minha fé crescer", ty: "area" }, { f: "pers_salvar", l: "Quem eu quero salvar", ty: "text" } ] },
    { n: "09", t: "História", items: [
      { ty: "info", html: "<p>Você sempre acreditou que determinadas experiências eram espirituais. Depois de começar a investigar os acontecimentos recentes, percebeu que alguns sinais se repetem: a mesma sensação, o mesmo som, a mesma presença. Você começou a acreditar que o Salvador está tentando falar novamente.</p>" },
      { f: "historia", l: "Minha história, nas minhas palavras", ty: "area" } ] }
  ],
  masterExtra: [
    { f: "mx_rit_func", l: "Rituais que realmente funcionam", ty: "area" },
    { f: "mx_rit_dif", l: "Rituais que funcionam de maneira diferente", ty: "area" },
    { f: "mx_rit_perigo", l: "Rituais que são perigosos", ty: "area" },
    { f: "mx_salvador", l: "Identidade real do “Salvador”", ty: "text" },
    { f: "mx_responde", l: "O que está respondendo", ty: "area" },
    { f: "mx_mensagem", l: "Próxima mensagem", ty: "area" }
  ]
},
cientista: {
  nome: "O Civil / Cientista", titulo: "FICHA DE PERSONAGEM — CIVIL / CIENTISTA",
  frase: "Se existe um fenômeno, deve existir uma forma de medi-lo.",
  intro: [
    "Você acredita que existe uma explicação. Talvez ainda não saiba qual. Mas ela existe. Enquanto outras pessoas falam sobre sinais, milagres, entidades ou acontecimentos sobrenaturais, você procura dados. Você observa. Mede. Compara. Registra.",
    "Você não precisa negar aquilo que está acontecendo. Só não aceita uma explicação sem evidências.",
    "Você trabalhava ou estudava em uma área técnica ou científica — engenharia, física, computação, medicina, eletrônica, matemática, pesquisa — ou qualquer outra área que tenha ensinado você a resolver problemas através de evidências."
  ],
  seguir: "Meça antes de concluir. Registre antes de esquecer. Compare antes de acreditar. Se duas coisas parecem relacionadas, descubra se realmente estão. E quando uma coisa impossível acontecer, não diga imediatamente que é impossível. Primeiro descubra o que realmente aconteceu.",
  sections: [
    { n: "01", t: "Identidade", items: [
      { f: "nome", l: "Nome", ty: "text" }, { f: "idade", l: "Idade", ty: "text" },
      { f: "pronomes", l: "Pronomes", ty: "text" }, { f: "profissao", l: "Profissão", ty: "text" },
      { f: "especializacao", l: "Especialização", ty: "text" } ] },
    { n: "02", t: "Características", items: [
      { ty: "attrs", fixed: { FOR: 1, DES: 2, CON: 3, INT: 5, SAB: 4, CAR: 3 } },
      { ty: "combat", pvBase: 5, v: { PV: "8", CA: "12", INI: "+2", MOV: "9 m", RM: "9" } } ] },
    { n: "03", t: "Perícias", items: [
      { f: "pericias", ty: "checks", items: ["Ciências", "Computação", "Eletrônica", "Engenharia", "Investigação", "Medicina", "Matemática", "Física", "Análise de Dados", "Programação", "Percepção"] } ] },
    { n: "04", t: "Princípio", items: [
      { ty: "info", html: "<p>Você acredita: <em>“Se podemos medir, podemos entender.”</em> Mas existe uma coisa que está começando a desafiar essa ideia.</p>" } ] },
    { n: "05", t: "Conhecimento", items: [
      { ty: "info", html: "<p>Você reconhece: padrões; inconsistências; erros instrumentais; comportamento eletrônico anormal; dados manipulados; sinais artificiais.</p>" } ] },
    { n: "06", t: "Equipamentos", items: [
      { ty: "info", html: "<p>Você pode operar equipamentos Whogere com maior facilidade. Quando realiza calibração: INT + Eletrônica.</p>" },
      { f: "equip_notas", l: "Equipamentos que opero / observações", ty: "area" } ] },
    { n: "07", t: "Análise", items: [
      { ty: "info", html: "<p><span class='ab-name'>Análise</span><br />Uma vez por cena, pode escolher uma evidência e perguntar: “Qual é a explicação mais provável usando aquilo que sabemos?” O Mestre fornece uma hipótese baseada nas informações disponíveis.</p>" },
      { f: "analises", l: "Registro das minhas análises", ty: "area" } ] },
    { n: "08", t: "Personalidade", items: [
      { f: "pers_provar", l: "O que quero provar", ty: "area" }, { f: "pers_duvida", l: "Minha maior dúvida", ty: "text" },
      { f: "pers_qualidade", l: "Minha maior qualidade", ty: "text" }, { f: "pers_defeito", l: "Meu maior defeito", ty: "text" },
      { f: "pers_abandonar", l: "O que me faria abandonar a ciência", ty: "area" } ] },
    { n: "09", t: "História", items: [
      { ty: "info", html: "<p>Você começou investigando fenômenos que pareciam erros de equipamentos. Então percebeu que os erros aconteciam de maneira consistente. Isso significa que talvez não sejam erros.</p>" },
      { f: "historia", l: "Minha história, nas minhas palavras", ty: "area" } ] }
  ],
  masterExtra: [
    { f: "mx_descoberta", l: "Descoberta científica destinada ao personagem", ty: "area" },
    { f: "mx_hip_correta", l: "Hipótese correta", ty: "area" },
    { f: "mx_hip_errada", l: "Hipótese errada que ele acredita", ty: "area" },
    { f: "mx_dados", l: "Dados que foram manipulados", ty: "area" },
    { f: "mx_whg_sabe", l: "O que WHORGOD sabe sobre ele", ty: "area" }
  ]
},
sensitivo: {
  nome: "O Sensitivo", titulo: "FICHA DE PERSONAGEM — O SENSITIVO",
  frase: "Você não sabe o que está acontecendo. Só sabe que alguma coisa está errada.",
  intro: [
    "Você sempre percebeu coisas que as outras pessoas parecem não perceber. Talvez seja um arrepio sem motivo. Uma sensação ruim quando entra em determinado lugar. Um zumbido no ouvido que desaparece quando você vai embora. Um sonho que parece mais real do que deveria. Às vezes você olha para alguém e simplesmente sente que há alguma coisa errada.",
    "Você não precisa acreditar em Deus. Não precisa acreditar em espíritos. Não precisa acreditar em fantasmas, extraterrestres ou qualquer outra explicação sobrenatural. Na verdade, talvez você seja justamente a pessoa que mais tenta encontrar uma explicação racional para aquilo que sente. O problema é que algumas coisas não desaparecem porque você não acredita nelas.",
    "Você aprendeu a conviver com suas percepções. Talvez tenha tentado ignorá-las. Talvez tenha contado para alguém e sido chamado de estranho. Talvez tenha começado a anotar sonhos, padrões e sensações. Talvez tenha desenvolvido uma atenção incomum aos pequenos detalhes. Você continuou sua vida — até começar a perceber que algumas dessas sensações parecem estar relacionadas umas às outras."
  ],
  seguir: "Não tente explicar imediatamente aquilo que sente. Observe. Preste atenção. Confie na sua percepção, mas não necessariamente na sua interpretação. Você sente alguma coisa. Isso não significa que sabe o que é.",
  sections: [
    { n: "01", t: "Identidade", items: [
      { f: "nome", l: "Nome", ty: "text" }, { f: "idade", l: "Idade", ty: "text" },
      { f: "pronomes", l: "Pronomes", ty: "text" }, { f: "ocupacao", l: "Ocupação", ty: "text" },
      { f: "origem", l: "Origem", ty: "text" }, { f: "cresceu", l: "Onde cresceu", ty: "text" } ] },
    { n: "02", t: "Quem é Você?", items: [
      { ty: "info", html: "<p>O Sensitivo não precisa acreditar em espíritos, deuses, extraterrestres ou qualquer explicação sobrenatural. Talvez você chame o que sente de intuição. Talvez seja ansiedade. Talvez sejam coincidências. Talvez você simplesmente tenha aprendido a perceber coisas que outras pessoas ignoram.</p>" },
      { f: "quem_primeira", l: "Quando você percebeu pela primeira vez que era diferente?", ty: "area" },
      { f: "quem_sente", l: "O que você costuma sentir antes de alguma coisa acontecer?", ty: "area" },
      { f: "quem_explicacao", l: "Você acredita que seus sentimentos têm alguma explicação?", ty: "sel", opts: ["Sim", "Não", "Talvez", "Nunca pensei nisso"] },
      { f: "quem_faz", l: "O que você faz quando sente que alguma coisa está errada?", ty: "area" } ] },
    { n: "03", t: "Características", items: [
      { ty: "attrs", fixed: { FOR: 1, DES: 4, CON: 2, INT: 4, SAB: 5, CAR: 2 } },
      { ty: "combat", pvBase: 5, v: { PV: "7", CA: "14", INI: "+4", MOV: "9 m", RM: "10" } } ] },
    { n: "04", t: "Perícias — escolha 5", items: [
      { f: "pericias", ty: "checks", limit: 5, items: ["Percepção", "Intuição", "Furtividade", "Investigação", "Concentração", "Sobrevivência", "Empatia", "Atenção", "Arte", "Fotografia", "Escuta", "Orientação", "Medicina", "Psicologia", "Eletrônica"] } ] },
    { n: "05", t: "Sensibilidade", items: [
      { ty: "info", html: "<p>Você percebe coisas que outras pessoas não percebem. Não significa necessariamente que você saiba o que está percebendo. Pode ser: uma mudança repentina no ambiente; uma sensação de estar sendo observado; uma alteração na temperatura; um ruído que ninguém mais escuta; uma presença que não consegue localizar; uma sensação de perigo; uma mudança estranha na luz; uma pessoa que parece “diferente”; uma sensação de familiaridade em um lugar desconhecido; uma impressão de que alguma coisa acabou de acontecer.</p><p><strong>Regra</strong> — quando algo relacionado à Frequência está próximo, o Mestre pode permitir que o Sensitivo perceba antes dos outros. Isso não significa que ele recebe automaticamente a resposta. O Mestre descreve a sensação, não necessariamente sua causa: “Você sente que há alguma coisa atrás da porta” — e não “Há uma criatura atrás da porta”.</p>" } ] },
    { n: "06", t: "Intuição", items: [
      { ty: "info", html: "<p>O Sensitivo possui uma percepção que nem sempre consegue explicar racionalmente. Uma vez diante de uma situação estranha, você pode dizer ao Mestre: “O que eu sinto sobre isso?” O Mestre pode responder com uma sensação: segurança, perigo, familiaridade, estranheza, presença, ausência, urgência, desconforto, atração, repulsa, reconhecimento. A sensação não precisa explicar o motivo.</p>" } ] },
    { n: "07", t: "Percepção Anômala", items: [
      { ty: "info", html: "<p>Quando alguma coisa está interferindo na realidade, você pode perceber pequenos sinais. <strong>Som</strong> — você escuta uma frequência, voz ou ruído que os outros não percebem. <strong>Visão</strong> — movimento, sombra, distorção ou mudança de luz. <strong>Tato</strong> — vibração, pressão, frio, calor ou contato. <strong>Olfato</strong> — um cheiro que não deveria estar presente. <strong>Sensação</strong> — você simplesmente sabe que alguma coisa mudou.</p>" } ] },
    { n: "08", t: "O Corpo Percebe Primeiro", items: [
      { f: "reacoes", ty: "checks", items: ["Zumbido no ouvido", "Arrepios", "Náusea", "Dor de cabeça", "Pressão nos ouvidos", "Calafrios", "Tremores", "Formigamento", "Sensação de queda", "Alteração da percepção de tempo", "Dificuldade para respirar", "Sensação de estar sendo observado"] },
      { f: "reacao_outro", l: "Outro", ty: "text" }, { f: "reacao_comum", l: "Minha reação mais comum", ty: "text" } ] },
    { n: "09", t: "Sonhos", items: [
      { ty: "info", html: "<p>Seus sonhos podem ser diferentes dos sonhos comuns. Você pode sonhar com lugares onde nunca esteve, pessoas que não conhece, acontecimentos que ainda não ocorreram, símbolos, sons, números, conversas, paisagens impossíveis e lugares que parecem familiares.</p>" },
      { f: "sonhos_como", l: "Como são meus sonhos?", ty: "area" }, { f: "sonhos_repete", l: "Existe algo que aparece repetidamente?", ty: "area" } ] },
    { n: "10", t: "Percepção de Padrões", items: [
      { ty: "info", html: "<p>Você costuma perceber pequenas coisas: uma sequência de números, um som repetido, uma pessoa aparecendo em lugares diferentes, uma luz que pisca sempre no mesmo intervalo, uma frase que aparece várias vezes, uma coincidência que parece importante.</p>" },
      { f: "padroes", l: "O que você costuma notar que outras pessoas ignoram?", ty: "area" } ] },
    { n: "11", t: "Concentração", items: [
      { ty: "info", html: "<p>Quando você se concentra completamente em alguma coisa, o restante do ambiente pode desaparecer. Teste: SAB + Concentração. Em situações apropriadas, o Mestre pode permitir que você ignore distrações, identifique um som específico, perceba pequenas alterações, acompanhe uma presença, mantenha contato com uma manifestação ou perceba detalhes escondidos no ambiente. Porém, concentração excessiva pode aumentar o desgaste mental.</p>" } ] },
    { n: "12", t: "Expressão Sensitiva", items: [
      { ty: "info", html: "<p>Nem todo Sensitivo percebe a Frequência da mesma maneira. Marque as formas como ela normalmente chega até você:</p>" },
      { f: "expressao", ty: "checks", items: ["Sons", "Visões", "Sonhos", "Sensações físicas", "Intuição", "Emoções", "Padrões", "Cheiros", "Toque", "Alterações em equipamentos"] },
      { f: "expressao_outro", l: "Outro", ty: "text" }, { f: "expressao_principal", l: "Minha forma principal de percepção", ty: "text" } ] },
    { n: "13", t: "Como Você Interpreta Isso?", items: [
      { f: "interp_oque", l: "O que você acha que são essas sensações?", ty: "area" },
      { f: "interp_contou", l: "Você já contou para alguém?", ty: "sel", opts: ["Sim", "Não"] },
      { f: "interp_reacao", l: "Se contou, como a pessoa reagiu?", ty: "text" },
      { f: "interp_ignora", l: "Você tenta ignorar essas sensações?", ty: "sel", opts: ["Sempre", "Às vezes", "Nunca"] },
      { f: "interp_porque", l: "Por quê?", ty: "area" } ] },
    { n: "14", t: "Personalidade", items: [
      { f: "pers_qualidade", l: "Minha maior qualidade", ty: "text" }, { f: "pers_defeito", l: "Meu maior defeito", ty: "text" },
      { f: "pers_medo", l: "Meu maior medo", ty: "text" }, { f: "pers_desejo", l: "Meu maior desejo", ty: "text" },
      { f: "pers_conforto", l: "O que me deixa confortável?", ty: "text" }, { f: "pers_desconforto", l: "O que me deixa imediatamente desconfortável?", ty: "text" },
      { f: "pers_proteger", l: "O que eu faria para proteger alguém?", ty: "area" }, { f: "pers_limite", l: "Meu limite moral", ty: "area" } ] },
    { n: "15", t: "Vínculos", items: [
      { f: "vinc_confia", l: "Pessoa em quem mais confio", ty: "text" }, { f: "vinc_proteger", l: "Pessoa que quero proteger", ty: "text" },
      { f: "vinc_conhece", l: "Pessoa que conhece minhas percepções", ty: "text" }, { f: "vinc_naoacredita", l: "Pessoa que não acredita em mim", ty: "text" },
      { f: "vinc_acredita", l: "Pessoa que acredita demais em mim", ty: "text" } ] },
    { n: "16", t: "História", items: [ { f: "historia", l: "Minha história", ty: "area" } ] },
    { n: "17", t: "Segredo", items: [
      { ty: "info", html: "<p>Existe alguma coisa que você percebeu, viu ou sentiu e nunca contou a ninguém.</p>" },
      { f: "segredo", l: "Meu segredo", ty: "area" } ] },
    { n: "18", t: "Equipamentos", items: [
      { f: "equip", ty: "checks", items: ["Celular", "Lanterna", "Fones de ouvido", "Caderno", "Gravador", "Câmera", "Objeto pessoal", "Mochila"] },
      { f: "equip_outro", l: "Outro", ty: "text" },
      { f: "equip_apego", l: "Objeto ao qual sou apegado", ty: "text" }, { f: "equip_porque", l: "Por que ele é importante?", ty: "area" } ] }
  ],
  masterExtra: [
    { f: "mx_nat_tipo", l: "Natureza da sensibilidade", ty: "sel", opts: ["Biológica", "Psicológica", "Frequencial", "Extradimensional", "Desconhecida", "Outra"] },
    { f: "mx_nat_oque", l: "O que realmente acontece quando ele sente alguma coisa?", ty: "area" },
    { f: "mx_verdadeiras", l: "Percepções verdadeiras", ty: "area" },
    { f: "mx_incompletas", l: "Percepções incompletas", ty: "area" },
    { f: "mx_enganadas", l: "Percepções que podem ser enganadas", ty: "area" },
    { f: "mx_naopercebe", l: "Coisas que ele ainda não consegue perceber", ty: "area" },
    { f: "mx_gatilhos", l: "Gatilhos (frequência · sinal Whogere · Dark Wind · equipamento · local · pessoa · entidade · sonho · som · palavra · símbolo)", ty: "area" },
    { f: "mx_manifest", l: "Manifestações (primeira · última · intensidade atual · próxima possível · o que acontece quando é intensa)", ty: "area" },
    { f: "mx_freq_ouve", l: "Frequência — consegue ouvir?", ty: "sel", opts: ["Não", "Parcialmente", "Sim"] },
    { f: "mx_freq_ent", l: "Consegue perceber entidades?", ty: "sel", opts: ["Não", "Às vezes", "Sim"] },
    { f: "mx_freq_dw", l: "Consegue perceber o Dark Wind?", ty: "sel", opts: ["Não", "Indiretamente", "Sim"] },
    { f: "mx_freq_alt", l: "Consegue perceber alterações causadas pela Frequência?", ty: "sel", opts: ["Não", "Parcialmente", "Sim"] },
    { f: "mx_comp_bio", l: "Compatibilidade biológica / consequência da compatibilidade", ty: "area" },
    { f: "mx_pf", l: "Passo Fantasma — como a Frequência influencia o PF", ty: "area" },
    { f: "mx_verdade", l: "Verdade oculta (o que ele acredita × o que realmente está acontecendo × o que ele ainda não pode descobrir)", ty: "area" },
    { f: "mx_evolucao", l: "Evolução (primeiro contato · primeiro contato consciente · primeira resposta · primeira percepção errada · primeira vez que salvou alguém)", ty: "area" }
  ]
},
agente: {
  nome: "O Agente Whogere", titulo: "FICHA DE PERSONAGEM — AGENTE WHORGOD",
  frase: "Você não foi colocado no grupo para ajudá-los.",
  intro: [
    "Você possui uma identidade que não pode revelar. Para os outros, você é apenas uma pessoa comum. Seu emprego, sua história e seu motivo para estar naquele grupo são uma cobertura. Sua verdadeira função é observar.",
    "Você foi colocado ali para descobrir o que essas pessoas sabem, o que estão encontrando e até onde suas investigações chegaram. Você possui instruções. Possui contatos. Possui uma organização esperando informações suas. E sabe que, se sua identidade for descoberta, tudo muda.",
    "Você trabalhava para o WHORGOD. Sua função oficial é outra. Essa identidade deve parecer suficientemente verdadeira para ninguém questioná-la."
  ],
  seguir: "Observe. Registre. Não revele sua verdadeira identidade. Depois de cada encontro, você deverá informar ao WHORGOD o que aconteceu. Você decide quanto da verdade vai entregar: pode ser completamente leal, pode esconder informações, pode mentir, pode começar a questionar suas ordens. Mas lembre-se: o WHORGOD também está observando você.",
  sections: [
    { n: "01", t: "Identidade", items: [
      { f: "nome_real", l: "Nome real", ty: "text" }, { f: "nome_grupo", l: "Nome utilizado pelo grupo", ty: "text" },
      { f: "idade", l: "Idade", ty: "text" }, { f: "pronomes", l: "Pronomes", ty: "text" },
      { f: "of_profissao", l: "Identidade oficial — profissão declarada", ty: "text" }, { f: "of_funcao", l: "Identidade oficial — função no grupo", ty: "text" },
      { f: "of_historia", l: "Identidade oficial — história que contará aos outros", ty: "area" },
      { f: "whg_codigo", l: "Identidade WHORGOD — código do agente", ty: "text" }, { f: "whg_nivel", l: "Identidade WHORGOD — nível de autorização", ty: "text" },
      { f: "whg_superior", l: "Identidade WHORGOD — superior responsável", ty: "text" }, { f: "whg_canal", l: "Identidade WHORGOD — canal de comunicação", ty: "text" } ] },
    { n: "02", t: "Função Falsa", items: [
      { f: "funcao_falsa", l: "Função falsa (escolher)", ty: "sel", opts: ["Técnico de manutenção", "Segurança particular", "Motorista", "Pesquisador assistente", "Técnico de informática", "Médico/enfermeiro", "Consultor", "Jornalista", "Voluntário", "Sobrevivente", "Outro"] },
      { f: "ident_falsa", l: "Minha identidade falsa", ty: "text" },
      { f: "como_conheci", l: "Como conheci o grupo?", ty: "area" },
      { f: "porque_acreditam", l: "Por que eles acreditariam em mim?", ty: "area" } ] },
    { n: "03", t: "Características", items: [
      { ty: "attrs", fixed: { FOR: 3, DES: 4, CON: 3, INT: 3, SAB: 3, CAR: 2 } }, { ty: "combat", pvBase: 8, v: { PV: "11", CA: "14", INI: "+4", MOV: "9 m", RM: "8" } } ] },
    { n: "04", t: "Perícias — escolha 5", items: [
      { f: "pericias", ty: "checks", limit: 5, items: ["Furtividade", "Investigação", "Armas de Fogo", "Interrogatório", "Persuasão", "Enganação", "Computação", "Percepção", "Tática", "Criptografia", "Sobrevivência", "Disfarce"] } ] },
    { n: "05", t: "Missão", items: [
      { ty: "info", html: "<p><strong>Objetivo principal: OBSERVAR.</strong> Você deve descobrir: quem apresenta sinais de sensibilidade; quem teve contato com a Frequência; quais equipamentos estão sendo utilizados; quais informações o grupo descobriu; se alguém possui conhecimento que não deveria possuir.</p>" } ] },
    { n: "06", t: "Regra de Lealdade", items: [
      { ty: "info", html: "<p>Você possui três níveis de lealdade: <strong>WHORGOD</strong>, <strong>GRUPO</strong> e <strong>VOCÊ MESMO</strong> — cada um de 0 a 5. Esses valores são preenchidos pelo Mestre. Você não precisa saber os números. Suas decisões podem alterar esses valores.</p>" } ] },
    { n: "07", t: "Relatório Obrigatório — Relatório WHORGOD", items: [
      { ty: "info", html: "<p>Após toda sessão, você deverá enviar seu relatório ao Mestre através do canal privado definido para o personagem. O relatório não deve ser escrito como jogador — você deve escrevê-lo como o agente.</p>" },
      { f: "rel_agente", l: "Agente", ty: "text" }, { f: "rel_sessao", l: "Sessão nº", ty: "text" }, { f: "rel_data", l: "Data", ty: "text" },
      { f: "rel_1", l: "1. Integrantes presentes", ty: "area" }, { f: "rel_2", l: "2. Eventos relevantes", ty: "area" },
      { f: "rel_3", l: "3. Informações descobertas pelo grupo", ty: "area" }, { f: "rel_4", l: "4. Informações sobre a Frequência", ty: "area" },
      { f: "rel_5", l: "5. Comportamento anormal observado", ty: "area" }, { f: "rel_6", l: "6. Equipamentos encontrados/utilizados", ty: "area" },
      { f: "rel_7", l: "7. Pessoas que considero relevantes", ty: "area" }, { f: "rel_8", l: "8. Pessoas que considero perigosas", ty: "area" },
      { f: "rel_9", l: "9. Alguém demonstrou Sensibilidade?", ty: "sel", opts: ["Não observado", "Possivelmente", "Sim", "Evidência forte"] },
      { f: "rel_9quem", l: "9. Quem?", ty: "text" },
      { f: "rel_10", l: "10. O grupo sabe sobre o WHORGOD?", ty: "sel", opts: ["Não", "Suspeita", "Sabe parcialmente", "Sabe demais"] },
      { f: "rel_11", l: "11. Informações omitidas deste relatório", ty: "area" }, { f: "rel_12", l: "12. Avaliação pessoal", ty: "area" },
      { f: "rel_13", l: "13. Minha recomendação ao WHORGOD", ty: "area" } ] },
    { n: "08", t: "Protocolo de Contato", items: [
      { ty: "info", html: "<p>Você pode enviar informações ao WHORGOD fora da sessão. Porém: o Mestre não precisa responder imediatamente. O contato pode receber resposta, ordem, silêncio, nova missão, ameaça, informação ou informação deliberadamente incompleta.</p>" },
      { f: "contatos", l: "Registro dos meus contatos com o WHORGOD", ty: "area" } ] },
    { n: "09", t: "Habilidades", items: [
      { ty: "info", html: "<p><span class='ab-name'>Identidade Operacional</span><br />Você possui documentação e treinamento suficientes para sustentar sua identidade falsa.</p><p><span class='ab-name'>Acesso Restrito</span><br />Você pode ter acesso a documentos e equipamentos que outros personagens não possuem.</p><p><span class='ab-name'>Protocolo WHORGOD</span><br />Uma vez por sessão, pode perguntar: “Existe algum protocolo conhecido para esta situação?” O Mestre fornece aquilo que o agente saberia.</p><p><span class='ab-name'>Mentir é Parte do Trabalho</span><br />Recebe +2 em testes relacionados à manutenção da identidade falsa.</p><p><span class='ab-name'>Treinamento de Campo</span><br />Uma vez por combate ou perseguição, pode realizar um movimento adicional.</p>" } ] },
    { n: "10", t: "O Que o Agente Sabe", items: [
      { f: "sabe", ty: "checks", items: ["Projeto WHORGOD", "Sinal Whogere", "Equipamentos de frequência", "Anomalias", "Relatórios classificados", "Casos de exposição", "Pessoas desaparecidas", "Protocolos de contenção"] },
      { f: "nivel_conhecimento", l: "Nível real de conhecimento", ty: "text" } ] },
    { n: "11", t: "Segredo", items: [
      { ty: "info", html: "<p>Você recebeu uma ordem simples: <em>“Se a Frequência responder, não responda.”</em> Você não sabe por que essa ordem existe. Ou talvez saiba.</p>" },
      { f: "segredo", l: "Meu segredo", ty: "area" } ] }
  ],
  masterExtra: [
    { f: "mx_leal_whg", l: "Lealdade atual — WHORGOD (0–5)", ty: "text" },
    { f: "mx_leal_grupo", l: "Lealdade atual — GRUPO (0–5)", ty: "text" },
    { f: "mx_leal_propria", l: "Lealdade atual — PRÓPRIA (0–5)", ty: "text" },
    { f: "mx_estado", l: "Estado da missão", ty: "sel", opts: ["Cumprindo", "Questionando", "Comprometido", "Traindo WHORGOD", "Traindo o grupo", "Dupla lealdade", "Indefinido"] },
    { f: "mx_whg_acredita", l: "O que WHORGOD acredita sobre o agente", ty: "area" },
    { f: "mx_whg_naosabe", l: "O que WHORGOD não sabe", ty: "area" },
    { f: "mx_ordens", l: "Ordens futuras", ty: "area" },
    { f: "mx_falsas", l: "Informações falsas fornecidas ao agente", ty: "area" },
    { f: "mx_mudar", l: "Eventos que podem fazer o agente mudar de lado", ty: "area" }
  ]
},
sobrevivente: {
  nome: "O Sobrevivente", titulo: "FICHA DE PERSONAGEM — O SOBREVIVENTE",
  frase: "Você não sabe o que aconteceu. Só sabe que saiu vivo.",
  intro: [
    "Você já passou por alguma coisa que deveria ter matado você. Você não gosta de falar sobre isso. Talvez ninguém acreditasse na história. Talvez você mesmo tenha dificuldade para lembrar de tudo. Mas você aprendeu uma coisa: sobreviver vem antes de entender.",
    "Você sabe encontrar abrigo, improvisar, observar o ambiente e perceber quando alguma coisa está prestes a dar errado. Enquanto outras pessoas podem parar para discutir o que está acontecendo, você já está pensando em como sair dali.",
    "Você aprendeu a sobreviver com pouco. Talvez tenha passado por situações perigosas, trabalhado em ambientes difíceis, viajado sozinho ou simplesmente aprendido na prática. Mas existe algo no seu passado que você não consegue explicar completamente."
  ],
  seguir: "Primeiro sobreviva. Depois faça perguntas. Não confie cegamente em lugares, pessoas ou situações que parecem seguras demais. Se alguma coisa parecer errada, não espere ter certeza absoluta para se preparar. Você já aprendeu que esperar pode custar caro.",
  sections: [
    { n: "01", t: "Identidade", items: [
      { f: "nome", l: "Nome", ty: "text" }, { f: "idade", l: "Idade", ty: "text" },
      { f: "pronomes", l: "Pronomes", ty: "text" }, { f: "profissao", l: "Profissão", ty: "text" } ] },
    { n: "02", t: "Características", items: [
      { ty: "attrs", fixed: { FOR: 3, DES: 4, CON: 4, INT: 1, SAB: 4, CAR: 2 } },
      { ty: "combat", pvBase: 8, v: { PV: "12", CA: "14", INI: "+4", MOV: "9 m", RM: "9" } } ] },
    { n: "03", t: "Perícias — escolha 5", items: [
      { f: "pericias", ty: "checks", limit: 5, items: ["Sobrevivência", "Furtividade", "Percepção", "Atletismo", "Primeiros Socorros", "Investigação", "Intuição", "Improvisação", "Escalada", "Orientação"] } ] },
    { n: "04", t: "O Incidente", items: [
      { f: "inc_onde", l: "Onde aconteceu?", ty: "text" }, { f: "inc_quando", l: "Quando?", ty: "text" },
      { f: "inc_quem", l: "Quem estava comigo?", ty: "area" }, { f: "inc_morreu", l: "Quem morreu?", ty: "area" },
      { f: "inc_lembro", l: "O que eu lembro?", ty: "area" }, { f: "inc_nao_lembro", l: "O que não consigo lembrar?", ty: "area" } ] },
    { n: "05", t: "O Que Você Sabe", items: [
      { ty: "info", html: "<p>Você sobreviveu a um incidente relacionado à Frequência. Você não sabe explicar como. Durante o incidente: ouviu uma transmissão; respondeu de alguma maneira; perdeu parte da memória; sobreviveu enquanto outras pessoas morreram. Você não lembra o que respondeu.</p>" } ] },
    { n: "06", t: "Instinto de Sobrevivência", items: [
      { ty: "info", html: "<p><span class='ab-name'>Instinto de Sobrevivência</span><br />Quando estiver em perigo imediato: SAB + Sobrevivência pode revelar uma ameaça que o personagem ainda não compreende conscientemente.</p>" } ] },
    { n: "07", t: "Eu Já Vi Isso", items: [
      { ty: "info", html: "<p><span class='ab-name'>Eu Já Vi Isso</span><br />Uma vez por sessão: “Isso me lembra alguma coisa?” O Mestre pode revelar uma associação com o incidente passado.</p>" } ] },
    { n: "08", t: "Viver com Pouco", items: [
      { ty: "info", html: "<p><span class='ab-name'>Viver com Pouco</span><br />+2 em improvisação e sobrevivência.</p>" } ] },
    { n: "09", t: "Personalidade", items: [
      { f: "pers_medo", l: "Meu maior medo", ty: "text" }, { f: "pers_vivo", l: "O que me mantém vivo", ty: "text" },
      { f: "pers_reviver", l: "O que não quero reviver", ty: "area" }, { f: "pers_proteger", l: "Pessoa que quero proteger", ty: "text" },
      { f: "pers_grupo", l: "Por que continuo seguindo o grupo", ty: "area" } ] }
  ],
  masterExtra: [
    { f: "mx_incidente", l: "O que realmente aconteceu no incidente", ty: "area" },
    { f: "mx_esqueceu", l: "O que o personagem esqueceu", ty: "area" },
    { f: "mx_respondeu", l: "O que respondeu", ty: "area" },
    { f: "mx_recebeu", l: "Quem recebeu a resposta", ty: "text" }
  ]
},
jornalista: {
  nome: "O Jornalista", titulo: "FICHA DE PERSONAGEM — JORNALISTA",
  frase: "Você não precisa acreditar em uma história para publicá-la. Precisa provar que aconteceu.",
  intro: [
    "Você foi contratado para descobrir o que está acontecendo. Sua empresa sabe que existe alguma coisa estranha acontecendo, mas não possui todas as respostas. Seu trabalho é encontrar informações. Pessoas. Documentos. Evidências. Testemunhas.",
    "Você não precisa acreditar nas histórias que ouvir. Precisa descobrir se consegue provar alguma coisa. E existe uma diferença enorme entre aquilo que você sabe e aquilo que consegue publicar.",
    "Você trabalhava como jornalista e recebeu uma investigação que parecia inicialmente comum. Quanto mais você procura, mais percebe que existem informações sendo escondidas. Sua empresa quer respostas. E você precisa entregar resultados."
  ],
  seguir: "Investigue. Registre. Converse com as pessoas. Guarde evidências. Não publique aquilo que não consegue sustentar. E mantenha contato com sua empresa. Você foi enviado para descobrir a verdade. Mas ainda não sabe por que sua empresa realmente quer encontrá-la.",
  sections: [
    { n: "01", t: "Identidade", items: [
      { f: "nome", l: "Nome", ty: "text" }, { f: "idade", l: "Idade", ty: "text" },
      { f: "pronomes", l: "Pronomes", ty: "text" }, { f: "empresa", l: "Empresa / Jornal", ty: "text" },
      { f: "cargo", l: "Cargo", ty: "text" }, { f: "tempo", l: "Tempo de profissão", ty: "text" } ] },
    { n: "02", t: "Características", items: [
      { ty: "attrs", fixed: { FOR: 1, DES: 2, CON: 3, INT: 4, SAB: 4, CAR: 4 } }, { ty: "combat", pvBase: 6, v: { PV: "9", CA: "12", INI: "+2", MOV: "9 m", RM: "9" } } ] },
    { n: "03", t: "Perícias — escolha 5", items: [
      { f: "pericias", ty: "checks", limit: 5, items: ["Investigação", "Persuasão", "Enganação", "Percepção", "Computação", "Fotografia", "Pesquisa", "Entrevista", "Furtividade", "Intuição", "História", "Direito"] } ] },
    { n: "04", t: "Missão Profissional", items: [
      { ty: "info", html: "<p>Sua empresa descobriu que existe algo estranho acontecendo. Você foi enviado para: descobrir o que está acontecendo; identificar envolvidos; reunir evidências; verificar informações; descobrir se existe encobrimento; produzir material suficiente para publicação.</p>" },
      { f: "empresa_espera", l: "Sua empresa espera", ty: "area" } ] },
    { n: "05", t: "Contato com a Empresa", items: [
      { ty: "info", html: "<p>Você possui um canal privado de comunicação com seu superior. Durante ou depois das sessões, você pode enviar mensagens ao Mestre através do canal definido, marcadas <strong>[CHEFE]</strong> Atualização, <strong>[URGENTE]</strong> ou <strong>[CONFIDENCIAL]</strong>. O conteúdo dessas mensagens representa aquilo que você decidiu comunicar à empresa.</p>" },
      { f: "mensagens", l: "Registro das minhas mensagens à empresa", ty: "area" } ] },
    { n: "06", t: "Relatório Jornalístico", items: [
      { f: "rep_data", l: "Data", ty: "text" }, { f: "rep_caso", l: "Caso", ty: "text" },
      { f: "rep_vi", l: "O que eu vi", ty: "area" }, { f: "rep_ouvi", l: "O que eu ouvi", ty: "area" },
      { f: "rep_provo", l: "O que posso provar", ty: "area" }, { f: "rep_acredito", l: "O que acredito que aconteceu", ty: "area" },
      { f: "rep_naoprovo", l: "O que ainda não consigo provar", ty: "area" }, { f: "rep_pessoas", l: "Pessoas envolvidas", ty: "area" },
      { f: "rep_evidencias", l: "Evidências coletadas", ty: "area" }, { f: "rep_escondi", l: "O que escondi do grupo", ty: "area" },
      { f: "rep_naocontei", l: "O que não contei à empresa", ty: "area" } ] },
    { n: "07", t: "Habilidades", items: [
      { ty: "info", html: "<p><span class='ab-name'>Fonte Confidencial</span><br />Uma vez por sessão, você pode declarar que possui uma fonte relacionada ao caso. O Mestre decide quem é, o que sabe, se está dizendo a verdade e qual o preço da informação.</p><p><span class='ab-name'>Entrevista</span><br />Após uma conversa relevante, você pode realizar CAR + Entrevista para tentar descobrir informações escondidas.</p><p><span class='ab-name'>Evidência</span><br />Uma fotografia, gravação, documento ou vídeo produzido por você pode se tornar evidência concreta.</p><p><span class='ab-name'>Ligar os Pontos</span><br />Uma vez por sessão, apresente até três fatos conhecidos. Se houver uma conexão real entre eles, o Mestre fornece uma pista sobre essa conexão.</p>" } ] },
    { n: "08", t: "Personalidade", items: [
      { f: "pers_verdade", l: "Por que preciso descobrir a verdade?", ty: "area" }, { f: "pers_medo", l: "Meu maior medo", ty: "text" },
      { f: "pers_abandonar", l: "O que me faria abandonar uma investigação?", ty: "area" }, { f: "pers_ateonde", l: "Até onde estou disposto a ir?", ty: "area" },
      { f: "pers_nunca", l: "O que nunca publicaria?", ty: "area" }, { f: "pers_confia", l: "Pessoa em quem confio", ty: "text" } ] },
    { n: "09", t: "História", items: [
      { ty: "info", html: "<p>Sua empresa recebeu informações sobre desaparecimentos, mortes e fenômenos aparentemente desconectados. Ao investigar, você percebeu que alguns casos possuem elementos em comum. Os nomes WHORGOD e WHOGERE começaram a aparecer repetidamente. Seu editor quer respostas.</p>" },
      { f: "historia", l: "Minha história, nas minhas palavras", ty: "area" } ] },
    { n: "10", t: "Segredo", items: [
      { ty: "info", html: "<p>Sua empresa não contou tudo o que sabe. Você foi contratado para investigar. Mas talvez também esteja sendo investigado.</p>" },
      { f: "segredo", l: "Meu segredo", ty: "area" } ] },
    { n: "11", t: "Equipamentos", items: [
      { f: "equip", ty: "checks", items: ["Câmera", "Gravador", "Celular", "Notebook", "Caderno", "Canetas", "Documento profissional", "Cartões / credenciais", "Gravador reserva"] } ] }
  ],
  masterExtra: [
    { f: "mx_conf_empresa", l: "Relação com a empresa — confiança da empresa", ty: "text" },
    { f: "mx_conf_personagem", l: "Confiança do personagem na empresa", ty: "text" },
    { f: "mx_empresa_sabe", l: "O que a empresa realmente sabe", ty: "area" },
    { f: "mx_empresa_esconde", l: "O que a empresa está escondendo", ty: "area" },
    { f: "mx_chefe", l: "O que o chefe deseja descobrir", ty: "area" },
    { f: "mx_publicar", l: "O que acontecerá se o jornalista publicar", ty: "area" },
    { f: "mx_contatos", l: "Contatos secretos", ty: "area" }
  ]
},
cultista: {
  nome: "O Cultista", titulo: "FICHA DE PERSONAGEM — O OCULTISTA / CULTISTA",
  frase: "Se existe uma porta, alguém tentou descobrir o que existe do outro lado.",
  intro: [
    "Você sabe que existem coisas que a maioria das pessoas prefere não conhecer. Seu conhecimento pode ter vindo de uma tradição familiar, de livros, de uma organização, de um culto, de pesquisas pessoais ou de uma experiência que você nunca conseguiu esquecer.",
    "Você não precisa acreditar que aquilo seja bom. Também não precisa acreditar que seja mau. Você quer entender. Talvez queira entrar em contato. Talvez queira descobrir como funciona. Talvez queira controlar aquilo. Talvez simplesmente queira respostas.",
    "Você aprendeu símbolos, rituais, histórias e tradições que não aparecem nos livros comuns. Mas existe um problema: conhecimento não significa verdade. O que você aprendeu pode estar errado. Pode estar incompleto. Pode ter sido distorcido durante gerações. Você estudava, pesquisava, praticava e guardava informações que não compartilhava com qualquer pessoa. Talvez pertencesse a um culto. Talvez tenha abandonado um. Talvez siga uma tradição própria."
  ],
  seguir: "Não trate tudo que aprendeu como verdade absoluta. Observe os símbolos. Compare os relatos. Procure padrões. Faça perguntas. E, principalmente, não confunda aquilo que sua tradição diz que uma coisa é com aquilo que ela realmente é.",
  sections: [
    { n: "01", t: "Identidade", items: [
      { f: "nome", l: "Nome", ty: "text" }, { f: "idade", l: "Idade", ty: "text" },
      { f: "pronomes", l: "Pronomes", ty: "text" }, { f: "ocupacao", l: "Ocupação", ty: "text" },
      { f: "origem", l: "Origem / Tradição", ty: "text" }, { f: "apelido", l: "Apelido / nome dentro da tradição", ty: "text" },
      { f: "local_origem", l: "Local de origem", ty: "text" } ] },
    { n: "02", t: "Quem é Você?", items: [
      { f: "quem_entrou", l: "Como você entrou no ocultismo?", ty: "area" },
      { f: "quem_ensinou", l: "Quem ensinou você?", ty: "text" },
      { f: "quem_acredita", l: "O que você acredita existir além do mundo conhecido?", ty: "area" },
      { f: "quem_primeira", l: "Qual foi a primeira coisa inexplicável que você presenciou?", ty: "area" },
      { f: "quem_continua", l: "Por que você continua procurando respostas?", ty: "area" } ] },
    { n: "03", t: "Características", items: [
      { ty: "attrs", fixed: { FOR: 1, DES: 1, CON: 3, INT: 4, SAB: 5, CAR: 4 } },
      { ty: "combat", pvBase: 6, v: { PV: "9", CA: "11", INI: "+1", MOV: "9 m", RM: "10" } } ] },
    { n: "04", t: "Perícias — escolha 5", items: [
      { f: "pericias", ty: "checks", limit: 5, items: ["Ocultismo", "Rituais", "Intuição", "Investigação", "História", "Teologia", "Persuasão", "Enganação", "Intimidação", "Percepção", "Furtividade", "Criptografia", "Simbologia", "Medicina", "Línguas Antigas"] } ] },
    { n: "05", t: "Conhecimento Oculto", items: [
      { ty: "info", html: "<p>Você conhece símbolos, histórias, tradições e relatos que normalmente não fazem parte do conhecimento comum. Você pode reconhecer: símbolos religiosos ou ocultistas; padrões ritualísticos; relatos de entidades; objetos utilizados em cerimônias; manuscritos e inscrições; histórias sobre manifestações; locais associados a acontecimentos incomuns; possíveis sinais de atividade sobrenatural.</p><p>Entretanto: conhecer uma interpretação não significa conhecer a verdade. Uma tradição pode estar correta sobre a existência de alguma coisa e completamente errada sobre aquilo que ela é.</p>" } ] },
    { n: "06", t: "Sua Tradição", items: [
      { f: "trad_nome", l: "Nome da tradição / culto / escola", ty: "text" }, { f: "trad_simbolo", l: "Símbolo", ty: "text" },
      { f: "trad_crenca", l: "Crença central", ty: "area" }, { f: "trad_entidade", l: "Entidade, força ou princípio estudado", ty: "text" },
      { f: "trad_ent_nome", l: "Nome utilizado para essa entidade", ty: "text" }, { f: "trad_representa", l: "O que ela representa?", ty: "area" },
      { f: "trad_dizem", l: "O que dizem que ela deseja?", ty: "area" }, { f: "trad_acredito", l: "O que você acredita que ela deseja?", ty: "area" } ] },
    { n: "07", t: "Se Você Pertence a um Culto", items: [
      { f: "culto_nome", l: "Nome do culto", ty: "text" }, { f: "culto_lider", l: "Líder", ty: "text" },
      { f: "culto_local", l: "Local de reunião", ty: "text" }, { f: "culto_membros", l: "Número aproximado de membros", ty: "text" },
      { f: "culto_reconhecem", l: "Como os membros reconhecem uns aos outros?", ty: "area" },
      { f: "culto_sabe", l: "Quem sabe que você pertence ao culto?", ty: "text" }, { f: "culto_secreto", l: "Quem não pode descobrir?", ty: "text" } ] },
    { n: "08", t: "Se Você Não Pertence a um Culto", items: [
      { f: "semculto_tipo", l: "Você é um(a)", ty: "sel", opts: ["Estudioso independente", "Pesquisador", "Praticante espiritual", "Ex-membro de uma organização", "Herdeiro de conhecimento familiar", "Investigador paranormal", "Pessoa que teve contato com uma entidade", "Colecionador de artefatos", "Outro"] },
      { f: "semculto_como", l: "Como conseguiu seu conhecimento?", ty: "area" } ] },
    { n: "09", t: "Mandamentos", items: [
      { ty: "info", html: "<p>Sua tradição possui regras. Elas podem ser religiosas, espirituais, filosóficas ou simplesmente ensinamentos transmitidos por gerações. <strong>Importante:</strong> os mandamentos representam aquilo que seu personagem acredita ser correto. Eles não necessariamente correspondem à realidade.</p>" },
      { f: "mand_1", l: "Mandamento I", ty: "text" }, { f: "mand_2", l: "Mandamento II", ty: "text" },
      { f: "mand_3", l: "Mandamento III", ty: "text" }, { f: "mand_4", l: "Mandamento IV", ty: "text" },
      { f: "mand_5", l: "Mandamento V", ty: "text" } ] },
    { n: "10", t: "Rituais Conhecidos", items: [
      { f: "rituais", ty: "checks", items: ["Proteção", "Invocação", "Comunicação", "Banimento", "Adivinhação", "Consagração", "Oferenda", "Observação", "Purificação", "Abertura", "Fechamento"] },
      { f: "rituais_outro", l: "Outro", ty: "text" } ] },
    { n: "11", t: "Ritual: Proteção", items: [
      { ty: "info", html: "<p><strong>Objetivo:</strong> criar uma proteção simbólica contra determinada manifestação ou influência. <strong>Preparação:</strong> o personagem deve preparar um espaço, símbolo ou objeto de proteção. <strong>Teste:</strong> SAB + Rituais. Sucesso: proteção funciona. Sucesso elevado: proteção dura mais tempo ou cobre uma área maior. Falha: efeito inexistente ou incompleto. Falha crítica: a proteção pode produzir um efeito inesperado. <strong>Custo:</strong> pode gerar Ruído dependendo da situação.</p>" } ] },
    { n: "12", t: "Ritual: Comunicação", items: [
      { ty: "info", html: "<p><strong>Objetivo:</strong> tentar estabelecer contato com uma entidade, força ou manifestação. <strong>Preparação:</strong> local apropriado, símbolo, concentração, objeto ou elemento associado à tradição. <strong>Teste:</strong> SAB + Rituais — o Mestre determina a dificuldade. O contato pode não acontecer, produzir uma sensação, produzir um símbolo, transmitir uma mensagem, responder parcialmente, responder de maneira inesperada ou estabelecer contato real. O personagem nunca sabe antecipadamente quem está respondendo.</p>" } ] },
    { n: "13", t: "Ritual: Pergunta", items: [
      { ty: "info", html: "<p>O personagem formula uma pergunta específica. A resposta pode surgir através de voz, sonho, escrita, aparelho eletrônico, símbolo, comportamento de outra pessoa, coincidência ou manifestação. A resposta pode ser verdadeira, parcial, metafórica, enganosa ou incompreensível. O personagem pode acreditar que recebeu uma resposta correta mesmo quando não recebeu.</p>" },
      { f: "rit_perguntas", l: "Perguntas que já fiz / respostas que recebi", ty: "area" } ] },
    { n: "14", t: "Ritual: Oferenda", items: [
      { ty: "info", html: "<p>O personagem oferece algo em troca de uma resposta ou manifestação. A oferta pode ser objeto, informação, promessa, memória, tempo, sangue ou outro elemento determinado pela tradição.</p>" },
      { f: "ofer_acredita", l: "O que o personagem acredita que está oferecendo", ty: "area" },
      { f: "ofer_real", l: "O que realmente está sendo oferecido", ty: "area" } ] },
    { n: "15", t: "Ritual: Banimento", items: [
      { ty: "info", html: "<p>Tenta interromper ou afastar uma manifestação. <strong>Teste:</strong> SAB + Rituais. O resultado depende da natureza daquilo que está sendo enfrentado. Nem tudo que responde a um ritual pode ser banido por ele.</p>" } ] },
    { n: "16", t: "Conhecimento Proibido", items: [
      { ty: "info", html: "<p><span class='ab-name'>Conhecimento Proibido</span><br />Uma vez por sessão, o personagem pode perguntar ao Mestre: “Minha tradição conhece alguma coisa sobre isso?” O Mestre responde utilizando aquilo que o personagem realmente teria aprendido. A resposta pode ser correta, incompleta, distorcida, simbólica, baseada em uma interpretação antiga ou completamente desconhecida.</p>" } ] },
    { n: "17", t: "Habilidade: Ouvir a Voz", items: [
      { ty: "info", html: "<p><span class='ab-name'>Ouvir a Voz</span><br />O personagem pode tentar estabelecer contato voluntário com uma frequência anômala. O procedimento exige concentração e algum tipo de ritual ou equipamento. Custo mínimo: +1 Ruído. O Mestre determina dificuldade, forma da manifestação, intensidade, duração e consequência. Algumas vezes ninguém responde. Algumas vezes alguma coisa responde. E algumas vezes a resposta já estava esperando.</p>" } ] },
    { n: "18", t: "Relação com a Frequência", items: [
      { f: "freq_oque", l: "O que você acredita que seja a Frequência?", ty: "area" },
      { f: "freq_divina", l: "Você acredita que ela seja divina?", ty: "sel", opts: ["Sim", "Não", "Talvez", "Não sei"] },
      { f: "freq_anjos", l: "Você acredita que existam “anjos”?", ty: "sel", opts: ["Sim", "Não", "Talvez", "Não sei"] },
      { f: "freq_demonios", l: "Você acredita que existam “demônios”?", ty: "sel", opts: ["Sim", "Não", "Talvez", "Não sei"] },
      { f: "freq_deus", l: "Você acredita que exista um “Deus” por trás disso?", ty: "sel", opts: ["Sim", "Não", "Talvez", "Não sei"] } ] },
    { n: "19", t: "Entidades", items: [
      { f: "ent_nome", l: "Entidade conhecida — nome", ty: "text" }, { f: "ent_simbolo", l: "Símbolo", ty: "text" },
      { f: "ent_desc", l: "Descrição", ty: "area" }, { f: "ent_tradicao", l: "Como ela é descrita pela tradição", ty: "area" },
      { f: "ent_acredito", l: "Como o personagem acredita que ela seja", ty: "area" } ] },
    { n: "20", t: "Personalidade", items: [
      { f: "pers_qualidade", l: "Minha maior qualidade", ty: "text" }, { f: "pers_defeito", l: "Meu maior defeito", ty: "text" },
      { f: "pers_obsessao", l: "Minha maior obsessão", ty: "text" }, { f: "pers_medo", l: "Meu maior medo", ty: "text" },
      { f: "pers_desejo", l: "Meu maior desejo", ty: "text" }, { f: "pers_abandonar", l: "O que me faria abandonar minha busca?", ty: "area" },
      { f: "pers_jamais", l: "O que eu jamais faria?", ty: "area" }, { f: "pers_errada", l: "O que eu faria se descobrisse que minha tradição estava errada?", ty: "area" } ] },
    { n: "21", t: "Medos", items: [
      { f: "medos", ty: "checks", items: ["Escuro", "Solidão", "Morte", "Entidades", "Perder o controle", "Descobrir a verdade", "Ser enganado", "Ser abandonado", "Ser observado"] },
      { f: "medos_outro", l: "Outro", ty: "text" }, { f: "medo_especifico", l: "Meu medo específico", ty: "text" } ] },
    { n: "22", t: "Vínculos", items: [
      { f: "vinc_confia", l: "Pessoa que mais confio", ty: "text" }, { f: "vinc_proteger", l: "Pessoa que quero proteger", ty: "text" },
      { f: "vinc_perder", l: "Pessoa que temo perder", ty: "text" }, { f: "vinc_perdoaria", l: "Pessoa que não perdoaria", ty: "text" },
      { f: "vinc_segredo", l: "Pessoa que conhece meu segredo", ty: "text" } ] },
    { n: "23", t: "História", items: [ { f: "historia", l: "Escreva como seu personagem chegou até aqui", ty: "area" } ] },
    { n: "24", t: "Segredo do Personagem", items: [
      { ty: "info", html: "<p>Existe alguma coisa que você não contou aos outros personagens.</p>" },
      { f: "segredo", l: "Meu segredo", ty: "area" } ] },
    { n: "25", t: "Equipamentos", items: [
      { f: "equip", ty: "checks", items: ["Livro / grimório", "Símbolo pessoal", "Objeto ritualístico", "Velas / materiais ritualísticos", "Caderno", "Gravador", "Celular", "Lanterna", "Mochila", "Equipamento de proteção"] },
      { f: "equip_pessoais", l: "Objetos pessoais", ty: "area" } ] },
    { n: "26", t: "Notas", items: [ { f: "notas", l: "Notas", ty: "area" } ] }
  ],
  masterExtra: [
    { f: "mx_trad_acredita", l: "Verdade sobre a tradição — o que o personagem acredita", ty: "area" },
    { f: "mx_trad_crenca", l: "O que a tradição acredita", ty: "area" },
    { f: "mx_trad_verdade", l: "O que realmente é verdade", ty: "area" },
    { f: "mx_ent_nome", l: "Entidade — nome verdadeiro", ty: "text" },
    { f: "mx_ent_nat", l: "Entidade — natureza / origem / é realmente uma entidade? / ela conhece o personagem? / já respondeu?", ty: "area" },
    { f: "mx_rit_func", l: "Rituais que realmente funcionam", ty: "area" },
    { f: "mx_rit_parcial", l: "Rituais que funcionam parcialmente", ty: "area" },
    { f: "mx_rit_dif", l: "Rituais que produzem efeitos diferentes", ty: "area" },
    { f: "mx_rit_perigo", l: "Rituais perigosos", ty: "area" },
    { f: "mx_rit_proib", l: "Rituais que não deveriam ser realizados", ty: "area" },
    { f: "mx_mand_verd", l: "Mandamentos verdadeiros", ty: "area" },
    { f: "mx_mand_falsos", l: "Mandamentos falsos", ty: "area" },
    { f: "mx_mand_outro", l: "Mandamentos que possuem outro significado", ty: "area" },
    { f: "mx_exposicao", l: "Controle de exposição (primeiro contato · último contato · nº de contatos · última manifestação · próxima prevista)", ty: "area" },
    { f: "mx_gatilhos", l: "Gatilhos (símbolo · frequência · ritual · livro · entidade · sangue · local · palavra · equipamento Whogere)", ty: "area" },
    { f: "mx_obs", l: "Observações do Mestre", ty: "area" }
  ]
}
};
/* ---------- Renderização das fichas ---------- */
var WHG_ATTRS = [["FOR", "Força"], ["DES", "Destreza"], ["CON", "Constituição"], ["INT", "Inteligência"], ["SAB", "Sabedoria"], ["CAR", "Carisma"]];
function whgHeadHTML(stampText, stampSub){
  return '<header class="doc-letterhead"><div class="doc-seal">' + docSealSVG() + '</div>'
    + '<div class="doc-org"><p class="doc-org-name">WHOGERE</p><p class="doc-org-sub">Prefeitura de Echo Valley · Cadastro de Moradores</p><p class="doc-org-lines">Ficha de personagem · Campanha Whogere · Echo Valley</p></div>'
    + '<div class="doc-stamp stamp-secret">' + esc(stampText) + '<small>' + esc(stampSub) + '</small></div></header>';
}
function whgFieldHTML(it, vals, mode){
  var v = vals[it.f] || "";
  if(mode === "read"){
    if(it.ty === "checks"){
      var sel = vals[it.f] || [];
      var list = it.items.map(function(x){
        var on = sel.indexOf(x) >= 0;
        return '<div class="check-read' + (on ? "" : " off") + '"><span class="box">' + (on ? "☑" : "☐") + "</span>" + esc(x) + "</div>";
      }).join("");
      return '<div class="ficha-field full"><label>' + esc(it.l || "Marcar") + (it.limit ? " — escolha " + it.limit : "") + "</label>" + list + "</div>";
    }
    return '<div class="ficha-field' + (it.ty === "area" ? " full" : "") + '"><div class="ficha-val"><span>' + esc(it.l || "") + "</span>" + (v ? esc(v) : "—") + "</div></div>";
  }
  if(it.ty === "checks"){
    var chosen = vals[it.f] || [];
    var boxes = it.items.map(function(x){
      var on = chosen.indexOf(x) >= 0;
      return '<label class="check-item' + (on ? " on" : "") + '"><input type="checkbox" data-fck="' + escA(it.f) + '" value="' + escA(x) + '"' + (on ? " checked" : "") + " />" + esc(x) + "</label>";
    }).join("");
    return '<div class="ficha-field full">' + (it.l ? "<label>" + esc(it.l) + "</label>" : "") + '<div class="check-list">' + boxes + "</div>"
      + (it.limit ? '<p class="check-limit-note">Escolha até ' + it.limit + ' — <span data-fck-count="' + escA(it.f) + '">' + chosen.length + "</span>/" + it.limit + " marcados</p>" : "") + "</div>";
  }
  if(it.ty === "sel"){
    var opts = '<option value="">—</option>' + it.opts.map(function(o){ return '<option value="' + escA(o) + '"' + (v === o ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("");
    return '<div class="ficha-field"><label for="ff_' + escA(it.f) + '">' + esc(it.l) + '</label><select id="ff_' + escA(it.f) + '" data-ff="' + escA(it.f) + '">' + opts + "</select></div>";
  }
  if(it.ty === "area"){
    return '<div class="ficha-field full"><label for="ff_' + escA(it.f) + '">' + esc(it.l) + '</label><textarea id="ff_' + escA(it.f) + '" data-ff="' + escA(it.f) + '" placeholder="Escreva aqui…">' + esc(v) + "</textarea></div>";
  }
  return '<div class="ficha-field"><label for="ff_' + escA(it.f) + '">' + esc(it.l) + '</label><input type="text" id="ff_' + escA(it.f) + '" data-ff="' + escA(it.f) + '" value="' + escA(v) + '" /></div>';
}
function whgSectionHTML(sec, ficha, mode){
  var vals = ficha.vals || {};
  var parts = [], grid = [];
  function flush(){ if(grid.length){ parts.push('<div class="ficha-grid">' + grid.join("") + "</div>"); grid = []; } }
  sec.items.forEach(function(it){
    if(it.ty === "info"){ flush(); parts.push('<div class="ficha-info">' + it.html + "</div>"); return; }
    if(it.ty === "attrs"){
      flush();
      var cells = WHG_ATTRS.map(function(a){
        var key = "attr_" + a[0];
        var cur = vals[key];
        if(cur == null || cur === "") cur = (it.fixed && it.fixed[a[0]] != null) ? String(it.fixed[a[0]]) : "";
        if(mode === "read") return '<div class="attr-cell"><label>' + a[0] + " — " + a[1] + '</label><div class="attr-val">' + (cur === "" ? "—" : esc(cur)) + "</div></div>";
        return '<div class="attr-cell"><label for="fa_' + a[0] + '">' + a[0] + " — " + a[1] + '</label><input type="number" id="fa_' + a[0] + '" data-fa="' + a[0] + '" min="0" max="20" value="' + escA(cur) + '" /></div>';
      }).join("");
      parts.push('<div class="attrs-grid">' + cells + "</div>");
      return;
    }
    if(it.ty === "combat"){
      flush();
      var chips = [["PV", it.v.PV], ["CA", it.v.CA], ["Iniciativa", it.v.INI], ["Movimento", it.v.MOV], ["Resistência Mental", it.v.RM]].map(function(c){
        return '<span class="combat-chip">' + c[0] + " <strong>" + esc(c[1]) + "</strong></span>";
      }).join("");
      parts.push('<div class="combat-row">' + chips + "</div>");
      var fx = null;
      sec.items.forEach(function(x){ if(x.ty === "attrs" && x.fixed) fx = x.fixed; });
      if(fx && it.pvBase != null){
        var tot = WHG_ATTRS.reduce(function(s, a){ return s + (fx[a[0]] || 0); }, 0);
        parts.push('<p class="balance-note"><strong>Regra única de balanceamento (todas as classes):</strong> atributos somam ' + tot + ' pontos (escala 1–5) · PV = base da classe (' + it.pvBase + ') + CON (' + fx.CON + ') = ' + it.v.PV + ' · CA = 10 + DES (' + fx.DES + ') = ' + it.v.CA + ' · Iniciativa = +DES (' + fx.DES + ') · Resistência Mental = 5 + SAB (' + fx.SAB + ') = ' + it.v.RM + ' · Movimento = 9 m.</p>');
      }
      return;
    }
    var html = whgFieldHTML(it, vals, mode);
    if(it.ty === "checks" || it.ty === "area"){ flush(); parts.push(html); }
    else grid.push(html);
  });
  flush();
  return '<section class="ficha-sec"><h3><span class="n">' + esc(sec.n) + "</span>" + esc(sec.t) + "</h3>" + parts.join("") + "</section>";
}
function whgIntroHTML(cls){
  var p = cls.intro.map(function(t){ return "<p>" + esc(t) + "</p>"; }).join("");
  return '<div class="ficha-intro">' + p + '<div class="seguir"><p><strong>O que você deve seguir</strong><br />' + esc(cls.seguir) + "</p></div></div>";
}
function whgCollectFicha(container, ficha){
  if(!container) return ficha;
  ficha.vals = ficha.vals || {};
  container.querySelectorAll("[data-ff]").forEach(function(el){ ficha.vals[el.getAttribute("data-ff")] = el.value; });
  container.querySelectorAll("[data-fa]").forEach(function(el){ ficha.vals["attr_" + el.getAttribute("data-fa")] = el.value; });
  var groups = {};
  container.querySelectorAll("[data-fck]").forEach(function(el){
    var g = el.getAttribute("data-fck");
    groups[g] = groups[g] || [];
    if(el.checked) groups[g].push(el.value);
  });
  for(var g in groups) ficha.vals[g] = groups[g];
  return ficha;
}
function whgRenderFichaPane(){
  var pane = document.getElementById("citizenPaneFicha");
  if(!pane) return;
  var c = currentCitizen;
  if(!c || c.accountType !== "player"){ pane.innerHTML = "<h2>Minha Ficha de Personagem</h2><p style='color:#46543f;line-height:1.7'>Esta seção é exclusiva dos moradores-players da campanha Whogere.</p>"; return; }
  var ficha = whgFichaOf(c.username);
  if(!ficha || !ficha.classe || !WHG_CLASSES[ficha.classe]){
    var btns = WHG_CLASS_ORDER.map(function(k){ return '<button type="button" data-whg-choose="' + k + '">' + esc(WHG_CLASSES[k].nome) + "</button>"; }).join("");
    pane.innerHTML = '<div class="doc-paper ficha-paper">' + whgHeadHTML("WHOGERE", "ESCOLHA DE CLASSE")
      + '<h3 class="doc-title" style="font-size:23px">Escolha sua classe</h3>'
      + '<div class="doc-body"><p>Você não sabe quais classes os outros jogadores escolheram. Você também não verá as descrições das outras classes. Escolha apenas pelo nome e, depois de escolher, leia somente o texto correspondente à sua classe.</p></div>'
      + '<div class="class-choice">' + btns + "</div>"
      + '<footer class="doc-footer"><p class="doc-foot-note">A escolha é registrada na sua ficha de morador. Depois de escolhida, a classe só pode ser alterada pelo mestre da campanha.</p></footer></div>';
    return;
  }
  var cls = WHG_CLASSES[ficha.classe];
  var secs = cls.sections.map(function(s){ return whgSectionHTML(s, ficha, "edit"); }).join("");
  pane.innerHTML = '<div class="doc-paper ficha-paper" id="whgFichaPaper">' + whgHeadHTML("FICHA DE PERSONAGEM", esc(cls.nome.toUpperCase()))
    + '<h3 class="doc-title" style="font-size:23px">' + esc(cls.titulo) + '</h3>'
    + '<p class="ficha-quote">“' + esc(cls.frase) + '”</p>'
    + whgIntroHTML(cls)
    + '<form id="whgFichaForm">' + secs
    + '<div class="ficha-actions"><button type="submit" class="primary">SALVAR FICHA</button>'
    + '<span class="ficha-updated">' + (ficha.updated ? "Última atualização: " + esc(ficha.updated) : "Ficha ainda não salva neste aparelho") + '</span>'
    + '<span class="ficha-msg" data-whg-msg role="status" aria-live="polite"></span></div>'
    + '<p style="color:#7a7460;font-size:13px;line-height:1.6;margin:12px 0 0">Sua classe — <strong>' + esc(cls.nome) + '</strong> — foi definida na escolha inicial e só pode ser alterada pelo mestre. A ficha fica salva neste aparelho e pode ser preenchida e alterada ao longo da campanha.</p>'
    + "</form>"
    + '<footer class="doc-footer"><p class="doc-foot-note">Arquivo oficial — Cadastro de Moradores · Campanha Whogere<br />Cópia controlada · Reprodução não autorizada</p></footer></div>';
}
document.addEventListener("click", function(e){
  var t = e.target && e.target.closest ? e.target.closest("[data-whg-choose]") : null;
  if(!t || !currentCitizen) return;
  var k = t.getAttribute("data-whg-choose");
  if(!WHG_CLASSES[k]) return;
  var ficha = whgFichaOf(currentCitizen.username) || { vals: {}, master: {} };
  ficha.classe = k;
  ficha.updated = whgStampNow();
  whgSaveFicha(currentCitizen.username, ficha);
  whgRenderFichaPane();
  var pane = document.getElementById("citizenPaneFicha");
  if(pane) pane.scrollIntoView({ behavior: "smooth", block: "start" });
});
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("#whgFichaForm") : null;
  if(!f || !currentCitizen) return;
  e.preventDefault();
  var ficha = whgFichaOf(currentCitizen.username);
  if(!ficha) return;
  whgCollectFicha(f, ficha);
  ficha.updated = whgStampNow();
  whgSaveFicha(currentCitizen.username, ficha);
  whgRenderFichaPane();
  var msg = document.querySelector("[data-whg-msg]");
  if(msg){ msg.textContent = "Ficha salva."; msg.className = "ficha-msg ok"; }
});
document.addEventListener("change", function(e){
  var el = e.target;
  if(!el || !el.matches || !el.matches("[data-fck]")) return;
  var g = el.getAttribute("data-fck");
  var paper = el.closest("#whgFichaPaper") || el.closest("form");
  if(!paper) return;
  var cls = null;
  paper.querySelectorAll("[data-fck]").forEach(function(x){ if(x.getAttribute("data-fck") === g && x.checked) x.closest(".check-item").classList.add("on"); else if(x.getAttribute("data-fck") === g) x.closest(".check-item").classList.remove("on"); });
  /* limite de escolhas (ex.: perícias — escolha 5), apenas dentro da classe deste player */
  var limit = 0;
  if(typeof currentCitizen !== "undefined" && currentCitizen){
    var myF = whgFichaOf(currentCitizen.username);
    if(myF && myF.classe && WHG_CLASSES[myF.classe]){
      WHG_CLASSES[myF.classe].sections.forEach(function(s){ s.items.forEach(function(it){ if(it.ty === "checks" && it.f === g && it.limit) limit = it.limit; }); });
    }
  }
  if(limit){
    var boxes = Array.prototype.slice.call(paper.querySelectorAll('[data-fck="' + g + '"]'));
    var checked = boxes.filter(function(x){ return x.checked; });
    if(checked.length > limit){ el.checked = false; el.closest(".check-item").classList.remove("on"); checked = boxes.filter(function(x){ return x.checked; }); }
    var counter = paper.querySelector('[data-fck-count="' + g + '"]');
    if(counter) counter.textContent = checked.length;
  }
});
/* ---------- Gestão do mestre: moradores NPCs e fichas dos players ---------- */
var resEditing = null;      /* username em edição, "new" para novo NPC, null = nenhum */
var resViewing = null;      /* username cuja ficha está aberta */
function resTypeBadge(c){
  var t = evCitizenType(c);
  if(t === "player") return '<span class="res-badge player">MORADOR-PLAYER</span>';
  if(t === "npc") return '<span class="res-badge">NPC</span>';
  return '<span class="res-badge">MORADOR COMUM</span>';
}
function resRender(){
  var root = document.getElementById("residentsRoot");
  if(!root) return;
  if(!currentAgent || !isMaster(currentAgent)){
    root.innerHTML = '<div class="personal-box" style="max-width:760px"><h2>Acesso restrito ao mestre</h2><p class="sub">A gestão de moradores e as fichas dos players — incluindo a Área do Mestre de cada ficha — são visíveis e editáveis somente pelo mestre do sistema (REMOVIDO).</p></div>';
    return;
  }
  var items = CITIZENS.map(function(c){
    var L = evLifeOf(c);
    var ficha = whgFichaOf(c.username);
    var fichaTxt = (c.accountType === "player")
      ? (ficha && ficha.classe && WHG_CLASSES[ficha.classe] ? "Ficha: " + WHG_CLASSES[ficha.classe].nome + (ficha.updated ? " · atualizada em " + ficha.updated : "") : "Ficha: classe ainda não escolhida")
      : "Sem ficha de personagem";
    return '<div class="res-item"><h3>' + esc(c.name) + resTypeBadge(c) + "</h3>"
      + "<p>Login: " + esc(c.username) + " · " + esc(L.profissao || "—") + " · " + esc(c.address.street) + ", " + esc(c.address.number) + " — " + esc(c.address.district) + "<br />" + esc(fichaTxt) + "</p>"
      + '<div class="res-actions">'
      + '<button type="button" data-res-edit="' + escA(c.username) + '">Editar dados do morador</button>'
      + (c.accountType === "player" ? '<button type="button" data-res-ficha="' + escA(c.username) + '">Ver ficha do player</button>' : "")
      + '<button type="button" class="danger" data-res-del="' + escA(c.username) + '">Excluir morador</button>'
      + "</div></div>";
  }).join("");
  var h = '<div class="personal-box" style="max-width:920px"><h2>Moradores da cidade</h2>'
    + '<p class="sub">Todos os moradores cadastrados no portal — os 5 NPCs originais, os NPCs que você criar aqui, os moradores comuns e os moradores-players. Editar atualiza as informações comuns do morador em todo o portal; as alterações ficam salvas neste aparelho.</p>'
    + '<div class="res-actions" style="margin-top:4px"><button type="button" data-res-new style="background:#e8f4e4;color:#0a1a12;border-color:#e8f4e4">+ Cadastrar novo morador NPC</button></div>'
    + '<div class="res-list">' + items + "</div>"
    + '<div id="resFormSlot"></div><div id="resFichaSlot"></div></div>';
  root.innerHTML = h;
  if(resEditing) resRenderForm();
  if(resViewing) resRenderFichaView();
}
function resFormField(id, label, value, opts){
  opts = opts || {};
  var input;
  if(opts.area) input = '<textarea id="' + id + '" rows="' + (opts.rows || 3) + '">' + esc(value || "") + "</textarea>";
  else input = '<input type="' + (opts.type || "text") + '" id="' + id + '" value="' + escA(value || "") + '"' + (opts.ro ? " readonly" : "") + " />";
  return '<div class="ficha-field' + (opts.full ? " full" : "") + '"><label for="' + id + '">' + esc(label) + "</label>" + input + "</div>";
}
function resRenderForm(){
  var slot = document.getElementById("resFormSlot");
  if(!slot) return;
  var isNew = resEditing === "new";
  var c = isNew ? null : findCitizen(resEditing);
  if(!isNew && !c){ resEditing = null; return; }
  var L = c ? evLifeOf(c) : { profissao: "", trabalho: "", renda: "", rotina: [] };
  var docs = c ? (c.documents || []).map(function(d){ return d.name + " | " + d.detail + " | " + d.status; }).join("\n") : "";
  var fam = c ? (c.family || []).map(function(f){ return f.who + " | " + f.name + (f.note ? " | " + f.note : ""); }).join("\n") : "";
  var h = '<div class="doc-paper doc-paper--mini res-form-paper"><header class="doc-letterhead"><div class="doc-seal">' + docSealSVG() + '</div>'
    + '<div class="doc-org"><p class="doc-org-name">REPÚBLICA DE ECHO VALLEY</p><p class="doc-org-sub">Prefeitura Municipal · Cadastro de Moradores</p><p class="doc-org-lines">' + (isNew ? "Novo morador NPC" : "Editar morador") + ' · Gestão do mestre</p></div>'
    + '<div class="doc-stamp" style="color:#1d5c39">CADASTRO<small>MORADOR</small></div></header>'
    + '<h3 class="doc-title" style="font-size:21px">' + (isNew ? "Cadastrar novo morador NPC" : "Editar — " + esc(c.name)) + '</h3>'
    + '<form id="resNpcForm"><div class="ficha-grid">'
    + resFormField("rnUser", "Usuário (login)", isNew ? "" : c.username)
    + resFormField("rnPass", isNew ? "Senha do morador" : "Nova senha (em branco mantém a atual)", "", { type: "password" })
    + '<div class="ficha-field"><label for="rnType">Tipo de cadastro</label><select id="rnType">'
    + '<option value="comum"' + ((isNew ? "npc" : evCitizenType(c)) === "comum" ? " selected" : "") + '>Morador comum</option>'
    + '<option value="player"' + ((isNew ? "npc" : evCitizenType(c)) === "player" ? " selected" : "") + '>Moradores - Players</option>'
    + '<option value="npc"' + ((isNew ? "npc" : evCitizenType(c)) === "npc" ? " selected" : "") + '>NPC</option></select></div>'
    + resFormField("rnName", "Nome completo", isNew ? "" : c.name)
    + resFormField("rnAge", "Idade", isNew ? "" : c.age, { type: "number" })
    + resFormField("rnCpf", "CPF", isNew ? "" : c.cpf)
    + resFormField("rnRg", "RG", isNew ? "" : (c.rg || ""))
    + resFormField("rnBirth", "Data de nascimento", isNew ? "" : c.birth)
    + resFormField("rnPhone", "Telefone", isNew ? "" : (c.phone || ""))
    + resFormField("rnEmail", "E-mail", isNew ? "" : c.email)
    + resFormField("rnJob", "Profissão", L.profissao === "Não informado no cadastro" ? "" : L.profissao)
    + resFormField("rnWork", "Local de trabalho", L.trabalho === "—" ? "" : L.trabalho)
    + resFormField("rnIncome", "Renda declarada", L.renda === "Não declarada" ? "" : L.renda)
    + resFormField("rnRoutine", "Rotina (uma atividade por linha)", (L.rotina || []).join("\n"), { area: 1, rows: 4, full: 1 })
    + resFormField("rnStreet", "Rua / Avenida", isNew ? "" : c.address.street)
    + resFormField("rnNumber", "Número", isNew ? "" : c.address.number)
    + resFormField("rnDistrict", "Bairro", isNew ? "" : c.address.district)
    + resFormField("rnCep", "CEP", isNew ? "" : c.address.cep)
    + resFormField("rnArea", "Casa — metragem (m²)", isNew ? "72" : c.house.area, { type: "number" })
    + resFormField("rnBed", "Casa — quartos", isNew ? "2" : c.house.bedrooms, { type: "number" })
    + resFormField("rnBath", "Casa — banheiros", isNew ? "1" : c.house.bathrooms, { type: "number" })
    + resFormField("rnExtras", "Casa — áreas externas / extras (separar por vírgula)", isNew ? "" : (c.house.extras || []).join(", "))
    + resFormField("rnDocs", "Documentos (um por linha: Nome | detalhe | status)", docs, { area: 1, rows: 4, full: 1 })
    + resFormField("rnFam", "Família (um por linha: Vínculo | Nome | nota opcional)", fam, { area: 1, rows: 3, full: 1 })
    + resFormField("rnVehType", "Veículo — tipo", isNew ? "Nenhum" : c.vehicle.type)
    + resFormField("rnVehDetail", "Veículo — detalhe", isNew ? "Sem veículo registrado" : c.vehicle.detail)
    + "</div>"
    + '<div class="ficha-actions"><button type="submit" class="primary">' + (isNew ? "CADASTRAR NPC" : "SALVAR ALTERAÇÕES") + '</button>'
    + '<button type="button" class="btn btn-ghost" data-res-cancel>Cancelar</button>'
    + '<span class="ficha-msg" data-res-msg role="status" aria-live="polite"></span></div></form></div>';
  slot.innerHTML = h;
  slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function resParseLines(txt, kind){
  return evLines(txt).map(function(line){
    var p = line.split("|").map(function(x){ return x.trim(); });
    if(kind === "doc") return { name: p[0] || "Documento", detail: p[1] || "", status: p[2] || "Registrado" };
    return { who: p[0] || "Familiar", name: p[1] || "", note: p[2] || undefined };
  }).filter(function(x){ return kind === "doc" ? !!x.name : !!x.name; });
}
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("#resNpcForm") : null;
  if(!f) return;
  e.preventDefault();
  function v(id){ var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  var isNew = resEditing === "new";
  var msg = f.querySelector("[data-res-msg]");
  var username = v("rnUser");
  if(!username || !v("rnName")){ if(msg){ msg.textContent = "Informe ao menos o usuário (login) e o nome completo."; msg.className = "ficha-msg err"; } return; }
  if(username !== resEditing && findCitizen(username)){ if(msg){ msg.textContent = "Já existe um morador com esse usuário."; msg.className = "ficha-msg err"; } return; }
  var numDigits = (v("rnNumber") || "000").replace(/\D/g, "").padStart(3, "0").slice(-3);
  var data = {
    name: v("rnName"), age: parseInt(v("rnAge"), 10) || 0, cpf: v("rnCpf") || "Não informado", birth: v("rnBirth") || "Não informada",
    phone: v("rnPhone") || "Não informado", email: v("rnEmail") || "",
    rg: v("rnRg"),
    address: { street: v("rnStreet"), number: v("rnNumber"), district: v("rnDistrict"), cep: v("rnCep") },
    house: { area: parseInt(v("rnArea"), 10) || 72, bedrooms: parseInt(v("rnBed"), 10) || 0, bathrooms: parseInt(v("rnBath"), 10) || 0, extras: v("rnExtras") ? v("rnExtras").split(",").map(function(x){ return x.trim(); }).filter(Boolean) : [] },
    documents: resParseLines(v("rnDocs"), "doc"),
    family: resParseLines(v("rnFam"), "fam"),
    vehicle: { type: v("rnVehType") || "Nenhum", detail: v("rnVehDetail") || "" },
    lifeData: { profissao: v("rnJob"), trabalho: v("rnWork"), renda: v("rnIncome"), rotina: evLines(v("rnRoutine")) }
  };
  var c;
  if(isNew){
    c = { username: username, password: v("rnPass") || "REMOVIDO", accountType: v("rnType") || "npc",
      bills: [
        { type: "IPTU 2026", account: "Inscrição municipal " + numDigits, amount: "R$ 260,00", due: "20/12/2026", status: "pendente" },
        { type: "Água", account: "0042-" + numDigits, amount: "R$ 45,00", due: "10/12/2026", status: "pendente" },
        { type: "Energia", account: "8812-" + numDigits, amount: "R$ 110,00", due: "15/12/2026", status: "pendente" }
      ] };
    for(var k in data) c[k] = data[k];
    if(!c.documents.length) c.documents = [ { name: "CPF", detail: c.cpf + " · cadastro de NPC feito pelo mestre", status: "Regular" } ];
    if(!c.family.length) c.family = [ { who: "Composição", name: "Cadastro individual" } ];
    enrichCitizen(c);
    if(data.rg) c.rg = data.rg;
    CITIZENS.push(c);
    EV_KNOWN_CITIZENS[c.username] = 1;
  } else {
    c = findCitizen(resEditing);
    if(!c) return;
    for(var k2 in data) c[k2] = data[k2];
    var np = v("rnPass");
    if(np) c.password = np;
    var tp = v("rnType");
    if(tp) c.accountType = tp;
    if(username !== resEditing){
      /* renomear o login: migra ficha, boletos e o registro de persistência */
      var oldU = resEditing;
      delete EV_KNOWN_CITIZENS[oldU]; EV_KNOWN_CITIZENS[username] = 1;
      var allF = whgFichasAll();
      if(allF[oldU]){ allF[username] = allF[oldU]; delete allF[oldU]; evSet("fichas", allF); }
      var bolAll = evGet("boletos", {});
      if(bolAll[oldU]){ bolAll[username] = bolAll[oldU]; delete bolAll[oldU]; evSet("boletos", bolAll); }
      if(EV_BUILTIN_CITIZENS.indexOf(oldU) >= 0){
        var delL = evGet("citizens_deleted", []);
        if(delL.indexOf(oldU) < 0){ delL.push(oldU); evSet("citizens_deleted", delL); }
        var edL = evGet("citizens_edits", {}); delete edL[oldU]; evSet("citizens_edits", edL);
      }
      c.username = username;
      resEditing = username;
    }
    evSaveCitizenRecord(c);
    if(currentCitizen && currentCitizen.username === c.username) renderCitizenPanel();
  }
  resEditing = null;
  resRender();
});
document.addEventListener("click", function(e){
  if(!e.target || !e.target.closest) return;
  var nb = e.target.closest("[data-res-new]");
  if(nb){ resEditing = "new"; resViewing = null; resRender(); return; }
  var eb = e.target.closest("[data-res-edit]");
  if(eb){ resEditing = eb.getAttribute("data-res-edit"); resViewing = null; resRender(); return; }
  var cb = e.target.closest("[data-res-cancel]");
  if(cb){ resEditing = null; resRender(); return; }
  var fb = e.target.closest("[data-res-ficha]");
  if(fb){ resViewing = fb.getAttribute("data-res-ficha"); resEditing = null; resRender(); return; }
  var db = e.target.closest("[data-res-del]");
  if(db){
    if(db.getAttribute("data-confirm") === "1"){
      var u = db.getAttribute("data-res-del");
      for(var i = CITIZENS.length - 1; i >= 0; i--) if(CITIZENS[i].username === u) CITIZENS.splice(i, 1);
      delete EV_KNOWN_CITIZENS[u];
      if(EV_BUILTIN_CITIZENS.indexOf(u) >= 0){
        var del = evGet("citizens_deleted", []);
        if(del.indexOf(u) < 0){ del.push(u); evSet("citizens_deleted", del); }
        var edits = evGet("citizens_edits", {}); delete edits[u]; evSet("citizens_edits", edits);
      } else evSaveExtraCitizens();
      if(resEditing === u) resEditing = null;
      if(resViewing === u) resViewing = null;
      if(currentCitizen && currentCitizen.username === u) citizenLogout();
      resRender();
    } else { db.setAttribute("data-confirm", "1"); db.textContent = "Confirmar exclusão?"; }
    return;
  }
});
/* ---------- Mestre: ficha completa do player + Área do Mestre ---------- */
function resRenderFichaView(){
  var slot = document.getElementById("resFichaSlot");
  if(!slot) return;
  var c = findCitizen(resViewing);
  if(!c){ resViewing = null; return; }
  var ficha = whgFichaOf(c.username) || { classe: "", vals: {}, master: {} };
  var head = '<div class="doc-paper ficha-paper" style="margin-top:18px">' + whgHeadHTML("FICHA DO PLAYER", "VISÃO DO MESTRE")
    + '<h3 class="doc-title" style="font-size:22px">Ficha de ' + esc(c.name) + '</h3>'
    + '<table class="doc-meta"><tbody>'
    + "<tr><th>Morador</th><td>" + esc(c.name) + " · login " + esc(c.username) + "</td></tr>"
    + "<tr><th>Classe atual</th><td>" + (ficha.classe && WHG_CLASSES[ficha.classe] ? esc(WHG_CLASSES[ficha.classe].nome) : "Ainda não escolhida pelo player") + "</td></tr>"
    + (ficha.updated ? "<tr><th>Última atualização do player</th><td>" + esc(ficha.updated) + "</td></tr>" : "")
    + "</tbody></table>";
  var classForm = '<form id="resClassForm" style="margin-top:16px"><div class="ficha-grid"><div class="ficha-field"><label for="resClassSel">Alterar classe (somente o mestre pode)</label>'
    + '<select id="resClassSel">' + WHG_CLASS_ORDER.map(function(k){ return '<option value="' + k + '"' + (ficha.classe === k ? " selected" : "") + ">" + esc(WHG_CLASSES[k].nome) + "</option>"; }).join("") + "</select></div></div>"
    + '<div class="ficha-actions"><button type="submit" class="btn btn-ghost">ALTERAR CLASSE</button><span class="ficha-msg" data-res-classmsg role="status" aria-live="polite"></span></div></form>';
  var body = "";
  if(ficha.classe && WHG_CLASSES[ficha.classe]){
    var cls = WHG_CLASSES[ficha.classe];
    body = '<p class="ficha-quote">“' + esc(cls.frase) + '”</p>' + whgIntroHTML(cls)
      + '<form id="resFichaForm">'
      + cls.sections.map(function(s){ return whgSectionHTML(s, ficha, "edit"); }).join("")
      + '<div class="ficha-actions"><button type="submit" class="primary">SALVAR FICHA DO PLAYER</button>'
      + '<span class="ficha-updated">Como mestre, você pode corrigir e completar qualquer campo da ficha — o player vê as alterações na ficha dele.</span>'
      + '<span class="ficha-msg" data-res-fichamsg role="status" aria-live="polite"></span></div></form>';
  } else {
    body = '<div class="doc-body"><p>O player ainda não escolheu a classe. Quando escolher, a ficha completa aparece aqui — junto da Área do Mestre abaixo.</p></div>';
  }
  var masterFields = WHG_MASTER_COMMON.concat((ficha.classe && WHG_CLASSES[ficha.classe]) ? WHG_CLASSES[ficha.classe].masterExtra : []);
  var mvals = ficha.master || {};
  var mgrid = masterFields.map(function(it){ return whgMasterFieldHTML(it, mvals); }).join("");
  var master = '<form id="resMasterForm"><div class="master-zone"><h3>ÁREA DO MESTRE — NÃO ENTREGAR AO JOGADOR</h3>'
    + "<p>Campos ocultos da ficha: só você (REMOVIDO) vê e edita esta área. O player nunca tem acesso a ela.</p>"
    + '<div class="ficha-grid">' + mgrid + "</div>"
    + '<div class="ficha-actions"><button type="submit" class="primary">SALVAR ÁREA DO MESTRE</button>'
    + '<span class="ficha-updated">' + (ficha.masterUpdated ? "Área do Mestre atualizada em: " + esc(ficha.masterUpdated) : "") + '</span>'
    + '<span class="ficha-msg" data-res-mastermsg role="status" aria-live="polite"></span></div></div></form>';
  slot.innerHTML = head + classForm + body + master
    + '<div class="ficha-actions"><button type="button" class="btn btn-ghost" data-res-closeficha>Fechar ficha</button></div></div>';
  slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function whgMasterFieldHTML(it, vals){
  var v = vals[it.f] || "";
  if(it.ty === "sel"){
    var opts = '<option value="">—</option>' + it.opts.map(function(o){ return '<option value="' + escA(o) + '"' + (v === o ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("");
    return '<div class="ficha-field"><label for="mf_' + escA(it.f) + '">' + esc(it.l) + '</label><select id="mf_' + escA(it.f) + '" data-mf="' + escA(it.f) + '">' + opts + "</select></div>";
  }
  if(it.ty === "area"){
    return '<div class="ficha-field full"><label for="mf_' + escA(it.f) + '">' + esc(it.l) + '</label><textarea id="mf_' + escA(it.f) + '" data-mf="' + escA(it.f) + '">' + esc(v) + "</textarea></div>";
  }
  return '<div class="ficha-field"><label for="mf_' + escA(it.f) + '">' + esc(it.l) + '</label><input type="text" id="mf_' + escA(it.f) + '" data-mf="' + escA(it.f) + '" value="' + escA(v) + '" /></div>';
}
document.addEventListener("submit", function(e){
  if(!e.target || !e.target.closest) return;
  var cf = e.target.closest("#resClassForm");
  if(cf){
    e.preventDefault();
    if(!resViewing) return;
    var ficha = whgFichaOf(resViewing) || { vals: {}, master: {} };
    ficha.classe = document.getElementById("resClassSel").value;
    ficha.masterUpdated = whgStampNow();
    whgSaveFicha(resViewing, ficha);
    resRender();
    return;
  }
  var mf = e.target.closest("#resMasterForm");
  if(mf){
    e.preventDefault();
    if(!resViewing) return;
    var ficha2 = whgFichaOf(resViewing) || { vals: {}, master: {} };
    ficha2.master = ficha2.master || {};
    mf.querySelectorAll("[data-mf]").forEach(function(el){ ficha2.master[el.getAttribute("data-mf")] = el.value; });
    ficha2.masterUpdated = whgStampNow();
    whgSaveFicha(resViewing, ficha2);
    resRender();
  }
});
document.addEventListener("click", function(e){
  var b = e.target && e.target.closest ? e.target.closest("[data-res-closeficha]") : null;
  if(b){ resViewing = null; resRender(); }
});
