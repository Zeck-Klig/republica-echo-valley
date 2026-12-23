/* ================= EXPANSÃO v28 ================= */
/* ---------- 1) Rádio Voz da Cidade compacta no portal normal ----------
   Recolhida por padrão (só o botão "♪ Voz da Cidade — ouvir rádio"). Ao abrir,
   vira um cartão pequeno flutuante no canto inferior direito — não ocupa a tela
   inteira e não empurra o conteúdo — e pode ser recolhida a qualquer momento
   pelo botão "✕ Recolher". Na sessão secreta vale a regra da Central:
   body.secure-radio-off continua escondendo player e botão. */
var evRadioOpen = false;
function evSetRadioOpen(open){
  evRadioOpen = !!open;
  document.body.classList.toggle("radio-collapsed", !evRadioOpen);
  var fab = document.getElementById("radioFab");
  if(fab) fab.setAttribute("aria-expanded", evRadioOpen ? "true" : "false");
}
(function(){
  document.body.classList.add("radio-collapsed");
  if(!document.getElementById("radioFab")){
    var fab = document.createElement("button");
    fab.type = "button"; fab.id = "radioFab";
    fab.textContent = "♪ Voz da Cidade — ouvir rádio";
    fab.setAttribute("aria-expanded", "false");
    fab.setAttribute("aria-controls", "radioPlayer");
    fab.setAttribute("aria-label", "Ouvir a rádio Voz da Cidade, 101,7 FM");
    fab.addEventListener("click", function(){ evSetRadioOpen(true); });
    document.body.appendChild(fab);
  }
  var bar = document.querySelector(".radio-bar");
  if(bar && !document.getElementById("radioCloseBtn")){
    var cb = document.createElement("button");
    cb.type = "button"; cb.id = "radioCloseBtn"; cb.className = "radio-close";
    cb.textContent = "✕ Recolher";
    cb.setAttribute("aria-label", "Recolher a rádio Voz da Cidade");
    cb.addEventListener("click", function(){ evSetRadioOpen(false); });
    bar.appendChild(cb);
  }
  var nav = document.getElementById("radioNavBtn");
  if(nav) nav.addEventListener("click", function(){ evSetRadioOpen(true); });
  document.addEventListener("click", function(e){
    var s = e.target && e.target.closest ? e.target.closest("[data-saga-radio]") : null;
    if(s) evSetRadioOpen(true);
  });
  var st = document.getElementById("secureRadioToggle");
  if(st) st.addEventListener("click", function(){ if(evRadioSecureVisible) evSetRadioOpen(true); });
})();

/* ---------- 2) Conta morador do mestre: perfis clicáveis dos moradores/players ----------
   A mesma visão de Moradores & Fichas da Central, dentro da Área do Cidadão do
   REMOVIDO (conta morador): grade de perfis com tipo, classe e saldo ativo;
   clicar abre os dados da conta — dados comuns, saldo e extrato — e, nos
   players, a ficha completa com inventário e a Área do Mestre, tudo editável
   pela conta de morador, sem entrar na Central de agente. */
var evCitDetail = null, evCitEditing = null, evCitViewing = null;
function evCitIsMaster(){
  return !!(typeof currentCitizen !== "undefined" && currentCitizen && (currentCitizen.username === "REMOVIDO" || currentCitizen.accountType === "master"));
}
function evCitResRender(){
  var root = document.getElementById("citResRoot");
  if(!root) return;
  if(!evCitIsMaster()){ root.innerHTML = ""; return; }
  var cards = CITIZENS.map(function(c){
    var ficha = whgFichaOf(c.username);
    var classe = (c.accountType === "player" && ficha && ficha.classe && WHG_CLASSES[ficha.classe]) ? WHG_CLASSES[ficha.classe].nome : null;
    var saldo = bankIsMaster(c.username) ? "∞" : fmtBRL(bankBalance(c.username));
    return '<button type="button" class="profile-card' + (evCitDetail === c.username ? " sel" : "") + '" data-cp-open="' + escA(c.username) + '">'
      + '<span class="profile-avatar">' + esc(resInitials(c.name)) + "</span>"
      + '<span class="profile-name">' + esc(c.name) + "</span>"
      + resTypeBadge(c)
      + '<span class="profile-meta">' + esc(c.username) + "</span>"
      + (c.accountType === "player"
          ? '<span class="profile-meta">' + (classe ? "Classe: " + esc(classe) : "Classe ainda não escolhida") + "</span>"
          : "")
      + '<span class="profile-saldo">Saldo ativo: <strong>' + saldo + "</strong></span>"
      + "</button>";
  }).join("");
  root.innerHTML = '<div class="profile-grid">' + cards + "</div>"
    + '<div id="citResDetailSlot"></div><div id="citResFormSlot"></div><div id="citResFichaSlot"></div>';
  if(evCitDetail) evCitResDetailRender();
  if(evCitEditing) evCitResFormRender();
  if(evCitViewing) evCitResFichaRender();
}
function evCitResDetailRender(){
  var slot = document.getElementById("citResDetailSlot");
  if(!slot) return;
  var c = findCitizen(evCitDetail);
  if(!c){ evCitDetail = null; slot.innerHTML = ""; return; }
  var L = evLifeOf(c);
  var saldo = bankIsMaster(c.username) ? "∞ — conta mestre" : fmtBRL(bankBalance(c.username));
  var s = bankStore();
  var txs = s.tx.filter(function(t){ return t.from === c.username || t.to === c.username; }).slice(-6).reverse();
  var ficha = whgFichaOf(c.username);
  var invTxt = "";
  if(c.accountType === "player"){
    var classeTxt = (ficha && ficha.classe && WHG_CLASSES[ficha.classe]) ? WHG_CLASSES[ficha.classe].nome : "classe ainda não escolhida";
    var invCount = (ficha && ficha.inventario) ? ficha.inventario.length : null;
    invTxt = '<p><strong>Ficha de personagem:</strong> ' + esc(classeTxt) + (ficha && ficha.updated ? " · atualizada em " + esc(ficha.updated) : "")
      + '<br /><strong>Inventário:</strong> ' + (invCount != null ? invCount + " item(ns) cadastrado(s) — a lista completa aparece na ficha, abaixo." : "itens iniciais da classe — a lista completa aparece na ficha, abaixo.") + "</p>";
  }
  slot.innerHTML = '<div class="profile-detail">'
    + '<div class="profile-detail-head"><h3>' + esc(c.name) + "</h3>" + resTypeBadge(c) + '<span class="sp"></span><button type="button" class="btn btn-ghost" data-cp-close-detail>Fechar perfil</button></div>'
    + '<div class="info-grid">'
    + infoItem("Usuário (login)", c.username)
    + infoItem("Saldo ativo (Banco do Vale)", saldo)
    + infoItem("Profissão", L.profissao || "—")
    + infoItem("Local de trabalho", L.trabalho || "—")
    + infoItem("Endereço", c.address.street + ", " + c.address.number + " — " + c.address.district)
    + infoItem("E-mail", c.email || "—")
    + infoItem("Telefone", c.phone || "—")
    + infoItem("CPF", c.cpf || "—")
    + "</div>"
    + invTxt
    + "<h4>Extrato recente — Banco do Vale</h4>"
    + (txs.length ? txs.map(function(t){ return bankTxHTML(t, c.username); }).join("") : "<p>Nenhuma movimentação no Banco do Vale ainda.</p>")
    + '<div class="res-actions">'
    + '<button type="button" data-cp-edit="' + escA(c.username) + '">Editar dados do morador</button>'
    + (c.accountType === "player" ? '<button type="button" data-cp-ficha="' + escA(c.username) + '">Ver ficha e inventário</button>' : "")
    + '<button type="button" class="danger" data-cp-del="' + escA(c.username) + '">Excluir morador</button>'
    + "</div></div>";
  slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function evCitResFormRender(){
  var slot = document.getElementById("citResFormSlot");
  if(!slot) return;
  var isNew = evCitEditing === "new";
  var c = isNew ? null : findCitizen(evCitEditing);
  if(!isNew && !c){ evCitEditing = null; return; }
  var L = c ? evLifeOf(c) : { profissao: "", trabalho: "", renda: "", rotina: [] };
  var docs = c ? (c.documents || []).map(function(d){ return d.name + " | " + d.detail + " | " + d.status; }).join("\n") : "";
  var fam = c ? (c.family || []).map(function(f){ return f.who + " | " + f.name + (f.note ? " | " + f.note : ""); }).join("\n") : "";
  var h = '<div class="doc-paper doc-paper--mini res-form-paper"><header class="doc-letterhead"><div class="doc-seal">' + docSealSVG() + '</div>'
    + '<div class="doc-org"><p class="doc-org-name">REPÚBLICA DE ECHO VALLEY</p><p class="doc-org-sub">Prefeitura Municipal · Cadastro de Moradores</p><p class="doc-org-lines">' + (isNew ? "Novo morador NPC" : "Editar morador") + ' · Gestão do mestre (conta de morador)</p></div>'
    + '<div class="doc-stamp" style="color:#1d5c39">CADASTRO<small>MORADOR</small></div></header>'
    + '<h3 class="doc-title" style="font-size:21px">' + (isNew ? "Cadastrar novo morador NPC" : "Editar — " + esc(c.name)) + '</h3>'
    + '<form id="citNpcForm"><div class="ficha-grid">'
    + resFormField("cnUser", "Usuário (login)", isNew ? "" : c.username)
    + resFormField("cnPass", isNew ? "Senha do morador" : "Nova senha (em branco mantém a atual)", "", { type: "password" })
    + '<div class="ficha-field"><label for="cnType">Tipo de cadastro</label><select id="cnType">'
    + '<option value="comum"' + ((isNew ? "npc" : evCitizenType(c)) === "comum" ? " selected" : "") + '>Morador comum</option>'
    + '<option value="player"' + ((isNew ? "npc" : evCitizenType(c)) === "player" ? " selected" : "") + '>Moradores - Players</option>'
    + '<option value="npc"' + ((isNew ? "npc" : evCitizenType(c)) === "npc" ? " selected" : "") + '>NPC</option></select></div>'
    + resFormField("cnName", "Nome completo", isNew ? "" : c.name)
    + resFormField("cnAge", "Idade", isNew ? "" : c.age, { type: "number" })
    + resFormField("cnCpf", "CPF", isNew ? "" : c.cpf)
    + resFormField("cnRg", "RG", isNew ? "" : (c.rg || ""))
    + resFormField("cnBirth", "Data de nascimento", isNew ? "" : c.birth)
    + resFormField("cnPhone", "Telefone", isNew ? "" : (c.phone || ""))
    + resFormField("cnEmail", "E-mail", isNew ? "" : c.email)
    + resFormField("cnJob", "Profissão", L.profissao === "Não informado no cadastro" ? "" : L.profissao)
    + resFormField("cnWork", "Local de trabalho", L.trabalho === "—" ? "" : L.trabalho)
    + resFormField("cnIncome", "Renda declarada", L.renda === "Não declarada" ? "" : L.renda)
    + resFormField("cnRoutine", "Rotina (uma atividade por linha)", (L.rotina || []).join("\n"), { area: 1, rows: 4, full: 1 })
    + resFormField("cnStreet", "Rua / Avenida", isNew ? "" : c.address.street)
    + resFormField("cnNumber", "Número", isNew ? "" : c.address.number)
    + resFormField("cnDistrict", "Bairro", isNew ? "" : c.address.district)
    + resFormField("cnCep", "CEP", isNew ? "" : c.address.cep)
    + resFormField("cnArea", "Casa — metragem (m²)", isNew ? "72" : c.house.area, { type: "number" })
    + resFormField("cnBed", "Casa — quartos", isNew ? "2" : c.house.bedrooms, { type: "number" })
    + resFormField("cnBath", "Casa — banheiros", isNew ? "1" : c.house.bathrooms, { type: "number" })
    + resFormField("cnExtras", "Casa — áreas externas / extras (separar por vírgula)", isNew ? "" : (c.house.extras || []).join(", "))
    + resFormField("cnDocs", "Documentos (um por linha: Nome | detalhe | status)", docs, { area: 1, rows: 4, full: 1 })
    + resFormField("cnFam", "Família (um por linha: Vínculo | Nome | nota opcional)", fam, { area: 1, rows: 3, full: 1 })
    + resFormField("cnVehType", "Veículo — tipo", isNew ? "Nenhum" : c.vehicle.type)
    + resFormField("cnVehDetail", "Veículo — detalhe", isNew ? "Sem veículo registrado" : c.vehicle.detail)
    + "</div>"
    + '<div class="ficha-actions"><button type="submit" class="primary">' + (isNew ? "CADASTRAR NPC" : "SALVAR ALTERAÇÕES") + '</button>'
    + '<button type="button" class="btn btn-ghost" data-cp-cancel>Cancelar</button>'
    + '<span class="ficha-msg" data-cp-msg role="status" aria-live="polite"></span></div></form></div>';
  slot.innerHTML = h;
  slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function evCitResFichaRender(){
  var slot = document.getElementById("citResFichaSlot");
  if(!slot) return;
  var c = findCitizen(evCitViewing);
  if(!c){ evCitViewing = null; return; }
  var ficha = whgFichaOf(c.username) || { classe: "", vals: {}, master: {} };
  if(ficha.classe && WHG_CLASSES[ficha.classe] && !ficha.inventario){ ficha.inventario = invSeedFor(ficha); whgSaveFicha(c.username, ficha); }
  var head = '<div class="doc-paper ficha-paper" style="margin-top:18px">' + whgHeadHTML("FICHA DO PLAYER", "VISÃO DO MESTRE")
    + '<h3 class="doc-title" style="font-size:22px">Ficha de ' + esc(c.name) + '</h3>'
    + '<table class="doc-meta"><tbody>'
    + "<tr><th>Morador</th><td>" + esc(c.name) + " · login " + esc(c.username) + "</td></tr>"
    + "<tr><th>Classe atual</th><td>" + (ficha.classe && WHG_CLASSES[ficha.classe] ? esc(WHG_CLASSES[ficha.classe].nome) : "Ainda não escolhida pelo player") + "</td></tr>"
    + (ficha.updated ? "<tr><th>Última atualização do player</th><td>" + esc(ficha.updated) + "</td></tr>" : "")
    + "</tbody></table>";
  var classForm = '<form id="citClassForm" style="margin-top:16px"><div class="ficha-grid"><div class="ficha-field"><label for="citClassSel">Alterar classe (somente o mestre pode)</label>'
    + '<select id="citClassSel">' + WHG_CLASS_ORDER.map(function(k){ return '<option value="' + k + '"' + (ficha.classe === k ? " selected" : "") + ">" + esc(WHG_CLASSES[k].nome) + "</option>"; }).join("") + "</select></div></div>"
    + '<div class="ficha-actions"><button type="submit" class="btn btn-ghost">ALTERAR CLASSE</button><span class="ficha-msg" data-cp-classmsg role="status" aria-live="polite"></span></div></form>';
  var body = "";
  if(ficha.classe && WHG_CLASSES[ficha.classe]){
    var cls = WHG_CLASSES[ficha.classe];
    body = '<p class="ficha-quote">“' + esc(cls.frase) + '”</p>' + whgIntroHTML(cls)
      + '<form id="citFichaForm">'
      + cls.sections.map(function(s){ return whgSectionHTML(s, ficha, "edit"); }).join("")
      + '<div class="ficha-actions"><button type="submit" class="primary">SALVAR FICHA DO PLAYER</button>'
      + '<span class="ficha-updated">Como mestre, você pode corrigir e completar qualquer campo da ficha — o player vê as alterações na ficha dele.</span>'
      + '<span class="ficha-msg" data-cp-fichamsg role="status" aria-live="polite"></span></div></form>';
  } else {
    body = '<div class="doc-body"><p>O player ainda não escolheu a classe. Quando escolher, a ficha completa aparece aqui — junto da Área do Mestre abaixo.</p></div>';
  }
  var masterFields = WHG_MASTER_COMMON.concat((ficha.classe && WHG_CLASSES[ficha.classe]) ? WHG_CLASSES[ficha.classe].masterExtra : []);
  var mvals = ficha.master || {};
  var mgrid = masterFields.map(function(it){ return whgMasterFieldHTML(it, mvals); }).join("");
  var master = '<form id="citMasterForm"><div class="master-zone"><h3>ÁREA DO MESTRE — NÃO ENTREGAR AO JOGADOR</h3>'
    + "<p>Campos ocultos da ficha: só você (REMOVIDO) vê e edita esta área. O player nunca tem acesso a ela.</p>"
    + '<div class="ficha-grid">' + mgrid + "</div>"
    + '<div class="ficha-actions"><button type="submit" class="primary">SALVAR ÁREA DO MESTRE</button>'
    + '<span class="ficha-updated">' + (ficha.masterUpdated ? "Área do Mestre atualizada em: " + esc(ficha.masterUpdated) : "") + '</span>'
    + '<span class="ficha-msg" data-cp-mastermsg role="status" aria-live="polite"></span></div></div></form>';
  var inv = (ficha.classe && WHG_CLASSES[ficha.classe]) ? invBlockHTML(ficha, c.username, true) : "";
  slot.innerHTML = head + classForm + body + master + inv
    + '<div class="ficha-actions"><button type="button" class="btn btn-ghost" data-cp-closeficha>Fechar ficha</button></div></div>';
  slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
var _evMasterCitV28 = evMasterCitizenView;
evMasterCitizenView = function(c){
  _evMasterCitV28(c);
  var pane = document.getElementById("citizenPaneDados");
  if(!pane) return;
  var sec = document.createElement("div");
  sec.className = "cit-profiles-sec";
  sec.innerHTML = "<h2>Moradores e Players — perfis</h2>"
    + '<p class="cit-profiles-sub">A mesma visão de Moradores &amp; Fichas da Central, sem sair da sua conta de morador: toque em um perfil para abrir os dados daquela conta — tipo, classe, <strong>saldo ativo</strong> e extrato — e, nos moradores-players, a <strong>ficha completa com inventário</strong> e a Área do Mestre da ficha. Dá para editar os dados de qualquer morador por aqui.</p>'
    + '<div class="res-actions" style="margin:4px 0 6px"><button type="button" data-cp-new style="background:#1d5c39;color:#fff;border-color:#1d5c39">+ Cadastrar novo morador NPC</button></div>'
    + '<div id="citResRoot"></div>';
  pane.appendChild(sec);
  evCitResRender();
};
document.addEventListener("click", function(e){
  if(!e.target || !e.target.closest) return;
  var op = e.target.closest("[data-cp-open]");
  if(op){ evCitDetail = op.getAttribute("data-cp-open"); evCitViewing = null; evCitResRender(); return; }
  var cd = e.target.closest("[data-cp-close-detail]");
  if(cd){ evCitDetail = null; evCitResRender(); return; }
  var nb = e.target.closest("[data-cp-new]");
  if(nb){ evCitEditing = "new"; evCitViewing = null; evCitResRender(); return; }
  var eb = e.target.closest("[data-cp-edit]");
  if(eb){ evCitEditing = eb.getAttribute("data-cp-edit"); evCitViewing = null; evCitResRender(); return; }
  var cb = e.target.closest("[data-cp-cancel]");
  if(cb){ evCitEditing = null; evCitResRender(); return; }
  var fb = e.target.closest("[data-cp-ficha]");
  if(fb){ evCitViewing = fb.getAttribute("data-cp-ficha"); evCitEditing = null; evCitResRender(); return; }
  var cf = e.target.closest("[data-cp-closeficha]");
  if(cf){ evCitViewing = null; evCitResRender(); return; }
  var db = e.target.closest("[data-cp-del]");
  if(db){
    if(db.getAttribute("data-confirm") === "1"){
      var u = db.getAttribute("data-cp-del");
      for(var i = CITIZENS.length - 1; i >= 0; i--) if(CITIZENS[i].username === u) CITIZENS.splice(i, 1);
      delete EV_KNOWN_CITIZENS[u];
      if(EV_BUILTIN_CITIZENS.indexOf(u) >= 0){
        var del = evGet("citizens_deleted", []);
        if(del.indexOf(u) < 0){ del.push(u); evSet("citizens_deleted", del); }
        var edits = evGet("citizens_edits", {}); delete edits[u]; evSet("citizens_edits", edits);
      } else evSaveExtraCitizens();
      if(evCitEditing === u) evCitEditing = null;
      if(evCitViewing === u) evCitViewing = null;
      if(evCitDetail === u) evCitDetail = null;
      if(currentCitizen && currentCitizen.username === u){ citizenLogout(); return; }
      evCitResRender();
    } else { db.setAttribute("data-confirm", "1"); db.textContent = "Confirmar exclusão?"; }
    return;
  }
  var inCit = e.target.closest("#citResRoot");
  if(inCit){
    var h3 = e.target.closest(".ficha-sec > h3");
    if(h3){ h3.parentNode.classList.toggle("collapsed"); return; }
    if(e.target.closest("[data-inv-add]") || e.target.closest("[data-inv-del]")) evCitResRender();
  }
});
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("#citNpcForm") : null;
  if(f){
    e.preventDefault();
    function v(id){ var el = document.getElementById(id); return el ? el.value.trim() : ""; }
    var isNew = evCitEditing === "new";
    var msg = f.querySelector("[data-cp-msg]");
    var username = v("cnUser");
    if(!username || !v("cnName")){ if(msg){ msg.textContent = "Informe ao menos o usuário (login) e o nome completo."; msg.className = "ficha-msg err"; } return; }
    if(username !== evCitEditing && findCitizen(username)){ if(msg){ msg.textContent = "Já existe um morador com esse usuário."; msg.className = "ficha-msg err"; } return; }
    var numDigits = (v("cnNumber") || "000").replace(/\D/g, "").padStart(3, "0").slice(-3);
    var data = {
      name: v("cnName"), age: parseInt(v("cnAge"), 10) || 0, cpf: v("cnCpf") || "Não informado", birth: v("cnBirth") || "Não informada",
      phone: v("cnPhone") || "Não informado", email: v("cnEmail") || "",
      rg: v("cnRg"),
      address: { street: v("cnStreet"), number: v("cnNumber"), district: v("cnDistrict"), cep: v("cnCep") },
      house: { area: parseInt(v("cnArea"), 10) || 72, bedrooms: parseInt(v("cnBed"), 10) || 0, bathrooms: parseInt(v("cnBath"), 10) || 0, extras: v("cnExtras") ? v("cnExtras").split(",").map(function(x){ return x.trim(); }).filter(Boolean) : [] },
      documents: resParseLines(v("cnDocs"), "doc"),
      family: resParseLines(v("cnFam"), "fam"),
      vehicle: { type: v("cnVehType") || "Nenhum", detail: v("cnVehDetail") || "" },
      lifeData: { profissao: v("cnJob"), trabalho: v("cnWork"), renda: v("cnIncome"), rotina: evLines(v("cnRoutine")) }
    };
    var c;
    if(isNew){
      c = { username: username, password: v("cnPass") || "REMOVIDO", accountType: v("cnType") || "npc",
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
      c = findCitizen(evCitEditing);
      if(!c) return;
      for(var k2 in data) c[k2] = data[k2];
      var np = v("cnPass");
      if(np) c.password = np;
      var tp = v("cnType");
      if(tp) c.accountType = tp;
      if(username !== evCitEditing){
        var oldU = evCitEditing;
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
        if(evCitDetail === oldU) evCitDetail = username;
      }
      evSaveCitizenRecord(c);
    }
    evCitEditing = null;
    evCitDetail = username;
    if(currentCitizen && currentCitizen.username === username) renderCitizenPanel();
    else evCitResRender();
    return;
  }
  var cf2 = e.target && e.target.closest ? e.target.closest("#citClassForm") : null;
  if(cf2){
    e.preventDefault();
    if(!evCitViewing) return;
    var fc = whgFichaOf(evCitViewing) || { vals: {}, master: {} };
    fc.classe = document.getElementById("citClassSel").value;
    fc.masterUpdated = whgStampNow();
    whgSaveFicha(evCitViewing, fc);
    evCitResRender();
    var mc = document.querySelector("#citResFichaSlot [data-cp-classmsg]");
    if(mc){ mc.textContent = "Classe alterada e salva."; mc.className = "ficha-msg ok"; }
    return;
  }
  var ff2 = e.target && e.target.closest ? e.target.closest("#citFichaForm") : null;
  if(ff2){
    e.preventDefault();
    if(!evCitViewing) return;
    var ff = whgFichaOf(evCitViewing) || { vals: {}, master: {} };
    whgCollectFicha(ff2, ff);
    ff.updated = whgStampNow();
    whgSaveFicha(evCitViewing, ff);
    evCitResRender();
    var mf2 = document.querySelector("#citResFichaSlot [data-cp-fichamsg]");
    if(mf2){ mf2.textContent = "Ficha salva."; mf2.className = "ficha-msg ok"; }
    return;
  }
  var mf3 = e.target && e.target.closest ? e.target.closest("#citMasterForm") : null;
  if(mf3){
    e.preventDefault();
    if(!evCitViewing) return;
    var fm = whgFichaOf(evCitViewing) || { vals: {}, master: {} };
    fm.master = fm.master || {};
    mf3.querySelectorAll("[data-mf]").forEach(function(el){ fm.master[el.getAttribute("data-mf")] = el.value; });
    fm.masterUpdated = whgStampNow();
    whgSaveFicha(evCitViewing, fm);
    evCitResRender();
    var mm = document.querySelector("#citResFichaSlot [data-cp-mastermsg]");
    if(mm){ mm.textContent = "Área do Mestre salva."; mm.className = "ficha-msg ok"; }
  }
});
