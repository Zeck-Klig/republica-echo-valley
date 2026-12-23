/* ================= VOZ DA CIDADE ================= */
var FAKE_STATIONS = [
  { id:"vale", name:"Rádio Vale FM 88.0", freq:"FM 88.0 · Faixa Material", desc:"A rádio oficial de Echo Valley: música ambiente gerada na hora pelo navegador, sem nenhum arquivo de áudio.", now:"Tocando agora: música ambiente gerada — acordes lentos do vale (síntese ao vivo)" },
  { id:"anomalia", name:"Frequência Anômala AM 777.777 kHz", freq:"AM 777.777 kHz · Faixa Anômala", desc:"Estática, tons e código Morse gerados via Web Audio. A estação que não consta em nenhuma lista oficial. Não responda.", now:"Tocando agora: estática + código Morse repetindo W H O G E R E" },
  { id:"biblioteca", name:"Rádio da Biblioteca", freq:"AM 666 kHz · Faixa Anômala", desc:"Som ambiente da sala de acervo e a narração do caderno da bibliotecária, exibida em texto na tela enquanto toca.", now:"Tocando agora: ambiente da biblioteca + narração em texto" },
  { id:"vento", name:"Vento Escuro", freq:"AM 999 kHz · Faixa Anômala", desc:"Vento e estática gerados ao vivo, com o filtro respirando devagar: o som que antecede a transmissão, segundo os operadores.", now:"Tocando agora: vento escuro — ruído filtrado em movimento" }
];
var FALLBACK_STATIONS = [
  { name:"SomaFM — Groove Salad", url:"https://ice1.somafm.com/groovesalad-128-mp3", country:"Estados Unidos · lista de reserva", tags:"ambient, downtempo", bitrate:128 },
  { name:"SomaFM — Lush", url:"https://ice1.somafm.com/lush-128-mp3", country:"Estados Unidos · lista de reserva", tags:"mellow, vocais", bitrate:128 },
  { name:"SomaFM — Beat Blender", url:"https://ice1.somafm.com/beatblender-128-mp3", country:"Estados Unidos · lista de reserva", tags:"downtempo", bitrate:128 },
  { name:"Radio Paradise — Main Mix", url:"https://stream.radioparadise.com/aac-128", country:"Estados Unidos · lista de reserva", tags:"eclético", bitrate:128 }
];
var radioState = { station:null, playing:false };
var actx = null, masterGain = null, noiseBuf = null, fakeNodes = [], fakeTimers = [], narrationTimer = null, narrationIdx = 0;
var rbResults = [], rbLoadedOnce = false, radioPlayStamp = 0;
var radioAudio = document.getElementById("radioAudio");
var RB_BASES = ["https://de1.api.radio-browser.info/json","https://de2.api.radio-browser.info/json","https://nl1.api.radio-browser.info/json","https://at1.api.radio-browser.info/json"];
function radioVol(){ var s = document.getElementById("radioVolume"); var v = s ? parseInt(s.value, 10) : 80; if(isNaN(v)) v = 80; return v / 100; }
function ensureCtx(){
  if(!actx){
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return false;
    actx = new AC();
    masterGain = actx.createGain();
    masterGain.gain.value = radioVol();
    masterGain.connect(actx.destination);
  }
  if(actx.state === "suspended") actx.resume();
  return true;
}
function getNoise(){
  if(!noiseBuf){
    var len = actx.sampleRate * 2;
    noiseBuf = actx.createBuffer(1, len, actx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for(var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}
function regNode(n){ fakeNodes.push(n); return n; }
function regTimer(id){ fakeTimers.push(id); return id; }
function stopFake(){
  if(typeof stopCityRadio === "function") stopCityRadio();
  fakeTimers.forEach(function(id){ clearInterval(id); clearTimeout(id); });
  fakeTimers = [];
  if(narrationTimer){ clearInterval(narrationTimer); narrationTimer = null; }
  fakeNodes.forEach(function(n){ try{ if(n.stop) n.stop(); }catch(e){} try{ n.disconnect(); }catch(e){} });
  fakeNodes = [];
  var nar = document.getElementById("radioNarration");
  if(nar) nar.classList.add("hidden");
}
function startVale(){
  var chords = [[220,261.63,329.63],[174.61,220,261.63],[196,246.94,292.68],[164.81,196,246.94]];
  var ci = 0;
  function pad(){
    var chord = chords[ci % chords.length]; ci++;
    var t = actx.currentTime;
    chord.forEach(function(f){
      var o = actx.createOscillator(); o.type = "sine"; o.frequency.value = f;
      var g = actx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 1.8); g.gain.setValueAtTime(0.045, t + 4.2); g.gain.linearRampToValueAtTime(0, t + 6.2);
      o.connect(g); g.connect(masterGain); o.start(t); o.stop(t + 6.4); regNode(o); regNode(g);
    });
  }
  pad(); regTimer(setInterval(pad, 5000));
  var scale = [440,523.25,587.33,659.25,783.99];
  regTimer(setInterval(function(){
    var o = actx.createOscillator(); o.type = "triangle"; o.frequency.value = scale[Math.floor(Math.random() * scale.length)];
    var g = actx.createGain(); var t = actx.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.028, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    o.connect(g); g.connect(masterGain); o.start(t); o.stop(t + 1.7); regNode(o); regNode(g);
  }, 2900));
}
function scheduleMorse(word){
  var codes = { W:".--", H:"....", O:"---", G:"--.", E:".", R:".-." };
  var unit = 0.085, t = actx.currentTime + 0.15;
  word.split("").forEach(function(ch){
    var code = codes[ch]; if(!code){ t += unit * 3; return; }
    code.split("").forEach(function(sym){
      var dur = (sym === "." ? 1 : 3) * unit;
      var o = actx.createOscillator(); o.type = "sine"; o.frequency.value = 620;
      var g = actx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.055, t + 0.012); g.gain.setValueAtTime(0.055, t + Math.max(0.02, dur - 0.012)); g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g); g.connect(masterGain); o.start(t); o.stop(t + dur + 0.05); regNode(o); regNode(g);
      t += dur + unit;
    });
    t += unit * 2;
  });
}
function startAnomalia(){
  var src = actx.createBufferSource(); src.buffer = getNoise(); src.loop = true;
  var bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1100; bp.Q.value = 0.6;
  var g = actx.createGain(); g.gain.value = 0.035;
  src.connect(bp); bp.connect(g); g.connect(masterGain); src.start(); regNode(src); regNode(bp); regNode(g);
  scheduleMorse("WHOGERE");
  regTimer(setInterval(function(){ scheduleMorse("WHOGERE"); }, 12000));
  regTimer(setInterval(function(){
    var o = actx.createOscillator(); o.type = "sine"; o.frequency.value = 880;
    var gn = actx.createGain(); var t = actx.currentTime;
    gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(0.035, t + 0.05); gn.gain.setValueAtTime(0.035, t + 0.5); gn.gain.linearRampToValueAtTime(0, t + 0.7);
    o.connect(gn); gn.connect(masterGain); o.start(t); o.stop(t + 0.8); regNode(o); regNode(gn);
  }, 7000));
}
var NARRATION = [
  "Caderno da bibliotecária, volume três. Hoje o rádio ligou sozinho às 03:33. Anotei, como sempre: ouça, anote, não responda.",
  "A estação sem nome transmitiu vento por onze minutos. Depois, uma voz contou até sete — e recomeçou do um, como quem espera alguém contar junto.",
  "Um menino perguntou por que o rádio fica desligado da tomada. Respondi que alguns aparelhos escutam melhor assim.",
  "Na página 22 do caderno: “Se a voz disser o seu nome, feche o caderno. Não feche os olhos.”",
  "Devolvemos hoje três livros de rádio e telegrafia. Nenhum explica a estação. Um deles, na página 77, tem uma anotação que não é da biblioteca: “777.777 — não é uma frequência. É um endereço.”"
];
function startBiblioteca(){
  var src = actx.createBufferSource(); src.buffer = getNoise(); src.loop = true;
  var lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 360;
  var g = actx.createGain(); g.gain.value = 0.014;
  src.connect(lp); lp.connect(g); g.connect(masterGain); src.start(); regNode(src); regNode(lp); regNode(g);
  regTimer(setInterval(function(){
    var s2 = actx.createBufferSource(); s2.buffer = getNoise();
    var bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2;
    var t = actx.currentTime;
    bp.frequency.setValueAtTime(500, t); bp.frequency.linearRampToValueAtTime(1600, t + 0.45);
    var g2 = actx.createGain();
    g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(0.045, t + 0.1); g2.gain.linearRampToValueAtTime(0, t + 0.55);
    s2.connect(bp); bp.connect(g2); g2.connect(masterGain); s2.start(t); s2.stop(t + 0.6); regNode(s2); regNode(bp); regNode(g2);
  }, 7000));
  var nar = document.getElementById("radioNarration");
  function showLine(){
    var line = NARRATION[narrationIdx % NARRATION.length]; narrationIdx++;
    if(nar){ nar.innerHTML = "<strong>NARRAÇÃO — RÁDIO DA BIBLIOTECA</strong>" + esc(line); nar.classList.remove("hidden"); }
    setNowPlaying("Biblioteca: “" + line + "”");
  }
  showLine();
  narrationTimer = setInterval(showLine, 9000);
}
function startVento(){
  var src = actx.createBufferSource(); src.buffer = getNoise(); src.loop = true;
  var lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 480; lp.Q.value = 0.8;
  var g = actx.createGain(); g.gain.value = 0.07;
  var lfo = actx.createOscillator(); lfo.frequency.value = 0.07;
  var lg = actx.createGain(); lg.gain.value = 300;
  lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
  var lfo2 = actx.createOscillator(); lfo2.frequency.value = 0.11;
  var lg2 = actx.createGain(); lg2.gain.value = 0.032;
  lfo2.connect(lg2); lg2.connect(g.gain); lfo2.start();
  src.connect(lp); lp.connect(g); g.connect(masterGain); src.start();
  [src, lp, g, lfo, lg, lfo2, lg2].forEach(regNode);
}
function setNowPlaying(t){ var el = document.getElementById("radioNowPlaying"); if(el) el.textContent = t; }
/* ================= RÁDIO DA CIDADE — programa com locutor (clima Killer Frequency) ================= */
var CITY_LINES = {
  manha: [
    "Bom dia, Echo Valley. Aqui é a Voz da Cidade, cento e um vírgula sete. A cidade acordou com céu limpo sobre o vale — e com as notícias do dia, que eu trago agora para você.",
    "Notícias do dia: a coleta seletiva passa hoje pelos bairros a partir das sete. Separe papel, plástico, vidro e metal, e coloque o material na calçada ainda de manhã.",
    "A campanha de multivacinação continua no Posto de Saúde Central e no Hospital Municipal, sem agendamento. Leve a caderneta — quem perdeu, pede a segunda via na recepção.",
    "No trânsito: a Avenida Norte segue com desvio sinalizado por causa da pavimentação. E atenção redobrada perto da Praça Central, como sempre.",
    "E o relógio da torre, os moradores perguntam... a manutenção foi adiada de novo, sem data prevista. A Secretaria de Obras agradece a compreensão. Os moradores mais antigos dizem que ele marca a hora certa — do jeito dele.",
    "Daqui a pouco, música para acompanhar o café. Continue com a gente: Voz da Cidade, cento e um vírgula sete."
  ],
  tarde: [
    "Boa tarde, Echo Valley. Voz da Cidade, cento e um vírgula sete, no meio do seu dia, com as notícias da cidade.",
    "O relatório trimestral de execução orçamentária já está publicado na área de Transparência do portal oficial. A audiência pública de prestação de contas é no dia vinte e um, às dezenove horas, na Câmara Municipal.",
    "As matrículas da rede municipal para o próximo ano seguem abertas. Documentos na Escola Municipal, ou pelo portal oficial.",
    "O Festival da Cidade vem aí: três dias de festa na Praça Central, com feira de artesanato, gastronomia local e a banda municipal na abertura.",
    "Aviso da coleta: pilhas, baterias e óleo de cozinha não vão na coleta comum. Entregue no Mercado Municipal, na Biblioteca Pública ou na Rodoviária.",
    "E se o seu rádio sintonizar sozinho alguma estação sem nome hoje à tarde... anote a hora e avise a Biblioteca. É o procedimento. Sempre foi o procedimento."
  ],
  noite: [
    "Boa noite, Echo Valley... Aqui quem fala é a voz da sua noite, na Voz da Cidade, cento e um vírgula sete. A cidade já apagou metade das luzes — a outra metade, a gente mantém acesa para você.",
    "Notícias da noite: o Museu da Cidade fica aberto até mais tarde nesta semana. A fotografia da fundação continua exposta — e os funcionários pedem, sorrindo, que ninguém bata palmas diante dela.",
    "A Fonte do Vale, em noite sem lua, muda de cor. A Prefeitura testou a iluminação, trocou as lâmpadas... e a cor voltou. Se passar pela praça, olhe. Não jogue moeda. Em Echo Valley, não se pede desejo para aquela fonte.",
    "Linhas abertas daqui a pouco. Se você ouvir alguma coisa estranha no seu rádio esta noite — um zumbido, uma contagem, uma voz chamando o seu nome — você liga para a gente. Não responde para ela. Liga para a gente.",
    "O zumbido, aquele, de vinte e dois em vinte e dois minutos, voltou a ser relatado em três bairros. A companhia de energia mediu, a estação mediu... e os aparelhos registraram o som vinte e dois minutos depois dos moradores. A gente só informa. Quem explica é o silêncio.",
    "Música agora, daquelas que a noite gosta. Fique com a gente até de madrugada — a Voz da Cidade não dorme antes da cidade."
  ],
  madrugada: [
    "...Boa madrugada, Echo Valley. Se você está ouvindo isto, você também não conseguiu dormir. Voz da Cidade, cento e um vírgula sete — o turno da noite é meu, e a cidade, a esta hora, é outra cidade.",
    "São três e trinta e três em algum relógio desta cidade. Em outro, o relógio parou. Os dois estão certos — é só uma questão de qual deles você está olhando.",
    "Aviso aos insones: o rádio da Biblioteca ligou sozinho de novo esta noite. A bibliotecária já anotou no caderno: ouça, anote... não responda.",
    "Se a sua rua amanhecer com uma casa a mais do que tinha ontem, não conte em voz alta. A Rua Sem Saída começou assim, contam os mais antigos: com uma casa que ninguém lembra de ter visto construir.",
    "A transmissão continua. Ela sempre continua. A pergunta que este programa nunca faz é se alguém — ou alguma coisa — está respondendo do outro lado.",
    "Música baixa agora, para quem está acordado à força. Se ouvir a estática respirar entre uma faixa e outra... é só a estática. É o que a gente diz no ar, pelo menos."
  ]
};
var CITY_IDENT = {
  manha: "Voz da Cidade, cento e um vírgula sete FM. Bom dia, cidade.",
  tarde: "Voz da Cidade, cento e um vírgula sete FM. Boa tarde, cidade.",
  noite: "Voz da Cidade, cento e um vírgula sete FM... Boa noite, Echo Valley.",
  madrugada: "Voz da Cidade... cento e um vírgula sete. Boa madrugada a quem ainda está acordado."
};
var CITY_PERIOD_LABEL = { manha: "manhã — programa leve, serviços e notícias do dia", tarde: "tarde — notícias, avisos e a cidade em movimento", noite: "noite — programa noturno, linhas abertas e mistérios do vale", madrugada: "madrugada — o turno da noite, para quem não dorme" };
function cityPeriodKey(){
  var h = new Date().getHours();
  if(h >= 5 && h < 12) return "manha";
  if(h >= 12 && h < 18) return "tarde";
  if(h >= 18) return "noite";
  return "madrugada";
}
var city = { active: false, step: 0, lineIdx: 0, timers: [] };
var CITY_SEQ = ["ident", "fala", "estatica", "musica", "fala", "musica", "fala", "estatica", "musica", "musica"];
function cityTimer(id){ city.timers.push(id); return id; }
function cityShowLine(text){
  var nar = document.getElementById("radioNarration");
  if(nar){ nar.innerHTML = "<strong>LOCUTOR — VOZ DA CIDADE · 101,7 FM</strong>" + esc(text); nar.classList.remove("hidden"); }
  setNowPlaying("Locutor: “" + text + "”");
}
function cityPickVoice(){
  try{
    var vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    for(var i = 0; i < vs.length; i++){ if(/^pt/i.test(vs[i].lang)) return vs[i]; }
  }catch(e){}
  return null;
}
function citySpeak(text, done){
  cityShowLine(text);
  if(!("speechSynthesis" in window)){ cityTimer(setTimeout(done, 4200)); return; }
  var finished = false;
  function finish(){ if(!finished){ finished = true; done(); } }
  try{
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "pt-BR"; u.rate = 0.96; u.pitch = 0.72; u.volume = radioVol();
    var v = cityPickVoice(); if(v) u.voice = v;
    u.onend = finish;
    u.onerror = function(){ cityTimer(setTimeout(finish, 700)); };
    cityTimer(setTimeout(finish, Math.max(7000, text.length * 135)));
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }catch(e){ cityTimer(setTimeout(finish, 2500)); }
}
function cityJingle(done){
  if(!actx){ done(); return; }
  var notes = [329.63, 392.00, 440.00, 587.33];
  var t = actx.currentTime + 0.03;
  notes.forEach(function(f, i){
    var o = actx.createOscillator(); o.type = "triangle"; o.frequency.value = f;
    var g = actx.createGain();
    var st = t + i * 0.17;
    g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(0.07, st + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.34);
    o.connect(g); g.connect(masterGain); o.start(st); o.stop(st + 0.4); regNode(o); regNode(g);
  });
  cityTimer(setTimeout(done, 900));
}
function cityStaticBurst(durMs, done){
  if(!actx){ cityTimer(setTimeout(done, 200)); return; }
  var src = actx.createBufferSource(); src.buffer = getNoise(); src.loop = true;
  var bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.7;
  var t = actx.currentTime;
  bp.frequency.setValueAtTime(420, t); bp.frequency.exponentialRampToValueAtTime(2300, t + (durMs / 1000) * 0.7); bp.frequency.exponentialRampToValueAtTime(700, t + durMs / 1000);
  var g = actx.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.055, t + 0.08); g.gain.setValueAtTime(0.055, t + Math.max(0.09, durMs / 1000 - 0.12)); g.gain.linearRampToValueAtTime(0, t + durMs / 1000);
  src.connect(bp); bp.connect(g); g.connect(masterGain); src.start(t); src.stop(t + durMs / 1000 + 0.05);
  regNode(src); regNode(bp); regNode(g);
  cityTimer(setTimeout(done, durMs));
}
/* ---- música ambiente 80/90 gerada: baixo, pads, bateria e arpejo com eco ---- */
var cityMusic = { on: false, timer: null, gain: null, delayIn: null, step: 0, nextTime: 0 };
var CITY_PROG = [
  { root: 55.00, tones: [110.00, 130.81, 164.81] },
  { root: 43.65, tones: [87.31, 110.00, 130.81] },
  { root: 65.41, tones: [98.00, 130.81, 164.81] },
  { root: 49.00, tones: [98.00, 123.47, 146.83] }
];
function cityKick(t, dest){
  var o = actx.createOscillator(); o.type = "sine";
  o.frequency.setValueAtTime(128, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
  var g = actx.createGain();
  g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.16); regNode(o); regNode(g);
}
function cityNoiseHit(t, dest, freq, type, vol, dur){
  var s = actx.createBufferSource(); s.buffer = getNoise();
  var f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  var g = actx.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.03); regNode(s); regNode(f); regNode(g);
}
function cityTone(t, dest, freq, type, vol, dur, slideTo){
  var o = actx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
  if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  var g = actx.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05); regNode(o); regNode(g);
  return o;
}
function cityMusicTick(){
  if(!cityMusic.on || !actx) return;
  var stepDur = 60 / 104 / 2;
  while(cityMusic.nextTime < actx.currentTime + 0.28){
    var t = cityMusic.nextTime, s = cityMusic.step, bar = Math.floor(s / 16) % 4, ch = CITY_PROG[bar], dest = cityMusic.gain;
    var inBar = s % 16;
    if(inBar === 0){
      ch.tones.forEach(function(f){
        var o = actx.createOscillator(); o.type = "triangle"; o.frequency.value = f * 2;
        var g = actx.createGain(); var barDur = stepDur * 16;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.030, t + 0.5); g.gain.setValueAtTime(0.030, t + barDur - 0.5); g.gain.linearRampToValueAtTime(0, t + barDur);
        o.connect(g); g.connect(dest); o.start(t); o.stop(t + barDur + 0.05); regNode(o); regNode(g);
      });
    }
    if(inBar % 2 === 0) cityTone(t, dest, ch.root * (inBar === 14 ? 2 : 1), "sawtooth", 0.10, stepDur * 1.7);
    if(inBar % 4 === 0) cityKick(t, dest);
    if(inBar === 4 || inBar === 12) cityNoiseHit(t, dest, 1800, "bandpass", 0.10, 0.09);
    if(inBar % 4 === 2) cityNoiseHit(t, dest, 7200, "highpass", 0.045, 0.045);
    if(inBar % 2 === 0){
      var arpNotes = [ch.tones[0] * 4, ch.tones[1] * 4, ch.tones[2] * 4, ch.tones[1] * 4];
      var an = arpNotes[(s >> 1) % 4];
      var o = actx.createOscillator(); o.type = "square"; o.frequency.value = an;
      var flt = actx.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 1900;
      var g = actx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.028, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 1.9);
      o.connect(flt); flt.connect(g); g.connect(dest); if(cityMusic.delayIn) g.connect(cityMusic.delayIn);
      o.start(t); o.stop(t + stepDur * 2); regNode(o); regNode(flt); regNode(g);
    }
    cityMusic.step++;
    cityMusic.nextTime += stepDur;
  }
}
function startCityMusic(){
  stopCityMusic();
  if(!actx) return;
  cityMusic.on = true; cityMusic.step = 0; cityMusic.nextTime = actx.currentTime + 0.08;
  var g = actx.createGain(); g.gain.value = 0.85; g.connect(masterGain); cityMusic.gain = g;
  var delay = actx.createDelay(1); delay.delayTime.value = 0.29;
  var fb = actx.createGain(); fb.gain.value = 0.32;
  var wet = actx.createGain(); wet.gain.value = 0.4;
  delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(g);
  cityMusic.delayIn = delay; cityMusic.fx = [delay, fb, wet];
  cityMusic.timer = setInterval(cityMusicTick, 110);
}
function stopCityMusic(){
  if(cityMusic.timer){ clearInterval(cityMusic.timer); cityMusic.timer = null; }
  cityMusic.on = false;
  if(cityMusic.gain && actx){
    var g = cityMusic.gain;
    try{ g.gain.cancelScheduledValues(actx.currentTime); g.gain.setValueAtTime(g.gain.value, actx.currentTime); g.gain.linearRampToValueAtTime(0, actx.currentTime + 0.25); }catch(e){}
    setTimeout(function(){ try{ g.disconnect(); }catch(e){} }, 350);
  }
  cityMusic.gain = null; cityMusic.delayIn = null; cityMusic.fx = null;
}
function cityNext(){
  if(!city.active) return;
  var seg = CITY_SEQ[city.step % CITY_SEQ.length]; city.step++;
  if(seg === "ident"){
    cityJingle(function(){ if(city.active) citySpeak(CITY_IDENT[cityPeriodKey()], function(){ if(city.active) cityStaticBurst(650, function(){ cityNext(); }); }); });
  } else if(seg === "fala"){
    var lines = CITY_LINES[cityPeriodKey()];
    var line = lines[city.lineIdx % lines.length]; city.lineIdx++;
    citySpeak(line, function(){ if(city.active) cityStaticBurst(650, function(){ cityNext(); }); });
  } else if(seg === "estatica"){
    setNowPlaying("··· estática ···");
    cityStaticBurst(1300, function(){ cityNext(); });
  } else {
    setNowPlaying("♪ Música — seleção da Voz da Cidade (síntese ao vivo, clima anos 80/90)");
    var nar = document.getElementById("radioNarration");
    if(nar){ nar.innerHTML = "<strong>VOZ DA CIDADE · 101,7 FM</strong>♪ Tocando agora: música da casa — o locutor volta já."; nar.classList.remove("hidden"); }
    startCityMusic();
    cityTimer(setTimeout(function(){
      stopCityMusic();
      if(city.active) cityStaticBurst(800, function(){ cityNext(); });
    }, 26000));
  }
}
function startCityBroadcast(){
  stopAllAudio();
  if(!ensureCtx()){ setNowPlaying("Seu navegador não suporta Web Audio."); return; }
  city.active = true; city.step = 0; city.lineIdx = 0;
  radioState.playing = true; updateRadioUI();
  var badge = document.getElementById("cityOnAir");
  if(badge) badge.classList.add("live");
  var st = document.getElementById("cityRadioStatus");
  if(st) st.textContent = "No ar agora · período da " + CITY_PERIOD_LABEL[cityPeriodKey()] + ". Use o botão de pausa na barra para interromper o programa.";
  cityNext();
}
function startCityRadio(){
  radioState.station = { type: "city", name: "Voz da Cidade · 101,7 FM" };
  toggleRadioPanel(true);
  startCityBroadcast();
}
function stopCityRadio(){
  city.timers.forEach(function(id){ clearTimeout(id); });
  city.timers = [];
  city.active = false;
  stopCityMusic();
  try{ if("speechSynthesis" in window) speechSynthesis.cancel(); }catch(e){}
  var badge = document.getElementById("cityOnAir");
  if(badge) badge.classList.remove("live");
}
function setRealStatus(t, isErr){ var el = document.getElementById("radioRealStatus"); if(el){ el.textContent = t; el.classList.toggle("err", !!isErr); } }
function updateRadioUI(){
  var name = document.getElementById("radioStationName");
  var btn = document.getElementById("radioPlayBtn");
  var st = radioState.station;
  if(name) name.textContent = st ? st.name : "Voz da Cidade";
  if(btn){ btn.textContent = radioState.playing ? "❚❚" : "▶"; btn.classList.toggle("playing", radioState.playing); btn.setAttribute("aria-label", radioState.playing ? "Pausar a rádio" : "Tocar a rádio"); }
  document.querySelectorAll("[data-fake-id]").forEach(function(el){ el.classList.toggle("active", !!st && st.type === "fake" && st.id === el.getAttribute("data-fake-id")); });
  document.querySelectorAll("[data-real-idx]").forEach(function(el){ var s = rbResults[parseInt(el.getAttribute("data-real-idx"), 10)]; el.classList.toggle("active", !!st && st.type === "real" && !!s && st.url === s.url); });
}
function stopAllAudio(){
  if(radioAudio){ radioAudio.pause(); radioAudio.removeAttribute("src"); try{ radioAudio.load(); }catch(e){} }
  stopFake();
}
function playRadio(){
  var st = radioState.station;
  if(!st){ toggleRadioPanel(true); setRealStatus("Escolha uma estação: as de Echo Valley tocam na hora; as reais vêm do diretório Radio Browser.", false); return; }
  stopAllAudio();
  if(st.type === "city"){ startCityBroadcast(); return; }
  if(st.type === "real"){
    radioPlayStamp = Date.now();
    radioAudio.src = st.url;
    radioAudio.volume = radioVol();
    radioState.playing = true; updateRadioUI();
    setNowPlaying("Sintonizando " + st.name + "…");
    var p = radioAudio.play();
    if(p && p.catch) p.catch(function(){
      radioState.playing = false; updateRadioUI();
      setNowPlaying("A transmissão falhou.");
      setRealStatus("A transmissão de “" + st.name + "” falhou — a estação pode estar fora do ar ou não permitir reprodução externa. Tente outra estação da lista.", true);
    });
  } else {
    if(!ensureCtx()){ setNowPlaying("Seu navegador não suporta Web Audio."); return; }
    if(st.id === "vale") startVale();
    else if(st.id === "anomalia") startAnomalia();
    else if(st.id === "biblioteca") startBiblioteca();
    else if(st.id === "vento") startVento();
    radioState.playing = true; updateRadioUI();
    if(st.id !== "biblioteca") setNowPlaying(st.now);
  }
}
function pauseRadio(){
  if(radioAudio) radioAudio.pause();
  stopFake();
  radioState.playing = false; updateRadioUI();
  if(radioState.station) setNowPlaying("Pausado — " + radioState.station.name);
}
function selectFakeStation(id, autoplay){
  var found = null;
  FAKE_STATIONS.forEach(function(s){ if(s.id === id) found = s; });
  if(!found) return;
  radioState.station = { type:"fake", id:found.id, name:found.name, now:found.now };
  updateRadioUI();
  if(autoplay){ playRadio(); } else { setNowPlaying(found.desc); }
}
var SECRET_DIAL = [
  { id:"vale", band:"FM", freq:88.0 },
  { id:"anomalia", band:"AM", freq:777.777 },
  { id:"biblioteca", band:"AM", freq:666 },
  { id:"vento", band:"AM", freq:999 }
];
var dialBand = "AM";
function revealSecretStation(s){
  var box = document.getElementById("radioSecretFound");
  var found = null;
  FAKE_STATIONS.forEach(function(x){ if(x.id === s.id) found = x; });
  if(!box || !found) return;
  box.innerHTML = '<button type="button" class="station-item" data-fake-id="' + found.id + '"><span class="freq">' + esc(found.freq) + '</span><h4>' + esc(found.name) + '</h4><p>' + esc(found.desc) + '</p><p class="now">' + esc(found.now) + '</p></button>';
  var btn = box.querySelector("[data-fake-id]");
  if(btn) btn.addEventListener("click", function(){ selectFakeStation(found.id, true); });
}
function tuneDial(){
  var range = document.getElementById("dialRange");
  var msg = document.getElementById("dialMsg");
  if(!range) return false;
  var v = parseFloat(range.value);
  for(var i = 0; i < SECRET_DIAL.length; i++){
    var s = SECRET_DIAL[i];
    var tol = s.band === "AM" ? 2 : 0.2;
    if(s.band === dialBand && Math.abs(v - s.freq) <= tol){
      revealSecretStation(s);
      selectFakeStation(s.id, true);
      if(msg) msg.textContent = "Um sinal se firmou onde o diretório diz que não há nada. Ele não consta em lista nenhuma — só aparece aqui, nesta frequência.";
      return true;
    }
  }
  if(msg) msg.textContent = "Só estática nessa frequência. O espectro é grande, e quase tudo nele é silêncio.";
  return false;
}
function tuneSecretByText(text){
  var norm = (text || "").replace(",", ".");
  for(var i = 0; i < SECRET_DIAL.length; i++){
    var s = SECRET_DIAL[i];
    if(norm.indexOf(String(s.freq)) !== -1 || (s.freq === 777.777 && norm.indexOf("777") !== -1)){
      revealSecretStation(s);
      selectFakeStation(s.id, true);
      setRealStatus("Frequência exata sintonizada — ela não aparece em nenhuma lista, só no ponto exato do dial.", false);
      return true;
    }
  }
  return false;
}
function selectRealStation(idx){
  var s = rbResults[idx];
  if(!s) return;
  radioState.station = { type:"real", name:s.name, url:s.url };
  updateRadioUI();
  playRadio();
}
function toggleRadioPanel(force){
  var p = document.getElementById("radioPanel");
  var btn = document.getElementById("radioPanelBtn");
  if(!p) return;
  var open = typeof force === "boolean" ? force : p.classList.contains("hidden");
  p.classList.toggle("hidden", !open);
  if(btn){ btn.textContent = open ? "Estações ▾" : "Estações ▴"; btn.setAttribute("aria-expanded", open ? "true" : "false"); }
  if(open && !rbLoadedOnce){ rbLoadedOnce = true; searchRealStations(); }
}
function rbFetch(path){
  var i = 0;
  function attempt(){
    if(i >= RB_BASES.length) return Promise.reject(new Error("rb-down"));
    var base = RB_BASES[i++];
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var to = ctrl ? setTimeout(function(){ ctrl.abort(); }, 9000) : null;
    return fetch(base + path, ctrl ? { signal: ctrl.signal } : undefined).then(function(r){
      if(to) clearTimeout(to);
      if(!r.ok) throw new Error("http");
      return r.json();
    }).catch(function(){ if(to) clearTimeout(to); return attempt(); });
  }
  return attempt();
}
function renderRealList(){
  var el = document.getElementById("radioRealList");
  if(!el) return;
  el.innerHTML = rbResults.map(function(s, i){
    return '<button type="button" class="station-item" data-real-idx="' + i + '"><span class="freq">' + esc(s.country || "Mundo") + (s.bitrate ? " · " + s.bitrate + " kbps" : "") + '</span><h4>' + esc(s.name) + '</h4><p>' + esc(s.tags || "Estação real ao vivo") + '</p></button>';
  }).join("");
  updateRadioUI();
}
function searchRealStations(){
  var nameEl = document.getElementById("radioSearchName");
  var countryEl = document.getElementById("radioSearchCountry");
  var name = nameEl ? nameEl.value.trim() : "";
  var country = countryEl ? countryEl.value.trim() : "";
  if(name && tuneSecretByText(name)) return;
  setRealStatus("Buscando estações no Radio Browser…", false);
  var q = "/stations/search?limit=30&hidebroken=true&order=clickcount&reverse=true";
  if(name) q += "&name=" + encodeURIComponent(name);
  if(country) q += "&country=" + encodeURIComponent(country);
  rbFetch(q).then(function(list){
    rbResults = (list || []).filter(function(s){ return (s.url_resolved || s.url); }).map(function(s){
      return { name: s.name || "Estação sem nome", url: s.url_resolved || s.url, country: s.country || "", tags: (s.tags || "").split(",").slice(0, 3).join(", "), bitrate: s.bitrate || 0 };
    });
    if(rbResults.length === 0) setRealStatus("Nenhuma estação encontrada com essa busca no Radio Browser. Tente outro nome ou país.", true);
    else setRealStatus(rbResults.length + " estações reais encontradas. Toque numa estação para ouvir ao vivo.", false);
    renderRealList();
  }).catch(function(){
    rbResults = FALLBACK_STATIONS.slice();
    setRealStatus("Não foi possível acessar o diretório do Radio Browser agora — a API pública não respondeu. Mostrando a lista de reserva, com transmissões públicas conhecidas que tocam normalmente:", true);
    renderRealList();
  });
}
(function initRadio(){
  var dialRange = document.getElementById("dialRange");
  var dialRead = document.getElementById("dialRead");
  var dialMsg = document.getElementById("dialMsg");
  function dialFmt(){
    var v = parseFloat(dialRange.value);
    return dialBand === "AM" ? (Math.round(v) + " kHz") : (v.toFixed(1).replace(".", ",") + " MHz");
  }
  function dialNear(){
    if(!dialRange || !dialMsg) return;
    var v = parseFloat(dialRange.value);
    for(var i = 0; i < SECRET_DIAL.length; i++){
      var s = SECRET_DIAL[i];
      var near = s.band === "AM" ? 14 : 1.2, tol = s.band === "AM" ? 2 : 0.2;
      if(s.band === dialBand && Math.abs(v - s.freq) <= near && Math.abs(v - s.freq) > tol){
        dialMsg.textContent = "A estática afina… há algo fraco tentando se firmar perto daqui.";
        return;
      }
    }
  }
  function setBand(b){
    dialBand = b;
    var bam = document.getElementById("dialBandAM"), bfm = document.getElementById("dialBandFM");
    if(bam) bam.classList.toggle("active", b === "AM");
    if(bfm) bfm.classList.toggle("active", b === "FM");
    if(dialRange){
      if(b === "AM"){ dialRange.min = "530"; dialRange.max = "1700"; dialRange.step = "1"; dialRange.value = "530"; }
      else { dialRange.min = "87.5"; dialRange.max = "108"; dialRange.step = "0.1"; dialRange.value = "87.5"; }
    }
    if(dialRead) dialRead.textContent = dialFmt();
  }
  var bamBtn = document.getElementById("dialBandAM"), bfmBtn = document.getElementById("dialBandFM");
  if(bamBtn) bamBtn.addEventListener("click", function(){ setBand("AM"); });
  if(bfmBtn) bfmBtn.addEventListener("click", function(){ setBand("FM"); });
  if(dialRange){
    dialRange.addEventListener("input", function(){ if(dialRead) dialRead.textContent = dialFmt(); dialNear(); });
    dialRange.addEventListener("change", function(){ tuneDial(); });
  }
  var tuneBtn = document.getElementById("dialTuneBtn");
  if(tuneBtn) tuneBtn.addEventListener("click", function(){ tuneDial(); });
  var realList = document.getElementById("radioRealList");
  if(realList){
    realList.addEventListener("click", function(e){
      var b = e.target && e.target.closest ? e.target.closest("[data-real-idx]") : null;
      if(b) selectRealStation(parseInt(b.getAttribute("data-real-idx"), 10));
    });
  }
  var playBtn = document.getElementById("radioPlayBtn");
  if(playBtn) playBtn.addEventListener("click", function(){ if(radioState.playing) pauseRadio(); else playRadio(); });
  var panelBtn = document.getElementById("radioPanelBtn");
  if(panelBtn) panelBtn.addEventListener("click", function(){ toggleRadioPanel(); });
  var navBtn = document.getElementById("radioNavBtn");
  if(navBtn) navBtn.addEventListener("click", function(){ toggleRadioPanel(true); });
  var cityBtn = document.getElementById("cityRadioBtn");
  if(cityBtn) cityBtn.addEventListener("click", function(){ startCityRadio(); });
  var vol = document.getElementById("radioVolume");
  if(vol) vol.addEventListener("input", function(){ var v = radioVol(); if(masterGain) masterGain.gain.value = v; if(radioAudio) radioAudio.volume = v; });
  var form = document.getElementById("radioSearchForm");
  if(form) form.addEventListener("submit", function(e){ e.preventDefault(); rbLoadedOnce = true; searchRealStations(); });
  if(radioAudio){
    radioAudio.addEventListener("playing", function(){
      if(radioState.station && radioState.station.type === "real") setNowPlaying("Ao vivo: " + radioState.station.name);
    });
    radioAudio.addEventListener("error", function(){
      if(radioState.station && radioState.station.type === "real" && radioState.playing && (Date.now() - radioPlayStamp > 1500) && radioAudio.readyState < 2){
        radioState.playing = false; updateRadioUI();
        setNowPlaying("Falha na transmissão.");
        setRealStatus("A transmissão desta estação falhou — ela pode estar fora do ar. Tente outra estação da lista.", true);
      }
    });
  }
})();
