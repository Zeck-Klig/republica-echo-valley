/* ================= EXPANSÃO v27 ================= */
/* ---------- 1) Guia rápido do agente retrátil (começa recolhido) ---------- */
(function(){
  var g = document.getElementById("agentGuide");
  if(!g) return;
  var h2 = g.querySelector("h2");
  if(!h2) return;
  var chev = document.createElement("span");
  chev.className = "guide-chev"; chev.setAttribute("aria-hidden", "true");
  h2.appendChild(chev);
  function sync(){
    var col = g.classList.contains("guide-collapsed");
    chev.textContent = col ? "Expandir ▾" : "Recolher ▴";
    h2.setAttribute("aria-expanded", col ? "false" : "true");
  }
  h2.setAttribute("role", "button"); h2.setAttribute("tabindex", "0");
  h2.addEventListener("click", function(){ g.classList.toggle("guide-collapsed"); sync(); });
  h2.addEventListener("keydown", function(e){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); g.classList.toggle("guide-collapsed"); sync(); } });
  g.classList.add("guide-collapsed"); sync();
})();

/* ---------- 2) Rádio Voz da Cidade: oculta por padrão na sessão secreta, com botão mostrar/ocultar ---------- */
var evRadioSecureVisible = false;
function evApplySecureRadio(){
  var sec = document.getElementById("page-secure");
  var inSecure = !!(sec && !sec.classList.contains("hidden"));
  document.body.classList.toggle("secure-radio-off", !!(inSecure && !evRadioSecureVisible));
  var b = document.getElementById("secureRadioToggle");
  if(b) b.textContent = evRadioSecureVisible ? "♪ Voz da Cidade — ocultar rádio" : "♪ Voz da Cidade — mostrar rádio";
}
(function(){
  var sh = document.querySelector(".secure-header");
  if(sh && !document.getElementById("secureRadioToggle")){
    var b = document.createElement("button");
    b.type = "button"; b.id = "secureRadioToggle"; b.className = "secure-radio-toggle";
    var logout = sh.querySelector('[data-action="logout"]');
    if(logout) sh.insertBefore(b, logout); else sh.appendChild(b);
    b.addEventListener("click", function(){ evRadioSecureVisible = !evRadioSecureVisible; evApplySecureRadio(); });
  }
  var sec = document.getElementById("page-secure");
  if(sec && window.MutationObserver) new MutationObserver(evApplySecureRadio).observe(sec, { attributes: true, attributeFilter: ["class"] });
  evApplySecureRadio();
})();

/* ---------- 3) Correção do cadastro de players ----------
   Diagnóstico: o tipo da conta (player/comum) era aplicado por um segundo listener frágil,
   dependente de uma lista de "conhecidos" montada no carregamento. Se a conta já existia sem
   o tipo player (cadastro antigo ou interrompido), a nova tentativa era recusada como duplicada
   e o player nunca era ativado. Agora o estado é capturado ANTES do envio (fase de captura) e,
   ao final, o tipo é garantido e verificado no salvamento; uma tentativa repetida com a senha
   correta promove a conta existente a player e entra direto. */
var evRegSnapshot = null;
var evRegNotice = null;
document.addEventListener("submit", function(e){
  if(!e.target || e.target.id !== "citizenRegisterForm") return;
  var uEl = document.getElementById("regUser");
  var u = uEl ? uEl.value.trim() : "";
  var prev = u ? findCitizen(u) : null;
  var typeEl = document.querySelector('input[name="regType"]:checked');
  evRegSnapshot = { user: u, existed: !!prev, wasPlayer: !!(prev && prev.accountType === "player"), wantPlayer: !!(typeEl && typeEl.value === "player") };
}, true);
document.getElementById("citizenRegisterForm").addEventListener("submit", function(){
  try{
    var snap = evRegSnapshot; evRegSnapshot = null;
    if(!snap || !snap.user) return;
    var c = findCitizen(snap.user);
    if(!c) return;
    if(!snap.existed){
      /* cadastro novo: garante o tipo escolhido e confirma o salvamento */
      var want = snap.wantPlayer ? "player" : "comum";
      if(c.accountType !== want){ c.accountType = want; }
      evSaveExtraCitizens();
      var savedList = evGet("citizens_extra", []);
      var okSave = false;
      for(var i = 0; i < savedList.length; i++) if(savedList[i].username === snap.user && savedList[i].accountType === want) okSave = true;
      evRegNotice = { user: snap.user, player: snap.wantPlayer, saved: okSave, healed: false };
      if(currentCitizen && currentCitizen.username === snap.user) renderCitizenPanel();
    } else if(snap.wantPlayer && !snap.wasPlayer){
      /* conta já existia sem ser player: só promove se a senha informada for a da conta */
      var passEl = document.getElementById("regPass");
      var pass = passEl ? passEl.value : "";
      if(pass && c.password === pass){
        c.accountType = "player";
        var rgEl = document.getElementById("regRg");
        if(rgEl && rgEl.value.trim()) c.rg = rgEl.value.trim();
        evSaveCitizenRecord(c);
        evSaveExtraCitizens();
        var err = document.getElementById("citizenRegisterError");
        if(err) err.classList.add("hidden");
        evRegNotice = { user: snap.user, player: true, saved: true, healed: true };
        citizenLoginSuccess(c);
      }
    }
  }catch(e){}
});

/* ---------- 4) Conta de morador do mestre simplificada + aviso de cadastro ---------- */
function evMasterCitizenView(c){
  var hideTabs = ["endereco", "planta", "documentos", "familia", "veiculo"];
  hideTabs.forEach(function(k){
    var b = document.querySelector('#citizenTabs [data-ctab="' + k + '"]');
    if(b) b.style.display = "none";
  });
  if(hideTabs.indexOf(citizenTab) >= 0) setCitizenTab("dados");
  var pane = document.getElementById("citizenPaneDados");
  if(!pane) return;
  pane.innerHTML = "<h2>Meus Dados — Conta Mestre do Morador</h2>"
    + '<div class="info-grid">'
    + infoItem("Nome", c.name)
    + infoItem("Usuário (login)", c.username)
    + infoItem("Tipo de conta", "Conta mestre do morador")
    + infoItem("Saldo no Banco do Vale", "∞ — saldo infinito")
    + "</div>"
    + '<p style="color:#46543f;line-height:1.7;margin-top:16px">Esta é a sua conta principal de mestre: ela não usa os dados comuns de morador (endereço, planta da casa, documentos, família e veículo). O que vale aqui é o banco — saldo, envio de dinheiro, contas dos moradores e extrato ficam nas abas <strong>Boletos</strong> e <strong>Banco · Minha Conta</strong>.</p>'
    + '<div class="boleto-actions" style="margin-bottom:20px"><button type="button" class="pay" data-master-goto="banco">ABRIR O BANCO DO VALE</button></div>'
    + '<form id="masterPassForm" style="max-width:520px"><h3 style="margin:0 0 10px;font-family:var(--serif);font-size:18px;color:#14231a">Alterar minha senha</h3>'
    + '<label for="mpNew" style="display:block;font-size:12px;font-weight:700;color:#49584a;margin-bottom:4px">Nova senha</label>'
    + '<input type="password" id="mpNew" autocomplete="new-password" style="width:100%;padding:11px;border:1px solid #c9c2a8;border-radius:3px;margin-bottom:10px;min-height:48px" />'
    + '<label for="mpConfirm" style="display:block;font-size:12px;font-weight:700;color:#49584a;margin-bottom:4px">Confirmar nova senha</label>'
    + '<input type="password" id="mpConfirm" autocomplete="new-password" style="width:100%;padding:11px;border:1px solid #c9c2a8;border-radius:3px;margin-bottom:12px;min-height:48px" />'
    + '<div class="ficha-actions"><button type="submit" class="primary">SALVAR NOVA SENHA</button><span class="ficha-msg" data-mp-msg role="status" aria-live="polite"></span></div>'
    + '<p style="color:#7a7460;font-size:13px;line-height:1.6;margin:12px 0 0">O login (REMOVIDO) é fixo desta conta. A senha atual nunca é exibida.</p></form>';
}
document.addEventListener("click", function(e){
  var t = e.target && e.target.closest ? e.target.closest("[data-master-goto]") : null;
  if(t) setCitizenTab(t.getAttribute("data-master-goto"));
});
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("#masterPassForm") : null;
  if(!f || !currentCitizen) return;
  e.preventDefault();
  var msg = f.querySelector("[data-mp-msg]");
  var np = document.getElementById("mpNew").value, cf = document.getElementById("mpConfirm").value;
  function fail(t){ if(msg){ msg.textContent = t; msg.className = "ficha-msg err"; } }
  if(np.length < 4){ fail("A nova senha precisa de ao menos 4 caracteres."); return; }
  if(np !== cf){ fail("A confirmação não confere com a nova senha."); return; }
  currentCitizen.password = np;
  evSaveCitizenRecord(currentCitizen);
  f.reset();
  if(msg){ msg.textContent = "Senha atualizada e salva. Na próxima entrada, use a nova senha."; msg.className = "ficha-msg ok"; }
});
var _renderCitV27 = renderCitizenPanel;
renderCitizenPanel = function(){
  _renderCitV27();
  var c = currentCitizen;
  if(!c) return;
  var isMasterCitizen = (c.username === "REMOVIDO" || c.accountType === "master");
  if(!isMasterCitizen){
    ["endereco", "planta", "documentos", "familia", "veiculo"].forEach(function(k){
      var b = document.querySelector('#citizenTabs [data-ctab="' + k + '"]');
      if(b) b.style.display = "";
    });
  }
  if(evRegNotice && c.username === evRegNotice.user){
    var paneN = document.getElementById("citizenPaneDados");
    if(paneN && !paneN.querySelector(".reg-ok-note")){
      var d = document.createElement("div");
      d.className = "reg-ok-note" + (evRegNotice.saved ? "" : " warn");
      d.innerHTML = evRegNotice.healed
        ? "<strong>Cadastro ativado.</strong> Esta conta já existia sem o tipo de player — ela foi promovida agora para <strong>Morador-Player</strong>, com a aba <strong>Minha Ficha de Personagem</strong> liberada no painel."
        : (evRegNotice.player
          ? "<strong>Cadastro concluído e salvo.</strong> Conta criada como <strong>Morador-Player</strong>: a aba <strong>Minha Ficha de Personagem</strong> está liberada no painel, para escolher a classe e preencher a ficha ao longo da campanha."
          : "<strong>Cadastro concluído e salvo.</strong> Conta de morador criada e ativa neste aparelho.")
        + (evRegNotice.saved ? "" : "<br /><strong>Atenção:</strong> não foi possível confirmar o salvamento neste aparelho — a conta vale nesta sessão, mas pode não continuar ao fechar e reabrir o portal.");
      paneN.insertBefore(d, paneN.firstChild);
    }
    evRegNotice = null;
  }
  if(isMasterCitizen) evMasterCitizenView(c);
};

/* ---------- 5) Moradores & Fichas: perfis clicáveis com saldo, ficha e inventário ---------- */
var _resTypeBadgeV27 = resTypeBadge;
resTypeBadge = function(c){
  if(c && c.accountType === "master") return '<span class="res-badge player">CONTA MESTRE</span>';
  return _resTypeBadgeV27(c);
};
var resDetailUser = null;
function resInitials(name){
  var parts = String(name || "?").split(" ").filter(function(x){ return x; });
  return ((parts[0] ? parts[0][0] : "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
resRender = function(){
  var root = document.getElementById("residentsRoot");
  if(!root) return;
  if(!currentAgent || !isMaster(currentAgent)){
    root.innerHTML = '<div class="personal-box" style="max-width:760px"><h2>Acesso restrito ao mestre</h2><p class="sub">A gestão de moradores e as fichas dos players — incluindo a Área do Mestre de cada ficha — são visíveis e editáveis somente pelo mestre do sistema (REMOVIDO).</p></div>';
    return;
  }
  var cards = CITIZENS.map(function(c){
    var ficha = whgFichaOf(c.username);
    var classe = (c.accountType === "player" && ficha && ficha.classe && WHG_CLASSES[ficha.classe]) ? WHG_CLASSES[ficha.classe].nome : null;
    var saldo = bankIsMaster(c.username) ? "∞" : fmtBRL(bankBalance(c.username));
    return '<button type="button" class="profile-card' + (resDetailUser === c.username ? " sel" : "") + '" data-res-open="' + escA(c.username) + '">'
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
  root.innerHTML = '<div class="personal-box" style="max-width:980px"><h2>Moradores da cidade — perfis</h2>'
    + '<p class="sub">Toque em um perfil para abrir os dados daquela conta: informações do morador, <strong>saldo ativo</strong> no Banco do Vale e extrato recente — e, nos moradores-players, a <strong>ficha de personagem completa com inventário</strong> e a Área do Mestre da ficha.</p>'
    + '<div class="res-actions" style="margin-top:4px"><button type="button" data-res-new style="background:#e8f4e4;color:#0a1a12;border-color:#e8f4e4">+ Cadastrar novo morador NPC</button></div>'
    + '<div class="profile-grid">' + cards + "</div>"
    + '<div id="resDetailSlot"></div><div id="resFormSlot"></div><div id="resFichaSlot"></div></div>';
  if(resDetailUser) resRenderDetail();
  if(resEditing) resRenderForm();
  if(resViewing) resRenderFichaView();
};
function resRenderDetail(){
  var slot = document.getElementById("resDetailSlot");
  if(!slot) return;
  var c = findCitizen(resDetailUser);
  if(!c){ resDetailUser = null; slot.innerHTML = ""; return; }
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
    + '<div class="profile-detail-head"><h3>' + esc(c.name) + "</h3>" + resTypeBadge(c) + '<span class="sp"></span><button type="button" class="btn btn-ghost" data-res-close-detail>Fechar perfil</button></div>'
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
    + '<button type="button" data-res-edit="' + escA(c.username) + '">Editar dados do morador</button>'
    + (c.accountType === "player" ? '<button type="button" data-res-ficha="' + escA(c.username) + '">Ver ficha e inventário</button>' : "")
    + '<button type="button" class="danger" data-res-del="' + escA(c.username) + '">Excluir morador</button>'
    + "</div></div>";
  slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
document.addEventListener("click", function(e){
  if(!e.target || !e.target.closest) return;
  var op = e.target.closest("[data-res-open]");
  if(op){ resDetailUser = op.getAttribute("data-res-open"); resViewing = null; resRender(); return; }
  var cd = e.target.closest("[data-res-close-detail]");
  if(cd){ resDetailUser = null; resRender(); return; }
});
