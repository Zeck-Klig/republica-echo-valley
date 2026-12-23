/* ================= SERVIÇOS COM FLUXO COMPLETO ================= */
var SVC_FLOWS = {
  iptu: { mode: "boleto", titulo: "Emitir 2ª via do IPTU", sub: "Preencha os dados do imóvel para gerar a guia agora. Você pode pagar na hora, aqui mesmo, de forma simulada — e o comprovante fica no protocolo.", submit: "Emitir 2ª via", fields: [
    { name: "nome", label: "Nome do contribuinte", req: 1 },
    { name: "inscricao", label: "Inscrição do imóvel (nº do carnê)", req: 1, ph: "Ex.: 0142" },
    { name: "forma", label: "Forma de pagamento", type: "select", options: ["Cota única — 10% de desconto", "Parcelado em 3x", "Parcelado em 6x", "Parcelado em 10x"] } ] },
  ouvidoria: { titulo: "Registrar manifestação na Ouvidoria", sub: "Reclamação, sugestão, denúncia ou elogio. Toda manifestação gera protocolo e entra na fila de resposta (prazo de até 20 dias).", submit: "Enviar manifestação", fields: [
    { name: "tipo", label: "Tipo de manifestação", type: "select", req: 1, options: ["Reclamação", "Sugestão", "Denúncia", "Elogio", "Solicitação"] },
    { name: "assunto", label: "Assunto", req: 1 },
    { name: "local", label: "Local do fato (rua e bairro)", req: 1 },
    { name: "descricao", label: "Descrição do fato", type: "textarea", req: 1 },
    { name: "nome", label: "Seu nome (opcional — denúncia pode ser anônima)" },
    { name: "contato", label: "Telefone ou e-mail para retorno (opcional)" } ] },
  concursos: { titulo: "Inscrição em concurso / processo seletivo", sub: "Escolha o processo, preencha os dados e guarde o protocolo — ele é a sua confirmação de inscrição.", submit: "Confirmar inscrição", fields: [
    { name: "processo", label: "Processo", type: "select", req: 1, options: ["Processo Seletivo 03/2026 — Agentes comunitários de saúde (inscrições até 30/10/2026)", "Processo Seletivo 04/2026 — Estagiários de nível superior (13/10 a 07/11/2026)"] },
    { name: "nome", label: "Nome completo do candidato", req: 1 },
    { name: "cpf", label: "CPF", req: 1, ph: "000.000.000-00" },
    { name: "contato", label: "E-mail ou telefone", req: 1 } ] },
  saude: { mode: "agenda", titulo: "Agendar consulta ou atendimento", sub: "Escolha a unidade, a especialidade, o dia e o horário. A confirmação sai na hora, com protocolo — e, se você estiver logado na Área do Cidadão, a consulta aparece no seu painel.", submit: "Confirmar agendamento", fields: [
    { name: "unidade", label: "Unidade", type: "select", req: 1, options: ["Posto de Saúde Central — Rua do Comércio, 210", "Hospital Municipal — Av. da Saúde, 500"] },
    { name: "especialidade", label: "Especialidade", type: "select", req: 1, options: ["Clínica geral", "Pediatria", "Ginecologia", "Ortopedia", "Cardiologia", "Oftalmologia", "Odontologia"] },
    { name: "nome", label: "Nome do paciente", req: 1 },
    { name: "data", label: "Data desejada", type: "date", req: 1 },
    { name: "hora", label: "Horário", type: "select", req: 1, options: ["08h00", "08h40", "09h30", "10h10", "11h00", "13h30", "14h10", "15h00", "15h40", "16h20"] },
    { name: "contato", label: "Telefone para lembrete (opcional)" } ] },
  educacao: { titulo: "Matrícula na rede municipal — 2027", sub: "Pré-matrícula on-line para educação infantil e ensino fundamental (período oficial: 05/10 a 20/11/2026). O protocolo garante a vaga na fila de alocação.", submit: "Enviar pré-matrícula", fields: [
    { name: "aluno", label: "Nome completo da criança", req: 1 },
    { name: "nascimento", label: "Data de nascimento da criança", type: "date", req: 1 },
    { name: "serie", label: "Etapa / ano", type: "select", req: 1, options: ["Educação infantil — maternal", "Educação infantil — pré-escola", "1º ano do fundamental", "2º ano do fundamental", "3º ano do fundamental", "4º ano do fundamental", "5º ano do fundamental", "6º ano do fundamental", "7º ano do fundamental", "8º ano do fundamental", "9º ano do fundamental"] },
    { name: "nome", label: "Nome do responsável", req: 1 },
    { name: "contato", label: "Telefone do responsável", req: 1 },
    { name: "transporte", label: "Precisa de transporte escolar?", type: "select", options: ["Não", "Sim — moro a mais de 2 km da escola"] } ] },
  transporte: { titulo: "Solicitar o cartão ValeCard", sub: "O cartão de bilhetagem é gratuito na primeira via. Preencha e retire na Rodoviária ou no posto da Prefeitura com o protocolo em mãos.", submit: "Solicitar ValeCard", fields: [
    { name: "nome", label: "Nome completo", req: 1 },
    { name: "cpf", label: "CPF", req: 1, ph: "000.000.000-00" },
    { name: "tipo", label: "Tipo de cartão", type: "select", req: 1, options: ["Comum", "Estudante — passe livre (rede pública)", "Idoso 65+ — gratuidade", "Vale-transporte — empregador"] },
    { name: "retirada", label: "Local de retirada", type: "select", options: ["Rodoviária — Av. dos Viajantes, 900", "Posto da Prefeitura — Av. Central, 100"] } ] },
  obras: { titulo: "Solicitar reparo ou serviço urbano", sub: "Buraco em via, lâmpada queimada, drenagem, poda e outros reparos. Iluminação tem prazo médio de 5 dias úteis; vias entram na programação da Secretaria de Obras.", submit: "Abrir solicitação", fields: [
    { name: "tipo", label: "Tipo de serviço", type: "select", req: 1, options: ["Lâmpada queimada / iluminação", "Buraco ou dano em via", "Drenagem / bueiro", "Poda de árvore", "Limpeza de terreno ou via", "Sinalização danificada", "Outro"] },
    { name: "endereco", label: "Endereço do local (rua, número, bairro)", req: 1 },
    { name: "descricao", label: "Descrição do problema", type: "textarea", req: 1 },
    { name: "nome", label: "Seu nome (opcional)" },
    { name: "contato", label: "Telefone (opcional)" } ] },
  meioambiente: { titulo: "Agendar coleta de volumosos / entulho", sub: "Móveis, eletrodomésticos e entulho de pequenas reformas: coleta na última quinta do mês, mediante agendamento.", submit: "Agendar coleta", fields: [
    { name: "tipo", label: "Tipo de material", type: "select", req: 1, options: ["Móveis", "Eletrodomésticos", "Entulho de pequena reforma", "Restos de poda e jardim", "Misto"] },
    { name: "endereco", label: "Endereço da coleta", req: 1 },
    { name: "itens", label: "Itens e quantidade aproximada", type: "textarea", req: 1 },
    { name: "nome", label: "Nome do solicitante", req: 1 },
    { name: "contato", label: "Telefone", req: 1 } ] },
  assistencia: { titulo: "Cadastro Único — novo cadastro ou atualização", sub: "Pré-cadastro para o Cadastro Único e para os programas sociais (Vale Família Municipal, Bolsa Família). A equipe do CRAS confirma os dados na visita ou no atendimento presencial.", submit: "Enviar pré-cadastro", fields: [
    { name: "nome", label: "Nome do responsável familiar", req: 1 },
    { name: "cpf", label: "CPF do responsável", req: 1, ph: "000.000.000-00" },
    { name: "moradores", label: "Nº de moradores na casa", type: "select", req: 1, options: ["1", "2", "3", "4", "5", "6 ou mais"] },
    { name: "renda", label: "Renda familiar mensal aproximada", type: "select", req: 1, options: ["Até meio salário mínimo por pessoa", "Até 1 salário mínimo por pessoa", "Até 2 salários mínimos no total", "Acima de 2 salários mínimos no total", "Prefiro informar no CRAS"] },
    { name: "motivo", label: "Motivo", type: "select", options: ["Novo cadastro", "Atualização cadastral (a cada 2 anos)", "Mudança na família (nascimento, mudança, renda)", "Solicitar avaliação para benefício"] },
    { name: "contato", label: "Telefone", req: 1 } ] },
  cultura: { titulo: "Inscrição em oficina, curso ou atividade cultural", sub: "Oficinas gratuitas do Centro Cultural, da Biblioteca e do Museu. A confirmação sai na hora, com protocolo.", submit: "Confirmar inscrição", fields: [
    { name: "atividade", label: "Atividade", type: "select", req: 1, options: ["Oficina de música — Centro Cultural (quartas, 19h)", "Oficina de artes e desenho — Centro Cultural (sextas, 15h)", "Clube de leitura — Biblioteca Pública (sábados, 10h)", "Cinema comunitário — Centro Cultural (sábados, 19h)", "Contação de histórias infantil — Biblioteca (sábados, 9h)", "Visita guiada ao Museu da Cidade (domingos, 10h)"] },
    { name: "nome", label: "Nome do participante", req: 1 },
    { name: "idade", label: "Idade", req: 1, ph: "Ex.: 12" },
    { name: "contato", label: "Telefone ou e-mail do responsável", req: 1 } ] },
  esportes: { titulo: "Inscrição em escolinha esportiva", sub: "Escolinhas gratuitas da Secretaria de Esportes. Natação exige atestado médico, entregue na primeira aula.", submit: "Confirmar inscrição", fields: [
    { name: "modalidade", label: "Modalidade", type: "select", req: 1, options: ["Futebol / futsal — Parque Echo Valley (ter e qui)", "Vôlei — quadra da Escola Municipal (seg e qua, 16h)", "Basquete — quadra da Escola Municipal (seg e qua, 16h)", "Natação — piscina municipal do Parque", "Caminhada orientada — Parque (seg, qua e sex, 7h)"] },
    { name: "aluno", label: "Nome do aluno", req: 1 },
    { name: "idade", label: "Idade do aluno", req: 1, ph: "Ex.: 10" },
    { name: "nome", label: "Nome do responsável", req: 1 },
    { name: "contato", label: "Telefone do responsável", req: 1 } ] },
  acesso: { titulo: "Pedido de informação (Lei de Acesso à Informação)", sub: "Descreva a informação desejada. O prazo legal de resposta é de 20 dias, prorrogável por mais 10 com justificativa — o andamento pode ser consultado pelo protocolo.", submit: "Registrar pedido", fields: [
    { name: "orgao", label: "Órgão ou secretaria", type: "select", req: 1, options: ["Prefeitura — Gabinete", "Secretaria de Economia e Planejamento", "Secretaria de Obras", "Secretaria de Saúde", "Secretaria de Educação", "Secretaria de Meio Ambiente", "Câmara Municipal", "Outro / não sei"] },
    { name: "descricao", label: "Informação desejada (órgão, período e assunto)", type: "textarea", req: 1 },
    { name: "nome", label: "Seu nome", req: 1 },
    { name: "contato", label: "E-mail ou telefone para a resposta", req: 1 } ] },
  "registro-sonoro": { titulo: "Formulário RS-22 — Registro de som ou frequência não identificada", sub: "Preencha com data, horário exato e local. A orientação oficial continua valendo: registre, entregue — e não tente responder ao som.", submit: "Registrar ocorrência RS-22", fields: [
    { name: "nome", label: "Seu nome", req: 1 },
    { name: "data", label: "Data em que ouviu", type: "date", req: 1 },
    { name: "horario", label: "Horário exato (e se se repetiu, em que intervalo)", req: 1, ph: "Ex.: 03h33 — repetiu 22 min depois" },
    { name: "local", label: "Local onde o som foi ouvido", req: 1 },
    { name: "tipo", label: "Tipo de som", type: "select", req: 1, options: ["Zumbido grave em intervalos regulares", "Estação sem nome sintonizada sozinha", "Voz chamando pelo nome", "Som de vento em local fechado", "Sino fora de hora", "Outro som sem origem aparente"] },
    { name: "descricao", label: "Descrição do que foi ouvido", type: "textarea", req: 1 },
    { name: "testemunhas", label: "Mais alguém ouviu junto? Quem? (opcional)" } ] }
};
function evSvcFieldHTML(f){
  var req = f.req ? ' data-req="1"' : '';
  var input;
  var al = ' aria-label="' + esc(f.label) + '"';
  if(f.type === "select") input = '<select name="' + f.name + '"' + req + al + '>' + f.options.map(function(o){ return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join("") + '</select>';
  else if(f.type === "textarea") input = '<textarea name="' + f.name + '"' + req + al + ' placeholder="' + esc(f.ph || "") + '"></textarea>';
  else if(f.type === "date") input = '<input type="date" name="' + f.name + '"' + req + al + ' />';
  else input = '<input type="text" name="' + f.name + '"' + req + al + ' placeholder="' + esc(f.ph || "") + '" autocomplete="off" />';
  var full = (f.type === "textarea") ? " full" : "";
  return '<div class="ev-field' + full + '"><label>' + esc(f.label) + (f.req ? ' *' : '') + '</label>' + input + '</div>';
}
function evBRDate(iso){ if(!iso) return ""; var p = iso.split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso; }
function evRenderServiceFlow(id){
  var main = document.getElementById("svcMain");
  if(!main) return;
  var svc = null; SERVICES.forEach(function(x){ if(x.id === id) svc = x; });
  if(!svc) return;
  if(id === "telefones"){ evRenderPhones(main, svc); return; }
  if(id === "diario"){ evRenderDiario(main, svc); return; }
  var flow = SVC_FLOWS[id] || { titulo: "Solicitar atendimento — " + svc.title, sub: "Preencha o formulário: a solicitação gera protocolo, pode ser acompanhada nesta página e fica guardada no portal.", submit: "Enviar solicitação", fields: [ { name: "nome", label: "Seu nome", req: 1 }, { name: "assunto", label: "Assunto", req: 1 }, { name: "descricao", label: "Descrição da solicitação", type: "textarea", req: 1 }, { name: "contato", label: "Telefone ou e-mail (opcional)" } ] };
  var box = document.createElement("div");
  box.innerHTML = '<div class="ev-panel"><h2>' + esc(flow.titulo) + '</h2><p class="ev-sub">' + esc(flow.sub) + '</p>'
    + '<form class="ev-form" data-ev-svc="' + esc(id) + '">' + flow.fields.map(evSvcFieldHTML).join("")
    + '<p class="ev-msg err hidden" data-ev-msg></p>'
    + '<div class="ev-actions"><button type="submit" class="ev-btn">' + esc(flow.submit) + '</button></div></form>'
    + '<div data-ev-result></div></div>' + evLookupHTML("svc-" + id);
  main.appendChild(box);
}
document.addEventListener("submit", function(e){
  var f = e.target.closest ? e.target.closest("[data-ev-svc]") : null;
  if(!f) return;
  e.preventDefault();
  var id = f.getAttribute("data-ev-svc");
  var flow = SVC_FLOWS[id] || {};
  var msg = f.querySelector("[data-ev-msg]");
  var campos = [], nomeSol = "", valid = true;
  flow.fields.forEach(function(fd){
    var inp = f.querySelector('[name="' + fd.name + '"]');
    var v = inp ? inp.value.trim() : "";
    if(fd.type === "date" && v) v = evBRDate(v);
    if(fd.req && !v) valid = false;
    if(v) campos.push([fd.label.replace(/\s*\(opcional[^)]*\)\s*/i, ""), v]);
    if(fd.name === "nome" && v) nomeSol = v;
  });
  if(!valid){ if(msg){ msg.textContent = "Preencha todos os campos marcados com * para continuar."; msg.classList.remove("hidden"); } return; }
  if(msg) msg.classList.add("hidden");
  var tipoMap = { iptu: "2ª via de boleto", ouvidoria: "Manifestação de Ouvidoria", concursos: "Inscrição em processo seletivo", saude: "Agendamento de consulta", educacao: "Pré-matrícula escolar", transporte: "Solicitação de ValeCard", obras: "Solicitação de reparo urbano", meioambiente: "Agendamento de coleta", assistencia: "Pré-cadastro — Cadastro Único", cultura: "Inscrição em atividade cultural", esportes: "Inscrição em escolinha", acesso: "Pedido de informação (LAI)", "registro-sonoro": "Registro sonoro RS-22" };
  var svc = null; SERVICES.forEach(function(x){ if(x.id === id) svc = x; });
  var titulo = (tipoMap[id] || "Solicitação") + (svc ? " — " + svc.title : "");
  var extra = {};
  if(id === "saude"){
    var un = f.querySelector('[name="unidade"]').value, es = f.querySelector('[name="especialidade"]').value, dt = evBRDate(f.querySelector('[name="data"]').value), hr = f.querySelector('[name="hora"]').value;
    extra.resumo = es + " · " + un.split(" — ")[0] + " · " + dt + " às " + hr;
  }
  var p = evNewProtocol(tipoMap[id] || "Solicitação de serviço", id, titulo, nomeSol, campos, extra);
  var result = f.parentElement.querySelector("[data-ev-result]");
  var extraHTML = "";
  if(id === "iptu"){
    var insc = (f.querySelector('[name="inscricao"]').value || "0000").replace(/\D/g, "") || "0000";
    var base = 180 + (parseInt(insc, 10) % 420);
    var forma = f.querySelector('[name="forma"]').value;
    var valor = forma.indexOf("Cota única") === 0 ? Math.round(base * 0.9) : base;
    var bol = boleto("IPTU 2026 — 2ª via (" + forma + ")", "2026." + insc.padStart(4, "0") + ".9001", "R$ " + valor + ",00", "10/03/2027", "pendente");
    p.boletoNumero = bol.numero;
    extraHTML = '<div class="ev-boleto"><span class="ev-boleto-head">Boleto gerado — ' + esc(bol.desc) + '</span><br />Linha digitável: ' + esc(bol.linha) + '<br />Código de barras: ' + esc(bol.barcode) + '<br />Valor: <strong>' + esc(bol.valor) + '</strong> · Vencimento: ' + esc(bol.vencimento) + '<br />Beneficiário: ' + esc(bol.banco) + '<br /><span data-ev-bolpay="' + esc(p.numero) + '"><button type="button" class="ev-btn small" data-ev-pay="' + esc(p.numero) + '" style="margin-top:10px">Pagar agora (simulado)</button></span></div>';
    evSaveProtocols();
  }
  if(result) result.innerHTML = evReceiptHTML(p, extraHTML);
  f.reset();
  if(result) result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  if(typeof renderCitizenPanel === "function" && typeof currentCitizen !== "undefined" && currentCitizen) renderCitizenPanel();
});
document.addEventListener("click", function(e){
  var b = e.target.closest ? e.target.closest("[data-ev-pay]") : null;
  if(!b) return;
  var p = evFindProtocol(b.getAttribute("data-ev-pay"));
  if(!p || p.pago) return;
  p.pago = true; p.pagoEm = todayBR() + " às " + evNowTime();
  evSaveProtocols();
  var slot = document.querySelector('[data-ev-bolpay="' + p.numero + '"]');
  if(slot) slot.innerHTML = '<span class="ev-paid">PAGO · ' + esc(p.pagoEm) + '</span><br /><span style="font-family:var(--sans);font-size:13.5px">Comprovante: pagamento simulado confirmado · Autenticação EV-' + p.numero.replace(/\D/g, "").slice(-6) + ' · guarde o protocolo ' + esc(p.numero) + '.</span>';
});
var _evOrigOpenService = openService;
openService = function(id){ _evOrigOpenService(id); evRenderServiceFlow(id); };

/* ---------- Telefones úteis: ligação simulada com registro ---------- */
function evRenderPhones(main, svc){
  var nums = [];
  svc.sections.forEach(function(sec){ (sec.list || []).forEach(function(item){ var m = item.match(/^(.*?)\s*[—-]\s*([\d\s()+-]{3,})$/); if(m) nums.push({ nome: m[1].trim(), numero: m[2].trim() }); }); });
  var box = document.createElement("div");
  box.innerHTML = '<div class="ev-panel"><h2>Ligar agora (simulação)</h2><p class="ev-sub">Toque em um número para simular a ligação aqui no portal: a chamada é cronometrada e fica registrada no seu histórico de protocolos.</p>'
    + '<div class="ev-phones">' + nums.map(function(n, i){ return '<button type="button" class="ev-phone" data-ev-call="' + i + '"><strong>' + esc(n.nome) + '</strong><span>' + esc(n.numero) + '</span></button>'; }).join("") + '</div>'
    + '<div data-ev-callbox></div><div data-ev-calllog></div></div>' + evLookupHTML("svc-telefones");
  main.appendChild(box);
  box._nums = nums;
  evRenderCallLog(box);
}
function evRenderCallLog(box){
  var slot = box.querySelector("[data-ev-calllog]");
  if(!slot) return;
  var calls = EV_PROTOCOLS.filter(function(p){ return p.tipo === "Ligação"; });
  if(!calls.length){ slot.innerHTML = ""; return; }
  slot.innerHTML = '<div class="ev-status-card"><h4>Suas ligações registradas neste portal</h4>' + calls.slice(0, 6).map(function(p){ return '<p><strong>' + esc(p.titulo.replace("Ligação para ", "")) + '</strong> · ' + esc(p.campos.map(function(cv){ return cv[1]; }).join(" · ")) + ' · ' + esc(p.data) + ' às ' + esc(p.hora || "") + ' · protocolo ' + esc(p.numero) + '</p>'; }).join("") + '</div>';
}
var evCallTimer = null;
document.addEventListener("click", function(e){
  var b = e.target.closest ? e.target.closest("[data-ev-call]") : null;
  if(b){
    var panel = b.closest(".ev-panel"); if(!panel || !panel.parentElement || !panel.parentElement._nums) return;
    var wrap = panel.parentElement;
    var n = wrap._nums[parseInt(b.getAttribute("data-ev-call"), 10)];
    var slot = wrap.querySelector("[data-ev-callbox]");
    if(!n || !slot) return;
    if(evCallTimer) clearInterval(evCallTimer);
    var started = Date.now();
    slot.innerHTML = '<div class="ev-callbox"><p>Chamando…</p><div class="ev-callnum">' + esc(n.nome) + ' · ' + esc(n.numero) + '</div><div class="ev-calltime" data-ev-clock>00:00</div><button type="button" class="ev-endcall" data-ev-endcall>Encerrar chamada</button></div>';
    slot._call = n; slot._started = started;
    var clock = slot.querySelector("[data-ev-clock]");
    evCallTimer = setInterval(function(){ var s = Math.floor((Date.now() - started) / 1000); var mm = String(Math.floor(s / 60)).padStart(2, "0"), ss = String(s % 60).padStart(2, "0"); if(clock) clock.textContent = mm + ":" + ss; }, 500);
    slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return;
  }
  var end = e.target.closest ? e.target.closest("[data-ev-endcall]") : null;
  if(end){
    var slot2 = end.closest("[data-ev-callbox]");
    if(!slot2 || !slot2._call) return;
    if(evCallTimer){ clearInterval(evCallTimer); evCallTimer = null; }
    var secs = Math.max(1, Math.round((Date.now() - slot2._started) / 1000));
    var dur = Math.floor(secs / 60) + "min " + String(secs % 60).padStart(2, "0") + "s";
    var n2 = slot2._call;
    var p = evNewProtocol("Ligação", "telefones", "Ligação para " + n2.nome, "", [["Número", n2.numero], ["Duração", dur], ["Canal", "Simulação pelo portal"]]);
    slot2.innerHTML = '<div class="ev-status-card"><h4>Chamada encerrada</h4><p>' + esc(n2.nome) + ' (' + esc(n2.numero) + ') · duração ' + esc(dur) + ' · registrada sob o protocolo <strong>' + esc(p.numero) + '</strong>.</p></div>';
    var wrap2 = slot2.closest(".ev-panel") ? slot2.closest(".ev-panel").parentElement : null;
    if(wrap2) evRenderCallLog(wrap2);
  }
});

/* ---------- Diário Oficial: consulta com resultado + cópia autenticada ---------- */
var EV_EDITIONS = [
  { n: "1.842", data: "06/10/2026", atos: "Decreto de regulamentação de dados abertos · Relatório trimestral de execução orçamentária (3º trim./2026) · Edital de chamamento do plano de expansão digital" },
  { n: "1.841", data: "05/10/2026", atos: "Abertura das matrículas da rede municipal 2027 · Portaria de horários da coleta seletiva" },
  { n: "1.840", data: "02/10/2026", atos: "Envio da proposta de Orçamento 2027 · Nomeações da Secretaria de Governo Digital" },
  { n: "1.839", data: "29/09/2026", atos: "Resultado final do Concurso 01/2026 — Professores da rede municipal · Convocações" },
  { n: "1.838", data: "22/09/2026", atos: "Decreto de política de dados abertos (minuta) · Calendário de vacinação 2026" }
];
function evRenderDiario(main, svc){
  var box = document.createElement("div");
  box.innerHTML = '<div class="ev-panel"><h2>Consultar edição do Diário Oficial</h2><p class="ev-sub">Busque por número da edição, data ou palavra do ato (ex.: “matrículas”, “orçamento”, “concurso”).</p>'
    + '<form class="ev-lookup" data-ev-diario><input type="text" name="termo" placeholder="Ex.: 1.842 · 05/10/2026 · matrículas" aria-label="Buscar no Diário Oficial" /><button type="submit" class="ev-btn">Consultar</button></form>'
    + '<div data-ev-diario-result></div></div>' + evLookupHTML("svc-diario");
  main.appendChild(box);
}
document.addEventListener("submit", function(e){
  var f = e.target.closest ? e.target.closest("[data-ev-diario]") : null;
  if(!f) return;
  e.preventDefault();
  var termo = norm(f.querySelector('[name="termo"]').value);
  var out = f.parentElement.querySelector("[data-ev-diario-result]");
  var hits = EV_EDITIONS.filter(function(ed){ return !termo || norm(ed.n + " " + ed.data + " " + ed.atos).indexOf(termo) >= 0; });
  if(!hits.length){ out.innerHTML = '<div class="ev-status-card"><h4>Nenhuma edição localizada</h4><p>Não há edição com esse termo no acervo digital. Edições antigas ficam no Arquivo Municipal (Rua do Arquivo, 12) — ou peça uma cópia autenticada abaixo.</p></div>' + '<p style="margin-top:12px"><button type="button" class="ev-btn ghost small" data-ev-copia="' + esc(f.querySelector('[name="termo"]').value) + '">Solicitar cópia autenticada deste ato</button></p><div data-ev-copia-result></div>'; return; }
  out.innerHTML = hits.map(function(ed){ return '<div class="ev-status-card"><h4>Edição nº ' + esc(ed.n) + ' · ' + esc(ed.data) + '</h4><p>' + esc(ed.atos) + '</p><p><button type="button" class="ev-btn ghost small" data-ev-copia="Edição nº ' + esc(ed.n) + '">Solicitar cópia autenticada desta edição</button></p></div>'; }).join("") + '<div data-ev-copia-result></div>';
});
document.addEventListener("click", function(e){
  var b = e.target.closest ? e.target.closest("[data-ev-copia]") : null;
  if(!b) return;
  var ref = b.getAttribute("data-ev-copia");
  var p = evNewProtocol("Cópia autenticada — Diário Oficial", "diario", "Cópia autenticada — " + ref, "", [["Referência", ref], ["Prazo de emissão", "Até 5 dias úteis — Arquivo Municipal"], ["Retirada", "Biblioteca Pública ou balcão da Prefeitura, com o protocolo"]]);
  var host = b.closest(".ev-panel");
  var out = host ? host.querySelector("[data-ev-copia-result]") : null;
  if(out) out.innerHTML = evReceiptHTML(p);
  if(out) out.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

/* ---------- Consulta de protocolos também na página de Serviços ---------- */
(function(){
  var grid = document.getElementById("fullSvcGrid");
  if(grid && grid.parentElement) grid.parentElement.insertAdjacentHTML("beforeend", evLookupHTML("services-page"));
})();
