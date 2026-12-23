/* ================= PLANTAS DAS CASAS — PADRÃO ARQUITETÔNICO ================= */
var EV_HOUSE_ROOMS = {
  "maria.silva": [ ["Sala de estar", 1], ["Cozinha", 1], ["Quarto do casal", 0], ["Quarto da Júlia", 1], ["Banheiro", 0], ["Quintal", 0] ],
  "joao.pereira": [ ["Sala", 1], ["Cozinha", 0], ["Quarto do casal", 0], ["Quarto de hóspedes / escritório", 1], ["Banheiro", 0] ],
  "ana.costa": [ ["Sala", 0], ["Escritório", 1], ["Cozinha", 0], ["Quarto", 1], ["Banheiro", 0], ["Pequeno quintal", 0] ],
  "carlos.mendes": [ ["Sala", 1], ["Cozinha", 0], ["Quarto do casal", 0], ["Quarto do Pedro", 1], ["Banheiro social", 0], ["Banheiro da suíte", 0], ["Varanda", 0], ["Quintal", 0] ],
  "lucia.ferreira": [ ["Sala", 1], ["Cozinha", 1], ["Quarto de Lúcia", 0], ["Quarto de Marta", 0], ["Banheiro", 0], ["Jardim", 0] ]
};
function evHouseRooms(c){
  if(EV_HOUSE_ROOMS[c.username]) return EV_HOUSE_ROOMS[c.username].map(function(r){ return { name: r[0], objs: r[1] }; });
  var rooms = [ { name: "Sala", objs: 0 }, { name: "Cozinha", objs: 0 } ];
  var h = c.house || { bedrooms: 2, bathrooms: 1, extras: [] };
  for(var i = 0; i < h.bedrooms; i++) rooms.push({ name: "Quarto " + (i + 1), objs: 0 });
  for(var b = 0; b < h.bathrooms; b++) rooms.push({ name: h.bathrooms > 1 ? "Banheiro " + (b + 1) : "Banheiro", objs: 0 });
  (h.extras || []).forEach(function(ex){ rooms.push({ name: ex, objs: 0 }); });
  return rooms;
}
function evIsExterior(name){ return /quintal|jardim|varanda/.test(norm(name)); }
function evRoomWeight(name){
  var n = norm(name);
  if(n.indexOf("sala") >= 0) return 22;
  if(n.indexOf("quintal") >= 0) return 16;
  if(n.indexOf("jardim") >= 0) return 14;
  if(n.indexOf("quarto") >= 0) return 13;
  if(n.indexOf("cozinha") >= 0) return 12;
  if(n.indexOf("escritorio") >= 0) return 10;
  if(n.indexOf("varanda") >= 0) return 9;
  if(n.indexOf("banheiro") >= 0) return 5.5;
  return 9;
}
function evHouseScene(name){
  var n = norm(name);
  if(n.indexOf("cozinha") >= 0) return "kitchen";
  if(n.indexOf("banheiro") >= 0) return "bath";
  if(n.indexOf("escritorio") >= 0) return "office";
  if(n.indexOf("quarto") >= 0) return "bed";
  if(n.indexOf("sala") >= 0) return "living";
  if(n.indexOf("varanda") >= 0) return "porch";
  if(n.indexOf("quintal") >= 0 || n.indexOf("jardim") >= 0) return "yard";
  return "room";
}
function evFmtM(v){ return (Math.round(v * 10) / 10).toFixed(1).replace(".", ","); }
function evPlanFurniture(scene, cx, fy){
  var fl = 'fill="rgba(120,130,100,.14)" stroke="#8a927c" stroke-width="1"';
  var st = 'stroke="#8a927c" stroke-width="1" fill="none"';
  switch(scene){
    case "bed": return '<g><rect x="' + (cx - 20) + '" y="' + (fy - 6) + '" width="40" height="13" ' + fl + '/><line x1="' + (cx - 14) + '" y1="' + (fy - 6) + '" x2="' + (cx - 14) + '" y2="' + (fy + 7) + '" stroke="#8a927c"/><rect x="' + (cx + 12) + '" y="' + (fy - 4) + '" width="7" height="9" ' + fl + '/></g>';
    case "living": return '<g><rect x="' + (cx - 21) + '" y="' + (fy - 2) + '" width="30" height="9" ' + fl + '/><line x1="' + (cx - 21) + '" y1="' + (fy + 2) + '" x2="' + (cx + 9) + '" y2="' + (fy + 2) + '" stroke="#8a927c"/><rect x="' + (cx + 12) + '" y="' + (fy - 4) + '" width="13" height="4" fill="#41503f" opacity=".55"/></g>';
    case "kitchen": return '<g><rect x="' + (cx - 21) + '" y="' + (fy - 5) + '" width="42" height="8" ' + fl + '/><circle cx="' + (cx - 12) + '" cy="' + (fy - 1) + '" r="2.6" ' + st + '/><circle cx="' + (cx - 4) + '" cy="' + (fy - 1) + '" r="2" ' + st + '/><rect x="' + (cx + 13) + '" y="' + (fy - 5) + '" width="8" height="8" ' + fl + '/></g>';
    case "bath": return '<g><rect x="' + (cx - 20) + '" y="' + (fy - 5) + '" width="19" height="10" rx="4" ' + fl + '/><circle cx="' + (cx + 6) + '" cy="' + fy + '" r="3.6" ' + fl + '/><rect x="' + (cx + 13) + '" y="' + (fy - 4) + '" width="8" height="7" ' + fl + '/></g>';
    case "office": return '<g><rect x="' + (cx - 16) + '" y="' + (fy - 6) + '" width="32" height="9" ' + fl + '/><rect x="' + (cx - 8) + '" y="' + (fy - 5) + '" width="9" height="5" fill="#41503f" opacity=".5"/><circle cx="' + cx + '" cy="' + (fy + 6) + '" r="3.4" ' + st + '/></g>';
    case "porch": return '<path d="M' + (cx - 18) + ' ' + (fy - 4) + ' Q' + cx + ' ' + (fy + 9) + ' ' + (cx + 18) + ' ' + (fy - 4) + '" ' + st + '/>';
    case "yard": return '<g><circle cx="' + (cx - 8) + '" cy="' + fy + '" r="7.5" fill="rgba(90,130,70,.25)" stroke="#6d8a56" stroke-width="1"/><circle cx="' + (cx + 11) + '" cy="' + (fy + 2) + '" r="4.5" fill="rgba(90,130,70,.2)" stroke="#6d8a56"/><line x1="' + (cx - 8) + '" y1="' + (fy + 4) + '" x2="' + (cx - 8) + '" y2="' + (fy + 8) + '" stroke="#8a6d2f" stroke-width="1.6"/></g>';
    default: return '<g><rect x="' + (cx - 12) + '" y="' + (fy - 5) + '" width="24" height="10" ' + fl + '/><rect x="' + (cx - 16) + '" y="' + (fy - 3) + '" width="4" height="6" ' + fl + '/><rect x="' + (cx + 12) + '" y="' + (fy - 3) + '" width="4" height="6" ' + fl + '/></g>';
  }
}
function evHousePlanSVG(c){
  var rooms = evHouseRooms(c);
  var h = c.house || { area: 80 };
  var totalArea = h.area || 80;
  var interior = rooms.filter(function(r){ return !evIsExterior(r.name); });
  var exterior = rooms.filter(function(r){ return evIsExterior(r.name); });
  var frontW = Math.max(8, Math.round(Math.sqrt(totalArea * 1.5)));
  var upm = 600 / frontW;
  var rowDepth = 90 / upm;
  var totW = 0; rooms.forEach(function(r){ totW += evRoomWeight(r.name); });
  rooms.forEach(function(r){ r.area = Math.max(3, Math.round(totalArea * evRoomWeight(r.name) / totW)); });
  var mid = Math.ceil(interior.length / 2);
  var layout = [];
  [0, 1].forEach(function(ri){
    var rowRooms = ri === 0 ? interior.slice(0, mid) : interior.slice(mid);
    var tw = 0; rowRooms.forEach(function(r){ tw += evRoomWeight(r.name); });
    var x = 40;
    rowRooms.forEach(function(r, i){
      var w = i === rowRooms.length - 1 ? 640 - x : Math.max(92, Math.round(600 * evRoomWeight(r.name) / tw));
      if(x + w > 640) w = 640 - x;
      layout.push({ room: r, gi: rooms.indexOf(r), x: x, y: ri === 0 ? 90 : 210, w: w, side: ri === 0 ? "top" : "bottom", door: x + Math.max(22, Math.min(w - 32, Math.round(w * 0.3))) });
      x += w;
    });
  });
  var extLayout = [];
  if(exterior.length){
    var tw2 = 0; exterior.forEach(function(r){ tw2 += evRoomWeight(r.name); });
    var x2 = 40;
    exterior.forEach(function(r, i){
      var w = i === exterior.length - 1 ? 640 - x2 : Math.round(600 * evRoomWeight(r.name) / tw2);
      extLayout.push({ room: r, gi: rooms.indexOf(r), x: x2, w: w });
      x2 += w;
    });
  }
  var BG = "#f7f4e8";
  var H = exterior.length ? 486 : 416;
  var s = "";
  s += '<defs><pattern id="hpGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0 H0 V20" fill="none" stroke="rgba(90,110,80,.10)" stroke-width="1"/></pattern></defs>';
  s += '<rect x="0" y="0" width="700" height="' + H + '" fill="' + BG + '"/><rect x="0" y="0" width="700" height="' + H + '" fill="url(#hpGrid)"/>';
  s += '<g><circle cx="664" cy="40" r="16" fill="none" stroke="#7d8b74" stroke-width="1.2"/><path d="M664 30 L669 46 L664 42.5 L659 46 Z" fill="#9a7d2e"/><text x="664" y="22" text-anchor="middle" font-size="9" fill="#33402f" font-family="Courier Prime, monospace" font-weight="700">N</text></g>';
  s += '<text x="40" y="34" font-size="10" fill="#33402f" font-family="Courier Prime, monospace" font-weight="700">RESIDÊNCIA DE ' + esc(c.name.toUpperCase()) + '</text>';
  s += '<text x="40" y="48" font-size="8.5" fill="#5c6656" font-family="Courier Prime, monospace">' + esc(c.address.street) + ', ' + esc(c.address.number) + ' — ' + esc(c.address.district) + ' · ' + totalArea + ' m² · ' + (h.bedrooms || 0) + ' quartos · ' + (h.bathrooms || 0) + ' banheiro(s)</text>';
  s += '<g stroke="#7d8b74" stroke-width="1"><line x1="40" y1="66" x2="640" y2="66"/><line x1="40" y1="61" x2="40" y2="71"/><line x1="640" y1="61" x2="640" y2="71"/><line x1="26" y1="90" x2="26" y2="300"/><line x1="21" y1="90" x2="31" y2="90"/><line x1="21" y1="300" x2="31" y2="300"/></g>';
  s += '<text x="340" y="58" text-anchor="middle" font-size="8.5" fill="#5c6656" font-family="Courier Prime, monospace">' + evFmtM(frontW) + ' m</text>';
  s += '<text x="15" y="195" text-anchor="middle" font-size="8.5" fill="#5c6656" font-family="Courier Prime, monospace" transform="rotate(-90 15 195)">' + evFmtM(rowDepth * 2 + 30 / upm) + ' m</text>';
  s += '<rect x="40" y="180" width="600" height="30" fill="rgba(154,125,46,.08)"/>';
  s += '<line x1="40" y1="195" x2="640" y2="195" stroke="rgba(154,125,46,.4)" stroke-width="1" stroke-dasharray="8 6"/>';
  var walls = '<g fill="none" stroke="#33402f"><rect x="40" y="90" width="600" height="210" stroke-width="5"/><rect x="45.5" y="95.5" width="589" height="199" stroke-width="1" opacity=".6"/><g stroke-width="2.5">';
  var seenB = {};
  layout.forEach(function(L){ if(L.x > 40 && !seenB[L.side + L.x]){ seenB[L.side + L.x] = 1; walls += '<line x1="' + L.x + '" y1="' + L.y + '" x2="' + L.x + '" y2="' + (L.y + 90) + '"/>'; } });
  walls += '<line x1="40" y1="180" x2="640" y2="180"/><line x1="40" y1="210" x2="640" y2="210"/></g></g>';
  s += walls;
  s += '<rect x="252" y="188" width="176" height="14" fill="rgba(154,125,46,.08)"/><text x="340" y="198.5" text-anchor="middle" font-size="8" letter-spacing="2.5" fill="#6d6448" font-family="Courier Prime, monospace">CIRCULAÇÃO</text>';
  layout.forEach(function(L){
    var r = L.room, cx = L.x + L.w / 2;
    var scene = evHouseScene(r.name);
    var words = r.name.split(" ");
    var line1 = words.slice(0, Math.ceil(words.length / 2)).join(" ");
    var line2 = words.slice(Math.ceil(words.length / 2)).join(" ");
    var dims = evFmtM(L.w / upm) + " × " + evFmtM(rowDepth) + " m · " + r.area + " m²";
    var fy = L.side === "top" ? L.y + 15 : L.y + 75;
    var g = '<g class="hp-room-g house-room-g" data-house-room="' + L.gi + '" role="button" tabindex="0" aria-label="' + esc(r.name) + '">'
      + '<rect class="hp-room-body pp-room-body" x="' + L.x + '" y="' + L.y + '" width="' + L.w + '" height="90" fill="' + (L.gi % 2 ? 'rgba(90,120,80,.07)' : 'rgba(154,125,46,.06)') + '"/>'
      + evPlanFurniture(scene, cx, fy)
      + '<text x="' + (L.x + 6) + '" y="' + (L.y + 13) + '" font-size="7" fill="#7a5f14" font-family="Courier Prime, monospace" font-weight="700">' + (101 + L.gi) + '</text>'
      + '<text x="' + cx + '" y="' + (L.y + 38) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22301f" font-family="Libre Franklin, sans-serif">' + esc(line1) + '</text>'
      + (line2 ? '<text x="' + cx + '" y="' + (L.y + 51) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22301f" font-family="Libre Franklin, sans-serif">' + esc(line2) + '</text>' : '')
      + '<text x="' + cx + '" y="' + (L.y + (line2 ? 64 : 58)) + '" text-anchor="middle" font-size="7.5" fill="#46543f" font-family="Courier Prime, monospace">' + dims + '</text>'
      + '<text x="' + cx + '" y="' + (L.y + 80) + '" text-anchor="middle" font-size="6.8" fill="#7a7460" font-family="Courier Prime, monospace">toque para entrar</text>';
    if(r.objs > 0) g += '<g><circle cx="' + (L.x + L.w - 11) + '" cy="' + (L.y + 11) + '" r="6.5" fill="#c9ab54" stroke="#7a5f14" stroke-width="1.2"/><text x="' + (L.x + L.w - 11) + '" y="' + (L.y + 14) + '" text-anchor="middle" font-size="8" font-weight="700" fill="#3a2f08" font-family="Courier Prime, monospace">' + r.objs + '</text></g>';
    /* janela na parede externa */
    var wx = L.x + Math.round(L.w * 0.62);
    if(L.side === "top") g += '<g stroke="#f7f4e8" stroke-width="6"><line x1="' + wx + '" y1="90" x2="' + (wx + 26) + '" y2="90"/></g><g stroke="#7d8b74" stroke-width="1.2"><line x1="' + wx + '" y1="88" x2="' + (wx + 26) + '" y2="88"/><line x1="' + wx + '" y1="92" x2="' + (wx + 26) + '" y2="92"/><line x1="' + (wx + 13) + '" y1="88" x2="' + (wx + 13) + '" y2="92"/></g>';
    else g += '<g stroke="#f7f4e8" stroke-width="6"><line x1="' + wx + '" y1="300" x2="' + (wx + 26) + '" y2="300"/></g><g stroke="#7d8b74" stroke-width="1.2"><line x1="' + wx + '" y1="298" x2="' + (wx + 26) + '" y2="298"/><line x1="' + wx + '" y1="302" x2="' + (wx + 26) + '" y2="302"/><line x1="' + (wx + 13) + '" y1="298" x2="' + (wx + 13) + '" y2="302"/></g>';
    if(L.side === "top"){
      g += '<rect x="' + (L.door - 1) + '" y="177.5" width="19" height="5" fill="' + BG + '"/>'
        + '<path d="M' + L.door + ' 163 A17 17 0 0 1 ' + (L.door + 17) + ' 180" fill="none" stroke="rgba(51,64,47,.5)" stroke-width="1"/>'
        + '<line x1="' + L.door + '" y1="180" x2="' + L.door + '" y2="162" stroke="#9a7d2e" stroke-width="2.4"/>';
    } else {
      g += '<rect x="' + (L.door - 1) + '" y="207.5" width="19" height="5" fill="' + BG + '"/>'
        + '<path d="M' + L.door + ' 227 A17 17 0 0 0 ' + (L.door + 17) + ' 210" fill="none" stroke="rgba(51,64,47,.5)" stroke-width="1"/>'
        + '<line x1="' + L.door + '" y1="210" x2="' + L.door + '" y2="228" stroke="#9a7d2e" stroke-width="2.4"/>';
    }
    s += g + '</g>';
  });
  if(extLayout.length){
    s += '<text x="40" y="330" font-size="7.5" fill="#5c6656" font-family="Courier Prime, monospace" letter-spacing="1.5">ÁREAS EXTERNAS</text>';
    extLayout.forEach(function(L){
      var r = L.room, cx = L.x + L.w / 2;
      s += '<g class="hp-room-g house-room-g" data-house-room="' + L.gi + '" role="button" tabindex="0" aria-label="' + esc(r.name) + '">'
        + '<rect class="hp-room-body pp-room-body" x="' + L.x + '" y="338" width="' + L.w + '" height="52" fill="rgba(90,130,70,.12)" stroke="#6d8a56" stroke-width="1.6" stroke-dasharray="6 3"/>'
        + evPlanFurniture(evHouseScene(r.name), cx, 358)
        + '<text x="' + (L.x + 6) + '" y="' + 351 + '" font-size="7" fill="#7a5f14" font-family="Courier Prime, monospace" font-weight="700">' + (101 + L.gi) + '</text>'
        + '<text x="' + cx + '" y="372" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22301f" font-family="Libre Franklin, sans-serif">' + esc(r.name) + '</text>'
        + '<text x="' + cx + '" y="384" text-anchor="middle" font-size="7.5" fill="#46543f" font-family="Courier Prime, monospace">' + r.area + ' m² · toque para entrar</text>'
        + (r.objs > 0 ? '<g><circle cx="' + (L.x + L.w - 11) + '" cy="349" r="6.5" fill="#c9ab54" stroke="#7a5f14" stroke-width="1.2"/><text x="' + (L.x + L.w - 11) + '" y="352" text-anchor="middle" font-size="8" font-weight="700" fill="#3a2f08" font-family="Courier Prime, monospace">' + r.objs + '</text></g>' : '')
        + '</g>';
    });
  }
  var legY = exterior.length ? 412 : 330, stampY = exterior.length ? 432 : 362;
  var seg = Math.round(2 * upm);
  s += '<g font-family="Courier Prime, monospace"><text x="40" y="' + legY + '" font-size="7" fill="#5c6656" letter-spacing="1.5">ESCALA GRÁFICA</text>'
    + '<rect x="40" y="' + (legY + 6) + '" width="' + seg + '" height="6" fill="#33402f"/><rect x="' + (40 + seg) + '" y="' + (legY + 6) + '" width="' + seg + '" height="6" fill="none" stroke="#33402f" stroke-width="1"/>'
    + '<text x="40" y="' + (legY + 24) + '" font-size="7.5" fill="#5c6656">0</text><text x="' + (40 + seg) + '" y="' + (legY + 24) + '" font-size="7.5" fill="#5c6656" text-anchor="middle">2</text><text x="' + (40 + seg * 2) + '" y="' + (legY + 24) + '" font-size="7.5" fill="#5c6656" text-anchor="middle">4 m</text></g>';
  s += '<g font-family="Courier Prime, monospace" font-size="8" fill="#41503f">'
    + '<text x="40" y="' + (legY + 44) + '" font-size="7" fill="#5c6656" letter-spacing="1.5">LEGENDA</text>'
    + '<line x1="100" y1="' + (legY + 41) + '" x2="122" y2="' + (legY + 41) + '" stroke="#33402f" stroke-width="4"/><text x="128" y="' + (legY + 44) + '">Parede</text>'
    + '<path d="M196 ' + (legY + 47) + ' L196 ' + (legY + 37) + ' A10 10 0 0 1 206 ' + (legY + 47) + '" fill="none" stroke="#33402f" stroke-width="1.2"/><text x="212" y="' + (legY + 44) + '">Porta</text>'
    + '<g stroke="#7d8b74" stroke-width="1.2"><line x1="262" y1="' + (legY + 39) + '" x2="286" y2="' + (legY + 39) + '"/><line x1="262" y1="' + (legY + 43) + '" x2="286" y2="' + (legY + 43) + '"/></g><text x="292" y="' + (legY + 44) + '">Janela</text>'
    + '<circle cx="352" cy="' + (legY + 41) + '" r="5" fill="#c9ab54" stroke="#7a5f14"/><text x="363" y="' + (legY + 44) + '">Objeto guardado no cômodo</text></g>';
  s += '<g font-family="Courier Prime, monospace"><rect x="452" y="' + stampY + '" width="188" height="42" fill="none" stroke="#7d8b74" stroke-width="1.2"/>'
    + '<line x1="452" y1="' + (stampY + 14) + '" x2="640" y2="' + (stampY + 14) + '" stroke="#7d8b74" stroke-width="1"/><line x1="452" y1="' + (stampY + 28) + '" x2="640" y2="' + (stampY + 28) + '" stroke="#7d8b74" stroke-width="1"/>'
    + '<text x="460" y="' + (stampY + 10) + '" font-size="8" fill="#22301f" font-weight="700">RESIDÊNCIA · ' + esc(c.address.number) + '</text>'
    + '<text x="460" y="' + (stampY + 24) + '" font-size="7.5" fill="#41503f">PAVIMENTO TÉRREO · ESC 1:100</text>'
    + '<text x="460" y="' + (stampY + 38) + '" font-size="7" fill="#5c6656">Folha EV-RES-' + esc(c.address.number) + ' · levantamento residencial</text></g>';
  s += '<rect x="3" y="3" width="694" height="' + (H - 6) + '" fill="none" stroke="#8a927c" stroke-width="2"/><rect x="9" y="9" width="682" height="' + (H - 18) + '" fill="none" stroke="#c2c8ae" stroke-width="1"/>';
  return '<svg class="pp-plan-svg" viewBox="0 0 700 ' + H + '" role="img" aria-label="Planta baixa arquitetônica da casa de ' + esc(c.name) + '">' + s + '</svg>';
}
floorPlanSVG = function(c){ return evHousePlanSVG(c); };

/* ---------- Vista interna desenhada dos cômodos da casa ---------- */
function evPerson(x, y, sc, col){
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')" fill="' + col + '"><circle cx="0" cy="-34" r="7"/><path d="M-8 8 L-6 -26 Q0 -31 6 -26 L8 8 L3.5 8 L2 -8 L-2 -8 L-3.5 8 Z"/></g>';
}
function evHouseInteriorSVG(c, roomName){
  var scene = evHouseScene(roomName);
  var INK = "#41503f", WOOD = "#8a6d2f";
  var s = '<svg viewBox="0 0 700 300" role="img" aria-label="Interior: ' + esc(roomName) + '">';
  s += '<rect width="700" height="300" fill="#f4efdd"/><rect x="0" y="0" width="700" height="212" fill="#efe8d0"/><rect x="0" y="212" width="700" height="88" fill="#ddd0ab"/><line x1="0" y1="212" x2="700" y2="212" stroke="#b3a67e" stroke-width="2"/>';
  s += '<g stroke="rgba(140,125,85,.5)"><line x1="120" y1="212" x2="60" y2="300"/><line x1="300" y1="212" x2="280" y2="300"/><line x1="480" y1="212" x2="500" y2="300"/><line x1="640" y1="212" x2="700" y2="300"/></g>';
  s += '<rect x="320" y="10" width="60" height="8" rx="3" fill="#c9ab54"/><path d="M328 18 L372 18 L428 160 L272 160 Z" fill="#c9ab54" opacity=".08"/>';
  s += '<g stroke="#9a7d2e" fill="#faf6e6" stroke-width="1.6"><rect x="52" y="48" width="70" height="52"/><rect x="578" y="48" width="70" height="52"/></g><g stroke="rgba(154,125,46,.6)" stroke-width="1.4"><line x1="62" y1="90" x2="112" y2="60"/><line x1="588" y1="90" x2="638" y2="60"/></g>';
  if(scene === "living"){
    s += '<rect x="252" y="168" width="196" height="20" rx="6" fill="#b9c8a9" stroke="' + WOOD + '" stroke-width="2"/><rect x="252" y="140" width="196" height="34" rx="8" fill="#cdd9bd" stroke="' + WOOD + '" stroke-width="2"/><line x1="317" y1="140" x2="317" y2="188" stroke="' + WOOD + '" stroke-width="1.6"/><line x1="383" y1="140" x2="383" y2="188" stroke="' + WOOD + '" stroke-width="1.6"/>';
    s += '<rect x="298" y="52" width="104" height="62" fill="#23281e"/><rect x="306" y="60" width="88" height="46" fill="#33523c"/><rect x="330" y="114" width="40" height="8" fill="' + WOOD + '"/>';
    s += '<ellipse cx="350" cy="222" rx="150" ry="13" fill="#a3765a" opacity=".35"/>';
    if(c.username === "lucia.ferreira") s += '<rect x="86" y="150" width="96" height="62" fill="#3a2c1c"/><rect x="86" y="138" width="96" height="14" fill="#4a3826"/><g fill="#fbfaf5"><rect x="92" y="142" width="6" height="8"/><rect x="102" y="142" width="6" height="8"/><rect x="112" y="142" width="6" height="8"/><rect x="122" y="142" width="6" height="8"/><rect x="132" y="142" width="6" height="8"/><rect x="142" y="142" width="6" height="8"/><rect x="152" y="142" width="6" height="8"/><rect x="162" y="142" width="6" height="8"/></g>';
    s += evPerson(520, 250, 1.0, INK);
  } else if(scene === "kitchen"){
    s += '<rect x="60" y="150" width="330" height="62" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/><rect x="60" y="140" width="330" height="12" fill="' + WOOD + '"/><g stroke="#b3a67e"><line x1="125" y1="152" x2="125" y2="212"/><line x1="190" y1="152" x2="190" y2="212"/><line x1="255" y1="152" x2="255" y2="212"/><line x1="320" y1="152" x2="320" y2="212"/></g>';
    s += '<g fill="#41503f"><circle cx="290" cy="146" r="7"/><circle cx="312" cy="146" r="5"/></g>';
    s += '<rect x="470" y="66" width="76" height="146" rx="4" fill="#dfe4d2" stroke="#8a927c" stroke-width="2"/><line x1="470" y1="112" x2="546" y2="112" stroke="#8a927c" stroke-width="2"/>';
    s += '<rect x="150" y="196" width="150" height="14" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/><rect x="168" y="182" width="26" height="14" fill="#fbfaf5" stroke="#b3a67e"/><rect x="256" y="182" width="26" height="14" fill="#fbfaf5" stroke="#b3a67e"/>';
    s += evPerson(580, 252, 1.0, INK);
  } else if(scene === "bed"){
    s += '<rect x="120" y="150" width="250" height="22" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2.4"/><rect x="120" y="172" width="250" height="40" fill="#f7f3e4" stroke="#b3a67e" stroke-width="1.6"/><rect x="128" y="178" width="58" height="24" rx="5" fill="#ffffff" stroke="#b3a67e"/><rect x="196" y="178" width="58" height="24" rx="5" fill="#ffffff" stroke="#b3a67e"/><rect x="262" y="172" width="108" height="40" fill="#9db38c"/>';
    s += '<rect x="470" y="60" width="130" height="152" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2.4"/><line x1="535" y1="60" x2="535" y2="212" stroke="' + WOOD + '" stroke-width="2"/><circle cx="528" cy="140" r="3" fill="' + WOOD + '"/><circle cx="542" cy="140" r="3" fill="' + WOOD + '"/>';
    s += '<rect x="66" y="176" width="40" height="36" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/><path d="M78 176 v-14 a8 8 0 0 1 16 0 v14" fill="#c9ab54"/>';
    s += evPerson(420, 254, 1.0, INK);
  } else if(scene === "bath"){
    s += '<g fill="#e8f0ee" stroke="#8a927c" stroke-width="1"><rect x="0" y="120" width="700" height="10"/><rect x="0" y="150" width="700" height="10"/><rect x="0" y="180" width="700" height="10"/></g>';
    s += '<rect x="80" y="168" width="230" height="44" rx="16" fill="#fbfaf5" stroke="#8a927c" stroke-width="2.2"/><rect x="96" y="180" width="198" height="22" rx="10" fill="#cfe0da"/>';
    s += '<rect x="470" y="120" width="90" height="92" fill="#fbfaf5" stroke="#8a927c" stroke-width="2"/><rect x="482" y="76" width="66" height="44" fill="#dfe9e6" stroke="#9a7d2e" stroke-width="2"/><ellipse cx="515" cy="160" rx="26" ry="10" fill="#eef3f1" stroke="#8a927c"/>';
    s += '<rect x="596" y="150" width="52" height="62" fill="#fbfaf5" stroke="#8a927c" stroke-width="2"/><ellipse cx="622" cy="168" rx="15" ry="7" fill="#eef3f1" stroke="#8a927c"/>';
    s += evPerson(390, 252, 0.98, INK);
  } else if(scene === "office"){
    s += '<rect x="180" y="176" width="340" height="34" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2.4"/>';
    s += '<rect x="238" y="106" width="92" height="62" fill="#23281e"/><rect x="246" y="114" width="76" height="46" fill="#5f7a68"/><rect x="370" y="106" width="92" height="62" fill="#23281e"/><rect x="378" y="114" width="76" height="46" fill="#7d8b74"/>';
    s += '<rect x="316" y="196" width="68" height="26" rx="5" fill="#41503f"/>';
    s += '<rect x="566" y="52" width="92" height="160" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2"/><g stroke="#b3a67e"><line x1="566" y1="92" x2="658" y2="92"/><line x1="566" y1="132" x2="658" y2="132"/><line x1="566" y1="172" x2="658" y2="172"/></g><g fill="#7d8b74"><rect x="574" y="64" width="18" height="24"/><rect x="598" y="64" width="18" height="24" fill="#9a7d2e"/><rect x="574" y="104" width="18" height="24" fill="#a3765a"/><rect x="598" y="144" width="18" height="24"/></g>';
    s += evPerson(350, 262, 1.0, INK);
  } else if(scene === "porch"){
    s += '<rect x="0" y="0" width="700" height="212" fill="#f2d8a8"/><circle cx="580" cy="70" r="30" fill="#e8a33d"/><path d="M0 190 L160 130 L330 185 L520 120 L700 175 L700 212 L0 212 Z" fill="#b9c8a9"/>';
    s += '<path d="M120 120 Q240 200 360 120" fill="none" stroke="' + WOOD + '" stroke-width="4"/><line x1="120" y1="60" x2="120" y2="212" stroke="' + WOOD + '" stroke-width="5"/><line x1="360" y1="60" x2="360" y2="212" stroke="' + WOOD + '" stroke-width="5"/>';
    s += '<path d="M470 190 q10 -26 26 0 M520 196 q8 -20 22 0" fill="none" stroke="' + WOOD + '" stroke-width="3"/>';
    s += evPerson(580, 240, 1.0, INK);
  } else if(scene === "yard"){
    s += '<rect x="0" y="120" width="700" height="180" fill="#a9bf92"/><rect x="0" y="0" width="700" height="120" fill="#efe8d0"/>';
    s += '<g stroke="' + WOOD + '" stroke-width="3"><line x1="0" y1="150" x2="700" y2="150"/><line x1="40" y1="128" x2="40" y2="172"/><line x1="120" y1="128" x2="120" y2="172"/><line x1="200" y1="128" x2="200" y2="172"/><line x1="500" y1="128" x2="500" y2="172"/><line x1="580" y1="128" x2="580" y2="172"/><line x1="660" y1="128" x2="660" y2="172"/></g>';
    s += '<circle cx="350" cy="86" r="52" fill="#7fa065"/><circle cx="308" cy="104" r="34" fill="#8fae74"/><circle cx="394" cy="104" r="34" fill="#74915c"/><rect x="344" y="120" width="12" height="52" fill="#8a6d2f"/>';
    s += '<path d="M330 300 L350 190 L370 300 Z" fill="#ddd0ab"/>';
    s += '<g fill="#c46a7d"><circle cx="120" cy="240" r="6"/><circle cx="150" cy="252" r="5"/><circle cx="560" cy="244" r="6"/><circle cx="588" cy="254" r="5"/></g><g stroke="#6d8a56" stroke-width="2"><line x1="120" y1="246" x2="120" y2="262"/><line x1="560" y1="250" x2="560" y2="266"/></g>';
    s += evPerson(240, 258, 1.0, INK);
  } else {
    s += '<rect x="212" y="176" width="276" height="36" fill="#e7dfc6" stroke="' + WOOD + '" stroke-width="2.4"/><rect x="240" y="160" width="70" height="14" fill="#fbfaf5" stroke="#b3a67e"/>';
    s += evPerson(350, 254, 1.02, INK) + evPerson(560, 248, 0.95, "#5f7a68");
  }
  s += '</svg>';
  return '<figure class="house-interior">' + s + '<figcaption>Vista interna — ' + esc(roomName) + ' · residência de ' + esc(c.name) + '</figcaption></figure>';
}
document.addEventListener("click", function(e){
  var t = e.target && e.target.closest ? e.target.closest("[data-house-room]") : null;
  if(!t || typeof currentCitizen === "undefined" || !currentCitizen) return;
  var c = currentCitizen;
  var rooms = evHouseRooms(c);
  var room = rooms[parseInt(t.getAttribute("data-house-room"), 10)];
  if(!room) return;
  setTimeout(function(){
    var slot = document.getElementById("houseRoomDetail");
    if(!slot) return;
    var detail = slot.querySelector(".house-detail");
    if(!detail || detail.querySelector(".house-interior")) return;
    var h3 = detail.querySelector("h3");
    var fig = document.createElement("div");
    fig.innerHTML = evHouseInteriorSVG(c, room.name);
    if(h3 && h3.nextSibling) detail.insertBefore(fig, h3.nextSibling); else detail.insertBefore(fig, detail.firstChild);
  }, 20);
});
document.addEventListener("keydown", function(e){
  if(e.key !== "Enter" && e.key !== " ") return;
  var t = e.target && e.target.closest ? e.target.closest("[data-house-room]") : null;
  if(t){ e.preventDefault(); t.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
});
