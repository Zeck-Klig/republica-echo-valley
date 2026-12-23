/* ================= v36 — PAGAMENTO UNIFICADO, CASA VISUAL, PETS EXPRESSIVOS ================= */
(function(){
"use strict";
function savedBolAll(){ return evGet("boletos", {}); }
function saveBolStatus(username, b){
  var all = savedBolAll(); var mine = all[username] || {};
  mine[b.numero] = { status: b.status, paidReceipt: b.paidReceipt || "" };
  all[username] = mine; evSet("boletos", all);
}
/* 1) Toda leitura de boletos reaplica o status persistido — inclusive NPCs vistos pelo mestre
      e contas criadas pelo mestre (que vivem na loja do banco). Era aqui que o "pago" se perdia. */
var _bankBillsOf36 = bankBillsOf;
bankBillsOf = function(c){
  var list = _bankBillsOf36(c);
  var mine = savedBolAll()[c.username] || {};
  list.forEach(function(b){
    var s = mine[b.numero];
    if(s && s.status){ b.status = s.status; if(s.paidReceipt) b.paidReceipt = s.paidReceipt; }
  });
  return list;
};
/* 2) Ao salvar boletos do painel, sincroniza também a cópia que vive na loja do banco. */
var _evSaveBol36 = evSaveBoletos;
evSaveBoletos = function(){
  _evSaveBol36();
  if(typeof currentCitizen === "undefined" || !currentCitizen || !currentCitizen.boletos) return;
  var s = bankStore(); var changed = false;
  (s.bills[currentCitizen.username] || []).forEach(function(x){
    currentCitizen.boletos.forEach(function(b){
      if(x.numero === b.numero && x.status !== b.status){ x.status = b.status; x.paidReceipt = b.paidReceipt || ""; changed = true; }
    });
  });
  if(changed) bankSave(s);
};
/* 3) Pagamento completo de uma conta de QUALQUER morador (logado, NPC ou player):
      confere o saldo dele, debita, marca pago em todas as camadas e gera o comprovante. */
window.payBoletoForUser = function(username, numero){
  var c = findCitizen(username);
  if(!c) return { ok: false, msg: "Morador não encontrado." };
  var b = null;
  bankBillsOf(c).forEach(function(x){ if(x.numero === numero) b = x; });
  if(!b) return { ok: false, msg: "Conta não encontrada para este morador." };
  if(b.status === "pago") return { ok: false, msg: "Esta conta já está paga." };
  var amt = parseBRL(b.valor);
  var bal = bankBalance(username);
  if(amt > 0 && bal < amt) return { ok: false, msg: "Saldo insuficiente: esta conta custa " + b.valor + " e o saldo de " + c.name + " é " + fmtBRL(bal) + ". O pagamento não foi feito." };
  var s = bankStore();
  if(amt > 0 && !bankIsMaster(username)){
    if(s.bal[username] == null) s.bal[username] = 150000;
    s.bal[username] -= amt;
    s.tx.unshift({ id: "tx-" + Date.now(), when: todayBR() + " · " + evNowTime(), from: username, to: "Prefeitura de Echo Valley", amt: amt, desc: "Pagamento — " + b.desc + " · boleto nº " + b.numero + " · " + b.valor, kind: "pagamento" });
  }
  b.status = "pago";
  b.paidReceipt = "Pagamento confirmado em " + todayBR() + " às " + evNowTime() + " · " + b.desc + " · Valor " + b.valor + " · Boleto nº " + b.numero + " · Débito em conta no Banco do Vale · Autenticação EV-" + b.numero.replace(/\D/g, "").slice(-6) + " · Guarde este comprovante.";
  (s.bills[username] || []).forEach(function(x){ if(x.numero === numero){ x.status = "pago"; x.paidReceipt = b.paidReceipt; } });
  bankSave(s);
  saveBolStatus(username, b);
  if(typeof currentCitizen !== "undefined" && currentCitizen && currentCitizen.boletos){
    currentCitizen.boletos.forEach(function(x){ if(x.numero === numero && (currentCitizen.username === username || true)){ if(currentCitizen.username === username){ x.status = "pago"; x.paidReceipt = b.paidReceipt; } } });
  }
  return { ok: true, msg: "Conta paga: " + b.desc + " · " + b.valor + " — débito na conta de " + c.name + ". Comprovante salvo no perfil." };
};
function v36RefreshAfterPay(r){
  if(typeof currentCitizen !== "undefined" && currentCitizen && typeof renderCitizenPanel === "function"){ try{ renderCitizenPanel(); }catch(e){} }
  if(typeof resDetailUser !== "undefined" && resDetailUser && typeof resRender === "function"){ try{ resRender(); }catch(e){} }
  if(typeof evCitDetail !== "undefined" && evCitDetail && typeof evCitResRender === "function"){ try{ evCitResRender(); }catch(e){} }
  setTimeout(function(){
    document.querySelectorAll("[data-v36-msg]").forEach(function(m){
      m.innerHTML = '<p class="v36-msg ' + (r.ok ? "ok" : "err") + '">' + esc(r.msg) + "</p>";
    });
  }, 40);
}
document.addEventListener("click", function(e){
  var t = e.target && e.target.closest ? e.target.closest("[data-v36-pay]") : null;
  if(!t) return;
  var parts = t.getAttribute("data-v36-pay").split("|");
  var username = parts[0], numero = parts.slice(1).join("|");
  if(t.getAttribute("data-armed") !== "1"){
    t.setAttribute("data-armed", "1");
    t.textContent = "Confirmar pagamento de " + (t.getAttribute("data-v36-valor") || "") + "?";
    setTimeout(function(){ if(t.isConnected && t.getAttribute("data-armed") === "1"){ t.removeAttribute("data-armed"); t.textContent = "Pagar"; } }, 12000);
    return;
  }
  var r = window.payBoletoForUser(username, numero);
  v36RefreshAfterPay(r);
});
/* 4) Bloco de contas pagáveis dentro do perfil de qualquer morador/NPC/player. */
function v36Pill(st){ return st === "pago" ? '<span class="status-pill status-pago">Pago</span>' : (st === "vencido" ? '<span class="status-pill status-vencido">Vencido</span>' : '<span class="status-pill status-pendente">Pendente</span>'); }
function billsBlockHTML(c){
  var bills = bankBillsOf(c);
  var head = '<div class="v36-block"><h4>Contas e boletos — Banco do Vale</h4>'
    + '<p class="v36-note">Pagar debita do saldo <strong>deste morador</strong> (' + (bankIsMaster(c.username) ? "∞ — conta mestre" : fmtBRL(bankBalance(c.username))) + '), marca a conta como paga de forma persistente e guarda o comprovante aqui e no extrato.</p>'
    + '<div data-v36-msg role="status" aria-live="polite"></div>';
  if(!bills.length) return head + "<p>Nenhuma conta no nome deste morador.</p></div>";
  var rows = bills.map(function(b){
    var btn = b.status !== "pago" ? '<button type="button" class="v36-paybtn" data-v36-pay="' + escA(c.username) + "|" + escA(b.numero) + '" data-v36-valor="' + escA(b.valor) + '">Pagar</button>' : "";
    var rec = b.paidReceipt ? '<p class="v36-receipt"><strong>Comprovante:</strong> ' + esc(b.paidReceipt) + "</p>" : "";
    return '<div class="v36-bill"><div class="v36-bill-main"><strong>' + esc(b.desc) + "</strong><span>Boleto nº " + esc(b.numero) + " · venc. " + esc(b.vencimento) + '</span></div><div class="v36-bill-side"><strong>' + esc(b.valor) + "</strong>" + v36Pill(b.status) + btn + "</div>" + rec + "</div>";
  }).join("");
  return head + rows + "</div>";
}
/* ---------- Casa visual: cômodos com os móveis comprados dentro ---------- */
function casa36Glyph(g){
  var o = '<svg width="64" height="48" viewBox="0 0 64 48" aria-hidden="true">';
  if(g === "sofa") o += '<rect x="6" y="16" width="52" height="16" rx="5" fill="#7a9e7e"/><rect x="2" y="24" width="10" height="14" rx="4" fill="#67896b"/><rect x="52" y="24" width="10" height="14" rx="4" fill="#67896b"/><rect x="12" y="28" width="19" height="10" rx="3" fill="#86b08b"/><rect x="33" y="28" width="19" height="10" rx="3" fill="#86b08b"/><path d="M32 18 v10" stroke="#5c7a5f" stroke-width="2"/>';
  else if(g === "tv") o += '<rect x="10" y="8" width="44" height="28" rx="3" fill="#2c3540"/><rect x="14" y="12" width="36" height="20" rx="2" fill="#7fb2e0"/><path d="M18 28 l10-10 7 6 6-5" stroke="#dceffb" stroke-width="2.4" fill="none"/><rect x="28" y="38" width="8" height="4" fill="#2c3540"/><rect x="20" y="43" width="24" height="3" rx="1.5" fill="#2c3540"/>';
  else if(g === "shelf") o += '<rect x="14" y="4" width="36" height="42" rx="2" fill="#8a6844"/><rect x="17" y="8" width="30" height="10" fill="#a07b52"/><rect x="17" y="21" width="30" height="10" fill="#a07b52"/><rect x="17" y="34" width="30" height="9" fill="#a07b52"/><rect x="20" y="10" width="4" height="8" fill="#c94f4f"/><rect x="25" y="10" width="4" height="8" fill="#3e8ef7"/><rect x="30" y="10" width="4" height="8" fill="#e0b73c"/><rect x="36" y="10" width="4" height="8" fill="#5da24a"/><rect x="21" y="23" width="4" height="8" fill="#7a4a7e"/><rect x="27" y="23" width="4" height="8" fill="#c97b4a"/><rect x="33" y="23" width="4" height="8" fill="#4a7a8c"/><rect x="22" y="36" width="4" height="7" fill="#3e8ef7"/><rect x="28" y="36" width="4" height="7" fill="#c94f4f"/><rect x="34" y="36" width="4" height="7" fill="#5da24a"/>';
  else if(g === "lamp") o += '<path d="M24 4 h16 l4 10 H20z" fill="#e0b73c"/><rect x="31" y="14" width="2.6" height="26" fill="#5c532f"/><path d="M20 44 h24" stroke="#5c532f" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="10" r="3" fill="#ffe9a8"/>';
  else if(g === "frames") o += '<rect x="6" y="8" width="24" height="18" rx="2" fill="#fffdf4" stroke="#8a6d2f" stroke-width="2.4"/><path d="M9 23 l6-7 5 5 4-4 3 6z" fill="#7a9e7e"/><circle cx="24" cy="13" r="2.2" fill="#e0b73c"/><rect x="36" y="14" width="20" height="14" rx="2" fill="#fffdf4" stroke="#8a6d2f" stroke-width="2.4"/><path d="M39 25 l5-6 4 4 3-3 2 5z" fill="#7fb2e0"/>';
  else if(g === "rug") o += '<ellipse cx="32" cy="34" rx="28" ry="10" fill="#b5524a"/><ellipse cx="32" cy="34" rx="21" ry="7" fill="#d98a7a"/><ellipse cx="32" cy="34" rx="13" ry="4.4" fill="#e8c39a"/>';
  else if(g === "table") o += '<rect x="6" y="18" width="52" height="5" rx="2" fill="#8a6844"/><rect x="10" y="23" width="4" height="18" fill="#75572f"/><rect x="50" y="23" width="4" height="18" fill="#75572f"/><ellipse cx="20" cy="15" rx="6" ry="2.6" fill="#fffdf4" stroke="#b3a678"/><ellipse cx="32" cy="14" rx="6" ry="2.6" fill="#fffdf4" stroke="#b3a678"/><ellipse cx="44" cy="15" rx="6" ry="2.6" fill="#fffdf4" stroke="#b3a678"/><circle cx="32" cy="13" r="2.4" fill="#c94f4f"/>';
  else if(g === "fridge") o += '<rect x="20" y="3" width="24" height="43" rx="3" fill="#c8ccd2"/><rect x="20" y="17" width="24" height="2.4" fill="#9aa0a8"/><rect x="24" y="8" width="2.6" height="7" rx="1.3" fill="#7d838c"/><rect x="24" y="22" width="2.6" height="10" rx="1.3" fill="#7d838c"/><path d="M37 8 l1.4 2.6 2.8.4-2 2 .5 2.8-2.7-1.4-2.6 1.4.5-2.8-2-2 2.8-.4z" fill="#7fb2e0"/>';
  else if(g === "bed") o += '<rect x="4" y="10" width="8" height="26" rx="3" fill="#7a5a34"/><rect x="12" y="22" width="48" height="12" rx="3" fill="#e8e2d2"/><rect x="12" y="26" width="48" height="9" rx="3" fill="#7a9e7e"/><rect x="15" y="18" width="13" height="8" rx="3" fill="#fffdf4" stroke="#cfc9a8"/><path d="M28 26 h32" stroke="#67896b" stroke-width="2"/>';
  else if(g === "plant") o += '<path d="M24 28 h16 l-2.4 14 h-11z" fill="#b5524a"/><path d="M32 28 q-2-12-12-14 q2 10 8 13 M32 28 q0-14 8-18 q2 10-4 16 M32 28 q-8-8-16-6 q4 8 12 9" stroke="#4d7c43" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
  else if(g === "fountain") o += '<path d="M10 38 q22 8 44 0 l-3 6 H13z" fill="#8a9ba8"/><rect x="29" y="20" width="6" height="16" fill="#8a9ba8"/><path d="M32 20 q-10-2-12-12 M32 20 q10-2 12-12 M32 20 v-10" stroke="#7fb2e0" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="39" rx="20" ry="3.4" fill="#a8cdf0"/>';
  else if(g === "desk") o += '<rect x="6" y="22" width="40" height="4" fill="#8a6844"/><rect x="9" y="26" width="4" height="16" fill="#75572f"/><rect x="41" y="26" width="4" height="16" fill="#75572f"/><rect x="14" y="8" width="20" height="13" rx="2" fill="#2c3540"/><rect x="16.6" y="10.6" width="14.8" height="8" rx="1" fill="#a7f3c9"/><rect x="50" y="26" width="9" height="10" rx="3" fill="#4a6a8c"/><rect x="50" y="22" width="9" height="6" rx="3" fill="#4a6a8c"/>';
  else if(g === "grill") o += '<path d="M14 22 a18 12 0 0 1 36 0z" fill="#3d3d3d"/><rect x="12" y="22" width="40" height="4" rx="2" fill="#26262a"/><path d="M20 30 l-4 12 M44 30 l4 12" stroke="#26262a" stroke-width="3" stroke-linecap="round"/><path d="M26 12 q3-4 0-8 M36 13 q3-4 0-8" stroke="#b9c4cc" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="24" cy="19" r="2.6" fill="#e2574c"/><circle cx="33" cy="18" r="2.6" fill="#e2574c"/><circle cx="41" cy="19" r="2.6" fill="#e2574c"/>';
  else if(g === "pool") o += '<rect x="4" y="14" width="56" height="26" rx="9" fill="#7ec3ea"/><path d="M10 24 q6-4 12 0 t12 0 12 0 10 0 M12 33 q6-4 12 0 t12 0 12 0" stroke="#eaf7ff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M50 8 v10 M56 8 v10 M50 12 h6" stroke="#9aa0a8" stroke-width="2.4" fill="none"/>';
  else o += '<rect x="22" y="10" width="20" height="32" rx="3" fill="#a07b52"/><circle cx="38" cy="27" r="2" fill="#e0b73c"/>';
  return o + "</svg>";
}
var CASA36_PLACE = {
  "Sofá Grande de Tecido": ["Sala de estar", "sofa"], "TV de Tela Grande": ["Sala de estar", "tv"],
  "Estante de Livros": ["Sala de estar", "shelf"], "Luminária de Chão": ["Sala de estar", "lamp"],
  "Quadros do Mirante": ["Sala de estar", "frames"], "Tapete do Bazar": ["Sala de estar", "rug"],
  "Mesa de Jantar para 6": ["Cozinha", "table"], "Geladeira Nova Inox": ["Cozinha", "fridge"],
  "Cama King com Cabeceira": ["Quarto 1", "bed"], "Plantas e Vasos da Varanda": ["Sala de estar", "plant"],
  "Jardim com Fonte": ["Jardim", "fountain"], "Escritório em Casa": ["Escritório", "desk"],
  "Varanda Gourmet": ["Varanda Gourmet", "grill"], "Quarto Extra": ["Quarto Extra", "bed"],
  "Piscina Pequena no Quintal": ["Quintal com Piscina", "pool"]
};
var HOME36_PRICES = { "Plantas e Vasos da Varanda": 900, "Luminária de Chão": 1100, "Quadros do Mirante": 1400, "Tapete do Bazar": 2100, "Estante de Livros": 3200, "Mesa de Jantar para 6": 3900, "Sofá Grande de Tecido": 4500, "Cama King com Cabeceira": 5500, "TV de Tela Grande": 6800, "Geladeira Nova Inox": 7200, "Jardim com Fonte": 12000, "Escritório em Casa": 15000, "Varanda Gourmet": 18000, "Quarto Extra": 25000, "Piscina Pequena no Quintal": 30000 };
function homeOf36(u){ var s = evGet("home_v34", {}); return s[u] || { owned: [] }; }
function homeLevel36(h){
  var spent = 0; (h.owned || []).forEach(function(n){ spent += HOME36_PRICES[n] || 0; });
  if(spent >= 60000) return ["Casa dos sonhos do vale", spent];
  if(spent >= 30000) return ["Casa confortável e ampla", spent];
  if(spent >= 12000) return ["Casa aconchegante", spent];
  if(spent >= 3000) return ["Casa com a sua cara", spent];
  return ["Casa simples de Echo Valley", spent];
}
function petsOf36(u){ var s = evGet("pets_v34", {}); return s[u] || []; }
function casaVisualHTML(c){
  if(!c || !c.house) return "<p>Casa não cadastrada.</p>";
  var h = homeOf36(c.username);
  var owned = h.owned || [];
  var lvl = homeLevel36(h);
  var rooms = [];
  function roomNamed(name){
    for(var i = 0; i < rooms.length; i++) if(rooms[i].name === name) return rooms[i];
    var r = { name: name, items: [] }; rooms.push(r); return r;
  }
  roomNamed("Sala de estar"); roomNamed("Cozinha");
  var nb = c.house.bedrooms || 1; for(var i = 1; i <= nb; i++) roomNamed("Quarto " + i);
  var nw = c.house.bathrooms || 1; for(var j = 1; j <= nw; j++) roomNamed("Banheiro " + j);
  (c.house.extras || []).forEach(function(x){ roomNamed(x); });
  owned.forEach(function(n){ var p = CASA36_PLACE[n]; if(p) roomNamed(p[0]).items.push({ n: n, g: p[1] }); });
  var pets = petsOf36(c.username);
  var roomsHtml = rooms.map(function(r){
    var items = r.items.map(function(it){ return '<figure class="casa36-item">' + casa36Glyph(it.g) + "<figcaption>" + esc(it.n) + "</figcaption></figure>"; }).join("");
    if(r.name === "Sala de estar" && pets.length){
      items += pets.map(function(p){ return '<figure class="casa36-item">' + petSVG36(p, 56, p.sick ? "sick" : "happy") + "<figcaption>" + esc(p.name) + " · " + esc(p.sp) + "</figcaption></figure>"; }).join("");
    }
    return '<section class="casa36-room"><h5>' + esc(r.name) + '</h5><div class="casa36-items">' + (items || '<span class="casa36-empty">sem móveis comprados ainda</span>') + "</div></section>";
  }).join("");
  return '<div class="casa36"><div class="casa36-head"><strong>' + esc(lvl[0]) + "</strong><span>" + esc(c.address.street) + ", " + esc(c.address.number) + " — " + esc(c.address.district) + " · investido na casa: " + fmtBRL(lvl[1]) + '</span></div><div class="casa36-grid">' + roomsHtml + "</div>"
    + (owned.length ? "" : '<p class="casa36-note">Nenhum móvel comprado ainda — a casa está no básico. Tudo o que for comprado para a casa aparece aqui dentro do cômodo certo, e fica salvo.</p>') + "</div>";
}
function casaBlockHTML(c){
  return '<div class="v36-block"><h4>Casa de ' + esc(c.name.split(" ")[0]) + '</h4><p class="v36-note">A casa de verdade deste morador: móveis, decorações e ampliações comprados aparecem dentro dos cômodos — e continuam aqui depois de recarregar e relogar.</p>' + casaVisualHTML(c) + "</div>";
}
/* anexa contas + casa aos detalhes de perfil (Central e painel do morador) */
function v36AppendProfile(slot, c){
  if(!slot || !c || slot.querySelector(".v36-block")) return;
  var holder = document.createElement("div");
  holder.innerHTML = billsBlockHTML(c) + casaBlockHTML(c);
  var detail = slot.querySelector(".profile-detail") || slot;
  while(holder.firstChild) detail.appendChild(holder.firstChild);
}
if(typeof resRenderDetail === "function"){
  var _rrd36 = resRenderDetail;
  resRenderDetail = function(){ _rrd36(); var c = (typeof resDetailUser !== "undefined" && resDetailUser) ? findCitizen(resDetailUser) : null; v36AppendProfile(document.getElementById("resDetailSlot"), c); };
}
if(typeof evCitResDetailRender === "function"){
  var _ecrd36 = evCitResDetailRender;
  evCitResDetailRender = function(){ _ecrd36(); var c = (typeof evCitDetail !== "undefined" && evCitDetail) ? findCitizen(evCitDetail) : null; v36AppendProfile(document.getElementById("citResDetailSlot"), c); };
}
/* aba "Casa" no painel do próprio morador/player */
function casaEnsureTab(){
  var tabs = document.getElementById("citizenTabs");
  if(tabs && !tabs.querySelector('[data-ctab="casa"]')){
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("data-ctab", "casa"); b.textContent = "Casa";
    var planta = tabs.querySelector('[data-ctab="planta"]');
    if(planta && planta.nextSibling) tabs.insertBefore(b, planta.nextSibling); else tabs.appendChild(b);
  }
  var ref = document.getElementById("citizenPanePlanta");
  if(ref && ref.parentNode && !document.getElementById("citizenPaneCasa")){
    var p = document.createElement("div");
    p.id = "citizenPaneCasa"; p.className = "citizen-pane hidden";
    ref.parentNode.insertBefore(p, ref.nextSibling);
  }
}
function casaRenderPane(){
  casaEnsureTab();
  var pane = document.getElementById("citizenPaneCasa");
  if(!pane || typeof currentCitizen === "undefined" || !currentCitizen) return;
  pane.innerHTML = "<h2>Casa</h2><p style=\"color:#46543f;line-height:1.6\">A sua casa de verdade, cômodo a cômodo: cada móvel, decoração ou ampliação que você compra aparece aqui dentro — e fica salvo, mesmo depois de sair e entrar de novo. Item comprado sai da lista de disponíveis da loja da casa: não dá para comprar o mesmo móvel duas vezes.</p>" + casaVisualHTML(currentCitizen);
}
var _rcp36 = renderCitizenPanel;
renderCitizenPanel = function(){ _rcp36(); casaEnsureTab(); if(typeof citizenTab !== "undefined" && citizenTab === "casa") casaRenderPane(); };
var _sct36 = setCitizenTab;
setCitizenTab = function(tab){
  _sct36(tab);
  var p = document.getElementById("citizenPaneCasa");
  if(p) p.classList.toggle("hidden", tab !== "casa");
  if(tab === "casa") casaRenderPane();
};
casaEnsureTab();
/* expõe a casa visual: a área Casa, Cozinha & Pets injeta via window.casaVisualHTML */
window.casaVisualHTML = casaVisualHTML;
/* ---------- Pet desenhado para a Casa visual (o petSVG da área de pets vive no script da casa) ---------- */
function petSVG36(p, sz, mood){
  sz = sz || 92;
  if(!p) return "";
  mood = mood || (p.sick ? "sick" : "ok");
  var col = p.color || "#b08968", dark = "#2b2118";
  var iris = p.sp === "Gato" ? "#2e7d4f" : (p.sp === "Coelho" ? "#8a3a4a" : "#5a3a1e");
  function marksSVG(){
    var d = "rgba(0,0,0,.20)";
    if(p.mark === "pintas pelo corpo") return '<circle cx="30" cy="58" r="4.6" fill="' + d + '"/><circle cx="60" cy="66" r="3.8" fill="' + d + '"/><circle cx="42" cy="50" r="3" fill="' + d + '"/>';
    if(p.mark === "listras suaves") return '<path d="M28 48 q8 5 0 11 M40 44 q8 5 0 12 M58 50 q-7 5 0 10" stroke="' + d + '" stroke-width="3" fill="none"/>';
    if(p.mark === "meia-máscara no rosto") return '<path d="M48 17 a17 17 0 0 1 0 34 z" fill="' + d + '"/>';
    if(p.mark === "mancha sobre um olho") return '<circle cx="39" cy="31" r="6.4" fill="' + d + '"/>';
    if(p.mark === "patas de outra cor") return '<rect x="29" y="72" width="8" height="8" rx="3.4" fill="' + d + '"/><rect x="57" y="72" width="8" height="8" rx="3.4" fill="' + d + '"/>';
    return "";
  }
  function eyesSVG(cy, x1, x2, r){
    x1 = x1 || 38; x2 = x2 || 58; r = r || 6.4;
    if(mood === "sick") return '<path d="M' + (x1 - 5) + ' ' + (cy - 5) + ' l' + (r * 1.6) + ' 8 M' + (x1 + 5) + ' ' + (cy - 5) + ' l-' + (r * 1.6) + ' 8 M' + (x2 - 5) + ' ' + (cy - 5) + ' l' + (r * 1.6) + ' 8 M' + (x2 + 5) + ' ' + (cy - 5) + ' l-' + (r * 1.6) + ' 8" stroke="' + dark + '" stroke-width="2.8" stroke-linecap="round"/>';
    if(mood === "sleepy") return '<path d="M' + (x1 - 6) + ' ' + cy + ' q6 5 12 0 M' + (x2 - 6) + ' ' + cy + ' q6 5 12 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    function eye(cx){
      return '<g class="v36eye"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.62) + '" fill="' + iris + '"/><circle cx="' + cx + '" cy="' + (cy + 0.6) + '" r="' + (r * 0.34) + '" fill="#171310"/><circle cx="' + (cx - r * 0.25) + '" cy="' + (cy - r * 0.28) + '" r="' + (r * 0.23) + '" fill="#fff"/><circle cx="' + (cx + r * 0.28) + '" cy="' + (cy + r * 0.25) + '" r="' + (r * 0.12) + '" fill="#fff"/></g>';
    }
    return eye(x1) + eye(x2);
  }
  function browsSVG(){
    if(mood === "sad") return '<path d="M31 22 l12 5 M65 22 l-12 5" stroke="' + dark + '" stroke-width="2.4" stroke-linecap="round"/>';
    if(mood === "sick") return '<path d="M31 24 l12-3 M65 24 l-12-3" stroke="' + dark + '" stroke-width="2.4" stroke-linecap="round"/>';
    if(mood === "happy") return '<path d="M31 23 q6-4 12 0 M53 23 q6-4 12 0" stroke="' + dark + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    return "";
  }
  function blushSVG(){ return mood === "sick" ? "" : '<circle cx="30" cy="42" r="3.6" fill="#f2a0a0" opacity=".65"/><circle cx="66" cy="42" r="3.6" fill="#f2a0a0" opacity=".65"/>'; }
  function mouthSVG(kind){
    if(mood === "sick") return '<path d="M41 48 q4 3 7 0 q3-3 7 0" stroke="#5c6b3a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M47 50 q1 7-2 9 q-3-2-2-6 q1-3 4-3" fill="#8fae5f"/>';
    if(mood === "happy") return kind === "dog"
      ? '<path d="M39 45 q9 8 18 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M43 50 q1 7 5 7 q4 0 5-7 q-5 2.4-10 0" fill="#e77a8a"/>'
      : '<path d="M40 46 q8 7 16 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    if(mood === "sad") return '<path d="M41 51 q7-6 14 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    if(mood === "eat") return '<ellipse cx="48" cy="48" rx="5.4" ry="4.6" fill="' + dark + '"/>';
    return '<path d="M42 46 q6 5 12 0" stroke="' + dark + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  }
  var s = '<span class="v36pet mood-' + mood + '"><svg width="' + sz + '" height="' + sz + '" viewBox="0 0 96 96" role="img" aria-label="' + escA((p.sp || "Pet") + " " + (p.name || "")) + '">';
  s += '<ellipse cx="48" cy="87" rx="27" ry="4.6" fill="rgba(0,0,0,.13)"/>';
  var tuft = '<path d="M40 19 q2-6 7-4 M47 17 q3-5 8-3" stroke="' + col + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
  if(p.sp === "Cachorro"){
    s += '<path class="v36wag" d="M71 56 q15-5 13-19" stroke="' + col + '" stroke-width="6.4" fill="none" stroke-linecap="round"/>';
    s += '<ellipse cx="47" cy="61" rx="25" ry="17" fill="' + col + '"/><ellipse cx="47" cy="67" rx="15" ry="10" fill="#ffffff" opacity=".38"/>';
    s += '<rect x="29" y="70" width="8" height="11" rx="3.6" fill="' + col + '"/><rect x="57" y="70" width="8" height="11" rx="3.6" fill="' + col + '"/>';
    s += '<path d="M31 24 q-9 15-1 25 l8-4 q-3-11-3-21z" fill="' + col + '"/><path d="M63 24 q9 15 1 25 l-8-4 q3-11 3-21z" fill="' + col + '"/>';
    s += '<path d="M32 30 q-4 9-1 16 l4-2 q-1-8-1-14z" fill="rgba(0,0,0,.16)"/><path d="M62 30 q4 9 1 16 l-4-2 q1-8 1-14z" fill="rgba(0,0,0,.16)"/>';
    s += '<circle cx="48" cy="34" r="17.4" fill="' + col + '"/>' + tuft + marksSVG();
    s += '<ellipse cx="48" cy="42" rx="8.6" ry="6.4" fill="#ffffff" opacity=".55"/><ellipse cx="48" cy="38" rx="4.2" ry="3.2" fill="#26221e"/>';
    s += eyesSVG(31) + browsSVG() + blushSVG() + mouthSVG("dog");
  } else if(p.sp === "Gato"){
    s += '<path class="v36wag" d="M69 68 q17 1 15-17" stroke="' + col + '" stroke-width="5.2" fill="none" stroke-linecap="round"/>';
    s += '<ellipse cx="47" cy="63" rx="23" ry="15.4" fill="' + col + '"/><ellipse cx="47" cy="68" rx="13.4" ry="8.6" fill="#ffffff" opacity=".38"/>';
    s += '<ellipse cx="35" cy="77" rx="6.4" ry="3.4" fill="' + col + '"/><ellipse cx="59" cy="77" rx="6.4" ry="3.4" fill="' + col + '"/>';
    s += '<path d="M33 27 l-3-14 12 7z" fill="' + col + '"/><path d="M61 27 l3-14-12 7z" fill="' + col + '"/><path d="M34 23 l-1.4-7 6.4 3.6z" fill="#f2a0a0"/><path d="M60 23 l1.4-7-6.4 3.6z" fill="#f2a0a0"/>';
    s += '<circle cx="47" cy="36" r="16.4" fill="' + col + '"/>' + tuft + marksSVG();
    s += eyesSVG(34) + browsSVG() + blushSVG();
    s += '<path d="M44.4 43 h7.2 l-3.6 4.4z" fill="#e77a8a"/>' + mouthSVG("cat");
    s += '<path d="M14 40 h13 M15 46 l12-1.6 M80 40 H67 M79 46 l-12-1.6" stroke="' + dark + '" stroke-width="1.1" opacity=".45"/>';
  } else if(p.sp === "Coelho"){
    s += '<circle cx="70" cy="68" r="6.4" fill="#ffffff" opacity=".85"/>';
    s += '<ellipse cx="47" cy="64" rx="21" ry="14.4" fill="' + col + '"/><ellipse cx="47" cy="69" rx="12" ry="8" fill="#ffffff" opacity=".4"/>';
    s += '<ellipse cx="35" cy="78" rx="6.6" ry="3.2" fill="' + col + '"/><ellipse cx="59" cy="78" rx="6.6" ry="3.2" fill="' + col + '"/>';
    s += '<ellipse cx="39" cy="15" rx="5" ry="14" fill="' + col + '" transform="rotate(-7 39 15)"/><ellipse cx="56" cy="15" rx="5" ry="14" fill="' + col + '" transform="rotate(7 56 15)"/>';
    s += '<ellipse cx="39" cy="17" rx="2.4" ry="9" fill="#f2a0a0" transform="rotate(-7 39 17)"/><ellipse cx="56" cy="17" rx="2.4" ry="9" fill="#f2a0a0" transform="rotate(7 56 17)"/>';
    s += '<circle cx="47" cy="38" r="15.4" fill="' + col + '"/>' + marksSVG();
    s += eyesSVG(36) + browsSVG() + blushSVG();
    s += '<ellipse cx="47" cy="45" rx="3.2" ry="2.4" fill="#e77a8a"/>' + mouthSVG("bun");
    if(mood !== "sick") s += '<rect x="45.4" y="49" width="3.4" height="4.6" rx="1.2" fill="#ffffff" stroke="rgba(0,0,0,.14)"/>';
  } else {
    s += '<path d="M40 74 l-3 12 M48 76 v12 M56 74 l3 12" stroke="' + col + '" stroke-width="4.4" stroke-linecap="round"/>';
    s += '<rect x="16" y="84" width="64" height="4.6" rx="2.3" fill="#7a5a34"/>';
    s += '<ellipse cx="48" cy="56" rx="17" ry="23" fill="' + col + '"/><ellipse cx="48" cy="62" rx="10.4" ry="14" fill="#ffffff" opacity=".4"/>';
    s += '<ellipse cx="33" cy="54" rx="5.4" ry="12" fill="rgba(0,0,0,.16)" transform="rotate(14 33 54)"/>';
    s += '<path d="M40 15 q2-9 8-10 q-1 7-3 10 M48 13 q4-8 10-7 q-2 7-6 9 M55 15 q6-6 11-3 q-4 6-8 7" stroke="' + col + '" stroke-width="3.6" fill="none" stroke-linecap="round"/>';
    s += '<circle cx="48" cy="29" r="12.4" fill="' + col + '"/>' + marksSVG();
    s += eyesSVG(27, 42, 54, 4.6) + browsSVG() + blushSVG();
    s += '<path d="M53 29 l12 3.4-12 5.4z" fill="#e0a73c"/><path d="M53 36.4 l7 1.4-7 3z" fill="#c78f2a"/>';
    if(mood === "sick") s += '<path d="M38 40 q5 3 10 0" stroke="#5c6b3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  }
  if(mood === "sick") s += '<ellipse cx="48" cy="58" rx="30" ry="24" fill="#86a860" opacity=".20"/><path d="M76 22 q4 6 0 9 q-4-3 0-9" fill="#7fb2e0"/>';
  if(mood === "sleepy") s += '<text x="74" y="24" font-size="14" font-weight="700" fill="#7fb2e0" class="v35-zzz" style="transform-box:fill-box">z</text><text x="84" y="14" font-size="10" font-weight="700" fill="#7fb2e0" class="v35-zzz" style="transform-box:fill-box">z</text>';
  s += "</svg></span>";
  return s;
}
window.petSVG36 = petSVG36;
})();
