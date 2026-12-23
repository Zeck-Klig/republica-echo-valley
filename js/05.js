/* ================= HIERARQUIA + RELATÓRIOS DE AGENTES ================= */
var REPORTS = [];
function findUser(username){
  for(var i = 0; i < USERS.length; i++){ if(USERS[i].username === username) return USERS[i]; }
  return null;
}
function directSuperiors(u){
  var list = [];
  if(!u) return list;
  if(u.boss) list.push(u.boss);
  if(u.bosses){ u.bosses.forEach(function(b){ if(list.indexOf(b) === -1) list.push(b); }); }
  if(u.overseer && list.indexOf(u.overseer) === -1) list.push(u.overseer);
  return list;
}
function isSuperiorInChain(viewerUsername, ownerUser){
  var seen = {}, queue = directSuperiors(ownerUser), guard = 0;
  while(queue.length && guard++ < 100){
    var cur = queue.shift();
    if(cur === viewerUsername) return true;
    if(seen[cur]) continue;
    seen[cur] = true;
    var cu = findUser(cur);
    if(cu){ directSuperiors(cu).forEach(function(b){ if(!seen[b]) queue.push(b); }); }
  }
  return false;
}
function reportVisibleTo(rep, agent){
  if(!agent) return false;
  if(typeof isMaster === "function" && isMaster(agent)) return true;
  if(rep.owner === agent.username) return true;
  if(rep.recipient){
    if(agent.username === rep.recipient) return true;
    var ru = findUser(rep.recipient);
    if(ru) return isSuperiorInChain(agent.username, ru);
    return false;
  }
  var owner = findUser(rep.owner);
  if(!owner) return false;
  return isSuperiorInChain(agent.username, owner);
}
function appendReportCards(){
  var grid = document.getElementById("documentGrid");
  if(!grid || !currentAgent) return;
  REPORTS.filter(function(r){ return reportVisibleTo(r, currentAgent); }).forEach(function(rep){
    var card = document.createElement("button");
    card.type = "button";
    card.className = "document-card";
    card.innerHTML = "<span>" + esc(rep.classification) + "</span><h3>" + esc(rep.title) + "</h3><p>" + esc(rep.summary) + "</p><small>Clearance " + rep.clearance_required + " · " + esc(rep.created_at) + " · " + esc(rep.author) + " · RELATÓRIO DE AGENTE</small>";
    card.addEventListener("click", function(){ openDocument(rep, false); });
    grid.appendChild(card);
  });
}
function renderMyReports(){
  var el = document.getElementById("myReportsList");
  if(!el) return;
  var mine = REPORTS.filter(function(r){ return currentAgent && r.owner === currentAgent.username; });
  if(mine.length === 0){ el.innerHTML = '<p style="color:#8fae94;font-family:var(--mono);font-size:13px">Nenhum relatório enviado por você nesta sessão.</p>'; return; }
  el.innerHTML = "";
  mine.forEach(function(rep){
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = rep.classification + " — " + rep.title + " (" + rep.created_at + ")";
    b.addEventListener("click", function(){ setSecureTab("files"); openDocument(rep, false); });
    el.appendChild(b);
  });
}
/* ================= MODELOS OPERACIONAIS — EDITÁVEIS, BAIXÁVEIS E ENVIÁVEIS ================= */
var MODEL_AREAS = [
  { modelId: "MOD-INCIDENTE", area: "Incidente", resp: "agente.exemplo", file: "modelo_incidente" },
  { modelId: "MOD-INTELIGENCIA", area: "Inteligência", resp: "agente.exemplo", file: "modelo_inteligencia" },
  { modelId: "MOD-MEDICO", area: "Médico", resp: "agente.exemplo", file: "modelo_medico" },
  { modelId: "MOD-OPERACIONAL", area: "Operacional", resp: "agente.exemplo", file: "modelo_operacional" },
  { modelId: "MOD-TECNICO", area: "Técnico", resp: "agente.exemplo", file: "modelo_tecnico" }
];
function parseModelText(text){
  var orgTitle = "", fields = [], sections = [];
  String(text || "").split(/\r?\n/).forEach(function(raw, i){
    var t = raw.trim();
    if(!t) return;
    if(i === 0 && t === "PROJETO WHORGOD") return;
    var fm = t.match(/^([A-ZÀ-Ú0-9][A-ZÀ-Ú0-9 /-]{1,30}):$/);
    if(fm && sections.length === 0){ fields.push(fm[1].trim()); return; }
    if(/^\d{1,2}\.\s+.+/.test(t)){ sections.push(t); return; }
    if(!orgTitle && fields.length === 0 && sections.length === 0) orgTitle = t;
  });
  return { orgTitle: orgTitle, fields: fields, sections: sections };
}
function collectModelData(card){
  var data = { title: (card.querySelector(".med-title").value || "").trim(), fields: [], sections: [], anexos: (card.querySelector(".med-anexos").value || "").trim() };
  card.querySelectorAll(".med-field").forEach(function(inp){ data.fields.push([inp.getAttribute("data-label"), inp.value.trim()]); });
  card.querySelectorAll(".med-sec").forEach(function(ta){ data.sections.push([ta.getAttribute("data-label"), ta.value.trim()]); });
  return data;
}
function composeModelText(ma, model, resp, data, orgTitle){
  var L = [];
  L.push("PROJETO WHORGOD");
  if(orgTitle) L.push(orgTitle.toUpperCase());
  L.push("DOCUMENTO Nº: " + model.id);
  L.push("CLASSIFICAÇÃO: " + model.classification);
  L.push("DATA: 09/12/2026");
  L.push("AUTOR: " + currentAgent.name);
  L.push("SETOR: " + (currentAgent.division || "—"));
  L.push("");
  L.push("Título do relatório: " + (data.title || model.title.replace("Modelo — ", "")));
  L.push("");
  data.fields.forEach(function(f){ L.push(f[0] + ": " + (f[1] || "—")); });
  if(data.fields.length) L.push("");
  data.sections.forEach(function(sec){
    L.push(sec[0].toUpperCase());
    L.push(sec[1] || "(não preenchido)");
    L.push("");
  });
  L.push("ANEXOS:");
  L.push(data.anexos || "Nenhum anexo declarado.");
  L.push("");
  L.push("ASSINATURAS:");
  L.push("Autor: " + currentAgent.name + " — assinatura registrada em arquivo.");
  L.push("Recebido por: " + (resp ? resp.name : ma.resp) + " — carimbo de recebimento (protocolo interno WHG).");
  return L.join("\n");
}
function modelDownloadHTML(ma, model, resp, data, orgTitle){
  var meta = [["Documento nº", model.id], ["Tipo", "Relatório de " + ma.area], ["Classificação", model.classification], ["Data", "09/12/2026"], ["Autor", currentAgent.name + " (" + currentAgent.username + ")"], ["Divisão", currentAgent.division || "—"], ["Clearance", "Nível " + model.clearance_required], ["Responsável pela área", (resp ? resp.name : ma.resp) + " (" + ma.resp + ")"]];
  var h = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8" /><title>' + esc(data.title || model.title) + '</title><style>'
    + 'body{margin:0;background:#e8e4d4;font-family:Georgia,"Times New Roman",serif;padding:28px 16px}'
    + '.paper{max-width:820px;margin:0 auto;background:#f8f5ec;color:#23281e;border:1px solid #d8d2bd;box-shadow:0 18px 40px rgba(0,0,0,.25);padding:38px 44px;position:relative}'
    + '.paper::before{content:"";position:absolute;inset:9px;border:1px solid #ddd6c0;pointer-events:none}'
    + '.lh{display:flex;gap:18px;align-items:flex-start;border-bottom:3px double #655e42;padding-bottom:16px}'
    + '.seal{width:84px;height:84px;color:#33513c;flex:0 0 auto}.seal svg{width:100%;height:100%;display:block}'
    + '.org{flex:1}.org b{font-family:"Courier New",monospace;letter-spacing:.14em;font-size:15px;color:#1d3a2a}'
    + '.org span{display:block;font-family:"Courier New",monospace;font-size:11px;letter-spacing:.1em;color:#5c6656;text-transform:uppercase;margin-top:4px;line-height:1.6}'
    + '.stamp{font-family:"Courier New",monospace;font-weight:800;font-size:12.5px;letter-spacing:.13em;color:#1d5c39;border:3px double currentColor;border-radius:4px;padding:8px 12px;transform:rotate(-7deg);text-align:center;align-self:center}'
    + '.stamp small{display:block;font-size:9px;letter-spacing:.16em}'
    + 'h1{font-size:25px;margin:20px 0 4px;color:#16241a}.orgline{text-align:center;font-family:"Courier New",monospace;font-size:12.5px;font-weight:700;letter-spacing:.16em;color:#5c4a12;text-transform:uppercase}'
    + 'table{width:100%;border-collapse:collapse;margin:14px 0 6px;font-size:13.5px}th,td{border:1px solid #d8d2bd;padding:7px 11px;text-align:left}th{font-family:"Courier New",monospace;font-size:10.5px;letter-spacing:.11em;color:#5c6656;background:#f1ecdb;width:180px;text-transform:uppercase}'
    + 'dl{border:1px solid #d8d2bd;background:#fbf9f2;margin:16px 0}.row{display:flex;gap:14px;padding:7px 12px;border-bottom:1px solid #e7e1cd}.row:last-child{border-bottom:0}dt{flex:0 0 190px;font-family:"Courier New",monospace;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#5c6656;font-weight:700}dd{margin:0;flex:1}'
    + 'h2{font-family:"Courier New",monospace;font-size:14.5px;color:#1d3a2a;border-bottom:1px solid #ddd6c0;padding-bottom:5px;margin:24px 0 8px}p{line-height:1.7;font-size:15px;margin:0 0 10px}'
    + '.annex{border:1.6px dashed #9a9276;background:#fbf9f2;padding:12px 15px;margin-top:20px;font-size:14px}'
    + '.signs{display:flex;gap:26px;flex-wrap:wrap;margin-top:30px;align-items:flex-end}.sign{flex:1 1 210px}.sign .line{border-bottom:1.4px solid #4a5240;height:32px}.sign p{font-family:"Courier New",monospace;font-size:10.5px;letter-spacing:.07em;color:#5c6656;text-transform:uppercase;line-height:1.6;margin:5px 0 0}'
    + '.rstamp{font-family:"Courier New",monospace;font-weight:800;font-size:11.5px;letter-spacing:.13em;color:#3d5a73;border:3px double currentColor;border-radius:4px;padding:8px 12px;transform:rotate(5deg);text-align:center;line-height:1.4}.rstamp small{display:block;font-size:8.5px;letter-spacing:.16em}'
    + '.foot{margin-top:26px;border-top:3px double #655e42;padding-top:12px;font-family:"Courier New",monospace;font-size:10px;letter-spacing:.07em;color:#655e42;text-transform:uppercase}'
    + '</style></head><body><div class="paper">'
    + '<div class="lh"><div class="seal">' + docSealSVG() + '</div><div class="org"><b>REPÚBLICA DE ECHO VALLEY</b><span>Governo do Estado · Projeto WHORGOD — Modelos Operacionais</span><span>Formulário oficial · WHG/DOC</span></div><div class="stamp">MODELO OPERACIONAL<small>FORMULÁRIO</small></div></div>'
    + '<h1>' + esc(model.title) + '</h1>'
    + (orgTitle ? '<p class="orgline">' + esc(orgTitle) + '</p>' : '')
    + '<table>' + meta.map(function(m){ return '<tr><th>' + esc(m[0]) + '</th><td>' + esc(m[1]) + '</td></tr>'; }).join("") + '</table>'
    + '<dl><div class="row"><dt>Título do relatório</dt><dd>' + esc(data.title || "—") + '</dd></div>'
    + data.fields.map(function(f){ return '<div class="row"><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1] || "—") + '</dd></div>'; }).join("") + '</dl>'
    + data.sections.map(function(sec){ return '<h2>' + esc(sec[0]) + '</h2><p>' + esc(sec[1] || "(não preenchido)").replace(/\n/g, "<br />") + '</p>'; }).join("")
    + '<div class="annex"><strong>Anexos:</strong> ' + esc(data.anexos || "Nenhum anexo declarado.") + '</div>'
    + '<div class="signs"><div class="sign"><div class="line"></div><p>' + esc(currentAgent.name) + '<br />Autor — assinatura registrada em arquivo</p></div>'
    + '<div class="rstamp">RECEBIDO<small>PROTOCOLO INTERNO WHG</small><small>' + esc(resp ? resp.name.toUpperCase() : ma.resp) + '</small></div>'
    + '<div class="sign"><div class="line"></div><p>' + esc(resp ? resp.name : ma.resp) + '<br />Responsável pela área ' + esc(ma.area) + ' — recebimento e visto</p></div></div>'
    + '<p class="foot">Arquivo oficial — Sistema Documental WHG/DOC · Cópia controlada · Reprodução não autorizada</p>'
    + '</div></body></html>';
  return h;
}
function renderModelEditors(){
  var wrap = document.getElementById("modelEditors");
  if(!wrap || !currentAgent) return;
  if(wrap.dataset.done){ renderModelInbox(); return; }
  wrap.dataset.done = "1";
  wrap.innerHTML = "";
  MODEL_AREAS.forEach(function(ma, idx){
    var model = null;
    MODELS.forEach(function(m){ if(m.id === ma.modelId) model = m; });
    if(!model) return;
    var resp = findUser(ma.resp);
    var respBoss = resp && resp.boss ? findUser(resp.boss) : null;
    var parsed = parseModelText(DOC_TEXTS[model.textKey] || "");
    var card = document.createElement("article");
    card.className = "template-card";
    var fieldsHTML = parsed.fields.map(function(f){ return '<div class="mf-field"><label>' + esc(f) + '</label><input type="text" class="mf-input med-field" data-label="' + esc(f) + '" autocomplete="off" /></div>'; }).join("");
    var secsHTML = parsed.sections.map(function(sec){ return '<label class="mf-sec"><span>' + esc(sec) + '</span><textarea class="mf-area med-sec" data-label="' + esc(sec) + '" rows="3"></textarea></label>'; }).join("");
    card.innerHTML = '<div class="doc-paper doc-paper--mini model-paper">'
      + '<header class="doc-letterhead"><div class="doc-seal">' + docSealSVG() + '</div>'
      + '<div class="doc-org"><p class="doc-org-name">REPÚBLICA DE ECHO VALLEY</p><p class="doc-org-sub">Governo do Estado · Projeto WHORGOD — Modelos Operacionais</p><p class="doc-org-lines">Formulário oficial · Preenchimento em tela · WHG/DOC</p></div>'
      + '<div class="doc-stamp stamp-model">MODELO OPERACIONAL<small>FORMULÁRIO</small></div></header>'
      + '<h3 class="doc-title">' + esc(model.title) + '</h3>'
      + '<table class="doc-meta">'
      + '<tr><th>Documento nº</th><td>' + esc(model.id) + '</td></tr>'
      + '<tr><th>Tipo</th><td>Relatório de ' + esc(ma.area) + '</td></tr>'
      + '<tr><th>Classificação</th><td>' + esc(model.classification) + '</td></tr>'
      + '<tr><th>Data</th><td>09/12/2026</td></tr>'
      + '<tr><th>Autor</th><td>' + esc(currentAgent.name) + ' (' + esc(currentAgent.username) + ')</td></tr>'
      + '<tr><th>Divisão</th><td>' + esc(currentAgent.division || "—") + '</td></tr>'
      + '<tr><th>Clearance</th><td>Nível ' + model.clearance_required + '</td></tr>'
      + '<tr><th>Responsável pela área</th><td>' + esc(resp ? resp.name : ma.resp) + ' (' + esc(ma.resp) + ')' + (respBoss ? ' · chefe direto: ' + esc(respBoss.name) + ' (' + esc(resp.boss) + ')' : '') + '</td></tr>'
      + '</table>'
      + (parsed.orgTitle ? '<p class="mf-orgline">' + esc(parsed.orgTitle) + '</p>' : '')
      + '<div class="mf-field full" style="margin-top:14px"><label>Título do relatório</label><input type="text" class="mf-input med-title" value="' + esc(model.title.replace("Modelo — ", "")) + '" /></div>'
      + (fieldsHTML ? '<div class="mf-grid">' + fieldsHTML + '</div>' : '')
      + secsHTML
      + '<div class="mf-annex"><span class="mf-label">Anexos</span><input type="text" class="mf-input med-anexos" placeholder="Liste os anexos: documentos, fotos, registros…" autocomplete="off" style="margin-top:7px" /><p>Espaço reservado aos anexos deste relatório. Na via impressa, os anexos seguem grampeados após esta folha, na ordem listada.</p></div>'
      + '<div class="mf-signs"><div class="doc-sign"><div class="line"></div><p>' + esc(currentAgent.name) + '<br />' + esc(currentAgent.division || "Agente") + '<br />Autor — assinatura registrada em arquivo</p></div>'
      + '<div class="receipt-stamp">RECEBIDO<small>PROTOCOLO INTERNO WHG</small><small>' + esc(resp ? resp.name.toUpperCase() : ma.resp) + '</small></div>'
      + '<div class="doc-sign"><div class="line"></div><p>' + esc(resp ? resp.name : ma.resp) + '<br />Responsável pela área ' + esc(ma.area) + '<br />Recebimento e visto</p></div></div>'
      + '<footer class="doc-footer"><p class="doc-foot-note">Arquivo oficial — Sistema Documental WHG/DOC<br />Cópia controlada · Reprodução não autorizada</p></footer>'
      + '</div>'
      + '<div class="agent-msg hidden med-msg" role="status" aria-live="polite"></div>'
      + '<div class="model-actions"><button type="button" class="primary med-dl">BAIXAR MODELO PREENCHIDO</button><button type="button" class="primary med-send">ENVIAR PARA ' + esc(resp ? resp.name.toUpperCase() : ma.resp) + '</button></div>';
    wrap.appendChild(card);
    card.querySelector(".med-dl").addEventListener("click", function(){
      var data = collectModelData(card);
      var blob = new Blob([modelDownloadHTML(ma, model, resp, data, parsed.orgTitle)], { type: "text/html;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = ma.file + "_preenchido.html";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
    });
    card.querySelector(".med-send").addEventListener("click", function(){
      if(!currentAgent) return;
      var data = collectModelData(card);
      var title = data.title || model.title.replace("Modelo — ", "");
      var msg = card.querySelector(".med-msg");
      msg.classList.remove("hidden", "ok", "err");
      var filled = data.fields.some(function(f){ return !!f[1]; }) || data.sections.some(function(sec){ return !!sec[1]; });
      if(!filled){ msg.textContent = "O modelo está vazio — preencha ao menos um campo ou uma seção antes de enviar."; msg.classList.add("err"); return; }
      var firstText = "";
      data.sections.forEach(function(sec){ if(!firstText && sec[1]) firstText = sec[1]; });
      var rep = {
        id: "rep-" + Date.now() + "-" + idx, code: model.id, isReport: true, owner: currentAgent.username, recipient: ma.resp, modelArea: ma.area,
        title: title, classification: "MODELO " + ma.area.toUpperCase() + " // ENVIADO",
        category: "Modelo Operacional — " + ma.area, clearance_required: 3,
        summary: firstText ? (firstText.length > 120 ? firstText.slice(0, 120) + "…" : firstText) : title,
        created_at: "09/12/2026", author: currentAgent.name, content: composeModelText(ma, model, resp, data, parsed.orgTitle)
      };
      REPORTS.push(rep);
      msg.textContent = "Enviado. O relatório foi para a caixa de " + (resp ? resp.name : ma.resp) + " — só o responsável da área e o chefe direto dele (em cadeia) veem, além de você.";
      msg.classList.add("ok");
      renderAgentArea();
      renderModelInbox();
      if(typeof renderMyReports === "function") renderMyReports();
    });
  });
  renderModelInbox();
}
function renderModelInbox(){
  var el = document.getElementById("modelInbox");
  if(!el || !currentAgent) return;
  var list = REPORTS.filter(function(r){ return r.recipient && reportVisibleTo(r, currentAgent); });
  if(!list.length){ el.innerHTML = '<p style="color:#8fae94;font-family:var(--mono);font-size:13px">Nenhum relatório de modelo endereçado a você (ou ao seu subordinado direto) nesta sessão.</p>'; return; }
  el.innerHTML = "";
  list.forEach(function(rep){
    var b = document.createElement("button");
    b.type = "button";
    var dest = findUser(rep.recipient);
    b.textContent = rep.classification + " — " + rep.title + " · de " + rep.author + " para " + (dest ? dest.name : rep.recipient) + " (" + rep.created_at + ")";
    b.addEventListener("click", function(){ setSecureTab("files"); openDocument(rep, false); });
    el.appendChild(b);
  });
}
var reportSealEl = document.getElementById("reportSeal");
if(reportSealEl && typeof docSealSVG === "function") reportSealEl.innerHTML = docSealSVG();
var reportFormEl = document.getElementById("reportForm");
if(reportFormEl){
  reportFormEl.addEventListener("submit", function(e){
    e.preventDefault();
    if(typeof intruderActive !== "undefined" && intruderActive) return;
    if(!currentAgent) return;
    var msg = document.getElementById("reportMsg");
    var type = document.getElementById("repType").value;
    var title = document.getElementById("repTitle").value.trim();
    var date = document.getElementById("repDate").value.trim() || "09/12/2026";
    var classification = document.getElementById("repClass").value;
    var clearance = parseInt(document.getElementById("repClearance").value, 10) || 3;
    var content = document.getElementById("repContent").value.trim();
    msg.classList.remove("hidden", "ok", "err");
    if(!title || !content){
      msg.textContent = "Preencha o título e o conteúdo do relatório.";
      msg.classList.add("err");
      return;
    }
    var anexosEl = document.getElementById("repAnexos");
    var anexos = anexosEl ? anexosEl.value.trim() : "";
    var bossUser = currentAgent.boss ? findUser(currentAgent.boss) : null;
    var header = "PROJETO WHORGOD\nRELATÓRIO DE AGENTE\nDOCUMENTO Nº: REL-" + type.toUpperCase() + "\nCLASSIFICAÇÃO: " + classification + "\nDATA: " + date + "\nAUTOR: " + currentAgent.name + "\nSETOR: " + (currentAgent.division || "—") + "\n\n";
    var tail = "\n\nANEXOS:\n" + (anexos || "Nenhum anexo declarado.") + "\n\nASSINATURAS:\nAutor: " + currentAgent.name + " — assinatura registrada em arquivo.\nRecebido por: " + (bossUser ? bossUser.name : "Comando Central") + " — carimbo de recebimento (protocolo interno WHG).";
    var rep = {
      id: "rep-" + Date.now(), code: "REL-" + type.toUpperCase(), isReport: true, owner: currentAgent.username,
      title: title, classification: classification + " // RELATÓRIO " + type.toUpperCase(),
      category: "Relatório de Agente — " + type, clearance_required: clearance,
      summary: content.length > 120 ? content.slice(0, 120) + "…" : content,
      created_at: date, author: currentAgent.name, content: header + content + tail
    };
    REPORTS.push(rep);
    msg.textContent = "Relatório inserido na Central. Ele já aparece em Arquivos Secretos — visível apenas para você e para o seu chefe direto.";
    msg.classList.add("ok");
    document.getElementById("repTitle").value = "";
    document.getElementById("repContent").value = "";
    if(anexosEl) anexosEl.value = "";
    renderAgentArea();
    renderMyReports();
  });
}
function renderBossOptions(){
  var sel = document.getElementById("naBoss");
  if(!sel) return;
  var cur = sel.value;
  sel.innerHTML = '<option value="">Nenhum — sem superior direto</option>' + USERS.map(function(u){
    return '<option value="' + esc(u.username) + '">' + esc(u.name || u.username) + " (" + esc(u.username) + ")</option>";
  }).join("");
  sel.value = cur;
}
function orgNodeHTML(u){
  var subs = USERS.filter(function(x){ return x.boss === u.username; });
  var h = "<li><strong>" + esc(u.name || u.username) + "</strong> · " + esc(u.username) + " · clearance " + u.clearance + (subs.length === 0 ? " · sem subordinados" : "");
  if(subs.length) h += "<ul>" + subs.map(orgNodeHTML).join("") + "</ul>";
  return h + "</li>";
}
function orgChartHTML(){
  var founders = ["agente.exemplo", "agente.exemplo", "agente.exemplo"].map(findUser).filter(function(u){ return !!u; });
  var omega = findUser("diretor.omega");
  var felix = findUser("agente.exemplo");
  var founderLabel = founders.length ? founders.map(function(u){ return esc(u.name) + " (" + esc(u.username) + " · clearance " + u.clearance + " · " + esc(u.personalCode || "") + ")"; }).join(" · ") : "Aron · Forest · Gunther";
  var h = "<ul><li><strong>Conselho Fundador</strong> · " + founderLabel + " · principais fundadores e cabeças da empresa · chefes diretos do diretor.omega";
  if(omega){ h += "<ul>" + orgNodeHTML(omega) + "</ul>"; }
  var extraRoots = USERS.filter(function(u){ return !u.boss && !(u.bosses && u.bosses.length) && u.username !== "agente.exemplo" && !u.founder && u.username !== "diretor.omega"; });
  if(extraRoots.length){ h += "<ul>" + extraRoots.map(orgNodeHTML).join("") + "</ul>"; }
  h += "</li></ul>";
  if(felix){
    h += '<p style="margin:14px 0 0;color:#a9c4ab;line-height:1.7"><strong style="color:#fff">Fora da linha oficial de comando:</strong> ' + esc(felix.name) + " (" + esc(felix.username) + ") · clearance " + felix.clearance + " · sem subordinados. A ligação oculta de Naila com o Félix não aparece neste organograma. Exceção Ômega — acesso concedido por envolvimento direto na descoberta da Frequência Primeira — mesmo com clearance " + felix.clearance + ", ele vê e abre os WHG-007 a WHG-012 (nível 7).</p>";
  }
  return h;
}
function fichaHTML(u, viewer){
  var h = "";
  if(typeof isMaster === "function" && isMaster(u)){
    h += '<div class="ficha-block master-access"><h4>ACESSO TOTAL — MESTRE</h4><p>Zeck Kliglinton · Mestre / Administrador do Sistema · usuário REMOVIDO · código pessoal 007 · clearance 7 (acesso total). Vê todos os documentos, todos os relatórios de todos os agentes, todas as partes do mapa da sede e todas as abas da Central, sem bloqueio por clearance. O Mestre não entra na hierarquia de comando: não é chefe direto de ninguém e ninguém é chefe direto dele.</p></div>';
  }
  if(hasOmegaException(u)){
    h += '<div class="ficha-block omega-exception"><h4>EXCEÇÃO ÔMEGA</h4><p>' + OMEGA_EXCEPTION_TEXT + '. Mesmo com clearance ' + u.clearance + ', este agente vê e abre os documentos WHG-007 a WHG-012 (ULTRASSECRETO / NÍVEL ÔMEGA, nível 7). A exceção é só do agente.exemplo — para todos os outros agentes, documento acima do clearance continua bloqueado.</p></div>';
  }
  if(u.age || u.division){
    h += '<div class="ficha-block"><h4>FICHA</h4><p>' + esc(u.name || u.username) + (u.age ? " · " + u.age + " anos" : "") + (u.division ? " · " + esc(u.division) : "") + " · clearance " + u.clearance + " · código pessoal " + esc(u.personalCode || "—") + "</p></div>";
  }
  if(u.officialHistory){
    h += '<div class="ficha-block"><h4>HISTÓRIA OFICIAL</h4><p>' + esc(u.officialHistory) + "</p></div>";
  }
  if(u.discovery){
    h += '<div class="ficha-block"><h4>DESCOBERTA DELE</h4><p>' + esc(u.discovery) + "</p></div>";
  }
  var canSeeHidden = viewer && (viewer.username === u.username || (typeof isMaster === "function" && isMaster(viewer)) || (u.boss && viewer.username === u.boss) || (u.overseer && viewer.username === u.overseer) || (u.hiddenLink && viewer.username === u.hiddenLink) || (u.bosses && u.bosses.indexOf(viewer.username) !== -1));
  if(u.hiddenHistory && canSeeHidden){
    h += '<div class="ficha-block hidden-history"><h4>HISTÓRIA ESCONDIDA — VISÍVEL SÓ PARA O PRÓPRIO AGENTE E SEU CHEFE DIRETO AUTORIZADO</h4><p>' + esc(u.hiddenHistory) + "</p></div>";
  }
  if(u.inconsistencies && u.inconsistencies.length && canSeeHidden){
    h += '<div class="ficha-block"><h4>INCONSISTÊNCIAS NOS ARQUIVOS DESTE AGENTE (PROPOSITAIS)</h4><ul class="inconsistencies">' + u.inconsistencies.map(function(t){ return "<li>" + esc(t) + "</li>"; }).join("") + '</ul><p style="margin-top:10px;font-family:var(--mono);font-size:12.5px;color:#c9ab54">“Inconsistências preservadas conforme WHG/DOC — não corrigir.”</p></div>';
  }
  h += '<div class="hq-single-note"><strong>MAPA DA SEDE:</strong> planta única e oficial da sede — com todos os andares e o clearance de cada sala — fica num lugar só: na <strong>Área Pessoal do Agente</strong>, na Central. Não é repetida nas fichas.</div>';
  return h;
}
function renderTeam(){
  var el = document.getElementById("teamContent");
  if(!el || !currentAgent) return;
  var h = '<div class="org-box"><h3>HIERARQUIA — COMANDO NÃO É CLEARANCE</h3>' + orgChartHTML()
    + '<p class="rule"><strong>Regra escrita da Central:</strong> no topo está o <strong>Conselho Fundador (Aron · agente.exemplo, Forest · agente.exemplo e Gunther · agente.exemplo — clearance 7)</strong>, as cabeças da empresa e chefes diretos do diretor.omega. Abaixo dele, a linha oficial é <strong>diretor.omega → agente.exemplo → agente.exemplo, agente.exemplo, agente.exemplo, agente.exemplo, agente.exemplo (Responsável pela Inteligência) e agente.exemplo</strong>; <strong>diretor.omega → agente.exemplo → agente.exemplo e agente.exemplo (Responsável Médica)</strong>; <strong>diretor.omega → agente.exemplo → agente.exemplo (Responsável por Incidentes), agente.exemplo e agente.exemplo</strong>; e <strong>diretor.omega → agente.exemplo (Responsável Operacional) e agente.exemplo (Responsável Técnico)</strong>. Clearance libera <strong>documentos</strong>; hierarquia libera <strong>pessoas</strong>: um agente de clearance maior <strong>não</strong> vê nem comanda outro só pelo nível — só se for o chefe direto dele. Cada relatório é visível para o autor e para o seu chefe direto — e, em cadeia, para os chefes acima dele: é assim que o Conselho Fundador vê os relatórios do diretor.omega, do agente.exemplo e dos subordinados do beta. <strong>Félix Blackwood (agente.exemplo), clearance 6, fica fora da linha oficial de comando e não tem subordinados</strong> — o poder dele não é de comando, é de conhecimento. Naila trabalha para ele em segredo: essa ligação oculta não aparece no organograma oficial.</p></div>';
  if(typeof isMaster === "function" && isMaster(currentAgent)){
    h += '<h2 style="color:#fff;font-family:var(--mono);letter-spacing:.03em;margin:30px 0 4px">Todos os relatórios — visão do Mestre</h2>';
    h += '<p style="color:#a8d4ff;line-height:1.7;max-width:860px">ACESSO TOTAL — MESTRE: você não é chefe direto de ninguém e ninguém é seu chefe — por isso, nesta visão, aparecem as fichas e os relatórios de <strong>todos</strong> os agentes do sistema, não só os de uma equipe. Relatórios enviados nesta sessão por qualquer agente aparecem no cartão dele abaixo e também em Arquivos Secretos.</p>';
    el.innerHTML = h;
    USERS.forEach(function(sub){
      var card = document.createElement("div");
      card.className = "team-card";
      var reps = REPORTS.filter(function(r){ return r.owner === sub.username || r.recipient === sub.username; });
      card.innerHTML = "<h3>" + esc(sub.name || sub.username) + (isMaster(sub) ? '<span class="master-tag">ACESSO TOTAL — MESTRE</span>' : '') + '</h3><p class="meta">' + esc(sub.username) + " · " + esc(sub.division || "—") + " · clearance " + sub.clearance + " · visão completa do Mestre</p>"
        + fichaHTML(sub, currentAgent)
        + '<div class="ficha-block"><h4>RELATÓRIOS DESTE AGENTE (' + reps.length + ')</h4><div class="team-reports"></div></div>';
      var list = card.querySelector(".team-reports");
      if(reps.length === 0){
        list.innerHTML = '<p style="color:#8fae94;font-family:var(--mono);font-size:13px;margin:0">Nenhum relatório deste agente nesta sessão.</p>';
      } else {
        reps.forEach(function(rep){
          var b = document.createElement("button");
          b.type = "button";
          b.textContent = rep.classification + " — " + rep.title + " (" + rep.created_at + ")";
          b.addEventListener("click", function(){ setSecureTab("files"); openDocument(rep, false); });
          list.appendChild(b);
        });
      }
      el.appendChild(card);
    });
    return;
  }
  var subs = USERS.filter(function(u){ return u.boss === currentAgent.username; });
  h += '<h2 style="color:#fff;font-family:var(--mono);letter-spacing:.03em;margin:30px 0 4px">Relatórios da Minha Equipe</h2>';
  if(subs.length === 0 && currentAgent.founder){
    h += '<p style="color:#8fae94;line-height:1.7;max-width:820px">O seu vínculo de comando é com o diretor.omega, como Conselho Fundador. A equipe dele aparece abaixo, visível a você pela regra do chefe direto em cadeia.</p>';
  } else if(subs.length === 0){
    h += '<p style="color:#8fae94;line-height:1.7;max-width:760px">Você não é o chefe direto de nenhum agente — por isso não há relatórios de equipe para mostrar. Ter clearance alto não muda isso: comando é vínculo pessoal, não nível. Seus próprios relatórios ficam em Arquivos Secretos e em Enviar Relatório.</p>';
  } else {
    h += '<p style="color:#8fae94;margin:0 0 6px">Você é o chefe direto de ' + subs.length + (subs.length === 1 ? " agente" : " agentes") + ". Abaixo, a ficha e os relatórios de cada um — só você e cada autor veem estes relatórios.</p>";
  }
  el.innerHTML = h;
  subs.forEach(function(sub){
    var card = document.createElement("div");
    card.className = "team-card";
    var reps = REPORTS.filter(function(r){ return r.owner === sub.username; });
    card.innerHTML = "<h3>" + esc(sub.name || sub.username) + '</h3><p class="meta">' + esc(sub.username) + " · " + esc(sub.division || "—") + " · clearance " + sub.clearance + " · seu subordinado direto</p>"
      + fichaHTML(sub, currentAgent)
      + '<div class="ficha-block"><h4>RELATÓRIOS DESTE AGENTE (' + reps.length + ')</h4><div class="team-reports"></div></div>';
    var list = card.querySelector(".team-reports");
    if(reps.length === 0){
      list.innerHTML = '<p style="color:#8fae94;font-family:var(--mono);font-size:13px;margin:0">Nenhum relatório enviado por este agente nesta sessão.</p>';
    } else {
      reps.forEach(function(rep){
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = rep.classification + " — " + rep.title + " (" + rep.created_at + ")";
        b.addEventListener("click", function(){ setSecureTab("files"); openDocument(rep, false); });
        list.appendChild(b);
      });
    }
    el.appendChild(card);
  });
  var overseen = USERS.filter(function(u){ return u.overseer === currentAgent.username; });
  overseen.forEach(function(sub){
    var card = document.createElement("div");
    card.className = "team-card";
    var reps = REPORTS.filter(function(r){ return r.owner === sub.username; });
    card.innerHTML = "<h3>" + esc(sub.name || sub.username) + '</h3><p class="meta">' + esc(sub.username) + " · " + esc(sub.division || "—") + " · clearance " + sub.clearance + " · fora da linha oficial de comando — você é o chefe autorizado a ver esta ficha</p>"
      + fichaHTML(sub, currentAgent)
      + '<div class="ficha-block"><h4>RELATÓRIOS DESTE AGENTE (' + reps.length + ')</h4><div class="team-reports"></div></div>';
    var list = card.querySelector(".team-reports");
    if(reps.length === 0){
      list.innerHTML = '<p style="color:#8fae94;font-family:var(--mono);font-size:13px;margin:0">Nenhum relatório enviado por este agente nesta sessão.</p>';
    } else {
      reps.forEach(function(rep){
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = rep.classification + " — " + rep.title + " (" + rep.created_at + ")";
        b.addEventListener("click", function(){ setSecureTab("files"); openDocument(rep, false); });
        list.appendChild(b);
      });
    }
    el.appendChild(card);
  });
  if(currentAgent.founder){
    var chainTeam = ["diretor.omega", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo", "agente.exemplo"].map(findUser).filter(function(u){ return !!u; });
    var head = document.createElement("h2");
    head.setAttribute("style", "color:#fff;font-family:var(--mono);letter-spacing:.03em;margin:34px 0 4px");
    head.textContent = "Equipe do Diretor Omega — visão do Conselho Fundador";
    el.appendChild(head);
    var intro = document.createElement("p");
    intro.setAttribute("style", "color:#8fae94;margin:0 0 6px;line-height:1.7;max-width:820px");
    intro.textContent = "Como fundador, você é chefe direto do diretor.omega. Pela regra do chefe direto em cadeia, você vê os relatórios dele, os do agente.exemplo e os dos subordinados do beta (alpha, george, harry, naila, vera e rafael), os do Dr. Arthur Vasconcelos, da Helena Moraes e da Dra. Marina Duarte, os do Agente Martin e da equipe dele (caio, lucia e bia), os dos responsáveis tomas e igor, além dos do agente.exemplo, supervisionado pelo diretor.omega.";
    el.appendChild(intro);
    chainTeam.forEach(function(sub){
      var card = document.createElement("div");
      card.className = "team-card";
      var reps = REPORTS.filter(function(r){ return r.owner === sub.username; });
      card.innerHTML = "<h3>" + esc(sub.name || sub.username) + '</h3><p class="meta">' + esc(sub.username) + " · " + esc(sub.division || "—") + " · clearance " + sub.clearance + " · equipe do diretor.omega — visível ao Conselho Fundador em cadeia</p>"
        + fichaHTML(sub, currentAgent)
        + '<div class="ficha-block"><h4>RELATÓRIOS DESTE AGENTE (' + reps.length + ')</h4><div class="team-reports"></div></div>';
      var list = card.querySelector(".team-reports");
      if(reps.length === 0){
        list.innerHTML = '<p style="color:#8fae94;font-family:var(--mono);font-size:13px;margin:0">Nenhum relatório enviado por este agente nesta sessão.</p>';
      } else {
        reps.forEach(function(rep){
          var b = document.createElement("button");
          b.type = "button";
          b.textContent = rep.classification + " — " + rep.title + " (" + rep.created_at + ")";
          b.addEventListener("click", function(){ setSecureTab("files"); openDocument(rep, false); });
          list.appendChild(b);
        });
      }
      el.appendChild(card);
    });
  }
}

/* ---------- Modelos em branco para novos agentes ---------- */
function renderAgentTemplates(){
  var grid = document.getElementById("templateGrid");
  if(!grid || grid.dataset.done) return;
  grid.dataset.done = "1";
  var loyaltyOpts = '<option value="">A definir</option><option value="ao projeto">Ao projeto</option><option value="ao Félix">Ao Félix</option><option value="a si mesmo">A si mesmo</option>';
  var clearanceOpts = "";
  for(var c = 1; c <= 7; c++){ clearanceOpts += '<option value="' + c + '"' + (c === 3 ? " selected" : "") + '>' + c + '</option>'; }
  var html = "";
  for(var n = 1; n <= 3; n++){
    html += '<article class="template-card" data-template-card="' + n + '"><h3>Agente novo ' + n + ' — nome a definir</h3>'
      + '<p class="tpl-sub">Slot em branco. Nenhum nome, login ou lore foi inventado aqui: tudo neste modelo é preenchido por você.</p>'
      + '<div class="agent-form">'
      + '<label>Nome</label><input type="text" class="tpl-name" placeholder="Nome a definir" autocomplete="off" />'
      + '<label>Usuário</label><input type="text" class="tpl-user" placeholder="ex.: agente.exemplo" autocomplete="off" />'
      + '<label>Senha</label><input type="password" class="tpl-pass" placeholder="Senha do perfil" autocomplete="new-password" />'
      + '<label>Clearance</label><select class="tpl-clearance">' + clearanceOpts + '</select>'
      + '<label>Código pessoal</label><input type="text" class="tpl-code" placeholder="ex.: X-0000" autocomplete="off" />'
      + '<label>Divisão</label><input type="text" class="tpl-division" placeholder="Divisão a definir" autocomplete="off" />'
      + '<label>Superior direto</label><input type="text" class="tpl-boss" placeholder="Usuário do superior direto (ou deixe vazio)" autocomplete="off" />'
      + '<label>Segredo</label><input type="text" class="tpl-secret" placeholder="O que este agente esconde?" autocomplete="off" />'
      + '<label>Lealdade</label><select class="tpl-loyalty">' + loyaltyOpts + '</select>'
      + '<button type="button" class="primary" data-template-btn="' + n + '">CRIAR A PARTIR DESTE MODELO</button>'
      + '</div></article>';
  }
  grid.innerHTML = html;
  grid.querySelectorAll("[data-template-btn]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var card = grid.querySelector('[data-template-card="' + btn.getAttribute("data-template-btn") + '"]');
      if(!card) return;
      function val(sel){ var el = card.querySelector(sel); return el ? el.value.trim() : ""; }
      function setVal(id, v){ var el = document.getElementById(id); if(el && v) el.value = v; }
      setVal("naUser", val(".tpl-user"));
      setVal("naPass", val(".tpl-pass"));
      setVal("naName", val(".tpl-name"));
      setVal("naDivision", val(".tpl-division"));
      setVal("naCode", val(".tpl-code"));
      setVal("naSecret", val(".tpl-secret"));
      var cl = card.querySelector(".tpl-clearance"); if(cl) document.getElementById("naClearance").value = cl.value;
      var loy = card.querySelector(".tpl-loyalty"); if(loy) document.getElementById("naLoyalty").value = loy.value;
      var bossVal = val(".tpl-boss");
      var bossSel = document.getElementById("naBoss");
      if(bossSel && bossVal){
        for(var i = 0; i < bossSel.options.length; i++){ if(bossSel.options[i].value === bossVal){ bossSel.value = bossVal; break; } }
      }
      var msg = document.getElementById("addAgentMsg");
      if(msg){ msg.classList.remove("hidden", "err"); msg.classList.add("ok"); msg.textContent = "Modelo " + btn.getAttribute("data-template-btn") + " carregado no formulário acima. Confira os campos, informe a Senha Mestra e toque em CRIAR AGENTE."; }
      var form = document.getElementById("addAgentForm");
      if(form) form.scrollIntoView({ behavior: "smooth", block: "start" });
      var first = document.getElementById("naUser"); if(first) first.focus({ preventScroll: true });
    });
  });
}
renderAgentTemplates();
