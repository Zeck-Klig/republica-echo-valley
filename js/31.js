/* ================= v37 — CORREÇÃO DO MAPA DA CIDADE =================
   Causa do bug: o mapa (pins, lista e contador) era desenhado uma única vez no
   carregamento inicial, quando PLACES tinha só os 62 locais originais. Os locais
   acrescentados pelos blocos seguintes (café, oficina, fliperama, ferro-velho,
   confeitaria e os 7 novos de trabalho/pets) entravam depois, sem redesenho —
   a lista ficava em 62 enquanto o cartucho do desenho, recalculado depois, já
   mostrava 73. E o "Petshop Bicho Solto" nem entrava: o id "petshop" já era do
   Pet Shop Amigo Fiel, e a checagem de duplicidade descartava o novo.
   Correção (este bloco roda por último, com PLACES completo):
   1) garante os 7 locais novos — o Bicho Solto com id próprio;
   2) reforça o pergaminho de RPG sobre a arte final do mapa;
   3) redesenha arte, categorias, pins, lista e contagem de uma vez;
   4) redesenha de novo a cada abertura da página do mapa. */
(function(){
  "use strict";
  if(typeof PLACES === "undefined") return;
  function byId(id){ var f=null; PLACES.forEach(function(p){ if(p.id===id) f=p; }); return f; }
  function byName(n){ var f=null; PLACES.forEach(function(p){ if(p.name===n) f=p; }); return f; }
  var NEW7 = [
    { id: "tecvale", name: "Escritório TecVale", cat: "Comércio", icon: "⌘", x: 62, y: 30, address: "Rua dos Circuitos, 88 — Centro", hours: "Seg a sex · 9h às 18h", desc: "Escritório de tecnologia do vale: mantém os sistemas da Prefeitura, o portal e uma sala de servidores que, segundo os programadores, 'escuta' a rede mesmo desligada. Contrata programadores pela Carteira de Trabalho." },
    { id: "energia", name: "Cooperativa de Energia do Vale", cat: "Serviços", icon: "⚡", x: 85, y: 55, address: "Estrada da Usina, km 2 — Distrito Industrial", hours: "Plantão 24h para emergências", desc: "Cooperativa que distribui a energia de Echo Valley. Os painéis mais antigos têm cabos que ninguém lembra de ter ligado — e que nunca deram defeito. Contrata eletricistas pela Carteira de Trabalho." },
    { id: "coleta", name: "Central de Coleta e Limpeza Urbana", cat: "Serviços", icon: "♻", x: 10, y: 40, address: "Av. do Contorno, 300 — Distrito Oeste", hours: "Seg a sáb · 5h às 17h", desc: "De onde saem os caminhões de coleta antes do sol nascer. Na feira de sábado, a central recolhe o que a cidade descarta — e, de vez em quando, o que a cidade jura que nunca descartou. Contrata coletores pela Carteira de Trabalho." },
    { id: "sitio", name: "Sítio Boa Colheita", cat: "Comércio", icon: "♣", x: 88, y: 82, address: "Estrada do Rio Echo, km 7 — Zona Rural", hours: "Todos os dias · 6h às 18h", desc: "Sítio de milho, hortaliças e um pomar antigo na beira do rio. O espantalho mais velho já foi visto 'descansando' em três canteiros diferentes na mesma semana. Contrata fazendeiros pela Carteira de Trabalho." },
    { id: "petshop-bicho-solto", name: "Petshop Bicho Solto", cat: "Comércio", icon: "✿", x: 24, y: 50, address: "Rua do Comércio, 415 — Centro", hours: "Seg a sáb · 8h às 19h", desc: "Petshop completo do Centro: ração, brinquedos, banho e tosa. Os animais da loja são atendidos por quem trabalha aqui pela Carteira de Trabalho — e um dos papagaios só repete frases que ouviu em frequências que a loja não sintoniza." },
    { id: "canil", name: "Canil Municipal de Echo Valley", cat: "Público", icon: "⌂", x: 18, y: 22, address: "Rua dos Pinheiros, 60 — Bairro Norte", hours: "Seg a sáb · 9h às 17h · adoções até às 16h", desc: "Canil municipal: abriga cães, gatos, coelhos e até um papagaio à espera de adoção. Cada animal tem cor, manchas, tamanho e temperamento próprios — nenhum é igual ao outro. Adotar é pelo painel Casa, Cozinha & Pets do portal." },
    { id: "valevet", name: "Clínica Veterinária ValeVet", cat: "Saúde", icon: "✚", x: 70, y: 62, address: "Av. da Saúde, 512 — Bairro Norte", hours: "Seg a sáb · 8h às 20h · urgências 24h", desc: "Clínica veterinária do vale: consultas, tratamento e remédios para os pets da cidade. Pet doente por falta de cuidado é atendido aqui — a consulta pesa mais quanto maior foi o descuido. Também contrata veterinários pela Carteira de Trabalho." }
  ];
  NEW7.forEach(function(p){ if(!byName(p.name) && !byId(p.id)) PLACES.push(p); });
  /* Planta do Bicho Solto (a do bloco v34 foi descartada junto com o local) */
  if(typeof PLACE_PLANS !== "undefined" && !PLACE_PLANS["petshop-bicho-solto"]){
    PLACE_PLANS["petshop-bicho-solto"] = { sheet: "Folha EV-PET-01 · planta comercial conferida", rooms: [
      { name: "Salão de vendas", desc: "Prateleiras de ração, brinquedos e caminhas, com o aquário que nunca tem o mesmo número de peixes duas contagens seguidas.", objects: [ { label: "papagaio da loja", kind: "Relato", title: "O papagaio do Bicho Solto", body: "O papagaio da loja repete preços e promoções. Às sextas, perto do fechamento, repete também uma sequência de números que nenhum funcionário ensinou." } ] },
      { name: "Sala de banho e tosa", desc: "Banheiras, secadores e o cheiro bom de shampoo de aveia.", objects: [] }
    ] };
  }
  /* Pergaminho de RPG sobre a arte final: fundo em gradiente de pergaminho,
     manchas de idade e moldura ornamentada dupla em marrom e dourado. */
  if(typeof buildMapSVG === "function"){
    var _bms37 = buildMapSVG;
    buildMapSVG = function(){
      var svg = _bms37();
      svg = svg.replace('fill="#eadfc2"', 'fill="url(#v37parch)"').replace('fill="#e9ebdd"', 'fill="url(#v37parch)"');
      var defs = '<defs><radialGradient id="v37parch" cx="50%" cy="42%" r="80%"><stop offset="0%" stop-color="#f2e5bd"/><stop offset="55%" stop-color="#ead9ab"/><stop offset="100%" stop-color="#d8bf88"/></radialGradient></defs>';
      svg = svg.replace(/<svg[^>]*>/, "$&" + defs);
      var ex = "";
      ex += '<g fill="#b98d4f" pointer-events="none"><ellipse cx="240" cy="180" rx="150" ry="60" opacity=".07"/><ellipse cx="1330" cy="980" rx="190" ry="70" opacity=".08"/><ellipse cx="820" cy="620" rx="120" ry="44" opacity=".05"/><ellipse cx="1480" cy="330" rx="90" ry="120" opacity=".06"/><ellipse cx="120" cy="880" rx="110" ry="52" opacity=".06"/></g>';
      ex += '<g fill="none" pointer-events="none"><rect x="9" y="9" width="1582" height="1102" stroke="#8a6d2f" stroke-width="5"/><rect x="21" y="21" width="1558" height="1078" stroke="#b9a06a" stroke-width="1.6"/><rect x="30" y="30" width="1540" height="1060" stroke="#8a6d2f" stroke-width="1" opacity=".55"/></g>';
      svg = svg.replace(/<\/svg>\s*$/, ex + "</svg>");
      return svg;
    };
  }
  function refreshMap37(){
    if(typeof buildMapArt === "function") buildMapArt();
    if(typeof renderMapChips === "function") renderMapChips();
    if(typeof renderMap === "function") renderMap();
  }
  refreshMap37();
  if(typeof navigateTo === "function"){
    var _nav37 = navigateTo;
    navigateTo = function(pageId){ _nav37(pageId); if(pageId === "map") refreshMap37(); };
  }
})();
