/* ================= EXPANSÃO DE MAPAS — andares, objetos, plantas e casas ================= */
(function(){
"use strict";
function $(s,r){ return (r||document).querySelector(s); }
function $all(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }
function escS(s){ return esc(s==null?"":s); }

/* ---------- ANDARES DA SEDE ---------- */
var HQ_FLOOR_LIST = [
  { id:"subsolo", label:"Subsolo", sheet:"A-00", title:"SUBSOLO" },
  { id:"terreo", label:"Térreo", sheet:"A-01", title:"PAVIMENTO TÉRREO" },
  { id:"andar1", label:"1º andar", sheet:"A-02", title:"1º PAVIMENTO" },
  { id:"andar2", label:"2º andar", sheet:"A-03", title:"2º PAVIMENTO" }
];
window.__hqFloor = "terreo";
HQ_ZONES.forEach(function(z){ if(!z.floor) z.floor = "terreo"; if(!z.num) z.num = ""; });
var HQ_EXTRA_ZONES = [
  /* Subsolo */
  { id:"b-arquivo", floor:"subsolo", num:"B-01", name:"Arquivo Morto", min:5, x:40, y:90, w:120, h:90, side:"top", door:128, desc:"Acervo lacrado anterior a 1990. Caixas sem índice, por decisão antiga." },
  { id:"b-geradores", floor:"subsolo", num:"B-02", name:"Sala de Geradores", min:4, x:260, y:90, w:120, h:90, side:"top", door:276, desc:"Geradores, quadros de força e o circuito que nunca desliga." },
  { id:"b-cisterna", floor:"subsolo", num:"B-03", name:"Cisterna e Bombas", min:3, x:460, y:90, w:80, h:90, side:"top", door:476, desc:"Reservatório, bombas e manutenção hidráulica da sede." },
  { id:"b-galeria", floor:"subsolo", num:"B-04", name:"Galeria de Serviço", min:6, x:140, y:210, w:120, h:90, side:"bottom", door:156, desc:"Corredor técnico de cabos e dutos. O mapa oficial termina aqui — o corredor, não." },
  { id:"b-cela", floor:"subsolo", num:"B-05", name:"Cela de Observação", min:6, x:360, y:210, w:80, h:90, side:"bottom", door:376, desc:"Cela de observação com espelho de uma via. Uso raro e sempre registrado duas vezes." },
  { id:"b-amostras", floor:"subsolo", num:"B-06", name:"Câmara de Amostras", min:7, x:540, y:210, w:100, h:90, side:"bottom", door:556, desc:"Câmara fria de amostras sensíveis do Projeto.", omega:true },
  /* 1º andar */
  { id:"a1-briefing", floor:"andar1", num:"201", name:"Sala de Briefing", min:3, x:40, y:90, w:120, h:90, side:"top", door:128, desc:"Reuniões de turno e briefings de operação." },
  { id:"a1-analise", floor:"andar1", num:"202", name:"Análise de Sinais", min:4, x:160, y:90, w:100, h:90, side:"top", door:176, desc:"Triagem e classificação dos registros de frequência." },
  { id:"a1-biblioteca", floor:"andar1", num:"203", name:"Biblioteca Interna", min:2, x:260, y:90, w:120, h:90, side:"top", door:276, desc:"Biblioteca técnica do Projeto: manuais, atas e literatura de rádio." },
  { id:"a1-enfermaria", floor:"andar1", num:"204", name:"Enfermaria", min:3, x:380, y:90, w:80, h:90, side:"top", door:396, desc:"Primeiros socorros e observação de agentes expostos." },
  { id:"a1-dormitorios", floor:"andar1", num:"205", name:"Dormitórios de Plantão", min:2, x:460, y:90, w:80, h:90, side:"top", door:476, desc:"Beliches e armários para plantões longos." },
  { id:"a1-escuta", floor:"andar1", num:"206", name:"Sala de Escuta", min:6, x:540, y:90, w:100, h:90, side:"top", door:556, desc:"Escuta contínua das faixas monitoradas. Fones obrigatórios; conversa, não." },
  { id:"a1-cartografia", floor:"andar1", num:"207", name:"Cartografia", min:4, x:40, y:210, w:100, h:90, side:"bottom", door:56, desc:"Mapas do vale em todas as épocas — inclusive os que discordam entre si." },
  { id:"a1-treinamento", floor:"andar1", num:"208", name:"Sala de Treinamento", min:3, x:140, y:210, w:120, h:90, side:"bottom", door:156, desc:"Treinamento de protocolos e simulações de contenção." },
  { id:"a1-servidores", floor:"andar1", num:"209", name:"Sala de Servidores", min:5, x:260, y:210, w:100, h:90, side:"bottom", door:276, desc:"Servidores da rede interna e o terminal que não aceita comandos depois das 03h." },
  { id:"a1-arquivovivo", floor:"andar1", num:"210", name:"Arquivo Vivo", min:5, x:360, y:210, w:80, h:90, side:"bottom", door:376, desc:"Documentos em revisão contínua — mudam de prateleira mais do que deveriam." },
  { id:"a1-observacao", floor:"andar1", num:"211", name:"Sala de Observação", min:6, x:440, y:210, w:100, h:90, side:"bottom", door:456, desc:"Observação do vale e da torre por instrumentos ópticos." },
  { id:"a1-diretor", floor:"andar1", num:"212", name:"Sala do Diretor", min:7, x:540, y:210, w:100, h:90, side:"bottom", door:556, desc:"Gabinete do Diretor Omega. A porta tem duas fechaduras e nenhum trinco por dentro." },
  /* 2º andar */
  { id:"a2-deck", floor:"andar2", num:"301", name:"Deck de Observação", min:4, x:40, y:90, w:120, h:90, side:"top", door:128, desc:"Terraço de observação do vale, da torre e do céu." },
  { id:"a2-antenas", floor:"andar2", num:"302", name:"Sala de Antenas", min:5, x:160, y:90, w:100, h:90, side:"top", door:176, desc:"Base interna do conjunto de antenas do telhado." },
  { id:"a2-radioastronomia", floor:"andar2", num:"303", name:"Lab. de Radioastronomia", min:6, x:260, y:90, w:120, h:90, side:"top", door:276, desc:"Onde a Frequência Primeira foi isolada pela primeira vez." },
  { id:"a2-transmissao", floor:"andar2", num:"304", name:"Sala de Transmissão", min:6, x:380, y:90, w:80, h:90, side:"top", door:396, desc:"Equipamentos de transmissão de longa distância. Transmitir exige duas assinaturas." },
  { id:"a2-arquivoomega", floor:"andar2", num:"305", name:"Arquivo Ômega", min:7, x:460, y:90, w:80, h:90, side:"top", door:476, desc:"Originais dos documentos de nível Ômega.", omega:true },
  { id:"a2-cupula", floor:"andar2", num:"306", name:"Cúpula", min:7, x:540, y:90, w:100, h:90, side:"top", door:556, desc:"Sala circular sob a cúpula. Sem janelas por dentro; o teto, porém, é de vidro." },
  { id:"a2-optica", floor:"andar2", num:"307", name:"Lab. de Óptica", min:5, x:40, y:210, w:100, h:90, side:"bottom", door:56, desc:"Lentes, espelhos e instrumentos de observação noturna." },
  { id:"a2-mapas", floor:"andar2", num:"308", name:"Mapas Antigos", min:4, x:140, y:210, w:120, h:90, side:"bottom", door:156, desc:"Coleção de mapas históricos do vale, do primeiro levantamento ao último." },
  { id:"a2-anecoica", floor:"andar2", num:"309", name:"Câmara Anecoica", min:6, x:260, y:210, w:100, h:90, side:"bottom", door:276, desc:"Sala de silêncio absoluto para testes acústicos. Ninguém fica mais de 20 minutos." },
  { id:"a2-cofrefreq", floor:"andar2", num:"310", name:"Cofre de Frequências", min:7, x:360, y:210, w:80, h:90, side:"bottom", door:376, desc:"Mídias originais das gravações classificadas, em cofre duplo.", omega:true }
];
HQ_EXTRA_ZONES.forEach(function(z){ HQ_ZONES.push(z); });
var HQ_EXTRA_ROOMS = {
  "b-arquivo":{ scene:"shelves", items:"Caixas lacradas sem índice · fichários de papel · uma escada que range no terceiro degrau" },
  "b-geradores":{ scene:"lab", items:"Dois geradores · quadro de força · o circuito identificado apenas como LINHA PERMANENTE" },
  "b-cisterna":{ scene:"desks", items:"Reservatório de concreto · bombas · válvula principal pintada de vermelho" },
  "b-galeria":{ scene:"cells", items:"Dutos e cabos etiquetados · marcas de giz nas paredes · uma porta sem número no fim" },
  "b-cela":{ scene:"cells", items:"Cama de ferro · espelho de observação · interfone que só recebe" },
  "b-amostras":{ scene:"chamber", items:"Freezers de amostras · prateleiras frias · termômetro que marca sempre o mesmo valor" },
  "a1-briefing":{ scene:"auditorium", items:"Mesa em U · quadro de operações · mapa do vale com alfinetes" },
  "a1-analise":{ scene:"lab", items:"Terminais de triagem · gráficos impressos · fones pendurados em fileira" },
  "a1-biblioteca":{ scene:"shelves", items:"Estantes de manuais · mesa de leitura · catálogo de cartões em gavetas de madeira" },
  "a1-enfermaria":{ scene:"chamber", items:"Macas · armário de medicamentos trancado · ficha de exposição na parede" },
  "a1-dormitorios":{ scene:"desks", items:"Beliches · armários numerados · uma luminária que nunca é desligada" },
  "a1-escuta":{ scene:"radio", items:"Fileira de postos de escuta · relógio sincronizado · registro contínuo em papel" },
  "a1-cartografia":{ scene:"desks", items:"Mesas de desenho · mapas em revisão · régua de latão de 1907" },
  "a1-treinamento":{ scene:"auditorium", items:"Cadeiras dobráveis · quadro de protocolos · manequim de simulação" },
  "a1-servidores":{ scene:"lab", items:"Racks de servidores · terminal isolado · luzes que piscam em padrão próprio" },
  "a1-arquivovivo":{ scene:"shelves", items:"Prateleiras de revisão · caixas em trânsito · etiquetas trocadas à mão" },
  "a1-observacao":{ scene:"radio", items:"Lunetas fixas · mesa de registro do céu · cortinas pesadas" },
  "a1-diretor":{ scene:"council", items:"Mesa do Diretor · telefone de disco · cofre de parede atrás do quadro" },
  "a2-deck":{ scene:"hall", items:"Parapeito · binóculos fixos · mesa de cartas celestes" },
  "a2-antenas":{ scene:"radio", items:"Cabos de descida das antenas · painel de aterramento · escada do telhado" },
  "a2-radioastronomia":{ scene:"lab", items:"Receptores históricos · a fita da primeira isolação · gráfico emoldurado de 1977" },
  "a2-transmissao":{ scene:"radio", items:"Transmissor de longa distância · livro de transmissões autorizadas · chave dupla" },
  "a2-arquivoomega":{ scene:"vault", items:"Estantes de originais Ômega · mesa única de leitura · nenhuma cadeira" },
  "a2-cupula":{ scene:"council", items:"Mesa circular · teto de vidro · sete cadeiras voltadas para o centro" },
  "a2-optica":{ scene:"lab2", items:"Bancada de lentes · espelhos de teste · cortina blackout" },
  "a2-mapas":{ scene:"shelves", items:"Mapas emoldurados · tubos de mapas enrolados · o levantamento que ninguém assina" },
  "a2-anecoica":{ scene:"cells", items:"Painéis absorventes · um banco no centro · silêncio que se ouve" },
  "a2-cofrefreq":{ scene:"vault", items:"Cofre duplo · prateleiras de fitas · registro de aberturas com duas assinaturas" }
};
Object.keys(HQ_EXTRA_ROOMS).forEach(function(k){ HQ_ROOMS[k] = HQ_EXTRA_ROOMS[k]; });

/* ---------- OBJETOS ESCONDIDOS NAS SALAS DA SEDE ---------- */
var HQ_OBJECTS = {
  entrada:[ { x:16, y:58, icon:"▤", label:"livro de visitas", kind:"Anotação", title:"Livro de visitas — página arrancada", body:"O livro de visitas da portaria tem uma página arrancada com cuidado, entre dois dias comuns de 1999.\nNa linha seguinte, uma caligrafia diferente escreveu apenas: “ele assinou por todos.”\nNinguém na portaria sabe quem é “ele”." } ],
  recepcao:[ { x:82, y:30, icon:"◷", label:"relógio de parede", kind:"Bilhete", title:"Atrás do relógio da recepção", body:"Colado atrás do relógio, um bilhete antigo:\n“Se o relógio parar, não consertem. Anotem a hora em que ele parou e avisem a Divisão de Medição. A hora parada também é um dado.”" } ],
  auditorio:[ { x:70, y:52, icon:"▦", label:"cadeira da última fila", kind:"Fotografia", title:"Fotografia sob a cadeira 33", body:"Uma fotografia gasta, colada sob o assento da última fila: o auditório cheio, em preto e branco.\nNo verso, a lápis: “sessão que não consta da ata”.\nNa foto, todas as pessoas olham para a câmera — menos uma, que olha para o teto." } ],
  arquivo:[ { x:30, y:44, icon:"▤", label:"gaveta do catálogo", kind:"Carta", title:"Carta dentro da gaveta F-7", body:"Prezado sucessor,\n\nSe você abriu esta gaveta, é porque alguém moveu o arquivo outra vez. Não corrija a ordem. A ordem errada é a única coisa que ainda protege o que está no fundo.\n\nQueime esta carta depois de ler. Eu não queimei a minha.\n\n— L., Arquivo" } ],
  comunicacoes:[ { x:14, y:26, icon:"☕", label:"xícara na bancada", kind:"Bilhete", title:"Bilhete sob a xícara", body:"Sob a xícara esquecida da bancada de rádio, um bilhete de turno:\n“03h12 — o canal oficial repetiu a vinheta ao contrário. Não loguei. Se logar, vira ocorrência. Se não logar, vira costume.”" } ],
  medicao:[ { x:84, y:40, icon:"▤", label:"caderno de calibração", kind:"Anotação", title:"Caderno de calibração — última página", body:"A última página do caderno está cheia da mesma linha, repetida com a mesma letra:\n“o aparelho está certo. o aparelho está certo. o aparelho está certo.”\nNa margem, outra mão acrescentou: “então o problema é o resto.”" } ],
  experimentacao:[ { x:50, y:34, icon:"⚖", label:"frasco etiquetado", kind:"Anotação", title:"Etiqueta do frasco 12", body:"A etiqueta do frasco 12 foi reescrita três vezes. A versão atual diz apenas:\n“AMOSTRA — NÃO ABRIR EM SILÊNCIO.”\nAs versões anteriores estão riscadas, mas legíveis sob a luz: a primeira dizia “água do rio”. A segunda dizia só “escuta”." } ],
  ressuscitador:[ { x:20, y:60, icon:"▤", label:"prontuário na mesa", kind:"Carta", title:"Folha solta no prontuário", body:"Uma folha sem timbre, dobrada dentro do prontuário:\n“Ele abriu os olhos antes da máquina terminar. Perguntou as horas. Eu disse. Ele respondeu: ‘então ainda dá tempo’ — e dormiu.\nNão registrei no relatório. Registro agora, aqui, onde ninguém procura.”" } ],
  contencao:[ { x:66, y:36, icon:"▦", label:"quadro de chaves", kind:"Bilhete", title:"Atrás do quadro de chaves", body:"Atrás do quadro de chaves há um gancho a mais, sem etiqueta e sem chave.\nUm bilhete preso a ele: “a chave deste gancho não fica aqui. Nunca ficou. Se um dia houver uma chave aqui, não usem.”" } ],
  conselho:[ { x:50, y:58, icon:"▤", label:"ata sobre a mesa", kind:"Fragmento", title:"Margem da ata lacrada", body:"Na margem da ata, uma única linha manuscrita, sem assinatura:\n“votamos por continuar ouvindo. Que conste que um de nós votou por parar — e que o voto dele foi o único escrito à mão.”" } ],
  cofre:[ { x:50, y:46, icon:"▣", label:"registro avulso", kind:"Fragmento", title:"Registro sem número", body:"Entre os registros lacrados, um envelope sem número e sem data.\nDentro, uma única folha com três palavras em caixa alta:\n“NÃO ERA CÓPIA.”\nO envelope foi lacrado de novo, por outra pessoa, em outra época. Os dois lacres continuam intactos." } ],
  "b-arquivo":[ { x:36, y:48, icon:"▤", label:"caixa sem índice", kind:"Carta", title:"Carta na caixa sem índice", body:"Dentro da caixa, sobre documentos de 1987, uma carta nunca enviada:\n“Peço transferência do subsolo. Não pelo trabalho. Pelas caixas. Algumas pesam mais quando a gente passa por elas na volta do que pesavam na ida. Já conferi na balança. A balança discorda de mim. As caixas, não.”" } ],
  "b-geradores":[ { x:78, y:52, icon:"⚡", label:"quadro de força", kind:"Anotação", title:"Placa no quadro de força", body:"Uma placa de latão aparafusada ao quadro:\n“LINHA PERMANENTE — NÃO DESLIGAR.\nEsta linha não alimenta nenhuma sala desta planta.”" } ],
  "b-galeria":[ { x:52, y:64, icon:"✎", label:"marcas de giz", kind:"Fragmento", title:"Marcas de giz na galeria", body:"As marcas de giz formam uma contagem: grupos de sete riscos, dezenas deles, cada vez mais recentes em direção à porta sem número.\nA última contagem está inacabada — seis riscos, e o giz no chão." } ],
  "a1-biblioteca":[ { x:24, y:42, icon:"▤", label:"livro de rádio", kind:"Carta", title:"Carta dentro do manual de rádio", body:"Entre as páginas de um manual de rádio de 1962, uma carta dobrada em quatro:\n“…se um dia este prédio tiver uma biblioteca, guarde este manual na estante errada. Quem procurar por ele de verdade vai procurar em todas…”\nO resto da carta foi cortado com tesoura." } ],
  "a1-escuta":[ { x:60, y:30, icon:"◉", label:"fones do posto 3", kind:"Anotação", title:"Registro do posto 3", body:"O registro contínuo do posto 3 tem uma interrupção de 7 minutos numa madrugada do mês passado.\nA observação do operador, na margem: “tirei os fones. Continuou.”" } ],
  "a1-cartografia":[ { x:44, y:56, icon:"▦", label:"mapa em revisão", kind:"Fragmento", title:"Mapa em revisão permanente", body:"O mapa sobre a mesa está em revisão há anos. Alguém redesenha sempre o mesmo trecho do vale, apaga, redesenha.\nNa borda, anotado a lápis e apagado muitas vezes: “não é o mapa que muda.”" } ],
  "a1-diretor":[ { x:80, y:40, icon:"▦", label:"quadro da parede", kind:"Fotografia", title:"Atrás do quadro do Diretor", body:"Atrás do quadro há uma fotografia colada na parede, virada para a parede: os fundadores em volta de uma mesa, jovens.\nNo verso, visível só para quem descola: “para quando esquecermos por que começamos.”" } ],
  "a2-radioastronomia":[ { x:30, y:36, icon:"▤", label:"gráfico emoldurado", kind:"Anotação", title:"Verso do gráfico de 1977", body:"No verso do gráfico emoldurado, a anotação original do turno da descoberta:\n“Não é uma emissão. É uma resposta. Nós é que chegamos atrasados à conversa.”\nAbaixo, outra letra: “arquivar como emissão. — ordem.”" } ],
  "a2-anecoica":[ { x:50, y:62, icon:"✎", label:"risco na parede", kind:"Fragmento", title:"Risco na câmara anecoica", body:"Perto do banco, alguém riscou a espuma da parede com a unha, na altura de quem está sentado.\nSão sete riscos curtos, paralelos — e um oitavo, começado e abandonado." } ],
  "a2-cupula":[ { x:50, y:26, icon:"✦", label:"mesa circular", kind:"Bilhete", title:"Bilhete sob a mesa da cúpula", body:"Colado sob a mesa circular, um bilhete antigo, escrito de cabeça para baixo para quem senta:\n“se você está lendo isto, a reunião já decidiu. Saia pela escada, não pelo elevador.”" } ]
};
function foundPaperHTML(o){
  var body = String(o.body||"").split(/\n+/).filter(function(x){return x.trim();}).map(function(l){ return "<p>"+escS(l)+"</p>"; }).join("");
  return '<article class="doc-paper doc-paper--mini"><p class="found-kind">'+escS(o.kind||"Achado")+' · objeto encontrado</p><h3 class="doc-title" style="font-size:21px;margin-top:10px">'+escS(o.title)+'</h3><div class="doc-body">'+body+'</div><footer class="doc-footer"><p class="doc-foot-note">Achado registrado neste local · não remover do contexto</p></footer></article>';
}

/* ---------- hqMapHTML por andares (substitui a versão de um andar só) ---------- */
var _hqOrigCanSee = hqCanSee;
hqMapHTML = function(u, viewer){
  if(!u) return "";
  var masterView = (viewer && typeof isMaster === "function" && isMaster(viewer)) || (typeof isMaster === "function" && isMaster(u));
  var floorId = window.__hqFloor || "terreo";
  var floorMeta = HQ_FLOOR_LIST.filter(function(f){ return f.id===floorId; })[0] || HQ_FLOOR_LIST[1];
  var zones = HQ_ZONES.filter(function(z){ return (z.floor||"terreo")===floorId; });
  var BG = "#08130d";
  var s = "";
  s += '<defs><pattern id="hqGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0 H0 V20" fill="none" stroke="rgba(157,184,164,.08)" stroke-width="1"/></pattern>'
    + '<pattern id="hqHatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#1a0d0d"/><line x1="0" y1="0" x2="0" y2="7" stroke="#6e3434" stroke-width="2.5"/></pattern></defs>';
  s += '<rect x="0" y="0" width="700" height="416" fill="'+BG+'"/><rect x="0" y="0" width="700" height="416" fill="url(#hqGrid)"/>';
  s += '<g><circle cx="664" cy="40" r="16" fill="none" stroke="#8fae94" stroke-width="1.2"/><path d="M664 30 L669 46 L664 42.5 L659 46 Z" fill="#c9ab54"/><text x="664" y="22" text-anchor="middle" font-size="9" fill="#d7e6d2" font-family="var(--mono)" font-weight="700">N</text></g>';
  s += '<g stroke="#7d9a80" stroke-width="1"><line x1="40" y1="66" x2="640" y2="66"/><line x1="40" y1="61" x2="40" y2="71"/><line x1="640" y1="61" x2="640" y2="71"/><line x1="26" y1="90" x2="26" y2="300"/><line x1="21" y1="90" x2="31" y2="90"/><line x1="21" y1="300" x2="31" y2="300"/></g>';
  s += '<text x="340" y="58" text-anchor="middle" font-size="8.5" fill="#8fae94" font-family="var(--mono)">60,00 m</text>';
  s += '<text x="15" y="195" text-anchor="middle" font-size="8.5" fill="#8fae94" font-family="var(--mono)" transform="rotate(-90 15 195)">21,00 m</text>';
  s += '<rect x="40" y="180" width="600" height="30" fill="rgba(201,171,84,.08)"/>';
  s += '<line x1="40" y1="195" x2="640" y2="195" stroke="rgba(201,171,84,.35)" stroke-width="1" stroke-dasharray="8 6"/>';
  s += '<line class="hq-corridor-flow" x1="46" y1="195" x2="634" y2="195" stroke="rgba(255,217,122,.5)" stroke-width="2" fill="none"/>';
  s += '<g class="hq-you"><circle cx="104" cy="195" r="4.5" fill="#ffd97a" stroke="#0a1a12" stroke-width="1.5"/><text x="104" y="188" text-anchor="middle" font-size="6" fill="#ffd97a" font-family="var(--mono)">VOCÊ</text></g>';
  /* Escadas clicáveis: sobem e descem de andar */
  var fi = HQ_FLOOR_LIST.indexOf(floorMeta);
  s += '<g class="hq-stair-g" data-hq-stair="down" role="button" tabindex="0" aria-label="Escadas — descer um andar"><rect x="45" y="182" width="56" height="26" fill="rgba(201,171,84,.10)" stroke="#8fae94" stroke-width="1.1"/><g stroke="#8fae94" stroke-width="1.1" fill="none"><line x1="56" y1="184" x2="56" y2="206"/><line x1="65" y1="184" x2="65" y2="206"/><line x1="74" y1="184" x2="74" y2="206"/><line x1="83" y1="184" x2="83" y2="206"/><line x1="92" y1="184" x2="92" y2="206"/></g><path d="M52 201 L94 201 M60 197 L52 201 L60 205" stroke="#c9ab54" fill="none"/></g>';
  s += '<text x="73" y="178" text-anchor="middle" font-size="6.5" fill="#8fae94" font-family="var(--mono)">ESCADAS ▾▴</text>';
  s += '<g class="hq-stair-g" data-hq-stair="up" role="button" tabindex="0" aria-label="Elevador — subir um andar"><rect x="580" y="181" width="54" height="28" fill="rgba(201,171,84,.10)" stroke="#8fae94" stroke-width="1.1"/><line x1="580" y1="181" x2="634" y2="209" stroke="#8fae94" stroke-width="1.1"/><line x1="634" y1="181" x2="580" y2="209" stroke="#8fae94" stroke-width="1.1"/><line x1="607" y1="181" x2="607" y2="209" stroke="#c9ab54" stroke-width="1.1"/></g>';
  s += '<text x="607" y="178" text-anchor="middle" font-size="6.5" fill="#8fae94" font-family="var(--mono)">ELEVADOR</text>';
  s += '<rect x="252" y="188" width="176" height="14" fill="rgba(201,171,84,.08)"/><text x="340" y="198.5" text-anchor="middle" font-size="8" letter-spacing="2.5" fill="#a9c4ab" font-family="var(--mono)">CIRCULAÇÃO</text>';
  var walls = '<g fill="none" stroke="#d7e6d2"><rect x="40" y="90" width="600" height="210" stroke-width="5"/><rect x="45.5" y="95.5" width="589" height="199" stroke-width="1" opacity=".65"/><g stroke-width="2.5">';
  [160,260,380,460,540].forEach(function(px){ walls += '<line x1="'+px+'" y1="90" x2="'+px+'" y2="180"/>'; });
  [140,260,360,440,540].forEach(function(px){ walls += '<line x1="'+px+'" y1="210" x2="'+px+'" y2="300"/>'; });
  walls += '<line x1="40" y1="180" x2="640" y2="180"/><line x1="40" y1="210" x2="640" y2="210"/></g></g>';
  s += walls;
  zones.forEach(function(z){
    var see = masterView ? true : _hqOrigCanSee(u, z);
    var cx = z.x + z.w/2;
    var num = z.num || String(101 + HQ_ZONES.indexOf(z));
    if(see){
      var words = z.name.split(" ");
      var line1 = words.slice(0, Math.ceil(words.length/2)).join(" ");
      var line2 = words.slice(Math.ceil(words.length/2)).join(" ");
      var area = Math.round(z.w/10*9);
      var dims = hqFmtM(z.w/10) + " × 9,0 m · " + area + " m²";
      var deskY = z.side==="top" ? z.y+8 : z.y+z.h-20;
      var g = '<g class="hq-zone" data-hq-zone data-hq-id="'+z.id+'" data-hq-locked="0" role="button" tabindex="0" aria-label="'+escS(z.name)+' — clearance nível '+z.min+'">'
        + '<rect class="body" x="'+z.x+'" y="'+z.y+'" width="'+z.w+'" height="'+z.h+'" fill="rgba(215,230,210,.05)"/>'
        + '<rect x="'+(cx-13)+'" y="'+deskY+'" width="26" height="12" fill="none" stroke="rgba(143,174,148,.55)" stroke-width="1"/>'
        + '<text x="'+(z.x+6)+'" y="'+(z.y+13)+'" font-size="7" fill="#c9ab54">'+escS(num)+'</text>'
        + '<text x="'+cx+'" y="'+(z.y+38)+'" text-anchor="middle" font-size="10">'+escS(line1)+'</text>'
        + (line2 ? '<text x="'+cx+'" y="'+(z.y+51)+'" text-anchor="middle" font-size="10">'+escS(line2)+'</text>' : '')
        + '<text x="'+cx+'" y="'+(z.y+(line2?64:56))+'" text-anchor="middle" font-size="7.5" fill="#8fae94">'+dims+'</text>'
        + '<text class="hq-clear-tag" x="'+cx+'" y="'+(z.y+z.h-7)+'" text-anchor="middle" font-size="7.5" fill="#ffd97a">CLEARANCE NÍVEL '+z.min+(z.omega?' · ÔMEGA':'')+'</text>';
      if(z.side==="top"){
        g += '<rect x="'+(z.door-1)+'" y="177.5" width="19" height="5" fill="'+BG+'"/>'
          + '<path d="M'+z.door+' 163 A17 17 0 0 1 '+(z.door+17)+' 180" fill="none" stroke="rgba(215,230,210,.45)" stroke-width="1"/>'
          + '<g class="hq-door-leaf" data-side="top" style="transform-origin:'+z.door+'px 180px;transform-box:view-box"><line x1="'+z.door+'" y1="180" x2="'+z.door+'" y2="162" stroke="#ffd97a" stroke-width="2.6"/></g>';
      } else {
        g += '<rect x="'+(z.door-1)+'" y="207.5" width="19" height="5" fill="'+BG+'"/>'
          + '<path d="M'+z.door+' 227 A17 17 0 0 0 '+(z.door+17)+' 210" fill="none" stroke="rgba(215,230,210,.45)" stroke-width="1"/>'
          + '<g class="hq-door-leaf" data-side="bottom" style="transform-origin:'+z.door+'px 210px;transform-box:view-box"><line x1="'+z.door+'" y1="210" x2="'+z.door+'" y2="228" stroke="#ffd97a" stroke-width="2.6"/></g>';
      }
      s += g + '</g>';
    } else {
      s += '<g class="hq-zone locked" data-hq-zone data-hq-id="'+z.id+'" data-hq-locked="1" data-hq-min="'+z.min+'" role="button" tabindex="0" aria-label="Setor restrito — requer clearance nível '+z.min+'">'
        + '<rect class="body" x="'+z.x+'" y="'+z.y+'" width="'+z.w+'" height="'+z.h+'" fill="url(#hqHatch)"/>'
        + '<g style="filter:blur(4px)" opacity=".45"><rect x="'+(z.x+12)+'" y="'+(z.y+12)+'" width="'+(z.w-24)+'" height="11" fill="#5a2a2a"/><rect x="'+(z.x+12)+'" y="'+(z.y+30)+'" width="'+(z.w-38)+'" height="11" fill="#5a2a2a"/></g>'
        + '<text x="'+cx+'" y="'+(z.y+34)+'" text-anchor="middle" font-size="9">SETOR RESTRITO</text>'
        + '<text x="'+cx+'" y="'+(z.y+49)+'" text-anchor="middle" font-size="9.5" font-weight="700">ACESSO NEGADO</text>'
        + '<text class="hq-clear-tag" x="'+cx+'" y="'+(z.y+64)+'" text-anchor="middle" font-size="8" fill="#ffb3b3">REQUER CLEARANCE NÍVEL '+z.min+'</text></g>';
    }
  });
  s += '<g font-family="var(--mono)"><text x="40" y="330" font-size="7" fill="#8fae94" letter-spacing="1.5">ESCALA GRÁFICA</text>'
    + '<rect x="40" y="336" width="50" height="6" fill="#d7e6d2"/><rect x="90" y="336" width="50" height="6" fill="none" stroke="#d7e6d2" stroke-width="1"/>'
    + '<text x="40" y="354" font-size="7.5" fill="#8fae94">0</text><text x="90" y="354" font-size="7.5" fill="#8fae94" text-anchor="middle">5</text><text x="140" y="354" font-size="7.5" fill="#8fae94" text-anchor="middle">10 m</text></g>';
  s += '<g font-family="var(--mono)" font-size="8" fill="#a9c4ab"><text x="40" y="374" font-size="7" fill="#8fae94" letter-spacing="1.5">LEGENDA</text>'
    + '<line x1="40" y1="384" x2="62" y2="384" stroke="#d7e6d2" stroke-width="4"/><text x="68" y="387">Parede</text>'
    + '<path d="M140 390 L140 380 A10 10 0 0 1 150 390" fill="none" stroke="#d7e6d2" stroke-width="1.2"/><text x="156" y="387">Porta</text>'
    + '<g stroke="#8fae94" stroke-width="1"><rect x="212" y="379" width="24" height="11" fill="none"/><line x1="218" y1="379" x2="218" y2="390"/><line x1="224" y1="379" x2="224" y2="390"/><line x1="230" y1="379" x2="230" y2="390"/></g><text x="242" y="387">Escadas / elevador</text>'
    + '<rect x="40" y="398" width="22" height="9" fill="url(#hqHatch)" stroke="#6e3434" stroke-width="1"/><text x="68" y="405.5">Setor restrito (nível no selo)</text>'
    + '<rect x="252" y="398" width="22" height="9" fill="rgba(215,230,210,.08)" stroke="#8fae94" stroke-width="1"/><text x="280" y="405.5">Sala (clearance escrito dentro)</text></g>';
  s += '<g font-family="var(--mono)"><rect x="452" y="362" width="188" height="42" fill="none" stroke="#8fae94" stroke-width="1.2"/>'
    + '<line x1="452" y1="376" x2="640" y2="376" stroke="#8fae94" stroke-width="1"/><line x1="452" y1="390" x2="640" y2="390" stroke="#8fae94" stroke-width="1"/>'
    + '<text x="460" y="372" font-size="8" fill="#d7e6d2" font-weight="700">SEDE WHORGOD — PLANTA BAIXA</text>'
    + '<text x="460" y="386" font-size="7.5" fill="#a9c4ab">'+floorMeta.title+' · ESC 1:100</text>'
    + '<text x="460" y="400" font-size="7" fill="#8fae94">FOLHA '+floorMeta.sheet+' · LEVANTAMENTO INTERNO</text></g>';
  var hqNote = masterView
    ? 'ACESSO TOTAL — MESTRE · planta única da sede, com os quatro pavimentos. Cada sala traz escrito dentro o clearance necessário. Use as escadas, o elevador ou os botões de andar para subir e descer.'
    : 'Planta única da sede, conforme o seu clearance (nível ' + u.clearance + (u.omegaException ? ' · com Exceção Ômega' : '') + '). Cada sala traz escrito dentro o nível necessário; setores acima do seu nível mostram só o nível requerido, sem revelar o interior. Use as escadas ou o elevador para trocar de andar.';
  var floorBtns = HQ_FLOOR_LIST.map(function(f){ return '<button type="button" data-hq-floor="'+f.id+'" class="'+(f.id===floorId?'active':'')+'" aria-pressed="'+(f.id===floorId)+'">'+f.label+'</button>'; }).join("");
  var navBtns = '<span class="fl-nav"><button type="button" data-hq-floor-nav="down" '+(fi<=0?'disabled style="opacity:.4"':'')+'>▾ Descer</button><button type="button" data-hq-floor-nav="up" '+(fi>=HQ_FLOOR_LIST.length-1?'disabled style="opacity:.4"':'')+'>Subir ▴</button></span>';
  return '<div class="hq-map"><h4>MAPA DA SEDE — PLANTA ÚNICA · '+floorMeta.title+'</h4><p class="hq-note">'+hqNote+'</p>'
    + '<div class="hq-floors"><span class="fl-label">ANDARES:</span>'+floorBtns+navBtns+'</div>'
    + '<div class="hq-stage"><svg viewBox="0 0 700 416" data-hq-svg role="img" aria-label="Planta baixa da sede — '+floorMeta.label+'">' + s + '</svg><div class="hq-zoom"><button type="button" data-hq-zoom="in" aria-label="Aproximar a planta">+</button><button type="button" data-hq-zoom="out" aria-label="Afastar a planta">−</button><button type="button" data-hq-zoom="reset" aria-label="Ver a planta inteira">⌂</button></div></div><div class="hq-room hidden"></div><p class="hq-status" role="status">Você está no '+floorMeta.label+'. Toque numa sala para entrar — dentro dela, procure os pontos dourados: são objetos que guardam algo. Escadas e elevador trocam de andar.</p></div>';
};

/* ---------- hqOpenRoom com objetos clicáveis ---------- */
hqOpenRoom = function(wrap, g, z, zi){
  var st = wrap.querySelector(".hq-status");
  var svg = wrap.querySelector("[data-hq-svg]");
  var panel = wrap.querySelector(".hq-room");
  $all(".hq-zone.open", wrap).forEach(function(zg){ if(zg !== g){ zg.classList.remove("open","opening"); var lf = zg.querySelector(".hq-door-leaf"); if(lf) lf.style.transform = ""; } });
  g.classList.add("open","opening");
  var leaf = g.querySelector(".hq-door-leaf");
  if(leaf) leaf.style.transform = leaf.getAttribute("data-side")==="top" ? "rotate(-102deg)" : "rotate(102deg)";
  if(st){ st.textContent = "Abrindo " + z.name + "…"; st.classList.remove("deny"); }
  if(panel){ panel.classList.add("hidden"); panel.innerHTML = ""; }
  var pad = 16, tvb = [Math.max(0, z.x-pad), Math.max(0, z.y-pad), Math.min(700, z.w+pad*2), Math.min(416, z.h+pad*2)];
  var dur = hqReducedMotion() ? 0 : 750;
  if(svg) hqAnimVB(svg, tvb, dur);
  setTimeout(function(){
    if(!panel) return;
    var R = HQ_ROOMS[z.id] || { items:"" };
    var area = Math.round(z.w/10*9);
    var dims = hqFmtM(z.w/10) + " × 9,0 m · " + area + " m²";
    var objs = HQ_OBJECTS[z.id] || [];
    var markers = objs.map(function(o, i){ return '<button type="button" class="hq-obj" style="left:'+o.x+'%;top:'+o.y+'%" data-hq-obj="'+i+'" data-zone="'+z.id+'" aria-label="Examinar: '+escS(o.label)+'">'+escS(o.icon)+'<small>'+escS(o.label)+'</small></button>'; }).join("");
    var num = z.num || String(101 + zi);
    panel.innerHTML = '<div class="hq-scene-wrap">' + hqInteriorSVG(z) + markers + '</div>'
      + '<div class="hq-room-info"><h5>' + escS(num) + " · " + escS(z.name) + '</h5><p>' + escS(z.desc) + '</p>'
      + '<p class="hq-items"><strong>Nesta sala:</strong> ' + escS(R.items) + '<br /><strong>Dimensões:</strong> ' + dims + ' · <strong>Clearance:</strong> nível ' + z.min + (z.omega ? ' · setor Ômega (Exceção Ômega do agente.exemplo incluída)' : '')
      + (objs.length ? '<br /><strong>Objetos:</strong> há ' + objs.length + (objs.length===1?' ponto dourado':' pontos dourados') + ' nesta sala — toque para examinar de perto.' : '')
      + '</p><div class="hq-found hidden"></div>'
      + '<button type="button" class="hq-back" data-hq-back>← Voltar à planta</button></div>';
    panel.classList.remove("hidden");
    if(st) st.textContent = z.name + " — você entrou." + (objs.length ? " Toque nos pontos dourados para examinar os objetos." : "");
    panel.scrollIntoView({ behavior: hqReducedMotion() ? "auto" : "smooth", block: "nearest" });
  }, dur + 60);
};

/* Cliques: andares, escadas/elevador e objetos da sede */
function hqRerender(){
  var slot = document.getElementById("hqMapPersonal");
  if(slot && typeof currentAgent !== "undefined" && currentAgent) slot.innerHTML = hqMapHTML(currentAgent);
}
function hqGoFloor(id){
  window.__hqFloor = id; hqRerender();
  var slot = document.getElementById("hqMapPersonal");
  if(slot) slot.scrollIntoView({ behavior:"smooth", block:"start" });
}
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var fb = t.closest("[data-hq-floor]");
  if(fb){ hqGoFloor(fb.getAttribute("data-hq-floor")); return; }
  var fn = t.closest("[data-hq-floor-nav]");
  if(fn && !fn.disabled){
    var cur = HQ_FLOOR_LIST.map(function(f){return f.id;}).indexOf(window.__hqFloor||"terreo");
    var nxt = fn.getAttribute("data-hq-floor-nav")==="up" ? cur+1 : cur-1;
    if(nxt>=0 && nxt<HQ_FLOOR_LIST.length) hqGoFloor(HQ_FLOOR_LIST[nxt].id);
    return;
  }
  var sg = t.closest("[data-hq-stair]");
  if(sg){
    var cur2 = HQ_FLOOR_LIST.map(function(f){return f.id;}).indexOf(window.__hqFloor||"terreo");
    var dir = sg.getAttribute("data-hq-stair");
    var nxt2 = dir==="up" ? cur2+1 : cur2-1;
    if(nxt2<0) nxt2 = HQ_FLOOR_LIST.length-1;
    if(nxt2>=HQ_FLOOR_LIST.length) nxt2 = 0;
    hqGoFloor(HQ_FLOOR_LIST[nxt2].id);
    return;
  }
  var ob = t.closest("[data-hq-obj]");
  if(ob){
    var zid = ob.getAttribute("data-zone"), idx = parseInt(ob.getAttribute("data-hq-obj"),10);
    var o = (HQ_OBJECTS[zid]||[])[idx];
    var room = ob.closest(".hq-room");
    var slotF = room ? room.querySelector(".hq-found") : null;
    if(o && slotF){ slotF.innerHTML = foundPaperHTML(o); slotF.classList.remove("hidden"); slotF.scrollIntoView({ behavior:"smooth", block:"nearest" }); }
    return;
  }
});
/* Setor bloqueado: mostra o nível requerido, sem detecção e sem revelar o interior */
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var g = t.closest("[data-hq-zone]");
  if(!g || g.getAttribute("data-hq-locked")!=="1") return;
  e.stopPropagation();
  var wrap = g.closest(".hq-map"); if(!wrap) return;
  var st = wrap.querySelector(".hq-status");
  if(st){ st.textContent = "ACESSO NEGADO — este setor requer clearance nível " + (g.getAttribute("data-hq-min")||"?") + ". O nível está escrito no selo da sala; o interior não é mostrado para o seu nível."; st.classList.add("deny"); }
}, true);

/* ---------- PLANTAS DOS LOCAIS DO PORTAL ---------- */
var PLACE_PLANS = {
  biblioteca:{ sheet:"Folha EV-BIB-01 · levantamento interno", rooms:[
    { name:"Salão de Leitura", meta:"mesas · 38 mil títulos", desc:"Salão principal, com mesas de carvalho e o silêncio vigiado pelas bibliotecárias.", objects:[
      { label:"livro de empréstimos", kind:"Anotação", title:"Livro de empréstimos — último registro", body:"O último empréstimo registrado à mão é de um livro de radioastronomia, retirado por um leitor que assinou só com iniciais.\nA data de devolução está em branco. O livro, conferido na estante, está lá — com um marcador que ninguém da equipe reconhece." },
      { label:"xícara da bibliotecária", kind:"Bilhete", title:"Bilhete sob a xícara", body:"“Não repor o livro da prateleira 7 na prateleira 7. Ele volta sozinho, mas não gosta de ser apressado.”" } ] },
    { name:"Acervo do Diário Oficial", meta:"jornais desde 1911", desc:"Coleção encadernada do Diário Oficial e dos jornais do vale.", objects:[
      { label:"edição encadernada", kind:"Fragmento", title:"Diário Oficial — edição com lacuna", body:"Na coleção encadernada falta exatamente uma edição: a do dia seguinte à primeira grande transmissão.\nNo lugar dela, uma folha em branco com o carimbo: “edição recolhida”." } ] },
    { name:"Sala de Estudos", meta:"internet · cabines", desc:"Cabines individuais e computadores públicos.", objects:[] },
    { name:"Sala Infantil", meta:"contação de histórias", desc:"Tapetes, almofadas e a estante baixa dos primeiros leitores.", objects:[
      { label:"livro de histórias", kind:"Anotação", title:"Livro de histórias — página marcada", body:"Um livro infantil está sempre aberto na mesma página, a da história do “homem que ouvia o céu”.\nAs bibliotecárias juram fechá-lo toda noite." } ] },
    { name:"Arquivo Municipal Anexo", meta:"acesso com autorização", desc:"Documentos municipais antigos, mapas e fotografias da fundação.", objects:[
      { label:"fotografia da fundação", kind:"Fotografia", title:"Fotografia da fundação — verso", body:"No verso da fotografia oficial da fundação, escrito a lápis:\n“éramos treze na foto. Contem de novo quando o vale estiver quieto.”\nNa foto, contam-se doze pessoas — e uma cadeira vazia, posta como as outras." } ] },
    { name:"Depósito de Recicláveis Especiais", meta:"entrega de materiais", desc:"Ponto de entrega de recicláveis especiais da biblioteca.", objects:[] }
  ]},
  hospital:{ sheet:"Folha EV-HOS-01 · planta assistencial", rooms:[
    { name:"Pronto Atendimento", meta:"24 horas", desc:"Triagem, observação e o plantão que nunca fecha.", objects:[
      { label:"quadro de plantão", kind:"Anotação", title:"Quadro de plantão — observação", body:"No quadro de plantão, uma observação recorrente, reescrita a cada troca de equipe:\n“paciente da madrugada: não perguntar o nome duas vezes.”" } ] },
    { name:"Internação", meta:"alas A e B", desc:"Quartos de internação e posto de enfermagem.", objects:[] },
    { name:"Centro Cirúrgico", meta:"acesso restrito", desc:"Salas cirúrgicas e recuperação pós-anestésica.", objects:[] },
    { name:"Farmácia Hospitalar", meta:"dispensação interna", desc:"Medicamentos e controle de estoque do hospital.", objects:[
      { label:"gaveta de controlados", kind:"Bilhete", title:"Bilhete na gaveta de controlados", body:"“Se faltar um frasco na contagem, contem de novo amanhã. Nesta gaveta, a contagem de amanhã costuma concordar.”" } ] },
    { name:"Coleta de Sangue", meta:"quintas, 8h às 12h", desc:"Sala de coleta e cadastro de doadores.", objects:[] },
    { name:"Capela do Hospital", meta:"silêncio", desc:"Pequena capela aberta a pacientes e famílias, a qualquer hora.", objects:[
      { label:"livro de pedidos", kind:"Carta", title:"Livro de pedidos — página recente", body:"Entre pedidos de saúde e agradecimentos, uma linha em letra firme:\n“obrigado por ter voltado diferente. A gente se acostuma. Ele também.”\nSem assinatura." } ] }
  ]},
  camara:{ sheet:"Folha EV-CAM-01 · planta legislativa", rooms:[
    { name:"Plenário", meta:"sessões às terças, 19h", desc:"Plenário aberto ao público, com galeria e mesa diretora.", objects:[
      { label:"ata da sessão", kind:"Fragmento", title:"Ata — trecho sublinhado", body:"Numa ata antiga, um trecho sublinhado por leitor desconhecido:\n“…aprovada, por unanimidade dos presentes, a moção de não constar em ata o que foi ouvido da galeria às 03h33…”" } ] },
    { name:"Auditório Anexo", meta:"audiências públicas", desc:"Audiências de orçamento e prestação de contas.", objects:[] },
    { name:"Gabinetes", meta:"vereadores", desc:"Gabinetes dos vereadores e assessorias.", objects:[] },
    { name:"Protocolo", meta:"recebimento de documentos", desc:"Recebimento e numeração de projetos e requerimentos.", objects:[] }
  ]},
  museu:{ sheet:"Folha EV-MUS-01 · planta expositiva", rooms:[
    { name:"Exposição Permanente", meta:"fundação da cidade", desc:"A história do vale: a fonte, a torre, os primeiros mapas.", objects:[
      { label:"mapa emoldurado", kind:"Fragmento", title:"O mapa que discorda", body:"Um dos primeiros mapas do vale, emoldurado, mostra uma rua a mais que todos os outros.\nA etiqueta da peça diz: “levantamento de autor desconhecido — em verificação desde 1963.”" } ] },
    { name:"Sala de Mostras Temporárias", meta:"entrada gratuita", desc:"Mostras rotativas de artistas e colecionadores do vale.", objects:[] },
    { name:"Reserva Técnica", meta:"acervo não exposto", desc:"Peças em restauro e acervo aguardando exposição.", objects:[
      { label:"caixa de negativos", kind:"Fotografia", title:"Negativo não catalogado", body:"Entre os negativos catalogados, um sem número: a praça cheia, de madrugada, todos olhando para cima.\nNo catálogo, a página correspondente foi arrancada." } ] },
    { name:"Bilheteria e Loja", meta:"lembranças do vale", desc:"Entrada, guarda-volumes e loja do museu.", objects:[] }
  ]},
  posto:{ sheet:"Folha EV-SAU-01 · unidade básica", rooms:[
    { name:"Recepção e Triagem", meta:"senhas · acolhimento", desc:"Acolhimento, senhas e encaminhamento às salas.", objects:[] },
    { name:"Consultórios", meta:"clínica geral · pediatria", desc:"Consultórios de clínica geral e pediatria.", objects:[] },
    { name:"Sala de Vacinação", meta:"campanhas", desc:"Vacinação de rotina e campanhas sazonais.", objects:[
      { label:"caderneta antiga", kind:"Anotação", title:"Caderneta esquecida", body:"Uma caderneta de vacinação antiga, esquecida na sala, registra doses em anos corretos — e uma anotação final:\n“retornou para reforço. Não consta do cadastro. Aplicado mesmo assim.”" } ] },
    { name:"Farmácia Municipal", meta:"medicamentos contínuos", desc:"Dispensação de medicamentos do programa municipal.", objects:[] }
  ]},
  escola:{ sheet:"Folha EV-EDU-01 · planta escolar", rooms:[
    { name:"Salas de Aula", meta:"infantil · fundamental", desc:"Salas da Escola Municipal Professora Helena Prado.", objects:[] },
    { name:"Biblioteca Escolar", meta:"acervo infantojuvenil", desc:"Biblioteca e sala de leitura dos alunos.", objects:[
      { label:"livro de chamada", kind:"Anotação", title:"Livro de chamada — turma antiga", body:"Num livro de chamada antigo, um nome aparece riscado e reescrito várias vezes, sempre presente.\nA professora da época anotou na margem: “responde quando chamado. Não localizei a família.”" } ] },
    { name:"Quadra Poliesportiva", meta:"aberta à comunidade", desc:"Quadra aberta à comunidade nos fins de semana.", objects:[] },
    { name:"Refeitório", meta:"merenda escolar", desc:"Refeitório e cozinha da merenda.", objects:[] }
  ]},
  delegacia:{ sheet:"Folha EV-SEG-01 · planta de plantão", rooms:[
    { name:"Plantão", meta:"24 horas", desc:"Registro de ocorrências e atendimento permanente.", objects:[
      { label:"livro de ocorrências", kind:"Anotação", title:"Livro de ocorrências — registro repetido", body:"O mesmo registro se repete, com anos de distância, em letras diferentes:\n“morador relata voz chamando pelo nome, vinda do rádio desligado. Orientado. Sem providência.”" } ] },
    { name:"Sala de Investigação", meta:"acesso restrito", desc:"Entrevistas e análise de casos.", objects:[] },
    { name:"Guarda Municipal", meta:"patrulhamento", desc:"Base da Guarda Municipal e escala de patrulhas.", objects:[] }
  ]},
  prefeitura:{ sheet:"Folha EV-PRE-01 · ACESSO RESTRITO", locked:true, rooms:[
    { name:"Gabinete do Prefeito", meta:"2º pavimento", desc:"Gabinete, antessala e a mesa onde os decretos são assinados.", objects:[
      { label:"gaveta da mesa", kind:"Carta", title:"Carta na gaveta do Gabinete", body:"Prefeito,\n\nQuando o senhor ler isto, já terá ouvido a cidade inteira dizer que está tudo bem. Não está: está tudo quieto, que é outra coisa.\n\nA planta que o senhor guarda nesta gaveta não é a planta deste prédio. É a planta do prédio que este prédio finge ser.\n\nNão assine nada depois das 03h.\n\n— Secretaria, sem data" },
      { label:"quadro da fundação", kind:"Fotografia", title:"Atrás do quadro da fundação", body:"Atrás do quadro, colada à parede, uma lista de nomes datilografada — os presentes na primeira reunião deste gabinete.\nO último nome está coberto por uma tarja que não é tinta: é o mesmo material dos lacres dos arquivos da sede." } ] },
    { name:"Secretaria de Governo", meta:"decretos · portarias", desc:"Expedição de decretos, portarias e atos oficiais.", objects:[] },
    { name:"Atendimento ao Contribuinte", meta:"térreo · guichês", desc:"Guichês de atendimento, senhas e orientação ao cidadão.", objects:[] },
    { name:"Ouvidoria", meta:"manifestações do cidadão", desc:"Recebimento de reclamações, sugestões e denúncias.", objects:[
      { label:"caixa de sugestões", kind:"Bilhete", title:"Bilhete na caixa de sugestões", body:"Um bilhete sem nome, dobrado quatro vezes:\n“sugiro que a prefeitura pare de responder às cartas que ninguém escreveu. A gente percebe.”" } ] },
    { name:"Sala de Mapas", meta:"levantamentos do vale", desc:"Mapas oficiais do município em todas as épocas.", objects:[
      { label:"mapa de 1907", kind:"Fragmento", title:"Mapa de 1907 — margem", body:"Na margem do levantamento de 1907, a lápis, a mão do próprio agrimensor:\n“medi o vale três vezes. Deu três vales. Assino o do meio e que Deus me perdoe pelos outros dois.”\nA assinatura é legível. O nome não consta de nenhum registro da cidade." },
      { label:"prancheta de levantamento", kind:"Anotação", title:"Anotação na prancheta", body:"“A rua nova não entra no levantamento. Não por erro: por recusa do terreno.”" } ] },
    { name:"Cofre da Prefeitura", meta:"documentos de valor", desc:"Cofre de documentos, chaves mestras e o arquivo de atos reservados.", objects:[
      { label:"ato reservado", kind:"Fragmento", title:"Ato reservado — cópia parcial", body:"“…fica estabelecido que a planta oficial deste prédio omitirá, em todas as suas edições, a sala entre o cofre e a escada — sala que, para todos os efeitos legais, não existe, embora pague sua parte do silêncio…”\nO restante do ato está em outra via, guardada em outro lugar." } ] },
    { name:"Sala Entre o Cofre e a Escada", meta:"não consta da planta oficial", desc:"Uma porta estreita, sem número e sem trinco, entre o cofre e a escada. A sala existe; a planta, até aqui, fingia que não.", objects:[
      { label:"cadeira única", kind:"Bilhete", title:"Bilhete sobre a cadeira", body:"Na sala há uma cadeira, uma mesa pequena e um telefone de disco sem fio.\nSobre a mesa, um bilhete: “sente-se. Se tocar, não atenda: escute. Depois decida se conta a alguém — sabendo que quem conta, entra na lista de quem sabe.”" } ] }
  ]},
  "casa-colina":{ sheet:"Folha EV-COL-13 · levantamento por fora — ninguém entrou", rooms:[
    { name:"Varanda", meta:"vista para o vale inteiro", desc:"Varanda de tábuas, com duas cadeiras de balanço voltadas para a cidade. Uma delas balança em dias sem vento, segundo todos os relatos — e nenhum deles é de gente que tenha subido lá para conferir de perto.", objects:[
      { label:"cadeira de balanço", kind:"Anotação", title:"A cadeira que balança", body:"Relato do censo de 1990, margem da ficha do endereço:\n“cadeiras da varanda: duas. Uma em movimento no momento da visita. Não havia ninguém na casa. Não havia vento. Preenchi a ficha do lado de fora do portão.”" } ] },
    { name:"Sala de Estar", meta:"vista pela janela quebrada", desc:"Vista apenas pela janela: móveis cobertos por lençóis, um piano fechado e, sobre ele, um único objeto sem poeira — um rádio de válvulas, limpo, como se tivesse sido usado naquela manhã.", objects:[
      { label:"rádio sobre o piano", kind:"Fragmento", title:"O rádio limpo", body:"Fotografia do inventário, ampliada: o rádio sobre o piano está sintonizado numa marca entre duas estações.\nA poeira cobre tudo na sala — o piano, os lençóis, o chão — menos o mostrador do rádio e um círculo perfeito ao redor dele." } ] },
    { name:"Quarto da Janela Acesa", meta:"sem instalação elétrica desde o incêndio", desc:"O quarto cuja janela acende em noites de Vento Escuro. Não tem fiação desde 1963. A luz, descrevem as testemunhas, 'não é de lâmpada: é de vela, mas não treme'.", objects:[
      { label:"fita cassete na janela", kind:"Bilhete", title:"Fita deixada no parapeito", body:"Em 2019, um urban explorer deixou uma fita cassete no parapeito, com um bilhete: 'se alguém mora aqui, aperte o play'.\nA fita foi encontrada no mesmo lugar, um ano depois, rebobinada — e com um lado B que não tinha sido gravado por ele.", virus:true } ] },
    { name:"Cozinha", meta:"fogão a lenha", desc:"Cozinha de fogão a lenha, com a mesa posta para um — prato, copo e talher alinhados, cobertos de poeira uniforme, como um cenário montado há décadas para uma refeição que nunca acontece.", objects:[] },
    { name:"Porão", meta:"porta trancada por fora", desc:"A porta do porão é a única da casa trancada por fora — com cadeado novo, trocado com regularidade. Alguém, ainda hoje, mantém aquele cadeado. O inventário registra o fato sem propor explicação.", objects:[
      { label:"cadeado novo", kind:"Anotação", title:"Registro do cadeado", body:"Ata de vistoria, 2024:\n“cadeado do porão substituído recentemente, terceira troca documentada. Não consta solicitação, ordem de serviço ou responsável. A Prefeitura não troca este cadeado. Alguém troca.”" } ] }
  ]},
  "sanatorio":{ sheet:"Folha EV-SAN-03 · planta de 1961, conferida por fora", rooms:[
    { name:"Recepção", meta:"sino de chamada retirado em 1975", desc:"Recepção de azulejos brancos, com o balcão de admissão e o espaço vazio, na parede, onde ficava o sino de chamada dos pacientes — o sino que está no Museu da Cidade e que, na trilha, continua tocando.", objects:[
      { label:"livro de admissões", kind:"Anotação", title:"Última página do livro de admissões", body:"A última admissão registrada é de 12/03/1974, um paciente sem nome, descrito apenas como “o que voltou da estrada”.\nA alta, na mesma página, tem data de 1975 — um ano depois do fechamento do sanatório — e a assinatura é do próprio paciente, numa caligrafia que o arquivista descreveu como “firme demais para quem chegou como chegou”." } ] },
    { name:"Ala Leste — Enfermaria", meta:"a ala que a mudança não carregou", desc:"A enfermaria da ala leste, com as camas ainda alinhadas. Foi desta ala que a equipe de mudança de 1974 se recusou a retirar os prontuários, depois da primeira caixa. As caixas ficaram. Os prontuários, conferidos em 1998, estavam em ordem alfabética — ordem que ninguém fez.", objects:[
      { label:"prontuário sem nome", kind:"Fragmento", title:"Prontuário da cama 7", body:"O prontuário da cama 7 registra um tratamento de 40 dias com uma única anotação, repetida por mãos diferentes:\n“paciente responde bem. Responde, aliás, antes de ser chamado.”" } ] },
    { name:"Sala de Tratamento", meta:"equipamento removido", desc:"Sala de tratamento com as marcas dos equipamentos no piso. Um deles, pelo desenho das fixações, não corresponde a nenhum aparelho médico do catálogo da época.", objects:[] },
    { name:"Capela do Sanatório", meta:"velas recentes, de tempos em tempos", desc:"Capela pequena, com bancos virados para a parede do fundo — todos, uniformemente, como se a congregação assistisse a algo atrás do altar. De tempos em tempos aparecem velas recentes no chão. A Defesa Civil troca o cadeado; as velas voltam.", objects:[] },
    { name:"Refeitório", meta:"relógio parado", desc:"Refeitório com mesas de fórmica e um relógio de parede parado. Os visitantes relatam a mesma impressão: a de que o ambiente está 'no meio' de uma refeição — interrompida, não terminada.", objects:[] }
  ]},
  "estacao-antiga":{ sheet:"Folha EV-EST-68 · planta da desativação", rooms:[
    { name:"Plataforma", meta:"relógio sem ponteiros", desc:"A plataforma de embarque, com o relógio cujos ponteiros caíram em 1968 e que, mesmo assim, todo morador 'sabe' que marca 03:33.", objects:[
      { label:"quadro de horários", kind:"Fragmento", title:"Quadro de horários — última linha", body:"O quadro de horários da plataforma lista partidas até 1968. A última linha, escrita a giz por outra mão, anuncia uma partida sem data:\n“03:33 — Vale — um só passageiro por vez”.\nO giz, analisado pelo Museu, é posterior a 2000. O quadro fica atrás de vidro lacrado desde 1995." } ] },
    { name:"Bilheteria", meta:"guichê fechado", desc:"Bilheteria com o guichê de grades e a gaveta de trocos ainda com moedas da época — menos um compartimento, esvaziado com cuidado, o dos bilhetes de ida sem volta.", objects:[] },
    { name:"Sala do Chefe de Estação", meta:"mesa e telégrafo", desc:"Sala do chefe de estação, com a mesa, o telégrafo desligado e o livro de ocorrências da linha.", objects:[
      { label:"livro de ocorrências", kind:"Anotação", title:"Livro de ocorrências — registro final", body:"Último registro do livro, na caligrafia do chefe de estação:\n“desativada a linha por ordem superior. Registro, para constar, que o trem das 03:33 não consta de nenhum horário que eu tenha assinado — e passou mesmo assim, vazio, sem acender as luzes da plataforma. Fechei a estação com ele ainda ao longe.”" } ] },
    { name:"Depósito de Bagagens", meta:"volumes nunca reclamados", desc:"Depósito com volumes etiquetados e nunca reclamados. Um deles, conferido no inventário, muda de prateleira entre uma vistoria e outra — sempre para mais perto da porta.", objects:[] }
  ]},
  "cinema-odeon":{ sheet:"Folha EV-ODE-94 · planta da última sessão", rooms:[
    { name:"Saguão", meta:"letreiro interno apagado", desc:"Saguão com o piso de tacos e os cartazes da última temporada — menos o do filme da sessão final, que não está entre eles nem no arquivo do cinema.", objects:[] },
    { name:"Bilheteria", meta:"gaveta de ingressos", desc:"Bilheteria onde se guardam, na gaveta, ingressos vendidos para sessões que nunca aconteceram — com datas de anos depois do fechamento.", objects:[
      { label:"ingresso de sessão futura", kind:"Fragmento", title:"Ingresso da gaveta", body:"Um dos ingressos da gaveta: 'Cinema Odeon — sessão única — 03:33'.\nA data impressa é de um ano que ainda não chegou quando o ingresso foi encontrado, em 2011.\nEle continua na gaveta. A cada inventário, conferem: continua. Ninguém teve coragem de conferir se a data 'chega'." } ] },
    { name:"Sala de Exibição", meta:"312 poltronas", desc:"Sala de exibição com 312 poltronas de veludo. Na fileira do meio, uma única poltrona sem poeira — a 033, dizem os antigos frequentadores, embora a numeração da sala pare no número das fileiras e não chegue a assentos de três dígitos.", objects:[] },
    { name:"Cabine de Projeção", meta:"projetor desmontado", desc:"Cabine de projeção com o projetor desmontado e as latas de filme catalogadas. Falta uma lata no catálogo: a do rolo final da última sessão.", objects:[
      { label:"lata vazia", kind:"Anotação", title:"Etiqueta da lata que falta", body:"No lugar da lata que falta, restou a etiqueta, pregada na prateleira:\n“ROLO FINAL — não rebobinar. O filme termina onde a plateia saiu.”" } ] }
  ]},
  "shopping-vale":{ sheet:"Folha EV-SHO-01 · planta comercial", rooms:[
    { name:"Praça de Alimentação", meta:"piso 1 · 14 operações", desc:"Praça de alimentação com vista para o átrio e o palco de apresentações escolares.", objects:[] },
    { name:"Cinema do Shopping", meta:"2 salas", desc:"Cinema de duas salas. A sala 2 exibe, nas madrugadas de sexta-feira 13, um problema recorrente: o projetor liga sozinho por 22 minutos, sem filme e sem ninguém na cabine — a gerência já trocou o projetor duas vezes.", objects:[
      { label:"relatório da gerência", kind:"Anotação", title:"Relatório interno — sala 2", body:"“Terceira ocorrência do projetor da sala 2 ligando sozinho às 03:33. Sem mídia inserida, a tela exibe apenas luz — e a sombra de alguém sentado na terceira fileira, numa sala vazia e trancada. Recomendo não divulgar. Recomendo, também, parar de conferir pessoalmente.” — Gerência, Vale Center" } ] },
    { name:"Lojas Âncora", meta:"piso térreo", desc:"As duas lojas âncora e o corredor das vitrines.", objects:[] },
    { name:"Estacionamento Coberto", meta:"subsolo · 180 vagas", desc:"Estacionamento onde, toda sexta-feira 13, um único carro amanhece com o rádio ligado numa estação que não existe. A vaga é sempre a mesma: a 33 do subsolo, que a pintura do piso insiste em numerar como 033.", objects:[] },
    { name:"Administração", meta:"acesso por elevador de serviço", desc:"Escritórios da administração, segurança e a sala de monitoramento de câmeras — onde as gravações das sextas-feiras 13 são arquivadas numa pasta que nenhum funcionário admite ter criado.", objects:[] }
  ]},
  "moinho":{ sheet:"Folha EV-MOI-52 · levantamento da ruína", rooms:[
    { name:"Sala da Roda", meta:"roda parada desde 1952", desc:"A sala da grande roda d'água, parada desde 1952 — e que gira, devagar e ao contrário, nas noites em que o rio baixa demais.", objects:[
      { label:"marca na parede", kind:"Fragmento", title:"Marcas de nível na parede", body:"Na parede da sala da roda, gerações de moleiros marcaram o nível do rio com riscos e datas.\nOs riscos mais recentes não são de moleiros: são de 1998, 2007 e 2023, todos na mesma altura impossível — a do rio 'por cima da roda' — e todos assinados com as mesmas duas iniciais." } ] },
    { name:"Mós e Tulha", meta:"grãos de outra época", desc:"Sala das mós e da tulha de grãos, com o cheiro de farinha que os visitantes juram sentir — 70 anos depois da última moagem.", objects:[] },
    { name:"Casa do Moleiro", meta:"anexo residencial", desc:"Anexo onde morava o moleiro: quarto, cozinha e a janela que dá para a roda — para que ele ouvisse, de noite, se ela parasse. Ela parou em 1952. O último moleiro morreu em 1951, um ano antes, jurando que 'ela já tinha parado por dentro'.", objects:[] }
  ]}
};
var prefUnlocked = false;
/* ---------- PLANTA BAIXA ARQUITETÔNICA DOS LOCAIS (mesmo padrão da sede) ---------- */
function ppFmtM(v){ return (Math.round(v * 10) / 10).toFixed(1).replace(".", ","); }
function ppSceneKey(placeId, room){
  var n = norm(room.name);
  if(n.indexOf("entre o cofre") >= 0) return "secret";
  if(n.indexOf("cofre") >= 0) return "vault";
  if(n.indexOf("plenario") >= 0) return "plenary";
  if(n.indexOf("capela") >= 0) return "chapel";
  if(n.indexOf("quadra") >= 0) return "court";
  var byPlace = { biblioteca:"shelves", hospital:"beds", camara:"plenary", museu:"displays", posto:"desks", escola:"school", delegacia:"cells", prefeitura:"office" };
  return byPlace[placeId] || "desks";
}
function ppFurniture(scene, cx, fy){
  var fl = 'fill="rgba(120,130,100,.13)" stroke="#8a927c" stroke-width="1"';
  var st = 'stroke="#8a927c" stroke-width="1" fill="none"';
  switch(scene){
    case "shelves": return '<g><rect x="'+(cx-19)+'" y="'+(fy-5)+'" width="38" height="10" '+fl+'/><line x1="'+(cx-6)+'" y1="'+(fy-5)+'" x2="'+(cx-6)+'" y2="'+(fy+5)+'" stroke="#8a927c"/><line x1="'+(cx+6)+'" y1="'+(fy-5)+'" x2="'+(cx+6)+'" y2="'+(fy+5)+'" stroke="#8a927c"/></g>';
    case "beds": return '<g><rect x="'+(cx-21)+'" y="'+(fy-5)+'" width="18" height="10" '+fl+'/><rect x="'+(cx+3)+'" y="'+(fy-5)+'" width="18" height="10" '+fl+'/><line x1="'+(cx-17)+'" y1="'+(fy-5)+'" x2="'+(cx-17)+'" y2="'+(fy+5)+'" stroke="#8a927c"/><line x1="'+(cx+7)+'" y1="'+(fy-5)+'" x2="'+(cx+7)+'" y2="'+(fy+5)+'" stroke="#8a927c"/></g>';
    case "plenary": return '<path d="M'+(cx-20)+' '+(fy+4)+' A20 9 0 0 1 '+(cx+20)+' '+(fy+4)+'" '+st+'/>';
    case "displays": return '<g><rect x="'+(cx-20)+'" y="'+(fy-4)+'" width="10" height="9" '+fl+'/><rect x="'+(cx+10)+'" y="'+(fy-4)+'" width="10" height="9" '+fl+'/></g>';
    case "school": return '<g><rect x="'+(cx-19)+'" y="'+(fy-6)+'" width="9" height="6" '+fl+'/><rect x="'+(cx-4)+'" y="'+(fy-6)+'" width="9" height="6" '+fl+'/><rect x="'+(cx+11)+'" y="'+(fy-6)+'" width="9" height="6" '+fl+'/><rect x="'+(cx-11)+'" y="'+(fy+2)+'" width="9" height="6" '+fl+'/><rect x="'+(cx+4)+'" y="'+(fy+2)+'" width="9" height="6" '+fl+'/></g>';
    case "cells": return '<g><rect x="'+(cx-16)+'" y="'+(fy-6)+'" width="32" height="12" '+fl+'/><line x1="'+(cx-8)+'" y1="'+(fy-6)+'" x2="'+(cx-8)+'" y2="'+(fy+6)+'" stroke="#8a927c"/><line x1="'+cx+'" y1="'+(fy-6)+'" x2="'+cx+'" y2="'+(fy+6)+'" stroke="#8a927c"/><line x1="'+(cx+8)+'" y1="'+(fy-6)+'" x2="'+(cx+8)+'" y2="'+(fy+6)+'" stroke="#8a927c"/></g>';
    case "vault": return '<circle cx="'+cx+'" cy="'+fy+'" r="7" '+fl+'/>';
    case "secret": return '<g><rect x="'+(cx-5)+'" y="'+(fy-4)+'" width="10" height="8" '+fl+'/><circle cx="'+(cx+11)+'" cy="'+fy+'" r="1.8" fill="#9a7d2e"/></g>';
    case "chapel": return '<g><rect x="'+(cx-18)+'" y="'+(fy-5)+'" width="10" height="9" '+fl+'/><rect x="'+(cx-5)+'" y="'+(fy-5)+'" width="10" height="9" '+fl+'/><rect x="'+(cx+8)+'" y="'+(fy-5)+'" width="10" height="9" '+fl+'/></g>';
    case "court": return '<g><rect x="'+(cx-17)+'" y="'+(fy-6)+'" width="34" height="12" '+fl+'/><line x1="'+cx+'" y1="'+(fy-6)+'" x2="'+cx+'" y2="'+(fy+6)+'" stroke="#8a927c"/><circle cx="'+cx+'" cy="'+fy+'" r="3" '+st+'/></g>';
    default: return '<rect x="'+(cx-13)+'" y="'+(fy-6)+'" width="26" height="12" '+fl+'/>';
  }
}
function placePlanSVG(placeId){
  var plan = PLACE_PLANS[placeId]; if(!plan) return "";
  var place = null; PLACES.forEach(function(p){ if(p.id === placeId) place = p; });
  var title = place ? place.name : "Local público";
  var BG = "#f7f4e8";
  var mid = Math.ceil(plan.rooms.length / 2);
  var layout = [];
  var seedBase = 0; for(var ci = 0; ci < placeId.length; ci++) seedBase += placeId.charCodeAt(ci) * (ci + 3);
  [0, 1].forEach(function(ri){
    var rowRooms = ri === 0 ? plan.rooms.slice(0, mid) : plan.rooms.slice(mid);
    var weights = rowRooms.map(function(r, i){ var sd = seededRand(seedBase + ri * 101 + i * 37 + r.name.length * 7); return 0.8 + sd() * 0.55; });
    var tot = 0; weights.forEach(function(w){ tot += w; });
    var x = 40;
    rowRooms.forEach(function(r, i){
      var w = (i === rowRooms.length - 1) ? (640 - x) : Math.max(96, Math.round(600 * weights[i] / tot));
      if(x + w > 640) w = 640 - x;
      layout.push({ room:r, gi:(ri === 0 ? i : mid + i), x:x, y:(ri === 0 ? 90 : 210), w:w, side:(ri === 0 ? "top" : "bottom"), door: x + Math.max(22, Math.min(w - 32, Math.round(w * 0.3))) });
      x += w;
    });
  });
  var s = "";
  s += '<defs><pattern id="ppGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0 H0 V20" fill="none" stroke="rgba(90,110,80,.10)" stroke-width="1"/></pattern>'
    + '<pattern id="ppHatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#f6e9e2"/><line x1="0" y1="0" x2="0" y2="7" stroke="#c09a8a" stroke-width="2.5"/></pattern></defs>';
  s += '<rect x="0" y="0" width="700" height="416" fill="'+BG+'"/><rect x="0" y="0" width="700" height="416" fill="url(#ppGrid)"/>';
  /* Rosa dos ventos */
  s += '<g><circle cx="664" cy="40" r="16" fill="none" stroke="#7d8b74" stroke-width="1.2"/><path d="M664 30 L669 46 L664 42.5 L659 46 Z" fill="#9a7d2e"/><text x="664" y="22" text-anchor="middle" font-size="9" fill="#33402f" font-family="Courier Prime, monospace" font-weight="700">N</text></g>';
  /* Cotas externas */
  s += '<g stroke="#7d8b74" stroke-width="1"><line x1="40" y1="80" x2="640" y2="80"/><line x1="40" y1="75" x2="40" y2="85"/><line x1="640" y1="75" x2="640" y2="85"/><line x1="26" y1="90" x2="26" y2="300"/><line x1="21" y1="90" x2="31" y2="90"/><line x1="21" y1="300" x2="31" y2="300"/></g>';
  s += '<text x="555" y="73" text-anchor="middle" font-size="8.5" fill="#5c6656" font-family="Courier Prime, monospace">60,00 m</text>';
  s += '<text x="15" y="195" text-anchor="middle" font-size="8.5" fill="#5c6656" font-family="Courier Prime, monospace" transform="rotate(-90 15 195)">21,00 m</text>';
  /* Circulação */
  s += '<rect x="40" y="180" width="600" height="30" fill="rgba(154,125,46,.08)"/>';
  s += '<line x1="40" y1="195" x2="640" y2="195" stroke="rgba(154,125,46,.4)" stroke-width="1" stroke-dasharray="8 6"/>';
  /* Paredes: contorno duplo + divisórias */
  var walls = '<g fill="none" stroke="#33402f"><rect x="40" y="90" width="600" height="210" stroke-width="5"/><rect x="45.5" y="95.5" width="589" height="199" stroke-width="1" opacity=".6"/><g stroke-width="2.5">';
  var seenB = {};
  layout.forEach(function(L){ if(L.x > 40 && !seenB[L.side + L.x]){ seenB[L.side + L.x] = 1; walls += '<line x1="'+L.x+'" y1="'+L.y+'" x2="'+L.x+'" y2="'+(L.y + 90)+'"/>'; } });
  walls += '<line x1="40" y1="180" x2="640" y2="180"/><line x1="40" y1="210" x2="640" y2="210"/></g></g>';
  s += walls;
  /* Escadas, elevador e rótulo do corredor */
  s += '<g stroke="#7d8b74" stroke-width="1.1" fill="none"><rect x="47" y="184" width="52" height="22"/><line x1="56" y1="184" x2="56" y2="206"/><line x1="65" y1="184" x2="65" y2="206"/><line x1="74" y1="184" x2="74" y2="206"/><line x1="83" y1="184" x2="83" y2="206"/><line x1="92" y1="184" x2="92" y2="206"/><path d="M52 201 L94 201 M88 197 L94 201 L88 205" stroke="#9a7d2e"/></g>';
  s += '<text x="73" y="178" text-anchor="middle" font-size="6.5" fill="#5c6656" font-family="Courier Prime, monospace">ESCADAS</text>';
  s += '<g stroke="#7d8b74" stroke-width="1.1" fill="none"><rect x="582" y="183" width="50" height="24"/><line x1="582" y1="183" x2="632" y2="207"/><line x1="632" y1="183" x2="582" y2="207"/><line x1="607" y1="183" x2="607" y2="207" stroke="#9a7d2e"/></g>';
  s += '<text x="607" y="178" text-anchor="middle" font-size="6.5" fill="#5c6656" font-family="Courier Prime, monospace">ELEVADOR</text>';
  s += '<rect x="252" y="188" width="176" height="14" fill="rgba(154,125,46,.08)"/><text x="340" y="198.5" text-anchor="middle" font-size="8" letter-spacing="2.5" fill="#6d6448" font-family="Courier Prime, monospace">CIRCULAÇÃO</text>';
  /* Salas */
  layout.forEach(function(L){
    var r = L.room, cx = L.x + L.w / 2;
    var scene = ppSceneKey(placeId, r);
    var secret = scene === "secret";
    var words = r.name.split(" ");
    var line1 = words.slice(0, Math.ceil(words.length / 2)).join(" ");
    var line2 = words.slice(Math.ceil(words.length / 2)).join(" ");
    var dims = ppFmtM(L.w / 10) + " × 9,0 m · " + Math.round(L.w / 10 * 9) + " m²";
    var fy = L.side === "top" ? L.y + 15 : L.y + 75;
    var g = '<g class="pp-room-g" data-plan-room="'+placeId+':'+L.gi+'" role="button" tabindex="0" aria-label="'+escS(r.name)+' — '+escS(r.meta)+'">'
      + '<rect class="pp-room-body" x="'+L.x+'" y="'+L.y+'" width="'+L.w+'" height="90" fill="'+(secret ? 'url(#ppHatch)' : (L.gi % 2 ? 'rgba(90,120,80,.07)' : 'rgba(154,125,46,.06)'))+'"/>'
      + (secret ? '<rect x="'+(L.x + 4)+'" y="'+(L.y + 4)+'" width="'+(L.w - 8)+'" height="82" fill="none" stroke="#a34a3a" stroke-width="1.2" stroke-dasharray="4 3"/>' : '')
      + ppFurniture(scene, cx, fy)
      + '<text x="'+(L.x + 6)+'" y="'+(L.y + 13)+'" font-size="7" fill="#7a5f14" font-family="Courier Prime, monospace" font-weight="700">'+(101 + L.gi)+'</text>'
      + '<text x="'+cx+'" y="'+(L.y + 38)+'" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22301f" font-family="Libre Franklin, sans-serif">'+escS(line1)+'</text>'
      + (line2 ? '<text x="'+cx+'" y="'+(L.y + 51)+'" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22301f" font-family="Libre Franklin, sans-serif">'+escS(line2)+'</text>' : '')
      + '<text x="'+cx+'" y="'+(L.y + (line2 ? 64 : 58))+'" text-anchor="middle" font-size="7.5" fill="#46543f" font-family="Courier Prime, monospace">'+dims+'</text>';
    if(L.w >= 118 && r.meta){
      var maxCh = Math.floor(L.w / 4.4);
      var meta = r.meta.length > maxCh ? r.meta.slice(0, maxCh - 1) + "…" : r.meta;
      g += '<text x="'+cx+'" y="'+(L.y + 76)+'" text-anchor="middle" font-size="7" fill="#5c6656" font-family="Courier Prime, monospace">'+escS(meta)+'</text>';
    }
    if(r.objects && r.objects.length){
      g += '<g><circle cx="'+(L.x + L.w - 11)+'" cy="'+(L.y + 11)+'" r="6.5" fill="#c9ab54" stroke="#7a5f14" stroke-width="1.2"/><text x="'+(L.x + L.w - 11)+'" y="'+(L.y + 14)+'" text-anchor="middle" font-size="8" font-weight="700" fill="#3a2f08" font-family="Courier Prime, monospace">'+r.objects.length+'</text></g>';
    }
    if(L.side === "top"){
      g += '<rect x="'+(L.door - 1)+'" y="177.5" width="19" height="5" fill="'+BG+'"/>'
        + '<path d="M'+L.door+' 163 A17 17 0 0 1 '+(L.door + 17)+' 180" fill="none" stroke="rgba(51,64,47,.5)" stroke-width="1"/>'
        + '<line x1="'+L.door+'" y1="180" x2="'+L.door+'" y2="162" stroke="#9a7d2e" stroke-width="2.4"/>';
    } else {
      g += '<rect x="'+(L.door - 1)+'" y="207.5" width="19" height="5" fill="'+BG+'"/>'
        + '<path d="M'+L.door+' 227 A17 17 0 0 0 '+(L.door + 17)+' 210" fill="none" stroke="rgba(51,64,47,.5)" stroke-width="1"/>'
        + '<line x1="'+L.door+'" y1="210" x2="'+L.door+'" y2="228" stroke="#9a7d2e" stroke-width="2.4"/>';
    }
    s += g + '</g>';
  });
  /* Escala gráfica */
  s += '<g font-family="Courier Prime, monospace"><text x="40" y="330" font-size="7" fill="#5c6656" letter-spacing="1.5">ESCALA GRÁFICA</text>'
    + '<rect x="40" y="336" width="50" height="6" fill="#33402f"/><rect x="90" y="336" width="50" height="6" fill="none" stroke="#33402f" stroke-width="1"/>'
    + '<text x="40" y="354" font-size="7.5" fill="#5c6656">0</text><text x="90" y="354" font-size="7.5" fill="#5c6656" text-anchor="middle">5</text><text x="140" y="354" font-size="7.5" fill="#5c6656" text-anchor="middle">10 m</text></g>';
  /* Legenda */
  s += '<g font-family="Courier Prime, monospace" font-size="8" fill="#41503f">'
    + '<text x="40" y="374" font-size="7" fill="#5c6656" letter-spacing="1.5">LEGENDA</text>'
    + '<line x1="40" y1="384" x2="62" y2="384" stroke="#33402f" stroke-width="4"/><text x="68" y="387">Parede</text>'
    + '<path d="M140 390 L140 380 A10 10 0 0 1 150 390" fill="none" stroke="#33402f" stroke-width="1.2"/><text x="156" y="387">Porta</text>'
    + '<g stroke="#7d8b74" stroke-width="1"><rect x="212" y="379" width="24" height="11" fill="none"/><line x1="218" y1="379" x2="218" y2="390"/><line x1="224" y1="379" x2="224" y2="390"/><line x1="230" y1="379" x2="230" y2="390"/></g><text x="242" y="387">Escadas</text>'
    + '<g stroke="#7d8b74" stroke-width="1"><rect x="308" y="379" width="22" height="11" fill="none"/><line x1="308" y1="379" x2="330" y2="390"/><line x1="330" y1="379" x2="308" y2="390"/></g><text x="336" y="387">Elevador</text>'
    + '<rect x="40" y="398" width="22" height="9" fill="rgba(154,125,46,.18)"/><text x="68" y="405.5">Circulação</text>'
    + '<circle cx="151" cy="402" r="5" fill="#c9ab54" stroke="#7a5f14"/><text x="162" y="405.5">Objeto guardado na sala</text>'
    + '<rect x="330" y="398" width="22" height="9" fill="url(#ppHatch)" stroke="#c09a8a" stroke-width="1"/><text x="358" y="405.5">Fora da planta oficial</text>'
    + '</g>';
  /* Carimbo técnico — faixa superior da folha (antes ficava no canto inferior
     direito, onde a linha da folha cortava o texto mais longo) */
  s += '<g font-family="Courier Prime, monospace"><rect x="40" y="12" width="430" height="54" fill="none" stroke="#7d8b74" stroke-width="1.2"/>'
    + '<line x1="40" y1="30" x2="470" y2="30" stroke="#7d8b74" stroke-width="1"/><line x1="40" y1="48" x2="470" y2="48" stroke="#7d8b74" stroke-width="1"/>'
    + '<text x="50" y="25" font-size="9" fill="#22301f" font-weight="700">'+escS(title.toUpperCase())+'</text>'
    + '<text x="50" y="43" font-size="8" fill="#41503f">PAVIMENTO TÉRREO · ESC 1:100</text>'
    + '<text x="50" y="61" font-size="7.5" fill="#5c6656">'+escS(plan.sheet)+'</text></g>';
  /* Moldura cartográfica */
  s += '<rect x="3" y="3" width="694" height="410" fill="none" stroke="#8a927c" stroke-width="2"/><rect x="9" y="9" width="682" height="398" fill="none" stroke="#c2c8ae" stroke-width="1"/>';
  return '<svg class="pp-plan-svg" viewBox="0 0 700 416" role="img" aria-label="Planta baixa arquitetônica de '+escS(title)+'">' + s + '</svg>';
}
/* ---------- VISTA INTERNA DESENHADA DAS SALAS DOS LOCAIS ---------- */
function ppPerson(x, y, sc, c){
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')" fill="' + c + '"><circle cx="0" cy="-34" r="7"/><path d="M-8 8 L-6 -26 Q0 -31 6 -26 L8 8 L3.5 8 L2 -8 L-2 -8 L-3.5 8 Z"/></g>';
}
function placeInteriorSVG(placeId, room){
  var scene = ppSceneKey(placeId, room);
  var s = '<svg viewBox="0 0 700 300" role="img" aria-label="Interior da sala: ' + escS(room.name) + '">';
  s += '<rect width="700" height="300" fill="#f4efdd"/>';
  s += '<rect x="0" y="0" width="700" height="212" fill="#efe8d0"/>';
  s += '<rect x="0" y="212" width="700" height="88" fill="#ddd0ab"/>';
  s += '<line x1="0" y1="212" x2="700" y2="212" stroke="#b3a67e" stroke-width="2"/>';
  s += '<g stroke="rgba(140,125,85,.5)"><line x1="120" y1="212" x2="60" y2="300"/><line x1="300" y1="212" x2="280" y2="300"/><line x1="480" y1="212" x2="500" y2="300"/><line x1="640" y1="212" x2="700" y2="300"/></g>';
  s += '<rect x="320" y="10" width="60" height="8" rx="3" fill="#c9ab54"/>';
  s += '<path d="M328 18 L372 18 L428 160 L272 160 Z" fill="#c9ab54" opacity=".08"/>';
  s += '<ellipse cx="350" cy="214" rx="200" ry="15" fill="#c9ab54" opacity=".08"/>';
  s += '<g stroke="#9a7d2e" fill="#faf6e6" stroke-width="1.6"><rect x="48" y="50" width="66" height="48"/><rect x="592" y="50" width="54" height="42"/></g>';
  s += '<g stroke="rgba(154,125,46,.6)" stroke-width="1.4"><line x1="57" y1="87" x2="105" y2="60"/><line x1="600" y1="83" x2="638" y2="61"/></g>';
  var INK = "#41503f", WOOD = "#8a6d2f";
  if(scene === "shelves"){
    [84, 282, 480].forEach(function(x){
      s += '<rect x="' + x + '" y="58" width="150" height="154" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/>';
      for(var sh = 0; sh < 4; sh++){ s += '<line x1="' + x + '" y1="' + (96 + sh * 38) + '" x2="' + (x + 150) + '" y2="' + (96 + sh * 38) + '" stroke="' + WOOD + '" stroke-width="2"/>'; for(var bx = 0; bx < 4; bx++){ s += '<rect x="' + (x + 10 + bx * 36) + '" y="' + (70 + sh * 38) + '" width="26" height="22" fill="' + (["#7d8b74","#9a7d2e","#a3765a","#5f7a68"][(bx + sh) % 4]) + '" opacity=".8"/>'; } }
    });
    s += '<g stroke="' + WOOD + '" stroke-width="3"><line x1="258" y1="212" x2="276" y2="120"/><line x1="282" y1="212" x2="276" y2="120"/></g>';
    s += ppPerson(356, 252, 1.02, INK);
  } else if(scene === "beds"){
    s += '<g fill="#9e1b32"><rect x="342" y="38" width="16" height="44"/><rect x="328" y="52" width="44" height="16"/></g>';
    [80, 420].forEach(function(x){
      s += '<rect x="' + x + '" y="150" width="200" height="14" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/>';
      s += '<rect x="' + x + '" y="164" width="200" height="34" fill="#f7f3e4" stroke="#b3a67e" stroke-width="1.6"/>';
      s += '<rect x="' + (x + 8) + '" y="170" width="44" height="18" rx="4" fill="#ffffff" stroke="#b3a67e"/>';
      s += '<rect x="' + (x + 96) + '" y="164" width="104" height="34" fill="#b9c8a9"/>';
      s += '<line x1="' + x + '" y1="198" x2="' + x + '" y2="216" stroke="' + WOOD + '" stroke-width="3"/><line x1="' + (x + 200) + '" y1="198" x2="' + (x + 200) + '" y2="216" stroke="' + WOOD + '" stroke-width="3"/>';
    });
    s += ppPerson(350, 252, 1.05, INK) + ppPerson(160, 246, 0.95, "#5f7a68");
  } else if(scene === "plenary"){
    s += '<rect x="330" y="30" width="8" height="86" fill="' + WOOD + '"/><rect x="338" y="32" width="52" height="34" fill="#17616b"/><rect x="338" y="32" width="52" height="11" fill="#c9ab54"/>';
    s += '<ellipse cx="350" cy="200" rx="200" ry="27" fill="#e2d9bd" stroke="' + WOOD + '" stroke-width="2.4"/>';
    s += '<rect x="330" y="182" width="40" height="12" fill="#fbfaf5" opacity=".9"/>';
    s += ppPerson(238, 178, 0.88, "#33455a") + ppPerson(350, 174, 0.92, INK) + ppPerson(462, 178, 0.88, "#33455a");
    s += '<g fill="#d8cfb2" stroke="#b3a67e"><rect x="110" y="224" width="36" height="17" rx="3"/><rect x="170" y="224" width="36" height="17" rx="3"/><rect x="494" y="224" width="36" height="17" rx="3"/><rect x="554" y="224" width="36" height="17" rx="3"/></g>';
  } else if(scene === "displays"){
    s += '<rect x="262" y="42" width="176" height="104" fill="#faf6e6" stroke="' + WOOD + '" stroke-width="3"/><rect x="282" y="60" width="136" height="68" fill="none" stroke="#9a7d2e" stroke-width="1.6"/><path d="M296 118 C320 84 344 108 366 82 C384 62 398 84 410 70" fill="none" stroke="#5f7a68" stroke-width="2.4"/>';
    [120, 500].forEach(function(x){
      s += '<rect x="' + x + '" y="168" width="52" height="44" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/>';
      s += '<path d="M' + (x + 16) + ' 168 v-16 a10 12 0 0 1 20 0 v16" fill="#a3765a"/>';
    });
    s += ppPerson(350, 254, 1.03, INK) + ppPerson(600, 248, 0.95, "#5f7a68");
  } else if(scene === "school"){
    s += '<rect x="150" y="44" width="400" height="112" fill="#2c4634" stroke="' + WOOD + '" stroke-width="3"/>';
    s += '<g stroke="rgba(255,255,255,.65)" stroke-width="2"><line x1="180" y1="76" x2="420" y2="76"/><line x1="180" y1="100" x2="470" y2="100"/><line x1="180" y1="124" x2="380" y2="124"/></g>';
    [90, 282, 474].forEach(function(x){
      s += '<rect x="' + x + '" y="188" width="130" height="24" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/>';
      s += '<rect x="' + (x + 16) + '" y="172" width="34" height="14" fill="#fbfaf5" stroke="#b3a67e"/>';
    });
    s += ppPerson(350, 250, 1.0, INK) + ppPerson(150, 246, 0.92, "#5f7a68") + ppPerson(545, 246, 0.92, "#33455a");
  } else if(scene === "cells"){
    [84, 396].forEach(function(x){
      s += '<rect x="' + x + '" y="46" width="220" height="166" fill="#e9e2cc" stroke="#8a8474" stroke-width="3"/>';
      for(var b = 0; b < 9; b++){ s += '<line x1="' + (x + 18 + b * 24) + '" y1="46" x2="' + (x + 18 + b * 24) + '" y2="212" stroke="#8a8474" stroke-width="3"/>'; }
      s += '<rect x="' + x + '" y="118" width="220" height="8" fill="#8a8474"/>';
    });
    s += '<path d="M338 44 L356 72 H320 Z" fill="#9e1b32"/><text x="338" y="64" text-anchor="middle" font-size="15" fill="#fff" font-weight="700">!</text>';
    s += '<rect x="292" y="238" width="116" height="24" fill="#e7dfc6" stroke="#b3a67e"/>';
    s += ppPerson(350, 236, 0.92, INK);
  } else if(scene === "vault"){
    s += '<circle cx="350" cy="138" r="80" fill="#e9e2cc" stroke="#8a8474" stroke-width="7"/><circle cx="350" cy="138" r="54" fill="none" stroke="#8a8474" stroke-width="3"/>';
    s += '<g stroke="#8a8474" stroke-width="4"><line x1="350" y1="84" x2="350" y2="192"/><line x1="296" y1="138" x2="404" y2="138"/><line x1="312" y1="100" x2="388" y2="176"/><line x1="388" y1="100" x2="312" y2="176"/></g>';
    s += '<circle cx="350" cy="138" r="13" fill="#f4efdd" stroke="#9a7d2e" stroke-width="3"/>';
    [64, 560].forEach(function(x){
      s += '<rect x="' + x + '" y="120" width="76" height="92" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/>';
      for(var sh2 = 0; sh2 < 3; sh2++){ s += '<rect x="' + (x + 10) + '" y="' + (134 + sh2 * 26) + '" width="56" height="17" fill="#9a7d2e" opacity=".55"/>'; }
    });
    s += ppPerson(350, 262, 0.95, INK);
  } else if(scene === "secret"){
    s += '<rect width="700" height="300" fill="rgba(70,58,30,.10)"/>';
    s += '<path d="M350 18 L392 130 L308 130 Z" fill="#c9ab54" opacity=".12"/>';
    s += '<rect x="322" y="196" width="56" height="10" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/><rect x="330" y="150" width="10" height="48" fill="' + WOOD + '"/><rect x="360" y="150" width="10" height="48" fill="' + WOOD + '"/>';
    s += '<rect x="404" y="182" width="64" height="26" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/>';
    s += '<circle cx="436" cy="176" r="11" fill="none" stroke="' + INK + '" stroke-width="2.4"/><path d="M424 168 a13 13 0 0 1 24 0" fill="none" stroke="' + INK + '" stroke-width="2.4"/>';
    s += '<text x="350" y="262" text-anchor="middle" font-size="12" fill="#6d6448" font-family="Courier Prime, monospace">uma cadeira · uma mesa · um telefone sem fio</text>';
  } else if(scene === "chapel"){
    s += '<g fill="#9e1b32"><rect x="344" y="34" width="12" height="40"/><rect x="330" y="48" width="40" height="12"/></g>';
    s += '<rect x="286" y="150" width="128" height="34" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/><rect x="278" y="140" width="144" height="10" fill="#f7f3e4" stroke="#b3a67e"/>';
    [0, 1].forEach(function(rw){ [110, 240, 370, 500].forEach(function(x){ s += '<rect x="' + x + '" y="' + (216 + rw * 34) + '" width="86" height="15" rx="3" fill="#d8cfb2" stroke="#b3a67e"/>'; }); });
    s += ppPerson(350, 208, 0.9, INK);
  } else if(scene === "court"){
    s += '<rect x="0" y="120" width="700" height="180" fill="#b9c8a9"/>';
    s += '<rect x="110" y="140" width="480" height="140" fill="none" stroke="#fbfaf5" stroke-width="3"/>';
    s += '<line x1="350" y1="140" x2="350" y2="280" stroke="#fbfaf5" stroke-width="3"/><circle cx="350" cy="210" r="30" fill="none" stroke="#fbfaf5" stroke-width="3"/>';
    s += ppPerson(240, 226, 1.0, INK) + ppPerson(470, 226, 1.0, "#9e1b32");
  } else if(scene === "office"){
    s += '<rect x="330" y="30" width="8" height="86" fill="' + WOOD + '"/><rect x="338" y="32" width="52" height="34" fill="#17616b"/><rect x="338" y="32" width="52" height="11" fill="#c9ab54"/>';
    s += '<rect x="212" y="176" width="276" height="36" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2.4"/><rect x="240" y="160" width="70" height="14" fill="#fbfaf5" stroke="#b3a67e"/><rect x="392" y="158" width="52" height="16" fill="#33455a"/>';
    s += '<rect x="70" y="70" width="90" height="142" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/><g stroke="#b3a67e"><line x1="70" y1="106" x2="160" y2="106"/><line x1="70" y1="142" x2="160" y2="142"/><line x1="70" y1="178" x2="160" y2="178"/></g>';
    s += ppPerson(350, 168, 0.9, INK) + ppPerson(560, 250, 1.0, "#5f7a68");
  } else {
    /* desks — atendimento, consultórios, protocolo */
    if(placeId === "posto" || placeId === "hospital") s += '<g fill="#9e1b32"><rect x="344" y="40" width="12" height="36"/><rect x="332" y="52" width="36" height="12"/></g>';
    [70, 282, 494].forEach(function(x){
      s += '<rect x="' + x + '" y="180" width="150" height="32" fill="#e7dfc6" stroke="#b3a67e" stroke-width="1.6"/><rect x="' + (x - 6) + '" y="172" width="162" height="9" fill="' + WOOD + '"/>';
      s += '<rect x="' + (x + 42) + '" y="130" width="62" height="40" fill="#fbfaf5" stroke="#8a927c" stroke-width="1.6"/>';
      s += '<g fill="#7d8b74"><rect x="' + (x + 50) + '" y="138" width="42" height="5"/><rect x="' + (x + 50) + '" y="148" width="30" height="5" opacity=".6"/><rect x="' + (x + 50) + '" y="158" width="36" height="5" opacity=".4"/></g>';
    });
    s += ppPerson(140, 250, 1, INK) + ppPerson(565, 250, 1, "#5f7a68");
  }
  s += '</svg>';
  return s;
}
function placePlanHTML(placeId){
  var plan = PLACE_PLANS[placeId]; if(!plan) return "";
  return '<div class="place-plan"><h3>Planta do local</h3><p class="pp-sub">'+escS(plan.sheet)+' · planta baixa arquitetônica em escala, no mesmo padrão das plantas oficiais — toque numa sala para entrar, ver o interior desenhado e examinar os objetos guardados nela.</p>' + placePlanSVG(placeId) + '<div class="pp-detail-slot"></div></div>';
}
function prefGateHTML(){
  return '<div class="pref-gate"><h3>PLANTA DA PREFEITURA — ACESSO COM SENHA</h3><p>A planta interna da Prefeitura de Echo Valley é restrita. Informe a senha para abrir a planta e seus arquivos internos.</p><form data-pref-form><input type="password" data-pref-pass placeholder="Senha da planta" autocomplete="off" aria-label="Senha da planta da prefeitura" /><button type="submit">Abrir planta</button></form><p class="pref-err" data-pref-err role="status" aria-live="polite"></p></div>';
}
var _origSelectPlace = selectPlace;
selectPlace = function(id){
  _origSelectPlace(id);
  var wrap = document.getElementById("placePlanWrap");
  if(wrap) wrap.innerHTML = "";
  var p = null; PLACES.forEach(function(x){ if(x.id===id) p = x; });
  if(!p || !wrap) return;
  if(!PLACE_PLANS[id]) return;
  var panel = document.getElementById("placePanel");
  if(panel && !panel.querySelector("[data-place-plan]")){
    var b = document.createElement("button");
    b.type = "button"; b.className = "place-plan-btn"; b.setAttribute("data-place-plan", id);
    b.textContent = PLACE_PLANS[id].locked ? "Planta interna — acesso com senha" : "Ver planta interativa do local";
    panel.appendChild(b);
  }
};
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var pb = t.closest("[data-place-plan]");
  if(pb){
    var id = pb.getAttribute("data-place-plan");
    var wrap = document.getElementById("placePlanWrap");
    if(!wrap) return;
    if(PLACE_PLANS[id].locked && !prefUnlocked){ wrap.innerHTML = prefGateHTML(); }
    else { wrap.innerHTML = placePlanHTML(id); }
    wrap.scrollIntoView({ behavior:"smooth", block:"nearest" });
    return;
  }
  var pr = t.closest("[data-plan-room]");
  if(pr){
    var parts = pr.getAttribute("data-plan-room").split(":");
    var plan = PLACE_PLANS[parts[0]]; var room = plan && plan.rooms[parseInt(parts[1],10)];
    if(!room) return;
    $all("[data-plan-room]").forEach(function(x){ x.classList.remove("sel"); }); pr.classList.add("sel");
    var planEl = pr.closest(".place-plan"); var slot = planEl ? planEl.querySelector(".pp-detail-slot") : null;
    if(!slot) return;
    var dotPos = [ {x:24,y:60}, {x:66,y:50}, {x:46,y:74}, {x:82,y:64} ];
    var markers = (room.objects||[]).map(function(o, i){ var dp = dotPos[i % dotPos.length]; return '<button type="button" class="pp-obj pp-obj-dot" style="left:'+dp.x+'%;top:'+dp.y+'%" data-plan-obj="'+parts[0]+':'+parts[1]+':'+i+'" aria-label="Examinar: '+escS(o.label)+'">◎<small>'+escS(o.label)+'</small></button>'; }).join("");
    var objs = (room.objects||[]).map(function(o, i){ return '<button type="button" class="pp-obj" data-plan-obj="'+parts[0]+':'+parts[1]+':'+i+'">◦ '+escS(o.label)+'</button>'; }).join("");
    slot.innerHTML = '<div class="pp-detail"><h4>'+escS(room.name)+'</h4><p style="font-family:var(--mono);font-size:12px;color:#46543f;margin:0 0 6px">'+escS(room.meta)+'</p><p>'+escS(room.desc)+'</p>'
      + '<div class="pp-scene-wrap">' + placeInteriorSVG(parts[0], room) + markers + '</div>'
      + (objs ? '<p style="font-family:var(--mono);font-size:12px;color:#46543f;margin:0 0 4px">OBJETOS DESTA SALA — toque nos pontos dourados da vista interna, ou na lista, para examinar de perto:</p><div class="pp-objs">'+objs+'</div>' : '<p style="font-family:var(--mono);font-size:12px;color:#46543f;margin:0">Nada escondido aqui — só o trabalho de todos os dias.</p>') + '<div class="pp-found"></div></div>';
    slot.scrollIntoView({ behavior:"smooth", block:"nearest" });
    return;
  }
  var po = t.closest("[data-plan-obj]");
  if(po){
    var pp = po.getAttribute("data-plan-obj").split(":");
    var plan2 = PLACE_PLANS[pp[0]]; var room2 = plan2 && plan2.rooms[parseInt(pp[1],10)]; var o2 = room2 && (room2.objects||[])[parseInt(pp[2],10)];
    var detail = po.closest(".pp-detail"); var slotF2 = detail ? detail.querySelector(".pp-found") : null;
    if(o2 && slotF2){ slotF2.innerHTML = foundPaperHTML(o2); slotF2.scrollIntoView({ behavior:"smooth", block:"nearest" }); }
    return;
  }
});
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("[data-pref-form]") : null;
  if(!f) return;
  e.preventDefault();
  var inp = f.querySelector("[data-pref-pass]");
  var err = document.querySelector("[data-pref-err]");
  if(inp && inp.value === "REMOVIDO"){
    prefUnlocked = true;
    var wrap = document.getElementById("placePlanWrap");
    if(wrap) wrap.innerHTML = placePlanHTML("prefeitura");
  } else {
    if(err) err.textContent = "senha incorreta";
    if(inp) inp.value = "";
  }
});

/* ---------- MAPA DA CIDADE — cartografia detalhada (substitui a versão simples) ---------- */
buildMapSVG = function(){
  var rnd = seededRand(41709);
  var CATC = { "Governo":"#12291e", "Saúde":"#0e7a46", "Educação":"#96700a", "Segurança":"#9e1b32", "Cultura":"#5b3a8e", "Transporte":"#0b6fa4", "Igrejas":"#8e6e1e", "Público":"#546e7a", "Turismo":"#4d7c0f", "Restaurantes":"#c2410c", "Comércio":"#b45309", "Assombrados":"#4a1d6b", "Abandonados":"#57534e" };
  var s = "";
  s += '<rect x="0" y="0" width="1600" height="1120" fill="#e9ebdd"/>';
  for(var i=0;i<26;i++){ var px=(rnd()*1500)|0, py=(rnd()*980)|0, pr=40+rnd()*130; s += '<circle cx="'+px+'" cy="'+py+'" r="'+pr.toFixed(0)+'" fill="'+(i%2 ? "#e1e5d0" : "#eef0e1")+'" opacity="0.55"/>'; }
  /* Grade de coordenadas com rótulos */
  s += '<g stroke="#ffffff" stroke-width="1" opacity="0.4" stroke-dasharray="2 7">';
  for(var gx=200; gx<1600; gx+=200){ s += '<line x1="'+gx+'" y1="0" x2="'+gx+'" y2="1120"/>'; }
  for(var gy=200; gy<1120; gy+=200){ s += '<line x1="0" y1="'+gy+'" x2="1600" y2="'+gy+'"/>'; }
  s += '</g>';
  s += '<g font-family="Courier Prime, monospace" font-size="14" fill="#5f6d52" font-weight="700">';
  ["A","B","C","D","E","F","G","H"].forEach(function(L, k){ s += '<text x="'+(100 + k*200)+'" y="30" text-anchor="middle">'+L+'</text><text x="'+(100 + k*200)+'" y="1108" text-anchor="middle">'+L+'</text>'; });
  for(var r2=0;r2<5;r2++){ s += '<text x="26" y="'+(107 + r2*200)+'">'+(r2+1)+'</text><text x="1562" y="'+(107 + r2*200)+'">'+(r2+1)+'</text>'; }
  s += '</g>';
  /* Relevo — Morro do Eco (nordeste) e encosta do Mirante (sudeste) */
  s += '<ellipse cx="1330" cy="175" rx="275" ry="155" fill="#dde1c6" opacity=".75"/><ellipse cx="1385" cy="150" rx="185" ry="102" fill="#d3d8ba" opacity=".75"/><ellipse cx="1410" cy="130" rx="105" ry="58" fill="#ccd2ae" opacity=".7"/>';
  s += '<g fill="none" stroke="#bfc7a4" stroke-width="2" opacity="0.9">';
  for(var c=0;c<8;c++){ s += '<path d="M'+(1120+c*26)+','+(308-c*24)+' q 200 '+(42-c*4)+' 400 '+(8-c*8)+' q 115 '+(18-c*2)+' 175 '+(54-c*6)+'"/>'; }
  s += '<path d="M1300 828 q120 -26 260 6"/><path d="M1330 860 q110 -22 230 4"/><path d="M1362 892 q100 -18 198 2"/></g>';
  s += '<path d="M1420 104 l10 18 h-20 Z" fill="#8a927c"/><text x="1438" y="118" font-size="14" fill="#5f6d52" font-weight="700">Morro do Eco · 412 m</text>';
  /* Quarteirões detalhados: lotes, telhados com sombra, árvores */
  var xs=[70,300,560,830,1100,1340], xe=[250,510,780,1050,1290,1530];
  var ys=[70,300,540,760], ye=[250,490,710,930];
  var fills=["#ddd8c6","#e3ddcb","#d8d2bd","#e6e0cd"];
  var roofs=["#cec8b0","#d8cdb2","#c4bda6","#d3c5a5","#bfc4a8","#cbb59a"];
  for(var bi=0; bi<xs.length; bi++){ for(var bj=0; bj<ys.length; bj++){
    if(bi===0 && bj===0) continue;
    if(bi===2 && bj===1) continue;
    var bx=xs[bi]+15, by=ys[bj]+15, bw=(xe[bi]-xs[bi])-30, bh=(ye[bj]-ys[bj])-30;
    s += '<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bh+'" rx="6" fill="'+fills[(bi+bj)%4]+'" stroke="#cfc9b2" stroke-width="1.5"/>';
    s += '<g stroke="#c9c2a8" stroke-width="1" opacity="0.75"><line x1="'+(bx+bw/3)+'" y1="'+by+'" x2="'+(bx+bw/3)+'" y2="'+(by+bh)+'"/><line x1="'+(bx+2*bw/3)+'" y1="'+by+'" x2="'+(bx+2*bw/3)+'" y2="'+(by+bh)+'"/><line x1="'+bx+'" y1="'+(by+bh/2)+'" x2="'+(bx+bw)+'" y2="'+(by+bh/2)+'"/></g>';
    for(var cx2=0; cx2<3; cx2++){ for(var cy2=0; cy2<2; cy2++){
      var roll = rnd();
      var bw2=bw/3-16, bh2=bh/2-16;
      var x2=bx+9+cx2*(bw/3)+rnd()*4, y2=by+9+cy2*(bh/2)+rnd()*4;
      if(roll < 0.14){ s += '<circle cx="'+(x2+bw2/2).toFixed(0)+'" cy="'+(y2+bh2/2).toFixed(0)+'" r="'+(9+rnd()*6).toFixed(0)+'" fill="#9dbb8a" opacity="0.9"/>'; continue; }
      if(roll < 0.24) continue;
      s += '<rect x="'+(x2+3).toFixed(0)+'" y="'+(y2+3).toFixed(0)+'" width="'+bw2.toFixed(0)+'" height="'+bh2.toFixed(0)+'" rx="3" fill="rgba(70,74,58,.20)"/>';
      s += '<rect x="'+x2.toFixed(0)+'" y="'+y2.toFixed(0)+'" width="'+bw2.toFixed(0)+'" height="'+bh2.toFixed(0)+'" rx="3" fill="'+roofs[((x2+y2)|0)%roofs.length]+'" opacity="0.92" stroke="#b3ab90" stroke-width="1"/>';
      s += '<line x1="'+x2.toFixed(0)+'" y1="'+(y2+bh2/2).toFixed(0)+'" x2="'+(x2+bw2).toFixed(0)+'" y2="'+(y2+bh2/2).toFixed(0)+'" stroke="#b3ab90" stroke-width="1" opacity="0.7"/>';
    }}
  }}
  /* Parque Echo Valley — lago, trilhas, copas */
  s += '<rect x="60" y="60" width="450" height="420" rx="26" fill="#b9d3a4"/>';
  s += '<path d="M92,442 C180,300 240,332 300,212 C340,132 420,122 468,92" fill="none" stroke="#a2c289" stroke-width="17" stroke-linecap="round"/>';
  s += '<path d="M120,470 C220,380 330,400 430,300" fill="none" stroke="#a2c289" stroke-width="9" stroke-linecap="round" opacity="0.8"/>';
  s += '<ellipse cx="168" cy="168" rx="58" ry="30" fill="#9fc6dd" stroke="#8fb9d8" stroke-width="2"/>';
  s += '<text x="168" y="173" font-size="13" fill="#2c5f86" text-anchor="middle" font-style="italic">Lago do Parque</text>';
  for(var t=0;t<58;t++){ var tx=82+rnd()*406, ty=82+rnd()*376, tr=9+rnd()*13; s += '<circle cx="'+tx.toFixed(0)+'" cy="'+ty.toFixed(0)+'" r="'+tr.toFixed(0)+'" fill="'+(t%3 ? "#8fbc7d" : "#7cae6a")+'" opacity="0.9"/>'; }
  s += '<path d="M100,64 q 11 24 0 48 q -9 -22 0 -48" fill="#9fc6dd" opacity="0.9"/>';
  s += '<text x="98" y="116" font-size="25" fill="#2f6131" font-weight="700">Parque Echo Valley</text>';
  /* Praça Central — coreto, fonte, caminhos radiais */
  s += '<rect x="700" y="330" width="250" height="230" rx="14" fill="#e7dcbc"/>';
  s += '<path d="M700,445 H950 M825,330 V560 M718,348 L932,542 M932,348 L718,542" stroke="#d8c9a0" stroke-width="10"/>';
  s += '<circle cx="825" cy="445" r="36" fill="#e2d5ae"/>';
  s += '<polygon points="825,421 842,429 850,445 842,461 825,469 808,461 800,445 808,429" fill="#fbfaf5" stroke="#b9ac8d" stroke-width="2"/>';
  s += '<circle cx="825" cy="445" r="12" fill="#9fc6dd" stroke="#8fb9d8" stroke-width="1.5"/>';
  [[716,346],[934,346],[716,544],[934,544]].forEach(function(pt){ s += '<circle cx="'+pt[0]+'" cy="'+pt[1]+'" r="13" fill="#8fbc7d"/>'; });
  s += '<text x="722" y="370" font-size="23" fill="#6d5c22" font-weight="700">Pra\u00e7a Central</text>';
  /* Rio Echo — margens, correnteza e pontes nomeadas */
  s += '<path d="M0,966 C240,922 430,1000 700,966 C980,932 1190,894 1600,952" fill="none" stroke="#d9c9a3" stroke-width="16"/>';
  s += '<path d="M0,972 C240,928 430,1006 700,972 C980,938 1190,900 1600,958 L1600,1120 L0,1120 Z" fill="#a9cde6"/>';
  s += '<path d="M0,972 C240,928 430,1006 700,972 C980,938 1190,900 1600,958" fill="none" stroke="#8fb9d8" stroke-width="5"/>';
  s += '<path d="M60,1030 C300,990 520,1052 820,1018 C1100,986 1300,962 1540,1000" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="16 22" opacity="0.4"/>';
  s += '<path d="M40,1080 C320,1040 560,1096 900,1064 C1150,1040 1360,1018 1560,1050" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="10 26" opacity="0.3"/>';
  s += '<text x="170" y="1058" font-size="26" fill="#2c5f86" font-style="italic">Rio Echo</text>';
  [695,1215].forEach(function(bxp){ s += '<g><rect x="'+(bxp-17)+'" y="918" width="34" height="140" rx="4" fill="#e8e2d2" stroke="#b9ac8d" stroke-width="2"/><line x1="'+bxp+'" y1="924" x2="'+bxp+'" y2="1052" stroke="#b9ac8d" stroke-width="2.5" stroke-dasharray="9 8"/></g>'; });
  s += '<text x="695" y="902" font-size="13.5" fill="#5a6a58" font-weight="600" text-anchor="middle">Ponte do Comércio</text>';
  s += '<text x="1215" y="902" font-size="13.5" fill="#5a6a58" font-weight="600" text-anchor="middle">Ponte das Palmeiras</text>';
  /* Nomes dos bairros */
  s += '<g font-weight="700" fill="#41503f"><text x="800" y="652" font-size="34" letter-spacing="10" opacity="0.13" text-anchor="middle">CENTRO</text><text x="1245" y="212" font-size="25" letter-spacing="6" opacity="0.14" text-anchor="middle">BAIRRO NORTE</text><text x="300" y="600" font-size="21" letter-spacing="5" opacity="0.14" text-anchor="middle">BAIRRO DO PARQUE</text><text x="430" y="1052" font-size="21" letter-spacing="5" fill="#2c5f86" opacity="0.22" text-anchor="middle">BAIRRO DO RIO ECHO</text><text x="1180" y="700" font-size="20" letter-spacing="5" opacity="0.14" text-anchor="middle">DISTRITO COMERCIAL</text><text x="1420" y="520" font-size="19" letter-spacing="5" opacity="0.14" text-anchor="middle">ALTO DO MIRANTE</text><text x="330" y="872" font-size="19" letter-spacing="5" opacity="0.14" text-anchor="middle">VILA SANTA CECÍLIA</text><text x="700" y="120" font-size="19" letter-spacing="5" opacity="0.12" text-anchor="middle">JARDIM DAS PALMEIRAS</text></g>';
  /* Praça do Comércio — chafariz e canteiros */
  s += '<rect x="986" y="404" width="120" height="96" rx="10" fill="#e7dcbc"/><path d="M986,452 H1106 M1046,404 V500" stroke="#d8c9a0" stroke-width="7"/><circle cx="1046" cy="452" r="17" fill="#e2d5ae"/><circle cx="1046" cy="452" r="7" fill="#9fc6dd" stroke="#8fb9d8" stroke-width="1.2"/><text x="996" y="428" font-size="13" fill="#6d5c22" font-weight="700">Praça do Comércio</text>';
  /* Bosque das Palmeiras — segunda área verde, zona sul */
  s += '<rect x="330" y="800" width="170" height="110" rx="18" fill="#b9d3a4"/><path d="M352,884 C400,838 440,852 486,812" fill="none" stroke="#a2c289" stroke-width="8" stroke-linecap="round"/>';
  for(var bt=0;bt<16;bt++){ var btx=344+rnd()*142, bty=812+rnd()*86; s += '<circle cx="'+btx.toFixed(0)+'" cy="'+bty.toFixed(0)+'" r="'+(7+rnd()*6).toFixed(0)+'" fill="#8fbc7d" opacity="0.9"/>'; }
  s += '<text x="344" y="836" font-size="14" fill="#2f6131" font-weight="700">Bosque das Palmeiras</text>';
  /* Ruas (mesmas coordenadas do levantamento oficial) */
  var vMinor=[275,805,1315], vAve=[535,1075], hMinor=[275,735], hAve=[515,905];
  function street(x1,y1,x2,y2,w){ return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#ffffff" stroke-width="'+w+'" stroke-linecap="round"/>'; }
  function casing(x1,y1,x2,y2,w){ return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#d8d2ba" stroke-width="'+w+'" stroke-linecap="round"/>'; }
  var g1="", g2="", g3="";
  vMinor.forEach(function(x){ var y2 = (x===1315) ? 735 : 985; g1 += casing(x,36,x,y2,22); g2 += street(x,36,x,y2,15); });
  vAve.forEach(function(x){ g1 += casing(x,30,x,1000,34); g2 += street(x,30,x,1000,26); g3 += '<line x1="'+x+'" y1="40" x2="'+x+'" y2="990" stroke="#c9cfb8" stroke-width="2.5" stroke-dasharray="14 12"/>'; });
  hMinor.forEach(function(y){ g1 += casing(36,y,1564,y,22); g2 += street(36,y,1564,y,15); });
  hAve.forEach(function(y){ g1 += casing(30,y,1570,y,34); g2 += street(30,y,1570,y,26); g3 += '<line x1="40" y1="'+y+'" x2="1560" y2="'+y+'" stroke="#c9cfb8" stroke-width="2.5" stroke-dasharray="14 12"/>'; });
  g1 += casing(1315,620,1462,620,20); g2 += street(1315,620,1462,620,13);
  s += g1 + g2 + g3;
  s += '<circle cx="1474" cy="620" r="17" fill="#ffffff" stroke="#d8d2ba" stroke-width="5"/>';
  s += '<g font-size="19" fill="#5a6a58" font-weight="600">';
  s += '<text x="550" y="330" transform="rotate(90 550 330)">Av. Central</text>';
  s += '<text x="1090" y="330" transform="rotate(90 1090 330)">Av. Norte</text>';
  s += '<text x="290" y="140" transform="rotate(90 290 140)">Rua do Parque</text>';
  s += '<text x="70" y="503">Av. das Palmeiras</text>';
  s += '<text x="70" y="724">Rua do Com\u00e9rcio</text>';
  s += '<text x="70" y="893">Av. Beira-Rio</text>';
  s += '<text x="1332" y="606" font-size="14">Rua Sem Sa\u00edda</text>';
  s += '<text x="1150" y="262" font-size="16">Av. da Saúde</text>';
  s += '<text x="600" y="118" font-size="14">Rua das Letras</text>';
  s += '<text x="1300" y="128" font-size="14">Rua dos Girassóis</text>';
  s += '<text x="1272" y="352" font-size="15" transform="rotate(-16 1272 352)">Estrada do Vale</text>';
  s += '<text x="820" y="180" font-size="14" transform="rotate(90 820 180)">Rua das Artes</text>';
  s += '<text x="1200" y="503" font-size="15">Rua das Flores</text>';
  s += '<text x="1150" y="724" font-size="15">Rua dos Ferreiros</text>';
  s += '<text x="1332" y="262" font-size="14" transform="rotate(90 1332 262)">Estrada do Mirante</text>';
  s += '<text x="380" y="262" font-size="14">Rua da Fonte</text>';
  s += '<text x="600" y="893" font-size="14">Rua do Moinho</text>';
  s += '</g>';
  /* Ilustração de cada ponto oficial: prédio desenhado na cor da categoria */
  PLACES.forEach(function(p){
    if(p.anomaly) return;
    var pxp = p.x / 100 * 1600, pyp = p.y / 100 * 1120;
    var col = CATC[p.cat] || "#41503f";
    var gx2 = pxp + 8, gy2 = pyp + 4;
    s += '<g><ellipse cx="'+(gx2 + 13)+'" cy="'+(gy2 + 23)+'" rx="15" ry="3.5" fill="rgba(60,70,50,.25)"/>';
    if(p.cat === "Igrejas"){
      s += '<rect x="'+gx2+'" y="'+(gy2 + 6)+'" width="26" height="16" fill="'+col+'" stroke="#fbfaf5" stroke-width="1.4"/>'
        + '<path d="M'+gx2+' '+(gy2 + 6)+' L'+(gx2 + 13)+' '+(gy2 - 4)+' L'+(gx2 + 26)+' '+(gy2 + 6)+' Z" fill="'+col+'" stroke="#fbfaf5" stroke-width="1.2"/>'
        + '<path d="M'+(gx2 + 13)+' '+(gy2 - 13)+' v8 M'+(gx2 + 9.5)+' '+(gy2 - 9)+' h7" stroke="'+col+'" stroke-width="2" fill="none"/>';
    } else {
      s += '<rect x="'+gx2+'" y="'+(gy2 + 5)+'" width="26" height="17" fill="'+col+'" stroke="#fbfaf5" stroke-width="1.4"/>'
        + '<path d="M'+(gx2 - 2)+' '+(gy2 + 6)+' L'+(gx2 + 13)+' '+(gy2 - 3)+' L'+(gx2 + 28)+' '+(gy2 + 6)+' Z" fill="'+col+'" stroke="#fbfaf5" stroke-width="1.2"/>'
        + '<rect x="'+(gx2 + 10)+'" y="'+(gy2 + 13)+'" width="6" height="9" fill="#fbfaf5" opacity=".85"/>';
      if(p.cat === "Saúde") s += '<path d="M'+(gx2 + 13)+' '+(gy2 + 6.5)+' v6 M'+(gx2 + 10)+' '+(gy2 + 9.5)+' h6" stroke="#fbfaf5" stroke-width="2"/>';
    }
    s += '</g>';
  });
  /* Rosa dos ventos */
  s += '<g transform="rotate(-4 1522 86)" data-egg="compass" style="cursor:pointer"><circle cx="1522" cy="86" r="30" fill="rgba(251,250,245,.92)" stroke="#b4bda6" stroke-width="2"/><path d="M1522,64 L1529,90 L1522,84 L1515,90 Z" fill="#41503f"/><text x="1522" y="109" font-size="13" text-anchor="middle" fill="#41503f" font-weight="700">N</text></g>';
  /* Legenda + escala gráfica (placa cartográfica) */
  s += '<g><rect x="28" y="978" width="318" height="124" rx="8" fill="rgba(251,250,245,.95)" stroke="#b4bda6" stroke-width="2"/>'
    + '<text x="46" y="1004" font-size="15" fill="#41503f" font-weight="700" letter-spacing="2">LEGENDA</text>'
    + '<rect x="46" y="1014" width="26" height="14" fill="#b9d3a4" stroke="#8fbc7d" stroke-width="1"/><text x="80" y="1026" font-size="14" fill="#41503f">Parque</text>'
    + '<rect x="46" y="1036" width="26" height="14" fill="#a9cde6" stroke="#8fb9d8" stroke-width="1"/><text x="80" y="1048" font-size="14" fill="#41503f">Rio</text>'
    + '<rect x="46" y="1058" width="26" height="14" fill="#e7dcbc" stroke="#d8c9a0" stroke-width="1"/><text x="80" y="1070" font-size="14" fill="#41503f">Pra\u00e7a</text>'
    + '<rect x="196" y="1014" width="26" height="14" fill="#ddd8c6" stroke="#bdb59a" stroke-width="1"/><text x="230" y="1026" font-size="14" fill="#41503f">Quadras</text>'
    + '<line x1="196" y1="1043" x2="222" y2="1043" stroke="#d8d2ba" stroke-width="7"/><line x1="196" y1="1043" x2="222" y2="1043" stroke="#ffffff" stroke-width="4"/><text x="230" y="1048" font-size="14" fill="#41503f">Avenida</text>'
    + '<line x1="196" y1="1065" x2="222" y2="1065" stroke="#d8d2ba" stroke-width="4"/><line x1="196" y1="1065" x2="222" y2="1065" stroke="#ffffff" stroke-width="2.5"/><text x="230" y="1070" font-size="14" fill="#41503f">Rua</text>'
    + '<rect x="196" y="1080" width="50" height="7" fill="#41503f"/><rect x="246" y="1080" width="50" height="7" fill="rgba(251,250,245,.95)" stroke="#41503f" stroke-width="1"/>'
    + '<text x="196" y="1098" font-size="12" fill="#41503f">0</text><text x="238" y="1098" font-size="12" fill="#41503f">100</text><text x="282" y="1098" font-size="12" fill="#41503f">200 m</text>'
    + '</g>';
  /* Cartucho cartográfico */
  s += '<g><rect x="756" y="992" width="368" height="110" rx="8" fill="rgba(251,250,245,.95)" stroke="#b4bda6" stroke-width="2"/>'
    + '<text x="774" y="1022" font-size="17" fill="#22392a" font-weight="700" letter-spacing="1">MAPA OFICIAL DE ECHO VALLEY</text>'
    + '<text x="774" y="1046" font-size="13" fill="#41503f" font-family="Courier Prime, monospace">Folha EV-MAP-01 · ESC 1:10 000</text>'
    + '<text x="774" y="1068" font-size="12.5" fill="#41503f" font-family="Courier Prime, monospace">Levantamento municipal · Secretaria de Cartografia</text>'
    + '<text x="774" y="1088" font-size="12.5" fill="#41503f" font-family="Courier Prime, monospace">Grade A–H × 1–5 · ' + PLACES.filter(function(p){ return !p.anomaly; }).length + ' pontos oficiais</text></g>';
  /* Moldura cartográfica */
  s += '<rect x="6" y="6" width="1588" height="1108" fill="none" stroke="#8a927c" stroke-width="3"/><rect x="16" y="16" width="1568" height="1088" fill="none" stroke="#b4bda6" stroke-width="1.5"/>';
  return '<svg width="1600" height="1120" viewBox="0 0 1600 1120" role="img" aria-label="Mapa oficial de Echo Valley — cartografia detalhada">' + s + '</svg>';
};
buildMapArt();

/* ---------- CIDADÃOS E CASAS — dados completos e planta interativa ---------- */
var CITIZEN_LIFE = {
  "maria.silva":{ profissao:"Merendeira — Escola Municipal", trabalho:"Escola Municipal Professora Helena Prado", renda:"1,5 salário mínimo", rotina:["05h40 — acorda, prepara o café e a marmita da Júlia","06h30 — leva a Júlia à escola e fica para o turno da merenda","13h — volta para casa, cuida do quintal e das contas","18h — ajuda a Júlia com a lição; às quartas, reunião de pais","21h30 — anota as despesas no caderno da cozinha"], casaNota:"Casa de tijolo à vista, construída pelo pai de Antônio. O quintal tem a mangueira plantada no ano em que Júlia nasceu.", rooms:[
    { name:"Sala de estar", desc:"Sofá de dois lugares, estante com a Bíblia da família, porta-retratos e a televisão onde Júlia vê desenhos depois da lição.", objects:[ { label:"caderno na estante", kind:"Anotação", title:"Caderno de contas de Maria", body:"O caderno registra cada real: merenda, água, luz, o material da Júlia.\nNa última página, fora das contas, uma linha só: “reservar para o curso da Júlia — nem que seja devagar.”" } ] },
    { name:"Cozinha", desc:"Fogão a lenha pequeno ao lado do elétrico, mesa de fórmica e o calendário da farmácia na geladeira.", objects:[ { label:"calendário da geladeira", kind:"Bilhete", title:"Calendário da geladeira", body:"No calendário, marcados em vermelho: os vencimentos. Em azul, os aniversários.\nNum sábado qualquer, um círculo azul sem legenda — o dia em que Antônio pediu Maria em casamento, refeito todo ano." } ] },
    { name:"Quarto do casal", desc:"Cama de casal, guarda-roupa espelhado e a caixa de costura de Maria sobre a cômoda.", objects:[] },
    { name:"Quarto da Júlia", desc:"Cama com colcha de retalhos, escrivaninha de estudos e desenhos da Júlia pregados na parede.", objects:[ { label:"desenho na parede", kind:"Fotografia", title:"Desenho da Júlia", body:"O desenho mostra a casa, a mangueira e três pessoas de mãos dadas.\nNo céu, Júlia desenhou um olho grande e escreveu embaixo, com a letra de quem está aprendendo: “ele também mora aqui, mas lá em cima.”" } ] },
    { name:"Banheiro", desc:"Azulejos verdes até a metade da parede e o espelho antigo da avó de Maria.", objects:[] },
    { name:"Quintal", desc:"Mangueira, varal, a horta pequena de temperos e a bicicleta de Antônio encostada no muro.", objects:[] } ] },
  "joao.pereira":{ profissao:"Motoboy e entregador autônomo", trabalho:"Entregas no Centro e no Bairro Norte", renda:"2 salários mínimos (variável)", rotina:["07h — revisa a moto e confere os pedidos do dia","08h às 18h — entregas pela cidade; almoço no Sabor do Vale quando a rota permite","19h — jantar com Carla; série na sala","Sábado de manhã — manutenção da moto na garagem improvisada"], casaNota:"Casa geminada alugada há 4 anos. João e Carla juntam para a entrada do financiamento.", rooms:[
    { name:"Sala", desc:"Sofá-cama, televisão e o capacete de João sempre sobre a mesinha — nunca no chão, por superstição dele.", objects:[ { label:"caderneta sobre a mesa", kind:"Anotação", title:"Caderneta do financiamento", body:"A caderneta soma, mês a mês, o valor guardado para a casa própria.\nNa capa, Carla escreveu: “nossa casa — falta menos do que faltava.”" } ] },
    { name:"Cozinha", desc:"Cozinha estreita, com a cafeteira que João programa antes de dormir.", objects:[] },
    { name:"Quarto do casal", desc:"Cama de casal, ventilador de teto e as fotos do casamento emolduradas por Carla.", objects:[] },
    { name:"Quarto de hóspedes / escritório", desc:"Quarto pequeno com a mesa onde Carla faz o curso online de confeitaria.", objects:[ { label:"receita aberta no caderno", kind:"Bilhete", title:"Caderno de receitas de Carla", body:"Entre receitas de bolo, uma página diferente: o plano do casal para abrir uma confeitaria pequena no Centro “quando a casa sair”." } ] },
    { name:"Banheiro", desc:"Banheiro único, com o espelho trincado que os dois juram trocar há um ano.", objects:[] } ] },
  "ana.costa":{ profissao:"Designer gráfica freelancer", trabalho:"Trabalha de casa, para clientes de fora do vale", renda:"2,5 salários mínimos (variável)", rotina:["08h30 — café com Lua no quintal pequeno","09h às 17h — trabalho no escritório, com pausas para a gata","18h — corrida leve até a orla, três vezes por semana","Noite — leitura na sala; às sextas, videochamada com a mãe"], casaNota:"Casa pequena e clara, comprada com a herança da avó. Ana pintou cada cômodo de uma cor.", rooms:[
    { name:"Sala", desc:"Sofá claro, prateleiras de livros e a rede onde Lua dorme o dia inteiro.", objects:[] },
    { name:"Escritório", desc:"Mesa com dois monitores, tablet de desenho e as paredes cobertas de rascunhos de personagens.", objects:[ { label:"rascunho preso na parede", kind:"Anotação", title:"Rascunho de personagem", body:"Entre os rascunhos, um personagem repetido em várias folhas: uma figura alta demais para as portas, sempre desenhada de costas.\nNuma das folhas, Ana anotou: “cliente pediu de novo. Eu não lembro de ter criado ele.”" } ] },
    { name:"Cozinha", desc:"Cozinha azul, com ervas na janela e a tigela de Lua sempre cheia.", objects:[] },
    { name:"Quarto", desc:"Cama baixa, cortinas de linho e a caixa de fotografias da família.", objects:[ { label:"caixa de fotografias", kind:"Fotografia", title:"Fotografia da avó", body:"No fundo da caixa, uma fotografia da avó de Ana em frente a esta mesma casa, jovem.\nAtrás dela, na janela, há uma silhueta que Ana sempre atribuiu à cortina — embora a cortina da foto esteja aberta." } ] },
    { name:"Banheiro", desc:"Banheiro branco, com plantas que Ana insiste que gostam de vapor.", objects:[] },
    { name:"Pequeno quintal", desc:"Quintal de piso frio, com a rede, o varal e o jardim vertical de Ana.", objects:[] } ] },
  "carlos.mendes":{ profissao:"Comerciante — loja de materiais de construção", trabalho:"Loja Mendes Materiais, Rua do Comércio", renda:"4 salários mínimos", rotina:["06h30 — abre a loja com o primeiro café do bar ao lado","12h — almoço em casa com Rosa, religiosamente","18h30 — fecha a loja; varanda com Rosa ao entardecer","Domingo — churrasco pequeno com Pedro, quando ele vem da capital"], casaNota:"Casa ampla de esquina, a maior da rua. A varanda é o ponto de encontro dos vizinhos mais antigos.", rooms:[
    { name:"Sala", desc:"Sala grande, com o sofá de couro, a estante de troféus de futebol amador de Carlos e o rádio antigo de Rosa.", objects:[ { label:"rádio antigo", kind:"Bilhete", title:"Bilhete dentro do rádio", body:"O rádio antigo não funciona há anos — mas dentro dele, guardado por Carlos, há um bilhete de Rosa, do primeiro ano de casados:\n“se um dia a gente brigar feio, lê isto antes de dormir fora.”\nCarlos diz que nunca precisou ler." } ] },
    { name:"Cozinha", desc:"Cozinha de azulejos brancos, mesa para seis e o fogão onde Rosa faz o famoso feijão de sábado.", objects:[] },
    { name:"Quarto do casal", desc:"Suíte com a cama de madeira maciça feita pelo pai de Carlos.", objects:[] },
    { name:"Quarto do Pedro", desc:"Quarto mantido como Pedro deixou: pôsteres, a escrivaninha e a coleção de carrinhos da infância.", objects:[ { label:"carta na escrivaninha", kind:"Carta", title:"Carta de Pedro, rascunho", body:"Um rascunho de carta nunca enviada, na letra de Pedro adolescente:\n“Pai, quando eu crescer eu vou morar longe, mas a varanda vai continuar sendo o melhor lugar do mundo. Não conta pra ninguém que eu escrevi isso.”" } ] },
    { name:"Banheiro social", desc:"Banheiro de visitas, com toalhas bordadas por Rosa.", objects:[] },
    { name:"Banheiro da suíte", desc:"Banheiro do casal, reformado em 2024.", objects:[] },
    { name:"Varanda", desc:"Varanda de rede e cadeiras de balanço, de onde se vê a rua inteira e o pôr do sol sobre o rio.", objects:[] },
    { name:"Quintal", desc:"Quintal com a churrasqueira de tijolos e a jabuticabeira que Carlos plantou quando Pedro nasceu.", objects:[] } ] },
  "lucia.ferreira":{ profissao:"Aposentada — ex-professora da rede municipal", trabalho:"Voluntária na Biblioteca Pública, às terças", renda:"Benefício do INSS + BPC", rotina:["06h — rega o jardim antes do sol esquentar","09h — missa ou visita às amigas da rua, conforme o dia","Terças — voluntariado na biblioteca, na sala infantil","16h — chá da tarde com a vizinha Dona Cida","Domingo — almoço com Marta, quando ela vem visitar"], casaNota:"Casa da família Ferreira há mais de 50 anos. Lúcia conhece cada rangido do assoalho pelo nome.", rooms:[
    { name:"Sala", desc:"Sala de visitas formal, com o piano fechado do marido, retratos de família e as cortinas que Lúcia costurou.", objects:[ { label:"retrato sobre o piano", kind:"Fotografia", title:"Retrato sobre o piano", body:"O retrato mostra Lúcia jovem, o marido e Marta criança, no jardim desta casa.\nLúcia conta que, na foto original, havia uma quarta pessoa — “um primo que a família preferiu esquecer” — recortada com tesoura há muitos anos." } ] },
    { name:"Cozinha", desc:"Cozinha de fogão antigo, mesa de madeira e o caderno de receitas manuscrito de três gerações.", objects:[ { label:"caderno de receitas", kind:"Carta", title:"Última página do caderno de receitas", body:"Depois das receitas, a última página do caderno é uma carta da mãe de Lúcia:\n“Filha, a casa guarda quem mora nela. Se um dia ela guardar alguém a mais, não tenha medo: tenha educação. Ofereça chá. O resto, a casa resolve.”" } ] },
    { name:"Quarto de Lúcia", desc:"Cama de ferro, cômoda com o terço e a janela que dá para o jardim.", objects:[] },
    { name:"Quarto de Marta", desc:"Quarto da filha, mantido pronto para as visitas, com os livros de infância dela.", objects:[] },
    { name:"Banheiro", desc:"Banheiro de azulejos rosados, do tempo da construção da casa.", objects:[] },
    { name:"Jardim", desc:"Jardim de rosas e jasmins, o orgulho de Lúcia e o assunto preferido da rua inteira.", objects:[] } ] }
};
function lifeFor(c){
  var L = CITIZEN_LIFE[c.username];
  if(L) return L;
  var rooms = [ { name:"Sala", desc:"Sala da casa de " + c.name + ".", objects:[] }, { name:"Cozinha", desc:"Cozinha da casa.", objects:[] } ];
  for(var i=0;i<(c.house?c.house.bedrooms:2);i++) rooms.push({ name:"Quarto " + (i+1), desc:"Quarto da casa.", objects:[] });
  for(var b=0;b<(c.house?c.house.bathrooms:1);b++) rooms.push({ name:(c.house && c.house.bathrooms>1)?("Banheiro "+(b+1)):"Banheiro", desc:"Banheiro da casa.", objects:[] });
  (c.house?c.house.extras:[]).forEach(function(ex){ rooms.push({ name:ex, desc:"Área externa da casa.", objects:[] }); });
  return { profissao:"Não informado no cadastro", trabalho:"—", renda:"Não declarada", rotina:["Rotina não detalhada no cadastro municipal."], casaNota:"Imóvel residencial em Echo Valley.", rooms:rooms };
}
var _origFloorPlan = floorPlanSVG;
floorPlanSVG = function(c){
  var L = lifeFor(c);
  var W = 560, pad = 14, innerW = W - pad*2;
  var perRow = 2, rowH = 92, gap = 8;
  var rows = Math.ceil(L.rooms.length / perRow);
  var H = pad*2 + rows*(rowH+gap);
  var svg = '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Planta detalhada e interativa da casa de '+escS(c.name)+'" style="width:100%;height:auto;display:block"><rect x="1" y="1" width="'+(W-2)+'" height="'+(H-2)+'" fill="#f7f4e8" stroke="#8a927c" stroke-width="2"/>';
  L.rooms.forEach(function(r, i){
    var col = i % perRow, row = Math.floor(i / perRow);
    var w = (innerW - gap) / perRow;
    var x = pad + col*(w+gap), y = pad + row*(rowH+gap);
    svg += '<g class="house-room-g" data-house-room="'+i+'" role="button" tabindex="0" aria-label="'+escS(r.name)+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+rowH+'" rx="4" fill="'+(i%2?'#e6ecdd':'#eee8d2')+'" stroke="#8a927c" stroke-width="1.6"/>'
      + '<text x="'+(x+w/2)+'" y="'+(y+rowH/2-2)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#22301f" font-family="Libre Franklin, sans-serif">'+escS(r.name)+'</text>'
      + '<text x="'+(x+w/2)+'" y="'+(y+rowH/2+16)+'" text-anchor="middle" font-size="10.5" fill="#46543f" font-family="Courier Prime, monospace">'+(r.objects && r.objects.length ? '● toque para entrar' : 'toque para entrar')+'</text></g>';
  });
  svg += '</svg>';
  return svg;
};
var _origRenderCitizen = renderCitizenPanel;
renderCitizenPanel = function(){
  _origRenderCitizen();
  var c = currentCitizen; if(!c) return;
  var L = lifeFor(c);
  var dados = document.getElementById("citizenPaneDados");
  if(dados){
    var grid = dados.querySelector(".info-grid");
    if(grid && !dados.querySelector("[data-life-extra]")){
      var d = document.createElement("div"); d.setAttribute("data-life-extra","1"); d.style.display = "contents";
      d.innerHTML = infoItem("Profissão", L.profissao) + infoItem("Local de trabalho", L.trabalho) + infoItem("Renda declarada", L.renda) + infoItem("Moradores", c.family.map(function(f){ return f.name; }).join(", ") || "—");
      grid.appendChild(d);
    }
  }
  var planta = document.getElementById("citizenPanePlanta");
  if(planta){
    var h = c.house;
    var extrasTxt = h.extras.length ? h.extras.join(", ") : "—";
    planta.innerHTML = "<h2>Planta da Casa — detalhada</h2><p style='color:#51614e;line-height:1.65;max-width:760px'>" + escS(L.casaNota) + " Toque em cada cômodo para entrar, ver como ele é e examinar os objetos da casa.</p><div class=\"plan-wrap\"><div class=\"plan-svg\">" + floorPlanSVG(c) + "</div><div class=\"plan-stats\">"
      + infoItem("Metragem total", h.area + " m²") + infoItem("Quartos", String(h.bedrooms)) + infoItem("Banheiros", String(h.bathrooms))
      + infoItem("Cômodos na planta", String(L.rooms.length)) + infoItem("Áreas externas / extras", extrasTxt)
      + infoItem("Endereço", c.address.street + ", " + c.address.number + " — " + c.address.district) + "</div></div>"
      + '<div id="houseRoomDetail"></div>'
      + '<div class="house-routine"><h3>Dia a dia da casa</h3><ul>' + L.rotina.map(function(r){ return "<li>"+escS(r)+"</li>"; }).join("") + "</ul></div>";
  }
  var fam = document.getElementById("citizenPaneFamilia");
  if(fam && !fam.querySelector("[data-life-family]")){
    var fd = document.createElement("div"); fd.setAttribute("data-life-family","1");
    fd.innerHTML = '<div class="house-routine" style="margin-top:16px"><h3>Convivência e rotina da família</h3><ul>' + L.rotina.map(function(r){ return "<li>"+escS(r)+"</li>"; }).join("") + "</ul><p style='color:#51614e;line-height:1.65;margin:10px 0 0'>" + escS(L.casaNota) + "</p></div>";
    fam.appendChild(fd);
  }
};
document.addEventListener("click", function(e){
  var t = e.target; if(!t || !t.closest) return;
  var hr = t.closest("[data-house-room]");
  if(hr){
    var c = currentCitizen; if(!c) return;
    var L = lifeFor(c);
    var room = L.rooms[parseInt(hr.getAttribute("data-house-room"),10)];
    if(!room) return;
    $all("[data-house-room]").forEach(function(x){ x.classList.remove("sel"); }); hr.classList.add("sel");
    var slot = document.getElementById("houseRoomDetail");
    if(!slot) return;
    var objs = (room.objects||[]).map(function(o, i){ return '<button type="button" class="pp-obj" data-house-obj="'+i+'">◦ '+escS(o.label)+'</button>'; }).join("");
    slot.innerHTML = '<div class="house-detail"><h3>'+escS(room.name)+'</h3><p>'+escS(room.desc)+'</p>' + (objs ? '<div class="pp-objs">'+objs+'</div>' : '<p style="font-family:var(--mono);font-size:12px;color:#46543f;margin:0">Nada escondido neste cômodo.</p>') + '<div class="pp-found"></div></div>';
    slot._room = room;
    slot.scrollIntoView({ behavior:"smooth", block:"nearest" });
    return;
  }
  var ho = t.closest("[data-house-obj]");
  if(ho){
    var slot2 = document.getElementById("houseRoomDetail");
    if(!slot2 || !slot2._room) return;
    var o3 = (slot2._room.objects||[])[parseInt(ho.getAttribute("data-house-obj"),10)];
    var fslot = slot2.querySelector(".pp-found");
    if(o3 && fslot){ fslot.innerHTML = foundPaperHTML(o3); fslot.scrollIntoView({ behavior:"smooth", block:"nearest" }); }
    return;
  }
});
})();
