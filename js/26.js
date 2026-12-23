/* ================= v33 · PET VIRTUAL + CRIATURAS DO VALE ================= */
(function(){
"use strict";
var V = window.__v33;
window.__v33actions = window.__v33actions || {};
function clamp100(v){ return Math.max(0, Math.min(100, Math.round(v))); }

/* ---------------- MEU BICHINHO DO VALE ---------------- */
function petStore(){ return evGet("pet_v33", {}); }
function petRec(){
  var s = petStore(); var u = V.user();
  if(!s[u]) s[u] = { name: "Bolota", hunger: 70, happy: 70, energy: 80, clean: 80, xp: 0, lastDay: "" };
  var r = s[u];
  var today = (typeof todayBR === "function") ? todayBR() : "";
  if(r.lastDay && r.lastDay !== today){
    r.hunger = clamp100(r.hunger - 25); r.happy = clamp100(r.happy - 18); r.clean = clamp100(r.clean - 22); r.energy = clamp100(r.energy - 12);
  }
  r.lastDay = today;
  evSet("pet_v33", s);
  return r;
}
function petSave(r){ var s = petStore(); s[V.user()] = r; evSet("pet_v33", s); }
function petFace(r){
  if(r.energy < 25) return "(－‿－) zZ";
  if(r.hunger < 30) return "(◕︵◕)";
  if(r.clean < 30) return "(◕﹏◕)";
  if(r.happy < 30) return "(◕︿◕)";
  if(r.happy > 80 && r.hunger > 60) return "(◕▽◕)♪";
  return "(◕‿◕)";
}
function petMood(r){
  if(r.energy < 25) return "caindo de sono";
  if(r.hunger < 30) return "com a barriga roncando";
  if(r.clean < 30) return "precisando de um banho";
  if(r.happy < 30) return "meio tristinho";
  if(r.happy > 80 && r.hunger > 60) return "radiante!";
  return "tranquilo";
}
V.START.pet = function(){
  var st = V.stage(); if(!st) return;
  var r = petRec();
  var S = { type: "pet", dead: false };
  V.setAX(S);
  function level(){ return 1 + Math.floor(r.xp / 40); }
  function stat(label, val, color){
    return '<div class="v33-stat"><span style="width:86px">' + label + '</span><span class="bar"><i style="width:' + val + '%;background:' + color + '"></i></span><b>' + val + "%</b></div>";
  }
  function render(){
    var lv = level();
    st.innerHTML = V.cab("MEU BICHINHO DO VALE", "linear-gradient(90deg,#7a4a7e,#b06bb5)", "#f3c6ff",
      '<div class="arc-screen"><h4>MEU BICHINHO DO VALE</h4>'
      + '<p style="color:#9fb6d8">Ele fica salvo no seu nome e sente a sua falta: volte todo dia para cuidar. Nome dele: <input id="petName" value="' + escA(r.name) + '" style="background:#131c38;color:#fff;border:1px solid #3b4a7a;border-radius:6px;padding:3px 8px;width:130px"> <button type="button" class="v32-btn" data-v33="pet" data-d="rename">Renomear</button></p>'
      + '<div class="v33-pet" style="font-size:' + (3.4 + lv * 0.55) + 'rem" id="petFace">' + petFace(r) + "</div>"
      + '<p style="text-align:center;color:#f3c6ff;font-family:var(--mono)">' + esc(r.name) + " · nível " + lv + " · está " + petMood(r) + " · XP " + r.xp + "</p>"
      + stat("Fome", r.hunger, "#f2997a") + stat("Felicidade", r.happy, "#f2d06b") + stat("Energia", r.energy, "#8ef0ff") + stat("Limpeza", r.clean, "#a7f3c9")
      + '<div class="v33-pad">'
      + '<button type="button" data-v33="pet" data-d="feed">🍎 Alimentar</button>'
      + '<button type="button" data-v33="pet" data-d="play">⚽ Brincar</button>'
      + '<button type="button" data-v33="pet" data-d="bath">🛁 Banho</button>'
      + '<button type="button" data-v33="pet" data-d="sleep">🌙 Dormir</button>'
      + '</div><div class="v33-msg" id="petMsg"></div></div>');
  }
  S.petRender = render;
  render();
  window.__v33actions.pet = function(b){
    if(V.getAX() !== S) return;
    var act = b.getAttribute("data-d");
    var msg = "";
    if(act === "rename"){
      var inp = document.getElementById("petName");
      if(inp && inp.value.trim()){ r.name = inp.value.trim().slice(0, 24); msg = "Agora ele se chama " + r.name + "."; }
    }
    else if(act === "feed"){ r.hunger = clamp100(r.hunger + 30); r.clean = clamp100(r.clean - 4); r.xp += 4; msg = r.name + " comeu tudinho e fez um barulhinho feliz."; V.beep(660, 0.08); }
    else if(act === "play"){
      if(r.energy < 15){ msg = r.name + " está exausto demais para brincar — ponha para dormir."; }
      else { r.happy = clamp100(r.happy + 25); r.energy = clamp100(r.energy - 12); r.hunger = clamp100(r.hunger - 6); r.xp += 6; msg = "Vocês brincaram de correr atrás da própria sombra. Ele venceu."; V.beep(880, 0.08); }
    }
    else if(act === "bath"){ r.clean = 100; r.happy = clamp100(r.happy + 5); r.xp += 3; msg = "Banho tomado — cheirando a sabonete de erva-doce."; V.beep(990, 0.08, "sine"); }
    else if(act === "sleep"){ r.energy = clamp100(r.energy + 42); r.hunger = clamp100(r.hunger - 8); r.xp += 2; msg = r.name + " dormiu enroladinho, sonhando com o vale."; V.beep(440, 0.12, "sine", 0.04); }
    petSave(r);
    V.best("pet", level() * 100 + r.xp);
    render();
    V.endMsg("petMsg", '<span style="color:#f3c6ff">' + esc(msg) + "</span>");
  };
};

/* ---------------- CRIATURAS DO VALE ---------------- */
var CREATURES = [
  { n: "Nublim", face: "☁", el: "Névoa", hp: 22, atk: 5, d: "Um punhado de nuvem que desceu demais e esqueceu como subir." },
  { n: "Pedrisco", face: "◆", el: "Pedra", hp: 30, atk: 4, d: "Uma pedra do rio que acordou com pernas. Lenta, teimosa, leal." },
  { n: "Faísca", face: "✦", el: "Luz", hp: 18, atk: 7, d: "Um estalo de luz que aparece onde a Frequência encosta no mundo." },
  { n: "Folhito", face: "❧", el: "Mata", hp: 24, atk: 5, d: "Folhas costuradas pelo vento em forma de bicho. Cheira a chuva." },
  { n: "Maréu", face: "≈", el: "Rio", hp: 26, atk: 6, d: "Vive na curva do Rio Echo e canta com a boca cheia de água." },
  { n: "Ventisca", face: "≋", el: "Vento", hp: 20, atk: 6, d: "Só se vê pelo redemoinho de poeira que levanta ao passar." },
  { n: "Sombrilo", face: "◐", el: "Sombra", hp: 24, atk: 7, d: "A sombra de alguma coisa que nunca esteve lá. Não projeta a própria." },
  { n: "Brasino", face: "♨", el: "Brasa", hp: 28, atk: 6, d: "Mora nas cinzas das fogueiras da feira. Acende quando está feliz." }
];
function criStore(){ return evGet("criaturas_v33", {}); }
function criRec(){
  var s = criStore(); var u = V.user();
  if(!s[u]) s[u] = { coll: {}, wins: 0, balls: 5 };
  evSet("criaturas_v33", s);
  return s[u];
}
function criSave(r){ var s = criStore(); s[V.user()] = r; evSet("criaturas_v33", s); }
V.START.criaturas = function(){
  var st = V.stage(); if(!st) return;
  var rec = criRec();
  var S = { type: "criaturas", dead: false, mode: "explore", foe: null, foeHp: 0, myHp: 34, myMax: 34 };
  V.setAX(S);
  function myPartner(){
    var names = Object.keys(rec.coll);
    if(names.length) { for(var i = 0; i < CREATURES.length; i++) if(CREATURES[i].n === names[0]) return CREATURES[i]; }
    return { n: "Bolotinha", face: "●", el: "Vale", hp: 34, atk: 6, d: "Seu companheiro de sempre." };
  }
  function score(){ return rec.wins * 100 + Object.keys(rec.coll).length * 50; }
  function bar(v, m, color){ return '<span style="display:inline-block;width:130px;height:9px;background:#131c38;border:1px solid #3b4a7a;border-radius:5px;vertical-align:middle;overflow:hidden"><i style="display:block;height:100%;width:' + Math.max(0, Math.round(v / m * 100)) + '%;background:' + color + '"></i></span>'; }
  function render(){
    var partner = myPartner();
    var h = '<div class="arc-screen"><h4>CRIATURAS DO VALE</h4>'
      + '<p style="color:#9fb6d8">Companheiro: <b style="color:#fff">' + partner.face + " " + esc(partner.n) + '</b> · Vitórias: <b style="color:#fff">' + rec.wins + '</b> · Esferas Eco: <b style="color:#fff">' + rec.balls + '</b> · Recorde: <b style="color:#fff">' + V.score("criaturas") + "</b></p>";
    if(S.mode === "explore"){
      h += '<div style="text-align:center;padding:16px 6px"><div style="font-size:3rem">🌿</div><p style="color:#cfe3ff">A mata do vale farfalha. Criaturas originais de Echo Valley vivem entre as árvores e a beira do rio — explore para encontrar uma.</p>'
        + '<button type="button" class="v32-btn gold" data-v33="cri" data-d="explore">Explorar a mata</button></div>';
    } else if(S.foe){
      var f = S.foe;
      h += '<div style="text-align:center;padding:8px">'
        + '<div style="font-size:3.6rem;color:#a7f3c9">' + f.face + '</div>'
        + '<p style="color:#fff;margin:2px"><b>' + esc(f.n) + '</b> · ' + esc(f.el) + " · PV " + bar(S.foeHp, f.hp, "#e5484d") + " " + Math.max(0, S.foeHp) + "/" + f.hp + "</p>"
        + '<p style="color:#9fb6d8;font-size:.86rem">' + esc(f.d) + "</p>"
        + '<p style="color:#fff">' + partner.face + " " + esc(partner.n) + " · PV " + bar(S.myHp, S.myMax, "#57d977") + " " + Math.max(0, S.myHp) + "/" + S.myMax + "</p>"
        + '<div class="v33-pad">'
        + '<button type="button" data-v33="cri" data-d="atk1">Investida</button>'
        + '<button type="button" data-v33="cri" data-d="atk2">Golpe do elemento (' + esc(partner.el) + ')</button>'
        + '<button type="button" data-v33="cri" data-d="capture">Capturar · Esfera Eco (' + rec.balls + ')</button>'
        + '<button type="button" data-v33="cri" data-d="flee">Fugir</button>'
        + "</div></div>";
    }
    h += '<div class="v33-msg" id="criMsg"></div>'
      + '<h4 style="color:#a7f3c9;margin:12px 0 2px">Sua coleção</h4><div class="v33-coll">'
      + CREATURES.map(function(c){
          var have = rec.coll[c.n];
          return '<div class="v33-cre' + (have ? "" : " miss") + '"><span class="face">' + (have ? c.face : "?") + "</span><b>" + (have ? esc(c.n) : "???") + "</b><br>" + (have ? esc(c.el) + " · ×" + have : "ainda não encontrada") + "</div>";
        }).join("")
      + "</div></div>";
    st.innerHTML = V.cab("CRIATURAS DO VALE", "linear-gradient(90deg,#14532d,#1f7a44)", "#a7f3c9", h);
  }
  S.criRender = render;
  render();
  function foeTurn(msg){
    var f = S.foe; if(!f || S.foeHp <= 0) return;
    var dmg = Math.max(2, f.atk + Math.floor(Math.random() * 4) - 2);
    S.myHp -= dmg;
    msg += " " + f.n + " revidou e tirou " + dmg + " PV do seu companheiro.";
    if(S.myHp <= 0){
      S.mode = "explore"; S.foe = null; S.myHp = S.myMax;
      msg += " Seu companheiro desmaiou de cansaço — descansou e se recuperou por completo.";
      V.beep(160, 0.25, "sawtooth", 0.05);
    }
    criSave(rec); render();
    V.endMsg("criMsg", '<span style="color:#cfe3ff">' + esc(msg) + "</span>");
  }
  window.__v33actions.cri = function(b){
    if(V.getAX() !== S) return;
    var act = b.getAttribute("data-d");
    var partner = myPartner();
    if(act === "explore"){
      var f = CREATURES[Math.floor(Math.random() * CREATURES.length)];
      S.foe = f; S.foeHp = f.hp; S.mode = "battle";
      render();
      V.endMsg("criMsg", '<span style="color:#f2d06b">Um(a) ' + esc(f.n) + " selvagem apareceu entre as árvores!</span>");
      V.beep(520, 0.1, "triangle");
      return;
    }
    if(!S.foe) return;
    if(act === "flee"){
      S.mode = "explore"; S.foe = null; render();
      V.endMsg("criMsg", '<span style="color:#cfe3ff">Você recuou para a trilha. A mata finge que nada aconteceu.</span>');
      return;
    }
    if(act === "capture"){
      if(rec.balls <= 0){ V.endMsg("criMsg", '<span style="color:#ffb3ba">Sem Esferas Eco! Vença batalhas para ganhar mais (+1 por vitória).</span>'); return; }
      rec.balls--;
      var chance = 0.25 + 0.6 * (1 - S.foeHp / S.foe.hp);
      if(Math.random() < chance){
        rec.coll[S.foe.n] = (rec.coll[S.foe.n] || 0) + 1;
        var nm = S.foe.n;
        S.mode = "explore"; S.foe = null;
        criSave(rec); V.best("criaturas", score());
        render();
        V.endMsg("criMsg", '<span style="color:#b9f2c0">Capturou! ' + esc(nm) + " entrou para a sua coleção.</span>");
        V.beep(1046, 0.15, "sine", 0.06);
      } else {
        criSave(rec);
        foeTurn("A esfera balançou, balançou… e " + S.foe.n + " escapou!");
        V.beep(300, 0.12, "square", 0.05);
      }
      return;
    }
    if(act === "atk1" || act === "atk2"){
      var dmg = act === "atk1" ? Math.max(3, partner.atk + Math.floor(Math.random() * 4)) : Math.max(4, partner.atk + 2 + Math.floor(Math.random() * 5));
      S.foeHp -= dmg;
      var msg = partner.n + " usou " + (act === "atk1" ? "Investida" : "Golpe do elemento") + " e tirou " + dmg + " PV!";
      V.beep(act === "atk1" ? 700 : 920, 0.07);
      if(S.foeHp <= 0){
        rec.wins++; rec.balls++;
        var nm2 = S.foe.n;
        S.mode = "explore"; S.foe = null; S.myHp = Math.min(S.myMax, S.myHp + 6);
        criSave(rec); var sc = V.best("criaturas", score());
        render();
        V.endMsg("criMsg", '<span style="color:#b9f2c0">Vitória sobre ' + esc(nm2) + "! +1 Esfera Eco · seu companheiro recuperou 6 PV. Pontos da coleção: " + sc + ".</span>");
        V.beep(1174, 0.14, "sine", 0.06);
        return;
      }
      foeTurn(msg);
    }
  };
};
})();
