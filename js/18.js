/* ================= EXPANSÃO v29 ================= */
/* ---------- 1) RÁDIO: status da estação, sintonia manual corrigida e API do Radio Browser ----------
   Diagnóstico da sintonia: o dial antigo só reconhecia as 4 frequências secretas — a Voz da
   Cidade (101,7 FM) não estava na tabela, o AM começava em 530 kHz (o NDB de 356 kHz era
   inalcançável) e não havia campo para digitar a frequência exata: a busca por texto só
   funcionava escondida dentro da busca de estações. Agora há um sintonizador único
   (tuneFrequency) usado pelo dial, pelo campo de frequência exata, pela busca e pelos
   auxílios de radionavegação. A API do Radio Browser agora descobre os espelhos vivos
   pelo DNS público (all.api.radio-browser.info) e filtra transmissões https — as http são
   bloqueadas pelo navegador em páginas seguras e eram a causa de estações que “não tocam”. */
function setStationStatus(state, label){
  var pill = document.getElementById("radioStatusPill");
  if(pill){ pill.textContent = label; pill.className = "radio-status-pill st-" + state; }
}
var radioStallTimer = null;
function radioClearStall(){ if(radioStallTimer){ clearTimeout(radioStallTimer); radioStallTimer = null; } }
var _playRadioV29 = playRadio;
playRadio = function(){
  var st = radioState.station;
  radioClearStall();
  if(st && st.type === "navaid"){
    stopAllAudio();
    if(!ensureCtx()){ setNowPlaying("Seu navegador não suporta Web Audio."); return; }
    startNavaidAudio(st.id);
    radioState.playing = true; updateRadioUI();
    setStationStatus("live", "SINAL DE AUXÍLIO NO AR");
    return;
  }
  if(st) setStationStatus("loading", "SINTONIZANDO…");
  _playRadioV29();
  var st2 = radioState.station;
  if(st2 && st2.type === "real" && radioState.playing){
    radioStallTimer = setTimeout(function(){
      if(radioState.station && radioState.station.type === "real" && radioState.playing && radioAudio && radioAudio.readyState < 2){
        radioState.playing = false; updateRadioUI();
        setNowPlaying("A estação não respondeu.");
        setStationStatus("err", "INDISPONÍVEL");
        setRealStatus("A transmissão de “" + radioState.station.name + "” não respondeu a tempo — a estação pode estar fora do ar ou não permitir reprodução externa. As estações de Echo Valley, no topo do painel, sempre funcionam.", true);
      }
    }, 12000);
  } else if(radioState.playing){
    setStationStatus("live", "NO AR");
  } else if(st2){
    setStationStatus("idle", "SEM SINAL");
  }
};
var _pauseRadioV29 = pauseRadio;
pauseRadio = function(){ radioClearStall(); _pauseRadioV29(); setStationStatus("idle", "PAUSADO"); };
var _startCityV29 = startCityRadio;
startCityRadio = function(){ _startCityV29(); if(radioState.playing) setStationStatus("live", "NO AR · 101,7 FM"); };
var _updUIV29 = updateRadioUI;
updateRadioUI = function(){
  _updUIV29();
  var st = radioState.station;
  document.querySelectorAll("[data-navaid-card]").forEach(function(el){
    el.classList.toggle("active", !!st && st.type === "navaid" && st.id === el.getAttribute("data-navaid-card"));
  });
};
if(radioAudio){
  radioAudio.addEventListener("playing", function(){
    if(radioState.station && radioState.station.type === "real"){ radioClearStall(); setStationStatus("live", "AO VIVO"); }
  });
  radioAudio.addEventListener("waiting", function(){
    if(radioState.station && radioState.station.type === "real" && radioState.playing) setStationStatus("loading", "CARREGANDO…");
  });
  radioAudio.addEventListener("error", function(){
    if(radioState.station && radioState.station.type === "real" && radioState.playing){ radioClearStall(); setStationStatus("err", "INDISPONÍVEL"); }
  });
}
/* --- API do Radio Browser: descoberta de espelhos + filtro de transmissões https --- */
var RB_DISCOVERED = null;
function rbDiscover(){
  if(RB_DISCOVERED) return RB_DISCOVERED;
  RB_DISCOVERED = fetch("https://all.api.radio-browser.info/json/servers").then(function(r){
    if(!r.ok) throw new Error("http");
    return r.json();
  }).then(function(list){
    var bases = [];
    (list || []).forEach(function(s){ if(s && s.name) bases.push("https://" + s.name + "/json"); });
    return bases.length ? bases : RB_BASES;
  }).catch(function(){ return RB_BASES; });
  return RB_DISCOVERED;
}
rbFetch = function(path){
  return rbDiscover().then(function(bases){
    var i = 0;
    function attempt(){
      if(i >= bases.length) return Promise.reject(new Error("rb-down"));
      var base = bases[i++];
      var ctrl = ("AbortController" in window) ? new AbortController() : null;
      var to = ctrl ? setTimeout(function(){ ctrl.abort(); }, 9000) : null;
      return fetch(base + path, ctrl ? { signal: ctrl.signal } : undefined).then(function(r){
        if(to) clearTimeout(to);
        if(!r.ok) throw new Error("http");
        return r.json();
      }).catch(function(){ if(to) clearTimeout(to); return attempt(); });
    }
    return attempt();
  });
};
searchRealStations = function(){
  var nameEl = document.getElementById("radioSearchName");
  var countryEl = document.getElementById("radioSearchCountry");
  var name = nameEl ? nameEl.value.trim() : "";
  var country = countryEl ? countryEl.value.trim() : "";
  if(name && tuneSecretByText(name)) return;
  setRealStatus("Buscando estações no Radio Browser…", false);
  setStationStatus("loading", "BUSCANDO ESTAÇÕES…");
  var q = "/stations/search?limit=40&hidebroken=true&order=clickcount&reverse=true";
  if(name) q += "&name=" + encodeURIComponent(name);
  if(country) q += "&country=" + encodeURIComponent(country);
  rbFetch(q).then(function(list){
    var mapped = (list || []).filter(function(s){ return (s.url_resolved || s.url); }).map(function(s){
      return { name: s.name || "Estação sem nome", url: s.url_resolved || s.url, country: s.country || "", tags: (s.tags || "").split(",").slice(0, 3).join(", "), bitrate: s.bitrate || 0 };
    });
    var secure = mapped.filter(function(s){ return /^https:\/\//i.test(s.url); });
    rbResults = secure.length ? secure : mapped;
    if(rbResults.length === 0){ setRealStatus("Nenhuma estação encontrada com essa busca no Radio Browser. Tente outro nome ou país.", true); setStationStatus("idle", "SEM SINAL"); }
    else setRealStatus(rbResults.length + " estações reais encontradas — só transmissões seguras (https), que o navegador consegue tocar. Toque numa estação para ouvir ao vivo.", false);
    renderRealList();
  }).catch(function(){
    rbResults = FALLBACK_STATIONS.slice();
    setRealStatus("Não foi possível acessar o diretório do Radio Browser agora — nenhum espelho da API pública respondeu. Mostrando a lista de reserva, com transmissões públicas conhecidas que tocam normalmente:", true);
    setStationStatus("err", "DIRETÓRIO INDISPONÍVEL");
    renderRealList();
  });
};
/* --- Sintonizador único: dial, frequência exata, busca e auxílios passam por aqui --- */
function parseFreqInput(raw){
  var t = (raw == null ? "" : String(raw)).trim().replace(/\s+/g, "");
  if(!t) return null;
  t = t.replace(",", ".");
  if((t.match(/\./g) || []).length > 1) return null;
  var v = parseFloat(t);
  if(isNaN(v) || v <= 0) return null;
  if(v >= 200) return { band: "AM", value: v };
  if(v >= 80) return { band: "FM", value: v };
  return null;
}
function setDialUI(band, value){
  dialBand = band;
  var bam = document.getElementById("dialBandAM"), bfm = document.getElementById("dialBandFM");
  if(bam) bam.classList.toggle("active", band === "AM");
  if(bfm) bfm.classList.toggle("active", band === "FM");
  var range = document.getElementById("dialRange");
  if(range){
    if(band === "AM"){ range.min = "200"; range.max = "1700"; range.step = "1"; }
    else { range.min = "87.5"; range.max = "118"; range.step = "0.1"; }
    range.value = String(value);
  }
  var read = document.getElementById("dialRead");
  if(read) read.textContent = band === "AM" ? (Math.round(value) + " kHz") : (value.toFixed(1).replace(".", ",") + " MHz");
}
function dialSay(t){ var m = document.getElementById("dialMsg"); if(m) m.textContent = t; }
function dialStaticBurst(){
  if(!ensureCtx()) return;
  var src = actx.createBufferSource(); src.buffer = getNoise(); src.loop = true;
  var bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 900; bp.Q.value = 0.5;
  var g = actx.createGain(); var t = actx.currentTime;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.06); g.gain.setValueAtTime(0.05, t + 0.7); g.gain.linearRampToValueAtTime(0, t + 0.95);
  src.connect(bp); bp.connect(g); g.connect(masterGain); src.start(t); src.stop(t + 1.0);
  regNode(src); regNode(bp); regNode(g);
}
function tuneFrequency(band, value){
  setDialUI(band, value);
  toggleRadioPanel(true);
  if(band === "FM" && Math.abs(value - 101.7) <= 0.15){
    startCityRadio();
    dialSay("101,7 FM — a Voz da Cidade entrou no ar: a estação da cidade, com as notícias do dia, a música da casa e a estática certa entre uma coisa e outra.");
    return true;
  }
  for(var i = 0; i < SECRET_DIAL.length; i++){
    var s = SECRET_DIAL[i];
    var tol = s.band === "AM" ? 2 : 0.2;
    if(s.band === band && Math.abs(value - s.freq) <= tol){
      revealSecretStation(s);
      selectFakeStation(s.id, true);
      dialSay("Um sinal se firmou onde o diretório diz que não há nada. Ele não consta em lista nenhuma — só aparece aqui, nesta frequência.");
      return true;
    }
  }
  for(var j = 0; j < NAVAIDS.length; j++){
    var nv = NAVAIDS[j];
    var ntol = nv.band === "AM" ? 3 : 0.12;
    if(nv.band === band && Math.abs(value - nv.freq) <= ntol){
      selectNavaid(nv.id, true);
      dialSay(nv.freqLabel + " — identificador " + nv.ident + " recebido em Morse (" + morseText(nv.ident) + "). Auxílio de radionavegação no ar: confira o identificador antes de confiar no rumo.");
      return true;
    }
  }
  stopAllAudio();
  radioState.station = null; radioState.playing = false; updateRadioUI();
  dialStaticBurst();
  setStationStatus("idle", "SEM SINAL");
  setNowPlaying("Só estática em " + (band === "AM" ? Math.round(value) + " kHz" : value.toFixed(1).replace(".", ",") + " MHz") + " — nenhuma estação nesse ponto do dial.");
  dialSay("Só estática nessa frequência. O espectro é grande, e quase tudo nele é silêncio.");
  return false;
}
tuneDial = function(){
  var range = document.getElementById("dialRange");
  if(!range) return false;
  return tuneFrequency(dialBand, parseFloat(range.value));
};
var _tstV29 = tuneSecretByText;
tuneSecretByText = function(text){
  var p = parseFreqInput(text);
  if(p) return tuneFrequency(p.band, p.value);
  return _tstV29(text);
};
/* ---------- 2) RADIONAVEGAÇÃO AÉREA — auxílios rádio de Echo Valley ---------- */
var MORSE_MAP = { A:".-", B:"-...", C:"-.-.", D:"-..", E:".", F:"..-.", G:"--.", H:"....", I:"..", J:".---", K:"-.-", L:".-..", M:"--", N:"-.", O:"---", P:".--.", Q:"--.-", R:".-.", S:"...", T:"-", U:"..-", V:"...-", W:".--", X:"-..-", Y:"-.--", Z:"--..", "0":"-----", "1":".----", "2":"..---", "3":"...--", "4":"....-", "5":".....", "6":"-....", "7":"--...", "8":"---..", "9":"----." };
function morseText(s){ return String(s || "").toUpperCase().split("").map(function(ch){ return MORSE_MAP[ch] || ""; }).filter(function(x){ return x; }).join(" "); }
var NAVAIDS = [
  { id:"evv", kind:"VOR/DME", name:"VOR/DME EVV — “Vale”", band:"FM", freq:113.4, freqLabel:"113,40 MHz", ident:"EVV",
    loc:"Morro do Farol, 4,2 NM a nordeste do Aeródromo Municipal de Echo Valley (SBEV)",
    range:"40 NM · até 25.000 ft",
    type:"Auxílio de rota e aproximação — VOR com DME associado (canal 81X): rumo e distância ao campo",
    anomaly:"Anomalia registrada: entre 03h33 e 03h55, pilotos relatam o identificador EVV substituído por três letras que nenhum boletim reconhece. A Secretaria atribui o fato a “propagação anômala” e não abriu investigação." },
  { id:"ev", kind:"NDB", name:"NDB EV — “Echo”", band:"AM", freq:356, freqLabel:"356 kHz", ident:"EV",
    loc:"Sobre o Aeródromo Municipal de Echo Valley (SBEV), junto à cabeceira 09",
    range:"25 NM",
    type:"Auxílio de não-precisão — marca a posição do campo para aproximação pelo vale",
    anomaly:"" },
  { id:"vl", kind:"NDB", name:"NDB VL — “Vento”", band:"AM", freq:412, freqLabel:"412 kHz", ident:"VL",
    loc:"Serra do Vento Escuro, 11 NM a noroeste do campo",
    range:"15 NM (nominal)",
    type:"Auxílio de rota — corredor do vale, setor noroeste",
    anomaly:"Anomalia registrada: consta “em manutenção” desde 1999, mas o sinal continua no ar — e o boletim nunca foi corrigido. Em madrugadas de vento escuro, o identificador às vezes transmite uma letra a mais (V L W) e o sinal some por exatos 22 minutos. Sintonize e ouça o identificador se repetir." }
];
function scheduleMorseIdent(word){
  var unit = 0.09, t = actx.currentTime + 0.15;
  String(word).split("").forEach(function(ch){
    var code = MORSE_MAP[ch];
    if(!code){ t += unit * 3; return; }
    code.split("").forEach(function(sym){
      var dur = (sym === "." ? 1 : 3) * unit;
      var o = actx.createOscillator(); o.type = "sine"; o.frequency.value = 840;
      var g = actx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 0.012); g.gain.setValueAtTime(0.06, t + Math.max(0.02, dur - 0.012)); g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g); g.connect(masterGain); o.start(t); o.stop(t + dur + 0.05); regNode(o); regNode(g);
      t += dur + unit;
    });
    t += unit * 2;
  });
}
function navaidById(id){ var found = null; NAVAIDS.forEach(function(x){ if(x.id === id) found = x; }); return found; }
function startNavaidAudio(id){
  var nv = navaidById(id);
  if(!nv) return;
  var src = actx.createBufferSource(); src.buffer = getNoise(); src.loop = true;
  var bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1000; bp.Q.value = 0.5;
  var g = actx.createGain(); g.gain.value = 0.016;
  src.connect(bp); bp.connect(g); g.connect(masterGain); src.start(); regNode(src); regNode(bp); regNode(g);
  var reps = 0;
  function ident(){
    var word = nv.ident;
    if(nv.id === "vl" && reps > 0 && reps % 3 === 2) word = "VLW";
    scheduleMorseIdent(word);
    reps++;
  }
  ident();
  regTimer(setInterval(ident, 6500));
  setNowPlaying("Auxílio " + nv.ident + " · " + nv.freqLabel + " — identificador em Morse: " + morseText(nv.ident) + ". " + nv.loc + ".");
}
function selectNavaid(id, autoplay){
  var nv = navaidById(id);
  if(!nv) return;
  radioState.station = { type: "navaid", id: nv.id, name: nv.name + " · " + nv.freqLabel };
  updateRadioUI();
  if(autoplay) playRadio();
  else setNowPlaying(nv.name + " — " + nv.freqLabel + ". Identificador " + nv.ident + " em Morse (" + morseText(nv.ident) + ").");
}
function renderNavaids(){
  var el = document.getElementById("navaidList");
  if(!el) return;
  el.innerHTML = NAVAIDS.map(function(nv){
    return '<div class="station-item navaid-card" data-navaid-card="' + nv.id + '">'
      + '<span class="freq">' + esc(nv.freqLabel) + ' · ' + esc(nv.kind) + '</span>'
      + '<h4>' + esc(nv.name) + '</h4>'
      + '<p><strong>Identificador:</strong> ' + esc(nv.ident) + ' · Morse: <span class="morse">' + esc(morseText(nv.ident)) + '</span><br />'
      + '<strong>Localização:</strong> ' + esc(nv.loc) + '<br />'
      + '<strong>Alcance:</strong> ' + esc(nv.range) + '<br />'
      + '<strong>Tipo de auxílio:</strong> ' + esc(nv.type) + '</p>'
      + (nv.anomaly ? '<p class="navaid-anomaly">' + esc(nv.anomaly) + '</p>' : '')
      + '<button type="button" class="dial-tune navaid-tune" data-navaid-tune="' + nv.id + '">Sintonizar auxílio</button>'
      + '</div>';
  }).join("");
}
document.addEventListener("click", function(e){
  var b = e.target && e.target.closest ? e.target.closest("[data-navaid-tune]") : null;
  if(!b) return;
  var nv = navaidById(b.getAttribute("data-navaid-tune"));
  if(nv) tuneFrequency(nv.band, nv.freq);
});
(function initRadioV29(){
  var fm = document.getElementById("dialBandFM");
  if(fm) fm.addEventListener("click", function(){ setDialUI("FM", 87.5); });
  var am = document.getElementById("dialBandAM");
  if(am) am.addEventListener("click", function(){ setDialUI("AM", 530); });
  var form = document.getElementById("dialTypedForm");
  if(form) form.addEventListener("submit", function(e){
    e.preventDefault();
    var inp = document.getElementById("dialFreqInput");
    var p = parseFreqInput(inp ? inp.value : "");
    if(!p){ dialSay("Não reconheci essa frequência. Digite como nos exemplos: 101,7 (FM, em MHz) ou 777.777 (AM, em kHz)."); return; }
    tuneFrequency(p.band, p.value);
  });
  renderNavaids();
})();
/* ---------- 3+4) CONTA MORADOR DO MESTRE: sem seções pessoais; Moradores e Players como abas de topo ---------- */
var MASTER_HIDE_TABS = ["endereco", "planta", "documentos", "familia", "veiculo", "beneficios", "vacinas", "consultas", "protocolos"];
var evCitFilter = "moradores";
function evEnsureProfileTabs(){
  var tabs = document.getElementById("citizenTabs");
  if(tabs && !tabs.querySelector('[data-ctab="moradores"]')){
    [["moradores", "Moradores"], ["players", "Players"]].forEach(function(pair){
      var b = document.createElement("button");
      b.type = "button"; b.setAttribute("data-ctab", pair[0]); b.setAttribute("data-master-tab", "1");
      b.textContent = pair[1]; b.style.display = "none";
      tabs.appendChild(b);
    });
  }
  if(!document.getElementById("citizenPaneMoradores")){
    var refP = document.getElementById("citizenPaneProtocolos");
    if(refP && refP.parentNode){
      var pm = document.createElement("div");
      pm.id = "citizenPaneMoradores"; pm.className = "citizen-pane hidden";
      pm.innerHTML = "<h2>Moradores</h2>"
        + '<p class="cit-profiles-sub">Moradores comuns e NPCs da cidade, em perfis clicáveis: toque em um perfil para abrir os dados daquela conta, o <strong>saldo ativo</strong> no Banco do Vale e o extrato — e para editar ou excluir o morador, sem entrar na Central.</p>'
        + '<div class="res-actions" style="margin:4px 0 6px"><button type="button" data-cp-new style="background:#1d5c39;color:#fff;border-color:#1d5c39">+ Cadastrar novo morador NPC</button></div>'
        + '<div id="citResRoot"></div>';
      refP.parentNode.insertBefore(pm, refP.nextSibling);
      var pp = document.createElement("div");
      pp.id = "citizenPanePlayers"; pp.className = "citizen-pane hidden";
      pp.innerHTML = "<h2>Players</h2>"
        + '<p class="cit-profiles-sub">Moradores-Players da campanha Whogere, em perfis clicáveis: toque em um perfil para abrir os dados da conta, o <strong>saldo ativo</strong> e — na ficha de personagem — o <strong>inventário</strong> e a Área do Mestre.</p>';
      pm.parentNode.insertBefore(pp, pm.nextSibling);
    }
  }
}
evCitResRender = function(){
  var root = document.getElementById("citResRoot");
  if(!root) return;
  if(!evCitIsMaster()){ root.innerHTML = ""; return; }
  var list = CITIZENS.filter(function(c){
    return evCitFilter === "players" ? c.accountType === "player" : c.accountType !== "player";
  });
  var cards = list.map(function(c){
    var ficha = whgFichaOf(c.username);
    var classe = (c.accountType === "player" && ficha && ficha.classe && WHG_CLASSES[ficha.classe]) ? WHG_CLASSES[ficha.classe].nome : null;
    var saldo = bankIsMaster(c.username) ? "∞" : fmtBRL(bankBalance(c.username));
    return '<button type="button" class="profile-card' + (evCitDetail === c.username ? " sel" : "") + '" data-cp-open="' + escA(c.username) + '">'
      + '<span class="profile-avatar">' + avatarInnerHTML(c) + "</span>"
      + '<span class="profile-name">' + esc(c.name) + "</span>"
      + resTypeBadge(c)
      + '<span class="profile-meta">' + esc(c.username) + "</span>"
      + (c.accountType === "player"
          ? '<span class="profile-meta">' + (classe ? "Classe: " + esc(classe) : "Classe ainda não escolhida") + "</span>"
          : "")
      + '<span class="profile-saldo">Saldo ativo: <strong>' + saldo + "</strong></span>"
      + "</button>";
  }).join("");
  root.innerHTML = '<div class="profile-grid">' + (cards || '<p style="color:#46543f">Nenhum perfil nesta seção ainda.</p>') + "</div>"
    + '<div id="citResDetailSlot"></div><div id="citResFormSlot"></div><div id="citResFichaSlot"></div>';
  if(evCitDetail) evCitResDetailRender();
  if(evCitEditing) evCitResFormRender();
  if(evCitViewing) evCitResFichaRender();
};
evMasterCitizenView = function(c){
  _evMasterCitV28(c);
  MASTER_HIDE_TABS.forEach(function(k){
    var b = document.querySelector('#citizenTabs [data-ctab="' + k + '"]');
    if(b) b.style.display = "none";
  });
  evEnsureProfileTabs();
  document.querySelectorAll('#citizenTabs [data-master-tab]').forEach(function(b){ b.style.display = ""; });
  var pane = document.getElementById("citizenPaneDados");
  if(pane){
    pane.innerHTML = pane.innerHTML.replace("ficam nas abas <strong>Boletos</strong> e <strong>Banco · Minha Conta</strong>", "ficam na aba <strong>Banco · Minha Conta</strong>. Os perfis dos moradores e dos players — dados, saldo ativo, ficha e inventário — ficam nas abas <strong>Moradores</strong> e <strong>Players</strong>, no topo do painel");
    if(!pane.querySelector(".avatar-picker")){
      var wrap = document.createElement("div");
      wrap.className = "master-avatar-wrap";
      wrap.innerHTML = avatarPickerHTML(c.avatar || "")
        + '<div class="ficha-actions" style="margin-top:10px"><button type="button" class="btn btn-ghost" data-master-avatar-save>SALVAR FOTO DE PERFIL</button><span class="ficha-msg" data-master-avatar-msg role="status" aria-live="polite"></span></div>';
      var pf = document.getElementById("masterPassForm");
      if(pf) pane.insertBefore(wrap, pf); else pane.appendChild(wrap);
    }
  }
  if(MASTER_HIDE_TABS.indexOf(citizenTab) >= 0) setCitizenTab("dados");
  if(citizenTab === "moradores" || citizenTab === "players"){
    var root = document.getElementById("citResRoot");
    var target = document.getElementById(citizenTab === "moradores" ? "citizenPaneMoradores" : "citizenPanePlayers");
    if(root && target && root.parentNode !== target) target.appendChild(root);
    evCitFilter = citizenTab;
    evCitResRender();
  }
};
var _setCitTabV29 = setCitizenTab;
setCitizenTab = function(tab){
  _setCitTabV29(tab);
  var pm = document.getElementById("citizenPaneMoradores");
  var pp = document.getElementById("citizenPanePlayers");
  if(pm) pm.classList.toggle("hidden", tab !== "moradores");
  if(pp) pp.classList.toggle("hidden", tab !== "players");
  if(tab === "moradores" || tab === "players"){
    var root = document.getElementById("citResRoot");
    var pane = tab === "moradores" ? pm : pp;
    if(root && pane && root.parentNode !== pane) pane.appendChild(root);
    if(evCitFilter !== tab){ evCitFilter = tab; evCitDetail = null; evCitEditing = null; evCitViewing = null; }
    evCitResRender();
  }
};
/* ---------- 5) FOTOS DE PERFIL ESTILO NETFLIX ---------- */
var AVATAR_PRESETS = [];
[["cat","guard","Gato — Guarda"],["cat","fool","Gato — O Louco"],["cat","werewolf","Gato — Lobisomem"],["cat","witch","Gato — Bruxa"],["cat","villagers","Gato — Aldeões"],["cat","cupid","Gato — Cupido"],["cat","prophet","Gato — Profeta"],["cat","wolfking","Gato — Rei Lobo"],["cat","hunter","Gato — Caçador"],["cat","whitewolf","Gato — Rei Lobo Branco"],
 ["crt","knight","Criatura — Cavaleiro"],["crt","dragon","Criatura — Dragão"],["crt","spirit","Criatura — Espírito"],["crt","zombie","Criatura — Zumbi"],["crt","merfolk","Criatura — Tritão"],["crt","wolf","Criatura — Lobo"],["crt","ooze","Criatura — Gosma"],["crt","vampire","Criatura — Vampiro"],["crt","treasure","Criatura — Tesouro"],
 ["bnr","barbarian","Brasão — Bárbaro"],["bnr","bloodhunter","Brasão — Caçador de Sangue"],["bnr","warlock","Brasão — Bruxo"],["bnr","sorcerer","Brasão — Feiticeiro"],["bnr","cleric","Brasão — Clérigo"],["bnr","monk","Brasão — Monge"],["bnr","bard","Brasão — Bardo"],["bnr","fighter","Brasão — Guerreiro"],["bnr","dm","Brasão — Mestre (DM)"],["bnr","wizard","Brasão — Mago"],["bnr","rogue","Brasão — Ladino"],["bnr","ranger","Brasão — Patrulheiro"],["bnr","alchemist","Brasão — Alquimista"],["bnr","druid","Brasão — Druida"],["bnr","paladin","Brasão — Paladino"],["bnr","artificer","Brasão — Artífice"],
 ["pin","barbarian","Pin — Bárbaro"],["pin","bard","Pin — Bardo"],["pin","cleric","Pin — Clérigo"],["pin","druid","Pin — Druida"],["pin","artificer","Pin — Artífice"],["pin","fighter","Pin — Guerreiro"],["pin","monk","Pin — Monge"],["pin","paladin","Pin — Paladino"],["pin","ranger","Pin — Patrulheiro"],["pin","dm","Pin — Dungeon Master"],["pin","rogue","Pin — Ladino"],["pin","sorcerer","Pin — Feiticeiro"],["pin","warlock","Pin — Bruxo"],["pin","wizard","Pin — Mago"],["pin","bloodhunter","Pin — Caçador de Sangue"],
 ["ani","druid","Animal — Druida"],["ani","ranger","Animal — Patrulheiro"],["ani","cleric","Animal — Clérigo"],["ani","paladin","Animal — Paladino"],["ani","artificer","Animal — Artífice"],["ani","fighter","Animal — Guerreiro"],["ani","monk","Animal — Monge"],["ani","gamemaster","Animal — Mestre de Jogo"],["ani","warlock","Animal — Bruxo"],["ani","sorcerer","Animal — Feiticeiro"],["ani","barbarian","Animal — Bárbaro"],["ani","gunslinger","Animal — Pistoleiro"],["ani","wizard","Animal — Mago"],["ani","bard","Animal — Bardo"],["ani","rogue","Animal — Ladino"]
].forEach(function(t){ AVATAR_PRESETS.push({ src: "assets/avatars/av-" + t[0] + "-" + t[1] + ".jpg", name: t[2] }); });
[["cat","Gato do Vale — desenho"],["wolf","Lobo — desenho"],["dragon","Dragão — desenho"],["owl","Coruja — desenho"],["fox","Raposa — desenho"],["corvo","Corvo — desenho"],["lua","Lua do Vale — desenho"],["radio","Torre de Rádio — desenho"]].forEach(function(t){ AVATAR_PRESETS.push({ svg: t[0], name: t[1] }); });
function avatarSVG(kind){
  var bg = "#241d3f", inner = "";
  if(kind === "cat"){ bg = "#2b2350"; inner = '<circle cx="50" cy="56" r="26" fill="#17122b"/><path d="M28 40 L24 18 L44 30 Z" fill="#17122b"/><path d="M72 40 L76 18 L56 30 Z" fill="#17122b"/><circle cx="41" cy="54" r="3.4" fill="#f2b13c"/><circle cx="59" cy="54" r="3.4" fill="#f2b13c"/><path d="M46 66 Q50 69 54 66" stroke="#f2b13c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M14 58 L30 60 M15 68 L30 65 M86 58 L70 60 M85 68 L70 65" stroke="#8f86b8" stroke-width="1.6" stroke-linecap="round"/>'; }
  else if(kind === "wolf"){ bg = "#20303c"; inner = '<path d="M26 30 L34 52 L50 84 L66 52 L74 30 L60 40 L50 34 L40 40 Z" fill="#aebdc9"/><circle cx="41" cy="54" r="3" fill="#10161c"/><circle cx="59" cy="54" r="3" fill="#10161c"/><path d="M46 68 L54 68 L50 74 Z" fill="#10161c"/>'; }
  else if(kind === "dragon"){ bg = "#123528"; inner = '<circle cx="50" cy="54" r="24" fill="#2e7d4f"/><path d="M30 36 L22 20 L38 28 Z M70 36 L78 20 L62 28 Z" fill="#2e7d4f"/><circle cx="41" cy="50" r="3.4" fill="#ffd97a"/><circle cx="59" cy="50" r="3.4" fill="#ffd97a"/><path d="M38 66 Q50 60 62 66" stroke="#ffd97a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="44" cy="61" r="1.8" fill="#0d2417"/><circle cx="56" cy="61" r="1.8" fill="#0d2417"/>'; }
  else if(kind === "owl"){ bg = "#3a2a16"; inner = '<ellipse cx="50" cy="55" rx="25" ry="28" fill="#8a6742"/><circle cx="41" cy="50" r="8" fill="#f4efdc"/><circle cx="59" cy="50" r="8" fill="#f4efdc"/><circle cx="41" cy="50" r="3.4" fill="#171208"/><circle cx="59" cy="50" r="3.4" fill="#171208"/><path d="M46 60 L54 60 L50 66 Z" fill="#f2b13c"/>'; }
  else if(kind === "fox"){ bg = "#40220f"; inner = '<path d="M24 26 L40 40 L50 34 L60 40 L76 26 L74 56 Q72 78 50 84 Q28 78 26 56 Z" fill="#d97b2f"/><path d="M38 62 Q50 84 62 62 Q50 70 38 62 Z" fill="#f7ead9"/><circle cx="40" cy="52" r="3" fill="#241305"/><circle cx="60" cy="52" r="3" fill="#241305"/><path d="M46 66 L54 66 L50 71 Z" fill="#241305"/>'; }
  else if(kind === "corvo"){ bg = "#1d1d26"; inner = '<ellipse cx="50" cy="58" rx="20" ry="24" fill="#0c0c12"/><circle cx="50" cy="38" r="13" fill="#0c0c12"/><circle cx="46" cy="36" r="2.6" fill="#c9403d"/><path d="M58 40 L76 46 L58 50 Z" fill="#f2b13c"/><path d="M34 30 Q50 16 66 30" stroke="#3c3c52" stroke-width="2.4" fill="none"/>'; }
  else if(kind === "lua"){ bg = "#141b33"; inner = '<path d="M64 18 A34 34 0 1 0 64 82 A26 26 0 1 1 64 18 Z" fill="#f2d06b"/><circle cx="70" cy="30" r="3.4" fill="#fff3c4"/><path d="M70 56 l1.8 4.2 4.2 1.8 -4.2 1.8 -1.8 4.2 -1.8 -4.2 -4.2 -1.8 4.2 -1.8 Z" fill="#fff3c4"/>'; }
  else { bg = "#0f2c1e"; inner = '<path d="M50 84 L62 34 L38 34 Z" fill="#c9ab54"/><circle cx="50" cy="30" r="5" fill="#f2b13c"/><path d="M32 22 A22 22 0 0 1 68 22 M26 14 A32 32 0 0 1 74 14" stroke="#6cf2b0" stroke-width="3" fill="none" stroke-linecap="round"/>'; }
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="' + bg + '"/>' + inner + '</svg>';
}
function avatarShapeOf(val){
  var v = String(val || "");
  if(v.indexOf("svg:") === 0) return "drawn";
  if(v.indexOf("data:") === 0) return "photo";
  var m = v.match(/av-(bnr|cat|crt|pin|ani)-/);
  if(m){
    if(m[1] === "bnr") return "banner";
    if(m[1] === "pin") return "pin";
    if(m[1] === "ani") return "sticker";
    return "card";
  }
  return "photo";
}
function avatarInnerHTML(c){
  if(c && c.avatar){
    if(c.avatar.indexOf("svg:") === 0) return '<span class="avimg avimg-drawn">' + avatarSVG(c.avatar.slice(4)) + "</span>";
    return '<img class="avimg avimg-' + avatarShapeOf(c.avatar) + '" src="' + escA(c.avatar) + '" alt="" />';
  }
  return esc(resInitials(c ? c.name : "?"));
}
function avatarGalleryOpts(cur){
  var h = '<button type="button" class="avatar-opt avatar-none' + (!cur ? " sel" : "") + '" data-avatar-pick="">Iniciais</button>';
  AVATAR_PRESETS.forEach(function(p){
    var val = p.svg ? ("svg:" + p.svg) : p.src;
    var shape = p.svg ? "drawn" : avatarShapeOf(p.src);
    h += '<button type="button" class="avatar-opt avs-' + shape + (cur === val ? " sel" : "") + '" data-avatar-pick="' + escA(val) + '" title="' + escA(p.name) + '" aria-label="Foto de perfil: ' + escA(p.name) + '">' + (p.svg ? '<span class="avimg avimg-drawn">' + avatarSVG(p.svg) + "</span>" : '<img class="avimg avimg-' + shape + '" src="' + p.src + '" alt="" loading="lazy" />') + '</button>';
  });
  return h;
}
function avatarPickerHTML(current){
  var cur = current || "";
  return '<div class="avatar-picker">'
    + '<span class="avatar-picker-label">Foto de perfil</span>'
    + '<div class="avatar-current"><span class="avatar-preview" data-avatar-preview>' + (cur ? avatarInnerHTML({ avatar: cur, name: "?" }) : "?") + '</span><p>Escolha uma foto pronta da galeria ou envie a sua própria imagem. A foto aparece no cartão do perfil, na ficha de personagem e no cabeçalho da conta.</p></div>'
    + '<div class="avatar-gallery" role="group" aria-label="Galeria de fotos de perfil">' + avatarGalleryOpts(cur) + '</div>'
    + '<label class="avatar-upload">Enviar minha própria imagem<input type="file" accept="image/*" data-avatar-upload /></label>'
    + '<input type="hidden" class="avatar-value" value="' + escA(cur) + '" />'
    + '</div>';
}
function avatarPickerValue(scope){
  var inp = scope ? scope.querySelector(".avatar-value") : null;
  return inp ? inp.value : "";
}
function avatarSetPicker(picker, val){
  var inp = picker.querySelector(".avatar-value");
  if(inp) inp.value = val || "";
  picker.querySelectorAll("[data-avatar-pick]").forEach(function(b){ b.classList.toggle("sel", (b.getAttribute("data-avatar-pick") || "") === (val || "")); });
  var prev = picker.querySelector("[data-avatar-preview]");
  if(prev) prev.innerHTML = val ? avatarInnerHTML({ avatar: val, name: "?" }) : "?";
}
document.addEventListener("click", function(e){
  var b = e.target && e.target.closest ? e.target.closest("[data-avatar-pick]") : null;
  if(b){
    var picker = b.closest(".avatar-picker");
    if(picker) avatarSetPicker(picker, b.getAttribute("data-avatar-pick") || "");
    return;
  }
  var ms = e.target && e.target.closest ? e.target.closest("[data-master-avatar-save]") : null;
  if(ms && currentCitizen){
    var pane = document.getElementById("citizenPaneDados");
    var pk = pane ? pane.querySelector(".avatar-picker") : null;
    if(!pk) return;
    currentCitizen.avatar = avatarPickerValue(pk);
    evSaveCitizenRecord(currentCitizen);
    renderCitizenPanel();
    var pane2 = document.getElementById("citizenPaneDados");
    var msg2 = pane2 ? pane2.querySelector("[data-master-avatar-msg]") : null;
    if(msg2){ msg2.textContent = "Foto de perfil salva."; msg2.className = "ficha-msg ok"; }
  }
});
document.addEventListener("change", function(e){
  var inp = e.target && e.target.closest ? e.target.closest("[data-avatar-upload]") : null;
  if(!inp || !inp.files || !inp.files[0]) return;
  var picker = inp.closest(".avatar-picker");
  if(!picker) return;
  var reader = new FileReader();
  reader.onload = function(){
    var img = new Image();
    img.onload = function(){
      var size = 224, cv = document.createElement("canvas");
      cv.width = size; cv.height = size;
      var ctx = cv.getContext("2d");
      var scale = Math.max(size / img.width, size / img.height);
      var w = img.width * scale, h = img.height * scale;
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
      var url = "";
      try{ url = cv.toDataURL("image/jpeg", 0.82); }catch(err){}
      if(url) avatarSetPicker(picker, url);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(inp.files[0]);
});
/* cadastro externo: galeria do formulário + aplicar a foto ao concluir o cadastro */
(function(){
  var pk = document.getElementById("regAvatarPicker");
  if(pk){
    var gal = pk.querySelector("[data-avatar-gallery]");
    if(gal) gal.innerHTML = avatarGalleryOpts("");
    var hid = document.getElementById("regAvatarValue");
    if(hid) hid.classList.add("avatar-value");
  }
})();
document.getElementById("citizenRegisterForm").addEventListener("submit", function(){
  var valEl = document.getElementById("regAvatarValue");
  var val = valEl ? valEl.value : "";
  if(!val) return;
  var uEl = document.getElementById("regUser");
  var u = uEl ? uEl.value.trim() : "";
  var c = u ? findCitizen(u) : null;
  if(!c) return;
  c.avatar = val;
  evSaveCitizenRecord(c);
  if(currentCitizen && currentCitizen.username === u) renderCitizenPanel();
});
/* injeção do seletor nos formulários de edição (próprio perfil e gestão do mestre) */
function injectFormAvatar(form, editingUser){
  if(!form || form.querySelector(".avatar-picker")) return;
  var cur = "";
  if(editingUser && editingUser !== "new"){
    var c = findCitizen(editingUser);
    if(c) cur = c.avatar || "";
  }
  var div = document.createElement("div");
  div.innerHTML = avatarPickerHTML(cur);
  var grid = form.querySelector(".ficha-grid");
  if(grid) form.insertBefore(div.firstChild, grid); else form.insertBefore(div.firstChild, form.firstChild);
}
if(typeof evCitResFormRender === "function"){
  var _evCitFormV29 = evCitResFormRender;
  evCitResFormRender = function(){ _evCitFormV29(); injectFormAvatar(document.getElementById("citNpcForm"), evCitEditing); };
}
if(typeof resRenderForm === "function"){
  var _resFormV29 = resRenderForm;
  resRenderForm = function(){ _resFormV29(); injectFormAvatar(document.getElementById("resNpcForm"), (typeof resEditing !== "undefined" ? resEditing : null)); };
}
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("#citNpcForm, #resNpcForm") : null;
  if(!f) return;
  var pk = f.querySelector(".avatar-picker");
  if(!pk) return;
  var userEl = document.getElementById(f.id === "citNpcForm" ? "cnUser" : "rnUser");
  var u = userEl ? userEl.value.trim() : "";
  var c = u ? findCitizen(u) : null;
  if(!c) return;
  var val = avatarPickerValue(pk);
  if((c.avatar || "") !== val){ c.avatar = val; evSaveCitizenRecord(c); }
});
/* foto no cabeçalho da conta + seletor no formulário “Editar meus dados” */
var _renderCitV29 = renderCitizenPanel;
renderCitizenPanel = function(){
  _renderCitV29();
  var c = currentCitizen;
  var isM = !!(c && (c.username === "REMOVIDO" || c.accountType === "master"));
  document.querySelectorAll('#citizenTabs [data-master-tab]').forEach(function(b){ b.style.display = isM ? "" : "none"; });
  var head = document.querySelector("#page-citizen-panel .citizen-head > div");
  var wel = document.getElementById("citizenWelcome");
  if(head && wel){
    var av = document.getElementById("citizenHeadAvatar");
    if(c && c.avatar){
      if(!av){ av = document.createElement("span"); av.id = "citizenHeadAvatar"; av.className = "citizen-head-avatar"; head.insertBefore(av, wel); }
      av.innerHTML = avatarInnerHTML(c);
      av.style.display = "";
    } else if(av){ av.style.display = "none"; }
  }
  var form = document.getElementById("meusDadosForm");
  if(form && c && !form.querySelector(".avatar-picker")){
    var div = document.createElement("div");
    div.innerHTML = avatarPickerHTML(c.avatar || "");
    form.insertBefore(div.firstChild, form.firstChild);
  }
};
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("#meusDadosForm") : null;
  if(!f || !currentCitizen) return;
  var pk = f.querySelector(".avatar-picker");
  if(!pk) return;
  var val = avatarPickerValue(pk);
  if((currentCitizen.avatar || "") !== val){
    currentCitizen.avatar = val;
    evSaveCitizenRecord(currentCitizen);
    renderCitizenPanel();
    var slot = document.querySelector("[data-md-slot]");
    if(slot) slot.classList.remove("hidden");
  }
});
/* foto nos cartões da Central, nos detalhes e nas fichas */
function injectDetailAvatar(slot, username){
  if(!slot || !username) return;
  var c = findCitizen(username);
  var head = slot.querySelector(".profile-detail-head h3");
  if(c && c.avatar && head && !head.querySelector(".avatar-inline")){
    var s = document.createElement("span");
    s.className = "avatar-inline";
    s.innerHTML = avatarInnerHTML(c);
    head.insertBefore(s, head.firstChild);
  }
}
function injectFichaAvatar(slot, username){
  if(!slot || !username) return;
  var c = findCitizen(username);
  var paper = slot.querySelector(".ficha-paper");
  if(c && c.avatar && paper && !paper.querySelector(".ficha-avatar")){
    var s = document.createElement("span");
    s.className = "ficha-avatar";
    s.innerHTML = avatarInnerHTML(c);
    paper.insertBefore(s, paper.firstChild);
  }
}
if(typeof resRender === "function"){
  var _resRenderV29 = resRender;
  resRender = function(){
    _resRenderV29();
    var root = document.getElementById("residentsRoot");
    if(root){
      root.querySelectorAll("[data-res-open]").forEach(function(btn){
        var c = findCitizen(btn.getAttribute("data-res-open"));
        var av = btn.querySelector(".profile-avatar");
        if(c && av) av.innerHTML = avatarInnerHTML(c);
      });
    }
  };
}
if(typeof resRenderDetail === "function"){
  var _resDetailV29 = resRenderDetail;
  resRenderDetail = function(){ _resDetailV29(); injectDetailAvatar(document.getElementById("resDetailSlot"), (typeof resDetailUser !== "undefined" ? resDetailUser : null)); };
}
if(typeof evCitResDetailRender === "function"){
  var _evCitDetailV29 = evCitResDetailRender;
  evCitResDetailRender = function(){ _evCitDetailV29(); injectDetailAvatar(document.getElementById("citResDetailSlot"), evCitDetail); };
}
if(typeof resRenderFichaView === "function"){
  var _resFichaViewV29 = resRenderFichaView;
  resRenderFichaView = function(){ _resFichaViewV29(); injectFichaAvatar(document.getElementById("resFichaSlot"), (typeof resViewing !== "undefined" ? resViewing : null)); };
}
if(typeof evCitResFichaRender === "function"){
  var _evCitFichaV29 = evCitResFichaRender;
  evCitResFichaRender = function(){ _evCitFichaV29(); injectFichaAvatar(document.getElementById("citResFichaSlot"), evCitViewing); };
}
if(typeof whgRenderFichaPane === "function"){
  var _whgPaneV29 = whgRenderFichaPane;
  whgRenderFichaPane = function(){
    _whgPaneV29();
    if(currentCitizen && currentCitizen.avatar){
      var paper = document.getElementById("whgFichaPaper");
      if(paper && !paper.querySelector(".ficha-avatar")){
        var s = document.createElement("span");
        s.className = "ficha-avatar";
        s.innerHTML = avatarInnerHTML(currentCitizen);
        paper.insertBefore(s, paper.firstChild);
      }
    }
  };
}
