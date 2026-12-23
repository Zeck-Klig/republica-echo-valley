/* ================= EXPANSÃO v26 — ASSINATURAS, CAIXA DE ASSINATURA, PROJETOR, BANCO, INVENTÁRIO, FORMULÁRIOS ================= */

/* ---------- Assinaturas manuscritas: um estilo próprio por pessoa ---------- */
var SIG_STYLES = {
  "agente.exemplo": { font: "'Homemade Apple', cursive", size: "20px", rot: "-2deg", color: "#1d2f57" },
  "agente.exemplo": { font: "'Great Vibes', cursive", size: "30px", rot: "-1deg", color: "#233d2a" },
  "agente.exemplo": { font: "'Allura', cursive", size: "30px", rot: "-2.5deg", color: "#3a2350" },
  "agente.exemplo": { font: "'Kalam', cursive", size: "22px", rot: "1deg", color: "#222222" },
  "agente.exemplo": { font: "'Shadows Into Light', cursive", size: "26px", rot: "-1deg", color: "#40260f" },
  "agente.exemplo": { font: "'Sacramento', cursive", size: "30px", rot: "-3deg", color: "#571d2e" },
  "agente.exemplo": { font: "'Caveat', cursive", size: "28px", rot: "0deg", color: "#173d4d" },
  "agente.exemplo": { font: "'Dancing Script', cursive", size: "27px", rot: "-1.5deg", color: "#2e3d17" },
  "agente.exemplo": { font: "'Great Vibes', cursive", size: "27px", rot: "1deg", color: "#4d3417" },
  "agente.exemplo": { font: "'Caveat', cursive", size: "26px", rot: "2deg", color: "#40260f" },
  "agente.exemplo": { font: "'Dancing Script', cursive", size: "25px", rot: "-2deg", color: "#173d4d" },
  "agente.exemplo": { font: "'Shadows Into Light', cursive", size: "25px", rot: "-1deg", color: "#233d2a" },
  "agente.exemplo": { font: "'Kalam', cursive", size: "21px", rot: "0.5deg", color: "#1d2f57" },
  "agente.exemplo": { font: "'Caveat', cursive", size: "27px", rot: "1.5deg", color: "#571d2e" },
  "agente.exemplo": { font: "'Shadows Into Light', cursive", size: "24px", rot: "-2deg", color: "#3a2350" },
  "agente.exemplo": { font: "'Allura', cursive", size: "28px", rot: "-1deg", color: "#40260f" },
  "agente.exemplo": { font: "'Homemade Apple', cursive", size: "18px", rot: "-3deg", color: "#101010" },
  "diretor.omega": { font: "'Great Vibes', cursive", size: "29px", rot: "0deg", color: "#101828" },
  "agente.exemplo": { font: "'Sacramento', cursive", size: "29px", rot: "-2deg", color: "#1d2f57" },
  "agente.exemplo": { font: "'Dancing Script', cursive", size: "26px", rot: "1deg", color: "#233d2a" },
  "agente.exemplo": { font: "'Kalam', cursive", size: "22px", rot: "-1deg", color: "#571d2e" },
  "REMOVIDO": { font: "'Caveat', cursive", size: "29px", rot: "-2deg", color: "#14231a" }
};
function sigStyleFor(username, name){
  if(username && SIG_STYLES[username]) return SIG_STYLES[username];
  var fonts = ["'Caveat', cursive", "'Dancing Script', cursive", "'Great Vibes', cursive", "'Kalam', cursive", "'Shadows Into Light', cursive", "'Allura', cursive"];
  var h = 0; name = name || "?";
  for(var i = 0; i < name.length; i++) h += name.charCodeAt(i) * (i + 1);
  return { font: fonts[h % fonts.length], size: "27px", rot: ((h % 5) - 2) + "deg", color: "#26314f" };
}
function sigSpanHTML(username, name){
  var st = sigStyleFor(username, name);
  return '<span class="sig-hand" style="font-family:' + st.font + ";font-size:" + st.size + ";transform:rotate(" + st.rot + ");color:" + st.color + '">' + esc(name) + "</span>";
}
/* Documentos abertos no leitor (WHG, relatórios, modelos): a assinatura do autor entra desenhada */
if(typeof officialDocHTML === "function"){
  var _docPaperV26 = officialDocHTML;
  officialDocHTML = function(o){
    var h = _docPaperV26.apply(null, arguments);
    if(o && o.author){
      var u = null;
      USERS.forEach(function(x){ if(x.name === o.author) u = x.username; });
      var needle = '<div class="doc-sign"><div class="line"></div><p>' + esc(o.author);
      if(h.indexOf(needle) >= 0) h = h.replace(needle, '<div class="doc-sign">' + sigSpanHTML(u, o.author) + '<div class="line"></div><p>' + esc(o.author));
    }
    return h;
  };
}
/* Folha de Enviar Relatório e modelos operacionais: assinatura do autor logado */
function v26AuthorSignatures(){
  var rs = document.querySelector("#reportView .doc-footer .doc-sign");
  if(rs && currentAgent){
    var old = rs.querySelector(".sig-hand"); if(old) old.remove();
    rs.insertAdjacentHTML("afterbegin", sigSpanHTML(currentAgent.username, currentAgent.name));
  }
  document.querySelectorAll("#modelEditors .mf-signs").forEach(function(box){
    var signs = box.querySelectorAll(".doc-sign");
    if(signs.length && currentAgent && !signs[0].querySelector(".sig-hand")){
      signs[0].insertAdjacentHTML("afterbegin", sigSpanHTML(currentAgent.username, currentAgent.name));
    }
  });
}

/* ---------- Caixa de entrada: Arquivos recebidos para assinatura ---------- */
var SIGN_SEED = [
  { id: "sigdoc-arthur-helena", to: "agente.exemplo", from: "agente.exemplo", fromName: "Helena Moraes", title: "Relatório de acompanhamento — pacientes recuperados (dezembro)", date: "08/12/2026", kind: "Relatório Médico",
    body: "RELATÓRIO DE ACOMPANHAMENTO — PACIENTES RECUPERADOS\n\nEncaminho ao Dr. Arthur Vasconcelos, pesquisador-chefe, o acompanhamento dos pacientes recuperados sob minha responsabilidade neste mês.\n\nOs retornos seguem o padrão já registrado: memória fragmentada nos primeiros dias, recuperação parcial das funções e, em dois casos, lembranças que não pertencem ao paciente.\n\nComparações antes/depois seguem no meu caderno de acompanhamento, disponível para conferência presencial.\n\nSolicito a assinatura do pesquisador-chefe para arquivamento no WHG/DOC.\n\nHelena Moraes — Divisão Médica, Pacientes Recuperados." },
  { id: "sigdoc-arthur-marina", to: "agente.exemplo", from: "agente.exemplo", fromName: "Dra. Marina Duarte", title: "Parecer da ala médica — retornos do mês e altas pendentes", date: "07/12/2026", kind: "Parecer Médico",
    body: "PARECER DA ALA MÉDICA\n\nAo Dr. Arthur Vasconcelos.\n\nA ala médica concluiu a revisão dos retornos do mês. Nenhuma alta foi liberada sem o relatório no modelo oficial e sem data de retorno marcada, conforme o protocolo.\n\nRegistro, para ciência e assinatura do pesquisador-chefe, que dois pacientes apresentaram alterações que a equipe preferiu acompanhar por mais um ciclo antes de qualquer conclusão.\n\nDra. Marina Duarte — Responsável Médica." },
  { id: "sigdoc-omega-arthur", to: "diretor.omega", from: "agente.exemplo", fromName: "Dr. Arthur Vasconcelos", title: "Parecer trimestral do Ressuscitador — solicitação de aprovação", date: "05/12/2026", kind: "Parecer — Ressuscitador",
    body: "PARECER TRIMESTRAL DO RESSUSCITADOR\n\nAo Diretor Omega.\n\nO Ressuscitador funciona. Os resultados do trimestre não podem ser explicados apenas como avanços médicos: a Frequência interfere nos resultados, e alguns pacientes apresentam padrões semelhantes aos Substitutos.\n\nSubmeto este parecer à aprovação da direção, com a recomendação de manter o protocolo das cinco etapas sem alterações — e de registrar, sem exceção, o que voltar no passo 5.\n\nDr. Arthur Vasconcelos — Pesquisador-chefe do Ressuscitador." },
  { id: "sigdoc-martin-caio", to: "agente.exemplo", from: "agente.exemplo", fromName: "Caio Ferraz", title: "Relatório de incidente — Ala do Ressuscitador, plantão noturno", date: "08/12/2026", kind: "Relatório de Incidente",
    body: "RELATÓRIO DE INCIDENTE\n\nAo Agente Martin, Segurança e Contenção.\n\nDurante o plantão noturno, a equipe de ronda registrou movimentação na Ala do Ressuscitador fora do horário de procedimentos. Nenhum equipamento foi acionado. As câmeras cobrem o corredor, mas há um ponto cego conhecido junto à porta da câmara 2.\n\nEncaminho para ciência, assinatura e providências de contenção.\n\nCaio Ferraz — Responsável por Incidentes." },
  { id: "sigdoc-beta-alpha", to: "agente.exemplo", from: "agente.exemplo", fromName: "Agente Alpha", title: "Relatório de campo — medições no Setor 7", date: "06/12/2026", kind: "Relatório Operacional",
    body: "RELATÓRIO DE CAMPO — SETOR 7\n\nAo Agente Beta.\n\nMedições de rotina concluídas no Setor 7. Os aparelhos registraram estabilidade incomum em duas janelas da madrugada, sem correspondência com transmissões conhecidas.\n\nOs registros brutos seguem anexos ao arquivo da equipe. Solicito confirmação de recebimento e assinatura.\n\nAgente Alpha — Operações de Campo." },
  { id: "sigdoc-zeck-omega", to: "REMOVIDO", from: "diretor.omega", fromName: "Diretor Omega", title: "Ata de ciência — circulação interna de documentos do trimestre", date: "04/12/2026", kind: "Ata Interna",
    body: "ATA DE CIÊNCIA\n\nAo Mestre do sistema.\n\nRegistro, para ciência e assinatura, a circulação interna dos documentos do trimestre entre a direção, o Conselho Fundador e as divisões responsáveis.\n\nNenhum documento classificado circulou fora da cadeia de comando.\n\nDiretor Omega — Direção." }
];
function signStatusAll(){ return evGet("sign_status", {}); }
function signDocsFor(agent){
  var docs = [];
  var seeds = evGet("signdocs", null);
  if(!seeds){ seeds = SIGN_SEED; evSet("signdocs", seeds); }
  seeds.forEach(function(d){
    if(d.to === agent.username || isMaster(agent)) docs.push({ key: d.id, title: d.title, fromName: d.fromName, fromUser: d.from, date: d.date, kind: d.kind, body: d.body });
  });
  REPORTS.forEach(function(r){
    if(r.owner === agent.username) return;
    var owner = findUser(r.owner);
    var mine = isMaster(agent) || r.recipient === agent.username || (owner && owner.boss === agent.username);
    if(mine) docs.push({ key: r.id, title: r.title, fromName: r.author || (owner ? owner.name : r.owner), fromUser: r.owner, date: r.created_at, kind: r.classification || "Relatório", body: r.content || r.summary || "" });
  });
  return docs;
}
var signOpenKeys = {};
function signRenderInbox(){
  var slot = document.getElementById("signInboxSlot");
  if(!slot || !currentAgent) return;
  var docs = signDocsFor(currentAgent);
  var stAll = signStatusAll();
  var h = '<div class="sign-inbox"><h3>Arquivos recebidos para assinatura</h3>'
    + '<p class="sub">Relatórios e arquivos que a equipe enviou para você. Assine com a sua assinatura, confirme o recebimento ou negue com motivo — a decisão fica registrada no documento, com carimbo, responsável e data.</p>';
  if(!docs.length) h += '<p class="sign-empty">Nenhum arquivo aguardando a sua assinatura.</p>';
  docs.forEach(function(d){
    var st = stAll[d.key];
    var statusHtml;
    if(st) statusHtml = '<span class="sign-status st-' + st.status + '">' + st.status.toUpperCase() + " · " + esc(st.byName) + " · " + esc(st.when) + "</span>" + (st.status === "negado" && st.reason ? '<p class="meta">Motivo da negação: ' + esc(st.reason) + "</p>" : "");
    else statusHtml = '<span class="sign-status st-pendente">Aguardando sua decisão</span>';
    h += '<div class="sign-item"><h4>' + esc(d.title) + '</h4>'
      + '<p class="meta">De: ' + esc(d.fromName) + " (" + esc(d.fromUser) + ") · " + esc(d.kind) + " · " + esc(d.date) + "</p>"
      + statusHtml
      + '<div class="sign-actions">'
      + '<button type="button" data-sign-view="' + escA(d.key) + '">' + (signOpenKeys[d.key] ? "Fechar documento" : "Ver documento") + "</button>"
      + (!st ? '<button type="button" class="act-sign" data-sign-sign="' + escA(d.key) + '">Assinar</button>'
        + '<button type="button" data-sign-confirm="' + escA(d.key) + '">Confirmar</button>'
        + '<button type="button" class="act-deny" data-sign-deny="' + escA(d.key) + '">Negar</button>' : "")
      + "</div>"
      + '<div class="sign-deny-row" data-sign-denyrow="' + escA(d.key) + '"><input type="text" placeholder="Motivo da negação (obrigatório)" data-sign-reason="' + escA(d.key) + '" /><button type="button" data-sign-denygo="' + escA(d.key) + '">Confirmar negação</button></div>'
      + '<div class="sign-detail" data-sign-detail="' + escA(d.key) + '"></div>'
      + "</div>";
  });
  h += "</div>";
  slot.innerHTML = h;
  docs.forEach(function(d){ if(signOpenKeys[d.key]) signFillDetail(d); });
}
function signFillDetail(d){
  var box = document.querySelector('[data-sign-detail="' + d.key + '"]');
  if(!box) return;
  var st = signStatusAll()[d.key];
  var paras = (d.body || "").split("\n").map(function(x){ return x.trim(); }).filter(function(x){ return x; }).map(function(x){ return "<p>" + esc(x) + "</p>"; }).join("");
  var sigZone = "";
  if(st && st.status === "assinado"){
    sigZone = '<footer class="doc-footer"><p class="doc-foot-note">Decisão registrada no Sistema Documental WHG/DOC<br />' + esc(st.when) + '</p><div class="doc-sign">' + sigSpanHTML(st.by, st.byName) + '<div class="line"></div><p>' + esc(st.byName) + "<br />Assinado em " + esc(st.when) + '</p></div></footer>'
      + '<span class="sign-status st-assinado" style="font-size:14px;padding:8px 14px">ASSINADO · ' + esc(st.when) + "</span>";
  } else if(st && st.status === "confirmado"){
    sigZone = '<footer class="doc-footer"><p class="doc-foot-note">Decisão registrada no Sistema Documental WHG/DOC</p></footer><span class="sign-status st-confirmado" style="font-size:14px;padding:8px 14px">CONFIRMADO · ' + esc(st.byName) + " · " + esc(st.when) + "</span>";
  } else if(st && st.status === "negado"){
    sigZone = '<footer class="doc-footer"><p class="doc-foot-note">Decisão registrada no Sistema Documental WHG/DOC</p></footer><span class="sign-status st-negado" style="font-size:14px;padding:8px 14px">NEGADO · ' + esc(st.byName) + " · " + esc(st.when) + "</span>" + (st.reason ? '<p style="color:#7e2a1a;margin-top:10px"><strong>Motivo:</strong> ' + esc(st.reason) + "</p>" : "");
  } else {
    sigZone = '<footer class="doc-footer"><p class="doc-foot-note">Aguardando decisão do destinatário</p><div class="doc-sign"><div class="line"></div><p>' + esc(currentAgent.name) + "<br />Assinatura pendente</p></div></footer>";
  }
  box.innerHTML = '<article class="doc-paper doc-paper--mini" style="margin-top:6px"><header class="doc-letterhead"><div class="doc-seal">' + docSealSVG() + '</div>'
    + '<div class="doc-org"><p class="doc-org-name">REPÚBLICA DE ECHO VALLEY</p><p class="doc-org-sub">Governo do Estado · Projeto WHORGOD — Central de Arquivos</p><p class="doc-org-lines">Documento para assinatura · WHG/DOC</p></div>'
    + '<div class="doc-stamp stamp-secret">ASSINATURA<small>PENDENTE/REGISTRO</small></div></header>'
    + '<h3 class="doc-title" style="font-size:20px">' + esc(d.title) + '</h3>'
    + '<table class="doc-meta"><tbody><tr><th>De</th><td>' + esc(d.fromName) + " (" + esc(d.fromUser) + ')</td></tr><tr><th>Tipo</th><td>' + esc(d.kind) + '</td></tr><tr><th>Data</th><td>' + esc(d.date) + "</td></tr></tbody></table>"
    + '<div class="doc-body">' + paras + "</div>" + sigZone + "</article>";
}
function signDecide(key, status, reason){
  if(!currentAgent) return;
  var all = signStatusAll();
  all[key] = { status: status, by: currentAgent.username, byName: currentAgent.name, when: todayBR() + " · " + evNowTime(), reason: reason || "" };
  evSet("sign_status", all);
  signRenderInbox();
  var slot = document.getElementById("signInboxSlot");
  if(slot) slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
/* Overlay com a animação da caneta escrevendo a assinatura */
var signPendingKey = null;
function signOpenAnimation(key){
  if(!currentAgent) return;
  signPendingKey = key;
  var ov = document.getElementById("signAnimOverlay");
  if(!ov){
    ov = document.createElement("div");
    ov.id = "signAnimOverlay";
    ov.className = "sign-overlay hidden";
    document.body.appendChild(ov);
  }
  var doc = null;
  signDocsFor(currentAgent).forEach(function(d){ if(d.key === key) doc = d; });
  var st = sigStyleFor(currentAgent.username, currentAgent.name);
  ov.innerHTML = '<div class="doc-paper sign-sheet"><header class="doc-letterhead"><div class="doc-seal">' + docSealSVG() + '</div>'
    + '<div class="doc-org"><p class="doc-org-name">REPÚBLICA DE ECHO VALLEY</p><p class="doc-org-sub">Governo do Estado · Projeto WHORGOD — Central de Arquivos</p><p class="doc-org-lines">Assinatura de documento · WHG/DOC</p></div>'
    + '<div class="doc-stamp stamp-secret">ASSINAR<small>DOCUMENTO</small></div></header>'
    + '<h3 class="doc-title" style="font-size:20px">' + esc(doc ? doc.title : "Documento") + '</h3>'
    + '<div class="sign-zone"><span class="who">Assinatura de ' + esc(currentAgent.name) + " · " + esc(currentAgent.division || "Agente") + '</span>'
    + '<div class="sig-write-wrap"><span class="sig-writing" id="sigWriting" style="font-family:' + st.font + ";color:" + st.color + ";transform:rotate(" + st.rot + ')">' + esc(currentAgent.name) + '</span><span class="sig-pen" id="sigPen"></span></div>'
    + '<svg class="sig-flourish" id="sigFlourish" viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true"><path d="M4 22 C 55 4, 95 32, 150 14 S 262 6, 296 20" style="stroke:' + st.color + '"/></svg>'
    + '<span class="sign-stamp-big" id="sigStampBig">Assinado</span>'
    + '<div class="done-row"><button type="button" class="primary hidden" id="sigDoneBtn">CONCLUIR E REGISTRAR</button></div>'
    + "</div></div>";
  ov.classList.remove("hidden");
  setTimeout(function(){
    var w = document.getElementById("sigWriting"); if(w) w.classList.add("go");
    var p = document.getElementById("sigPen"); if(p) p.classList.add("go");
    var f = document.getElementById("sigFlourish"); if(f) f.classList.add("go");
  }, 60);
  setTimeout(function(){
    var s = document.getElementById("sigStampBig"); if(s) s.classList.add("go");
    var b = document.getElementById("sigDoneBtn"); if(b) b.classList.remove("hidden");
  }, 2500);
  var done = document.getElementById("sigDoneBtn");
  if(done) done.addEventListener("click", function(){
    ov.classList.add("hidden");
    if(signPendingKey) signDecide(signPendingKey, "assinado", "");
    signPendingKey = null;
  });
}
document.addEventListener("click", function(e){
  if(!e.target || !e.target.closest) return;
  var v = e.target.closest("[data-sign-view]");
  if(v){ var k = v.getAttribute("data-sign-view"); signOpenKeys[k] = !signOpenKeys[k]; signRenderInbox(); return; }
  var s = e.target.closest("[data-sign-sign]");
  if(s){ signOpenAnimation(s.getAttribute("data-sign-sign")); return; }
  var cf = e.target.closest("[data-sign-confirm]");
  if(cf){ signDecide(cf.getAttribute("data-sign-confirm"), "confirmado", ""); return; }
  var dn = e.target.closest("[data-sign-deny]");
  if(dn){ var row = document.querySelector('[data-sign-denyrow="' + dn.getAttribute("data-sign-deny") + '"]'); if(row) row.classList.toggle("open"); return; }
  var dg = e.target.closest("[data-sign-denygo]");
  if(dg){
    var key = dg.getAttribute("data-sign-denygo");
    var inp = document.querySelector('[data-sign-reason="' + key + '"]');
    var reason = inp ? inp.value.trim() : "";
    if(!reason){ if(inp){ inp.focus(); inp.style.borderColor = "#c0452f"; } return; }
    signDecide(key, "negado", reason);
    return;
  }
});
var _renderAgentV26 = renderAgentArea;
renderAgentArea = function(){
  _renderAgentV26();
  signRenderInbox();
  v26AuthorSignatures();
};
var pf = document.getElementById("personalForm");
if(pf) pf.addEventListener("submit", function(){ setTimeout(signRenderInbox, 30); });
var _setSecTabV26 = setSecureTab;
setSecureTab = function(tab){
  _setSecTabV26(tab);
  setTimeout(function(){ v26AuthorSignatures(); if(tab === "personal") signRenderInbox(); }, 40);
};

/* ---------- 3) Projetor de slides de reorientação ---------- */
(function(){
  var TEXTS = ["VOCÊ É UM PACIENTE DO PROJETO WHORGOD", "VOCÊ RECEBEU UMA SEGUNDA VIDA", "EM TROCA DO SEU SERVIÇO", "PARA PROTEGER ECHO VALLEY"];
  var idx = 0, actx = null;
  var screen = document.getElementById("projScreen");
  if(!screen) return;
  var txt = document.getElementById("projText");
  var num = document.getElementById("projNum");
  var dust = document.getElementById("projDust");
  if(dust){
    var dh = "";
    for(var i = 0; i < 16; i++){
      var sz = (1.4 + (i % 4) * 0.7).toFixed(1);
      dh += '<i style="left:' + ((i * 61) % 96 + 2) + "%;width:" + sz + "px;height:" + sz + "px;animation-duration:" + (7 + (i % 5) * 2.3) + "s;animation-delay:" + (-(i * 1.37)).toFixed(1) + 's"></i>';
    }
    dust.innerHTML = dh;
  }
  function clack(){
    try{
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if(actx.state === "suspended") actx.resume();
      var t = actx.currentTime;
      var buf = actx.createBuffer(1, actx.sampleRate * 0.07, actx.sampleRate);
      var data = buf.getChannelData(0);
      for(var i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      var src = actx.createBufferSource(); src.buffer = buf;
      var f = actx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1900; f.Q.value = 1.1;
      var g = actx.createGain(); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      src.connect(f); f.connect(g); g.connect(actx.destination); src.start(t);
      var o = actx.createOscillator(); o.type = "triangle"; o.frequency.value = 118;
      var g2 = actx.createGain(); g2.gain.setValueAtTime(0.015, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g2); g2.connect(actx.destination); o.start(t); o.stop(t + 0.5);
    }catch(e){}
  }
  function show(n){
    idx = ((n % TEXTS.length) + TEXTS.length) % TEXTS.length;
    txt.textContent = TEXTS[idx];
    num.textContent = "SLIDE " + (idx + 1) + " / " + TEXTS.length;
    txt.classList.remove("swap"); void txt.offsetWidth; txt.classList.add("swap");
    clack();
  }
  document.getElementById("projNext").addEventListener("click", function(){ show(idx + 1); });
  document.getElementById("projPrev").addEventListener("click", function(){ show(idx - 1); });
  screen.addEventListener("click", function(){ show(idx + 1); });
  document.addEventListener("keydown", function(e){
    var view = document.getElementById("ressuscitadorView");
    if(!view || view.classList.contains("hidden")) return;
    if(e.key === "ArrowRight") show(idx + 1);
    else if(e.key === "ArrowLeft") show(idx - 1);
  });
})();
/* ---------- 4) Banco do morador: saldo, contas a pagar, conta mestre ---------- */
(function(){
  if(!findCitizen("REMOVIDO")){
    var zc = { username: "REMOVIDO", password: "REMOVIDO", name: "Zeck Kliglinton", age: "—", cpf: "Não informado", birth: "Não informada", phone: "Não informado", email: "REMOVIDO@echovalley.gov", accountType: "master",
      address: { street: "Não informado", number: "—", district: "Centro", cep: "77000-000" },
      house: { area: 96, bedrooms: 3, bathrooms: 2, extras: ["Quintal"] },
      bills: [],
      documents: [ { name: "Conta mestre do morador", detail: "Perfil principal do mestre de Echo Valley: conta bancária com saldo infinito para gestão da campanha.", status: "Ativo" }, { name: "CPF", detail: "Cadastro do mestre do sistema", status: "Regular" } ],
      family: [ { who: "Composição", name: "Mestre do sistema" } ],
      vehicle: { type: "Nenhum", detail: "Sem veículo registrado" } };
    enrichCitizen(zc);
    zc.boletos = [ boleto("IPTU 2026 — cota única","2026.0007.0001","R$ 389,00","10/03/2026","pago"), boleto("Taxa de Água — ref. 11/2026","0042-007/2026-11","R$ 57,40","10/12/2026","pendente"), boleto("Energia Elétrica — ref. 11/2026","8812-007/2026-11","R$ 132,85","15/12/2026","pendente"), boleto("Taxa de Coleta de Lixo — 4º trim./2026","7700.0007.2026-4","R$ 36,50","20/12/2026","pendente") ];
    CITIZENS.push(zc);
  } else {
    var zx = findCitizen("REMOVIDO");
    if(!zx.accountType) zx.accountType = "master";
    if(!zx.boletos || !zx.boletos.length) zx.boletos = [ boleto("IPTU 2026 — cota única","2026.0007.0001","R$ 389,00","10/03/2026","pago"), boleto("Taxa de Água — ref. 11/2026","0042-007/2026-11","R$ 57,40","10/12/2026","pendente"), boleto("Energia Elétrica — ref. 11/2026","8812-007/2026-11","R$ 132,85","15/12/2026","pendente"), boleto("Taxa de Coleta de Lixo — 4º trim./2026","7700.0007.2026-4","R$ 36,50","20/12/2026","pendente") ];
  }
})();
function bankStore(){ return evGet("bank", { bal: {}, tx: [], bills: {}, removed: {} }); }
function bankSave(s){ evSet("bank", s); }
function bankIsMaster(user){ return user === "REMOVIDO"; }
function bankBalance(user){
  if(bankIsMaster(user)) return Infinity;
  var s = bankStore();
  if(s.bal[user] == null){ s.bal[user] = 150000; bankSave(s); }
  return s.bal[user];
}
function fmtBRL(cents){
  if(cents === Infinity) return "∞";
  var neg = cents < 0; cents = Math.abs(cents);
  var v = (cents / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (neg ? "−" : "") + "R$ " + v;
}
function parseBRL(str){
  if(str == null) return 0;
  var m = String(str).replace(/[^\d,]/g, "").replace(/\./g, "").replace(",", ".");
  var v = parseFloat(m);
  return isNaN(v) ? 0 : Math.round(v * 100);
}
function parseAmtInput(str){
  if(str == null) return 0;
  var t = String(str).trim().replace(/[^\d,]/g, "");
  if(!t) return 0;
  var v = t.indexOf(",") >= 0 ? parseFloat(t.replace(/\./g, "").replace(",", ".")) : parseFloat(t);
  return isNaN(v) ? 0 : Math.round(v * 100);
}
function bankBillsOf(c){
  var s = bankStore();
  var rem = s.removed[c.username] || [];
  var list = (c.boletos || []).filter(function(b){ return rem.indexOf(b.numero) < 0; });
  (s.bills[c.username] || []).forEach(function(b){
    var has = false;
    list.forEach(function(x){ if(x.numero === b.numero) has = true; });
    if(!has && rem.indexOf(b.numero) < 0) list.push(b);
  });
  return list;
}
function bankEnsureDOM(){
  var tabs = document.getElementById("citizenTabs");
  if(tabs && !tabs.querySelector('[data-ctab="banco"]')){
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("data-ctab", "banco"); b.textContent = "Banco · Minha Conta";
    tabs.appendChild(b);
  }
  var ref = document.getElementById("citizenPaneBoletos");
  if(ref && ref.parentNode && !document.getElementById("citizenPaneBanco")){
    var p = document.createElement("div");
    p.id = "citizenPaneBanco"; p.className = "citizen-pane hidden";
    ref.parentNode.appendChild(p);
  }
}
var bankLastReceipt = "";
function bankTxHTML(tx, user){
  var isIn = tx.to === user;
  var other = isIn ? (tx.from === "REMOVIDO" ? "Zeck Kliglinton (conta mestre)" : tx.from) : tx.to;
  return '<div class="bank-tx"><div class="d">' + esc(tx.desc) + "<small>" + esc(tx.when) + " · " + (isIn ? "de " : "para ") + esc(other) + '</small></div><div class="v ' + (isIn ? "in" : "out") + '">' + (isIn ? "+ " : "− ") + fmtBRL(tx.amt) + "</div></div>";
}
function bankRenderPane(){
  bankEnsureDOM();
  var pane = document.getElementById("citizenPaneBanco");
  if(!pane || !currentCitizen) return;
  var c = currentCitizen;
  var s = bankStore();
  var master = bankIsMaster(c.username);
  var myTx = s.tx.filter(function(t){ return t.from === c.username || t.to === c.username; });
  var h = '<div class="govbr-head"><div><strong>Banco do Vale S.A. — conta do morador</strong><span>Agência 0142 · Conta ' + esc(c.username) + " · Echo Valley</span></div></div>"
    + "<h2>Minha conta bancária</h2>"
    + '<div class="bank-card"><h3>Saldo disponível</h3><div class="bank-balance-big">' + fmtBRL(bankBalance(c.username)) + "</div>"
    + (master ? '<p>Conta mestre do morador: <strong>saldo infinito</strong>. Ao enviar dinheiro para um morador, o valor é <strong>criado</strong> nesta conta — o seu saldo não diminui.</p>' : '<p>Pagar um boleto na aba <strong>Boletos</strong> debita o valor desta conta. Se o saldo não cobrir o valor, o pagamento é recusado com aviso de saldo insuficiente.</p>')
    + "</div>"
    + '<div class="bank-card"><h3>Extrato</h3>'
    + (myTx.length ? myTx.map(function(t){ return bankTxHTML(t, c.username); }).join("") : '<p>Nenhuma movimentação registrada ainda. Pagamentos de boletos e transferências aparecem aqui.</p>')
    + "</div>";
  if(master){
    var others = CITIZENS.filter(function(x){ return x.username !== "REMOVIDO"; });
    var opts = others.map(function(x){ return '<option value="' + escA(x.username) + '">' + esc(x.name) + " (" + esc(x.username) + ")</option>"; }).join("");
    h += '<div class="bank-card"><h3>Enviar dinheiro para um morador</h3><p>O valor sai da conta mestre (saldo infinito): o dinheiro é criado no envio e creditado na conta do morador, com comprovante.</p>'
      + '<div class="bank-form"><div><label for="bkTo">Morador</label><select id="bkTo">' + opts + '</select></div>'
      + '<div><label for="bkAmt">Valor (ex.: 250,00)</label><input type="text" id="bkAmt" inputmode="decimal" placeholder="0,00" /></div>'
      + '<div class="full"><label for="bkReason">Motivo</label><input type="text" id="bkReason" placeholder="ex.: ajuda de custo da campanha" /></div></div>'
      + '<div class="boleto-actions"><button type="button" class="pay" data-bank-send>ENVIAR DINHEIRO</button></div>'
      + '<div class="bank-msg" data-bank-msg-send role="status" aria-live="polite"></div>'
      + '<div data-bank-receipt>' + bankLastReceipt + "</div></div>";
    h += '<div class="bank-card"><h3>Adicionar conta / boleto para um morador pagar</h3><p>A conta entra na aba Boletos do morador escolhido, para ele pagar com o saldo dele.</p>'
      + '<div class="bank-form"><div><label for="bkBillTo">Morador</label><select id="bkBillTo">' + opts + '</select></div>'
      + '<div><label for="bkBillDesc">Descrição da conta</label><input type="text" id="bkBillDesc" placeholder="ex.: Taxa de Condomínio — ref. 12/2026" /></div>'
      + '<div><label for="bkBillAmt">Valor (ex.: 180,00)</label><input type="text" id="bkBillAmt" inputmode="decimal" placeholder="0,00" /></div>'
      + '<div><label for="bkBillDue">Vencimento</label><input type="text" id="bkBillDue" placeholder="ex.: 20/12/2026" /></div></div>'
      + '<div class="boleto-actions"><button type="button" class="pay" data-bank-addbill>ADICIONAR CONTA</button></div>'
      + '<div class="bank-msg" data-bank-msg-bill role="status" aria-live="polite"></div></div>';
    var remRows = "";
    others.forEach(function(x){
      bankBillsOf(x).forEach(function(b){
        if(b.status === "pago") return;
        remRows += '<div class="bank-rembill"><span><strong>' + esc(x.name) + "</strong> · " + esc(b.desc) + " · " + esc(b.valor) + " · venc. " + esc(b.vencimento) + '</span><button type="button" data-bank-rembill="' + escA(x.username) + "|" + escA(b.numero) + '">Retirar conta</button></div>';
      });
    });
    h += '<div class="bank-card"><h3>Retirar contas dos moradores</h3>' + (remRows || '<p>Nenhuma conta pendente nos moradores.</p>') + "</div>";
    h += '<div class="bank-card"><h3>Extrato geral — todas as transações</h3>'
      + (s.tx.length ? s.tx.map(function(t){ return bankTxHTML(t, t.to); }).join("") : '<p>Nenhuma transação registrada ainda.</p>') + "</div>";
  }
  pane.innerHTML = h;
}
var _renderCitV26 = renderCitizenPanel;
renderCitizenPanel = function(){
  var c = currentCitizen;
  if(c) c.boletos = bankBillsOf(c);
  _renderCitV26();
  if(c){
    bankRenderPane();
    var pane = document.getElementById("citizenPaneBoletos");
    if(pane && !pane.querySelector(".bank-balance-bar")){
      pane.insertAdjacentHTML("afterbegin", '<div class="bank-balance-bar"><span>Saldo em conta (Banco do Vale):</span><strong>' + fmtBRL(bankBalance(c.username)) + "</strong><span>Pagar um boleto debita o valor desta conta — confira o extrato na aba Banco.</span></div>");
    }
  }
};
var _setCitTabV26 = setCitizenTab;
setCitizenTab = function(tab){
  _setCitTabV26(tab);
  var p = document.getElementById("citizenPaneBanco");
  if(p) p.classList.toggle("hidden", tab !== "banco");
  if(tab === "banco") bankRenderPane();
};
/* Pagamento de boleto (v35): fluxo completo num só lugar — confirmar, debitar, marcar pago, salvar e mostrar o comprovante.
   A confirmação fica guardada por número do boleto (sobrevive a redesenhos do painel) e nenhum outro handler participa. */
document.addEventListener("click", function(e){
  var t = e.target && e.target.closest ? e.target.closest('[data-action="pay-boleto"]') : null;
  if(!t || !currentCitizen) return;
  var idx = parseInt(t.getAttribute("data-idx"), 10);
  var b = currentCitizen.boletos && currentCitizen.boletos[idx];
  if(!b || b.status === "pago") return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  var amt = parseBRL(b.valor);
  var arm = window.__bankArm;
  var armed = t.getAttribute("data-armed") === "1" || (arm && arm.numero === b.numero && Date.now() < arm.until);
  if(amt > 0 && !armed){
    window.__bankArm = { numero: b.numero, until: Date.now() + 12000 };
    t.setAttribute("data-armed", "1");
    t.textContent = "Confirmar pagamento de " + b.valor + "?";
    return;
  }
  window.__bankArm = null;
  var user = currentCitizen.username;
  var bal = bankBalance(user);
  if(amt > 0 && bal < amt){
    var pane = document.getElementById("citizenPaneBoletos");
    if(pane){
      var old = pane.querySelector(".bank-msg"); if(old) old.remove();
      pane.insertAdjacentHTML("afterbegin", '<div class="bank-msg err" style="display:block">Saldo insuficiente: esta conta custa ' + esc(b.valor) + " e o seu saldo é " + fmtBRL(bal) + ". O pagamento não foi feito. Fale com o mestre (conta mestre do morador) para receber fundos.</div>");
      var msgEl = pane.querySelector(".bank-msg"); if(msgEl) msgEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    t.removeAttribute("data-armed"); t.textContent = "Pagar";
    return;
  }
  var s = bankStore();
  if(amt > 0 && !bankIsMaster(user)){
    if(s.bal[user] == null) s.bal[user] = 150000;
    s.bal[user] -= amt;
    s.tx.unshift({ id: "tx-" + Date.now(), when: todayBR() + " · " + evNowTime(), from: user, to: "Prefeitura de Echo Valley", amt: amt, desc: "Pagamento — " + b.desc + " · boleto nº " + b.numero + " · " + b.valor, kind: "pagamento" });
    bankSave(s);
  }
  b.status = "pago";
  b.paidReceipt = "Pagamento confirmado em " + todayBR() + " às " + evNowTime() + " · " + b.desc + " · Valor " + b.valor + " · Boleto nº " + b.numero + " · Débito em conta no Banco do Vale · Autenticação EV-" + b.numero.replace(/\D/g, "").slice(-6) + " · Guarde este comprovante.";
  if(typeof evSaveBoletos === "function") evSaveBoletos();
  renderCitizenPanel();
  setCitizenTab("boletos");
}, true);
/* Ações do banco (enviar dinheiro, adicionar e retirar contas) */
document.addEventListener("click", function(e){
  if(!e.target || !e.target.closest) return;
  var send = e.target.closest("[data-bank-send]");
  if(send){
    var to = document.getElementById("bkTo").value;
    var amt = parseAmtInput(document.getElementById("bkAmt").value);
    var reason = document.getElementById("bkReason").value.trim();
    var msg = document.querySelector("[data-bank-msg-send]");
    var dest = findCitizen(to);
    if(!dest || amt <= 0){ if(msg){ msg.textContent = "Escolha o morador e informe um valor maior que zero."; msg.className = "bank-msg err"; } return; }
    var s = bankStore();
    if(s.bal[to] == null) s.bal[to] = 150000;
    s.bal[to] += amt;
    var tx = { id: "tx-" + Date.now(), when: todayBR() + " · " + evNowTime(), from: "REMOVIDO", to: to, amt: amt, desc: reason ? ("Transferência do mestre — " + reason) : "Transferência do mestre", kind: "transferencia" };
    s.tx.unshift(tx);
    bankSave(s);
    bankLastReceipt = '<article class="doc-paper doc-paper--mini" style="margin-top:16px"><header class="doc-letterhead"><div class="doc-seal">' + docSealSVG() + '</div>'
      + '<div class="doc-org"><p class="doc-org-name">BANCO DO VALE S.A.</p><p class="doc-org-sub">Echo Valley · Comprovante de transferência</p><p class="doc-org-lines">Conta mestre do morador · dinheiro criado no envio</p></div>'
      + '<div class="doc-stamp" style="color:#1d5c39">PAGO<small>TRANSFERÊNCIA</small></div></header>'
      + '<h3 class="doc-title" style="font-size:19px">Comprovante de transferência</h3>'
      + '<table class="doc-meta"><tbody>'
      + "<tr><th>De</th><td>Zeck Kliglinton · conta mestre (REMOVIDO) — saldo infinito, sem débito</td></tr>"
      + "<tr><th>Para</th><td>" + esc(dest.name) + " (" + esc(to) + ")</td></tr>"
      + "<tr><th>Valor</th><td>" + fmtBRL(amt) + "</td></tr>"
      + (reason ? "<tr><th>Motivo</th><td>" + esc(reason) + "</td></tr>" : "")
      + "<tr><th>Data</th><td>" + esc(tx.when) + "</td></tr>"
      + "<tr><th>Autenticação</th><td>EV-" + String(Date.now()).slice(-6) + "</td></tr></tbody></table>"
      + '<footer class="doc-footer"><p class="doc-foot-note">Comprovante gerado pelo Banco do Vale S.A.<br />Guarde este comprovante.</p><div class="doc-sign">' + sigSpanHTML("REMOVIDO", "Zeck Kliglinton") + '<div class="line"></div><p>Zeck Kliglinton<br />Conta mestre do morador</p></div></footer></article>';
    bankRenderPane();
    var m2 = document.querySelector("[data-bank-msg-send]");
    if(m2){ m2.textContent = "Transferência enviada: " + fmtBRL(amt) + " creditados para " + dest.name + ". Seu saldo continua infinito."; m2.className = "bank-msg ok"; }
    return;
  }
  var add = e.target.closest("[data-bank-addbill]");
  if(add){
    var to2 = document.getElementById("bkBillTo").value;
    var desc2 = document.getElementById("bkBillDesc").value.trim();
    var amt2 = parseAmtInput(document.getElementById("bkBillAmt").value);
    var due2 = document.getElementById("bkBillDue").value.trim() || "20/12/2026";
    var msg2 = document.querySelector("[data-bank-msg-bill]");
    var dest2 = findCitizen(to2);
    if(!dest2 || !desc2 || amt2 <= 0){ if(msg2){ msg2.textContent = "Escolha o morador, descreva a conta e informe um valor maior que zero."; msg2.className = "bank-msg err"; } return; }
    var s2 = bankStore();
    var numero = "EV-MESTRE " + String(Date.now()).slice(-6) + "/" + to2.replace(/\D/g, "").slice(-2);
    var nb = boleto(desc2, numero, fmtBRL(amt2), due2, "pendente");
    s2.bills[to2] = s2.bills[to2] || [];
    s2.bills[to2].push(nb);
    if(s2.removed[to2]) s2.removed[to2] = s2.removed[to2].filter(function(n){ return n !== numero; });
    bankSave(s2);
    bankRenderPane();
    var m3 = document.querySelector("[data-bank-msg-bill]");
    if(m3){ m3.textContent = "Conta adicionada para " + dest2.name + ": " + desc2 + " · " + fmtBRL(amt2) + " · vencimento " + due2 + ". Ela já aparece na aba Boletos dele."; m3.className = "bank-msg ok"; }
    return;
  }
  var rem = e.target.closest("[data-bank-rembill]");
  if(rem){
    var parts = rem.getAttribute("data-bank-rembill").split("|");
    var ru = parts[0], rn = parts.slice(1).join("|");
    var s3 = bankStore();
    if(s3.bills[ru]) s3.bills[ru] = s3.bills[ru].filter(function(b){ return b.numero !== rn; });
    s3.removed[ru] = s3.removed[ru] || [];
    if(s3.removed[ru].indexOf(rn) < 0) s3.removed[ru].push(rn);
    bankSave(s3);
    bankRenderPane();
    return;
  }
});

/* ---------- 5) Fichas de RPG: cabeçalho, PV, modificadores, seções dobráveis e inventário ---------- */
function invSeedFor(ficha){
  var cls = WHG_CLASSES[ficha.classe];
  var items = [];
  if(ficha.vals && ficha.vals.equip && ficha.vals.equip.length){
    ficha.vals.equip.forEach(function(nm){ items.push({ nome: nm, qtd: 1, desc: "Equipamento inicial da classe", peso: "" }); });
  } else if(cls){
    cls.sections.forEach(function(sec){
      if(!/equipamento/i.test(sec.t)) return;
      sec.items.forEach(function(it){
        if(it.ty === "checks") it.items.forEach(function(nm){ items.push({ nome: nm, qtd: 1, desc: "Equipamento inicial da classe", peso: "" }); });
      });
    });
  }
  if(ficha.vals && ficha.vals.equip_outros) items.push({ nome: ficha.vals.equip_outros, qtd: 1, desc: "Equipamento inicial da classe", peso: "" });
  return items;
}
function invBlockHTML(ficha, owner, canEdit){
  var inv = ficha.inventario || [];
  var rows = inv.map(function(it, i){
    return '<div class="inv-row"><div class="inv-main"><strong>' + esc(it.nome) + '</strong> <span class="inv-qtd">× ' + esc(it.qtd) + "</span>"
      + (it.peso ? '<span class="inv-peso">' + esc(it.peso) + "</span>" : "")
      + (it.desc ? "<p>" + esc(it.desc) + "</p>" : "") + "</div>"
      + (canEdit ? '<div class="inv-actions"><button type="button" data-inv-edit="' + i + '" data-inv-owner="' + escA(owner) + '">Editar</button><button type="button" class="danger" data-inv-del="' + i + '" data-inv-owner="' + escA(owner) + '">Remover</button></div>' : "")
      + "</div>";
  }).join("");
  if(!rows) rows = '<p class="inv-empty">Nenhum item no inventário ainda.</p>';
  var form = canEdit ? '<div class="inv-form"><input type="text" class="inv-nome" placeholder="Nome do item" aria-label="Nome do item" /><input type="number" class="inv-qtd-in" value="1" min="1" aria-label="Quantidade" /><input type="text" class="inv-desc" placeholder="Descrição" aria-label="Descrição do item" /><input type="text" class="inv-peso" placeholder="Peso / condição" aria-label="Peso ou condição" /><button type="button" class="primary" data-inv-add data-inv-owner="' + escA(owner) + '">ADICIONAR ITEM</button></div><p class="inv-note" data-inv-msg role="status" aria-live="polite"></p>' : "";
  return '<section class="inv-block"><h3><span class="n">INV</span>Inventário — Equipamentos do personagem</h3>'
    + '<p class="inv-note">Os itens iniciais da classe já vêm lançados. Cadastre novos itens (nome, quantidade, descrição, peso/condição), edite ou remova — o mestre também pode mexer no inventário de qualquer player.</p>'
    + '<div class="inv-list">' + rows + "</div>" + form + "</section>";
}
function invMutate(owner, fn){
  var ficha = whgFichaOf(owner);
  if(!ficha) return;
  if(typeof currentCitizen !== "undefined" && currentCitizen && currentCitizen.username === owner){
    var form = document.getElementById("whgFichaForm");
    if(form) whgCollectFicha(form, ficha);
  }
  ficha.inventario = ficha.inventario || [];
  fn(ficha);
  ficha.updated = whgStampNow();
  whgSaveFicha(owner, ficha);
  if(currentCitizen && currentCitizen.username === owner) whgRenderFichaPane();
  else if(typeof resViewing !== "undefined" && resViewing === owner && typeof resRender === "function") resRender();
}
document.addEventListener("click", function(e){
  if(!e.target || !e.target.closest) return;
  var add = e.target.closest("[data-inv-add]");
  if(add){
    var owner = add.getAttribute("data-inv-owner");
    var block = add.closest(".inv-block");
    var nome = block.querySelector(".inv-nome").value.trim();
    var msg = block.querySelector("[data-inv-msg]");
    if(!nome){ if(msg) msg.textContent = "Dê um nome ao item antes de adicionar."; return; }
    var item = { nome: nome, qtd: Math.max(1, parseInt(block.querySelector(".inv-qtd-in").value, 10) || 1), desc: block.querySelector(".inv-desc").value.trim(), peso: block.querySelector(".inv-peso").value.trim() };
    var editing = block.getAttribute("data-editing");
    invMutate(owner, function(f){
      if(editing != null && editing !== "" && f.inventario[parseInt(editing, 10)]) f.inventario[parseInt(editing, 10)] = item;
      else f.inventario.push(item);
    });
    return;
  }
  var ed = e.target.closest("[data-inv-edit]");
  if(ed){
    var owner2 = ed.getAttribute("data-inv-owner");
    var ficha = whgFichaOf(owner2);
    var it = ficha && ficha.inventario ? ficha.inventario[parseInt(ed.getAttribute("data-inv-edit"), 10)] : null;
    var block2 = ed.closest(".inv-block");
    if(it && block2){
      block2.querySelector(".inv-nome").value = it.nome || "";
      block2.querySelector(".inv-qtd-in").value = it.qtd || 1;
      block2.querySelector(".inv-desc").value = it.desc || "";
      block2.querySelector(".inv-peso").value = it.peso || "";
      block2.setAttribute("data-editing", ed.getAttribute("data-inv-edit"));
      var btn = block2.querySelector("[data-inv-add]"); if(btn) btn.textContent = "SALVAR ITEM";
      var m = block2.querySelector("[data-inv-msg]"); if(m) m.textContent = "Editando “" + it.nome + "” — ajuste os campos e clique em SALVAR ITEM.";
      block2.querySelector(".inv-nome").focus();
    }
    return;
  }
  var del = e.target.closest("[data-inv-del]");
  if(del){
    var owner3 = del.getAttribute("data-inv-owner");
    var idx3 = parseInt(del.getAttribute("data-inv-del"), 10);
    invMutate(owner3, function(f){ f.inventario.splice(idx3, 1); });
    return;
  }
  var h3 = e.target.closest(".ficha-sec > h3");
  if(h3 && (h3.closest("#whgFichaPaper") || h3.closest("#resFichaSlot"))) h3.parentNode.classList.toggle("collapsed");
});
document.addEventListener("input", function(e){
  var el = e.target;
  if(!el || !el.matches) return;
  if(el.matches("input[data-fa]")){
    var cell = el.closest(".attr-cell");
    var badge = cell ? cell.querySelector(".attr-mod") : null;
    if(badge){ var v = parseInt(el.value, 10); badge.textContent = isNaN(v) ? "MOD —" : "MOD +" + v; }
  }
  if(el.matches("input[data-pv-atual]")){
    var wrap = el.closest(".pv-wrap");
    var fill = wrap ? wrap.querySelector(".pv-fill") : null;
    if(fill){ var max = parseInt(fill.getAttribute("data-max"), 10) || 1; var cur = parseInt(el.value, 10); if(isNaN(cur)) cur = 0; fill.style.width = Math.max(0, Math.min(100, cur / max * 100)) + "%"; }
  }
});
function fichaEnhance(paper, ficha, citizen){
  if(!paper || paper.querySelector(".ficha-head")) return;
  var cls = WHG_CLASSES[ficha.classe];
  if(!cls) return;
  var vals = ficha.vals || {};
  var nome = vals.nome || citizen.name || "Personagem";
  var initials = nome.split(/\s+/).filter(Boolean).slice(0, 2).map(function(w){ return w.charAt(0).toUpperCase(); }).join("") || "?";
  var form = paper.querySelector("form");
  var head = document.createElement("div");
  head.className = "ficha-head";
  head.innerHTML = '<div class="ficha-portrait"><span class="mono">' + esc(initials) + "</span><small>Retrato do personagem</small></div>"
    + '<div class="ficha-head-info"><span class="nm">' + esc(nome) + '</span><span class="cls">' + esc(cls.nome) + " · Whogere</span>"
    + '<div><label for="ff_nivel_v26">Nível do personagem</label><input type="text" id="ff_nivel_v26" data-ff="nivel" value="' + escA(vals.nivel || "1") + '" /></div></div>';
  if(form) form.insertBefore(head, form.firstChild); else paper.appendChild(head);
  paper.querySelectorAll("input[data-fa]").forEach(function(inp){
    var cell = inp.closest(".attr-cell");
    if(cell && !cell.querySelector(".attr-mod")){
      var v = parseInt(inp.value, 10);
      var b = document.createElement("span");
      b.className = "attr-mod";
      b.textContent = isNaN(v) ? "MOD —" : "MOD +" + v;
      cell.appendChild(b);
    }
  });
  var combat = null;
  cls.sections.forEach(function(s){ s.items.forEach(function(it){ if(it.ty === "combat") combat = it.v; }); });
  var crow = paper.querySelector(".combat-row");
  if(combat && crow && !paper.querySelector(".pv-wrap")){
    var max = parseInt(combat.PV, 10) || 10;
    var cur = vals.pv_atual != null && vals.pv_atual !== "" ? parseInt(vals.pv_atual, 10) : max;
    if(isNaN(cur)) cur = max;
    var w = document.createElement("div");
    w.className = "pv-wrap";
    w.innerHTML = '<div class="pv-top"><label for="ff_pv_v26">Pontos de Vida atuais (máx. ' + max + ')</label><input type="number" id="ff_pv_v26" data-ff="pv_atual" data-pv-atual min="0" max="' + max + '" value="' + cur + '" /></div>'
      + '<div class="pv-bar"><div class="pv-fill" data-max="' + max + '" style="width:' + Math.max(0, Math.min(100, cur / max * 100)) + '%"></div></div>';
    crow.parentNode.insertBefore(w, crow.nextSibling);
  }
}
var _whgPaneV26 = whgRenderFichaPane;
whgRenderFichaPane = function(){
  _whgPaneV26();
  var c = currentCitizen;
  if(!c || c.accountType !== "player") return;
  var ficha = whgFichaOf(c.username);
  if(!ficha || !ficha.classe || !WHG_CLASSES[ficha.classe]) return;
  if(!ficha.inventario){ ficha.inventario = invSeedFor(ficha); whgSaveFicha(c.username, ficha); }
  var paper = document.getElementById("whgFichaPaper");
  if(!paper) return;
  fichaEnhance(paper, ficha, c);
  var inv = document.createElement("div");
  inv.innerHTML = invBlockHTML(ficha, c.username, true);
  var footer = paper.querySelector(".doc-footer");
  if(footer) paper.insertBefore(inv.firstChild, footer); else paper.appendChild(inv.firstChild);
};
var _resFichaViewV26 = resRenderFichaView;
resRenderFichaView = function(){
  _resFichaViewV26();
  if(typeof resViewing === "undefined" || !resViewing) return;
  var c = findCitizen(resViewing);
  if(!c) return;
  var ficha = whgFichaOf(c.username);
  if(!ficha || !ficha.classe || !WHG_CLASSES[ficha.classe]) return;
  if(!ficha.inventario){ ficha.inventario = invSeedFor(ficha); whgSaveFicha(c.username, ficha); }
  var slot = document.getElementById("resFichaSlot");
  var paper = slot ? slot.querySelector(".doc-paper") : null;
  if(!paper || paper.querySelector(".inv-block")) return;
  var inv = document.createElement("div");
  inv.innerHTML = invBlockHTML(ficha, c.username, true);
  paper.appendChild(inv.firstChild);
};

/* ---------- 6) Limpar formulários de cadastro após salvar ---------- */
(function(){
  var aaf = document.getElementById("addAgentForm");
  if(aaf) aaf.addEventListener("submit", function(){
    var msg = document.getElementById("addAgentMsg");
    if(msg && msg.classList.contains("ok")) aaf.reset();
  });
  var crf = document.getElementById("citizenRegisterForm");
  if(crf) crf.addEventListener("submit", function(){
    var err = document.getElementById("citizenRegisterError");
    var uEl = document.getElementById("regUser");
    var u = uEl ? uEl.value.trim() : "";
    if(err && err.classList.contains("hidden") && u && findCitizen(u)) crf.reset();
  });
  document.addEventListener("submit", function(e){
    if(!e.target || e.target.id !== "resNpcForm") return;
    if(!document.getElementById("resNpcForm")){
      var root = document.getElementById("residentsRoot");
      if(root && !root.querySelector(".form-cleared-note")){
        var d = document.createElement("div");
        d.className = "form-cleared-note";
        d.textContent = "Morador salvo com sucesso — o formulário de cadastro foi limpo e nenhum dado ficou nas caixas de texto.";
        root.insertBefore(d, root.firstChild);
      }
    }
  });
})();
