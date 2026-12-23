/* ================= v31 — BLOGS DA CIDADE ================= */
function blogCoverURI(kind, label){
  var themes = {
    torre:["#12291e","#c9ab54","◷"], radio:["#0d1f14","#6cf2b0","◉"], jornal:["#241d10","#e8d48a","§"],
    lua:["#141b33","#f2d06b","☾"], casa:["#2a1414","#e06565","⌂"], rio:["#10303f","#9fc6dd","≈"],
    livro:["#1d3a2a","#c9ab54","▤"], microfone:["#33161f","#f2b13c","♪"], vale:["#20301c","#b9d3a4","▲"]
  };
  var t = themes[kind] || themes.vale;
  var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='" + t[0] + "'/><stop offset='1' stop-color='#060f09'/></linearGradient></defs>"
    + "<rect width='640' height='360' fill='url(#g)'/>"
    + "<circle cx='540' cy='64' r='30' fill='" + t[1] + "' opacity='0.85'/>"
    + "<path d='M0 292 L120 208 L230 268 L350 178 L470 252 L640 190 L640 360 L0 360 Z' fill='#000' opacity='0.35'/>"
    + "<text x='48' y='150' font-size='92' fill='" + t[1] + "' font-family='Georgia,serif'>" + t[2] + "</text>"
    + "<text x='50' y='216' font-size='30' fill='#f4efdc' font-family='Georgia,serif' font-weight='bold'>" + label + "</text>"
    + "<text x='50' y='330' font-size='15' fill='" + t[1] + "' font-family='monospace' letter-spacing='3'>ECHO VALLEY</text></svg>";
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
var BLOG_CATS = ["Cidade","Cultura","Mistérios do Vale","Bastidores","Comunidade","Saúde","Educação","Opinião"];
var BLOG_COVERS = [["torre","A Torre"],["radio","A Torre de Rádio"],["jornal","O Jornal"],["lua","A Lua do Vale"],["casa","A Casa"],["rio","O Rio Echo"],["livro","A Biblioteca"],["microfone","O Microfone"],["vale","O Vale"]];
function blogSeed(){
  return {
    blogs: [
      { id:"blog-jornal", name:"Gazeta do Vale — Blog", author:"Redação da Gazeta do Vale", ownerKey:"oficial", official:true, desc:"O blog do jornal da cidade: bastidores das reportagens, cartas dos leitores e o que não coube na edição impressa.", created:"01/12/2026" },
      { id:"blog-radio", name:"Voz da Cidade — Blog da Rádio", author:"Equipe da Voz da Cidade · 101,7 FM", ownerKey:"oficial", official:true, desc:"Bastidores da emissora municipal: a programação, os locutores, os recados dos ouvintes e as madrugadas da cabine 2.", created:"01/12/2026" }
    ],
    posts: [
      { id:"bp-j1", blogId:"blog-jornal", title:"O relógio da torre e a manutenção que nunca vem", cat:"Cidade", tags:["torre","centro","prefeitura"], cover:"torre", status:"pub", date:"08/12/2026", likes:[], agonyLink:false,
        body:"A Prefeitura adiou, pela quarta vez, a manutenção do relógio da torre da Praça Central. O comunicado oficial fala em 'aguardar peça de reposição'. A redação foi atrás da peça: ela chegou em março, está no almoxarifado e tem até número de patrimônio.\nQuem trabalha no almoxarifado, porém, conta outra história — a de que nenhum relojoeiro da cidade aceita subir na torre para fazer a troca. Um deles, o mais antigo, resumiu assim para a nossa reportagem: 'Relógio que marca certo o dia inteiro não precisa de peça. Precisa é que ninguém mexa no que ele faz de noite.'\nA Gazeta segue acompanhando. A torre, enquanto isso, segue marcando as horas — todas elas, inclusive as que não devia.",
        comments:[{ id:"bc-j1-1", author:"Marlene Q.", text:"Moro em frente à praça e confirmo: de madrugada o relógio tem um som diferente. Não é defeito, é outro relógio.", date:"08/12/2026", likes:3, replies:[{ id:"bc-j1-1r", author:"Redação da Gazeta do Vale", text:"Marlene, a redação quer ouvir você. Passe na sede da Gazeta quando puder.", date:"08/12/2026", likes:1 }] }] },
      { id:"bp-j2", blogId:"blog-jornal", title:"Finados no Vale da Serenidade: como foi a visita guiada deste ano", cat:"Cultura", tags:["cemitério","história","finados"], cover:"livro", status:"pub", date:"05/12/2026", likes:[], agonyLink:false,
        body:"A visita guiada anual ao Cemitério Municipal Vale da Serenidade reuniu 84 moradores — o maior público desde que a tradição começou. O roteiro passou pelos túmulos dos fundadores, pela ala das crianças e pelo jazigo da família Ferreira, onde a guia contou a história da primeira estação de rádio do vale.\nNa última parada, junto ao portão antigo, um dos visitantes perguntou por que certa lápide do fundo não entra no roteiro. A guia sorriu, disse 'essa é da parte nova' e encerrou a visita.\nA lápide em questão é de 1913. A redação confere, na próxima edição, o que a administração do cemitério tem a dizer.",
        comments:[] },
      { id:"bp-j3", blogId:"blog-jornal", title:"O zumbido das madrugadas: o que a redação apurou até agora", cat:"Mistérios do Vale", tags:["zumbido","madrugada","cartas"], cover:"lua", status:"pub", date:"09/12/2026", likes:[], agonyLink:false,
        body:"Nas últimas três semanas, a Gazeta recebeu 41 cartas e mensagens de moradores relatando o mesmo fenômeno: um zumbido grave, ouvido dentro de casa, entre 03h e 04h, que some quando se abre a janela.\nA redação cruzou os relatos. Eles vêm de todos os bairros, de casas com e sem rádio, de gente que dorme cedo e de gente que não dorme. O único ponto em comum: quem ouve, ouve sempre no mesmo horário — e quem anota a hora, anota sempre a mesma.\nNão publicaremos a hora. Quem vive no vale sabe. Quem não sabe, durma bem: é o melhor conselho que esta redação pode dar.",
        comments:[{ id:"bc-j3-1", author:"Seu Onofre", text:"Trabalho de madrugada há 31 anos. O zumbido não é o problema. O problema é quando ele para no meio, como quem espera resposta.", date:"09/12/2026", likes:7, replies:[] }] },
      { id:"bp-r1", blogId:"blog-radio", title:"Como escolhemos as músicas das madrugadas", cat:"Bastidores", tags:["programação","música","madrugada"], cover:"microfone", status:"pub", date:"07/12/2026", likes:[], agonyLink:false,
        body:"Muita gente pergunta como a Voz da Cidade monta a trilha das madrugadas. A resposta curta: com as fitas e os discos que a cidade nos deu. A resposta longa envolve a cabine 2, o arquivo de vinis da antiga estação e um caderno de pedidos que os ouvintes alimentam desde 1989.\nTem uma regra que nunca quebramos: entre 03h e 04h, a programação é só instrumental. Não é superstição da equipe — é respeito a quem está acordado a essa hora, trabalhando, cuidando de alguém, ou simplesmente ouvindo.\nE tem um pedido que nunca atendemos, embora chegue toda semana, sempre de vozes diferentes: o de tocar 'a fita do arquivo B'. O arquivo B não existe na nossa grade. Se você é um dos que pedem, escreva para a rádio: queremos entender.",
        comments:[] },
      { id:"bp-r2", blogId:"blog-radio", title:"A fita que a restauração não terminou", cat:"Bastidores", tags:["arquivo","restauração","fitas"], cover:"radio", status:"pub", date:"10/12/2026", likes:[], agonyLink:true,
        body:"O arquivo da Voz da Cidade guarda centenas de fitas das primeiras décadas da emissora. Este ano, começamos a digitalizar as mais antigas — sermões, jingles, a primeira transmissão da torre.\nUma delas, porém, a equipe de restauração preferiu devolver à caixa sem terminar o trabalho. O relatório interno diz apenas: 'o áudio do lado A não corresponde ao programa catalogado; o lado B não foi ouvido por decisão da equipe'.\nPublicamos abaixo o trecho restaurado do lado A, por transparência com os ouvintes. A decisão de ouvir é de cada um. A rádio recomenda fones — e recomenda, também, não ouvir depois das 03h.",
        comments:[{ id:"bc-r2-1", author:"Ouvinte da madrugada", text:"Ouvi. Não ouçam.", date:"10/12/2026", likes:12, replies:[{ id:"bc-r2-1r", author:"Equipe da Voz da Cidade", text:"Recebido. O comentário fica, o conselho também.", date:"10/12/2026", likes:4 }] }] },
      { id:"bp-r3", blogId:"blog-radio", title:"Recados dos ouvintes: o mural de dezembro", cat:"Comunidade", tags:["ouvintes","recados"], cover:"vale", status:"pub", date:"06/12/2026", likes:[], agonyLink:false,
        body:"Todo mês, a Voz da Cidade lê no ar uma seleção dos recados que chegam à emissora. Em dezembro, vocês pediram: mais música dos anos 80 nas manhãs, a volta do programa de cartas, e que o locutor da noite 'fale mais devagar, porque tem gente anotando'.\nAnotando o quê, a gente não perguntou. A gente nunca pergunta.\nObrigado por ouvirem. A cidade é de vocês; a frequência, a gente só toma conta.",
        comments:[] }
    ],
    follows: {},
    myBlogs: []
  };
}
var blogStore = evGet("blogs_v31", null);
if(!blogStore || !blogStore.blogs){ blogStore = blogSeed(); evSet("blogs_v31", blogStore); }
var blogView = { mode:"feed", postId:null, blogId:null, q:"", cat:"Todas", blogFilter:"todos", replyTo:null };
function blogSave(){ evSet("blogs_v31", blogStore); }
function blogIdentity(){ return (typeof currentCitizen !== "undefined" && currentCitizen) ? "cit:" + currentCitizen.username : "visitante"; }
function blogAuthorName(){ return (typeof currentCitizen !== "undefined" && currentCitizen) ? currentCitizen.name : ""; }
function blogIsMasterCit(){ return (typeof currentCitizen !== "undefined" && currentCitizen && currentCitizen.username === "REMOVIDO"); }
function blogCanManage(b){
  if(!b) return false;
  if(blogIsMasterCit()) return true;
  if(blogStore.myBlogs.indexOf(b.id) >= 0) return true;
  return (typeof currentCitizen !== "undefined" && currentCitizen && b.ownerKey === "cit:" + currentCitizen.username);
}
function blogById(id){ var f = null; blogStore.blogs.forEach(function(b){ if(b.id === id) f = b; }); return f; }
function postById(id){ var f = null; blogStore.posts.forEach(function(p){ if(p.id === id) f = p; }); return f; }
function blogExcerpt(p){ var t = (p.body || "").replace(/\n+/g, " "); return t.length > 150 ? t.slice(0, 150).trim() + "…" : t; }
function blogCoverSrc(p){
  if(!p.cover) return blogCoverURI("vale", "");
  if(p.cover.indexOf("data:") === 0) return p.cover;
  var b = blogById(p.blogId);
  return blogCoverURI(p.cover, b ? b.name.split("—")[0].trim() : "Echo Valley");
}
function blogVisiblePosts(){
  var idn = blogIdentity();
  return blogStore.posts.filter(function(p){
    if(p.status !== "pub"){ var b = blogById(p.blogId); if(!blogCanManage(b)) return false; }
    if(blogView.blogFilter !== "todos" && p.blogId !== blogView.blogFilter) return false;
    if(blogView.cat !== "Todas" && p.cat !== blogView.cat) return false;
    if(blogView.q){
      var q = norm(blogView.q);
      var b2 = blogById(p.blogId);
      var hay = norm(p.title + " " + p.body + " " + (p.tags || []).join(" ") + " " + (b2 ? b2.name + " " + b2.author : ""));
      if(hay.indexOf(q) < 0) return false;
    }
    return true;
  });
}
function blogRender(){
  var root = document.getElementById("blogRoot");
  if(!root) return;
  if(blogView.mode === "post") return blogRenderPost(root);
  if(blogView.mode === "editor") return blogRenderEditor(root);
  if(blogView.mode === "blogform") return blogRenderBlogForm(root);
  var idn = blogIdentity();
  var follows = blogStore.follows[idn] || [];
  var myBlog = blogStore.blogs.filter(function(b){ return blogCanManage(b); })[0];
  var h = '<div class="blog-toolbar"><input type="search" id="blogSearch" placeholder="Buscar nos blogs (título, texto, tags, autor)…" value="' + escA(blogView.q) + '" aria-label="Buscar nos blogs" />'
    + '<select id="blogCatSel" aria-label="Filtrar por categoria"><option value="Todas">Todas as categorias</option>' + BLOG_CATS.map(function(c){ return '<option value="' + esc(c) + '"' + (blogView.cat === c ? " selected" : "") + '>' + esc(c) + '</option>'; }).join("") + '</select>'
    + '<select id="blogBlogSel" aria-label="Filtrar por blog"><option value="todos">Todos os blogs</option>' + blogStore.blogs.map(function(b){ return '<option value="' + esc(b.id) + '"' + (blogView.blogFilter === b.id ? " selected" : "") + '>' + esc(b.name) + '</option>'; }).join("") + '</select>'
    + '<span class="blog-actions">'
    + (myBlog ? '<button type="button" class="btn btn-ghost" data-blog-act="newpost">+ Novo post</button>' : "")
    + '<button type="button" class="btn btn-ghost" data-blog-act="newblog">Criar meu blog</button></span></div>';
  h += '<div class="blog-blogs">' + blogStore.blogs.map(function(b){
    var n = blogStore.posts.filter(function(p){ return p.blogId === b.id && p.status === "pub"; }).length;
    var fol = follows.indexOf(b.id) >= 0;
    return '<article class="blog-blogcard"><h3>' + esc(b.name) + '</h3><p>' + esc(b.desc) + '</p><p class="blog-meta">por ' + esc(b.author) + ' · ' + n + (n === 1 ? " post publicado" : " posts publicados") + (b.official ? " · BLOG OFICIAL" : "") + '</p>'
      + '<button type="button" class="blog-follow' + (fol ? " on" : "") + '" data-blog-follow="' + esc(b.id) + '">' + (fol ? "✓ Seguindo" : "Seguir blog") + '</button>'
      + (blogCanManage(b) ? ' <button type="button" class="blog-mini-btn" data-blog-act="editblog" data-id="' + esc(b.id) + '">Editar blog</button>' + (b.official ? "" : ' <button type="button" class="blog-mini-btn" data-blog-act="delblog" data-id="' + esc(b.id) + '">Excluir</button>') : "")
      + '</article>';
  }).join("") + '</div>';
  var posts = blogVisiblePosts();
  if(!posts.length){ h += '<p class="blog-empty">Nenhum post encontrado com esses filtros. Tente outra busca — ou crie o primeiro post do seu blog.</p>'; }
  else {
    h += '<div class="blog-grid">' + posts.map(function(p){
      var b = blogById(p.blogId);
      var nc = (p.comments || []).reduce(function(a, c){ return a + 1 + (c.replies || []).length; }, 0);
      return '<button type="button" class="blog-card" data-blog-open="' + esc(p.id) + '"><img class="blog-cover" src="' + blogCoverSrc(p) + '" alt="" /><span class="blog-card-in">'
        + (p.status !== "pub" ? '<span class="blog-draft">RASCUNHO</span>' : "")
        + '<span class="blog-meta">' + esc(b ? b.name : "") + ' · ' + esc(p.date) + ' · ' + esc(p.cat) + '</span>'
        + '<h3>' + esc(p.title) + '</h3><p>' + esc(blogExcerpt(p)) + '</p>'
        + '<span class="blog-meta">por ' + esc(b ? b.author : "") + ' · ♥ ' + (p.likes || []).length + ' · ' + nc + (nc === 1 ? " comentário" : " comentários") + '</span></span></button>';
    }).join("") + '</div>';
  }
  root.innerHTML = h;
  var s = document.getElementById("blogSearch");
  if(s) s.addEventListener("input", function(){ blogView.q = s.value; blogRenderFeedOnly(); });
  var cs = document.getElementById("blogCatSel");
  if(cs) cs.addEventListener("change", function(){ blogView.cat = cs.value; blogRender(); });
  var bs = document.getElementById("blogBlogSel");
  if(bs) bs.addEventListener("change", function(){ blogView.blogFilter = bs.value; blogRender(); });
}
function blogRenderFeedOnly(){
  var root = document.getElementById("blogRoot");
  if(!root) return;
  var keepQ = blogView.q;
  blogRender();
  var s = document.getElementById("blogSearch");
  if(s){ s.focus(); s.setSelectionRange(s.value.length, s.value.length); }
}
function blogCommentHTML(c, postId, isReply){
  var idn = blogIdentity();
  var liked = (c.likedBy || []).indexOf(idn) >= 0;
  var h = '<div class="blog-comment"><p class="blog-meta"><strong>' + esc(c.author) + '</strong> · ' + esc(c.date)
    + ' · <button type="button" class="blog-mini-btn" data-blog-clike="' + esc(c.id) + '" data-post="' + esc(postId) + '">♥ ' + (c.likes || 0) + (liked ? " · você curtiu" : " · curtir") + '</button>'
    + (isReply ? "" : ' · <button type="button" class="blog-mini-btn" data-blog-reply="' + esc(c.id) + '">Responder</button>')
    + '</p><p>' + esc(c.text) + '</p>';
  if(!isReply && c.replies && c.replies.length){
    h += '<div class="blog-replies">' + c.replies.map(function(r){ return blogCommentHTML(r, postId, true); }).join("") + '</div>';
  }
  if(!isReply && blogView.replyTo === c.id){
    h += '<form class="blog-form" data-blog-replyform="' + esc(c.id) + '" style="margin-top:8px"><label>Sua resposta<input type="text" name="rtext" required maxlength="600" placeholder="Escreva a resposta…" /></label><span><button type="submit" class="btn btn-ghost">Responder</button></span></form>';
  }
  return h + '</div>';
}
function blogRenderPost(root){
  var p = postById(blogView.postId);
  if(!p){ blogView.mode = "feed"; return blogRender(); }
  var b = blogById(p.blogId);
  var idn = blogIdentity();
  var liked = (p.likes || []).indexOf(idn) >= 0;
  var h = '<div class="blog-reader"><button type="button" class="back" data-blog-act="back">← Todos os posts</button>'
    + '<img class="blog-cover" src="' + blogCoverSrc(p) + '" alt="" />'
    + '<span class="chip">' + esc(p.cat) + '</span>' + (p.status !== "pub" ? ' <span class="blog-draft">RASCUNHO</span>' : "")
    + '<h1 style="margin:10px 0 6px">' + esc(p.title) + '</h1>'
    + '<p class="blog-meta">' + esc(b ? b.name : "") + ' · por ' + esc(b ? b.author : "") + ' · ' + esc(p.date) + ((p.tags && p.tags.length) ? ' · ' + p.tags.map(function(t){ return "#" + esc(t); }).join(" ") : "") + '</p>'
    + '<div class="blog-body">' + (p.body || "").split(/\n+/).filter(function(x){ return x.trim(); }).map(function(par){ return "<p>" + esc(par) + "</p>"; }).join("") + '</div>'
    + (p.agonyLink ? '<p><button type="button" class="btn btn-ghost" data-agony-link>▶ Ouvir o trecho restaurado citado no post</button></p>' : "")
    + '<p><button type="button" class="blog-like' + (liked ? " on" : "") + '" data-blog-plike="' + esc(p.id) + '">♥ ' + (p.likes || []).length + (liked ? " · você curtiu" : " · curtir post") + '</button>'
    + (blogCanManage(b) ? ' <button type="button" class="blog-mini-btn" data-blog-act="editpost" data-id="' + esc(p.id) + '">Editar post</button> <button type="button" class="blog-mini-btn" data-blog-act="delpost" data-id="' + esc(p.id) + '">Excluir post</button>' : "")
    + '</p>'
    + '<div class="blog-comments"><h3 style="margin:0 0 12px">Comentários</h3>'
    + (p.comments || []).map(function(c){ return blogCommentHTML(c, p.id, false); }).join("")
    + '<form class="blog-form" data-blog-commentform><label>Comentar como<input type="text" name="cauthor" value="' + escA(blogAuthorName()) + '" placeholder="Seu nome" required maxlength="60" /></label><label>Comentário<textarea name="ctext" required maxlength="1200" style="min-height:90px" placeholder="Escreva seu comentário…"></textarea></label><span><button type="submit" class="primary">Publicar comentário</button></span></form>'
    + '</div></div>';
  root.innerHTML = h;
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}
function blogRenderEditor(root){
  var p = blogView.postId ? postById(blogView.postId) : null;
  var myBlogs = blogStore.blogs.filter(function(b){ return blogCanManage(b); });
  if(!myBlogs.length){ blogView.mode = "feed"; return blogRender(); }
  var curBlog = p ? p.blogId : myBlogs[0].id;
  var coverOpts = BLOG_COVERS.map(function(c){ return '<option value="' + c[0] + '"' + (p && p.cover === c[0] ? " selected" : "") + '>' + c[1] + '</option>'; }).join("");
  root.innerHTML = '<div class="blog-reader"><button type="button" class="back" data-blog-act="back">← Todos os posts</button>'
    + '<h1 style="margin:8px 0 14px">' + (p ? "Editar post" : "Novo post") + '</h1>'
    + '<form class="blog-form" data-blog-postform>'
    + '<label>Blog<select name="blogId">' + myBlogs.map(function(b){ return '<option value="' + esc(b.id) + '"' + (curBlog === b.id ? " selected" : "") + '>' + esc(b.name) + '</option>'; }).join("") + '</select></label>'
    + '<label>Título<input type="text" name="title" required maxlength="120" value="' + escA(p ? p.title : "") + '" placeholder="Título do post" /></label>'
    + '<label>Categoria<select name="cat">' + BLOG_CATS.map(function(c){ return '<option value="' + esc(c) + '"' + (p && p.cat === c ? " selected" : "") + '>' + esc(c) + '</option>'; }).join("") + '</select></label>'
    + '<label>Tags (separadas por vírgula)<input type="text" name="tags" maxlength="120" value="' + escA(p ? (p.tags || []).join(", ") : "") + '" placeholder="ex.: torre, madrugada, cartas" /></label>'
    + '<label>Imagem de capa<select name="cover">' + coverOpts + '</select></label>'
    + '<label>…ou envie a sua capa<input type="file" accept="image/*" data-blog-coverfile /></label>'
    + '<input type="hidden" name="coverData" value="' + (p && p.cover && p.cover.indexOf("data:") === 0 ? "" : "") + '" />'
    + '<label>Texto<textarea name="body" required maxlength="8000" placeholder="Escreva o post…">' + esc(p ? p.body : "") + '</textarea></label>'
    + '<label>Status<select name="status"><option value="pub"' + (!p || p.status === "pub" ? " selected" : "") + '>Publicado</option><option value="draft"' + (p && p.status === "draft" ? " selected" : "") + '>Rascunho (só você vê)</option></select></label>'
    + '<span><button type="submit" class="primary">' + (p ? "Salvar alterações" : "Publicar post") + '</button> <span class="blog-msg" data-blog-msg role="status" aria-live="polite"></span></span>'
    + '</form></div>';
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}
function blogRenderBlogForm(root){
  var b = blogView.blogId ? blogById(blogView.blogId) : null;
  root.innerHTML = '<div class="blog-reader"><button type="button" class="back" data-blog-act="back">← Todos os posts</button>'
    + '<h1 style="margin:8px 0 14px">' + (b ? "Editar blog" : "Criar meu blog") + '</h1>'
    + '<form class="blog-form" data-blog-blogform>'
    + '<label>Nome do blog<input type="text" name="name" required maxlength="70" value="' + escA(b ? b.name : "") + '" placeholder="ex.: Crônicas da Rua das Letras" /></label>'
    + '<label>Seu nome de autor<input type="text" name="author" required maxlength="60" value="' + escA(b ? b.author : blogAuthorName()) + '" placeholder="Como você assina os posts" /></label>'
    + '<label>Descrição<textarea name="desc" required maxlength="300" style="min-height:80px" placeholder="Sobre o que é o seu blog?">' + esc(b ? b.desc : "") + '</textarea></label>'
    + '<span><button type="submit" class="primary">' + (b ? "Salvar blog" : "Criar blog") + '</button> <span class="blog-msg" data-blog-msg role="status" aria-live="polite"></span></span>'
    + '</form></div>';
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}
document.addEventListener("click", function(e){
  var t = e.target && e.target.closest ? e.target : null;
  if(!t || !t.closest) return;
  var fol = t.closest("[data-blog-follow]");
  if(fol){
    var idn = blogIdentity(); var bid = fol.getAttribute("data-blog-follow");
    var arr = blogStore.follows[idn] || [];
    var ix = arr.indexOf(bid);
    if(ix >= 0) arr.splice(ix, 1); else arr.push(bid);
    blogStore.follows[idn] = arr; blogSave(); blogRender();
    return;
  }
  var op = t.closest("[data-blog-open]");
  if(op){ blogView.mode = "post"; blogView.postId = op.getAttribute("data-blog-open"); blogView.replyTo = null; blogRender(); return; }
  var act = t.closest("[data-blog-act]");
  if(act){
    var a = act.getAttribute("data-blog-act");
    if(a === "back"){ blogView.mode = "feed"; blogView.postId = null; blogView.replyTo = null; blogRender(); }
    else if(a === "newblog"){ blogView.mode = "blogform"; blogView.blogId = null; blogRender(); }
    else if(a === "editblog"){ blogView.mode = "blogform"; blogView.blogId = act.getAttribute("data-id"); blogRender(); }
    else if(a === "newpost"){ blogView.mode = "editor"; blogView.postId = null; blogRender(); }
    else if(a === "editpost"){ blogView.mode = "editor"; blogView.postId = act.getAttribute("data-id"); blogRender(); }
    else if(a === "delpost"){
      var pid = act.getAttribute("data-id");
      blogStore.posts = blogStore.posts.filter(function(p){ return p.id !== pid; });
      blogSave(); blogView.mode = "feed"; blogView.postId = null; blogRender();
    }
    else if(a === "delblog"){
      var bid2 = act.getAttribute("data-id");
      blogStore.blogs = blogStore.blogs.filter(function(b){ return b.id !== bid2; });
      blogStore.posts = blogStore.posts.filter(function(p){ return p.blogId !== bid2; });
      blogStore.myBlogs = blogStore.myBlogs.filter(function(x){ return x !== bid2; });
      blogSave(); blogRender();
    }
    return;
  }
  var pl = t.closest("[data-blog-plike]");
  if(pl){
    var post = postById(pl.getAttribute("data-blog-plike")); if(!post) return;
    var idn2 = blogIdentity(); post.likes = post.likes || [];
    var i2 = post.likes.indexOf(idn2);
    if(i2 >= 0) post.likes.splice(i2, 1); else post.likes.push(idn2);
    blogSave(); blogRender(); return;
  }
  var cl = t.closest("[data-blog-clike]");
  if(cl){
    var post2 = postById(cl.getAttribute("data-post")); if(!post2) return;
    var cid = cl.getAttribute("data-blog-clike"); var idn3 = blogIdentity();
    (post2.comments || []).forEach(function(c){
      var all = [c].concat(c.replies || []);
      all.forEach(function(x){
        if(x.id === cid){ x.likedBy = x.likedBy || []; var i3 = x.likedBy.indexOf(idn3); if(i3 >= 0){ x.likedBy.splice(i3, 1); x.likes = Math.max(0, (x.likes || 0) - 1); } else { x.likedBy.push(idn3); x.likes = (x.likes || 0) + 1; } }
      });
    });
    blogSave(); blogRender(); return;
  }
  var rp = t.closest("[data-blog-reply]");
  if(rp){ blogView.replyTo = blogView.replyTo === rp.getAttribute("data-blog-reply") ? null : rp.getAttribute("data-blog-reply"); blogRender(); return; }
  var ag = t.closest("[data-agony-link]");
  if(ag){ e.preventDefault(); if(typeof triggerVirus === "function") triggerVirus(); return; }
});
document.addEventListener("submit", function(e){
  var f = e.target && e.target.closest ? e.target : null;
  if(!f || !f.closest) return;
  var cf = f.closest("[data-blog-commentform]");
  if(cf){
    e.preventDefault();
    var post = postById(blogView.postId); if(!post) return;
    var au = cf.querySelector("[name=cauthor]").value.trim(), tx = cf.querySelector("[name=ctext]").value.trim();
    if(!au || !tx) return;
    post.comments = post.comments || [];
    post.comments.push({ id:"bc" + Date.now(), author:au, text:tx, date:(typeof todayBR === "function" ? todayBR() : ""), likes:0, likedBy:[], replies:[] });
    blogSave(); blogRender(); return;
  }
  var rf = f.closest("[data-blog-replyform]");
  if(rf){
    e.preventDefault();
    var post2 = postById(blogView.postId); if(!post2) return;
    var tx2 = rf.querySelector("[name=rtext]").value.trim(); if(!tx2) return;
    var cid = rf.getAttribute("data-blog-replyform");
    (post2.comments || []).forEach(function(c){ if(c.id === cid){ c.replies = c.replies || []; c.replies.push({ id:"bc" + Date.now(), author: blogAuthorName() || "Morador do Vale", text: tx2, date:(typeof todayBR === "function" ? todayBR() : ""), likes:0, likedBy:[] }); } });
    blogView.replyTo = null; blogSave(); blogRender(); return;
  }
  var pf = f.closest("[data-blog-postform]");
  if(pf){
    e.preventDefault();
    var fd = new FormData(pf);
    var coverData = pf.querySelector("[name=coverData]").value;
    var data = { blogId: fd.get("blogId"), title: String(fd.get("title") || "").trim(), cat: fd.get("cat"), tags: String(fd.get("tags") || "").split(",").map(function(x){ return x.trim(); }).filter(Boolean), cover: coverData || fd.get("cover"), body: String(fd.get("body") || "").trim(), status: fd.get("status") };
    if(!data.title || !data.body) return;
    if(blogView.postId){
      var p = postById(blogView.postId);
      if(p){ Object.keys(data).forEach(function(k){ p[k] = data[k]; }); }
      blogSave(); blogView.mode = "post"; blogRender();
    } else {
      var np = { id:"bp" + Date.now(), blogId:data.blogId, title:data.title, cat:data.cat, tags:data.tags, cover:data.cover, body:data.body, status:data.status, date:(typeof todayBR === "function" ? todayBR() : ""), likes:[], comments:[], agonyLink:false };
      blogStore.posts.unshift(np); blogSave(); blogView.mode = "post"; blogView.postId = np.id; blogRender();
    }
    return;
  }
  var bf = f.closest("[data-blog-blogform]");
  if(bf){
    e.preventDefault();
    var fd2 = new FormData(bf);
    var name = String(fd2.get("name") || "").trim(), author = String(fd2.get("author") || "").trim(), desc = String(fd2.get("desc") || "").trim();
    if(!name || !author || !desc) return;
    if(blogView.blogId){
      var b = blogById(blogView.blogId);
      if(b){ b.name = name; b.author = author; b.desc = desc; }
    } else {
      var nb = { id:"blog" + Date.now(), name:name, author:author, ownerKey: blogIdentity() === "visitante" ? "local" : blogIdentity(), official:false, desc:desc, created:(typeof todayBR === "function" ? todayBR() : "") };
      blogStore.blogs.push(nb); blogStore.myBlogs.push(nb.id);
    }
    blogSave(); blogView.mode = "feed"; blogView.blogId = null; blogRender();
    return;
  }
});
document.addEventListener("change", function(e){
  var inp = e.target && e.target.closest ? e.target.closest("[data-blog-coverfile]") : null;
  if(!inp || !inp.files || !inp.files[0]) return;
  var form = inp.closest("form"); if(!form) return;
  var reader = new FileReader();
  reader.onload = function(){
    var img = new Image();
    img.onload = function(){
      var w = 640, h = Math.max(200, Math.round(640 * img.height / img.width));
      var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      cv.getContext("2d").drawImage(img, 0, 0, w, h);
      var hid = form.querySelector("[name=coverData]");
      try{ hid.value = cv.toDataURL("image/jpeg", 0.82); }catch(err){}
      var msg = form.querySelector("[data-blog-msg]");
      if(msg){ msg.textContent = "Capa enviada — será usada ao salvar."; msg.className = "blog-msg ok"; }
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(inp.files[0]);
});
var _navV31 = navigateTo;
navigateTo = function(pageId){ _navV31(pageId); if(pageId === "blog") blogRender(); };
/* ================= v31 — MAIS SEGREDOS (sem lista, sem mapa) ================= */
if(typeof EGG_MSGS !== "undefined"){
  EGG_MSGS.compass = "A rosa dos ventos deste mapa aponta para o norte do vale. O vale, de madrugada, tem outro norte — e ele se move.";
  EGG_MSGS.shelf = "A biblioteca sabe o nome de quem procura. Procure com cuidado: algumas buscas são respondidas.";
  EGG_MSGS.footerbrand = "A República foi fundada sobre um vale que já tinha nome. O nome antigo não se escreve mais. Escrevê-lo era respondê-lo.";
  EGG_MSGS.footghost = "Revisada por ninguém, às 03:33, como todas as edições que importam.";
}
var eggTypeBuf = "";
document.addEventListener("keydown", function(e){
  var t = e.target;
  if(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
  if(!e.key || e.key.length !== 1) return;
  eggTypeBuf = (eggTypeBuf + e.key).slice(-6);
  if(eggTypeBuf.slice(-4) === "0333"){ eggTypeBuf = ""; if(typeof showEgg === "function") showEgg("Você digitou a hora. Em algum lugar do vale, a hora digitou você de volta."); }
  else if(eggTypeBuf.slice(-5) === "agony"){ eggTypeBuf = ""; if(typeof triggerVirus === "function") triggerVirus(); }
});
document.addEventListener("click", function(e){
  var t = e.target && e.target.closest ? e.target : null;
  if(!t || !t.closest) return;
  if(t.closest("#ecoTapeBtn")){ if(typeof triggerVirus === "function") triggerVirus(); return; }
  var po = t.closest("[data-plan-obj]");
  if(po && typeof PLACE_PLANS !== "undefined"){
    var pp = (po.getAttribute("data-plan-obj") || "").split(":");
    var pl = PLACE_PLANS[pp[0]]; var rm = pl && pl.rooms ? pl.rooms[parseInt(pp[1], 10)] : null;
    var ob = rm && rm.objects ? rm.objects[parseInt(pp[2], 10)] : null;
    if(ob && ob.virus && typeof triggerVirus === "function") setTimeout(triggerVirus, 1100);
  }
});
