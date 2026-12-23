/* ================= CAMPANHAS COM INSCRIÇÃO ================= */
var _evOrigOpenCampaign = openCampaign;
openCampaign = function(id){
  _evOrigOpenCampaign(id);
  var cp = null; CAMPAIGNS.forEach(function(x){ if(x.id === id) cp = x; });
  if(!cp) return;
  var art = document.querySelector("#page-campaign .article");
  if(!art || art.querySelector("[data-ev-camp]")) return;
  var ja = EV_PROTOCOLS.filter(function(p){ return p.tipo === "Inscrição em campanha" && p.servico === id; });
  var div = document.createElement("div");
  div.setAttribute("data-ev-camp", id);
  div.innerHTML = '<div class="ev-panel"><h2>Participe desta campanha</h2><p class="ev-sub">' + (ja.length ? "Você já tem " + ja.length + " inscrição(ões) registrada(s) nesta campanha neste portal — a mais recente é o protocolo <strong>" + esc(ja[0].numero) + "</strong>. Pode inscrever outra pessoa ou outro atendimento abaixo." : "Inscreva-se ou agende seu atendimento: a confirmação sai na hora, com protocolo, e fica guardada no portal.") + '</p>'
    + '<form class="ev-form" data-ev-campform="' + esc(id) + '"><div class="ev-field"><label>Nome completo *</label><input type="text" name="nome" /></div>'
    + '<div class="ev-field"><label>Telefone ou e-mail *</label><input type="text" name="contato" /></div>'
    + '<div class="ev-field full"><label>Observações (opcional)</label><input type="text" name="obs" placeholder="Ex.: levar a caderneta da minha filha · prefiro o sábado de manhã" /></div>'
    + '<p class="ev-msg err hidden" data-ev-msg></p><div class="ev-actions"><button type="submit" class="ev-btn">Confirmar inscrição</button></div></form><div data-ev-result></div></div>';
  art.appendChild(div);
};
document.addEventListener("submit", function(e){
  var f = e.target.closest ? e.target.closest("[data-ev-campform]") : null;
  if(!f) return;
  e.preventDefault();
  var id = f.getAttribute("data-ev-campform");
  var cp = null; CAMPAIGNS.forEach(function(x){ if(x.id === id) cp = x; });
  var nome = f.querySelector('[name="nome"]').value.trim();
  var contato = f.querySelector('[name="contato"]').value.trim();
  var obs = f.querySelector('[name="obs"]').value.trim();
  var msg = f.querySelector("[data-ev-msg]");
  if(!nome || !contato){ if(msg){ msg.textContent = "Informe nome e contato para confirmar a inscrição."; msg.classList.remove("hidden"); } return; }
  var campos = [["Campanha", cp ? cp.title : id], ["Período", cp ? cp.period : ""], ["Contato", contato]];
  if(obs) campos.push(["Observações", obs]);
  var p = evNewProtocol("Inscrição em campanha", id, "Inscrição — " + (cp ? cp.title : id), nome, campos);
  var out = f.parentElement.querySelector("[data-ev-result]");
  if(out) out.innerHTML = evReceiptHTML(p);
  f.reset();
  if(out) out.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

/* ================= NOTÍCIAS: COMENTÁRIOS E COMPARTILHAMENTO ================= */
function evCommentsAll(){ return evGet("comments", {}); }
function evArticleKey(n){ return n.title + " · " + n.date; }
var _evOrigOpenArticle = openArticle;
openArticle = function(idx){
  _evOrigOpenArticle(idx);
  var n = NEWS[idx]; if(!n) return;
  var art = document.querySelector("#page-article .article");
  if(!art) return;
  var old = art.querySelector("[data-ev-article]"); if(old) old.remove();
  var key = evArticleKey(n);
  var comments = evCommentsAll()[key] || [];
  var div = document.createElement("div");
  div.setAttribute("data-ev-article", key);
  div.innerHTML = '<div class="ev-share"><button type="button" data-ev-copy>⧉ Copiar título e resumo</button><button type="button" data-ev-mail>✉ Enviar por e-mail</button><span class="ev-share-msg" data-ev-sharemsg></span></div>'
    + '<div class="ev-comments"><h3>Comentários (' + comments.length + ')</h3>'
    + '<div data-ev-clist>' + (comments.length ? comments.map(function(cm){ return '<div class="ev-comment"><strong>' + esc(cm.nome) + '</strong><small>' + esc(cm.data) + '</small><p>' + esc(cm.texto) + '</p></div>'; }).join("") : '<p style="color:#51614e">Nenhum comentário ainda. Seja a primeira pessoa a comentar esta notícia.</p>') + '</div>'
    + '<form class="ev-form" data-ev-commentform style="margin-top:14px"><div class="ev-field"><label>Seu nome *</label><input type="text" name="nome" /></div>'
    + '<div class="ev-field full"><label>Comentário *</label><textarea name="texto" placeholder="Escreva seu comentário sobre esta notícia…"></textarea></div>'
    + '<p class="ev-msg err hidden" data-ev-msg></p><div class="ev-actions"><button type="submit" class="ev-btn">Publicar comentário</button></div></form></div>';
  art.appendChild(div);
  div.querySelector("[data-ev-copy]").addEventListener("click", function(){
    var txt = n.title + "\n" + n.excerpt + "\n— Portal Oficial do Governo de Echo Valley · " + n.date;
    var m = div.querySelector("[data-ev-sharemsg]");
    function done(){ if(m) m.textContent = "Título e resumo copiados."; }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
    else { var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); }catch(e){} ta.remove(); done(); }
  });
  div.querySelector("[data-ev-mail]").addEventListener("click", function(){
    var a = document.createElement("a");
    a.href = "mailto:?subject=" + encodeURIComponent("Notícia de Echo Valley: " + n.title) + "&body=" + encodeURIComponent(n.title + "\n\n" + n.excerpt + "\n\nPublicado em " + n.date + " no Portal Oficial do Governo de Echo Valley.");
    document.body.appendChild(a); a.click(); a.remove();
  });
};
document.addEventListener("submit", function(e){
  var f = e.target.closest ? e.target.closest("[data-ev-commentform]") : null;
  if(!f) return;
  e.preventDefault();
  var host = f.closest("[data-ev-article]");
  var key = host.getAttribute("data-ev-article");
  var nome = f.querySelector('[name="nome"]').value.trim();
  var texto = f.querySelector('[name="texto"]').value.trim();
  var msg = f.querySelector("[data-ev-msg]");
  if(!nome || !texto){ if(msg){ msg.textContent = "Escreva seu nome e o comentário."; msg.classList.remove("hidden"); } return; }
  var all = evCommentsAll();
  if(!all[key]) all[key] = [];
  all[key].push({ nome: nome, texto: texto, data: todayBR() + " · " + evNowTime() });
  evSet("comments", all);
  var list = host.querySelector("[data-ev-clist]");
  if(list){ list.innerHTML = all[key].map(function(cm){ return '<div class="ev-comment"><strong>' + esc(cm.nome) + '</strong><small>' + esc(cm.data) + '</small><p>' + esc(cm.texto) + '</p></div>'; }).join(""); }
  var h3 = host.querySelector(".ev-comments h3"); if(h3) h3.textContent = "Comentários (" + all[key].length + ")";
  f.reset();
});

/* ================= TRANSPARÊNCIA: CONSULTAS COM RESULTADO ================= */
var EV_TRANS_DATA = {
  orcamento: { titulo: "Execução Orçamentária", linhas: [
    ["Relatório trimestral de execução orçamentária — 3º trimestre", "Publicado no Diário Oficial de 04/10/2026 (edição 1.842)"],
    ["Maiores despesas de capital do período", "Infraestrutura (pavimentação da Av. Norte) e ampliação do Hospital Municipal"],
    ["Audiência pública de prestação de contas", "21/10/2026, às 19h, no auditório da Câmara Municipal"],
    ["Proposta de Orçamento 2027", "Enviada ao Legislativo em 02/10/2026 — em análise na comissão de orçamento"] ] },
  contratos: { titulo: "Contratos e Licitações", linhas: [
    ["Edital de chamamento — plano de expansão digital", "Aberto em 01/10/2026 · integração de serviços dos órgãos federais"],
    ["Contrato — pavimentação da Av. Norte, trecho 2", "Em execução · conclusão prevista para dezembro de 2026"],
    ["Contrato — troca de iluminação pública por LED", "Bairros Centro e Norte concluídos · Bairro do Rio Echo em novembro"],
    ["Política de publicação", "Contratos e aditivos publicados em até 5 dias úteis após a assinatura"] ] },
  gestao: { titulo: "Relatórios de Gestão Fiscal", linhas: [
    ["Relatório Resumido da Execução Orçamentária (RREO)", "Último bimestre publicado junto ao relatório trimestral de 04/10/2026"],
    ["Relatório de Gestão Fiscal (RGF)", "Quadrimestre vigente em publicação na central de acesso à informação"],
    ["Comitê Municipal de Transparência", "Criado pela nova política de transparência digital · recebe sugestões pela Ouvidoria"] ] },
  dados: { titulo: "Dados Abertos e Servidores", linhas: [
    ["Bases publicadas na 1ª etapa", "Transporte público (horários e itinerários) · calendário de coleta por bairro · unidades de saúde e horários · execução orçamentária"],
    ["Catálogo único de dados abertos", "Com descrição, órgão responsável e data da última atualização de cada conjunto"],
    ["Regra de privacidade", "Nenhuma base contém dados pessoais identificáveis (decreto de dados abertos, 22/09/2026)"] ] }
};
(function(){
  var acc = document.getElementById("accordion-transparency");
  if(!acc || !acc.parentElement) return;
  var div = document.createElement("div");
  div.innerHTML = '<div class="ev-panel"><h2>Consultar a Transparência</h2><p class="ev-sub">Escolha o tema e o exercício: a consulta devolve, na hora, o que já está publicado sobre ele neste portal e no Diário Oficial.</p>'
    + '<form class="ev-form" data-ev-transp><div class="ev-field"><label>Tema</label><select name="tema"><option value="orcamento">Execução orçamentária</option><option value="contratos">Contratos e licitações</option><option value="gestao">Gestão fiscal</option><option value="dados">Dados abertos e servidores</option></select></div>'
    + '<div class="ev-field"><label>Exercício</label><select name="ano"><option>2026</option><option>2025</option><option>2024</option></select></div>'
    + '<div class="ev-field full"><label>Palavra-chave (opcional)</label><input type="text" name="termo" placeholder="Ex.: orçamento, LED, coleta…" /></div>'
    + '<div class="ev-actions"><button type="submit" class="ev-btn">Consultar</button></div></form><div data-ev-transp-result></div></div>';
  acc.parentElement.appendChild(div);
})();
document.addEventListener("submit", function(e){
  var f = e.target.closest ? e.target.closest("[data-ev-transp]") : null;
  if(!f) return;
  e.preventDefault();
  var tema = f.querySelector('[name="tema"]').value;
  var ano = f.querySelector('[name="ano"]').value;
  var termo = norm(f.querySelector('[name="termo"]').value);
  var d = EV_TRANS_DATA[tema];
  var out = f.parentElement.querySelector("[data-ev-transp-result]");
  var linhas = d.linhas.filter(function(l){ return !termo || norm(l[0] + " " + l[1]).indexOf(termo) >= 0; });
  if(ano !== "2026") linhas = [];
  if(!linhas.length){ out.innerHTML = '<div class="ev-status-card"><h4>Sem resultados para ' + esc(d.titulo) + ' · ' + esc(ano) + '</h4><p>Nada publicado com esses critérios no acervo digital. Para exercícios anteriores ou documentos específicos, registre um pedido na Ouvidoria ou use o serviço Acesso à Informação — ambos geram protocolo neste portal.</p></div>'; return; }
  out.innerHTML = '<div class="ev-status-card"><h4>' + esc(d.titulo) + ' · exercício de ' + esc(ano) + ' · ' + linhas.length + ' registro(s)</h4><table class="ev-table"><tbody>' + linhas.map(function(l){ return '<tr><th style="width:38%">' + esc(l[0]) + '</th><td>' + esc(l[1]) + '</td></tr>'; }).join("") + '</tbody></table><p style="margin-top:10px">Consulta registrada em ' + todayBR() + ' às ' + evNowTime() + '. Os documentos completos ficam na Biblioteca Pública e no Arquivo Municipal.</p></div>';
});

/* ================= AGENDA DA CIDADE — EVENTOS COM INSCRIÇÃO ================= */
var EV_EVENTS = [
  { id: "audiencia-contas", data: "21/10/2026 · 19h", titulo: "Audiência pública de prestação de contas", local: "Auditório da Câmara Municipal", desc: "Apresentação do relatório trimestral de execução orçamentária, com palavra aberta aos moradores." },
  { id: "vacinacao-estendida", data: "Sábados 17 e 24/10/2026 · 8h às 17h", titulo: "Vacinação em horário estendido", local: "Posto de Saúde Central e Hospital Municipal", desc: "Multivacinação de crianças, idosos e gestantes, sem agendamento — a inscrição ajuda a organizar as filas." },
  { id: "coleta-sangue", data: "Toda quinta · 8h às 12h", titulo: "Coleta de sangue — Hemocentro parceiro", local: "Hospital Municipal", desc: "Uma bolsa salva até quatro vidas. Tenha entre 16 e 69 anos, pese mais de 50 kg e leve documento com foto." },
  { id: "sessao-camara", data: "Toda terça · 19h", titulo: "Sessão ordinária da Câmara Municipal", local: "Plenário da Câmara", desc: "Sessões abertas ao público, com transmissão pela Voz da Cidade, 101,7 FM." },
  { id: "feira-artesanato", data: "Todo sábado · a partir das 8h", titulo: "Feira de artesanato e do produtor", local: "Praça Central e Mercado Municipal", desc: "Artesanato do vale, produtos da agricultura familiar e a torta de maçã da Dona Rita." },
  { id: "festival-cidade", data: "14 a 16/11/2026", titulo: "Festival da Cidade — 78 anos de Echo Valley", local: "Praça Central", desc: "Três dias de música, gastronomia, feira e a tradicional queima de fogos no Parque Echo Valley. Abertura dia 14, às 19h." },
  { id: "contacao-historias", data: "Todo sábado · 9h", titulo: "Contação de histórias infantil", local: "Biblioteca Pública — sala infantil", desc: "Histórias do vale para os primeiros leitores, com as bibliotecárias da casa." }
];
(function(){
  var home = document.getElementById("page-home");
  var band = home ? home.querySelector(".news-band") : null;
  if(!home || !band) return;
  var sec = document.createElement("section");
  sec.className = "section";
  sec.style.paddingTop = "0";
  sec.innerHTML = '<div class="section-head"><div><p class="eyebrow">Calendário oficial</p><h2>Agenda da cidade</h2></div></div>'
    + '<div class="ev-events">' + EV_EVENTS.map(function(ev){
      var ja = EV_PROTOCOLS.filter(function(p){ return p.tipo === "Inscrição em evento" && p.servico === ev.id; });
      return '<div class="ev-event" data-ev-event="' + ev.id + '"><span class="ev-evdate">' + esc(ev.data) + '</span><h3>' + esc(ev.titulo) + '</h3><p><strong>' + esc(ev.local) + '</strong></p><p>' + esc(ev.desc) + '</p>'
        + (ja.length ? '<p style="color:#1d5c39;font-weight:700">Inscrição confirmada · protocolo ' + esc(ja[0].numero) + '</p>' : '')
        + '<form class="ev-form" data-ev-eventform="' + ev.id + '"><div class="ev-field"><label>Seu nome *</label><input type="text" name="nome" /></div><div class="ev-field"><label>Acompanhantes</label><select name="acomp"><option value="0">Só eu</option><option value="1">+1 pessoa</option><option value="2">+2 pessoas</option><option value="3">+3 pessoas</option><option value="4">+4 ou mais</option></select></div><p class="ev-msg err hidden" data-ev-msg></p><div class="ev-actions"><button type="submit" class="ev-btn small">Inscrever-se</button></div></form><div data-ev-result></div></div>';
    }).join("") + '</div>';
  home.insertBefore(sec, band);
})();
document.addEventListener("submit", function(e){
  var f = e.target.closest ? e.target.closest("[data-ev-eventform]") : null;
  if(!f) return;
  e.preventDefault();
  var id = f.getAttribute("data-ev-eventform");
  var ev = null; EV_EVENTS.forEach(function(x){ if(x.id === id) ev = x; });
  var nome = f.querySelector('[name="nome"]').value.trim();
  var msg = f.querySelector("[data-ev-msg]");
  if(!nome){ if(msg){ msg.textContent = "Informe seu nome para confirmar a inscrição."; msg.classList.remove("hidden"); } return; }
  var acomp = f.querySelector('[name="acomp"]').value;
  var p = evNewProtocol("Inscrição em evento", id, "Inscrição — " + (ev ? ev.titulo : id), nome, [["Evento", ev ? ev.titulo : id], ["Quando", ev ? ev.data : ""], ["Local", ev ? ev.local : ""], ["Acompanhantes", acomp === "0" ? "Nenhum" : "+" + acomp]]);
  var out = f.parentElement.querySelector("[data-ev-result]");
  if(out) out.innerHTML = evReceiptHTML(p);
  f.reset();
});

/* ================= BLOCO DE NOTAS PESSOAL DO AGENTE ================= */
function evNotesStore(){ return evGet("notes", {}); }
function evMyNotes(){ if(!currentAgent) return []; return evNotesStore()[currentAgent.username] || []; }
function evSaveMyNotes(list){ if(!currentAgent) return; var all = evNotesStore(); all[currentAgent.username] = list; evSet("notes", all); }
var evNoteEditing = null, evNoteQuery = "";
(function(){
  var unlocked = document.getElementById("personalUnlocked");
  if(!unlocked) return;
  var box = document.createElement("div");
  box.id = "agentNotesBox";
  box.className = "ev-notes";
  var lockBtn = unlocked.querySelector('[data-action="lock-personal"]');
  if(lockBtn) unlocked.insertBefore(box, lockBtn); else unlocked.appendChild(box);
})();
function evRenderNotes(){
  var box = document.getElementById("agentNotesBox");
  if(!box || !currentAgent) return;
  var notes = evMyNotes();
  var shown = notes.filter(function(n){ return !evNoteQuery || norm(n.title + " " + n.body).indexOf(norm(evNoteQuery)) >= 0; });
  var h = '<h3>Bloco de notas pessoal</h3><p class="ev-notes-sub">Notas só suas, ' + esc(currentAgent.name) + ': ficam guardadas neste aparelho, vinculadas ao seu login (' + esc(currentAgent.username) + '), e nenhum outro agente as vê.</p>'
    + '<div class="ev-notes-tools"><input type="search" data-ev-notesearch placeholder="Buscar nas minhas notas…" aria-label="Buscar nas notas" value="' + esc(evNoteQuery) + '" /><button type="button" class="ev-note-new" data-ev-notenew>+ Nova nota</button></div>';
  if(evNoteEditing !== null){
    var cur = evNoteEditing === "" ? { title: "", body: "" } : notes.filter(function(n){ return n.id === evNoteEditing; })[0];
    if(cur) h += '<form class="ev-note-editor" data-ev-noteform><label for="evNoteTitle">Título</label><input type="text" id="evNoteTitle" name="title" value="' + esc(cur.title) + '" placeholder="Título da nota" /><label for="evNoteBody">Texto</label><textarea id="evNoteBody" name="body" placeholder="Escreva livremente…">' + esc(cur.body) + '</textarea><p class="ev-msg err hidden" data-ev-msg style="color:#9e1b32"></p><div class="ev-actions"><button type="submit" class="ev-btn" style="background:#1d3a2a">Salvar nota</button><button type="button" class="ev-btn ghost" data-ev-notecancel>Cancelar</button></div></form>';
  }
  if(!shown.length) h += '<p class="ev-notes-empty">' + (notes.length ? "Nenhuma nota encontrada com essa busca." : "Nenhuma nota ainda. Crie a primeira com o botão “+ Nova nota”.") + '</p>';
  h += shown.map(function(n){
    return '<article class="ev-note-card"><h4>' + esc(n.title || "(sem título)") + '</h4><small>' + esc(n.date) + (n.updated ? ' · editada em ' + esc(n.updated) : '') + '</small><p>' + esc(n.body) + '</p><div class="ev-note-actions"><button type="button" data-ev-noteedit="' + n.id + '">Editar</button><button type="button" class="danger" data-ev-notedel="' + n.id + '">Excluir</button></div></article>';
  }).join("");
  box.innerHTML = h;
  var si = box.querySelector("[data-ev-notesearch]");
  if(si) si.addEventListener("input", function(){ evNoteQuery = si.value; var pos = si.selectionStart; evRenderNotes(); var nsi = box.querySelector("[data-ev-notesearch]"); if(nsi){ nsi.focus(); try{ nsi.setSelectionRange(pos, pos); }catch(e){} } });
}
document.addEventListener("click", function(e){
  var t = e.target;
  if(!t || !t.closest) return;
  if(t.closest("[data-ev-notenew]")){ evNoteEditing = ""; evRenderNotes(); var ti = document.getElementById("evNoteTitle"); if(ti) ti.focus(); return; }
  var ed = t.closest("[data-ev-noteedit]"); if(ed){ evNoteEditing = ed.getAttribute("data-ev-noteedit"); evRenderNotes(); return; }
  if(t.closest("[data-ev-notecancel]")){ evNoteEditing = null; evRenderNotes(); return; }
  var del = t.closest("[data-ev-notedel]");
  if(del){
    if(del.getAttribute("data-confirm") === "1"){
      var id = del.getAttribute("data-ev-notedel");
      evSaveMyNotes(evMyNotes().filter(function(n){ return n.id !== id; }));
      if(evNoteEditing === id) evNoteEditing = null;
      evRenderNotes();
    } else { del.setAttribute("data-confirm", "1"); del.textContent = "Confirmar exclusão?"; }
    return;
  }
});
document.addEventListener("submit", function(e){
  var f = e.target.closest ? e.target.closest("[data-ev-noteform]") : null;
  if(!f) return;
  e.preventDefault();
  var title = f.querySelector('[name="title"]').value.trim();
  var body = f.querySelector('[name="body"]').value.trim();
  var msg = f.querySelector("[data-ev-msg]");
  if(!title && !body){ if(msg){ msg.textContent = "Escreva um título ou um texto para salvar a nota."; msg.classList.remove("hidden"); } return; }
  var notes = evMyNotes();
  if(evNoteEditing && evNoteEditing !== ""){
    notes.forEach(function(n){ if(n.id === evNoteEditing){ n.title = title; n.body = body; n.updated = todayBR() + " · " + evNowTime(); } });
  } else {
    notes.unshift({ id: "n" + Date.now(), title: title, body: body, date: todayBR() + " · " + evNowTime() });
  }
  evSaveMyNotes(notes);
  evNoteEditing = null;
  evRenderNotes();
});
document.getElementById("personalForm").addEventListener("submit", function(){
  setTimeout(function(){
    var un = document.getElementById("personalUnlocked");
    if(un && !un.classList.contains("hidden")) evRenderNotes();
  }, 30);
});
