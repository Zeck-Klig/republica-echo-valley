/* ================= EXPANSÃO v30 — FICHA ORGANIZADA NA SESSÃO SECRETA + CADERNO DE ANOTAÇÕES ================= */

/* ---------- 2) Mesma organização da ficha do portal comum dentro da sessão secreta ---------- */
function fichaEnhanceSecret(slot, username){
  if(!slot || !username) return;
  var c = findCitizen(username);
  if(!c) return;
  var ficha = whgFichaOf(c.username);
  if(!ficha || !ficha.classe || !WHG_CLASSES[ficha.classe]) return;
  var paper = slot.querySelector(".doc-paper");
  if(!paper) return;
  if(typeof fichaEnhance === "function" && !paper.querySelector(".ficha-head")){
    fichaEnhance(paper, ficha, c);
    var head = paper.querySelector(".ficha-head");
    var form = paper.querySelector("#resFichaForm, #citFichaForm");
    if(head && form) form.insertBefore(head, form.firstChild);
  }
  if(!paper.querySelector(".nb-master-slot")){
    var d = document.createElement("div");
    d.className = "nb-master-slot";
    var inv = paper.querySelector(".inv-block");
    if(inv && inv.nextSibling) paper.insertBefore(d, inv.nextSibling); else paper.appendChild(d);
    nbRender(d, "cit:" + c.username, { readonly: true, ownerName: c.name, master: true });
  }
}
if(typeof resRenderFichaView === "function"){
  var _resFichaViewV30 = resRenderFichaView;
  resRenderFichaView = function(){
    _resFichaViewV30();
    fichaEnhanceSecret(document.getElementById("resFichaSlot"), (typeof resViewing !== "undefined" ? resViewing : null));
  };
}
if(typeof evCitResFichaRender === "function"){
  var _evCitFichaV30 = evCitResFichaRender;
  evCitResFichaRender = function(){
    _evCitFichaV30();
    fichaEnhanceSecret(document.getElementById("citResFichaSlot"), (typeof evCitViewing !== "undefined" ? evCitViewing : null));
  };
}

/* ---------- 5) Caderno de Anotações — dados ---------- */
function nbUid(p){ return p + Date.now().toString(36) + Math.floor(Math.random() * 9999); }
function nbNewPage(title){ return { id: nbUid("p"), title: title || "Nova página", text: "", images: [], list: [], marks: "", bookmark: false, updated: "" }; }
function nbLoad(owner){
  var all = evGet("notebooks", {});
  var nb = all[owner];
  if(!nb || !Array.isArray(nb.chapters) || !nb.chapters.length){
    nb = { chapters: [ { id: nbUid("c"), title: "Capítulo 1", pages: [ nbNewPage("Página 1") ] } ] };
    all[owner] = nb; evSet("notebooks", all);
  }
  nb.chapters.forEach(function(ch){ if(!Array.isArray(ch.pages) || !ch.pages.length) ch.pages = [ nbNewPage("Página 1") ]; ch.pages.forEach(function(p){ p.images = p.images || []; p.list = p.list || []; }); });
  return nb;
}
function nbSave(owner, nb){ var all = evGet("notebooks", {}); all[owner] = nb; evSet("notebooks", all); }
function nbStamp(){ return todayBR() + " · " + evNowTime(); }
function nbChips(marks){
  return (marks || "").split(",").map(function(x){ return x.trim(); }).filter(Boolean).map(function(x){ return '<span class="nb-chip">' + esc(x) + "</span>"; }).join("");
}
function nbHitsHTML(nb, q){
  if(!q) return "";
  var nq = norm(q), hits = [];
  nb.chapters.forEach(function(ch, ci){
    ch.pages.forEach(function(p, pi){
      var hay = p.title + " " + (p.text || "") + " " + (p.marks || "") + " " + (p.list || []).map(function(it){ return it.t; }).join(" ");
      if(norm(hay).indexOf(nq) >= 0) hits.push({ ci: ci, pi: pi, ch: ch.title, pg: p.title });
    });
  });
  if(!hits.length) return '<p class="nb-none">Nada encontrado neste caderno para “' + esc(q) + '”.</p>';
  return hits.map(function(h){ return '<button type="button" class="nb-hit" data-nb-act="jump" data-ch="' + h.ci + '" data-pg="' + h.pi + '">' + esc(h.pg || "Sem título") + "<small>" + esc(h.ch) + "</small></button>"; }).join("");
}
function nbRender(root, owner, opts){
  if(!root) return;
  opts = opts || {};
  root.setAttribute("data-nb-root", "1");
  root._nbOwner = owner;
  root._nbRO = !!opts.readonly;
  root._nbName = opts.ownerName || "";
  var st = root._st || (root._st = { ch: 0, pg: 0, q: "" });
  var nb = nbLoad(owner);
  if(st.ch >= nb.chapters.length) st.ch = nb.chapters.length - 1;
  if(st.ch < 0) st.ch = 0;
  var ch = nb.chapters[st.ch];
  if(st.pg >= ch.pages.length) st.pg = ch.pages.length - 1;
  if(st.pg < 0) st.pg = 0;
  var pg = ch.pages[st.pg];
  var ro = root._nbRO;
  var flatIdx = 0, flatTotal = 0, count = 0;
  nb.chapters.forEach(function(c2, i2){ c2.pages.forEach(function(p2, j2){ count++; if(i2 === st.ch && j2 === st.pg) flatIdx = count; }); });
  flatTotal = count;
  var chHtml = nb.chapters.map(function(c2, ci){
    var pages = c2.pages.map(function(p2, pi){
      return '<button type="button" class="nb-pg-link' + (ci === st.ch && pi === st.pg ? " on" : "") + '" data-nb-act="pg-sel" data-ch="' + ci + '" data-pg="' + pi + '">' + (p2.bookmark ? "★ " : "") + esc(p2.title || "Sem título") + "</button>";
    }).join("");
    return '<div class="nb-ch' + (ci === st.ch ? " on" : "") + '"><div class="nb-ch-head">'
      + (ro ? '<span class="nb-ch-name">' + esc(c2.title) + "</span>"
            : '<input type="text" class="nb-ch-title" data-nb-ch-title="' + ci + '" value="' + escA(c2.title) + '" aria-label="Nome do capítulo (renomear aqui)" />'
              + '<span class="nb-ch-btns"><button type="button" data-nb-act="ch-up" data-ch="' + ci + '" title="Mover capítulo para cima" aria-label="Mover capítulo para cima">↑</button><button type="button" data-nb-act="ch-down" data-ch="' + ci + '" title="Mover capítulo para baixo" aria-label="Mover capítulo para baixo">↓</button><button type="button" class="danger" data-nb-act="ch-del" data-ch="' + ci + '" title="Excluir capítulo" aria-label="Excluir capítulo">✕</button></span>')
      + '</div><div class="nb-pg-list">' + pages + "</div>"
      + (ci === st.ch && !ro ? '<button type="button" class="nb-mini-add" data-nb-act="pg-new">+ Nova página neste capítulo</button>' : "")
      + "</div>";
  }).join("");
  var pageHtml;
  if(ro){
    var roImgs = (pg.images || []).map(function(src){ return '<figure class="nb-img"><img src="' + src + '" alt="Imagem anexada à página" /></figure>'; }).join("");
    var roList = (pg.list || []).map(function(it){ return '<div class="nb-li-ro">' + (it.done ? "☑" : "☐") + " " + esc(it.t) + "</div>"; }).join("");
    pageHtml = '<div class="nb-page"><h4 class="nb-pg-h">' + (pg.bookmark ? "★ " : "") + esc(pg.title || "Sem título") + "</h4>"
      + '<div class="nb-pg-meta"><span>' + esc(ch.title) + "</span>" + (pg.updated ? "<span>Atualizada em " + esc(pg.updated) + "</span>" : "") + "</div>"
      + '<span class="nb-sec-label">Texto da página</span><div class="nb-ro-text">' + (pg.text ? esc(pg.text) : '<span class="nb-empty">Página sem texto.</span>') + "</div>"
      + (roImgs ? '<span class="nb-sec-label">Imagens</span><div class="nb-imgs">' + roImgs + "</div>" : "")
      + (roList ? '<span class="nb-sec-label">Lista</span>' + roList : "")
      + (pg.marks ? '<span class="nb-sec-label">Marcadores</span><div class="nb-chips">' + nbChips(pg.marks) + "</div>" : "")
      + '<div class="nb-page-foot"><button type="button" class="nb-nav-btn" data-nb-act="pg-prev"' + (flatIdx <= 1 ? " disabled" : "") + ">← Página anterior</button>"
      + '<button type="button" class="nb-nav-btn" data-nb-act="pg-next"' + (flatIdx >= flatTotal ? " disabled" : "") + ">Virar página →</button>"
      + '<span class="nb-count">Página ' + flatIdx + " de " + flatTotal + " do caderno</span></div></div>";
  } else {
    var imgs = (pg.images || []).map(function(src, ii){ return '<figure class="nb-img"><img src="' + src + '" alt="Imagem anexada à página" /><button type="button" data-nb-act="img-del" data-idx="' + ii + '" aria-label="Remover imagem">✕</button></figure>'; }).join("");
    var lis = (pg.list || []).map(function(it, ii){
      return '<div class="nb-li"><button type="button" class="nb-li-box" data-nb-act="li-toggle" data-idx="' + ii + '" aria-label="Marcar ou desmarcar item">' + (it.done ? "☑" : "☐") + '</button><input type="text" data-nb-li-text="' + ii + '" value="' + escA(it.t) + '"' + (it.done ? ' class="done"' : "") + ' /><button type="button" class="nb-li-del" data-nb-act="li-del" data-idx="' + ii + '" aria-label="Remover item da lista">✕</button></div>';
    }).join("");
    var moveOpts = nb.chapters.map(function(c2, ci){ return '<option value="' + ci + '"' + (ci === st.ch ? " selected" : "") + ">" + esc(c2.title) + "</option>"; }).join("");
    pageHtml = '<div class="nb-page">'
      + '<input type="text" class="nb-pg-title" data-nb-pg-title value="' + escA(pg.title || "") + '" placeholder="Título da página" aria-label="Título da página" />'
      + '<div class="nb-pg-meta"><span>' + esc(ch.title) + "</span>" + (pg.updated ? "<span>Atualizada em " + esc(pg.updated) + "</span>" : "<span>Página nova</span>")
      + '<button type="button" class="nb-mark-btn' + (pg.bookmark ? " on" : "") + '" data-nb-act="pg-mark">' + (pg.bookmark ? "★ Página marcada" : "☆ Marcar página") + "</button></div>"
      + '<span class="nb-sec-label">Texto da página</span><textarea class="nb-text" data-nb-pg-text placeholder="Escreva aqui o texto longo desta página… ele salva sozinho enquanto você escreve.">' + esc(pg.text || "") + "</textarea>"
      + '<span class="nb-sec-label">Imagens da página</span><div class="nb-imgs">' + imgs + '</div><label class="nb-upload" style="margin-top:10px">+ Adicionar imagem à página<input type="file" accept="image/*" data-nb-file /></label>'
      + '<span class="nb-sec-label">Lista</span><div>' + lis + '</div><div class="nb-li-add"><input type="text" data-nb-li-new placeholder="Novo item da lista…" aria-label="Novo item da lista" /><button type="button" data-nb-act="li-add">Adicionar</button></div>'
      + '<span class="nb-sec-label">Marcadores</span><input type="text" class="nb-marks-in" data-nb-pg-marks value="' + escA(pg.marks || "") + '" placeholder="Separados por vírgula — ex.: frequência, sonho, sessão 3" /><div class="nb-chips">' + nbChips(pg.marks) + "</div>"
      + '<div class="nb-page-foot"><button type="button" class="nb-nav-btn" data-nb-act="pg-prev"' + (flatIdx <= 1 ? " disabled" : "") + ">← Página anterior</button>"
      + '<button type="button" class="nb-nav-btn" data-nb-act="pg-next"' + (flatIdx >= flatTotal ? " disabled" : "") + ">Virar página →</button>"
      + '<label style="font-size:12px;font-weight:700;color:#46543f">Mover para o capítulo <select data-nb-pg-move aria-label="Mover página para outro capítulo">' + moveOpts + "</select></label>"
      + '<button type="button" class="nb-del-pg" data-nb-act="pg-del">Excluir página</button>'
      + '<span class="nb-count">Página ' + flatIdx + " de " + flatTotal + " do caderno</span></div></div>";
  }
  root.innerHTML = '<div class="nb">'
    + '<div class="nb-cover"><span class="nb-cover-k">Echo Valley · Registro pessoal</span><h3>Caderno de Anotações</h3><p>'
    + (root._nbName ? "De <strong>" + esc(root._nbName) + "</strong> · " : "")
    + (ro ? "Somente leitura — caderno de um morador-player, visível ao mestre como as fichas." : "Capítulos e páginas seus: escreva textos longos, anexe imagens, monte listas e marque páginas. Tudo salva automaticamente neste aparelho, separado por dono — só você vê o seu caderno.")
    + "</p></div>"
    + '<div class="nb-tools"><input type="search" data-nb-search placeholder="Buscar no caderno (títulos, textos, marcadores)…" value="' + escA(st.q) + '" aria-label="Buscar no caderno" /><span class="nb-saved" role="status">' + (ro ? "" : "Salvo automaticamente") + "</span></div>"
    + '<div class="nb-searchres">' + nbHitsHTML(nb, st.q) + "</div>"
    + '<div class="nb-main"><aside class="nb-chapters">' + chHtml + (ro ? "" : '<button type="button" class="nb-ch-new" data-nb-act="ch-new">+ Novo capítulo</button>') + '</aside>'
    + '<section class="nb-page-side">' + pageHtml + "</section></div></div>";
  if(st.flip){
    var pel = root.querySelector(".nb-page");
    if(pel) pel.classList.add("turn");
    st.flip = false;
  }
}
/* ---------- Virar de página: folha que gira sobre a espiral, nos dois sentidos ---------- */
function nbReducedMotion(){ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function nbFlat(nb){
  var f = [];
  nb.chapters.forEach(function(c2, i2){ c2.pages.forEach(function(p2, j2){ f.push([i2, j2]); }); });
  return f;
}
function nbSyncClone(src){
  var cl = src.cloneNode(true);
  var si = src.querySelectorAll("input,textarea,select"), ci = cl.querySelectorAll("input,textarea,select");
  si.forEach(function(el, i){
    var c = ci[i];
    if(!c) return;
    if(el.type === "file") return;
    if(el.type === "checkbox" || el.type === "radio"){ c.checked = el.checked; if(el.checked) c.setAttribute("checked", ""); else c.removeAttribute("checked"); return; }
    if(el.tagName === "SELECT"){ c.selectedIndex = el.selectedIndex; return; }
    c.value = el.value;
    if(el.tagName === "TEXTAREA") c.textContent = el.value;
    else c.setAttribute("value", el.value);
  });
  cl.querySelectorAll("[id]").forEach(function(n){ n.removeAttribute("id"); });
  return cl;
}
function nbMakeSheet(root, pageEl){
  var side = root.querySelector(".nb-page-side");
  if(!side || !pageEl) return null;
  pageEl.classList.add("nb-flip-sheet");
  var shade = document.createElement("div");
  shade.className = "nb-flip-shade";
  pageEl.appendChild(shade);
  side.appendChild(pageEl);
  return pageEl;
}
function nbAnimateSheet(sheet, fromDeg, toDeg, dur, done){
  var shade = sheet.querySelector(".nb-flip-shade");
  var anim = sheet.animate([
    { transform: "perspective(1400px) rotateY(" + fromDeg + "deg)" },
    { transform: "perspective(1400px) rotateY(" + toDeg + "deg)" }
  ], { duration: dur, easing: "ease-in-out", fill: "forwards" });
  if(shade) shade.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.5 }, { opacity: 0 }], { duration: dur, easing: "ease-in-out", fill: "forwards" });
  var finished = false;
  function end(){ if(finished) return; finished = true; if(done) done(); }
  if(anim) anim.onfinish = end;
  setTimeout(end, dur + 90);
}
function nbPageCloneFor(root, target){
  var tmp = document.createElement("div");
  tmp._st = { ch: target[0], pg: target[1], q: "" };
  nbRender(tmp, root._nbOwner, { readonly: root._nbRO, ownerName: root._nbName });
  var p = tmp.querySelector(".nb-page");
  return p ? nbSyncClone(p) : null;
}
function nbGoTo(root, nch, npg){
  var owner = root._nbOwner, ro = root._nbRO, st = root._st;
  var nb = nbLoad(owner);
  var flat = nbFlat(nb);
  var cur = 0, tgt = 0;
  flat.forEach(function(f, k){ if(f[0] === st.ch && f[1] === st.pg) cur = k; if(f[0] === nch && f[1] === npg) tgt = k; });
  if(tgt === cur) return;
  var dir = tgt > cur ? "next" : "prev";
  if(nbReducedMotion() || root.querySelector(".nb-flip-sheet")){
    st.ch = nch; st.pg = npg;
    nbRender(root, owner, { readonly: ro, ownerName: root._nbName });
    return;
  }
  if(dir === "next"){
    var oldPage = root.querySelector(".nb-page");
    var oldClone = oldPage ? nbSyncClone(oldPage) : null;
    st.ch = nch; st.pg = npg;
    nbRender(root, owner, { readonly: ro, ownerName: root._nbName });
    var sheet = oldClone ? nbMakeSheet(root, oldClone) : null;
    if(sheet) nbAnimateSheet(sheet, 0, -180, 560, function(){ sheet.remove(); });
  } else {
    var targetClone = nbPageCloneFor(root, [nch, npg]);
    var sheet2 = targetClone ? nbMakeSheet(root, targetClone) : null;
    if(!sheet2){
      st.ch = nch; st.pg = npg;
      nbRender(root, owner, { readonly: ro, ownerName: root._nbName });
      return;
    }
    sheet2.style.transform = "perspective(1400px) rotateY(180deg)";
    nbAnimateSheet(sheet2, 180, 0, 560, function(){
      st.ch = nch; st.pg = npg;
      nbRender(root, owner, { readonly: ro, ownerName: root._nbName });
      sheet2.remove();
    });
  }
}
/* Arrastar a borda da página: direita avança, esquerda volta — a folha acompanha o dedo/mouse */
var nbDrag = null;
document.addEventListener("pointerdown", function(e){
  if(nbDrag) return;
  var t = e.target;
  if(!t || !t.closest) return;
  var page = t.closest(".nb-page");
  if(!page || page.classList.contains("nb-flip-sheet")) return;
  if(t.closest("input,textarea,select,button,a,label,.nb-img,.nb-li,.nb-page-foot")) return;
  var root = page.closest("[data-nb-root]");
  if(!root || root.querySelector(".nb-flip-sheet")) return;
  var r = page.getBoundingClientRect();
  var x = e.clientX - r.left;
  var edge = x > r.width - 36 ? "next" : (x < 36 ? "prev" : null);
  if(!edge) return;
  var nb = nbLoad(root._nbOwner), st = root._st;
  var flat = nbFlat(nb), idx = 0;
  flat.forEach(function(f, k){ if(f[0] === st.ch && f[1] === st.pg) idx = k; });
  var tgt = edge === "next" ? idx + 1 : idx - 1;
  if(tgt < 0 || tgt >= flat.length) return;
  nbDrag = { root: root, page: page, edge: edge, startX: e.clientX, w: r.width, target: flat[tgt], angle: edge === "next" ? 0 : 180, active: false, sheet: null };
});
document.addEventListener("pointermove", function(e){
  if(!nbDrag) return;
  var d = nbDrag;
  var dx = e.clientX - d.startX;
  if(!d.active){
    if(Math.abs(dx) < 9) return;
    d.active = true;
    if(d.edge === "next"){
      var oldClone = nbSyncClone(d.page);
      d.root._st.ch = d.target[0]; d.root._st.pg = d.target[1];
      nbRender(d.root, d.root._nbOwner, { readonly: d.root._nbRO, ownerName: d.root._nbName });
      d.sheet = nbMakeSheet(d.root, oldClone);
    } else {
      var tgtClone = nbPageCloneFor(d.root, d.target);
      d.sheet = tgtClone ? nbMakeSheet(d.root, tgtClone) : null;
      if(d.sheet) d.sheet.style.transform = "perspective(1400px) rotateY(180deg)";
    }
    if(!d.sheet){ nbDrag = null; return; }
  }
  if(e.cancelable) e.preventDefault();
  var frac = dx / Math.max(120, d.w);
  if(d.edge === "next") d.angle = Math.max(-180, Math.min(0, frac * -180));
  else d.angle = Math.max(0, Math.min(180, 180 - frac * 180));
  d.sheet.style.transform = "perspective(1400px) rotateY(" + d.angle + "deg)";
  var sh = d.sheet.querySelector(".nb-flip-shade");
  if(sh) sh.style.opacity = String(Math.sin(Math.abs(d.angle) / 180 * Math.PI) * 0.55);
});
document.addEventListener("pointerup", function(){
  if(!nbDrag) return;
  var d = nbDrag;
  nbDrag = null;
  if(!d.active || !d.sheet) return;
  var complete = d.edge === "next" ? d.angle < -55 : d.angle < 125;
  var to = complete ? (d.edge === "next" ? -180 : 0) : (d.edge === "next" ? 0 : 180);
  var sheet = d.sheet;
  nbAnimateSheet(sheet, d.angle, to, 280, function(){
    if(d.edge === "next" && !complete){
      d.root._st.ch = d.root._st.ch; /* mantém */
      var flat = nbFlat(nbLoad(d.root._nbOwner));
      /* volta para a página anterior ao alvo: a atual renderizada é o alvo; restaura a anterior */
      var idx = 0;
      flat.forEach(function(f, k){ if(f[0] === d.root._st.ch && f[1] === d.root._st.pg) idx = k; });
      var back = flat[Math.max(0, idx - 1)];
      d.root._st.ch = back[0]; d.root._st.pg = back[1];
      nbRender(d.root, d.root._nbOwner, { readonly: d.root._nbRO, ownerName: d.root._nbName });
    }
    if(d.edge === "prev" && complete){
      d.root._st.ch = d.target[0]; d.root._st.pg = d.target[1];
      nbRender(d.root, d.root._nbOwner, { readonly: d.root._nbRO, ownerName: d.root._nbName });
    }
    sheet.remove();
  });
});
function nbFlashSaved(root){
  var sv = root.querySelector(".nb-saved");
  if(sv) sv.textContent = "Salvo automaticamente ✓ " + evNowTime();
}
function nbAddListItem(root){
  var inp = root.querySelector("[data-nb-li-new]");
  var v = inp ? inp.value.trim() : "";
  if(!v) return;
  var nb = nbLoad(root._nbOwner), st = root._st;
  var p = nb.chapters[st.ch].pages[st.pg];
  p.list = p.list || [];
  p.list.push({ t: v, done: false });
  p.updated = nbStamp();
  nbSave(root._nbOwner, nb);
  nbRender(root, root._nbOwner, { readonly: false, ownerName: root._nbName });
  var ni = root.querySelector("[data-nb-li-new]");
  if(ni) ni.focus();
}
function nbHandleFile(root, file){
  if(!file || !/^image\//.test(file.type)) return;
  var rd = new FileReader();
  rd.onload = function(){
    var img = new Image();
    img.onload = function(){
      var max = 760, w = img.width || 1, h = img.height || 1, sc = Math.min(1, max / Math.max(w, h));
      var cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(w * sc)); cv.height = Math.max(1, Math.round(h * sc));
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      var url = cv.toDataURL("image/jpeg", 0.78);
      var nb = nbLoad(root._nbOwner), st = root._st;
      var p = nb.chapters[st.ch].pages[st.pg];
      p.images = p.images || [];
      p.images.push(url);
      p.updated = nbStamp();
      nbSave(root._nbOwner, nb);
      nbRender(root, root._nbOwner, { readonly: false, ownerName: root._nbName });
    };
    img.src = rd.result;
  };
  rd.readAsDataURL(file);
}
document.addEventListener("click", function(e){
  var b = e.target && e.target.closest ? e.target.closest("[data-nb-act]") : null;
  if(!b) return;
  var root = b.closest("[data-nb-root]");
  if(!root) return;
  var owner = root._nbOwner, ro = root._nbRO, st = root._st;
  var nb = nbLoad(owner);
  var act = b.getAttribute("data-nb-act");
  var ci = b.hasAttribute("data-ch") ? parseInt(b.getAttribute("data-ch"), 10) : st.ch;
  var pi = b.hasAttribute("data-pg") ? parseInt(b.getAttribute("data-pg"), 10) : 0;
  function rerender(flip){ if(flip) st.flip = true; nbRender(root, owner, { readonly: ro, ownerName: root._nbName }); }
  if(act === "pg-sel"){ nbGoTo(root, ci, pi); return; }
  if(act === "jump"){ st.q = ""; nbGoTo(root, ci, pi); return; }
  if(act === "pg-prev" || act === "pg-next"){
    var flat = nbFlat(nb);
    var idx = 0;
    flat.forEach(function(f, k){ if(f[0] === st.ch && f[1] === st.pg) idx = k; });
    idx = act === "pg-next" ? Math.min(flat.length - 1, idx + 1) : Math.max(0, idx - 1);
    nbGoTo(root, flat[idx][0], flat[idx][1]);
    return;
  }
  if(ro) return;
  if(act === "ch-new"){
    nb.chapters.push({ id: nbUid("c"), title: "Capítulo " + (nb.chapters.length + 1), pages: [ nbNewPage("Página 1") ] });
    st.ch = nb.chapters.length - 1; st.pg = 0;
    nbSave(owner, nb); rerender(true); return;
  }
  if(act === "ch-up" && ci > 0){
    var t1 = nb.chapters[ci - 1]; nb.chapters[ci - 1] = nb.chapters[ci]; nb.chapters[ci] = t1;
    if(st.ch === ci) st.ch = ci - 1; else if(st.ch === ci - 1) st.ch = ci;
    nbSave(owner, nb); rerender(false); return;
  }
  if(act === "ch-down" && ci < nb.chapters.length - 1){
    var t2 = nb.chapters[ci + 1]; nb.chapters[ci + 1] = nb.chapters[ci]; nb.chapters[ci] = t2;
    if(st.ch === ci) st.ch = ci + 1; else if(st.ch === ci + 1) st.ch = ci;
    nbSave(owner, nb); rerender(false); return;
  }
  if(act === "ch-del"){
    if(b.getAttribute("data-confirm") === "1"){
      if(nb.chapters.length <= 1) nb.chapters[0] = { id: nbUid("c"), title: "Capítulo 1", pages: [ nbNewPage("Página 1") ] };
      else nb.chapters.splice(ci, 1);
      st.ch = 0; st.pg = 0;
      nbSave(owner, nb); rerender(true);
    } else { b.setAttribute("data-confirm", "1"); b.textContent = "?"; b.title = "Toque de novo para confirmar a exclusão do capítulo e de suas páginas"; }
    return;
  }
  if(act === "pg-new"){
    nb.chapters[st.ch].pages.push(nbNewPage("Nova página"));
    st.pg = nb.chapters[st.ch].pages.length - 1;
    nbSave(owner, nb); rerender(true); return;
  }
  if(act === "pg-del"){
    if(b.getAttribute("data-confirm") === "1"){
      var chA = nb.chapters[st.ch];
      if(chA.pages.length <= 1) chA.pages[0] = nbNewPage("Página 1");
      else chA.pages.splice(st.pg, 1);
      st.pg = 0;
      nbSave(owner, nb); rerender(true);
    } else { b.setAttribute("data-confirm", "1"); b.textContent = "Confirmar exclusão da página?"; }
    return;
  }
  if(act === "pg-mark"){
    var pm = nb.chapters[st.ch].pages[st.pg];
    pm.bookmark = !pm.bookmark; pm.updated = nbStamp();
    nbSave(owner, nb); rerender(false); return;
  }
  if(act === "img-del"){
    var pd = nb.chapters[st.ch].pages[st.pg];
    pd.images.splice(parseInt(b.getAttribute("data-idx"), 10), 1);
    pd.updated = nbStamp();
    nbSave(owner, nb); rerender(false); return;
  }
  if(act === "li-add"){ nbAddListItem(root); return; }
  if(act === "li-del"){
    var pl = nb.chapters[st.ch].pages[st.pg];
    pl.list.splice(parseInt(b.getAttribute("data-idx"), 10), 1);
    pl.updated = nbStamp();
    nbSave(owner, nb); rerender(false); return;
  }
  if(act === "li-toggle"){
    var pt = nb.chapters[st.ch].pages[st.pg];
    var it = pt.list[parseInt(b.getAttribute("data-idx"), 10)];
    if(it){ it.done = !it.done; pt.updated = nbStamp(); nbSave(owner, nb); rerender(false); }
    return;
  }
});
document.addEventListener("change", function(e){
  var el = e.target;
  if(!el || !el.closest) return;
  var root = el.closest("[data-nb-root]");
  if(!root || root._nbRO) return;
  var owner = root._nbOwner, st = root._st;
  if(el.hasAttribute("data-nb-file")){
    if(el.files && el.files[0]) nbHandleFile(root, el.files[0]);
    return;
  }
  var nb = nbLoad(owner);
  if(el.hasAttribute("data-nb-ch-title")){
    var ci = parseInt(el.getAttribute("data-nb-ch-title"), 10);
    if(nb.chapters[ci]){ nb.chapters[ci].title = el.value.trim() || nb.chapters[ci].title; nbSave(owner, nb); nbRender(root, owner, { readonly: false, ownerName: root._nbName }); }
    return;
  }
  var pg = nb.chapters[st.ch] && nb.chapters[st.ch].pages[st.pg];
  if(!pg) return;
  if(el.hasAttribute("data-nb-pg-title")){
    pg.title = el.value; pg.updated = nbStamp(); nbSave(owner, nb);
    var link = root.querySelector(".nb-pg-link.on");
    if(link) link.textContent = (pg.bookmark ? "★ " : "") + (pg.title || "Sem título");
    nbFlashSaved(root); return;
  }
  if(el.hasAttribute("data-nb-pg-marks")){
    pg.marks = el.value; pg.updated = nbStamp(); nbSave(owner, nb);
    var chips = root.querySelector(".nb-chips");
    if(chips) chips.innerHTML = nbChips(pg.marks);
    nbFlashSaved(root); return;
  }
  if(el.hasAttribute("data-nb-pg-move")){
    var target = parseInt(el.value, 10);
    if(target !== st.ch && nb.chapters[target]){
      var moved = nb.chapters[st.ch].pages.splice(st.pg, 1)[0];
      if(!nb.chapters[st.ch].pages.length) nb.chapters[st.ch].pages.push(nbNewPage("Página 1"));
      nb.chapters[target].pages.push(moved);
      st.ch = target; st.pg = nb.chapters[target].pages.length - 1;
      nbSave(owner, nb);
      st.flip = true;
      nbRender(root, owner, { readonly: false, ownerName: root._nbName });
    }
    return;
  }
  if(el.hasAttribute("data-nb-li-text")){
    var li = pg.list[parseInt(el.getAttribute("data-nb-li-text"), 10)];
    if(li){ li.t = el.value; pg.updated = nbStamp(); nbSave(owner, nb); nbFlashSaved(root); }
    return;
  }
});
document.addEventListener("input", function(e){
  var el = e.target;
  if(!el || !el.closest) return;
  if(el.hasAttribute("data-nb-search")){
    var root = el.closest("[data-nb-root]");
    if(!root) return;
    root._st.q = el.value;
    var res = root.querySelector(".nb-searchres");
    if(res) res.innerHTML = nbHitsHTML(nbLoad(root._nbOwner), el.value);
    return;
  }
  if(el.hasAttribute("data-nb-pg-text")){
    var root2 = el.closest("[data-nb-root]");
    if(!root2 || root2._nbRO) return;
    var nb = nbLoad(root2._nbOwner), st = root2._st;
    var pg = nb.chapters[st.ch] && nb.chapters[st.ch].pages[st.pg];
    if(!pg) return;
    pg.text = el.value; pg.updated = nbStamp();
    nbSave(root2._nbOwner, nb);
    nbFlashSaved(root2);
    return;
  }
});
document.addEventListener("keydown", function(e){
  var el = e.target;
  if(!el || !el.hasAttribute || !el.hasAttribute("data-nb-li-new")) return;
  if(e.key === "Enter"){
    e.preventDefault();
    var root = el.closest("[data-nb-root]");
    if(root) nbAddListItem(root);
  }
});

/* ---------- Caderno na Central (agente): aba própria + notas rápidas realocadas ---------- */
function nbRenderAgent(){
  var m = document.getElementById("agentNotebookMount");
  if(!m || typeof currentAgent === "undefined" || !currentAgent) return;
  nbRender(m, "agent:" + currentAgent.username, { ownerName: currentAgent.name });
}
var _setSecTabV30 = setSecureTab;
setSecureTab = function(tab){
  _setSecTabV30(tab);
  var nv = document.getElementById("notebookView");
  if(nv) nv.classList.toggle("hidden", tab !== "notebook");
  var tb = document.getElementById("tabNotebook");
  if(tb) tb.classList.toggle("active", tab === "notebook");
  if(tab === "notebook"){ if(typeof evRenderNotes === "function") evRenderNotes(); nbRenderAgent(); }
};
(function(){
  var mount = document.getElementById("agentNotesMount");
  var box = document.getElementById("agentNotesBox");
  if(mount && box) mount.appendChild(box);
  var un = document.getElementById("personalUnlocked");
  if(un && !document.getElementById("personalNbShortcut")){
    var card = document.createElement("div");
    card.id = "personalNbShortcut";
    card.className = "nb-shortcut";
    card.innerHTML = "<strong>Caderno de Anotações</strong><span>Suas notas rápidas e o seu caderno pessoal — capítulos, páginas, imagens, listas e marcadores — ficam numa seção própria da Central, no topo do menu, sem ficar escondidos aqui dentro.</span>"
      + '<button type="button" data-goto-notebook>Abrir meu Caderno de Anotações →</button>';
    un.insertBefore(card, un.firstChild);
  }
})();
document.addEventListener("click", function(e){
  var b = e.target && e.target.closest ? e.target.closest("[data-goto-notebook]") : null;
  if(b) setSecureTab("notebook");
});

/* ---------- Caderno do morador/player: aba própria + notas rápidas ---------- */
var citNoteEditing = null, citNoteQuery = "";
function citNotesList(){ if(!currentCitizen) return []; return (evGet("cit_notes", {}))[currentCitizen.username] || []; }
function citNotesSave(list){ if(!currentCitizen) return; var all = evGet("cit_notes", {}); all[currentCitizen.username] = list; evSet("cit_notes", all); }
function citNotesRender(){
  var box = document.getElementById("citNotesBox");
  if(!box || !currentCitizen) return;
  var notes = citNotesList();
  var shown = notes.filter(function(n){ return !citNoteQuery || norm(n.title + " " + n.body).indexOf(norm(citNoteQuery)) >= 0; });
  var h = '<h3>Notas rápidas</h3><p class="ev-notes-sub">Notas só suas, ' + esc(currentCitizen.name) + ': ficam guardadas neste aparelho, vinculadas ao seu login (' + esc(currentCitizen.username) + '), e nenhum outro morador as vê.</p>'
    + '<div class="ev-notes-tools"><input type="search" data-cnote-search placeholder="Buscar nas minhas notas…" aria-label="Buscar nas notas" value="' + escA(citNoteQuery) + '" /><button type="button" class="ev-note-new" data-cnote-new>+ Nova nota</button></div>';
  if(citNoteEditing !== null){
    var cur = citNoteEditing === "" ? { title: "", body: "" } : notes.filter(function(n){ return n.id === citNoteEditing; })[0];
    if(cur) h += '<form class="ev-note-editor" data-cnote-form><label for="citNoteTitle">Título</label><input type="text" id="citNoteTitle" name="title" value="' + escA(cur.title) + '" placeholder="Título da nota" /><label for="citNoteBody">Texto</label><textarea id="citNoteBody" name="body" placeholder="Escreva livremente…">' + esc(cur.body) + '</textarea><p class="ev-msg err hidden" data-cnote-msg style="color:#9e1b32"></p><div class="ev-actions"><button type="submit" class="ev-btn" style="background:#1d3a2a;color:#fff;border:1px solid #1d3a2a;padding:10px 16px;border-radius:4px;font-weight:700;cursor:pointer;min-height:44px">Salvar nota</button><button type="button" class="ev-btn ghost" data-cnote-cancel style="padding:10px 16px;border-radius:4px;font-weight:700;cursor:pointer;min-height:44px">Cancelar</button></div></form>';
  }
  if(!shown.length) h += '<p class="ev-notes-empty">' + (notes.length ? "Nenhuma nota encontrada com essa busca." : "Nenhuma nota ainda. Crie a primeira com o botão “+ Nova nota”.") + "</p>";
  h += shown.map(function(n){
    return '<article class="ev-note-card"><h4>' + esc(n.title || "(sem título)") + "</h4><small>" + esc(n.date) + (n.updated ? " · editada em " + esc(n.updated) : "") + '</small><p>' + esc(n.body) + '</p><div class="ev-note-actions"><button type="button" data-cnote-edit="' + n.id + '">Editar</button><button type="button" class="danger" data-cnote-del="' + n.id + '">Excluir</button></div></article>';
  }).join("");
  box.innerHTML = h;
  var si = box.querySelector("[data-cnote-search]");
  if(si) si.addEventListener("input", function(){ citNoteQuery = si.value; var pos = si.selectionStart; citNotesRender(); var nsi = box.querySelector("[data-cnote-search]"); if(nsi){ nsi.focus(); try{ nsi.setSelectionRange(pos, pos); }catch(e){} } });
}
function citCadernoRender(){
  var pane = document.getElementById("citizenPaneCaderno");
  if(!pane || !currentCitizen) return;
  if(pane.dataset.builtFor !== currentCitizen.username){
    pane.dataset.builtFor = currentCitizen.username;
    citNoteEditing = null; citNoteQuery = "";
    pane.innerHTML = "<h2>Caderno de Anotações</h2>"
      + '<p style="color:#51614e;line-height:1.65;max-width:760px">Sua seção pessoal no portal, em aba própria no topo do painel: primeiro as notas rápidas, depois o seu caderno — capítulos e páginas com textos longos, imagens, listas e marcadores. Só você vê o seu caderno; ele fica salvo neste aparelho, vinculado ao seu login.</p>'
      + '<div id="citNotesBox" class="ev-notes ev-notes--light"></div>'
      + '<div id="citNbMount" style="margin-top:26px"></div>';
  }
  citNotesRender();
  var m = document.getElementById("citNbMount");
  if(m) nbRender(m, "cit:" + currentCitizen.username, { ownerName: currentCitizen.name });
}
document.addEventListener("click", function(e){
  var t = e.target;
  if(!t || !t.closest) return;
  if(t.closest("[data-cnote-new]")){ citNoteEditing = ""; citNotesRender(); var ti = document.getElementById("citNoteTitle"); if(ti) ti.focus(); return; }
  var ed = t.closest("[data-cnote-edit]"); if(ed){ citNoteEditing = ed.getAttribute("data-cnote-edit"); citNotesRender(); return; }
  if(t.closest("[data-cnote-cancel]")){ citNoteEditing = null; citNotesRender(); return; }
  var del = t.closest("[data-cnote-del]");
  if(del){
    if(del.getAttribute("data-confirm") === "1"){
      var id = del.getAttribute("data-cnote-del");
      citNotesSave(citNotesList().filter(function(n){ return n.id !== id; }));
      if(citNoteEditing === id) citNoteEditing = null;
      citNotesRender();
    } else { del.setAttribute("data-confirm", "1"); del.textContent = "Confirmar exclusão?"; }
    return;
  }
});
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target.closest("[data-cnote-form]") : null;
  if(!f) return;
  e.preventDefault();
  var title = f.querySelector('[name="title"]').value.trim();
  var body = f.querySelector('[name="body"]').value.trim();
  var msg = f.querySelector("[data-cnote-msg]");
  if(!title && !body){ if(msg){ msg.textContent = "Escreva um título ou um texto para salvar a nota."; msg.classList.remove("hidden"); } return; }
  var notes = citNotesList();
  if(citNoteEditing){
    notes.forEach(function(n){ if(n.id === citNoteEditing){ n.title = title; n.body = body; n.updated = todayBR() + " · " + evNowTime(); } });
  } else {
    notes.unshift({ id: "n" + Date.now(), title: title, body: body, date: todayBR() + " · " + evNowTime() });
  }
  citNotesSave(notes);
  citNoteEditing = null;
  citNotesRender();
});
var _setCitTabV30 = setCitizenTab;
setCitizenTab = function(tab){
  _setCitTabV30(tab);
  var pane = document.getElementById("citizenPaneCaderno");
  if(pane) pane.classList.toggle("hidden", tab !== "caderno");
  if(tab === "caderno") citCadernoRender();
};
