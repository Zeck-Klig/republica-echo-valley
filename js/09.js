/* ================= EXPANSÃO v23 — PERSISTÊNCIA, PROTOCOLOS, SERVIÇOS VIVOS ================= */
function evGet(k, d){ try{ var v = localStorage.getItem("evp_" + k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } }
function evSet(k, v){ try{ localStorage.setItem("evp_" + k, JSON.stringify(v)); }catch(e){} }
function evNowTime(){ var d = new Date(); function p(x){ return (x < 10 ? "0" : "") + x; } return p(d.getHours()) + ":" + p(d.getMinutes()); }

/* ---------- Notícias adicionadas pelo acesso discreto: restaurar e salvar ---------- */
var evUserNews = evGet("news", []);
(function(){ for(var i = evUserNews.length - 1; i >= 0; i--) NEWS.unshift(evUserNews[i]); })();
var _evNewsUnshift = NEWS.unshift.bind(NEWS);
NEWS.unshift = function(){ var r = _evNewsUnshift.apply(null, arguments); for(var j = 0; j < arguments.length; j++) evUserNews.unshift(arguments[j]); evSet("news", evUserNews); return r; };
renderHomeNews(); renderNewsFilters(); renderFullNews();

/* ---------- Agentes criados em Adicionar Agente: restaurar e salvar ---------- */
var EV_BUILTIN_USERS = USERS.length;
(function(){ var saved = evGet("agents", []); saved.forEach(function(u){ var exists = false; for(var i = 0; i < USERS.length; i++) if(USERS[i].username === u.username) exists = true; if(!exists) USERS.push(u); }); })();
var _evUsersPush = USERS.push.bind(USERS);
USERS.push = function(){ var r = _evUsersPush.apply(null, arguments); evSet("agents", USERS.slice(EV_BUILTIN_USERS)); return r; };

/* ---------- Relatórios e modelos enviados: restaurar e salvar ---------- */
(function(){ var saved = evGet("reports", []); saved.forEach(function(r){ REPORTS.push(r); }); })();
var _evReportsPush = REPORTS.push.bind(REPORTS);
REPORTS.push = function(){ var r = _evReportsPush.apply(null, arguments); evSet("reports", REPORTS.slice()); return r; };

/* ---------- Protocolos de serviços (persistentes) ---------- */
var EV_PROTOCOLS = evGet("protocols", []);
function evSaveProtocols(){ evSet("protocols", EV_PROTOCOLS); }
function evProtoStatus(p){
  if(!p) return "";
  if(p.tipo === "Ligação") return "Registrada no histórico de chamadas do portal";
  if(p.pago) return "Pago — comprovante emitido neste portal";
  var mins = (Date.now() - (p.ts || 0)) / 60000;
  if(mins < 3) return "Recebido — aguardando triagem do setor responsável";
  if(mins < 60 * 24) return "Em análise pelo setor responsável";
  return "Concluído — resultado disponível; apresente este número no atendimento presencial";
}
function evNewProtocol(tipo, servicoId, titulo, nome, campos, extra){
  var p = { numero: "2026." + (700000 + EV_PROTOCOLS.length + 1), tipo: tipo, servico: servicoId || "", titulo: titulo, nome: nome || "", data: todayBR(), hora: evNowTime(), ts: Date.now(), campos: campos || [] };
  if(typeof currentCitizen !== "undefined" && currentCitizen) p.citizen = currentCitizen.username;
  if(typeof currentAgent !== "undefined" && currentAgent) p.agent = currentAgent.username;
  if(extra) for(var k in extra) p[k] = extra[k];
  EV_PROTOCOLS.unshift(p); evSaveProtocols();
  return p;
}
function evFindProtocol(numero){
  var n = (numero || "").replace(/\s+/g, "");
  for(var i = 0; i < EV_PROTOCOLS.length; i++){ if(EV_PROTOCOLS[i].numero.replace(/\s+/g, "") === n) return EV_PROTOCOLS[i]; }
  return null;
}
function evCamposTable(campos){
  if(!campos || !campos.length) return "";
  return '<table class="doc-meta"><tbody>' + campos.map(function(cv){ return "<tr><th>" + esc(cv[0]) + "</th><td>" + esc(cv[1] || "—") + "</td></tr>"; }).join("") + "</tbody></table>";
}
function evReceiptHTML(p, extraHTML){
  return '<div class="doc-paper doc-paper--mini ev-receipt"><header class="doc-letterhead"><div class="doc-seal">' + docSealSVG() + '</div>'
    + '<div class="doc-org"><p class="doc-org-name">REPÚBLICA DE ECHO VALLEY</p><p class="doc-org-sub">Prefeitura Municipal · Atendimento ao Cidadão</p><p class="doc-org-lines">Comprovante de solicitação · Portal Oficial</p></div>'
    + '<div class="doc-stamp" style="color:#1d5c39">PROTOCOLO<small>REGISTRADO</small></div></header>'
    + '<h3 class="doc-title" style="font-size:20px">' + esc(p.titulo) + '</h3>'
    + '<table class="doc-meta"><tbody>'
    + "<tr><th>Nº do protocolo</th><td><strong>" + esc(p.numero) + "</strong></td></tr>"
    + "<tr><th>Tipo</th><td>" + esc(p.tipo) + "</td></tr>"
    + (p.nome ? "<tr><th>Solicitante</th><td>" + esc(p.nome) + "</td></tr>" : "")
    + "<tr><th>Data e hora</th><td>" + esc(p.data) + " · " + esc(p.hora || "") + "</td></tr>"
    + "<tr><th>Andamento</th><td>" + esc(evProtoStatus(p)) + "</td></tr>"
    + "</tbody></table>"
    + evCamposTable(p.campos)
    + (extraHTML || "")
    + '<footer class="doc-footer"><p class="doc-foot-note">Guarde o número do protocolo: com ele você consulta o andamento nesta página, na página de Serviços ou no balcão da Prefeitura (Av. Central, 100).</p></footer></div>';
}
function evLookupHTML(idPrefix){
  return '<div class="ev-panel" style="margin-top:22px"><h3>Consultar andamento de protocolo</h3><p class="ev-sub">Digite o número de um protocolo gerado neste portal (ex.: 2026.700001) para ver o andamento agora.</p>'
    + '<form class="ev-lookup" data-ev-lookup="' + idPrefix + '"><input type="text" name="numero" placeholder="Número do protocolo" aria-label="Número do protocolo" /><button type="submit" class="ev-btn">Consultar</button></form>'
    + '<div data-ev-lookup-result="' + idPrefix + '"></div></div>';
}
document.addEventListener("submit", function(e){
  var f = e.target.closest ? e.target.closest("[data-ev-lookup]") : null;
  if(!f) return;
  e.preventDefault();
  var key = f.getAttribute("data-ev-lookup");
  var out = document.querySelector('[data-ev-lookup-result="' + key + '"]');
  var num = f.querySelector('[name="numero"]').value.trim();
  var p = evFindProtocol(num);
  if(!out) return;
  if(!p){ out.innerHTML = '<div class="ev-status-card"><h4>Protocolo não localizado</h4><p>Nenhum registro com o número “' + esc(num) + '” foi criado neste portal neste aparelho. Confira os dígitos — protocolos de balcão presencial seguem a numeração do carnê.</p></div>'; return; }
  out.innerHTML = '<div class="ev-status-card"><h4>' + esc(p.titulo) + ' · ' + esc(p.numero) + '</h4><p><strong>Andamento:</strong> ' + esc(evProtoStatus(p)) + '</p><p><strong>Aberto em:</strong> ' + esc(p.data) + ' às ' + esc(p.hora || "") + (p.nome ? ' · <strong>Solicitante:</strong> ' + esc(p.nome) : '') + '</p>' + (p.resumo ? '<p>' + esc(p.resumo) + '</p>' : '') + '</div>';
});

/* ---------- Boletos pagos na Área do Cidadão: persistir ---------- */
function evSaveBoletos(){
  if(!currentCitizen || !currentCitizen.boletos) return;
  var all = evGet("boletos", {});
  var mine = {};
  currentCitizen.boletos.forEach(function(b){ mine[b.numero] = { status: b.status, paidReceipt: b.paidReceipt || "" }; });
  all[currentCitizen.username] = mine;
  evSet("boletos", all);
}
function evApplyBoletos(c){
  var all = evGet("boletos", {}); var mine = all[c.username];
  if(mine && c.boletos) c.boletos.forEach(function(b){ var s = mine[b.numero]; if(s){ b.status = s.status; if(s.paidReceipt) b.paidReceipt = s.paidReceipt; } });
}
var _evOrigCitLogin = citizenLoginSuccess;
citizenLoginSuccess = function(c){ evApplyBoletos(c); _evOrigCitLogin(c); };
document.addEventListener("click", function(e){
  var t = e.target && e.target.closest ? e.target.closest('[data-action="pay-boleto"]') : null;
  if(t) setTimeout(evSaveBoletos, 60);
});

/* ---------- Protocolos do cidadão aparecem no painel dele ---------- */
var _evPrevRenderCitizen = renderCitizenPanel;
renderCitizenPanel = function(){
  _evPrevRenderCitizen();
  var c = currentCitizen; if(!c) return;
  var mine = EV_PROTOCOLS.filter(function(p){ return p.citizen === c.username; });
  if(!mine.length) return;
  var pane = document.getElementById("citizenPaneProtocolos");
  if(pane){ var list = pane.querySelector(".doc-list"); if(list) mine.forEach(function(p){
    var d = document.createElement("div"); d.className = "doc-item";
    d.innerHTML = "<h3>Protocolo " + esc(p.numero) + ' <span class="status-pill status-pendente">' + esc(evProtoStatus(p)) + "</span></h3><p>" + esc(p.titulo) + " · Aberto em " + esc(p.data) + "</p>";
    list.appendChild(d);
  }); }
  var cons = mine.filter(function(p){ return p.tipo === "Agendamento de consulta"; });
  if(cons.length){
    var cp = document.getElementById("citizenPaneConsultas");
    if(cp){ var cl = cp.querySelector(".doc-list"); if(!cl){ cp.innerHTML = "<h2>Consultas Agendadas</h2><div class=\"doc-list\"></div>"; cl = cp.querySelector(".doc-list"); }
      cons.forEach(function(p){ var d = document.createElement("div"); d.className = "doc-item"; d.innerHTML = "<h3>" + esc(p.titulo) + ' <span class="status-pill status-pendente">Agendada</span></h3><p>' + esc(p.resumo || "") + " · Protocolo " + esc(p.numero) + "</p>"; cl.appendChild(d); }); }
  }
};
