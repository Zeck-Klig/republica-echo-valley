var secretUnlocked = false;
var clickCounter = 0;
var currentAgent = null;
var secureTab = "files";
var readerReturnTab = "files";
var LOGIN_MAX_ATTEMPTS = 3;
var PERSONAL_MAX_ATTEMPTS = 2;
var loginAttemptsLeft = LOGIN_MAX_ATTEMPTS;
var personalAttemptsLeft = PERSONAL_MAX_ATTEMPTS;
var intruderActive = false;
var scrambleTimer = null;
var scrambledNodes = [];
var currentArticle = -1;
var articleOrigin = "news";
var newsCategory = "Todas";
var carouselIndex = 0;
var carouselTimer = null;
var mapCategory = "Todas";
var MAP_W = 1600, MAP_H = 1120;
var mapScale = 1, mapTX = 0, mapTY = 0, mapFitted = false;
var mapDragDist = 0, mapSuppressClickUntil = 0;
var selectedPlace = null;
var currentCitizen = null;
var citizenTab = "dados";

function esc(s){ var d=document.createElement("div"); d.textContent=(s==null?"":s); return d.innerHTML; }
function norm(s){ return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""); }

function updateLoginAttempts(){
  var el = document.getElementById("loginAttempts");
  if(!el) return;
  el.innerHTML = "Tentativas restantes: <strong>"+loginAttemptsLeft+"</strong>";
  el.classList.toggle("danger", loginAttemptsLeft <= 1);
}
function updatePersonalAttempts(){
  var el = document.getElementById("personalAttempts");
  if(!el) return;
  el.innerHTML = "Tentativas restantes: <strong>"+personalAttemptsLeft+"</strong>";
  el.classList.toggle("danger", personalAttemptsLeft <= 1);
}
function collectTextNodes(){
  scrambledNodes = [];
  var app = document.getElementById("app");
  if(!app) return;
  var walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT, null, false);
  var node;
  while((node = walker.nextNode())){
    var t = node.nodeValue;
    if(t && t.trim().length > 1 && node.parentNode && node.parentNode.tagName !== "SCRIPT" && node.parentNode.tagName !== "STYLE"){
      scrambledNodes.push({ node: node, original: t });
    }
  }
}
function scrambleStep(){
  var chars = "█▓▒░#@$%&!?/\\|<>+=~ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  scrambledNodes.forEach(function(item){
    var orig = item.original;
    var out = "";
    for(var i=0;i<orig.length;i++){
      if(orig[i]===" " || orig[i]==="\n" || orig[i]==="\t"){ out += orig[i]; }
      else { out += chars.charAt(Math.floor(Math.random()*chars.length)); }
    }
    item.node.nodeValue = out;
  });
}
function restoreScrambledTexts(){
  scrambledNodes.forEach(function(item){ item.node.nodeValue = item.original; });
  scrambledNodes = [];
}
function triggerIntruder(reason){
  if(intruderActive) return;
  intruderActive = true;
  currentAgent = null;
  secretUnlocked = false;
  clickCounter = 0;
  document.body.classList.add("intruder-active");
  var app = document.getElementById("app");
  var overlay = document.getElementById("intruderOverlay");
  var status = document.getElementById("intruderStatus");
  if(status) status.textContent = reason ? ("MOTIVO: "+reason+" · APAGANDO SESSÃO · ENCERRANDO SISTEMA") : "APAGANDO SESSÃO · PURGANDO ACESSO · ENCERRANDO SISTEMA";
  overlay.classList.remove("hidden");
  overlay.classList.remove("solid");
  crimsonIntruder();
  document.getElementById("restartBtn").classList.add("hidden");
  document.getElementById("restartSub").classList.add("hidden");
  collectTextNodes();
  if(app) app.classList.add("glitching");
  scrambleStep();
  scrambleTimer = setInterval(scrambleStep, 90);
  setTimeout(function(){ if(app) app.classList.add("dissolving"); }, 1100);
  setTimeout(function(){
    if(scrambleTimer){ clearInterval(scrambleTimer); scrambleTimer = null; }
    overlay.classList.add("solid");
    document.getElementById("restartBtn").classList.remove("hidden");
    document.getElementById("restartSub").classList.remove("hidden");
    var rb = document.getElementById("restartBtn");
    if(rb) rb.focus();
  }, 2700);
}
function restartSystem(){
  if(scrambleTimer){ clearInterval(scrambleTimer); scrambleTimer = null; }
  restoreScrambledTexts();
  intruderActive = false;
  currentAgent = null;
  secretUnlocked = false;
  clickCounter = 0;
  secureTab = "files";
  loginAttemptsLeft = LOGIN_MAX_ATTEMPTS;
  personalAttemptsLeft = PERSONAL_MAX_ATTEMPTS;
  document.body.classList.remove("intruder-active");
  var app = document.getElementById("app");
  if(app){ app.classList.remove("glitching"); app.classList.remove("dissolving"); }
  var overlay = document.getElementById("intruderOverlay");
  overlay.classList.add("hidden");
  overlay.classList.remove("solid");
  hideCrimsonEye();
  document.getElementById("restrictedNavBtn").classList.add("hidden");
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
  document.getElementById("loginError").classList.add("hidden");
  document.getElementById("personalCodeInput").value = "";
  document.getElementById("personalError").classList.add("hidden");
  document.getElementById("personalUnlocked").classList.add("hidden");
  document.getElementById("personalLocked").classList.remove("hidden");
  document.getElementById("documentReader").classList.add("hidden");
  document.getElementById("documentsView").classList.remove("hidden");
  document.getElementById("modelsView").classList.add("hidden");
  var _av=document.getElementById("agentsView"); if(_av) _av.classList.add("hidden");
  var _sv=document.getElementById("strangeView"); if(_sv) _sv.classList.add("hidden");
  var _ev2=document.getElementById("enigmasView"); if(_ev2) _ev2.classList.add("hidden");
  var _rv2=document.getElementById("reportView"); if(_rv2) _rv2.classList.add("hidden");
  var _tv2=document.getElementById("teamView"); if(_tv2) _tv2.classList.add("hidden");
  var _wv2=document.getElementById("whogereView"); if(_wv2) _wv2.classList.add("hidden");
  var _ov2=document.getElementById("originView"); if(_ov2) _ov2.classList.add("hidden");
  var _rz2=document.getElementById("ressuscitadorView"); if(_rz2) _rz2.classList.add("hidden");
  var _dv2=document.getElementById("downloadsView"); if(_dv2) _dv2.classList.add("hidden");
  setSecureTabUI("files");
  updateLoginAttempts();
  updatePersonalAttempts();
  navigateTo("home");
}

function navigateTo(pageId){
  if(intruderActive) return;
  if(pageId === "restricted" && currentAgent){ pageId = "secure"; }
  if(pageId === "secure" && !currentAgent){ pageId = "restricted"; }
  if(pageId === "citizen" && currentCitizen){ pageId = "citizen-panel"; }
  if(pageId === "citizen-panel" && !currentCitizen){ pageId = "citizen"; }
  document.querySelectorAll(".page").forEach(function(p){ p.classList.add("hidden"); });
  document.querySelectorAll("nav button").forEach(function(b){ b.classList.remove("active"); });
  var target = document.getElementById("page-"+pageId);
  if(target) target.classList.remove("hidden");
  if(pageId === "map"){ requestAnimationFrame(function(){ fitMap(); }); }
  var navKey = pageId;
  if(pageId === "article") navKey = (articleOrigin === "home") ? "home" : "news";
  if(pageId === "service") navKey = "services";
  if(pageId === "campaign") navKey = "home";
  if(pageId === "citizen-panel") navKey = "citizen";
  var navBtn = document.querySelector('nav button[data-page="'+navKey+'"]');
  if(navBtn) navBtn.classList.add("active");
  var pcl = document.getElementById("portalCurrentLabel");
  if(pcl) pcl.textContent = navBtn ? navBtn.textContent.trim() : navKey;
  var isSecure = (pageId === "secure");
  document.getElementById("siteHeader").classList.toggle("hidden", isSecure);
  document.getElementById("siteFooter").classList.toggle("hidden", isSecure);
  document.getElementById("secureTopbar").classList.toggle("hidden", !isSecure);
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

/* ---------- Notícias ---------- */
function newsCardHTML(n, idx){
  return '<button type="button" class="news-card" data-news-idx="'+idx+'"><small>'+esc(n.date)+' · '+esc(n.category)+'</small><h3>'+esc(n.title)+'</h3><p>'+esc(n.excerpt)+'</p><span class="read">Ler notícia completa →</span></button>';
}
function bindNewsCards(root){
  if(!root) return;
  root.querySelectorAll("[data-news-idx]").forEach(function(b){
    b.addEventListener("click", function(){ openArticle(parseInt(b.getAttribute("data-news-idx"), 10)); });
  });
}
function renderHomeNews(){
  var grid = document.getElementById("homeNewsGrid");
  grid.innerHTML = NEWS.slice(0,3).map(function(n,i){ return newsCardHTML(n,i); }).join("");
  bindNewsCards(grid);
}
function newsCategories(){
  var cats = ["Todas"];
  NEWS.forEach(function(n){ if(cats.indexOf(n.category) < 0) cats.push(n.category); });
  return cats;
}
function renderNewsFilters(){
  var sel = document.getElementById("newsCatSelect");
  sel.innerHTML = newsCategories().map(function(c){ return '<option value="'+esc(c)+'"'+(c===newsCategory?' selected':'')+'>'+(c==="Todas"?"Todas as categorias":esc(c))+'</option>'; }).join("");
  var chips = document.getElementById("newsChips");
  chips.innerHTML = newsCategories().map(function(c){
    return '<button type="button" class="'+(c===newsCategory?"active":"")+'" data-news-cat="'+esc(c)+'">'+esc(c)+'</button>';
  }).join("");
  chips.querySelectorAll("[data-news-cat]").forEach(function(b){
    b.addEventListener("click", function(){ setNewsCategory(b.getAttribute("data-news-cat")); });
  });
}
function setNewsCategory(c){
  newsCategory = c;
  renderNewsFilters();
  renderFullNews();
}
function renderFullNews(){
  var q = norm(document.getElementById("newsSearch").value);
  var html = "", count = 0;
  NEWS.forEach(function(n, i){
    if(newsCategory !== "Todas" && n.category !== newsCategory) return;
    if(q && norm(n.title).indexOf(q) < 0) return;
    html += newsCardHTML(n, i);
    count++;
  });
  var grid = document.getElementById("fullNewsGrid");
  grid.innerHTML = html;
  bindNewsCards(grid);
  document.getElementById("newsEmpty").classList.toggle("hidden", count > 0);
}
function openArticle(idx){
  currentArticle = idx;
  var n = NEWS[idx];
  if(!n) return;
  var onNewsPage = !document.getElementById("page-news").classList.contains("hidden");
  var onHomePage = !document.getElementById("page-home").classList.contains("hidden");
  if(onNewsPage) articleOrigin = "news";
  else if(onHomePage) articleOrigin = "home";
  document.getElementById("articleBack").textContent = articleOrigin === "home" ? "← Voltar ao início" : "← Voltar às notícias";
  document.getElementById("artCategory").textContent = n.category;
  document.getElementById("artTitle").textContent = n.title;
  document.getElementById("artMeta").textContent = "Publicado em " + n.date + " · Secretaria de Comunicação — Governo de Echo Valley";
  document.getElementById("artBody").innerHTML = n.body.map(function(p){ return "<p>"+esc(p)+"</p>"; }).join("") + (n.hiddenPhrase ? '<p class="article-hidden-phrase">'+esc(n.hiddenPhrase)+"</p>" : "");
  var prev = document.getElementById("artPrev"), next = document.getElementById("artNext");
  if(idx > 0){ prev.disabled = false; prev.querySelector("strong").textContent = NEWS[idx-1].title; prev.onclick = function(){ openArticle(idx-1); }; }
  else { prev.disabled = true; prev.querySelector("strong").textContent = "—"; prev.onclick = null; }
  if(idx < NEWS.length - 1){ next.disabled = false; next.querySelector("strong").textContent = NEWS[idx+1].title; next.onclick = function(){ openArticle(idx+1); }; }
  else { next.disabled = true; next.querySelector("strong").textContent = "—"; next.onclick = null; }
  navigateTo("article");
}

/* ---------- Campanhas / carrossel ---------- */
var carouselBuilt = false;
var carouselPause = { hover: false, focus: false, touch: false };
var carouselTouchResumeTimer = null;
function buildCarousel(){
  var c = document.getElementById("carousel");
  if(!c || carouselBuilt) return;
  var slides = CAMPAIGNS.map(function(cp, i){
    return '<button type="button" class="slide'+(i===carouselIndex?" active":"")+'" style="background:linear-gradient(118deg,'+cp.color+' 52%,#0a1a12)" data-campaign="'+cp.id+'" aria-label="Campanha: '+esc(cp.title)+'" aria-hidden="'+(i===carouselIndex?"false":"true")+'" tabindex="'+(i===carouselIndex?"0":"-1")+'"><span class="tag">'+esc(cp.tag.toUpperCase())+'</span><h3>'+esc(cp.title)+'</h3><p>'+esc(cp.short)+'</p><span class="cta">Saiba mais \u2192</span></button>';
  }).join("");
  var dots = CAMPAIGNS.map(function(cp, i){
    return '<button type="button" aria-label="Campanha '+(i+1)+'" class="'+(i===carouselIndex?"active":"")+'" data-go="'+i+'"></button>';
  }).join("");
  c.innerHTML = slides + '<button type="button" class="car-nav car-prev" aria-label="Campanha anterior" data-step="-1">\u2039</button><button type="button" class="car-nav car-next" aria-label="Pr\u00f3xima campanha" data-step="1">\u203a</button><div class="car-dots">'+dots+'</div>';
  carouselBuilt = true;
}
function updateCarouselUI(){
  var c = document.getElementById("carousel");
  if(!c) return;
  c.querySelectorAll(".slide").forEach(function(s, i){
    var on = (i === carouselIndex);
    s.classList.toggle("active", on);
    s.setAttribute("aria-hidden", on ? "false" : "true");
    s.tabIndex = on ? 0 : -1;
  });
  c.querySelectorAll(".car-dots [data-go]").forEach(function(d, i){
    d.classList.toggle("active", i === carouselIndex);
  });
}
function carouselIsPaused(){ return carouselPause.hover || carouselPause.focus || carouselPause.touch; }
function startCarouselTimer(){
  if(carouselTimer) clearInterval(carouselTimer);
  carouselTimer = setInterval(function(){
    if(intruderActive) return;
    if(document.hidden) return;
    if(carouselIsPaused()) return;
    if(document.getElementById("page-home").classList.contains("hidden")) return;
    carouselIndex = (carouselIndex + 1) % CAMPAIGNS.length;
    updateCarouselUI();
  }, 7000);
}
function restartCarouselTimer(){ startCarouselTimer(); }
function goSlide(i){
  carouselIndex = (i + CAMPAIGNS.length) % CAMPAIGNS.length;
  updateCarouselUI();
  startCarouselTimer();
}
function stepSlide(d){ goSlide(carouselIndex + d); }
function openCampaign(id){
  var cp = null;
  CAMPAIGNS.forEach(function(x){ if(x.id === id) cp = x; });
  if(!cp) return;
  document.getElementById("campTag").textContent = cp.tag;
  document.getElementById("campTitle").textContent = cp.title;
  document.getElementById("campMeta").textContent = cp.period + " · Prefeitura de Echo Valley";
  document.getElementById("campBody").innerHTML = cp.body.map(function(p){ return "<p>"+esc(p)+"</p>"; }).join("");
  navigateTo("campaign");
}

/* ---------- Serviços municipais ---------- */
function svcCardHTML(s){
  return '<button type="button" class="svc-card" data-service="'+s.id+'"><span class="ic" aria-hidden="true">'+esc(s.icon)+'</span><h3>'+esc(s.title)+'</h3><p>'+esc(s.desc)+'</p></button>';
}
function renderServices(){
  var html = SERVICES.map(svcCardHTML).join("");
  document.getElementById("fullSvcGrid").innerHTML = html;
  document.getElementById("homeSvcGrid").innerHTML = SERVICES.slice(0,6).map(svcCardHTML).join("");
}
function openService(id){
  var s = null;
  SERVICES.forEach(function(x){ if(x.id === id) s = x; });
  if(!s) return;
  document.getElementById("svcTitle").textContent = s.title;
  document.getElementById("svcIntro").textContent = s.intro;
  var main = "";
  s.sections.forEach(function(sec){
    main += "<h2>"+esc(sec.h)+"</h2>";
    if(sec.text) main += "<p>"+esc(sec.text)+"</p>";
    if(sec.steps) main += "<ol>"+sec.steps.map(function(st){ return "<li>"+esc(st)+"</li>"; }).join("")+"</ol>";
    if(sec.list) main += "<ul>"+sec.list.map(function(st){ return "<li>"+esc(st)+"</li>"; }).join("")+"</ul>";
  });
  document.getElementById("svcMain").innerHTML = main;
  document.getElementById("svcSide").innerHTML = "<h3>Informações e contatos</h3>" + s.side.map(function(kv){ return "<p><strong>"+esc(kv.k)+":</strong><br />"+esc(kv.v)+"</p>"; }).join("");
  navigateTo("service");
}

/* ---------- Mapa da cidade ---------- */
function mapCategories(){
  var cats = ["Todas"];
  PLACES.forEach(function(p){ if(cats.indexOf(p.cat) < 0) cats.push(p.cat); });
  return cats;
}
function renderMapChips(){
  var chips = document.getElementById("mapChips");
  chips.innerHTML = mapCategories().map(function(c){
    return '<button type="button" class="'+(c===mapCategory?"active":"")+'" data-map-cat="'+esc(c)+'">'+esc(c)+'</button>';
  }).join("");
  chips.querySelectorAll("[data-map-cat]").forEach(function(b){
    b.addEventListener("click", function(){ setMapCategory(b.getAttribute("data-map-cat")); });
  });
}
function setMapCategory(c){ mapCategory = c; renderMapChips(); renderMap(); }
function placeMatches(p){
  var q = norm(document.getElementById("mapSearch").value);
  if(mapCategory !== "Todas" && p.cat !== mapCategory) return false;
  if(q && norm(p.name).indexOf(q) < 0) return false;
  return true;
}
function seededRand(seed){ var s = seed % 2147483647; if(s <= 0) s += 2147483646; return function(){ s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
function buildMapSVG(){
  var rnd = seededRand(41709);
  var s = "";
  s += '<rect x="0" y="0" width="1600" height="1120" fill="#e9ebdd"/>';
  for(var i=0;i<26;i++){ var px=(rnd()*1500)|0, py=(rnd()*980)|0, pr=40+rnd()*130; s += '<circle cx="'+px+'" cy="'+py+'" r="'+pr.toFixed(0)+'" fill="'+(i%2 ? "#e1e5d0" : "#eef0e1")+'" opacity="0.55"/>'; }
  s += '<g stroke="#ffffff" stroke-width="1" opacity="0.35" stroke-dasharray="2 7">';
  for(var gx=200; gx<1600; gx+=200){ s += '<line x1="'+gx+'" y1="0" x2="'+gx+'" y2="1120"/>'; }
  for(var gy=200; gy<1120; gy+=200){ s += '<line x1="0" y1="'+gy+'" x2="1600" y2="'+gy+'"/>'; }
  s += '</g>';
  s += '<g fill="none" stroke="#c6cdb0" stroke-width="2" opacity="0.85">';
  for(var c=0;c<6;c++){ s += '<path d="M'+(1150+c*38)+','+(56+c*12)+' q 190 '+(58+c*24)+' 340 '+(4+c*16)+' q 120 '+(24+c*10)+' 180 '+(66+c*20)+'"/>'; }
  s += '</g>';
  var xs=[70,300,560,830,1100,1340], xe=[250,510,780,1050,1290,1530];
  var ys=[70,300,540,760], ye=[250,490,710,930];
  var fills=["#ddd8c6","#e3ddcb","#d8d2bd","#e6e0cd"];
  for(var bi=0; bi<xs.length; bi++){ for(var bj=0; bj<ys.length; bj++){
    if(bi===0 && bj===0) continue;
    if(bi===2 && bj===1) continue;
    var bx=xs[bi]+15, by=ys[bj]+15, bw=(xe[bi]-xs[bi])-30, bh=(ye[bj]-ys[bj])-30;
    s += '<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bh+'" rx="6" fill="'+fills[(bi+bj)%4]+'" stroke="#cfc9b2" stroke-width="1.5"/>';
    for(var cx2=0; cx2<3; cx2++){ for(var cy2=0; cy2<2; cy2++){
      if(rnd()<0.18) continue;
      var bw2=bw/3-16, bh2=bh/2-16;
      var x2=bx+9+cx2*(bw/3)+rnd()*4, y2=by+9+cy2*(bh/2)+rnd()*4;
      s += '<rect x="'+x2.toFixed(0)+'" y="'+y2.toFixed(0)+'" width="'+bw2.toFixed(0)+'" height="'+bh2.toFixed(0)+'" rx="3" fill="#cec8b0" opacity="0.85" stroke="#bdb59a" stroke-width="1"/>';
    }}
  }}
  s += '<rect x="60" y="60" width="450" height="420" rx="26" fill="#b9d3a4"/>';
  s += '<path d="M92,442 C180,300 240,332 300,212 C340,132 420,122 468,92" fill="none" stroke="#a2c289" stroke-width="17" stroke-linecap="round"/>';
  for(var t=0;t<46;t++){ var tx=82+rnd()*406, ty=82+rnd()*376, tr=9+rnd()*13; s += '<circle cx="'+tx.toFixed(0)+'" cy="'+ty.toFixed(0)+'" r="'+tr.toFixed(0)+'" fill="'+(t%3 ? "#8fbc7d" : "#7cae6a")+'" opacity="0.9"/>'; }
  s += '<path d="M100,64 q 11 24 0 48 q -9 -22 0 -48" fill="#9fc6dd" opacity="0.9"/>';
  s += '<text x="98" y="116" font-size="25" fill="#2f6131" font-weight="700">Parque Echo Valley</text>';
  s += '<rect x="700" y="330" width="250" height="230" rx="14" fill="#e7dcbc"/>';
  s += '<path d="M700,445 H950 M825,330 V560" stroke="#d8c9a0" stroke-width="15"/>';
  s += '<circle cx="825" cy="445" r="34" fill="#e2d5ae"/><circle cx="825" cy="445" r="17" fill="#9fc6dd"/>';
  s += '<text x="722" y="370" font-size="23" fill="#6d5c22" font-weight="700">Pra\u00e7a Central</text>';
  s += '<path d="M0,972 C240,928 430,1006 700,972 C980,938 1190,900 1600,958 L1600,1120 L0,1120 Z" fill="#a9cde6"/>';
  s += '<path d="M0,972 C240,928 430,1006 700,972 C980,938 1190,900 1600,958" fill="none" stroke="#8fb9d8" stroke-width="5"/>';
  s += '<text x="1170" y="1064" font-size="26" fill="#2c5f86" font-style="italic">Rio Echo</text>';
  [695,1215].forEach(function(bxp){ s += '<g><rect x="'+(bxp-17)+'" y="918" width="34" height="140" rx="4" fill="#e8e2d2" stroke="#b9ac8d" stroke-width="2"/><line x1="'+bxp+'" y1="924" x2="'+bxp+'" y2="1052" stroke="#b9ac8d" stroke-width="2.5" stroke-dasharray="9 8"/></g>'; });
  var vMinor=[275,805,1315], vAve=[535,1075], hMinor=[275,735], hAve=[515,905];
  function street(x1,y1,x2,y2,w){ return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#ffffff" stroke-width="'+w+'" stroke-linecap="round"/>'; }
  function casing(x1,y1,x2,y2,w){ return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#d8d2ba" stroke-width="'+w+'" stroke-linecap="round"/>'; }
  var g1="", g2="", g3="";
  vMinor.forEach(function(x){ var y2 = (x===1315) ? 735 : 985; g1 += casing(x,36,x,y2,22); g2 += street(x,36,x,y2,15); });
  vAve.forEach(function(x){ g1 += casing(x,30,x,1000,34); g2 += street(x,30,x,1000,26); g3 += '<line x1="'+x+'" y1="40" x2="'+x+'" y2="990" stroke="#c9cfb8" stroke-width="2.5" stroke-dasharray="14 12"/>'; });
  hMinor.forEach(function(y){ g1 += casing(36,y,1564,y,22); g2 += street(36,y,1564,y,15); });
  hAve.forEach(function(y){ g1 += casing(30,y,1570,y,34); g2 += street(30,y,1570,y,26); g3 += '<line x1="40" y1="'+y+'" x2="1560" y2="'+y+'" stroke="#c9cfb8" stroke-width="2.5" stroke-dasharray="14 12"/>'; });
  g1 += casing(1315,620,1462,620,20); g2 += street(1315,620,1462,620,13);
  s += g1 + g2 + g3;
  s += '<circle cx="1474" cy="620" r="17" fill="#ffffff" stroke="#d8d2ba" stroke-width="5"/>';
  s += '<g font-size="19" fill="#5a6a58" font-weight="600">';
  s += '<text x="550" y="330" transform="rotate(90 550 330)">Av. Central</text>';
  s += '<text x="1090" y="330" transform="rotate(90 1090 330)">Av. Norte</text>';
  s += '<text x="290" y="140" transform="rotate(90 290 140)">Rua do Parque</text>';
  s += '<text x="70" y="503">Av. das Palmeiras</text>';
  s += '<text x="70" y="724">Rua do Com\u00e9rcio</text>';
  s += '<text x="70" y="893">Av. Beira-Rio</text>';
  s += '<text x="1332" y="606" font-size="14">Rua Sem Sa\u00edda</text>';
  s += '</g>';
  s += '<g transform="rotate(-4 1522 86)" data-egg="compass" style="cursor:pointer"><circle cx="1522" cy="86" r="30" fill="rgba(251,250,245,.92)" stroke="#b4bda6" stroke-width="2"/><path d="M1522,64 L1529,90 L1522,84 L1515,90 Z" fill="#41503f"/><text x="1522" y="109" font-size="13" text-anchor="middle" fill="#41503f" font-weight="700">N</text></g>';
  /* Legenda + escala gráfica (placa cartográfica) */
  s += '<g><rect x="28" y="978" width="318" height="124" rx="8" fill="rgba(251,250,245,.95)" stroke="#b4bda6" stroke-width="2"/>'
    + '<text x="46" y="1004" font-size="15" fill="#41503f" font-weight="700" letter-spacing="2">LEGENDA</text>'
    + '<rect x="46" y="1014" width="26" height="14" fill="#b9d3a4" stroke="#8fbc7d" stroke-width="1"/><text x="80" y="1026" font-size="14" fill="#41503f">Parque</text>'
    + '<rect x="46" y="1036" width="26" height="14" fill="#a9cde6" stroke="#8fb9d8" stroke-width="1"/><text x="80" y="1048" font-size="14" fill="#41503f">Rio</text>'
    + '<rect x="46" y="1058" width="26" height="14" fill="#e7dcbc" stroke="#d8c9a0" stroke-width="1"/><text x="80" y="1070" font-size="14" fill="#41503f">Pra\u00e7a</text>'
    + '<rect x="196" y="1014" width="26" height="14" fill="#ddd8c6" stroke="#bdb59a" stroke-width="1"/><text x="230" y="1026" font-size="14" fill="#41503f">Quadras</text>'
    + '<line x1="196" y1="1043" x2="222" y2="1043" stroke="#d8d2ba" stroke-width="7"/><line x1="196" y1="1043" x2="222" y2="1043" stroke="#ffffff" stroke-width="4"/><text x="230" y="1048" font-size="14" fill="#41503f">Avenida</text>'
    + '<line x1="196" y1="1065" x2="222" y2="1065" stroke="#d8d2ba" stroke-width="4"/><line x1="196" y1="1065" x2="222" y2="1065" stroke="#ffffff" stroke-width="2.5"/><text x="230" y="1070" font-size="14" fill="#41503f">Rua</text>'
    + '<rect x="196" y="1080" width="50" height="7" fill="#41503f"/><rect x="246" y="1080" width="50" height="7" fill="rgba(251,250,245,.95)" stroke="#41503f" stroke-width="1"/>'
    + '<text x="196" y="1098" font-size="12" fill="#41503f">0</text><text x="238" y="1098" font-size="12" fill="#41503f">100</text><text x="282" y="1098" font-size="12" fill="#41503f">200 m</text>'
    + '</g>';
  /* Moldura cartográfica */
  s += '<rect x="6" y="6" width="1588" height="1108" fill="none" stroke="#8a927c" stroke-width="3"/><rect x="16" y="16" width="1568" height="1088" fill="none" stroke="#b4bda6" stroke-width="1.5"/>';
  return '<svg width="1600" height="1120" viewBox="0 0 1600 1120" role="img" aria-label="Mapa de Echo Valley">' + s + '</svg>';
}
function buildMapArt(){
  var el = document.getElementById("mapArt");
  if(el) el.innerHTML = buildMapSVG();
}
function clampMap(){
  var vp = document.getElementById("mapViewport");
  if(!vp || !vp.clientWidth) return;
  var w = MAP_W * mapScale, h = MAP_H * mapScale;
  if(w <= vp.clientWidth){ mapTX = (vp.clientWidth - w) / 2; }
  else { mapTX = Math.max(vp.clientWidth - w, Math.min(0, mapTX)); }
  if(h <= vp.clientHeight){ mapTY = (vp.clientHeight - h) / 2; }
  else { mapTY = Math.max(vp.clientHeight - h, Math.min(0, mapTY)); }
}
function applyMapTransform(){
  var world = document.getElementById("mapWorld");
  if(!world) return;
  clampMap();
  world.style.transform = "translate(" + mapTX + "px," + mapTY + "px) scale(" + mapScale + ")";
  world.style.setProperty("--pin-inv", String(1 / mapScale));
  var sc = document.getElementById("mapScaleVal");
  if(sc) sc.textContent = Math.round(mapScale * 100) + "%";
}
function fitMap(){
  var vp = document.getElementById("mapViewport");
  if(!vp || !vp.clientWidth) return;
  mapScale = Math.max(vp.clientWidth / MAP_W, vp.clientHeight / MAP_H);
  mapTX = (vp.clientWidth - MAP_W * mapScale) / 2;
  mapTY = (vp.clientHeight - MAP_H * mapScale) / 2;
  mapFitted = true;
  applyMapTransform();
}
function zoomMap(factor, cx, cy){
  var vp = document.getElementById("mapViewport");
  if(!vp) return;
  if(cx == null){ cx = vp.clientWidth / 2; cy = vp.clientHeight / 2; }
  var k0 = mapScale;
  var k1 = Math.min(2.6, Math.max(0.3, k0 * factor));
  var wx = (cx - mapTX) / k0, wy = (cy - mapTY) / k0;
  mapScale = k1;
  mapTX = cx - wx * k1;
  mapTY = cy - wy * k1;
  applyMapTransform();
}
function centerMapOn(p){
  var vp = document.getElementById("mapViewport");
  if(!vp || !vp.clientWidth) return;
  var k = Math.max(mapScale, 0.8);
  mapScale = k;
  mapTX = vp.clientWidth / 2 - (p.x / 100 * MAP_W) * k;
  mapTY = vp.clientHeight / 2 - (p.y / 100 * MAP_H) * k;
  applyMapTransform();
}
function initMapPanZoom(){
  var vp = document.getElementById("mapViewport");
  if(!vp) return;
  var pointers = {};
  var lastPinch = 0;
  vp.addEventListener("pointerdown", function(e){
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    mapDragDist = 0;
    vp.classList.add("dragging");
  });
  window.addEventListener("pointermove", function(e){
    var p = pointers[e.pointerId];
    if(!p) return;
    var dx = e.clientX - p.x, dy = e.clientY - p.y;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    mapDragDist += Math.abs(dx) + Math.abs(dy);
    var ids = Object.keys(pointers);
    if(ids.length === 2){
      var otherId = ids[0] === String(e.pointerId) ? ids[1] : ids[0];
      var o = pointers[otherId];
      var d = Math.hypot(e.clientX - o.x, e.clientY - o.y);
      if(lastPinch > 0){
        var rect = vp.getBoundingClientRect();
        zoomMap(d / lastPinch, (e.clientX + o.x) / 2 - rect.left, (e.clientY + o.y) / 2 - rect.top);
      }
      lastPinch = d;
      return;
    }
    mapTX += dx; mapTY += dy;
    applyMapTransform();
  });
  function endPointer(e){
    if(!pointers[e.pointerId]) return;
    delete pointers[e.pointerId];
    if(Object.keys(pointers).length < 2) lastPinch = 0;
    if(Object.keys(pointers).length === 0){
      vp.classList.remove("dragging");
      if(mapDragDist > 6) mapSuppressClickUntil = Date.now() + 150;
    }
  }
  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);
  vp.addEventListener("wheel", function(e){
    e.preventDefault();
    var rect = vp.getBoundingClientRect();
    zoomMap(e.deltaY < 0 ? 1.13 : 0.885, e.clientX - rect.left, e.clientY - rect.top);
  }, { passive: false });
  document.getElementById("mapZoomIn").addEventListener("click", function(){ zoomMap(1.35); });
  document.getElementById("mapZoomOut").addEventListener("click", function(){ zoomMap(1 / 1.35); });
  document.getElementById("mapReset").addEventListener("click", function(){ fitMap(); });
  window.addEventListener("resize", function(){ if(mapFitted) applyMapTransform(); });
}
function renderMap(){
  var layer = document.getElementById("mapPins");
  if(!layer) return;
  layer.innerHTML = "";
  var listHtml = "", count = 0, pinCount = 0, officialTotal = 0;
  PLACES.forEach(function(p){ if(!p.anomaly) officialTotal++; });
  PLACES.forEach(function(p){
    if(!placeMatches(p)) return;
    pinCount++;
    var pin = document.createElement("button");
    pin.type = "button";
    pin.className = "pin" + (selectedPlace === p.id ? " sel" : "");
    pin.setAttribute("data-cat", p.cat);
    pin.style.left = p.x + "%";
    pin.style.top = p.y + "%";
    pin.textContent = p.icon;
    pin.setAttribute("aria-label", p.name);
    pin.title = p.name;
    pin.addEventListener("click", function(){ if(Date.now() < mapSuppressClickUntil) return; selectPlace(p.id); });
    layer.appendChild(pin);
    if(p.anomaly) return;
    count++;
    listHtml += '<button type="button" class="place-item'+(selectedPlace === p.id ? " sel" : "")+'" data-place="'+p.id+'"><h4>'+esc(p.name)+'</h4><p><span class="chip">'+esc(p.cat)+'</span> \u00b7 '+esc(p.address)+'</p></button>';
  });
  var list = document.getElementById("placeList");
  list.innerHTML = listHtml;
  list.querySelectorAll("[data-place]").forEach(function(b){
    b.addEventListener("click", function(){ selectPlace(b.getAttribute("data-place")); });
  });
  document.getElementById("mapEmpty").classList.toggle("hidden", pinCount > 0);
  var mc = document.getElementById("mapCount");
  if(mc) mc.textContent = count + (count === 1 ? " local exibido" : " locais exibidos") + " \u00b7 " + officialTotal + " pontos no mapa oficial";
}
function selectPlace(id){
  selectedPlace = id;
  var p = null;
  PLACES.forEach(function(x){ if(x.id === id) p = x; });
  var panel = document.getElementById("placePanel");
  if(!p){ panel.classList.add("hidden"); renderMap(); return; }
  panel.innerHTML = '<span class="chip">'+esc(p.cat)+'</span><h2>'+esc(p.name)+'</h2><p>'+esc(p.desc)+'</p><div class="place-meta"><span><strong>Endereço:</strong> '+esc(p.address)+'</span><span><strong>Horário:</strong> '+esc(p.hours)+'</span></div>';
  panel.classList.remove("hidden");
  centerMapOn(p);
  renderMap();
}

/* ---------- Acordeões ---------- */
function renderAccordion(containerId, sections){
  var el = document.getElementById(containerId);
  if(!el) return;
  el.innerHTML = sections.map(function(sec, index){
    var items = sec.details.map(function(d){ return "<li>"+esc(d)+"</li>"; }).join("");
    return '<div class="accordion-item"><button type="button" class="accordion-header" aria-expanded="false" data-acc="'+containerId+'-'+index+'"><span class="arrow-icon">›</span><span>'+esc(sec.title)+'</span></button><div class="accordion-content" id="acc-'+containerId+'-'+index+'"><div class="accordion-inner"><p>'+esc(sec.description)+'</p><h4>'+esc(sec.subheading)+'</h4><ul>'+items+'</ul></div></div></div>';
  }).join("");
  el.querySelectorAll(".accordion-header").forEach(function(btn){
    btn.addEventListener("click", function(){
      var key = btn.getAttribute("data-acc");
      var content = document.getElementById("acc-"+key);
      var arrow = btn.querySelector(".arrow-icon");
      var isOpen = content.classList.contains("show");
      el.querySelectorAll(".accordion-content").forEach(function(c){ c.classList.remove("show"); });
      el.querySelectorAll(".arrow-icon").forEach(function(a){ a.classList.remove("rotated"); });
      el.querySelectorAll(".accordion-header").forEach(function(b){ b.setAttribute("aria-expanded","false"); });
      if(!isOpen){ content.classList.add("show"); arrow.classList.add("rotated"); btn.setAttribute("aria-expanded","true"); }
    });
  });
}

/* ---------- Área do Cidadão (moradores — sessão separada dos agentes) ---------- */
var CITIZENS = [
  { username: "maria.silva", password: "REMOVIDO", name: "Maria Helena Silva", age: 42, cpf: "123.456.789-00", birth: "14/03/1984", phone: "(00) 91234-1420", email: "maria.silva@echovalley.gov",
    address: { street: "Rua das Palmeiras", number: "142", district: "Centro", cep: "77000-142" },
    house: { area: 98, bedrooms: 3, bathrooms: 1, extras: ["Quintal"] },
    bills: [
      { type: "IPTU 2026", account: "Inscrição municipal 0142", amount: "R$ 412,00", due: "—", status: "pago" },
      { type: "Água", account: "0042-142", amount: "R$ 68,90", due: "10/12/2026", status: "pendente" },
      { type: "Energia", account: "8812-142", amount: "R$ 154,30", due: "15/12/2026", status: "pendente" }
    ],
    documents: [
      { name: "Carteira de Identidade (RG)", detail: "RG EV-142.001 · expedida pela Secretaria de Identificação de Echo Valley", status: "Válido" },
      { name: "CPF", detail: "123.456.789-00 · situação regular", status: "Regular" },
      { name: "Comprovante de residência", detail: "Rua das Palmeiras, 142 — Centro · conta de água 0042-142", status: "Atualizado em 2026" },
      { name: "Título de Eleitor", detail: "Zona 014 · Seção 142 · domicílio eleitoral em Echo Valley", status: "Quite" },
      { name: "Escritura do imóvel", detail: "Imóvel inscrito sob a matrícula 0142 do Cartório de Registro Civil", status: "Registrado" }
    ],
    family: [ { who: "Esposo", name: "Antônio Silva" }, { who: "Filha", name: "Júlia Silva", note: "12 anos" } ],
    vehicle: { type: "Bicicleta", detail: "Sem placa · uso urbano em Echo Valley" } },
  { username: "joao.pereira", password: "eco1234", name: "João Pereira dos Santos", age: 35, cpf: "987.654.321-00", birth: "22/07/1991", phone: "(00) 98765-0087", email: "joao.pereira@echovalley.gov",
    address: { street: "Avenida do Eco", number: "87", district: "Jardim das Palmeiras", cep: "77000-087" },
    house: { area: 76, bedrooms: 2, bathrooms: 1, extras: [] },
    bills: [
      { type: "IPTU 2026", account: "Inscrição municipal 0087", amount: "R$ 298,00", due: "—", status: "pago" },
      { type: "Água", account: "0042-087", amount: "R$ 54,20", due: "—", status: "pago" },
      { type: "Energia", account: "8812-087", amount: "R$ 121,10", due: "15/12/2026", status: "pendente" }
    ],
    documents: [
      { name: "Carteira de Identidade (RG)", detail: "RG EV-087.002 · expedida pela Secretaria de Identificação de Echo Valley", status: "Válido" },
      { name: "CPF", detail: "987.654.321-00 · situação regular", status: "Regular" },
      { name: "Comprovante de residência", detail: "Avenida do Eco, 87 — Jardim das Palmeiras · conta de água 0042-087", status: "Atualizado em 2026" },
      { name: "CNH — categoria A", detail: "Habilitação para motocicleta · válida", status: "Válida" },
      { name: "Título de Eleitor", detail: "Zona 014 · Seção 087 · domicílio eleitoral em Echo Valley", status: "Quite" }
    ],
    family: [ { who: "Esposa", name: "Carla Pereira" } ],
    vehicle: { type: "Moto Eco 125", detail: "Placa ECV-0087" } },
  { username: "ana.costa", password: "REMOVIDO", name: "Ana Costa Ribeiro", age: 28, cpf: "456.789.123-00", birth: "09/05/1998", phone: "(00) 93456-0033", email: "ana.costa@echovalley.gov",
    address: { street: "Rua da Fonte", number: "33", district: "Vila Santa Cecília", cep: "77000-033" },
    house: { area: 64, bedrooms: 2, bathrooms: 1, extras: ["Pequeno quintal"] },
    bills: [
      { type: "IPTU 2026", account: "Inscrição municipal 0033", amount: "R$ 231,00", due: "20/12/2026", status: "pendente" },
      { type: "Água", account: "0042-033", amount: "R$ 41,75", due: "—", status: "pago" },
      { type: "Energia", account: "8812-033", amount: "R$ 98,40", due: "—", status: "pago" }
    ],
    documents: [
      { name: "Carteira de Identidade (RG)", detail: "RG EV-033.003 · expedida pela Secretaria de Identificação de Echo Valley", status: "Válido" },
      { name: "CPF", detail: "456.789.123-00 · situação regular", status: "Regular" },
      { name: "Comprovante de residência", detail: "Rua da Fonte, 33 — Vila Santa Cecília · conta de água 0042-033", status: "Atualizado em 2026" },
      { name: "Título de Eleitor", detail: "Zona 014 · Seção 033 · domicílio eleitoral em Echo Valley", status: "Quite" },
      { name: "Carteira de vacinação do animal", detail: "Gata Lua · vacinação em dia no Posto de Saúde veterinário municipal", status: "Em dia" }
    ],
    family: [ { who: "Composição", name: "Mora sozinha" }, { who: "Animal de estimação", name: "Lua", note: "gata" } ],
    vehicle: { type: "Nenhum", detail: "Sem veículo registrado" } },
  { username: "carlos.mendes", password: "REMOVIDO", name: "Carlos Mendes Almeida", age: 51, cpf: "321.654.987-00", birth: "30/01/1975", phone: "(00) 93210-0210", email: "carlos.mendes@echovalley.gov",
    address: { street: "Rua do Rio", number: "210", district: "Orla", cep: "77000-210" },
    house: { area: 120, bedrooms: 3, bathrooms: 2, extras: ["Varanda", "Quintal"] },
    bills: [
      { type: "IPTU 2026", account: "Inscrição municipal 0210", amount: "R$ 587,00", due: "—", status: "pago" },
      { type: "Água", account: "0042-210", amount: "R$ 82,30", due: "10/12/2026", status: "pendente" },
      { type: "Energia", account: "8812-210", amount: "R$ 203,90", due: "15/12/2026", status: "pendente" }
    ],
    documents: [
      { name: "Carteira de Identidade (RG)", detail: "RG EV-210.004 · expedida pela Secretaria de Identificação de Echo Valley", status: "Válido" },
      { name: "CPF", detail: "321.654.987-00 · situação regular", status: "Regular" },
      { name: "Comprovante de residência", detail: "Rua do Rio, 210 — Orla · conta de água 0042-210", status: "Atualizado em 2026" },
      { name: "CNH — categoria B", detail: "Habilitação para automóvel · válida", status: "Válida" },
      { name: "Escritura do imóvel", detail: "Imóvel inscrito sob a matrícula 0210 do Cartório de Registro Civil", status: "Registrado" },
      { name: "Título de Eleitor", detail: "Zona 014 · Seção 210 · domicílio eleitoral em Echo Valley", status: "Quite" }
    ],
    family: [ { who: "Esposa", name: "Rosa Mendes" }, { who: "Filho", name: "Pedro Mendes", note: "19 anos" } ],
    vehicle: { type: "Carro Eco Valley", detail: "Placa ECV-0210" } },
  { username: "lucia.ferreira", password: "REMOVIDO", name: "Lúcia Ferreira Gomes", age: 63, cpf: "789.123.456-00", birth: "17/09/1963", phone: "(00) 97891-0019", email: "lucia.ferreira@echovalley.gov",
    address: { street: "Rua das Flores", number: "19", district: "Centro", cep: "77000-019" },
    house: { area: 85, bedrooms: 2, bathrooms: 1, extras: ["Jardim"] },
    bills: [
      { type: "IPTU 2026", account: "Inscrição municipal 0019", amount: "Isenta", due: "—", status: "isenta" },
      { type: "Água", account: "0042-019", amount: "R$ 38,90", due: "—", status: "pago" },
      { type: "Energia", account: "8812-019", amount: "R$ 87,60", due: "—", status: "pago" }
    ],
    documents: [
      { name: "Carteira de Identidade (RG)", detail: "RG EV-019.005 · expedida pela Secretaria de Identificação de Echo Valley", status: "Válido" },
      { name: "CPF", detail: "789.123.456-00 · situação regular", status: "Regular" },
      { name: "Comprovante de residência", detail: "Rua das Flores, 19 — Centro · conta de água 0042-019", status: "Atualizado em 2026" },
      { name: "Comprovante de isenção de IPTU", detail: "Isenção concedida pela Prefeitura de Echo Valley para o exercício de 2026", status: "Vigente" },
      { name: "Título de Eleitor", detail: "Zona 014 · Seção 019 · domicílio eleitoral em Echo Valley", status: "Quite" }
    ],
    family: [ { who: "Estado civil", name: "Viúva" }, { who: "Filha", name: "Marta Ferreira" } ],
    vehicle: { type: "Nenhum", detail: "Sem veículo registrado" } }
];

/* ---------- Enriquecimento gov.br dos cidadãos ---------- */
function boleto(desc, numero, valor, vencimento, status, banco){
  var digits = numero.replace(/\D/g,"").padStart(12,"0");
  var valorDigits = valor.replace(/\D/g,"").padStart(10,"0");
  var linha = "23793." + digits.slice(0,5) + " " + digits.slice(5,10) + "." + digits.slice(0,5) + digits.slice(5,10) + " " + digits.slice(10,12) + "90000.06330 5 9" + valorDigits;
  var barcode = "23799" + valorDigits + digits + "00000063305";
  var bars = "||| || ||| | |||| || | ||| |||| | || ||| ||||";
  return { desc: desc, numero: numero, linha: linha, barcode: barcode + "  ·  " + bars, valor: valor, vencimento: vencimento, status: status, banco: banco || "Banco do Vale S.A. · Prefeitura de Echo Valley" };
}
var CITIZEN_EXTRA = {
  "maria.silva": { rg: "EV-142.001 · SSP Echo Valley", cnh: "Não possui", titulo: "0142 0871 0330 · Zona 014 · Seção 142", nis: "120.44142.01-7", ctps: "0042142 · Série 0017-EV", mae: "Rosa Helena Silva",
    boletos: [ boleto("IPTU 2026 — cota única","2026.0142.0001","R$ 412,00","10/03/2026","pago"), boleto("Taxa de Água — ref. 11/2026","0042-142/2026-11","R$ 68,90","10/12/2026","pendente"), boleto("Energia Elétrica — ref. 11/2026","8812-142/2026-11","R$ 154,30","15/12/2026","pendente"), boleto("Taxa de Coleta de Lixo — 4º trim./2026","7700.0142.2026-4","R$ 36,50","20/11/2026","vencido") ],
    beneficios: [ { nome: "Bolsa Família", detail: "Benefício ativo · NIS 120.44142.01-7 · parcela mensal conforme calendário do Governo Federal", status: "Ativo" } ],
    vacinas: [ { nome: "Influenza (gripe) — campanha 2026", detail: "Aplicada em 12/04/2026 · Posto de Saúde Central", status: "Em dia" }, { nome: "COVID-19 — reforço 2025", detail: "Aplicada em 08/09/2025 · Posto de Saúde Central", status: "Em dia" }, { nome: "dT (tétano) — reforço", detail: "Próximo reforço previsto para 2031", status: "Em dia" } ],
    consultas: [ { nome: "Clínica geral — retorno", detail: "18/12/2026 às 09h30 · Posto de Saúde Central · Dra. Paula Reis", status: "Agendada" } ],
    protocolos: [ { numero: "2026.0142001", assunto: "Solicitação de poda de árvore — Rua das Palmeiras", data: "22/09/2026", status: "Concluído" }, { numero: "2026.0142087", assunto: "2ª via de carnê do IPTU", data: "03/02/2026", status: "Concluído" } ] },
  "joao.pereira": { rg: "EV-087.002 · SSP Echo Valley", cnh: "98765432100 · Categoria A · válida até 14/06/2029", titulo: "0087 1120 0087 · Zona 014 · Seção 087", nis: "124.80087.55-2", ctps: "0087087 · Série 0021-EV", mae: "Marta Pereira dos Santos",
    boletos: [ boleto("IPTU 2026 — cota única","2026.0087.0001","R$ 298,00","10/03/2026","pago"), boleto("Taxa de Água — ref. 11/2026","0042-087/2026-11","R$ 54,20","10/11/2026","pago"), boleto("Energia Elétrica — ref. 11/2026","8812-087/2026-11","R$ 121,10","15/12/2026","pendente"), boleto("Taxa de Coleta de Lixo — 4º trim./2026","7700.0087.2026-4","R$ 36,50","20/11/2026","pago"), boleto("Taxa de Licenciamento 2026 — Moto Eco 125 · ECV-0087","DETRAN-EV 0087/2026","R$ 148,90","31/12/2026","pendente") ],
    beneficios: [],
    vacinas: [ { nome: "Influenza (gripe) — campanha 2026", detail: "Aplicada em 20/04/2026 · Hospital Municipal", status: "Em dia" }, { nome: "Antirrábica — não se aplica", detail: "Sem registro de exposição", status: "—" } ],
    consultas: [ { nome: "Ortopedia — avaliação de ombro", detail: "09/01/2027 às 14h00 · Hospital Municipal", status: "Agendada" } ],
    protocolos: [ { numero: "2026.0087034", assunto: "Licenciamento anual de motocicleta", data: "14/10/2026", status: "Em análise" } ] },
  "ana.costa": { rg: "EV-033.003 · SSP Echo Valley", cnh: "Não possui", titulo: "0033 0914 0033 · Zona 014 · Seção 033", nis: "203.30033.88-0", ctps: "0033033 · Série 0033-EV", mae: "Cláudia Costa Ribeiro",
    boletos: [ boleto("IPTU 2026 — parcela 10/10","2026.0033.0010","R$ 231,00","20/12/2026","pendente"), boleto("Taxa de Água — ref. 11/2026","0042-033/2026-11","R$ 41,75","10/11/2026","pago"), boleto("Energia Elétrica — ref. 11/2026","8812-033/2026-11","R$ 98,40","15/11/2026","pago"), boleto("Taxa de Coleta de Lixo — 4º trim./2026","7700.0033.2026-4","R$ 36,50","20/11/2026","vencido") ],
    beneficios: [ { nome: "Auxílio Vale Família Municipal", detail: "Complemento municipal de renda · CRAS Echo Valley · revisão cadastral em 02/2027", status: "Ativo" } ],
    vacinas: [ { nome: "HPV — esquema completo", detail: "Doses aplicadas em 2019 e 2020 · Posto de Saúde Central", status: "Em dia" }, { nome: "Influenza (gripe) — campanha 2026", detail: "Aplicada em 05/05/2026 · Posto de Saúde Central", status: "Em dia" } ],
    consultas: [ { nome: "Ginecologia — preventivo anual", detail: "22/12/2026 às 10h00 · Posto de Saúde Central", status: "Agendada" } ],
    protocolos: [ { numero: "2026.0033019", assunto: "Atualização do Cadastro Único", data: "30/08/2026", status: "Concluído" }, { numero: "2026.0033071", assunto: "Solicitação de castração — gata Lua", data: "11/11/2026", status: "Em análise" } ] },
  "carlos.mendes": { rg: "EV-210.004 · SSP Echo Valley", cnh: "32165498700 · Categoria B · válida até 30/01/2028", titulo: "0210 0654 0210 · Zona 014 · Seção 210", nis: "107.80210.31-4", ctps: "0210210 · Série 0010-EV", mae: "Teresa Mendes Almeida",
    boletos: [ boleto("IPTU 2026 — cota única","2026.0210.0001","R$ 587,00","10/03/2026","pago"), boleto("Taxa de Água — ref. 11/2026","0042-210/2026-11","R$ 82,30","10/12/2026","pendente"), boleto("Energia Elétrica — ref. 11/2026","8812-210/2026-11","R$ 203,90","15/12/2026","pendente"), boleto("Taxa de Coleta de Lixo — 4º trim./2026","7700.0210.2026-4","R$ 36,50","20/11/2026","pago"), boleto("Multa de Trânsito — excesso de velocidade · Av. Central · auto EV-2026-4417","MULTA EV-2026-4417","R$ 195,23","28/11/2026","vencido"), boleto("Taxa de Licenciamento 2026 — Carro Eco Valley · ECV-0210","DETRAN-EV 0210/2026","R$ 162,40","31/12/2026","pendente") ],
    beneficios: [],
    vacinas: [ { nome: "Influenza (gripe) — campanha 2026", detail: "Aplicada em 15/04/2026 · Posto de Saúde Central", status: "Em dia" }, { nome: "Febre amarela — dose única", detail: "Aplicada em 2018 · validade vitalícia", status: "Em dia" } ],
    consultas: [ { nome: "Cardiologia — check-up anual", detail: "15/01/2027 às 08h30 · Hospital Municipal", status: "Agendada" } ],
    protocolos: [ { numero: "2026.0210055", assunto: "Recurso de multa de trânsito — auto EV-2026-4417", data: "02/12/2026", status: "Em análise" } ] },
  "lucia.ferreira": { rg: "EV-019.005 · SSP Echo Valley", cnh: "Não possui", titulo: "0019 0789 0019 · Zona 014 · Seção 019", nis: "108.90019.77-6", ctps: "0019019 · Série 0004-EV (aposentada)", mae: "Amélia Ferreira Gomes",
    boletos: [ boleto("IPTU 2026 — isenção de idoso","2026.0019.0001","R$ 0,00","—","pago"), boleto("Taxa de Água — ref. 11/2026","0042-019/2026-11","R$ 38,90","10/11/2026","pago"), boleto("Energia Elétrica — ref. 11/2026","8812-019/2026-11","R$ 87,60","15/11/2026","pago"), boleto("Taxa de Coleta de Lixo — 4º trim./2026","7700.0019.2026-4","R$ 36,50","20/12/2026","pendente") ],
    beneficios: [ { nome: "BPC / Benefício de Prestação Continuada", detail: "Benefício assistencial ao idoso · INSS · NIS 108.90019.77-6", status: "Ativo" }, { nome: "Isenção de IPTU — idoso", detail: "Concedida pela Prefeitura de Echo Valley para o exercício de 2026", status: "Vigente" } ],
    vacinas: [ { nome: "Influenza (gripe) — campanha 2026", detail: "Aplicada em 10/04/2026 · Posto de Saúde Central", status: "Em dia" }, { nome: "Pneumocócica 23 — idoso", detail: "Aplicada em 2024 · Posto de Saúde Central", status: "Em dia" }, { nome: "COVID-19 — reforço 2026", detail: "Aplicada em 18/03/2026 · Posto de Saúde Central", status: "Em dia" } ],
    consultas: [ { nome: "Clínica geral — acompanhamento", detail: "12/12/2026 às 08h00 · Posto de Saúde Central", status: "Agendada" }, { nome: "Oftalmologia — revisão anual", detail: "27/01/2027 às 09h00 · Hospital Municipal", status: "Agendada" } ],
    protocolos: [ { numero: "2026.0019008", assunto: "Renovação da isenção de IPTU 2026", data: "19/01/2026", status: "Concluído" } ] }
};
function enrichCitizen(c){
  var ex = CITIZEN_EXTRA[c.username];
  if(ex){ c.rg = ex.rg; c.cnh = ex.cnh; c.titulo = ex.titulo; c.nis = ex.nis; c.ctps = ex.ctps; c.mae = ex.mae; c.boletos = ex.boletos; c.beneficios = ex.beneficios; c.vacinas = ex.vacinas; c.consultas = ex.consultas; c.protocolos = ex.protocolos; }
  if(!c.boletos){ var n = (c.address && c.address.number ? c.address.number : "000"); c.boletos = [ boleto("IPTU 2026","2026."+n+".0001","R$ 260,00","20/12/2026","pendente"), boleto("Taxa de Água — ref. 11/2026","0042-"+n+"/2026-11","R$ 45,00","10/12/2026","pendente"), boleto("Energia Elétrica — ref. 11/2026","8812-"+n+"/2026-11","R$ 110,00","15/12/2026","pendente"), boleto("Taxa de Coleta de Lixo — 4º trim./2026","7700."+n+".2026-4","R$ 36,50","20/12/2026","pendente") ]; }
  if(!c.rg) c.rg = "A atualizar no CRAS";
  if(!c.cnh) c.cnh = "Não informado";
  if(!c.titulo) c.titulo = "A atualizar";
  if(!c.nis) c.nis = "A cadastrar no CRAS";
  if(!c.ctps) c.ctps = "Não informada";
  if(!c.mae) c.mae = "Não informada";
  if(!c.beneficios) c.beneficios = [];
  if(!c.vacinas) c.vacinas = [ { nome: "Influenza (gripe)", detail: "Verifique sua caderneta no Posto de Saúde Central", status: "A verificar" } ];
  if(!c.consultas) c.consultas = [];
  if(!c.protocolos) c.protocolos = [];
  return c;
}
CITIZENS.forEach(enrichCitizen);

function citizenFirstName(c){ return c.name.split(" ")[0]; }
function setCitizenTab(tab){
  citizenTab = tab;
  document.querySelectorAll("#citizenTabs [data-ctab]").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-ctab") === tab); });
  ["dados","endereco","contas","planta","documentos","familia","veiculo","boletos","beneficios","vacinas","consultas","protocolos"].forEach(function(k){
    var pane = document.getElementById("citizenPane" + k.charAt(0).toUpperCase() + k.slice(1));
    if(pane) pane.classList.toggle("hidden", k !== tab);
  });
}
function infoItem(label, value){ return '<div class="info-item"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>'; }
function floorPlanSVG(c){
  var h = c.house;
  var rooms = [];
  rooms.push({ label: "Sala", w: 3 });
  rooms.push({ label: "Cozinha", w: 2 });
  var mid = [];
  for(var i = 0; i < h.bedrooms; i++) mid.push({ label: "Quarto " + (i + 1) });
  for(var b = 0; b < h.bathrooms; b++) mid.push({ label: h.bathrooms > 1 ? ("Banheiro " + (b + 1)) : "Banheiro" });
  var W = 560, pad = 14, innerW = W - pad * 2;
  var y = pad, svg = "";
  function row(items, height, fill){
    var total = 0; items.forEach(function(it){ total += (it.w || 1); });
    var x = pad;
    items.forEach(function(it){
      var w = innerW * (it.w || 1) / total - 6;
      svg += '<rect x="'+x.toFixed(0)+'" y="'+y+'" width="'+w.toFixed(0)+'" height="'+height+'" rx="4" fill="'+fill+'" stroke="#8a927c" stroke-width="1.5"/>';
      svg += '<text x="'+(x + w / 2).toFixed(0)+'" y="'+(y + height / 2 + 5)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#22301f" font-family="Libre Franklin, sans-serif">'+esc(it.label)+'</text>';
      x += w + 6;
    });
    y += height + 8;
  }
  row(rooms, 104, "#eee8d2");
  row(mid, 96, "#e6ecdd");
  h.extras.forEach(function(ex){
    row([{ label: ex, w: 1 }], 56, "#cfe3bd");
  });
  var H = y + pad - 8;
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Planta esquemática da casa de '+esc(c.name)+'"><rect x="1" y="1" width="'+(W-2)+'" height="'+(H-2)+'" fill="#f7f4e8" stroke="#8a927c" stroke-width="2"/>'+svg+'<text x="'+pad+'" y="'+(H - 2)+'" font-size="0" fill="none">.</text></svg>';
}
function renderCitizenPanel(){
  var c = currentCitizen;
  if(!c) return;
  document.getElementById("citizenWelcome").textContent = "Olá, " + citizenFirstName(c);
  var a = c.address, h = c.house;
  document.getElementById("citizenPaneDados").innerHTML = "<h2>Meus Dados</h2><div class=\"info-grid\">" +
    infoItem("Nome completo", c.name) + infoItem("Usuário", c.username) +
    infoItem("CPF", c.cpf) + infoItem("Data de nascimento", c.birth + " · " + c.age + " anos") +
    infoItem("Telefone", c.phone || "Não informado") + infoItem("E-mail", c.email) +
    infoItem("RG", c.rg || "—") + infoItem("CPF", c.cpf) +
    infoItem("CNH", c.cnh || "Não possui") + infoItem("Título de Eleitor", c.titulo || "—") +
    infoItem("NIS / PIS", c.nis || "—") + infoItem("Carteira de Trabalho (CTPS)", c.ctps || "—") +
    infoItem("Nome da mãe", c.mae || "—") + infoItem("Data de nascimento", c.birth) + "</div>";
  document.getElementById("citizenPaneEndereco").innerHTML = "<h2>Meu Endereço</h2><div class=\"info-grid\">" +
    infoItem("Rua / Avenida", a.street) + infoItem("Número", a.number) +
    infoItem("Bairro", a.district) + infoItem("CEP", a.cep) +
    infoItem("Cidade", "Echo Valley") + infoItem("Endereço completo", a.street + ", " + a.number + " — " + a.district + ", CEP " + a.cep) + "</div>";
  var billsHtml = c.bills.map(function(b){
    var bolMatch = (c.boletos || []).filter(function(x){ return x.numero && b.account && x.numero.indexOf(b.account) === 0; })[0];
    var bst = (bolMatch && bolMatch.status === "pago") ? "pago" : b.status;
    var pill = bst === "pago" ? '<span class="status-pill status-pago">Pago</span>' : (bst === "isenta" ? '<span class="status-pill status-isenta">Isenta</span>' : '<span class="status-pill status-pendente">Pendente</span>');
    return '<div class="bill"><div><h3>'+esc(b.type)+'</h3><p>Conta nº '+esc(b.account)+(b.due && b.due !== "—" ? ' · Vencimento: '+esc(b.due) : '')+'</p></div><div><div class="amount">'+esc(b.amount)+'</div><div style="text-align:right;margin-top:5px">'+pill+'</div></div></div>';
  }).join("");
  document.getElementById("citizenPaneContas").innerHTML = "<h2>Minhas Contas</h2><div class=\"bill-list\">" + billsHtml + "</div>";
  var extrasTxt = h.extras.length ? h.extras.join(", ") : "—";
  document.getElementById("citizenPanePlanta").innerHTML = "<h2>Planta da Casa</h2><div class=\"plan-wrap\"><div class=\"plan-svg\">" + floorPlanSVG(c) + "</div><div class=\"plan-stats\">" +
    infoItem("Metragem total", h.area + " m²") + infoItem("Quartos", String(h.bedrooms)) + infoItem("Banheiros", String(h.bathrooms)) +
    infoItem("Sala", "Sim") + infoItem("Cozinha", "Sim") + infoItem("Áreas externas / extras", extrasTxt) + "</div></div>";
  document.getElementById("citizenPaneDocumentos").innerHTML = "<h2>Meus Documentos</h2><div class=\"doc-list\">" + c.documents.map(function(d){
    return '<div class="doc-item"><h3>'+esc(d.name)+' <span class="status-pill status-pago">'+esc(d.status)+'</span></h3><p>'+esc(d.detail)+'</p></div>';
  }).join("") + "</div>";
  document.getElementById("citizenPaneFamilia").innerHTML = "<h2>Família</h2><div class=\"doc-list\">" + c.family.map(function(f){
    return '<div class="doc-item"><h3>'+esc(f.name)+(f.note ? ' <span style="color:#46543f;font-weight:400">('+esc(f.note)+')</span>' : '')+'</h3><p>'+esc(f.who)+'</p></div>';
  }).join("") + "</div>";
  document.getElementById("citizenPaneVeiculo").innerHTML = "<h2>Veículo</h2><div class=\"doc-list\"><div class=\"doc-item\"><h3>"+esc(c.vehicle.type)+"</h3><p>"+esc(c.vehicle.detail)+"</p></div></div>";

  var pillFor = function(st){ return st === "pago" ? '<span class="status-pill status-pago">Pago</span>' : (st === "vencido" ? '<span class="status-pill status-vencido">Vencido</span>' : '<span class="status-pill status-pendente">Pendente</span>'); };
  var boletosHtml = (c.boletos || []).map(function(b, i){
    var receipt = b.paidReceipt ? '<div class="receipt"><strong>Comprovante de pagamento (simulado)</strong><br />'+esc(b.paidReceipt)+'</div>' : '';
    var via = b.showVia ? '<div class="boleto-meta"><strong>Linha digitável:</strong><br />'+esc(b.linha)+'<br /><strong>Código de barras:</strong><br /><span class="barcode-text">'+esc(b.barcode)+'</span><br />Beneficiário: '+esc(b.banco)+' · Boleto nº '+esc(b.numero)+'</div>' : '';
    var payBtn = b.status !== "pago" ? '<button type="button" class="pay" data-action="pay-boleto" data-idx="'+i+'">Pagar</button>' : '';
    return '<div class="boleto-card"><div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap"><div><h3>'+esc(b.desc)+'</h3><p style="margin:0;color:#46543f;font-size:13.5px">Boleto nº '+esc(b.numero)+' · '+esc(b.banco)+'</p></div><div><div class="amount" style="font-family:var(--mono);font-weight:700;font-size:18px">'+esc(b.valor)+'</div><div style="text-align:right;margin-top:5px">'+pillFor(b.status)+'</div></div></div>'
      + '<p style="margin:8px 0 0;color:#51614e;font-size:13.5px">Vencimento: '+esc(b.vencimento)+'</p>'
      + '<div class="boleto-meta"><strong>Linha digitável:</strong> '+esc(b.linha)+'<br /><strong>Código de barras:</strong> <span class="barcode-text">'+esc(b.barcode)+'</span></div>'
      + '<div class="boleto-actions"><button type="button" data-action="via-boleto" data-idx="'+i+'">2ª via</button>'+payBtn+'</div>' + via + receipt + '</div>';
  }).join("");
  document.getElementById("citizenPaneBoletos").innerHTML = '<div class="govbr-head"><div><strong>gov.br — Boletos e pagamentos</strong><span>Prefeitura de Echo Valley · Echo Valley · valores e vencimentos do exercício de 2026</span></div></div><h2>Boletos</h2><div class="bill-list">' + boletosHtml + '</div><p style="color:#46543f;font-size:13px;margin-top:14px">Pagamento simulado neste portal: ao pagar, o status muda para pago e um comprovante é exibido aqui mesmo.</p>';
  document.getElementById("citizenPaneBeneficios").innerHTML = "<h2>Benefícios</h2>" + ((c.beneficios && c.beneficios.length) ? '<div class="doc-list">' + c.beneficios.map(function(d){ return '<div class="doc-item"><h3>'+esc(d.nome)+' <span class="status-pill status-pago">'+esc(d.status)+'</span></h3><p>'+esc(d.detail)+'</p></div>'; }).join("") + "</div>" : '<p style="color:#46543f;line-height:1.7">Nenhum benefício ativo vinculado a este CPF no momento. Para verificar elegibilidade ao Bolsa Família e a programas municipais, procure o CRAS Echo Valley (Rua da Assistência, 33) com seus documentos.</p>');
  document.getElementById("citizenPaneVacinas").innerHTML = "<h2>Vacinas</h2><div class=\"doc-list\">" + (c.vacinas || []).map(function(d){ return '<div class="doc-item"><h3>'+esc(d.nome)+' <span class="status-pill status-pago">'+esc(d.status)+'</span></h3><p>'+esc(d.detail)+'</p></div>'; }).join("") + "</div>";
  document.getElementById("citizenPaneConsultas").innerHTML = "<h2>Consultas Agendadas</h2>" + ((c.consultas && c.consultas.length) ? '<div class="doc-list">' + c.consultas.map(function(d){ return '<div class="doc-item"><h3>'+esc(d.nome)+' <span class="status-pill status-pendente">'+esc(d.status)+'</span></h3><p>'+esc(d.detail)+'</p></div>'; }).join("") + "</div>" : '<p style="color:#46543f">Nenhuma consulta agendada no momento.</p>');
  document.getElementById("citizenPaneProtocolos").innerHTML = "<h2>Protocolos</h2><div class=\"doc-list\">" + (c.protocolos || []).map(function(pr){ return '<div class="doc-item"><h3>Protocolo '+esc(pr.numero)+' <span class="status-pill status-pendente">'+esc(pr.status)+'</span></h3><p>'+esc(pr.assunto)+' · Aberto em '+esc(pr.data)+'</p></div>'; }).join("") + "</div>";
  setCitizenTab(citizenTab || "dados");
}
function citizenLoginSuccess(c){
  currentCitizen = c;
  citizenTab = "dados";
  document.getElementById("citizenNavBtn").textContent = "Olá, " + citizenFirstName(c) + " · Meu Painel";
  document.getElementById("citizenLoginError").classList.add("hidden");
  renderCitizenPanel();
  navigateTo("citizen-panel");
}
function citizenLogout(){
  currentCitizen = null;
  document.getElementById("citizenNavBtn").textContent = "Área do Cidadão · Entrar";
  document.getElementById("citUser").value = "";
  document.getElementById("citPass").value = "";
  navigateTo("home");
}
function findCitizen(username){
  for(var i = 0; i < CITIZENS.length; i++){ if(CITIZENS[i].username === username) return CITIZENS[i]; }
  return null;
}

/* ---------- Área secreta ---------- */
var CENTRAL_TAB_LABELS = { files:"Arquivos Secretos", personal:"Área Pessoal do Agente", notebook:"Caderno de Anotações", agents:"Adicionar Agente", strange:"Registros Estranhos", enigmas:"Enigmas Profundos", report:"Enviar Relatório", team:"Relatórios da Minha Equipe", origin:"A Origem", ressuscitador:"O Ressuscitador", models:"Modelos Operacionais", whogere:"Arquivo Whogere", downloads:"Downloads" };
function setCentralSidebar(open){
  var sb = document.getElementById("centralSidebar"), bd = document.getElementById("sideBackdrop"), tg = document.getElementById("sideMenuToggle");
  if(!sb) return;
  if(open){
    sb.classList.add("anim");
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ sb.classList.add("open"); }); });
  } else {
    sb.classList.remove("open");
    var delay = (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ? 30 : 420;
    setTimeout(function(){ if(!sb.classList.contains("open")) sb.classList.remove("anim"); }, delay);
  }
  if(bd){ bd.classList.toggle("hidden", !open); requestAnimationFrame(function(){ bd.classList.toggle("show", !!open); }); }
  if(tg) tg.setAttribute("aria-expanded", open ? "true" : "false");
}
(function(){
  var tg = document.getElementById("sideMenuToggle"), cl = document.getElementById("sideMenuClose"), bd = document.getElementById("sideBackdrop");
  if(tg) tg.addEventListener("click", function(){ var sb = document.getElementById("centralSidebar"); setCentralSidebar(!(sb && sb.classList.contains("open"))); });
  if(cl) cl.addEventListener("click", function(){ setCentralSidebar(false); });
  if(bd) bd.addEventListener("click", function(){ setCentralSidebar(false); });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape") setCentralSidebar(false); });
  document.addEventListener("click", function(e){
    var t = e.target && e.target.closest ? e.target.closest("#centralSidebar [data-tab]") : null;
    if(t) setTimeout(function(){ setCentralSidebar(false); }, 60);
  });
})();
function setPortalSidebar(open){
  var sb = document.getElementById("portalSidebar"), bd = document.getElementById("portalBackdrop"), tg = document.getElementById("portalMenuToggle");
  if(!sb) return;
  if(open){
    sb.classList.add("anim");
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ sb.classList.add("open"); }); });
  } else {
    sb.classList.remove("open");
    var delay = (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ? 30 : 420;
    setTimeout(function(){ if(!sb.classList.contains("open")) sb.classList.remove("anim"); }, delay);
  }
  if(bd){ bd.classList.toggle("hidden", !open); requestAnimationFrame(function(){ bd.classList.toggle("show", !!open); }); }
  if(tg) tg.setAttribute("aria-expanded", open ? "true" : "false");
}
(function(){
  var tg = document.getElementById("portalMenuToggle"), cl = document.getElementById("portalMenuClose"), bd = document.getElementById("portalBackdrop");
  if(tg) tg.addEventListener("click", function(){ var sb = document.getElementById("portalSidebar"); setPortalSidebar(!(sb && sb.classList.contains("open"))); });
  if(cl) cl.addEventListener("click", function(){ setPortalSidebar(false); });
  if(bd) bd.addEventListener("click", function(){ setPortalSidebar(false); });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape") setPortalSidebar(false); });
  document.addEventListener("click", function(e){
    var t = e.target && e.target.closest ? e.target.closest("#portalSidebar [data-page], #portalSidebar #radioNavBtn") : null;
    if(t) setTimeout(function(){ setPortalSidebar(false); }, 60);
  });
})();
function setSecureTabUI(tab){
  var lbl = document.getElementById("centralCurrentLabel"); if(lbl) lbl.textContent = CENTRAL_TAB_LABELS[tab] || tab;
  var su = document.getElementById("sideUserLine"); if(su && typeof currentAgent !== "undefined" && currentAgent) su.innerHTML = "Agente: <strong>" + esc(currentAgent.name || currentAgent.username) + "</strong><br />Clearance nível " + currentAgent.clearance + (isMaster(currentAgent) ? " · ACESSO TOTAL — MESTRE" : "");
  document.getElementById("tabFiles").classList.toggle("active", tab==="files");
  document.getElementById("tabModels").classList.toggle("active", tab==="models");
  document.getElementById("tabPersonal").classList.toggle("active", tab==="personal");
  var ta = document.getElementById("tabAgents"); if(ta) ta.classList.toggle("active", tab==="agents");
  var ts = document.getElementById("tabStrange"); if(ts) ts.classList.toggle("active", tab==="strange");
  var te = document.getElementById("tabEnigmas"); if(te) te.classList.toggle("active", tab==="enigmas");
  var tr = document.getElementById("tabReport"); if(tr) tr.classList.toggle("active", tab==="report");
  var tt = document.getElementById("tabTeam"); if(tt) tt.classList.toggle("active", tab==="team");
  var to = document.getElementById("tabOrigin"); if(to) to.classList.toggle("active", tab==="origin");
  var tz = document.getElementById("tabRessuscitador"); if(tz) tz.classList.toggle("active", tab==="ressuscitador");
  var td = document.getElementById("tabDownloads"); if(td) td.classList.toggle("active", tab==="downloads");
  var tw = document.getElementById("tabWhogere"); if(tw) tw.classList.toggle("active", tab==="whogere");
}
function setSecureTab(tab){
  secureTab = tab;
  setSecureTabUI(tab);
  document.getElementById("documentsView").classList.toggle("hidden", tab!=="files");
  document.getElementById("modelsView").classList.toggle("hidden", tab!=="models");
  document.getElementById("personalView").classList.toggle("hidden", tab!=="personal");
  var av = document.getElementById("agentsView"); if(av) av.classList.toggle("hidden", tab!=="agents");
  var sv = document.getElementById("strangeView"); if(sv) sv.classList.toggle("hidden", tab!=="strange");
  var ev = document.getElementById("enigmasView"); if(ev) ev.classList.toggle("hidden", tab!=="enigmas");
  if(tab==="enigmas" && typeof renderDeepEnigmas === "function") renderDeepEnigmas();
  var rv = document.getElementById("reportView"); if(rv) rv.classList.toggle("hidden", tab!=="report");
  var tv = document.getElementById("teamView"); if(tv) tv.classList.toggle("hidden", tab!=="team");
  var ov = document.getElementById("originView"); if(ov) ov.classList.toggle("hidden", tab!=="origin");
  var rz = document.getElementById("ressuscitadorView"); if(rz) rz.classList.toggle("hidden", tab!=="ressuscitador");
  var dv = document.getElementById("downloadsView"); if(dv) dv.classList.toggle("hidden", tab!=="downloads");
  var wv = document.getElementById("whogereView"); if(wv) wv.classList.toggle("hidden", tab!=="whogere");
  if(tab==="whogere" && typeof renderWhogere === "function"){ renderWhogere(); }
  if(tab==="downloads" && typeof renderDownloads === "function"){ renderDownloads("dlListSecure", "dlSearchSecure", "dlCountSecure", "dlEmptySecure"); }
  if(tab==="report" && typeof renderMyReports === "function") renderMyReports();
  if(tab==="team" && typeof renderTeam === "function") renderTeam();
  if(tab==="agents") renderAgentList();
  if(tab==="strange") renderStrangeRecords();
  if(tab !== readerReturnTab){ document.getElementById("documentReader").classList.add("hidden"); }
  else if(tab !== "personal"){ document.getElementById("documentReader").classList.add("hidden"); document.getElementById(tab==="files" ? "documentsView" : "modelsView").classList.remove("hidden"); }
}
var OMEGA_EXCEPTION_TEXT = "Exceção Ômega — acesso concedido por envolvimento direto na descoberta da Frequência Primeira";
var OMEGA_DOC_IDS = ["WHG-007", "WHG-008", "WHG-009", "WHG-010", "WHG-011", "WHG-012"];
function isOmegaDoc(doc){ return !!doc && OMEGA_DOC_IDS.indexOf(doc.id || doc.code || "") !== -1; }
function hasOmegaException(agent){ return !!agent && agent.username === "agente.exemplo"; }
function isMaster(agent){ return !!agent && (agent.username === "REMOVIDO" || agent.master === true); }
var MASTER_TEXT = "ACESSO TOTAL — MESTRE";
function canAccessDoc(agent, doc){
  if(!agent || !doc) return false;
  if(isMaster(agent)) return true;
  if(doc.clearance_required <= agent.clearance) return true;
  return hasOmegaException(agent) && isOmegaDoc(doc);
}
function docCardHTML(doc, isModel){
  var locked = currentAgent ? !canAccessDoc(currentAgent, doc) : false;
  var omegaExc = currentAgent && hasOmegaException(currentAgent) && isOmegaDoc(doc) && doc.clearance_required > currentAgent.clearance;
  var meta = "Clearance " + doc.clearance_required + " · " + esc(doc.created_at) + (doc.author ? " · " + esc(doc.author) : "");
  if(locked){
    return "<span>"+esc(doc.classification)+" · BLOQUEADO</span><h3>"+esc(doc.title)+"</h3><p>"+esc(doc.summary)+"</p><small>"+meta+"</small><span class=\"lock-note\">▣ ACESSO NEGADO — CLEARANCE INSUFICIENTE</span>";
  }
  if(omegaExc){
    return "<span>"+esc(doc.classification)+"</span><h3>"+esc(doc.title)+"</h3><p>"+esc(doc.summary)+"</p><small>"+meta+"</small><span class=\"omega-note\">◉ EXCEÇÃO ÔMEGA — ACESSO CONCEDIDO (CLEARANCE 6)</span>";
  }
  return "<span>"+esc(doc.classification)+"</span><h3>"+esc(doc.title)+"</h3><p>"+esc(doc.summary)+"</p><small>"+meta+"</small>";
}
function buildDocGrid(gridEl, docs, isModel){
  gridEl.innerHTML = "";
  docs.forEach(function(doc){
    var locked = !canAccessDoc(currentAgent, doc);
    var card = document.createElement("button");
    card.type = "button";
    card.className = "document-card" + (locked ? " locked" : "");
    card.innerHTML = docCardHTML(doc, isModel);
    if(locked){
      card.setAttribute("aria-label", doc.title + " — bloqueado, clearance " + doc.clearance_required + " necessário");
      card.addEventListener("click", function(){ triggerIntruder("TENTATIVA DE ACESSO A DOCUMENTO ACIMA DO CLEARANCE"); });
    } else {
      card.addEventListener("click", function(){ openDocument(doc, isModel); });
    }
    gridEl.appendChild(card);
  });
}
function renderAgentArea(){
  document.getElementById("agentName").textContent = currentAgent.name;
  document.getElementById("agentDivision").textContent = currentAgent.division;
  document.getElementById("agentClearance").textContent = "nível " + currentAgent.clearance + (hasOmegaException(currentAgent) ? " · " + OMEGA_EXCEPTION_TEXT + " (WHG-007 a WHG-012 liberados)" : "") + (isMaster(currentAgent) ? " · ACESSO TOTAL — MESTRE" : "");
  var omegaBanner = document.getElementById("omegaExceptionBanner");
  if(omegaBanner) omegaBanner.classList.toggle("hidden", !hasOmegaException(currentAgent));
  var masterBanner = document.getElementById("masterBanner");
  if(masterBanner) masterBanner.classList.toggle("hidden", !isMaster(currentAgent));
  if(isMaster(currentAgent)){
    var gFiles = document.getElementById("guideFilesLi");
    if(gFiles) gFiles.innerHTML = "<strong>Arquivos Secretos</strong> mostra TODOS os documentos para o Mestre — WHG-001 a WHG-012, Sistema Documental, Índice Mestre, Modelos Operacionais e relatórios — sem nenhum bloqueio por clearance.";
    var gWhog = document.getElementById("guideWhogereLi");
    if(gWhog) gWhog.innerHTML = "<strong>Arquivo Whogere</strong> reúne, na íntegra, os Rituais do Religioso e do Ocultista (clearance 3), o Monstruário, as Entidades, o Ressuscitador e as Ferramentas (clearance 5). Para o Mestre, TODAS as subseções abrem sem bloqueio por clearance; para os demais agentes, documento acima do clearance fica bloqueado — e clicar nele dispara a detecção, como nos Arquivos Secretos.";
    var wIntro = document.getElementById("whogereIntro");
    if(wIntro) wIntro.textContent = "Arquivo integral do Projeto, preservado sem resumo e sem reescrita, conforme a Regra de Contradição do WHG/DOC. Toque em uma subseção para ler o texto completo. Como Mestre (ACESSO TOTAL), você abre TODAS as subseções — Rituais (clearance 3), Monstruário, Entidades, Tecnologias e Ferramentas (clearance 5) — sem nenhum bloqueio por clearance. Para os demais agentes, conteúdo acima do clearance fica bloqueado — e clicar nele dispara a detecção, como nos Arquivos Secretos.";
  }
  buildDocGrid(document.getElementById("documentGrid"), DOCUMENTS, false);
  if(typeof appendReportCards === "function") appendReportCards();
  if(typeof renderModelEditors === "function") renderModelEditors();
  if(typeof renderModelInbox === "function") renderModelInbox();
  renderAgentList();
  if(typeof renderBossOptions === "function") renderBossOptions();
}
/* ================= DOCUMENTOS OFICIAIS — papel, selo, carimbo e estrutura ================= */
var docSealCount = 0;
function docSealSVG(){
  docSealCount++;
  var id = "sealArc" + docSealCount;
  return '<svg viewBox="0 0 120 120" role="img" aria-label="Selo oficial do Governo de Echo Valley">'
    + '<defs><path id="' + id + '" d="M60 15 a45 45 0 1 1 -0.01 0"/></defs>'
    + '<circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" stroke-width="2.4"/>'
    + '<circle cx="60" cy="60" r="52.5" fill="none" stroke="currentColor" stroke-width="1"/>'
    + '<circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" stroke-width="1.2"/>'
    + '<text font-family="monospace" font-size="8.6" font-weight="700" letter-spacing="1.7" fill="currentColor"><textPath href="#' + id + '">GOVERNO DE ECHO VALLEY · PROJETO WHORGOD ·</textPath></text>'
    + '<path d="M60 40 L63.5 52 L76 52 L66 59.5 L69.5 72 L60 64.5 L50.5 72 L54 59.5 L44 52 L56.5 52 Z" fill="currentColor" opacity=".85"/>'
    + '<path d="M40 86 a28 9 0 0 1 40 0" fill="none" stroke="currentColor" stroke-width="1.4"/>'
    + '</svg>';
}
function docStampFor(classification){
  var c = String(classification || "").toUpperCase();
  var niv = c.match(/NÍVEL\s*(\d)/);
  var sub = niv ? "NÍVEL " + niv[1] : "";
  if(/ÔMEGA/.test(c)) return { text: "NÍVEL ÔMEGA", sub: "ULTRASSECRETO", cls: "stamp-omega" };
  if(/ULTRASSECRETO|ULTRA SECRETO/.test(c)) return { text: "ULTRASSECRETO", sub: sub, cls: "stamp-ultra" };
  if(/SECRETO/.test(c)) return { text: "SECRETO", sub: sub, cls: "stamp-secret" };
  if(/MODELO/.test(c)) return { text: "MODELO OPERACIONAL", sub: "", cls: "stamp-model" };
  if(/CONFIDENCIAL|RESTRITO/.test(c)) return { text: /CONFIDENCIAL/.test(c) ? "CONFIDENCIAL" : "RESTRITO", sub: sub, cls: "stamp-conf" };
  if(/REGISTRO/.test(c)) return { text: "REGISTRO ESTRANHO", sub: "", cls: "stamp-ultra" };
  return { text: String(classification || "ARQUIVO").slice(0, 26), sub: sub, cls: "stamp-archive" };
}
var DOC_META_KEYS = { "DOCUMENTO Nº":1, "DOCUMENTO N°":1, "CLASSIFICAÇÃO":1, "NÍVEL DE ACESSO":1, "STATUS":1, "VERSÃO":1, "DATA":1, "HORA DE REGISTRO":1, "SETOR DE ORIGEM":1, "SETOR":1, "AUTOR":1, "FUNÇÃO":1, "REVISÃO":1, "DESTINATÁRIOS":1, "CÓPIA CONTROLADA":1, "CLEARANCE MÍNIMO":1, "CÓDIGO":1 };
function docIsSep(t){ return /^-{5,}$/.test(t) || /^={5,}$/.test(t) || /^_{5,}$/.test(t); }
function docMetaKV(t){
  var m = t.match(/^([^:]{2,34}):\s+(\S.*)$/);
  if(!m) return null;
  var key = m[1].trim().toUpperCase();
  return DOC_META_KEYS[key] ? [m[1].trim(), m[2].trim()] : null;
}
function docInline(s){
  var h = esc(s);
  h = h.replace(/\[([^\]]*(CLASSIFICADA|REMOVIDO|NÃO DISPONÍVEL|INDISPONÍVEL)[^\]]*)\]/g, '<span class="doc-redacted">[$1]</span>');
  return h;
}
function parseDocText(text){
  var lines = String(text || "").split(/\r?\n/);
  var meta = [], orgLines = [], i = 0;
  while(i < lines.length){
    var t = lines[i].trim();
    if(docIsSep(t)){ i++; break; }
    if(t === ""){
      var j = i + 1;
      while(j < lines.length && lines[j].trim() === "") j++;
      if(j < lines.length && (docMetaKV(lines[j].trim()) || docIsSep(lines[j].trim()))){ i++; continue; }
      i++; break;
    }
    var kv = docMetaKV(t);
    if(kv){ meta.push(kv); i++; continue; }
    if(orgLines.length < 3 && t.length <= 84 && t === t.toUpperCase() && /[A-ZÀ-Ú]/.test(t) && !/[.!?]$/.test(t)){ orgLines.push(t); i++; continue; }
    break;
  }
  return { orgLines: orgLines, meta: meta, body: docBodyHTML(lines.slice(i)) };
}
function docBodyHTML(lines){
  var out = [], para = [], list = null, defs = null, result = null;
  function flushPara(){
    if(!para.length) return;
    var shortHeads = para.every(function(l){ return l.length <= 48 && !/[.!?;:]$/.test(l); });
    if(shortHeads && para.length <= 3 && out.length && /doc-(list|fields)/.test(out[out.length - 1])){
      para.forEach(function(l){ out.push('<h4 class="doc-h4">' + docInline(l) + '</h4>'); });
    } else {
      out.push("<p>" + docInline(para.join(" ")) + "</p>");
    }
    para = [];
  }
  function flushList(){ if(list){ out.push('<ul class="doc-list">' + list.join("") + "</ul>"); list = null; } }
  function flushDefs(){ if(defs){ out.push('<dl class="doc-fields">' + defs.join("") + "</dl>"); defs = null; } }
  function flushResult(){ if(result){ if(result.text.length){ out.push('<p class="doc-result"><strong>' + esc(result.label) + '</strong>' + docInline(result.text.join(" ")) + "</p>"); } else { out.push('<h4 class="doc-h4">' + esc(result.label) + "</h4>"); } result = null; } }
  function flushAll(){ flushPara(); flushList(); flushDefs(); flushResult(); }
  function capsRatio(s){ var letters = s.replace(/[^A-Za-zÀ-ú]/g, ""); if(!letters) return 0; var up = letters.replace(/[^A-ZÀ-Ú]/g, ""); return up.length / letters.length; }
  var ALERT_H = /^(AVISO|REGRA IMPORTANTE|REGRA DO MESTRE|PERIGO|ATENÇÃO|IMPORTANTE)\b/;
  for(var i = 0; i < lines.length; i++){
    var t = lines[i].trim();
    if(t === ""){ flushAll(); continue; }
    if(docIsSep(t)){ flushAll(); out.push('<hr class="doc-hr" />'); continue; }
    var m;
    /* Teste de rolagem */
    m = t.match(/^Teste\s*:\s*(.*)$/i);
    if(m || /^1d20\s*\+/.test(t)){
      flushAll();
      var formula = m ? m[1].trim() : t;
      if(m && !formula && i + 1 < lines.length && /^1d20\s*\+/.test(lines[i + 1].trim())){ formula = lines[i + 1].trim(); i++; }
      if(formula) out.push('<div class="doc-test"><span>TESTE</span><code>' + esc(formula) + "</code></div>");
      continue;
    }
    /* Títulos numerados */
    m = t.match(/^(\d{1,2})\.\s+(.+)$/);
    if(m && t.length <= 84 && !/[.!?]$/.test(t) && (capsRatio(m[2]) > 0.72 || (t.length <= 56 && /^[A-ZÀ-Ú]/.test(m[2])))){
      flushAll();
      out.push('<h3 class="doc-h"><span class="doc-hnum">' + m[1] + '.</span> ' + docInline(m[2]) + "</h3>");
      continue;
    }
    /* Campo de formulário vazio (CHAVE:) — só quando há campos seguidos, como nos modelos */
    m = t.match(/^([A-ZÀ-Ú0-9][A-ZÀ-Ú0-9 \/\-]{1,30}):$/);
    if(m){
      var nf = i + 1;
      while(nf < lines.length && lines[nf].trim() === "") nf++;
      var nextIsField = nf < lines.length && /^([A-ZÀ-Ú0-9][A-ZÀ-Ú0-9 \/\-]{1,30}):$/.test(lines[nf].trim());
      if(defs || nextIsField){
        flushPara(); flushList(); flushResult();
        if(!defs) defs = [];
        defs.push('<div class="row"><dt>' + esc(m[1].trim()) + '</dt><dd><span class="doc-blank"></span></dd></div>');
        continue;
      }
    }
    /* Título em caixa alta */
    if(t.length <= 86 && t === t.toUpperCase() && /[A-ZÀ-Ú]/.test(t) && !/[.!?;]$/.test(t)){
      flushAll();
      var ht = t.replace(/:$/, "");
      if(/:$/.test(t)) out.push('<h4 class="doc-h4">' + docInline(ht) + "</h4>");
      else if(ALERT_H.test(ht)) out.push('<h4 class="doc-alert-h">⚠ ' + docInline(ht) + "</h4>");
      else out.push('<h3 class="doc-h">' + docInline(ht) + "</h3>");
      continue;
    }
    /* Rótulo de resultado (Falha:, Sucesso:, O problema:) */
    m = t.match(/^([^:]{2,32}):$/);
    if(m && !/\d/.test(m[1])){
      flushPara(); flushList(); flushDefs(); flushResult();
      result = { label: m[1].trim(), text: [] };
      continue;
    }
    /* Campo chave: valor */
    m = t.match(/^([^:]{2,30}):\s+(\S.*)$/);
    if(m && (m[1] === m[1].toUpperCase() || (/^[A-ZÀ-Ú]/.test(m[1]) && m[1].split(/\s+/).length <= 3)) && m[2].length <= 150){
      flushPara(); flushList(); flushResult();
      if(!defs) defs = [];
      defs.push('<div class="row"><dt>' + esc(m[1].trim()) + '</dt><dd>' + docInline(m[2].trim()) + "</dd></div>");
      continue;
    }
    /* Entrada com travessão (WHG-TEC — Técnico) */
    m = t.match(/^(.{2,28}?)\s+—\s+(.+)$/);
    if(m && !/[.,;:]/.test(m[1]) && m[1].split(/\s+/).length <= 4 && /[A-ZÀ-Ú0-9]/.test(m[1])){
      flushPara(); flushList(); flushResult();
      if(!defs) defs = [];
      defs.push('<div class="row"><dt>' + esc(m[1].trim()) + '</dt><dd>' + docInline(m[2].trim()) + "</dd></div>");
      continue;
    }
    /* Itens de lista */
    var item = null, check = false;
    if((m = t.match(/^[-•]\s+(.+)$/))) item = m[1];
    else if((m = t.match(/^☐\s*(.+)$/))){ item = m[1]; check = true; }
    else if((m = t.match(/^[a-z]\)\s+.+$/))) item = m[0];
    else if((m = t.match(/^\d+\.\s+.+$/)) && (list || t.length <= 70 || (i + 1 < lines.length && /^\d+\.\s/.test(lines[i + 1].trim())))) item = m[0];
    if(item !== null){
      flushPara(); flushDefs(); flushResult();
      if(!list) list = [];
      list.push(check ? '<li class="doc-check"><span class="box"></span>' + docInline(item) + "</li>" : "<li>" + docInline(item) + "</li>");
      continue;
    }
    /* Citação */
    if(/^[“"]/.test(t) && /[”"]$/.test(t) && t.length <= 220){ flushAll(); out.push('<blockquote class="doc-quote">' + docInline(t) + "</blockquote>"); continue; }
    /* Linha comum */
    if(result){ result.text.push(t); continue; }
    flushList(); flushDefs();
    para.push(t);
  }
  flushAll();
  return out.join("");
}
function officialDocHTML(o){
  var parsed = parseDocText(o.text || "");
  var stamp = o.stamp || docStampFor(o.classification || "");
  var rows = [];
  function row(k, v){ if(v) rows.push("<tr><th>" + esc(k) + "</th><td>" + esc(v) + "</td></tr>"); }
  /* Campos do cabeçalho original, na ordem em que aparecem no documento */
  var canon = { "DOCUMENTO Nº": o.number, "DOCUMENTO N°": o.number, "CLASSIFICAÇÃO": o.classification, "DATA": o.date, "AUTOR": o.author };
  var seenCanon = {};
  parsed.meta.forEach(function(kv){
    var nk = kv[0].toUpperCase();
    if(Object.prototype.hasOwnProperty.call(canon, nk) && canon[nk]){
      if(!seenCanon[nk]){
        var cv = String(canon[nk]).toUpperCase(), ev = String(kv[1]).toUpperCase();
        row(kv[0], (ev.indexOf(cv) === 0 && ev !== cv) ? kv[1] : canon[nk]);
        seenCanon[nk] = 1;
      }
      return;
    }
    row(kv[0], kv[1]);
  });
  if(o.number && !seenCanon["DOCUMENTO Nº"] && !seenCanon["DOCUMENTO N°"]) row("Documento nº", o.number);
  if(o.classification && !seenCanon["CLASSIFICAÇÃO"]) row("Classificação", o.classification);
  if(o.date && !seenCanon["DATA"]) row("Data", o.date);
  if(o.author && !seenCanon["AUTOR"]) row("Autor", o.author);
  row("Divisão / Setor", o.division);
  if(o.clearance) row("Clearance necessário", "Nível " + o.clearance);
  (o.metaRows || []).forEach(function(mr){ row(mr[0], mr[1]); });
  var h = '<article class="doc-paper' + (o.paperClass ? " " + o.paperClass : "") + '">'
    + '<header class="doc-letterhead"><div class="doc-seal">' + docSealSVG() + '</div>'
    + '<div class="doc-org"><p class="doc-org-name">REPÚBLICA DE ECHO VALLEY</p>'
    + '<p class="doc-org-sub">Governo do Estado · ' + esc(o.org || "Central de Arquivos") + "</p>"
    + '<p class="doc-org-lines">Documento oficial · Arquivo controlado · WHG/DOC</p></div>'
    + '<div class="doc-stamp ' + stamp.cls + '">' + esc(stamp.text) + (stamp.sub ? "<small>" + esc(stamp.sub) + "</small>" : "") + "</div></header>";
  if(parsed.orgLines.length) h += '<p class="doc-org-lines" style="text-align:center;margin:14px 0 0">' + parsed.orgLines.map(esc).join("<br />") + "</p>";
  h += '<h2 class="doc-title">' + esc(o.title || "") + "</h2>";
  if(rows.length) h += '<table class="doc-meta">' + rows.join("") + "</table>";
  h += '<div class="doc-body">' + parsed.body + "</div>";
  h += '<footer class="doc-footer"><p class="doc-foot-note">Arquivo oficial — Sistema Documental WHG/DOC<br />Cópia controlada · Reprodução não autorizada</p>'
    + (o.author ? '<div class="doc-sign"><div class="line"></div><p>' + esc(o.author) + (o.division ? "<br />" + esc(o.division) : "") + "<br />Assinatura registrada em arquivo</p></div>" : "")
    + "</footer></article>";
  return h;
}
function docBodyOnlyHTML(text){
  var parsed = parseDocText(text || "");
  var h = "";
  if(parsed.orgLines.length) h += parsed.orgLines.map(function(l){ return '<h3 class="doc-h">' + docInline(l) + "</h3>"; }).join("");
  if(parsed.meta.length){
    h += '<dl class="doc-fields">' + parsed.meta.map(function(kv){ return '<div class="row"><dt>' + esc(kv[0]) + "</dt><dd>" + docInline(kv[1]) + "</dd></div>"; }).join("") + "</dl>";
  }
  return h + parsed.body;
}
function openDocument(doc, isModel){
  if(!canAccessDoc(currentAgent, doc)){ triggerIntruder("TENTATIVA DE ACESSO A DOCUMENTO ACIMA DO CLEARANCE"); return; }
  readerReturnTab = isModel ? "models" : "files";
  document.getElementById("documentsView").classList.add("hidden");
  document.getElementById("modelsView").classList.add("hidden");
  document.getElementById("documentReader").classList.remove("hidden");
  document.getElementById("docBackBtn").textContent = isModel ? "← Voltar aos Modelos Operacionais" : "← Voltar aos Arquivos Confidenciais";
  document.getElementById("docPaper").innerHTML = officialDocHTML({
    org: "Projeto WHORGOD · Central de Arquivos",
    number: doc.code || doc.id || "",
    title: doc.title,
    classification: doc.classification,
    date: doc.created_at,
    author: doc.author,
    division: doc.category,
    clearance: doc.clearance_required,
    text: doc.textKey ? (DOC_TEXTS[doc.textKey] || "") : (doc.content || "")
  });
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}
function closeDocument(){
  document.getElementById("documentReader").classList.add("hidden");
  document.getElementById(readerReturnTab === "models" ? "modelsView" : "documentsView").classList.remove("hidden");
}
function lockPersonal(){
  document.getElementById("personalUnlocked").classList.add("hidden");
  document.getElementById("personalLocked").classList.remove("hidden");
  document.getElementById("personalCodeInput").value = "";
  document.getElementById("personalError").classList.add("hidden");
  updatePersonalAttempts();
}
function logout(){
  if(intruderActive) return;
  currentAgent = null;
  loginAttemptsLeft = LOGIN_MAX_ATTEMPTS;
  personalAttemptsLeft = PERSONAL_MAX_ATTEMPTS;
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
  document.getElementById("loginError").classList.add("hidden");
  updateLoginAttempts();
  lockPersonal();
  document.getElementById("documentReader").classList.add("hidden");
  setSecureTab("files");
  navigateTo("home");
}


/* ---------- Adicionar Agente (senha mestra) + Registros Estranhos ---------- */
function renderAgentList(){
  var el = document.getElementById("agentList");
  if(!el) return;
  el.innerHTML = USERS.map(function(u){
    var bossName = "—";
    if(u.boss){ for(var j=0;j<USERS.length;j++){ if(USERS[j].username===u.boss){ bossName = USERS[j].name + " (" + u.boss + ")"; break; } } }
    else if(u.bosses && u.bosses.length){ bossName = "Conselho Fundador (" + u.bosses.join(", ") + ")"; }
    var extra = (u.age ? ' · Idade: '+u.age+' anos' : '') + (u.secret ? ' · Segredo registrado' : '') + (u.loyalty ? ' · Lealdade: '+esc(u.loyalty) : '') + (hasOmegaException(u) ? ' · Exceção Ômega — acesso concedido por envolvimento direto na descoberta da Frequência Primeira (WHG-007 a WHG-012 liberados mesmo com clearance 6)' : '') + (isMaster(u) ? ' · ACESSO TOTAL — MESTRE · Mestre / Administrador do Sistema · vê todos os documentos, todos os relatórios, todo o mapa da sede e todas as abas' : '');
    return '<div class="agent-item"><h3>'+esc(u.name || u.username)+' <span style="color:#8fae94;font-family:var(--mono);font-size:12px">clearance '+u.clearance+'</span></h3><p>Identificação: '+esc(u.username)+' · Divisão: '+esc(u.division || "—")+' · Código pessoal: '+esc(u.personalCode || "—")+' · Superior direto: '+esc(bossName)+esc(extra)+'</p></div>';
  }).join("");
}
function renderStrangeRecords(){
  var el = document.getElementById("strangeList");
  if(!el || el.dataset.done) return;
  el.dataset.done = "1";
  el.innerHTML = STRANGE_RECORDS.map(function(r, idx){
    return officialDocHTML({
      org: "Central de Arquivos · Registros Estranhos",
      number: "RS-" + ("0" + (idx + 1)).slice(-2),
      title: r.title,
      classification: "REGISTRO ESTRANHO",
      metaRows: [["Registro", r.meta]],
      paperClass: "doc-paper--record",
      text: r.text
    });
  }).join("");
}
var addAgentFormEl = document.getElementById("addAgentForm");
if(addAgentFormEl){
  addAgentFormEl.addEventListener("submit", function(e){
    e.preventDefault();
    if(intruderActive) return;
    var msg = document.getElementById("addAgentMsg");
    var user = document.getElementById("naUser").value.trim();
    var pass = document.getElementById("naPass").value;
    var name = document.getElementById("naName").value.trim();
    var division = document.getElementById("naDivision").value.trim();
    var clearance = parseInt(document.getElementById("naClearance").value, 10) || 3;
    if(clearance < 1) clearance = 1; if(clearance > 7) clearance = 7;
    var code = document.getElementById("naCode").value.trim();
    var master = document.getElementById("naMaster").value;
    msg.classList.remove("hidden","ok","err");
    if(master !== "REMOVIDO"){
      msg.textContent = "Senha mestra incorreta. Agente não criado.";
      msg.classList.add("err");
      return;
    }
    if(!user || !pass){
      msg.textContent = "Preencha a identificação de agente e a senha do perfil para criar o agente.";
      msg.classList.add("err");
      return;
    }
    for(var i=0;i<USERS.length;i++){ if(USERS[i].username === user){ msg.textContent = "Já existe um agente com esta identificação. Agente não criado."; msg.classList.add("err"); return; } }
    var bossSel = document.getElementById("naBoss");
    var secretEl = document.getElementById("naSecret");
    var loyaltyEl = document.getElementById("naLoyalty");
    var secret = secretEl ? secretEl.value.trim() : "";
    var loyalty = loyaltyEl ? loyaltyEl.value : "";
    USERS.push({ username: user, password: pass, clearance: clearance, boss: bossSel ? bossSel.value : "", personalCode: code || "—", name: name || user, division: division || "Não informada", secret: secret, loyalty: loyalty, personalNotes: "Agente cadastrado pela Central de Arquivos.\nStatus: Ativo\nClearance: nível " + clearance + (secret ? "\nSegredo: " + secret : "") + (loyalty ? "\nLealdade: " + loyalty : "") });
    msg.textContent = "Agente criado com sucesso";
    msg.classList.add("ok");
    document.getElementById("naPass").value = "";
    document.getElementById("naMaster").value = "";
    renderAgentList();
  });
}

document.querySelectorAll("nav button[data-page]").forEach(function(button){
  button.addEventListener("click", function(){ navigateTo(button.getAttribute("data-page")); });
});
document.getElementById("restartBtn").addEventListener("click", function(){ restartSystem(); });
document.getElementById("articleBack").addEventListener("click", function(){ navigateTo(articleOrigin === "home" ? "home" : "news"); });
document.getElementById("secretTriggerBtn").addEventListener("click", function(){
  if(intruderActive) return;
  clickCounter++;
  if(clickCounter >= 5){
    secretUnlocked = true;
    document.getElementById("restrictedNavBtn").classList.remove("hidden");
    navigateTo(currentAgent ? "secure" : "restricted");
    clickCounter = 0;
  }
});
document.getElementById("loginForm").addEventListener("submit", function(e){
  e.preventDefault();
  if(intruderActive) return;
  var err = document.getElementById("loginError");
  err.classList.add("hidden");
  var u = document.getElementById("username").value.trim();
  var p = document.getElementById("password").value.trim();
  var found = null;
  for(var i=0;i<USERS.length;i++){ if(USERS[i].username===u && USERS[i].password===p){ found=USERS[i]; break; } }
  if(found){
    currentAgent = found;
    loginAttemptsLeft = LOGIN_MAX_ATTEMPTS;
    personalAttemptsLeft = PERSONAL_MAX_ATTEMPTS;
    updateLoginAttempts();
    renderAgentArea();
    lockPersonal();
    setSecureTab("files");
    navigateTo("secure");
  } else {
    loginAttemptsLeft--;
    updateLoginAttempts();
    if(loginAttemptsLeft <= 0){ triggerIntruder("3 TENTATIVAS DE LOGIN INVÁLIDAS"); return; }
    err.textContent = "Credenciais inválidas ou usuário não autorizado.";
    err.classList.remove("hidden");
  }
});
document.getElementById("personalForm").addEventListener("submit", function(e){
  e.preventDefault();
  if(intruderActive) return;
  var err = document.getElementById("personalError");
  err.classList.add("hidden");
  var code = document.getElementById("personalCodeInput").value.trim();
  if(currentAgent && code === currentAgent.personalCode){
    personalAttemptsLeft = PERSONAL_MAX_ATTEMPTS;
    updatePersonalAttempts();
    document.getElementById("personalTitle").textContent = "Área Pessoal — " + currentAgent.name;
    document.getElementById("personalInfo").innerHTML =
      "<p><strong>Identificação:</strong> "+esc(currentAgent.username)+"</p>"+
      "<p><strong>Divisão:</strong> "+esc(currentAgent.division)+"</p>"+
      "<p><strong>Clearance:</strong> Nível "+currentAgent.clearance+"</p>"+
      (hasOmegaException(currentAgent) ? "<p><strong>Exceção Ômega:</strong> "+esc(OMEGA_EXCEPTION_TEXT)+". Mesmo com clearance 6, você vê e abre os documentos WHG-007 a WHG-012 (ULTRASSECRETO / NÍVEL ÔMEGA, nível 7).</p>" : "")+
      (isMaster(currentAgent) ? "<p><strong>ACESSO TOTAL — MESTRE:</strong> Mestre / Administrador do Sistema. Você vê todos os documentos (WHG-001 a WHG-012, Arquivo Whogere, Registros Estranhos e Modelos), todos os relatórios de todos os agentes, todas as partes do mapa da sede e todas as abas da Central — sem bloqueio por clearance.</p>" : "")+
      "<p><strong>Código Pessoal:</strong> "+esc(currentAgent.personalCode)+"</p>"+
      "<hr /><p><strong>Notas pessoais / Missões:</strong></p>" + '<div class="doc-paper doc-paper--mini"><div class="doc-body">' + docBodyOnlyHTML(currentAgent.personalNotes) + "</div></div>";
    var hqSlot = document.getElementById("hqMapPersonal");
    if(hqSlot && typeof hqMapHTML === "function") hqSlot.innerHTML = hqMapHTML(currentAgent);
    document.getElementById("personalLocked").classList.add("hidden");
    document.getElementById("personalUnlocked").classList.remove("hidden");
  } else {
    personalAttemptsLeft--;
    updatePersonalAttempts();
    if(personalAttemptsLeft <= 0){ triggerIntruder("2 CÓDIGOS PESSOAIS INVÁLIDOS NA ÁREA PESSOAL"); return; }
    err.classList.remove("hidden");
  }
});
document.getElementById("citizenLoginForm").addEventListener("submit", function(e){
  e.preventDefault();
  if(intruderActive) return;
  var err = document.getElementById("citizenLoginError");
  err.classList.add("hidden");
  var u = document.getElementById("citUser").value.trim();
  var p = document.getElementById("citPass").value;
  var found = findCitizen(u);
  if(found && found.password === p){
    citizenLoginSuccess(found);
  } else {
    err.textContent = "usuário ou senha incorretos";
    err.classList.remove("hidden");
  }
});
document.getElementById("citizenRegisterForm").addEventListener("submit", function(e){
  e.preventDefault();
  if(intruderActive) return;
  var err = document.getElementById("citizenRegisterError");
  err.classList.add("hidden");
  var u = document.getElementById("regUser").value.trim();
  var name = document.getElementById("regName").value.trim();
  var cpf = document.getElementById("regCpf").value.trim();
  var birthRaw = document.getElementById("regBirth").value;
  var phone = document.getElementById("regPhone").value.trim();
  var email = document.getElementById("regEmail").value.trim();
  var street = document.getElementById("regStreet").value.trim();
  var number = document.getElementById("regNumber").value.trim();
  var cep = document.getElementById("regCep").value.trim();
  var district = document.getElementById("regDistrict").value.trim();
  var pass = document.getElementById("regPass").value;
  if(!u || !name || !cpf || !email || !street || !number || !cep || !district || !pass){
    err.textContent = "Preencha todos os campos obrigatórios do cadastro.";
    err.classList.remove("hidden");
    return;
  }
  if(findCitizen(u)){
    err.textContent = "Este usuário já está cadastrado. Tente entrar com sua senha.";
    err.classList.remove("hidden");
    return;
  }
  var birth = birthRaw, age = 0;
  if(birthRaw){
    var parts = birthRaw.split("-");
    if(parts.length === 3){
      birth = parts[2] + "/" + parts[1] + "/" + parts[0];
      age = 2026 - parseInt(parts[0], 10);
    }
  }
  var numDigits = (number || "000").replace(/\D/g, "").padStart(3, "0").slice(-3);
  var nc = {
    username: u, password: pass, name: name, age: age, cpf: cpf, birth: birth || "Não informada",
    phone: phone || "Não informado", email: email,
    address: { street: street, number: number, district: district, cep: cep },
    house: { area: 72, bedrooms: 2, bathrooms: 1, extras: ["Quintal"] },
    bills: [
      { type: "IPTU 2026", account: "Inscrição municipal " + numDigits, amount: "R$ 260,00", due: "20/12/2026", status: "pendente" },
      { type: "Água", account: "0042-" + numDigits, amount: "R$ 45,00", due: "10/12/2026", status: "pendente" },
      { type: "Energia", account: "8812-" + numDigits, amount: "R$ 110,00", due: "15/12/2026", status: "pendente" }
    ],
    documents: [
      { name: "CPF", detail: cpf + " · cadastro criado pelo portal do cidadão", status: "Regular" },
      { name: "Comprovante de residência", detail: street + ", " + number + " — " + district + " · CEP " + cep, status: "Atualizado em 2026" },
      { name: "Cadastro municipal do cidadão", detail: "Conta criada na Área do Cidadão do Portal Oficial de Echo Valley", status: "Ativo" }
    ],
    family: [ { who: "Composição", name: "Cadastro individual", note: "atualize no CRAS para incluir familiares" } ],
    vehicle: { type: "Nenhum", detail: "Sem veículo registrado" }
  };
  enrichCitizen(nc);
  CITIZENS.push(nc);
  citizenLoginSuccess(nc);
});
document.getElementById("newsSearch").addEventListener("input", renderFullNews);
document.getElementById("newsCatSelect").addEventListener("change", function(){ setNewsCategory(this.value); });
/* ---------- Acesso discreto: adicionar notícia (sessão) ---------- */
function todayBR(){
  var d = new Date();
  function p2(x){ return (x < 10 ? "0" : "") + x; }
  return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear();
}
function openNewsGate(){
  var ov = document.getElementById("newsGateOverlay");
  document.getElementById("newsGatePanel").classList.remove("hidden");
  document.getElementById("newsAddPanel").classList.add("hidden");
  document.getElementById("newsGateErr").textContent = "";
  document.getElementById("newsGatePass").value = "";
  ov.classList.remove("hidden");
  setTimeout(function(){ var i = document.getElementById("newsGatePass"); if(i) i.focus(); }, 30);
}
function closeNewsGate(){
  document.getElementById("newsGateOverlay").classList.add("hidden");
}
document.querySelectorAll("[data-news-gate]").forEach(function(b){
  b.addEventListener("click", openNewsGate);
});
document.querySelectorAll("[data-news-gate-close]").forEach(function(b){
  b.addEventListener("click", closeNewsGate);
});
document.getElementById("newsGateOverlay").addEventListener("click", function(e){
  if(e.target === this) closeNewsGate();
});
document.addEventListener("keydown", function(e){
  if(e.key === "Escape" && !document.getElementById("newsGateOverlay").classList.contains("hidden")) closeNewsGate();
});
document.getElementById("newsGateForm").addEventListener("submit", function(e){
  e.preventDefault();
  var v = document.getElementById("newsGatePass").value;
  if(v !== "REMOVIDO"){
    document.getElementById("newsGateErr").textContent = "senha incorreta";
    document.getElementById("newsGatePass").value = "";
    return;
  }
  document.getElementById("newsGateErr").textContent = "";
  document.getElementById("newsGatePanel").classList.add("hidden");
  document.getElementById("newsAddPanel").classList.remove("hidden");
  var dl = document.getElementById("nnCatList");
  dl.innerHTML = newsCategories().filter(function(c){ return c !== "Todas"; }).map(function(c){ return '<option value="'+esc(c)+'"></option>'; }).join("");
  var dateEl = document.getElementById("nnDate");
  if(!dateEl.value) dateEl.value = todayBR();
  document.getElementById("newsAddErr").textContent = "";
  setTimeout(function(){ var t = document.getElementById("nnTitle"); if(t) t.focus(); }, 30);
});
document.getElementById("newsAddForm").addEventListener("submit", function(e){
  e.preventDefault();
  var title = document.getElementById("nnTitle").value.trim();
  var date = document.getElementById("nnDate").value.trim() || todayBR();
  var cat = document.getElementById("nnCategory").value.trim();
  var bodyRaw = document.getElementById("nnBody").value.trim();
  var hidden = document.getElementById("nnHidden").value.trim();
  var err = document.getElementById("newsAddErr");
  if(!title || !cat || !bodyRaw){ err.textContent = "Preencha título, categoria e texto da notícia."; return; }
  var paras = bodyRaw.split(/\n\s*\n/).map(function(p){ return p.replace(/\s*\n\s*/g, " ").trim(); }).filter(function(p){ return p.length > 0; });
  if(!paras.length){ err.textContent = "Preencha título, categoria e texto da notícia."; return; }
  var excerpt = paras[0].length > 150 ? paras[0].slice(0, 147).trim() + "…" : paras[0];
  var item = { date: date, category: cat, title: title, excerpt: excerpt, body: paras };
  if(hidden) item.hiddenPhrase = hidden;
  NEWS.unshift(item);
  newsCategory = "Todas";
  document.getElementById("newsSearch").value = "";
  renderNewsFilters();
  renderFullNews();
  renderHomeNews();
  document.getElementById("newsAddForm").reset();
  closeNewsGate();
  var onHome = !document.getElementById("page-home").classList.contains("hidden");
  var onNews = !document.getElementById("page-news").classList.contains("hidden");
  if(!onHome && !onNews) navigateTo("news");
});
document.getElementById("mapSearch").addEventListener("input", renderMap);
(function(){
  var car = document.getElementById("carousel");
  car.addEventListener("mouseenter", function(){ carouselPause.hover = true; });
  car.addEventListener("mouseleave", function(){ carouselPause.hover = false; });
  car.addEventListener("focusin", function(){ carouselPause.focus = true; });
  car.addEventListener("focusout", function(e){
    if(e.relatedTarget && car.contains(e.relatedTarget)) return;
    carouselPause.focus = false;
  });
  car.addEventListener("touchstart", function(){
    carouselPause.touch = true;
    if(carouselTouchResumeTimer){ clearTimeout(carouselTouchResumeTimer); carouselTouchResumeTimer = null; }
  }, { passive: true });
  function endTouch(){
    if(carouselTouchResumeTimer) clearTimeout(carouselTouchResumeTimer);
    carouselTouchResumeTimer = setTimeout(function(){ carouselPause.touch = false; carouselTouchResumeTimer = null; }, 4000);
  }
  car.addEventListener("touchend", endTouch, { passive: true });
  car.addEventListener("touchcancel", endTouch, { passive: true });
})();

/* ---------- Cliques (delegação — sem handlers inline) ---------- */
document.addEventListener("click", function(e){
  if(intruderActive) return;
  var t = e.target && e.target.closest ? e.target.closest("[data-nav],[data-service],[data-campaign],[data-tab],[data-action],[data-step],[data-go],[data-ctab],[data-mystery]") : null;
  if(!t) return;
  if(t.hasAttribute("data-mystery")){ openMystery(t.getAttribute("data-mystery")); return; }
  if(t.hasAttribute("data-ctab")){ setCitizenTab(t.getAttribute("data-ctab")); return; }
  if(t.hasAttribute("data-nav")){ navigateTo(t.getAttribute("data-nav")); return; }
  if(t.hasAttribute("data-service")){ openService(t.getAttribute("data-service")); return; }
  if(t.hasAttribute("data-campaign")){ openCampaign(t.getAttribute("data-campaign")); return; }
  if(t.hasAttribute("data-tab")){ setSecureTab(t.getAttribute("data-tab")); return; }
  if(t.hasAttribute("data-step")){ stepSlide(parseInt(t.getAttribute("data-step"), 10)); return; }
  if(t.hasAttribute("data-go")){ goSlide(parseInt(t.getAttribute("data-go"), 10)); return; }
  var act = t.getAttribute("data-action");
  if(act === "close-mystery") closeMystery();
  else if(act === "logout") logout();
  else if(act === "close-doc") closeDocument();
  else if(act === "lock-personal") lockPersonal();
  else if(act === "citizen-logout") citizenLogout();
  else if(act === "pay-boleto"){ var bi = parseInt(t.getAttribute("data-idx"),10); var bb = currentCitizen && currentCitizen.boletos ? currentCitizen.boletos[bi] : null; if(bb && bb.status !== "pago"){ bb.status = "pago"; bb.paidReceipt = "Pagamento simulado confirmado em 09/12/2026 · " + bb.desc + " · Valor " + bb.valor + " · Boleto nº " + bb.numero + " · Autenticação EV-" + bb.numero.replace(/\D/g,"").slice(-6) + " · Guarde este comprovante."; renderCitizenPanel(); setCitizenTab("boletos"); } }
  else if(act === "via-boleto"){ var vi = parseInt(t.getAttribute("data-idx"),10); var vb = currentCitizen && currentCitizen.boletos ? currentCitizen.boletos[vi] : null; if(vb){ vb.showVia = !vb.showVia; renderCitizenPanel(); setCitizenTab("boletos"); } }
});

/* ---------- Olhos: aparições raras e breves ---------- */
function initWatcherEyes(){
  if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var el = document.getElementById("watcherEyes");
  if(!el) return;
  var spots = [
    { l: "3%", b: "5%" }, { r: "2.5%", t: "15%" }, { l: "1.5%", t: "41%" },
    { r: "4%", b: "10%" }, { l: "44%", b: "2.5%" }, { r: "1.5%", t: "58%" }
  ];
  function schedule(delay){ setTimeout(show, delay != null ? delay : 60000 + Math.random() * 80000); }
  function show(){
    if(intruderActive || document.hidden){ schedule(); return; }
    var s = spots[Math.floor(Math.random() * spots.length)];
    el.style.left = s.l || "auto";
    el.style.right = s.r || "auto";
    el.style.top = s.t || "auto";
    el.style.bottom = s.b || "auto";
    el.classList.add("show");
    var g = el.querySelector(".eyeG");
    setTimeout(function(){
      if(g){ g.style.transform = "scaleY(.06)"; setTimeout(function(){ g.style.transform = "scaleY(1)"; }, 190); }
    }, 1200 + Math.random() * 1000);
    setTimeout(function(){ el.classList.remove("show"); schedule(); }, 3000 + Math.random() * 1400);
  }
  schedule(40000 + Math.random() * 45000);
}

/* ---------- Olho Carmesim ASCII (arte gerada no portal) ---------- */
function crimsonArt(W, H, pdx, pdy, pscale){
  var cx = (W - 1) / 2, cy = (H - 1) / 2;
  var hhBase = H * 0.20, R = hhBase * 1.5;
  var pcx = pdx || 0, pcy = pdy || 0, prad = R * 0.40 * (pscale || 1);
  var rows = [];
  for(var y = 0; y < H; y++){
    var cells = [];
    for(var x = 0; x < W; x++){
      var px = (x - cx) * 0.55, py = y - cy;
      var d = Math.sqrt(px * px + py * py);
      var theta = Math.atan2(py, px === 0 ? 0.001 : px);
      var nx = px / (W * 0.30);
      var hh = hhBase * Math.pow(Math.max(0, 1 - nx * nx), 0.55);
      var ch = " ", cl = "";
      var petalEdge = H * 0.60 + Math.sin(theta * 5 + 0.6) * H * 0.10;
      var vineEdge = H * 0.88 + Math.sin(theta * 3 + 1.7) * H * 0.07;
      if(d > R + 1.5 && Math.abs(d - vineEdge) < 0.75){ ch = ":"; cl = "ce-vn"; }
      else if(d > R + 1.3 && Math.abs(d - petalEdge) < 0.95){ ch = "#"; cl = "ce-pt"; }
      else if(d > R + 1.3 && d < petalEdge - 0.9 && Math.sin(theta * 5 + 0.6) > -0.2){ ch = "+"; cl = "ce-pf"; }
      if(Math.abs(nx) <= 1.05 && Math.abs(py) <= hh + 0.85){
        if(Math.abs(py) <= hh && Math.abs(nx) <= 1){
          var hx = (px - pcx) + R * 0.36, hy = (py - pcy) + R * 0.38;
          var pd = Math.sqrt((px - pcx) * (px - pcx) + (py - pcy) * (py - pcy));
          if(Math.sqrt(hx * hx + hy * hy) < 0.95){ ch = "*"; cl = "ce-gl"; }
          else if(pd < prad){ ch = " "; cl = ""; }
          else if(d < R * 0.68){ ch = "@"; cl = "ce-i1"; }
          else if(d < R * 0.88){ ch = "#"; cl = "ce-i2"; }
          else if(d < R){ ch = "%"; cl = "ce-i3"; }
          else if(Math.abs(py) > hh - 0.95){ ch = "*"; cl = "ce-ol"; }
          else { ch = ":"; cl = "ce-sc"; }
        } else { ch = "*"; cl = "ce-ol"; }
      }
      cells.push({ ch: ch, cl: cl });
    }
    var rowHtml = "", curCl = null, run = "";
    cells.forEach(function(c){
      if(c.cl === curCl){ run += c.ch; }
      else { if(run) rowHtml += curCl ? '<span class="' + curCl + '">' + run + "</span>" : run; curCl = c.cl; run = c.ch; }
    });
    if(run) rowHtml += curCl ? '<span class="' + curCl + '">' + run + "</span>" : run;
    rows.push(rowHtml);
  }
  return rows.join("\n");
}
function renderCrimsonArt(pdx, pdy, pscale){
  var big = document.getElementById("crimsonEyeArt");
  if(big) big.innerHTML = crimsonArt(45, 19, pdx, pdy, pscale);
  var small = document.getElementById("crimsonEyeArtSmall");
  if(small) small.innerHTML = crimsonArt(31, 13);
}
var crimsonTimers = [];
function crimsonLater(fn, ms){ crimsonTimers.push(setTimeout(fn, ms)); }
function hideCrimsonEye(){
  crimsonTimers.forEach(function(t){ clearTimeout(t); });
  crimsonTimers = [];
  var el = document.getElementById("crimsonEye");
  if(el) el.classList.remove("show", "alert");
}
function crimsonSetLid(art, v, dur){
  if(!art) return;
  art.style.transition = "transform " + dur + " ease-in-out";
  art.style.transform = "scaleY(" + v + ")";
}
function showCrimsonEye(alertMode){
  var el = document.getElementById("crimsonEye");
  if(el) el.classList.remove("svgmode");
  var art = document.getElementById("crimsonEyeArt");
  if(!el || !art) return;
  hideCrimsonEye();
  if(alertMode){
    el.classList.add("alert");
  } else {
    el.classList.remove("alert");
    var spots = [ { r: "2%", b: "7%" }, { l: "2%", t: "17%" }, { l: "2.5%", b: "12%" } ];
    var s = spots[Math.floor(Math.random() * spots.length)];
    el.style.left = s.l || "auto"; el.style.right = s.r || "auto";
    el.style.top = s.t || "auto"; el.style.bottom = s.b || "auto";
  }
  crimsonSetLid(art, 0.05, "0.1s");
  el.classList.add("show");
  crimsonLater(function(){ crimsonSetLid(art, 1, alertMode ? "0.8s" : "1.9s"); }, 60);
  crimsonLater(function(){ crimsonSetLid(art, 0.06, "0.18s"); crimsonLater(function(){ crimsonSetLid(art, 1, "0.3s"); }, 230); }, alertMode ? 1500 : 2900);
  if(!alertMode){
    crimsonLater(function(){ crimsonSetLid(art, 0.06, "0.18s"); crimsonLater(function(){ crimsonSetLid(art, 1, "0.3s"); }, 230); }, 5000);
    crimsonLater(function(){ crimsonSetLid(art, 0.05, "1.1s"); el.classList.remove("show"); }, 6400);
  }
}
function crimsonIntruder(){
  showCrimsonEye(true);
  crimsonLater(function(){
    var art = document.getElementById("crimsonEyeArt");
    crimsonSetLid(art, 0.05, "0.7s");
    var el = document.getElementById("crimsonEye");
    if(el) el.classList.remove("show");
  }, 2350);
}
function initCrimsonEye(){
  if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function schedule(delay){ setTimeout(show, delay != null ? delay : 130000 + Math.random() * 120000); }
  function show(){
    var secureVisible = !document.getElementById("page-secure").classList.contains("hidden");
    if(intruderActive || document.hidden || secureVisible){ schedule(); return; }
    showCrimsonEye(false);
    schedule();
  }
  schedule(75000 + Math.random() * 60000);
}


/* ---------- Mistérios públicos da cidade (Início, sem login) ---------- */
var MYSTERIES = [
  { id: "relogio", tag: "PRAÇA CENTRAL · 03:33", title: "O relógio da Praça Central parado às 03:33", short: "O relógio da torre parou às 03:33. Foi consertado três vezes. Nas três, voltou a parar no mesmo horário.", body: ["O relógio da Praça Central é o mais antigo de Echo Valley e, oficialmente, funciona perfeitamente — durante o dia. Quem passa pela praça de madrugada encontra os ponteiros parados às 03:33, mesmo nas noites em que a manutenção jura ter deixado o mecanismo revisado.", "A Prefeitura já trocou engrenagens, bateria e, em 2019, o relógio inteiro. O novo também parou às 03:33 na primeira semana. Os relojoeiros dizem que não há defeito. Os moradores mais antigos dizem outra coisa: que às 03:33 a cidade inteira fica quieta por alguns segundos, como se estivesse ouvindo alguma coisa.", "Se você passar pela praça nesse horário, repare: não é só o relógio que para. Os pássaros calam, o vento some — e, por um instante, dá para ouvir um zumbido grave vindo de nenhum lugar específico. Depois, tudo volta ao normal. Quase tudo."] },
  { id: "rua-sem-saida", tag: "CARTOGRAFIA · MAPAS", title: "A Rua Sem Saída que não aparece em alguns mapas", short: "Ela está no mapa oficial da Prefeitura. Em outros mapas, some. Quem mora nela recebe cartas normalmente — quase sempre.", body: ["A Rua Sem Saída existe: tem placa, tem casas, tem moradores que pagam IPTU e recebem correspondência. Mas abra dois mapas diferentes de Echo Valley e ela pode estar em um e faltar no outro, sem que ninguém saiba explicar qual versão está certa.", "As equipes de cartografia já refizeram o levantamento quatro vezes. Em cada uma, o número de casas da rua saiu diferente — sempre uma a mais, nunca uma a menos. A contagem oficial, por decisão interna, parou de ser atualizada.", "Moradores contam que, no fim da rua, às vezes se ouve um zumbido grave, como vento, mesmo sem vento nenhum. E que a placa da rua, de tempos em tempos, amanhece virada para a parede. A Prefeitura recoloca. Ela vira de novo. Você pode vê-la no Mapa da Cidade deste portal — se ela estiver lá hoje."] },
  { id: "radio-biblioteca", tag: "BIBLIOTECA PÚBLICA · ACERVO", title: "O rádio da Biblioteca que sintoniza sozinho uma estação sem nome", short: "Um rádio antigo, guardado no acervo, liga sozinho de vez em quando. A estação que ele sintoniza não tem nome, locutor nem intervalos.", body: ["Na sala de acervo da Biblioteca Pública há um rádio antigo, doado por uma família fundadora da cidade. Ele não fica ligado na tomada. Mesmo assim, funcionários já o encontraram ligado, sozinho, sintonizado numa estação que não consta em nenhuma lista.", "A estação sem nome transmite, na maior parte do tempo, apenas um ruído baixo, parecido com vento passando por um lugar fechado. De vez em quando, entre um ruído e outro, ouve-se algo que parece uma voz contando — devagar, sem pressa, sem nunca chegar a um número redondo.", "A bibliotecária-chefe mantém um caderno ao lado do rádio onde anota cada vez que ele liga sozinho: data, hora e o que se ouviu. O caderno já está no terceiro volume. A orientação oficial é simples e está escrita na primeira página: ouça, anote, não responda."] },
  { id: "zumbido", tag: "RELATOS · A CADA 22 MINUTOS", title: "O zumbido que os moradores ouvem a cada 22 minutos", short: "Um som grave, curto, que volta a cada 22 minutos. Nem todo mundo ouve. Quem ouve, ouve sempre no mesmo intervalo.", body: ["Há anos, moradores de bairros diferentes de Echo Valley relatam a mesma coisa: um zumbido grave e curto, de poucos segundos, que se repete a cada 22 minutos. Não é alto. É daqueles sons que você sente mais no peito do que no ouvido.", "A companhia de energia, a estação de rádio e a companhia de água já fizeram medições. Nenhum equipamento municipal emite nesse intervalo. Detalhe incômodo: os aparelhos de medição registram o zumbido também — mas sempre 22 minutos depois do horário que os moradores anotaram.", "Nem todo mundo ouve. Nas famílias em que alguém ouve, geralmente é uma pessoa só, e quase sempre a mesma. Se um dia você começar a ouvir, os moradores recomendam não contar os intervalos em voz alta. Ninguém sabe dizer exatamente por quê. Só recomendam."] },
  { id: "foto-antiga", tag: "MUSEU DA CIDADE · FOTOGRAFIA", title: "A foto antiga em que uma pessoa aparece em dois lugares ao mesmo tempo", short: "Na foto da fundação da cidade, exposta no Museu, a mesma pessoa aparece duas vezes: na praça e, ao fundo, na porta da igreja.", body: ["No Museu da Cidade está exposta a fotografia mais famosa de Echo Valley: a solenidade de fundação, na Praça Central, com dezenas de moradores posando para a câmera. Foi nessa foto que um visitante, anos atrás, reparou num detalhe que ninguém tinha visto.", "Um homem de chapéu escuro aparece em primeiro plano, entre as autoridades. E aparece de novo, ao fundo, na porta da Igreja Matriz — na mesma foto, com a mesma roupa, o mesmo chapéu e uma expressão ligeiramente diferente, como se na segunda aparição ele já soubesse que estava sendo fotografado.", "Os historiadores do museu oferecem explicações técnicas: dupla exposição, montagem da época, um irmão gêmeo não registrado. Todas são possíveis. Nenhuma explica por que, nas cópias da foto guardadas no arquivo, a figura do fundo muda de posição entre uma cópia e outra. A foto continua exposta. O museu só pede que ninguém bata palmas diante dela. Brincadeira dos funcionários. Provavelmente."] },
  { id: "fonte-do-vale", tag: "PRAÇA CENTRAL · NOITES SEM LUA", title: "A Fonte do Vale que muda de cor em noites sem lua", short: "A água da Fonte do Vale é transparente. Em noites sem lua, quem passa pela praça jura que ela fica de um tom que ninguém acerta nomear.", body: ["A Fonte do Vale, no centro da Praça Central, funciona com água tratada comum, analisada todo mês pela companhia municipal. Os relatórios são públicos e nunca apontaram nada fora do normal — nos dias em que foram coletados.", "Em noites sem lua, porém, moradores relatam que a água muda de cor. Não é verde, não é azul, não é exatamente vermelha. É um tom que as pessoas descrevem de jeitos diferentes e, ao mesmo tempo, parecidos: 'a cor de dentro de um olho fechado', disse uma moradora, e a frase ficou famosa na cidade.", "A Prefeitura já testou a iluminação da praça, trocou as lâmpadas e desligou a fonte por um mês inteiro. Na primeira noite sem lua depois da religação, a cor voltou. Hoje, em noites assim, é comum ver gente na praça só olhando a água. Ninguém entra. Ninguém joga moeda. Em Echo Valley, não se pede desejo para aquela fonte."] }
];
function renderMysteries(){
  var grid = document.getElementById("mysteryGrid");
  if(!grid) return;
  grid.innerHTML = MYSTERIES.map(function(m){
    return '<button type="button" class="mystery-card" data-mystery="'+m.id+'"><span class="m-tag">'+esc(m.tag)+'</span><h3>'+esc(m.title)+'</h3><p>'+esc(m.short)+'</p><span class="m-open">Ler o mistério →</span></button>';
  }).join("");
}
function openMystery(id){
  var m = null;
  for(var i=0;i<MYSTERIES.length;i++){ if(MYSTERIES[i].id===id){ m = MYSTERIES[i]; break; } }
  var panel = document.getElementById("mysteryPanel");
  if(!m || !panel) return;
  panel.innerHTML = '<span class="m-tag" style="font-family:var(--mono);font-size:11px;letter-spacing:.14em;color:#c9ab54;font-weight:700">'+esc(m.tag)+'</span><h3>'+esc(m.title)+'</h3>' + m.body.map(function(p){ return "<p>"+esc(p)+"</p>"; }).join("") + '<button type="button" class="m-close" data-action="close-mystery">Fechar este mistério</button>';
  panel.classList.remove("hidden");
  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function closeMystery(){
  var panel = document.getElementById("mysteryPanel");
  if(panel){ panel.classList.add("hidden"); panel.innerHTML = ""; }
}

/* ---------- Mistérios adicionais ---------- */
var STRANGE_RECORDS = [
  { title: "REGISTRO 03:33 — LOG DE PLANTÃO", meta: "Estação de Monitoramento · 14/07/2026 · 03:33", text: "03:33 — Todos os relógios da estação pararam ao mesmo tempo por 7 segundos.\n03:33 — O receptor ligou sozinho, sintonizado em 777.777 kHz.\n03:34 — Nenhum operador assumiu ter tocado no equipamento. O log foi preservado sem edição, conforme o WHG/DOC." },
  { title: "TRANSMISSÃO SEM REMETENTE", meta: "Canal Zero · origem não identificada", text: "Transmissão recebida sem remetente, sem código de estação e sem horário de envio válido.\nConteúdo integral: sete segundos de silêncio, um sopro — como vento — e uma única palavra, repetida três vezes, que a equipe optou por não transcrever neste registro.\nDiretriz WHG-012: não responder." },
  { title: "DOCUMENTO COM TRECHOS SUPRIMIDOS", meta: "Arquivo WHORGOD · cópia parcial", text: "Trecho preservado: '...o sinal não veio de fora do vale. Repetimos: [INFORMAÇÃO CLASSIFICADA].'\nO restante do parágrafo foi removido por ordem do Comando antes do arquivamento.\n[PARÁGRAFO REMOVIDO POR ORDEM DO COMANDO]\n[ANEXO NÃO DISPONÍVEL]" },
  { title: "ANOTAÇÃO DE MARGEM — WHG-012", meta: "Anotação manuscrita encontrada na cópia 02/03", text: "\"A transmissão pode estar aguardando resposta.\"\nA frase aparece escrita à mão, na margem da última página da Diretriz Permanente, com caneta que nenhum setor reconhece como sua.\nA anotação foi fotografada e a página, lacrada." },
  { title: "RELATO DE MORADOR — RUA DAS PALMEIRAS", meta: "Ouvidoria interna · protocolo reservado EV-0333", text: "Um morador da Rua das Palmeiras procurou a estação dizendo ter ouvido a frequência dentro de casa, sem rádio ligado: um zumbido grave, 'como vento passando por dentro da parede', por volta das 03:33.\nEle pediu apenas uma coisa: que não desligassem a transmissão, porque 'quando ela para, a casa fica quieta demais'." },
  { title: "REGISTRO DA RUA SEM SAÍDA", meta: "Setor de Cartografia · atualização recusada", text: "A Rua Sem Saída aparece nos mapas oficiais desde 1977, mas nenhuma equipe de campo confirma o número de casas nela.\nA cada levantamento, a contagem muda em uma casa — sempre para mais, nunca para menos.\nRecomendação: não atualizar o mapa à noite." },
  { title: "PACIENTE 07 — FICHA REMOVIDA", meta: "O Ressuscitador · nome removido dos registros · estado oficial: Morto · estado real: Desconhecido", text: "Nome: Removido dos registros.\nEstado oficial: Morto.\nEstado real: Desconhecido.\n\nPaciente 07 foi o primeiro caso em que o Ressuscitador apresentou uma recuperação completa.\n\nO problema: A pessoa que saiu da máquina sabia coisas que o paciente original nunca poderia saber.\n\nO caso foi encerrado.\nOs documentos desapareceram.\nO paciente também." },
  { title: "RETORNADO R-01 — OTÁVIO REIS (A TROCA)", meta: "O Ressuscitador · retorno tipo Troca · 3 retornos registrados · ficha da Divisão Médica (Helena Moraes)", text: "Nome: Otávio Reis, 47 anos, porteiro da Ala do Ressuscitador.\nTipo de retorno: Troca.\nQuantas vezes voltou: 3.\n\nO QUE LEMBRA: o som de cada porta da Ala, o nome de todos os plantonistas, o acidente da terceira vez (a explosão do gerador) em detalhes que a perícia não tem.\n\nO QUE PERDEU: o nome da esposa. Reconhece a mulher nas visitas, sabe que ela é importante, chora quando ela vai embora — mas o nome não volta, e ele se recusa a aprender de novo: 'se eu aprender, é outro nome. O dela eu perdi na máquina.'\n\nO QUE FOI TROCADO NELE: a mão esquerda. Não é a dele: é maior, tem uma cicatriz que ele nunca fez e, durante o sono, escreve. A equipe recolhe as folhas de manhã. Na maioria, é a letra dele. Em algumas, não é letra de ninguém da Ala.\n\nSituação atual: em serviço, na mesma portaria. Pede, por escrito, para não ser remontado uma quarta vez. O pedido está anexado à ficha. Ninguém respondeu." },
  { title: "RETORNADOS R-02 — MARTA E BRISA (A FUSÃO · OS COMPANHEIROS)", meta: "O Ressuscitador · retorno tipo Fusão · 2 retornos registrados (juntas) · ficha da Divisão Médica (Helena Moraes)", text: "Nomes: Marta Vieira, 34 anos, tratadora e adestradora dos cães de serviço — e Brisa, cadela de busca, 6 anos.\nTipo de retorno: Fusão (os Companheiros).\nQuantas vezes voltaram: 2 — sempre juntas.\n\nO ACIDENTE: o teto da sala de contenção cedeu sobre as duas durante um plantão. Estavam dentro do alcance da mesma câmara. A máquina remontou um organismo só: a cabeça e as patas dianteiras de Brisa saem do torso de Marta, e o coração da cadela bate em ritmo próprio sob as costelas dela.\n\nAS DUAS ESTÃO CONSCIENTES. Marta fala, trabalha e assina as duas fichas. Brisa fareja, sonha — e ouve a Frequência antes de qualquer aparelho da Ala: quando ela levanta a cabeça para uma parede vazia, a equipe registra o horário.\n\nO QUE MARTA LEMBRA: o acidente inteiro, o treinamento de Brisa, o nome de todos os cães que já passaram pela Ala.\nO QUE MARTA PERDEU: a voz. A garganta voltou ocupada pela fusão; ela se comunica por escrito e por uma prancheta que Brisa empurra com o focinho quando quer 'falar'.\nO QUE BRISA PERDEU: o medo. Cães de busca têm medo treinado de explosão e de altura. Brisa não tem mais nenhum dos dois. A equipe considera isso uma perda, não um ganho.\n\nProtocolo dos Companheiros aplicado: os dois nomes na mesma ficha, proibida qualquer tentativa de separação — desfazer a fusão mata as duas." },
  { title: "RETORNADO R-03 — O HOMEM DA MÁSCARA (RETORNO CONTAMINADO)", meta: "O Ressuscitador · retorno contaminado · 4 retornos registrados · nome preservado na ficha médica selada", text: "Nome: consta da ficha médica selada. Na Ala, todos o chamam pelo que a máquina fez dele.\nTipo de retorno: contaminado, progressivo.\nQuantas vezes voltou: 4.\n\nEra técnico de contenção. No segundo retorno, a máscara de proteção que ele usava no acidente foi remontada fundida ao rosto — não sobre a pele: como parte dela. Ele respira pela máscara. Ele enxerga pelas lentes. Não existe procedimento para removê-la, porque não existe mais uma fronteira clara entre a máscara e o rosto.\n\nO QUE LEMBRA: todos os protocolos de contenção, palavra por palavra, incluindo dois que foram revogados antes de ele nascer — a equipe está verificando esse detalhe em silêncio.\n\nO QUE PERDEU: o próprio rosto (não sabe mais como era) e a infância inteira. Diz que 'nasceu na segunda volta, com 31 anos e uma máscara'.\n\nDEFORMIDADE PROGRESSIVA: 1º retorno — cicatrizes fora do lugar. 2º — a máscara. 3º — a voz passou a sair pelo filtro, com um atraso curto, como uma transmissão. 4º — a equipe parou de registrar a coluna 'aparência' da ficha. A coluna continua lá. Vazia.\n\nRegra dele, aceita pela contenção: nenhum espelho na sala dele. O Agente Martin cumpre a regra sem ter dado a ordem." },
  { title: "RETORNADO R-04 — INÁCIO (O ECO)", meta: "O Ressuscitador · retorno tipo Eco · 1 retorno registrado · ficha cruzada com a do Paciente 07 por ordem do Dr. Arthur", text: "Nome: Inácio Prado, 29 anos, auxiliar de arquivo da Central.\nTipo de retorno: Eco.\nQuantas vezes voltou: 1.\n\nO corpo voltou íntegro — o retorno mais limpo da Ala, segundo os exames. O problema está no que veio junto: Inácio acorda toda noite às 03:33 sabendo o caminho de uma casa onde nunca morou, o nome de uma mulher que nunca conheceu e o peso exato de uma chave que não existe no chaveiro dele.\n\nO QUE LEMBRA: a própria vida, completa — e, por cima dela, trechos inteiros da vida de outra pessoa, com a mesma nitidez. Ele distingue os dois conjuntos. Quase sempre.\n\nO QUE PERDEU: a certeza. Responde por 'Inácio' e, às vezes, um segundo depois, por outro nome — que ele se recusa a dizer em voz alta e que a equipe se recusa a registrar.\n\nO QUE FOI FUNDIDO NELE: nada que os exames encontrem. O Dr. Arthur cruza esta ficha com a do Paciente 07: lá, quem saiu sabia coisas que o paciente original nunca poderia saber. Aqui, quem saiu sabe coisas de alguém que a máquina, oficialmente, nunca remontou.\n\nA entrevista de campo de Inácio está arquivada na íntegra. Na pergunta 4 — 'o que você ouve quando a sala fica em silêncio?' — ele respondeu: 'a outra metade desta conversa.'" }
];
PLACES.push({ id: "rua-sem-saida", anomaly: true, name: "Rua Sem Saída", cat: "Público", icon: "⌒", x: 54, y: 22, address: "Rua Sem Saída, s/n — entre a Av. Central e o beco da antiga estação", hours: "Via pública · sem horário de visitação recomendado", desc: "Uma rua curta que não consta igual em dois mapas seguidos de Echo Valley. Quem entra contando as casas de um lado costuma sair com um número diferente do outro. Moradores antigos evitam atravessá-la depois das 03:33 e dizem que, no fim dela, às vezes se ouve um zumbido grave, como vento — mesmo sem vento nenhum. A Prefeitura mantém a placa. A placa, de tempos em tempos, aparece virada para a parede." });
NEWS[1].body.push("Em letras miúdas, ao pé da via original do relatório arquivada na Biblioteca Pública, há uma anotação que não consta na versão digital: \"Se você chegou até aqui, não responda. A transmissão pode estar aguardando resposta.\" A Secretaria informou que não reconhece a anotação como parte do documento oficial.");
NEWS[0].body.push("Um detalhe menor, registrado no caderno do sineiro e republicado aqui a pedido dele: na semana do segundo adiamento, ele anotou apenas dois algarismos, lado a lado, sem nenhuma explicação ao lado: 33. \"Não era a hora\", disse o sineiro, quando perguntado. \"Era o que faltava dela.\"");
(function(){ for(var i=0;i<PLACES.length;i++){ if(PLACES[i].id==="rua-sem-saida"){ PLACES[i].desc += " Na placa torta da rua, riscado fundo no canto inferior, há um único algarismo repetido como quem conta sem querer ser ouvido: 0."; } } })();
if(DOC_TEXTS["WHG-003"]) DOC_TEXTS["WHG-003"] += "\n\nNOTA DE MARGEM — CÓPIA 02/03 (lápis, sem assinatura, preservada conforme WHG/DOC):\n\"terceiro — 3. Quem juntar os pedaços, não diga em voz alta.\"";


/* ---------- Olho Carmesim: SOMENTE por gatilho — pupila segue o cursor ---------- */
var eyeFollow = { active: false, x: window.innerWidth/2, y: window.innerHeight/3, tx: window.innerWidth/2, ty: window.innerHeight/3, ix: 0, iy: 0, tix: 0, tiy: 0, pupil: 13, raf: null, until: 0 };
document.addEventListener("mousemove", function(e){ eyeFollow.tx = e.clientX; eyeFollow.ty = e.clientY; });
document.addEventListener("touchmove", function(e){ if(e.touches && e.touches[0]){ eyeFollow.tx = e.touches[0].clientX; eyeFollow.ty = e.touches[0].clientY; } }, { passive: true });
function ceSetLids(v, dur){
  ["ceLidTop","ceLidBot"].forEach(function(id){
    var l = document.getElementById(id);
    if(l){ l.style.transition = "transform " + dur + " ease-in-out"; l.style.transformOrigin = (id === "ceLidTop" ? "50% 0%" : "50% 100%"); l.style.transform = "scaleY(" + v + ")"; }
  });
}
function ceBlinkOnce(){
  var art = document.getElementById("crimsonEyeArt");
  if(!art) return;
  crimsonSetLid(art, 0.06, "0.16s");
  crimsonLater(function(){ crimsonSetLid(art, 1, "0.3s"); }, 200);
}
function ceScheduleBlinks(){
  if(!eyeFollow.active) return;
  crimsonLater(function(){
    if(!eyeFollow.active) return;
    ceBlinkOnce();
    if(Math.random() < 0.22){ crimsonLater(function(){ if(eyeFollow.active) ceBlinkOnce(); }, 640); }
    ceScheduleBlinks();
  }, 1700 + Math.random() * 3800);
}
function eyeFollowLoop(){
  if(!eyeFollow.active) return;
  /* o corpo do olho se move pouco e devagar; quem se move de verdade é a pupila */
  eyeFollow.x += (eyeFollow.tx - eyeFollow.x) * 0.028;
  eyeFollow.y += (eyeFollow.ty - eyeFollow.y) * 0.028;
  var el = document.getElementById("crimsonEye");
  if(el){
    var w = el.offsetWidth || 340, h = el.offsetHeight || 210;
    el.style.left = Math.max(4, Math.min(window.innerWidth - w - 4, eyeFollow.x - w/2 + 80)) + "px";
    el.style.top = Math.max(4, Math.min(window.innerHeight - h - 4, eyeFollow.y - h/2 - 64)) + "px";
    el.style.right = "auto"; el.style.bottom = "auto";
    var cx = eyeFollow.tx - (parseFloat(el.style.left) || 0) - w/2;
    var cy = eyeFollow.ty - (parseFloat(el.style.top) || 0) - h/2;
    var mag = Math.sqrt(cx*cx + cy*cy) || 1;
    var reach = Math.min(1, mag / 240);
    var tOx = (cx / mag) * 2.7 * reach;
    var tOy = (cy / mag) * 1.45 * reach;
    eyeFollow.pox += (tOx - eyeFollow.pox) * 0.16;
    eyeFollow.poy += (tOy - eyeFollow.poy) * 0.16;
    var tScale = 1 + 0.15 * Math.sin(Date.now() / 1050) + (mag < 150 ? 0.38 : 0) + reach * 0.08;
    eyeFollow.pscale += (tScale - eyeFollow.pscale) * 0.08;
    var now = Date.now();
    if(now - (eyeFollow.lastRender || 0) > 80){
      eyeFollow.lastRender = now;
      var bigArt = document.getElementById("crimsonEyeArt");
      if(bigArt) bigArt.innerHTML = crimsonArt(45, 19, eyeFollow.pox, eyeFollow.poy, eyeFollow.pscale);
    }
  }
  if(Date.now() > eyeFollow.until){ stopCursorEye(); return; }
  eyeFollow.raf = requestAnimationFrame(eyeFollowLoop);
}
function stopCursorEye(){
  eyeFollow.active = false;
  if(eyeFollow.raf) cancelAnimationFrame(eyeFollow.raf);
  var el = document.getElementById("crimsonEye");
  var art = document.getElementById("crimsonEyeArt");
  crimsonSetLid(art, 0.05, "0.8s");
  if(el){ setTimeout(function(){ el.classList.remove("show","follow","svgmode"); crimsonSetLid(art, 1, "0.1s"); renderCrimsonArt(0, 0, 1); }, 430); }
}
function triggerCursorEye(){
  if(intruderActive) return;
  if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var el = document.getElementById("crimsonEye");
  if(!el) return;
  hideCrimsonEye();
  el.classList.remove("alert", "svgmode");
  el.classList.add("follow");
  eyeFollow.x = eyeFollow.tx; eyeFollow.y = eyeFollow.ty;
  eyeFollow.pox = 0; eyeFollow.poy = 0; eyeFollow.pscale = 1; eyeFollow.lastRender = 0;
  eyeFollow.active = true;
  eyeFollow.until = Date.now() + 11000;
  var art = document.getElementById("crimsonEyeArt");
  renderCrimsonArt(0, 0, 1);
  crimsonSetLid(art, 0.05, "0.05s");
  el.classList.add("show");
  crimsonLater(function(){ crimsonSetLid(art, 1, "1.4s"); }, 70);
  ceScheduleBlinks();
  eyeFollowLoop();
}
/* Gatilho 1: 3 cliques no selo ✦ do cabeçalho */
var sealClicks = 0, sealTimer = null;
function sealHit(){
  sealClicks++;
  if(sealTimer) clearTimeout(sealTimer);
  sealTimer = setTimeout(function(){ sealClicks = 0; }, 3000);
  if(sealClicks >= 3){ sealClicks = 0; triggerCursorEye(); }
}
var sealEl = document.getElementById("sealTrigger");
if(sealEl){ sealEl.addEventListener("click", sealHit); sealEl.addEventListener("keydown", function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); sealHit(); } }); }
/* Gatilho 2: clique no texto 777.777 kHz na área secreta */
var freqEl = document.getElementById("freqTrigger");
if(freqEl){ freqEl.addEventListener("click", function(){ triggerCursorEye(); }); freqEl.addEventListener("keydown", function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); triggerCursorEye(); } }); }

buildMapArt();
initMapPanZoom();
/* watcherEyes desativado: olhos nao aparecem aleatoriamente */
renderCrimsonArt();
/* crimson random desativado: olho somente por gatilho */
updateLoginAttempts();
updatePersonalAttempts();
renderMysteries();
renderHomeNews();
renderNewsFilters();
renderFullNews();
buildCarousel();
updateCarouselUI();
startCarouselTimer();
renderServices();
renderMapChips();
renderMap();
renderAccordion("accordion-government", GOVERNMENT_SECTIONS);
renderAccordion("accordion-laws", LAWS_SECTIONS);
renderAccordion("accordion-services", SERVICES_SECTIONS);
renderAccordion("accordion-transparency", TRANSPARENCY_SECTIONS);
