/* ================= v38 — SESSÃO PERSISTENTE (o login sobrevive a recarregar e a atualizar o site) =================
   Causa do bug: currentAgent e currentCitizen eram só variáveis em memória,
   reiniciadas para null a cada carregamento da página. Todos os outros dados
   do portal (banco, boletos, fichas, foto de perfil) já eram gravados em
   chaves próprias do localStorage (evp_*) e sobreviviam — mas a SESSÃO nunca
   era gravada em lugar nenhum. Por isso qualquer atualização do site (nova
   entrega = página recarregada) derrubava o login, de agente e de morador.
   Correção:
   1) a sessão passa a ser gravada numa chave própria e pequena,
      evp_session_v38, contendo SÓ os nomes de usuário logados (agente e
      morador) e a data — nunca a senha;
   2) no carregamento, a sessão é restaurada a partir dessa chave: o usuário
      é localizado de novo em USERS/CITIZENS (que a essa altura já incluem
      agentes criados, senhas trocadas e moradores editados/cadastrados) e os
      painéis são remontados — sem precisar digitar a senha de novo;
   3) os dois formulários de login ganham "Manter conectado neste aparelho"
      (marcado por padrão): desmarcado, aquele login vale só enquanto a
      página estiver aberta, como antes;
   4) sair da conta, a purga do intruso ou a exclusão da conta apagam a
      sessão salva na mesma hora (sincronização contínua do estado). */
(function(){
  "use strict";
  if(typeof evGet !== "function" || typeof evSet !== "function") return;
  var SES_KEY = "session_v38";
  var SES_TTL = 30 * 24 * 60 * 60 * 1000; /* 30 dias */
  var remAgent = true, remCitizen = true;
  var lastPair = null;

  function sesClear(){
    try{ localStorage.removeItem("evp_" + SES_KEY); }catch(e){}
  }
  function sesSync(){
    var a = (typeof currentAgent !== "undefined" && currentAgent && remAgent) ? currentAgent.username : null;
    var c = (typeof currentCitizen !== "undefined" && currentCitizen && remCitizen) ? currentCitizen.username : null;
    var pair = (a || "") + "|" + (c || "");
    if(pair === lastPair) return;
    lastPair = pair;
    if(!a && !c){ sesClear(); return; }
    evSet(SES_KEY, { agent: a, citizen: c, ts: Date.now() });
  }

  /* ---------- restauração no carregamento ---------- */
  (function sesRestore(){
    var s = evGet(SES_KEY, null);
    if(!s || typeof s !== "object") return;
    if(s.ts && (Date.now() - s.ts) > SES_TTL){ sesClear(); lastPair = "|"; return; }
    var validA = null, validC = null;
    if(s.agent && typeof findUser === "function"){ try{ validA = findUser(s.agent); }catch(e){} }
    if(s.citizen && typeof findCitizen === "function"){ try{ validC = findCitizen(s.citizen); }catch(e){} }
    if(validA && typeof currentAgent !== "undefined" && !currentAgent){
      currentAgent = validA;
      if(typeof secretUnlocked !== "undefined") secretUnlocked = true;
      var rb = document.getElementById("restrictedNavBtn");
      if(rb) rb.classList.remove("hidden");
      try{ renderAgentArea(); }catch(e){}
      try{ lockPersonal(); }catch(e){}
    }
    if(validC && typeof currentCitizen !== "undefined" && !currentCitizen){
      currentCitizen = validC;
      if(typeof citizenTab !== "undefined") citizenTab = "dados";
      var nb = document.getElementById("citizenNavBtn");
      if(nb && typeof citizenFirstName === "function") nb.textContent = "Olá, " + citizenFirstName(validC) + " · Meu Painel";
      try{ renderCitizenPanel(); }catch(e){}
    }
    /* regrava só com o que continua válido (conta apagada sai da sessão) */
    lastPair = null;
    sesSync();
  })();

  /* ---------- "Manter conectado neste aparelho" nos dois logins ---------- */
  function addRemember(formId, cbId){
    var f = document.getElementById(formId);
    if(!f) return null;
    var btn = f.querySelector('button[type="submit"]');
    if(!btn) return null;
    var lab = document.createElement("label");
    lab.className = "remember-row";
    lab.innerHTML = '<input type="checkbox" id="' + cbId + '" checked /> Manter conectado neste aparelho';
    f.insertBefore(lab, btn);
    return lab.querySelector("input");
  }
  var cbCit = addRemember("citizenLoginForm", "citRemember");
  var cbAgent = addRemember("loginForm", "agentRemember");

  var lf = document.getElementById("loginForm");
  if(lf) lf.addEventListener("submit", function(){ remAgent = !(cbAgent && !cbAgent.checked); setTimeout(sesSync, 60); });
  var cf = document.getElementById("citizenLoginForm");
  if(cf) cf.addEventListener("submit", function(){ remCitizen = !(cbCit && !cbCit.checked); setTimeout(sesSync, 60); });
  var rf = document.getElementById("citizenRegisterForm");
  if(rf) rf.addEventListener("submit", function(){ remCitizen = true; setTimeout(sesSync, 150); });

  /* ---------- login/logout passam a gravar/apagar a sessão salva ---------- */
  if(typeof citizenLoginSuccess === "function"){
    var _citOk38 = citizenLoginSuccess;
    citizenLoginSuccess = function(c){ _citOk38(c); sesSync(); };
  }
  if(typeof citizenLogout === "function"){
    var _citOut38 = citizenLogout;
    citizenLogout = function(){ _citOut38(); sesSync(); };
  }
  if(typeof logout === "function"){
    var _agentOut38 = logout;
    logout = function(){ _agentOut38(); sesSync(); };
  }

  /* ---------- redes de segurança: qualquer mudança de estado se reflete na sessão salva ---------- */
  window.addEventListener("beforeunload", sesSync);
  document.addEventListener("visibilitychange", function(){ if(document.visibilityState === "hidden") sesSync(); });
  setInterval(sesSync, 1500);
})();
