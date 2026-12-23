/* ================= EXPANSÃO v25 — EDIÇÃO TOTAL DE DADOS + RECUPERAÇÃO DE SENHA COM CHAVE MESTRA ================= */
var EV_MASTER_KEY = "REMOVIDO";

/* ---------- Senhas de agentes alteradas: aplicar ao carregar e persistir ---------- */
function evPersistAgentPw(u){
  if(!u) return;
  var ov = evGet("agent_pw", {});
  ov[u.username] = u.password;
  evSet("agent_pw", ov);
  if(typeof EV_BUILTIN_USERS === "number"){
    try{ evSet("agents", USERS.slice(EV_BUILTIN_USERS)); }catch(e){}
  }
}
(function(){
  var ov = evGet("agent_pw", {});
  if(USERS && USERS.length) USERS.forEach(function(u){ if(ov[u.username]) u.password = ov[u.username]; });
})();

/* ---------- Recuperação de senha com chave mestra (todas as telas de login) ---------- */
function pwRecOpen(){
  var ov = document.getElementById("pwRecOverlay");
  if(!ov) return;
  document.getElementById("pwRecErr").textContent = "";
  document.getElementById("pwRecOk").classList.add("hidden");
  ["recUser", "recMaster", "recNew", "recConfirm"].forEach(function(id){ var el = document.getElementById(id); if(el) el.value = ""; });
  ov.classList.remove("hidden");
  setTimeout(function(){ var i = document.getElementById("recUser"); if(i) i.focus(); }, 30);
}
function pwRecClose(){
  var ov = document.getElementById("pwRecOverlay");
  if(ov) ov.classList.add("hidden");
}
document.addEventListener("click", function(e){
  if(!e.target || !e.target.closest) return;
  if(e.target.closest("[data-pw-recover]")){ pwRecOpen(); return; }
  if(e.target.closest("[data-pw-rec-close]")){ pwRecClose(); return; }
  var ov = document.getElementById("pwRecOverlay");
  if(ov && e.target === ov) pwRecClose();
});
document.addEventListener("keydown", function(e){
  var ov = document.getElementById("pwRecOverlay");
  if(e.key === "Escape" && ov && !ov.classList.contains("hidden")) pwRecClose();
});
(function(){
  var form = document.getElementById("pwRecForm");
  if(!form) return;
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var err = document.getElementById("pwRecErr");
    var ok = document.getElementById("pwRecOk");
    err.textContent = "";
    ok.classList.add("hidden");
    var u = document.getElementById("recUser").value.trim();
    var mk = document.getElementById("recMaster").value;
    var np = document.getElementById("recNew").value;
    var cf = document.getElementById("recConfirm").value;
    if(mk !== EV_MASTER_KEY){ err.textContent = "chave mestra incorreta"; return; }
    if(!u){ err.textContent = "Informe o login/usuário da conta."; return; }
    if(!np || np.length < 4){ err.textContent = "A nova senha precisa de ao menos 4 caracteres."; return; }
    if(np !== cf){ err.textContent = "A confirmação não confere com a nova senha."; return; }
    var ag = null;
    for(var i = 0; i < USERS.length; i++){ if(USERS[i].username === u){ ag = USERS[i]; break; } }
    if(ag){
      ag.password = np;
      evPersistAgentPw(ag);
      ok.classList.remove("hidden");
      document.getElementById("recMaster").value = "";
      document.getElementById("recNew").value = "";
      document.getElementById("recConfirm").value = "";
      return;
    }
    var ct = (typeof findCitizen === "function") ? findCitizen(u) : null;
    if(ct){
      ct.password = np;
      evSaveCitizenRecord(ct);
      ok.classList.remove("hidden");
      document.getElementById("recMaster").value = "";
      document.getElementById("recNew").value = "";
      document.getElementById("recConfirm").value = "";
      return;
    }
    err.textContent = "Usuário não encontrado. Confira o login e tente de novo.";
  });
})();

/* ---------- Morador logado: editar TODOS os próprios dados + a própria senha ---------- */
var evSelfMsg = "";
function mdField(id, label, value, opts){
  opts = opts || {};
  var input;
  if(opts.area) input = '<textarea id="' + id + '" rows="' + (opts.rows || 3) + '">' + esc(value || "") + "</textarea>";
  else input = '<input type="' + (opts.type || "text") + '" id="' + id + '" value="' + escA(value || "") + '" />';
  return '<div class="ficha-field' + (opts.full ? " full" : "") + '"><label for="' + id + '">' + esc(label) + "</label>" + input + "</div>";
}
function evSelfEditHTML(c){
  var L = evLifeOf(c);
  var docs = (c.documents || []).map(function(d){ return d.name + " | " + d.detail + " | " + d.status; }).join("\n");
  var fam = (c.family || []).map(function(f){ return f.who + " | " + f.name + (f.note ? " | " + f.note : ""); }).join("\n");
  return '<form id="meusDadosForm">'
    + '<p class="md-sec">Dados pessoais</p><div class="ficha-grid">'
    + mdField("mdName", "Nome completo", c.name)
    + mdField("mdAge", "Idade", c.age, { type: "number" })
    + mdField("mdBirth", "Data de nascimento", c.birth)
    + mdField("mdCpf", "CPF", c.cpf)
    + mdField("mdRg", "RG", c.rg || "")
    + mdField("mdPhone", "Telefone", c.phone || "")
    + mdField("mdEmail", "E-mail", c.email)
    + mdField("mdMae", "Nome da mãe", c.mae || "")
    + "</div>"
    + '<p class="md-sec">Documentos</p><div class="ficha-grid">'
    + mdField("mdCnh", "CNH", c.cnh || "")
    + mdField("mdTitulo", "Título de Eleitor", c.titulo || "")
    + mdField("mdNis", "NIS / PIS", c.nis || "")
    + mdField("mdCtps", "Carteira de Trabalho (CTPS)", c.ctps || "")
    + mdField("mdDocs", "Meus documentos (um por linha: Nome | detalhe | status)", docs, { area: 1, rows: 4, full: 1 })
    + "</div>"
    + '<p class="md-sec">Trabalho e rotina</p><div class="ficha-grid">'
    + mdField("mdJob", "Profissão", L.profissao || "")
    + mdField("mdWork", "Local de trabalho", L.trabalho || "")
    + mdField("mdIncome", "Renda mensal", L.renda || "")
    + mdField("mdRoutine", "Rotina (uma atividade por linha)", (L.rotina || []).join("\n"), { area: 1, rows: 4, full: 1 })
    + "</div>"
    + '<p class="md-sec">Endereço e casa</p><div class="ficha-grid">'
    + mdField("mdStreet", "Rua / Avenida", c.address.street)
    + mdField("mdNumber", "Número", c.address.number)
    + mdField("mdDistrict", "Bairro", c.address.district)
    + mdField("mdCep", "CEP", c.address.cep)
    + mdField("mdArea", "Casa — metragem (m²)", c.house.area, { type: "number" })
    + mdField("mdBed", "Casa — quartos", c.house.bedrooms, { type: "number" })
    + mdField("mdBath", "Casa — banheiros", c.house.bathrooms, { type: "number" })
    + mdField("mdExtras", "Casa — áreas externas / extras (separar por vírgula)", (c.house.extras || []).join(", "))
    + "</div>"
    + '<p class="md-sec">Família e veículo</p><div class="ficha-grid">'
    + mdField("mdFam", "Família (um por linha: Vínculo | Nome | nota opcional)", fam, { area: 1, rows: 3, full: 1 })
    + mdField("mdVehType", "Veículo — tipo", c.vehicle.type)
    + mdField("mdVehDetail", "Veículo — detalhe", c.vehicle.detail)
    + "</div>"
    + '<p class="md-sec">Alterar minha senha</p><div class="ficha-grid">'
    + mdField("mdPassNew", "Nova senha (em branco mantém a atual)", "", { type: "password" })
    + mdField("mdPassConfirm", "Confirmar nova senha", "", { type: "password" })
    + "</div>"
    + '<div class="ficha-actions"><button type="submit" class="primary">SALVAR MEUS DADOS</button>'
    + '<span class="ficha-msg" data-md-msg role="status" aria-live="polite"></span></div>'
    + '<p style="color:#7a7460;font-size:13px;line-height:1.6;margin:12px 0 0">Suas alterações ficam salvas neste aparelho e valem em todo o portal. A senha atual nunca é exibida.</p>'
    + "</form>";
}
var _renderCitV25 = renderCitizenPanel;
renderCitizenPanel = function(){
  _renderCitV25();
  var c = currentCitizen;
  if(!c) return;
  var pane = document.getElementById("citizenPaneDados");
  if(!pane) return;
  var L = evLifeOf(c);
  var grid = pane.querySelector(".info-grid");
  if(grid && L){
    grid.innerHTML += infoItem("Profissão", L.profissao || "Não informado")
      + infoItem("Local de trabalho", L.trabalho || "—")
      + infoItem("Renda declarada", L.renda || "Não declarada");
  }
  var rot = (L.rotina && L.rotina.length)
    ? '<div style="margin-top:18px"><h3 style="margin:0 0 8px;font-family:var(--serif);font-weight:600;font-size:17px;color:#14231a">Minha rotina</h3><ul style="margin:0;padding-left:20px;color:#3c463a;line-height:1.8">' + L.rotina.map(function(r){ return "<li>" + esc(r) + "</li>"; }).join("") + "</ul></div>"
    : "";
  var msg = evSelfMsg ? '<div class="citizen-ok" style="margin-bottom:14px">' + esc(evSelfMsg) + "</div>" : "";
  evSelfMsg = "";
  pane.innerHTML += rot + '<div class="md-wrap"><h3>Editar meus dados</h3>'
    + '<p class="md-sub">Aqui você altera todos os dados do seu cadastro — pessoais, documentos, trabalho, rotina, endereço, casa, família, veículo — e também a sua senha. O login (usuário) é definido no cadastro e só pode ser alterado pelo mestre do sistema.</p>'
    + msg
    + '<button type="button" class="btn btn-ghost" data-md-toggle>ABRIR FORMULÁRIO DE EDIÇÃO</button>'
    + '<div class="md-slot hidden" data-md-slot>' + evSelfEditHTML(c) + "</div></div>";
};
document.addEventListener("click", function(e){
  var t = e.target && e.target.closest ? e.target.closest("[data-md-toggle]") : null;
  if(!t) return;
  var slot = document.querySelector("[data-md-slot]");
  if(slot){
    var open = slot.classList.toggle("hidden") === false;
    t.textContent = open ? "FECHAR FORMULÁRIO DE EDIÇÃO" : "ABRIR FORMULÁRIO DE EDIÇÃO";
  }
});
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("#meusDadosForm") : null;
  if(!f || !currentCitizen) return;
  e.preventDefault();
  var c = currentCitizen;
  var msg = f.querySelector("[data-md-msg]");
  function v(id){ var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  function fail(t){ if(msg){ msg.textContent = t; msg.className = "ficha-msg err"; } }
  if(!v("mdName") || !v("mdEmail")){ fail("Nome completo e e-mail são obrigatórios."); return; }
  var np = v("mdPassNew"), cf = v("mdPassConfirm");
  if(np || cf){
    if(np !== cf){ fail("A confirmação não confere com a nova senha."); return; }
    if(np.length < 4){ fail("A nova senha precisa de ao menos 4 caracteres."); return; }
  }
  var L = evLifeOf(c);
  c.name = v("mdName");
  c.age = parseInt(v("mdAge"), 10) || c.age || 0;
  c.birth = v("mdBirth") || c.birth;
  c.cpf = v("mdCpf") || c.cpf;
  c.rg = v("mdRg");
  c.phone = v("mdPhone");
  c.email = v("mdEmail");
  c.mae = v("mdMae");
  c.cnh = v("mdCnh");
  c.titulo = v("mdTitulo");
  c.nis = v("mdNis");
  c.ctps = v("mdCtps");
  var docs = (typeof resParseLines === "function") ? resParseLines(v("mdDocs"), "doc") : [];
  if(docs.length) c.documents = docs;
  var fam = (typeof resParseLines === "function") ? resParseLines(v("mdFam"), "fam") : [];
  if(fam.length) c.family = fam;
  c.lifeData = { profissao: v("mdJob"), trabalho: v("mdWork"), renda: v("mdIncome"), rotina: evLines(v("mdRoutine")), casaNota: L.casaNota || "" };
  c.address = { street: v("mdStreet"), number: v("mdNumber"), district: v("mdDistrict"), cep: v("mdCep") };
  c.house = { area: parseInt(v("mdArea"), 10) || c.house.area || 72, bedrooms: parseInt(v("mdBed"), 10) || 0, bathrooms: parseInt(v("mdBath"), 10) || 0, extras: v("mdExtras") ? v("mdExtras").split(",").map(function(x){ return x.trim(); }).filter(Boolean) : [] };
  c.vehicle = { type: v("mdVehType") || "Nenhum", detail: v("mdVehDetail") || "" };
  var pwChanged = false;
  if(np){ c.password = np; pwChanged = true; }
  evSaveCitizenRecord(c);
  var nav = document.getElementById("citizenNavBtn");
  if(nav) nav.textContent = "Olá, " + citizenFirstName(c) + " · Meu Painel";
  var wel = document.getElementById("citizenWelcome");
  evSelfMsg = pwChanged ? "Dados e senha atualizados. Na próxima entrada, use a nova senha." : "Dados atualizados e salvos.";
  renderCitizenPanel();
  if(wel) wel.textContent = "Olá, " + citizenFirstName(c);
  var slot2 = document.querySelector("[data-md-slot]");
  if(slot2) slot2.classList.remove("hidden");
});

/* ---------- Mestre: salvar a ficha do player editada na gestão de moradores ---------- */
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("#resFichaForm") : null;
  if(!f) return;
  e.preventDefault();
  if(typeof resViewing === "undefined" || !resViewing) return;
  var ficha = whgFichaOf(resViewing) || { vals: {}, master: {} };
  whgCollectFicha(f, ficha);
  ficha.updated = whgStampNow();
  whgSaveFicha(resViewing, ficha);
  resRender();
});
