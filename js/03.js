/* ================= SAGA — A TRANSMISSÃO AGUARDA RESPOSTA ================= */
function sceneSVG(key){
  var s1='stroke="#33523c" stroke-width="2" fill="none"', s2='stroke="#8a6d2f" stroke-width="2" fill="none"', f1='fill="#0d2013" stroke="#33523c" stroke-width="2"';
  if(key==="clock") return '<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="82" y="18" width="36" height="118" '+f1+'/><path d="M74 18 L100 4 L126 18 Z" '+f1+'/><circle cx="100" cy="46" r="17" fill="#06110a" stroke="#8a6d2f" stroke-width="2"/><line x1="100" y1="46" x2="100" y2="35" '+s2+'/><line x1="100" y1="46" x2="108" y2="50" '+s2+'/><circle cx="100" cy="46" r="2.4" fill="#c9ab54"/><rect x="93" y="76" width="14" height="22" fill="#06110a" '+s1+'/><rect x="93" y="108" width="14" height="28" fill="#06110a" '+s1+'/><path d="M20 136 H180" '+s1+'/></svg>';
  if(key==="trio") return '<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="14" y="34" width="50" height="82" '+f1+'/><path d="M22 52 h34 M22 68 h34 M22 84 h22" '+s1+'/><rect x="75" y="34" width="50" height="82" '+f1+'/><circle cx="100" cy="62" r="12" fill="#06110a" stroke="#8a6d2f" stroke-width="2"/><line x1="100" y1="62" x2="100" y2="54" '+s2+'/><line x1="100" y1="62" x2="105" y2="65" '+s2+'/><rect x="136" y="34" width="50" height="82" '+f1+'/><line x1="144" y1="52" x2="178" y2="52" '+s1+'/><line x1="144" y1="68" x2="178" y2="68" '+s1+'/><line x1="144" y1="84" x2="166" y2="84" '+s1+'/><path d="M39 126 q61 -16 122 0" '+s2+'/></svg>';
  if(key==="street") return '<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M30 136 L86 78 M170 136 L114 78" '+s1+'/><rect x="86" y="30" width="28" height="52" '+f1+'/><path d="M80 30 L100 16 L120 30 Z" '+f1+'/><rect x="96" y="58" width="8" height="24" fill="#06110a" '+s1+'/><line x1="52" y1="52" x2="52" y2="104" '+s2+'/><rect x="34" y="38" width="52" height="15" fill="#06110a" stroke="#8a6d2f" stroke-width="2"/><path d="M150 96 q10 -14 22 -6" '+s1+'/></svg>';
  if(key==="radio") return '<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><line x1="58" y1="52" x2="30" y2="12" '+s1+'/><circle cx="29" cy="11" r="3" fill="#c9ab54"/><rect x="52" y="52" width="96" height="66" rx="8" '+f1+'/><circle cx="80" cy="85" r="16" fill="#06110a" '+s2+'/><circle cx="80" cy="85" r="3" fill="#c9ab54"/><rect x="106" y="66" width="30" height="10" fill="#06110a" '+s1+'/><rect x="106" y="84" width="30" height="4" fill="#1d3a2a"/><rect x="106" y="94" width="30" height="4" fill="#1d3a2a"/><path d="M160 62 q10 12 0 26 M170 52 q16 22 0 48" '+s1+'/></svg>';
  if(key==="doc") return '<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="62" y="14" width="76" height="122" fill="#0d2013" stroke="#33523c" stroke-width="2"/><line x1="74" y1="34" x2="126" y2="34" '+s1+'/><line x1="74" y1="50" x2="126" y2="50" '+s1+'/><line x1="74" y1="66" x2="112" y2="66" '+s1+'/><line x1="74" y1="82" x2="126" y2="82" '+s1+'/><rect x="74" y="96" width="34" height="10" fill="#3a0d0d"/><circle cx="118" cy="112" r="13" fill="none" stroke="#b03a3a" stroke-width="2"/><path d="M110 112 l6 6 l11 -12" stroke="#b03a3a" stroke-width="2" fill="none"/></svg>';
  if(key==="antenna") return '<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><line x1="140" y1="136" x2="140" y2="30" '+s2+'/><line x1="124" y1="136" x2="140" y2="86" x2="140" '+s2+'/><line x1="156" y1="136" x2="140" y2="86" '+s2+'/><line x1="128" y1="52" x2="152" y2="52" '+s2+'/><circle cx="140" cy="26" r="4" fill="#c9ab54"/><path d="M126 18 a20 20 0 0 1 28 0 M118 10 a30 30 0 0 1 44 0" '+s1+'/><circle cx="52" cy="62" r="9" '+f1+'/><path d="M52 71 v34 M52 82 l-14 10 M52 82 l14 10 M52 105 l-12 26 M52 105 l12 26" '+s1+'/><circle cx="92" cy="70" r="7" '+f1+'/><path d="M92 77 v26 M92 88 l-11 8 M92 88 l11 8 M92 103 l-9 22 M92 103 l9 22" '+s1+'/></svg>';
  if(key==="external") return '<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="100" cy="75" r="44" fill="#0d2013" stroke="#33523c" stroke-width="2"/><ellipse cx="100" cy="75" rx="44" ry="17" '+s1+'/><ellipse cx="100" cy="75" rx="17" ry="44" '+s1+'/><line x1="56" y1="75" x2="144" y2="75" '+s1+'/><circle cx="42" cy="34" r="4" fill="#c9ab54"/><circle cx="164" cy="40" r="4" fill="#c9ab54"/><circle cx="156" cy="118" r="4" fill="#c9ab54"/><path d="M46 37 L72 52 M160 43 L128 54 M152 114 L126 96" '+s2+'/></svg>';
  return '<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="42" y="30" width="116" height="82" rx="8" '+f1+'/><path d="M88 56 L122 71 L88 86 Z" fill="#c9ab54"/><path d="M58 128 q42 -14 84 0" '+s1+'/><circle cx="100" cy="24" r="3" fill="#8a6d2f"/></svg>';
}
var SAGA = [
  { key:"tres-lugares", place:"Algures neste portal", title:"Três lugares, nenhum inteiro", scene:"trio",
    clue:"Nenhum lugar deste portal guarda o código inteiro — três lugares guardam pedaços que, sozinhos, não significam nada. Um pedaço dorme no mapa, num ponto cujo nome os moradores evitam dizer em voz alta. Outro dorme numa notícia sobre uma torre que insiste em não ser consertada. O último dorme num documento da Central sobre uma fonte que volta sempre, no mesmo intervalo. Junte os pedaços na ordem mapa → notícia → documento. Quatro algarismos. Nenhum é decorativo.",
    secret:'<span>TRÊS LUGARES GUARDAM</span><span class="big">○ ○ ○</span><span>O QUE NENHUM GUARDA SOZINHO</span>',
    answer:"0333",
    ok:"Os pedaços se encaixaram. O que eles formam não deve ser dito em voz alta — e, em algum lugar deste portal, outra coisa se moveu.",
    ext:{ label:"Nem todo pedaço mora num site de fora. Alguns moram em páginas comuns deste próprio portal, à vista de todos." },
    deep:"Registro interno: os três pedaços foram separados de propósito, em três mãos que não se conhecem. Quem guarda um pedaço não sabe que guarda. Quem juntar os três, não diga em voz alta o que formou." },
  { key:"rua", place:"Mapa da Cidade", title:"A via que não devolve", scene:"street", mapBtn:true,
    clue:"Há uma via nesta cidade que os mapas desenham e as pernas desaprendem: quem entra contando, sai devendo. O nome dela é o que ela faz com quem entra. Escreva-o como quem fecha uma porta: tudo junto, sem respiro.",
    secret:'<span>ELA NÃO DEVOLVE</span><span class="big">⌒ ⌒ ⌒</span><span>NÃO CONTE AS CASAS</span>',
    answer:"SEMSAIDA",
    ok:"A via reconheceu o próprio nome. O sinal continua — e agora ele se ouve, não se lê.",
    ext:{ label:"A coordenada exata dessa via, quando existir fora daqui, será só mais um pedaço. Por enquanto, o mapa deste portal basta." },
    deep:"Cartografia interna: a contagem de casas dessa via foi congelada por prudência, não por erro. Não pergunte quantas são. Pergunte como ela se chama." },
  { key:"radio", place:"Onde o rádio dorme", title:"Quem mora na casa", scene:"radio", radioBtn:true,
    clue:"Dois nomes moram no mesmo endereço e só um deles é o morador — o outro é a placa da porta, posta por quem construiu a casa. Sintonize o endereço que os relatórios cercam de avisos e ouça o que a estática repete quando ninguém está falando. Responda com o morador, não com a placa.",
    secret:'<span>· − − ···· −−−</span><span class="big">− ·−· ·</span><span>A ESTÁTICA REPETE UM NOME</span>',
    answer:"WHOGERE",
    ok:"O morador foi nomeado. A placa continua na porta, para quem passa. A próxima coisa está escrita — mas não em papel comum.",
    ext:{ label:"Referências públicas sobre o alfabeto que viaja pelo rádio existem aos montes. Nenhuma delas diz o nome. Quem diz o nome é a estática." },
    deep:"Um documento tardio separou os dois nomes para sempre. Quem confunde os dois repete exatamente o erro que este sinal foi feito para desfazer." },
  { key:"doc", place:"Arquivo", title:"O primeiro nome", scene:"doc",
    clue:"Antes de ter nome, ela era só um número que os aparelhos não sustentavam por muito tempo. Um documento antigo deu-lhe três nomes de uma vez só. O que ela foi primeiro — antes de ser voz, antes de ser canal — é o que responde. Duas palavras coladas, como quem segura a respiração.",
    secret:'<span>TRÊS NOMES, UMA COISA SÓ</span><span class="big">777.777</span><span>O PRIMEIRO NOME É O FUNDO</span>',
    answer:"FREQUENCIAPRIMEIRA",
    ok:"O fundo foi tocado. Daqui em diante, nada mais está escrito por extenso: está escondido.",
    ext:{ label:"Gravações antigas de rádio dormem em arquivos públicos da rede. Elas guardam o som da época — não a resposta." },
    deep:"O documento que a nomeia também proíbe chegar perto dela sem ordem expressa. Os três nomes não são sinônimos: são camadas. A resposta mora na camada mais funda." },
  { key:"sombra", place:"A imagem", title:"O que o telhado esconde", scene:"antenna",
    clue:"Há quem receba sem aparelho e transmita sem saber — os relatórios antigos deram a essas pessoas um nome de função. O que elas têm no corpo, as casas têm no telhado. A sombra desta imagem guarda o formato da coisa, não a palavra: olhe o formato, aumente o brilho, e nomeie o formato.",
    secret:'<span>O QUE O TELHADO ESCONDE</span><span class="big">⌁ Y ⌁</span><span>QUEM RECEBE, APONTA PARA CIMA</span>',
    answer:"ANTENA",
    ok:"O formato virou palavra. A próxima coisa não está neste site — e nunca esteve.",
    ext:{ label:"Como uma coisa dessas converte o invisível em corrente é conhecimento público. O nome dela, aqui, você já tem: olhe para cima." },
    deep:"Se a hipótese dos relatórios estiver certa, a transmissão dispensa equipamento e atravessa gerações por tradição oral e escrita. O vetor não sabe que é vetor." },
  { key:"externo", place:"Fora daqui", title:"O ar antes da voz", scene:"external",
    clue:"Um texto curto dorme fora destas paredes, cifrado com a cifra que esta casa guarda na área restrita. O que ele esconde é o nome do que se ouve antes de qualquer voz: o ar saindo de um quarto um segundo antes de alguém falar. Não procure a palavra pronta em lugar nenhum — derive-a, letra a letra, com a chave que o número desta casa sugere.",
    secretFn:function(){ return '<span>UM TEXTO DORME FORA DAQUI:</span><span class="big">CLUAVLZJBYV</span><span>A CIFRA MORA NA ÁREA RESTRITA</span>'; },
    answer:"REMOVIDO",
    ok:"O que estava cifrado agora respira. Guarde o que você derivou: portas diferentes pedem chaves diferentes, e esta chave não abre só esta etapa.",
    ext:{ label:"Os pedaços desta parte moram fora: um texto, uma imagem, uma coordenada. Quando forem publicados, os caminhos até eles aparecem aqui — sem atalhos." },
    deep:"Nos relatórios, esse nome é uma variável do ambiente. Fora deles, os operadores usam o mesmo nome para o som que antecede tudo. As duas coisas podem ser uma só." },
  { key:"final", place:"Depois do vídeo", title:"A porta sem placa", scene:"final",
    clue:"O fim não está escrito em lugar nenhum deste portal: está guardado num rosto que fala, num vídeo que ainda não mora aqui. Quando ele existir, dirá o nome de uma porta. A chave dessa porta você já derivou — ela não está no vídeo, nunca esteve. Digite o nome da porta.",
    secret:'<span>UM NOME ESPERA NUM ROSTO</span><span class="big saga-half1">COLE_AQUI_O_ID_DO_VIDEO</span><span>ISTO É SÓ UM PEDAÇO DO CAMINHO</span>',
    answer:"AGENTE.ECO",
    ok:"A porta tem nome, e você já tem a chave. O resto não está nesta página. Não responda. Ainda.",
    ext:{ label:"O vídeo final mora fora daqui, quando for publicado. Metade do caminho até ele aparece na sombra acima; a outra metade, você já atravessou." },
    deep:"O perfil ao fim deste caminho não consta em organograma nenhum. O Comando finge que não viu. Esta aba também." }
];
function normAnswer(s){ return (s||"").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Z0-9]/g,""); }
var pubSagaState = { solved:{} }, deepSagaState = { solved:{} };
function extHTML(st){
  var h = '<div class="ext-slot">···<br />' + esc(st.ext.label);
  if(st.ext.url) h += ' <a href="' + st.ext.url + '" target="_blank" rel="noopener noreferrer">Abrir o pedaço externo →</a>';
  return h + '</div>';
}
function sagaCardHTML(st, i, state, prefix, deepMode){
  var solved = !!state.solved[i];
  var secret = st.secretFn ? st.secretFn() : st.secret;
  var h = '<article class="enigma-card' + (solved ? " solved" : "") + '"><div class="enigma-head"><span class="enigma-num">' + esc(st.place.toUpperCase()) + '</span></div><h3>' + esc(st.title) + '</h3>'
    + '<div class="shadow-img" data-shadow>' + sceneSVG(st.scene) + '<div class="shadow-secret">' + secret + '</div><div class="shadow-vignette"></div></div>'
    + '<div class="shadow-controls"><button type="button" class="reveal-btn" data-reveal>Revelar sombra</button><label class="bright-ctl">BRILHO <input type="range" min="0" max="100" value="0" data-bright aria-label="Aumentar o brilho da sombra" /></label></div>';
  h += '<p class="enigma-clue">' + esc(st.clue) + '</p>';
  if(deepMode && st.deep) h += '<p class="enigma-deep">' + esc(st.deep) + '</p>';
  if(st.mapBtn) h += '<p style="margin-top:12px"><button type="button" class="reveal-btn" data-nav="map">Abrir o Mapa da Cidade →</button></p>';
  if(st.radioBtn) h += '<p style="margin-top:12px"><button type="button" class="reveal-btn" data-saga-radio>Sintonizar o endereço no player ↓</button></p>';
  if(st.key === "final") h += '<p style="margin-top:10px"><button type="button" class="reveal-btn" data-saga-yt>Montar e abrir o vídeo</button></p>';
  h += extHTML(st);
  if(solved){ h += '<p class="enigma-msg ok">' + esc(st.ok) + '</p>'; }
  else { h += '<form class="enigma-form" data-saga-form="' + prefix + '" data-idx="' + i + '"><input type="text" autocomplete="off" placeholder="Sua resposta…" aria-label="Resposta" /><button type="submit">Verificar</button></form><p class="enigma-msg" data-saga-msg role="status" aria-live="polite"></p>'; }
  return h + '</article>';
}
function sagaCurrentIndex(state){
  for(var i = 0; i < SAGA.length; i++){ if(!state.solved[i]) return i; }
  return -1;
}
function renderPublicSaga(){
  var grid = document.getElementById("enigmaGrid");
  if(!grid) return;
  var idx = sagaCurrentIndex(pubSagaState);
  grid.innerHTML = idx < 0 ? "" : sagaCardHTML(SAGA[idx], idx, pubSagaState, "pub", false);
  var fin = document.getElementById("enigmaFinal");
  if(fin){
    if(idx < 0){
      fin.innerHTML = "<strong>O SINAL CESSOU — OU APRENDEU A ESPERAR.</strong><br />Quem atravessou tudo já sabe onde entrar, e com o quê. Não responda. Ainda.";
      fin.classList.remove("hidden");
    } else { fin.classList.add("hidden"); fin.innerHTML = ""; }
  }
  updateSagaHalves();
}
function renderDeepEnigmas(){
  var grid = document.getElementById("enigmaDeepGrid");
  if(!grid) return;
  var idx = sagaCurrentIndex(deepSagaState);
  grid.innerHTML = idx < 0 ? "" : sagaCardHTML(SAGA[idx], idx, deepSagaState, "deep", true);
  var fin = document.getElementById("enigmaDeepFinal");
  if(fin){
    if(idx < 0){
      fin.innerHTML = "<strong>CADEIA INTERNA ENCERRADA.</strong><br />Antes de qualquer providência, releia a nota pessoal de quem espera no fim do caminho. A transmissão pode estar aguardando resposta — e ela parou no meio da frase. Não complete a frase.";
      fin.classList.remove("hidden");
    } else { fin.classList.add("hidden"); fin.innerHTML = ""; }
  }
  updateSagaHalves();
}
function sagaSubmit(form){
  var prefix = form.getAttribute("data-saga-form");
  var idx = parseInt(form.getAttribute("data-idx"), 10);
  var state = prefix === "deep" ? deepSagaState : pubSagaState;
  var st = SAGA[idx];
  var input = form.querySelector("input");
  var val = input ? input.value : "";
  var card = form.closest(".enigma-card");
  var msg = card ? card.querySelector("[data-saga-msg]") : null;
  if(normAnswer(val) === normAnswer(st.answer)){
    state.solved[idx] = true;
    if(prefix === "deep") renderDeepEnigmas(); else renderPublicSaga();
  } else if(msg){
    msg.textContent = "Resposta incorreta. O sinal continua.";
    msg.className = "enigma-msg err";
  }
}
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("[data-saga-form]") : null;
  if(f){ e.preventDefault(); sagaSubmit(f); }
});
document.addEventListener("click", function(e){
  var t = e.target && e.target.closest ? e.target.closest("[data-reveal],[data-saga-radio],[data-saga-yt]") : null;
  if(!t) return;
  if(t.hasAttribute("data-reveal")){
    var card = t.closest(".enigma-card");
    var img = card ? card.querySelector("[data-shadow]") : null;
    if(img) img.classList.toggle("revealed");
  } else if(t.hasAttribute("data-saga-radio")){
    if(typeof selectFakeStation === "function") selectFakeStation("anomalia", true);
    var pb = document.getElementById("radioPlayBtn"); if(pb) pb.focus();
  } else if(t.hasAttribute("data-saga-yt")){
    var id = (window._sagaYtId || "").trim();
    if(id && id !== "COLE_AQUI_O_ID_DO_VIDEO"){ window.open("https://www.youtube.com/watch?v=" + encodeURIComponent(id), "_blank", "noopener"); }
    else { alertSagaVideo(); }
  }
});
document.addEventListener("input", function(e){
  var b = e.target && e.target.closest ? e.target.closest("[data-bright]") : null;
  if(b){
    var card = b.closest(".enigma-card");
    var img = card ? card.querySelector("[data-shadow]") : null;
    var sec = img ? img.querySelector(".shadow-secret") : null;
    var v = parseInt(b.value, 10) || 0;
    if(img) img.style.filter = "brightness(" + (1 + v / 100 * 1.7) + ")";
    if(sec) sec.style.opacity = Math.min(1, 0.04 + v / 100);
  }
  if(e.target && e.target.id === "extYtId"){ window._sagaYtId = e.target.value; updateSagaHalves(); }
});
function alertSagaVideo(){
  var el = document.getElementById("extYtId");
  if(el){ el.focus(); el.scrollIntoView({ behavior:"smooth", block:"center" }); }
}
function updateSagaHalves(){
  var id = (window._sagaYtId || "").trim();
  var h1 = "COLE_AQUI_O_ID_DO_VIDEO", h2 = "COLE_AQUI_A_SEGUNDA_METADE";
  if(id && id !== "COLE_AQUI_O_ID_DO_VIDEO" && id.length >= 4){
    var half = Math.ceil(id.length / 2);
    h1 = id.slice(0, half); h2 = id.slice(half);
  }
  document.querySelectorAll(".saga-half1").forEach(function(el){ el.textContent = h1; });
  document.querySelectorAll(".saga-half2").forEach(function(el){ el.textContent = h2; });
}
/* ================= CIFRA DE WHOGERE (César, chave 7) ================= */
function whogereShift(text, delta){
  return (text || "").replace(/[A-Za-z]/g, function(ch){
    var base = ch <= "Z" ? 65 : 97;
    var code = ch.charCodeAt(0) - base;
    return String.fromCharCode(base + ((code + delta) % 26 + 26) % 26);
  });
}
function buildCipherTable(){
  var el = document.getElementById("cipherTable");
  if(!el) return;
  var plain = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  var coded = plain.map(function(ch){ return whogereShift(ch, 7); });
  el.innerHTML = "CLARO:&nbsp;&nbsp;" + plain.join(" ") + "<br /><b>CIFRADO:</b> " + coded.join(" ");
}
var cipherForm = document.getElementById("cipherForm");
if(cipherForm){
  cipherForm.addEventListener("submit", function(e){
    e.preventDefault();
    var inp = document.getElementById("cipherInput");
    var out = document.getElementById("cipherOutput");
    var raw = inp ? inp.value.trim() : "";
    if(!raw || !out) return;
    out.textContent = "DECIFRADO: " + whogereShift(raw.toUpperCase(), -7);
  });
}
buildCipherTable();
renderPublicSaga();
