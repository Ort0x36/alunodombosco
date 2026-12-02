// Portal do Aluno e da Família: núcleo (estado, contas, tema, roteador, menu, abas, abertura e utilidades).
// Tudo roda no aparelho: a prévia não manda nada para servidor nenhum. Telas em app3.js (responsável) e app4.js (aluno, entrada e ponte).
var F = (function () {
  "use strict";
  var B = DADOS.gerarBase(), HOJE = DADOS.HOJE, DF = DADOS_FAMILIA;
  var K = "pfa-estado", KC = "pfa-conta", KF = "pfa-filho", KT = "pfa-tema";
  var AL = {}, TU = {};
  B.A.forEach(function (a) { AL[a.id] = a; });
  B.T.forEach(function (t) { TU[t.id] = t; });
  var reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CONTAS = DF.contas(B);

  // ---------- estado guardado no aparelho ----------
  function lerLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravarLS(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  var S = null;
  try { var s0 = JSON.parse(lerLS(K)); if (s0 && s0.ver == 3 && s0.dia == HOJE) S = s0; } catch (e) { }
  if (!S) S = DF.estadoInicial(B);
  function salvar() { gravarLS(K, JSON.stringify(S)); }
  // "Restaurar a prévia" volta exatamente ao começo do roteiro: estado inicial, sem conta, filho padrão,
  // aviso Instalar de novo e a tela de entrada. A aparência (claro, escuro, sistema) é do aparelho e fica.
  function restaurar() {
    S = DF.estadoInicial(B); api.S = S; salvar();
    contaId = null; gravarLS(KC, null); filhoSel = {}; gravarLS(KF, null); gravarLS("pfa-instalar", null);
    try { sessionStorage.removeItem("pfa-inst-agora"); } catch (e) { }
    V.depois = null; V.chegou = null; V.novaProp = V.novoPed = V.remOk = V.exPed = null; V.mais = V.passados = V.lidosAgora = V.cienteAgora = null;
  }

  // ---------- contas ----------
  var contaId = lerLS(KC), filhoSel = {};
  try { filhoSel = JSON.parse(lerLS(KF)) || {}; } catch (e) { filhoSel = {}; }
  function contaDeId(id) {
    if (!id) return null;
    if (CONTAS[id]) return CONTAS[id];
    if (/^x-a\d+$/.test(id) && AL[id.slice(2)]) return DF.contaDe(AL[id.slice(2)]);
    if (/^xa-a\d+$/.test(id) && AL[id.slice(3)]) { var al = AL[id.slice(3)], sg = TU[al.turma].seg; if (sg == "fund2" || sg == "medio" || sg == "prevest") return { id: id, tipo: "aluno", nome: al.nome, aluno: al.id, resumo: "", tag: "", maior: sg == "prevest" }; }
    return null;
  }
  if (!contaDeId(contaId)) contaId = null;
  function conta() { return contaDeId(contaId); }
  function setConta(id) { contaId = id; gravarLS(KC, id); }
  function ehResp() { var c = conta(); return !!c && c.tipo == "resp"; }
  function ehAluno() { var c = conta(); return !!c && c.tipo == "aluno"; }
  function filhos() { var c = conta(); return !c || c.tipo == "ex" ? [] : c.tipo == "aluno" ? [c.aluno] : c.filhos; }
  function filho() {
    var c = conta(); if (!c || c.tipo == "ex") return null;
    if (c.tipo == "aluno") return AL[c.aluno];
    var id = filhoSel[c.id]; if (c.filhos.indexOf(id) < 0) id = c.filhos[0];
    return AL[id];
  }
  function setFilho(id) { var c = conta(); if (!c) return; filhoSel[c.id] = id; gravarLS(KF, JSON.stringify(filhoSel)); }
  function ehFin(alunoId) { var c = conta(); return !!c && c.tipo == "resp" && c.fin.indexOf(alunoId) > -1; }
  function temFin() { var c = conta(); return !!c && c.tipo == "resp" && c.fin.length > 0; }
  function corFilho(id) { var L = filhos(), i = L.indexOf(id); return ["c1", "c0", "c2", "c4", "c3"][i < 0 ? 0 : i % 5]; }

  // ---------- tema: Claro, Escuro, Sistema ----------
  var mqEsc = matchMedia("(prefers-color-scheme: dark)");
  function temaEscolhido() { var t = lerLS(KT); return t == "claro" || t == "escuro" ? t : "sistema"; }
  function temaEfetivo() { var t = temaEscolhido(); return t == "sistema" ? (mqEsc.matches ? "escuro" : "claro") : t; }
  function aplicarTema(t) {
    var h = document.documentElement;
    if (t == "claro" || t == "escuro") { h.setAttribute("data-tema", t); gravarLS(KT, t); }
    else { h.removeAttribute("data-tema"); gravarLS(KT, "sistema"); }
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", temaEfetivo() == "escuro" ? "#0C1526" : "#F4F8FB");
    pintarTema();
  }
  function pintarTema() {
    var t = temaEscolhido(), O = [["claro", "sol", "Claro"], ["escuro", "lua", "Escuro"], ["sistema", "monitor", "Sistema"]];
    document.querySelectorAll("[data-tema-sel]").forEach(function (g) {
      g.innerHTML = O.map(function (o) { return '<button type="button" data-tema-op="' + o[0] + '" aria-pressed="' + (t == o[0]) + '">' + ic(o[1]) + "<span>" + o[2] + "</span></button>"; }).join("");
    });
  }
  if (mqEsc.addEventListener) mqEsc.addEventListener("change", function () { aplicarTema(temaEscolhido()); });

  // ---------- utilidades ----------
  function ic(k, c) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (c ? ' class="' + c + '"' : "") + ">" + (ICONES[k] || "") + "</svg>"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ini(n) { var p = String(n || "?").trim().split(/\s+/); return ((p[0] || "?")[0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase(); }
  function av(n, cor, gr) { return '<span class="av ' + (cor || "c" + (DF.hashN(n) % 5)) + (gr ? " gr" : "") + '" aria-hidden="true">' + esc(ini(n)) + "</span>"; }
  function primeiro(n) { return String(n).split(" ")[0]; }
  function kid(id) { var a = AL[id]; return '<span class="kid ' + corFilho(id) + '"><span class="av" aria-hidden="true">' + esc(ini(a.nome)) + "</span>" + esc(primeiro(a.nome)) + "</span>"; }
  var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], DSC = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function fd(iso) { if (!iso) return ""; var p = iso.slice(0, 10).split("-"); return p[2] + "/" + p[1]; }
  function fdc(iso) { if (!iso) return ""; var p = iso.slice(0, 10).split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function fdl(iso) { return DSC[DADOS.diaSemana(iso.slice(0, 10))] + ", " + fd(iso); }
  function fext(iso) { var p = iso.split("-"); return DIAS[DADOS.diaSemana(iso)] + ", " + (+p[2]) + " de " + MES[+p[1] - 1]; }
  function difDias(iso) { return Math.round((Date.parse(iso.slice(0, 10) + "T12:00:00Z") - Date.parse(HOJE + "T12:00:00Z")) / 864e5); }
  function rel(iso) { var d = difDias(iso); return d == 0 ? "hoje" : d == 1 ? "amanhã" : d == -1 ? "ontem" : d > 1 ? "em " + d + " dias" : "há " + (-d) + " dias"; }
  function st(t, c) { return '<span class="st ' + (c || "") + '">' + esc(t) + "</span>"; }
  // hora de São Paulo; ?t=HH:MM no endereço simula outro horário (testes e prints)
  function agora() { var m = /[?&]t=(\d{2}):?(\d{2})/.exec(location.search); return m ? m[1] + ":" + m[2] : DADOS.agoraHM(); }
  function plural(n, s, p) { return n + " " + (n == 1 ? s : p); }
  function turmaDe(a) { return TU[a.turma]; }
  function escolar(a) { return DF.escolar(a, TU[a.turma], B); }
  function seq() { S.seq = (S.seq || 600) + 1; return S.seq; }
  function artigo(a) { return a.fem ? "a" : "o"; }
  function num(n, c) { return String(n.toFixed(c == null ? 1 : c)).replace(".", ","); }
  function publicoOk(pub, a) {
    if (!pub || pub.tipo == "escola") return true;
    var t = TU[a.turma];
    if (pub.tipo == "segmento") return t.seg == pub.valor;
    if (pub.tipo == "turma") return t.id == pub.valor;
    return false;
  }

  // ---------- aviso (toast) ----------
  var tT;
  function toast(m) {
    var t = document.getElementById("toast");
    t.innerHTML = ic("info") + "<span>" + esc(m) + "</span>";
    t.classList.add("on"); clearTimeout(tT); tT = setTimeout(function () { t.classList.remove("on"); }, 4200);
  }

  // ---------- ponte entre os portais (sistema/PONTE.md) ----------
  var PORTAL_EQUIPE = "https://portaldombosco.vercel.app/";
  function b64url(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function b64urlLer(s) { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var bin = atob(s), by = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i); return JSON.parse(new TextDecoder().decode(by)); }
  function ponte(o) { o.v = 1; return '<p class="ponte"><a href="' + PORTAL_EQUIPE + "#/chegou?d=" + b64url(o) + '" target="_blank" rel="noopener">' + ic("externo") + "Prévia: ver como isso chega no Portal da Equipe</a></p>"; }

  // ---------- roteador ----------
  function rota() {
    var h = location.hash.replace(/^#\/?/, ""), q = {}, i = h.indexOf("?");
    if (i > -1) { h.slice(i + 1).split("&").forEach(function (kv) { var p = kv.split("="); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p.slice(1).join("=") || ""); }); h = h.slice(0, i); }
    var seg = h.split("/").filter(Boolean);
    return { mod: seg[0] || "", seg: seg.slice(1), q: q };
  }
  function ir(h) { if (location.hash == h) render(); else location.hash = h; }

  // perm: ambos | resp | aluno | fin
  var TELAS = {}, V = {}, depois = [];
  function tela(id, perm, fn) { TELAS[id] = { perm: perm, fn: fn }; }
  function pode(id) {
    var t = TELAS[id], c = conta(); if (!t || !c) return false;
    if (t.perm == "todos") return true;
    if (t.perm == "ex") return c.tipo == "ex";
    if (c.tipo == "ex") return false;
    if (t.perm == "ambos") return true;
    if (t.perm == "resp") return c.tipo == "resp";
    if (t.perm == "aluno") return c.tipo == "aluno";
    if (t.perm == "fin") return c.tipo == "resp" && c.fin.length > 0;
    return false;
  }
  var manterRolagem = false, focarTitulo = true, ultimaRota = "", ultimoMod = null;
  function render() {
    var r = rota(), app = document.getElementById("app"), ent = document.getElementById("entrada"), body = document.body;
    fecharMenu();
    if (r.mod == "chegou") { var dest = api.chegou ? api.chegou(r.q.d) : "#/"; history.replaceState(null, "", location.pathname + location.search + dest); r = rota(); }
    if ((r.mod == "entrar" || r.mod == "primeiro-acesso") && api.telaLogin) {
      ent.hidden = true; app.hidden = false; body.className = "sem-perfil com-login tela-login";
      montarTopo(true); montarMenu(); montarAbas(true);
      app.innerHTML = '<div class="vista' + (reduz ? "" : " entra") + '">' + api.telaLogin(r) + "</div>";
      document.title = "Entrar | Portal Dom Bosco"; scrollTo({ top: 0, behavior: "instant" });
      var d0 = depois; depois = []; d0.forEach(function (f) { try { f(app); } catch (e) { console.error(e); } });
      return;
    }
    var c = conta();
    if (c && c.tipo == "ex" && r.mod && ["documentos", "conta"].indexOf(r.mod) < 0) { history.replaceState(null, "", location.pathname + location.search + "#/documentos"); r = rota(); }
    if (!r.mod || !c) {
      if (r.mod && !c && r.mod != "chegou") V.depois = location.hash; // "Falta entrar": depois do login, volta para cá
      else if (!r.mod) V.depois = V.depois || null;
      app.hidden = true; ent.hidden = false; body.className = "sem-perfil tela-login";
      document.title = "Portal Dom Bosco | Aluno e Família";
      montarTopo(); montarMenu(); montarAbas(); if (api.entrada) api.entrada();
      scrollTo({ top: 0, behavior: "instant" }); return;
    }
    ent.hidden = true; app.hidden = false;
    body.className = "com-perfil " + (c.tipo == "resp" ? "com-resp" : c.tipo == "ex" ? "com-ex" : "com-aluno");
    montarTopo(); montarMenu(); montarAbas();
    // ao trocar de tela, as listas voltam ao começo (o "Mostrar mais", os já passados e o que foi lido ou ciente agora)
    if (r.mod != ultimoMod) { V.mais = V.passados = V.lidosAgora = V.cienteAgora = null; ultimoMod = r.mod; }
    var html;
    if (!TELAS[r.mod]) html = TELAS.naoachei.fn(r);
    else if (!pode(r.mod)) html = TELAS.semacesso.fn(r);
    else { try { html = TELAS[r.mod].fn(r); } catch (e) { console.error(e); html = TELAS.naoachei.fn(r); } }
    var nova = location.hash.split("?")[0] != ultimaRota; ultimaRota = location.hash.split("?")[0];
    app.innerHTML = '<div class="vista' + (reduz || !nova ? "" : " entra") + '">' + html + "</div>";
    var h1 = app.querySelector("h1"); document.title = (h1 ? h1.textContent + " | " : "") + "Portal Dom Bosco";
    if (!manterRolagem) scrollTo({ top: 0, behavior: "instant" });
    manterRolagem = false;
    if (focarTitulo && h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    focarTitulo = true;
    var d = depois; depois = []; d.forEach(function (f) { try { f(app); } catch (e) { console.error(e); } });
    if (r.q.ir) { var alvo = document.getElementById(r.q.ir); if (alvo) alvo.scrollIntoView({ block: "start", behavior: "instant" }); }
    animar(app);
    V.chegou = null;
  }
  function rerender(manter) { manterRolagem = manter !== false; focarTitulo = false; render(); }

  function animar(raiz) {
    raiz.querySelectorAll("[data-conta]").forEach(function (el) {
      var fim = +el.dataset.conta, dec = +(el.dataset.dec || 0);
      function f(v) { return dec ? num(v, dec) : String(Math.round(v)); }
      if (reduz) { el.textContent = f(fim); return; }
      var t0 = performance.now(), dur = 900;
      (function passo(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = f(fim * e); if (k < 1) requestAnimationFrame(passo); })(t0);
    });
    var bs = raiz.querySelectorAll(".pre");
    if (bs.length) requestAnimationFrame(function () { requestAnimationFrame(function () { bs.forEach(function (i) { i.classList.remove("pre"); }); }); });
  }

  // ---------- topo: quem está, troca de filho ----------
  function montarTopo(login) {
    var c = login ? null : conta(), q = document.getElementById("quem"), fl = document.getElementById("filhos"), sub = document.getElementById("logo-sub");
    if (!c) { q.innerHTML = ""; fl.innerHTML = ""; sub.textContent = "Aluno e Família"; return; }
    sub.textContent = c.tipo == "resp" ? "Família" : c.tipo == "ex" ? "Ex-aluno" : "Aluno";
    if (c.tipo == "ex") { q.innerHTML = av(c.nome, "c3") + "<div><b>" + esc(c.nome.split(" ").slice(0, 2).join(" ")) + "</b><small>Somente documentos</small></div>"; fl.innerHTML = ""; return; }
    q.innerHTML = av(c.nome, c.tipo == "aluno" ? "c0" : "c2") + "<div><b>" + esc(c.nome.split(" ").slice(0, 2).join(" ")) + "</b><small>" + (c.tipo == "resp" ? esc(c.par) + (c.fin.length ? (c.par == "Pai" ? ", responsável financeiro" : ", responsável financeira") : "") : esc(turmaDe(AL[c.aluno]).nome)) + "</small></div>";
    if (c.tipo != "resp") { fl.innerHTML = ""; return; }
    var cur = filho();
    fl.innerHTML = '<div class="fw" role="group" aria-label="Filho"><span class="rot">' + (c.filhos.length > 1 ? "Ver" : "Filho") + "</span>" + c.filhos.map(function (id) {
      var a = AL[id];
      return '<button class="fh" type="button" data-filho="' + id + '" aria-pressed="' + (cur && cur.id == id) + '">' + '<span class="av ' + corFilho(id) + '" aria-hidden="true">' + esc(ini(a.nome)) + "</span>" + esc(primeiro(a.nome)) + " <small>" + esc(turmaDe(a).serie) + "</small></button>";
    }).join("") + encerrados(c).map(function (x) { return '<span class="fh-fim">' + esc(primeiro(AL[x.aluno].nome)) + ": vínculo encerrado em " + fd(x.em) + "</span>"; }).join("") + "</div>";
  }
  // vínculos que a secretaria encerrou para esta conta (o aluno some da troca de filho)
  function encerrados(c) {
    var L = []; if (!c || c.tipo != "resp") return L;
    Object.keys(DF.ENCERRADOS).forEach(function (id) { DF.ENCERRADOS[id].forEach(function (x) { if (x.resp == c.nome) L.push({ aluno: id, em: x.em, motivo: x.motivo }); }); });
    return L;
  }

  // ---------- menu (modelo menu-celular.html) ----------
  function itensMenu() {
    var c = conta(); if (!c) return [];
    if (c.tipo == "ex") return [["Documentos", [["documentos", "Meus documentos", "pedidos"]]], ["Conta", [["conta", "Minha conta", "conta"]]]];
    if (c.tipo == "aluno") return [["Meu dia", [["preciso", "O que você precisa?", "mais2"], ["hoje", "Hoje", "hoje"], ["horario", "Horário", "horario"], ["agenda", "Agenda e provas", "agenda"], ["avisos", "Avisos", "avisos"]]],
      ["Escola", [["notas", "Notas", "notas"], ["frequencia", "Frequência", "frequencia"], ["ocorrencias", "Ocorrências", "ocorrencias"], ["pedidos", "Declarações", "pedidos"], ["carteirinha", "Carteirinha", "carteirinha"], ["ava", "AVA e Portal SAE", "ava"]]],
      ["Conta", [["conta", "Minha conta", "conta"]]]];
    var fam = [["autorizados", "Autorizados de busca", "autorizados"], ["pedidos", "Pedidos e documentos", "pedidos"], ["rematricula", "Rematrícula 2027", "rematricula"], ["saude", "Saúde", "saude"], ["carteirinha", "Carteirinha", "carteirinha"]];
    if (temFin()) fam.push(["financeiro", "Financeiro", "financeiro"]);
    return [["Dia a dia", [["preciso", "O que você precisa?", "mais2"], ["hoje", "Hoje", "hoje"], ["agenda", "Agenda e eventos", "agenda"], ["avisos", "Avisos", "avisos"], ["dia", "Registros do dia", "dia"]]],
      ["Escola", [["notas", "Notas", "notas"], ["frequencia", "Frequência", "frequencia"], ["horario", "Horário", "horario"], ["ocorrencias", "Ocorrências", "ocorrencias"]]],
      ["Família", fam], ["Conta", [["conta", "Minha conta", "conta"]]]];
  }
  function contagem(id) { return api.contagem ? api.contagem(id) : 0; }
  function montarMenu() {
    var r = rota(), box = document.getElementById("menu-itens"), c = conta(), h = "";
    if (!c) {
      h = '<p class="mt">Acesso</p><ul><li><a href="#/">' + ic("conta") + '<span>Entrar</span></a></li><li><a href="#/primeiro-acesso">' + ic("info") + '<span>Primeiro acesso</span></a></li><li><a href="#/" data-acao="ajuda">' + ic("conversa") + '<span>Preciso de ajuda</span></a></li></ul><p class="mt">Prévia</p><ul><li><a href="#/" data-acao="demo">' + ic("lista") + "<span>Contas de demonstração</span></a></li></ul>";
    } else {
      h = '<div class="mconta">' + av(c.nome, c.tipo == "aluno" ? "c0" : "c2") + "<div><b>" + esc(c.nome) + "</b><small>" + (c.tipo == "resp" ? "Responsável" : c.tipo == "ex" ? "Ex-aluno, somente documentos" : "Aluno") + "</small></div></div>";
      itensMenu().forEach(function (g) {
        h += '<p class="mt">' + esc(g[0]) + "</p><ul>" + g[1].map(function (it) {
          var n = contagem(it[0]);
          return '<li><a href="#/' + it[0] + '"' + (r.mod == it[0] ? ' aria-current="page"' : "") + ">" + ic(it[2]) + "<span>" + esc(it[1]) + "</span>" + (n ? '<span class="n" aria-label="' + n + ' pendentes">' + n + "</span>" : "") + "</a></li>";
        }).join("") + (g[0] == "Conta" ? (window.DECISOES && DECISOES.familiaSair ? '<li class="li-sair">' + DS.botao({ tipo: "sair", href: "#/", rotulo: "Sair", largo: true, dados: { sair: 1 } }) + "</li>" : '<li><a href="#/" data-sair="1">' + ic("voltar") + "<span>Trocar de perfil</span></a></li>") : "") + "</ul>";
      });
    }
    box.innerHTML = h;
  }
  function montarAbas(login) {
    var bar = document.getElementById("tabbar"), c = login ? null : conta(), r = rota();
    if (!c || c.tipo == "ex") { bar.innerHTML = ""; return; }
    var L = c.tipo == "resp" ? [["hoje", "Hoje", "hoje"], ["agenda", "Agenda", "agenda"], ["preciso", "Ações", "mais2"], ["avisos", "Avisos", "avisos"]] : [["hoje", "Hoje", "hoje"], ["horario", "Horário", "horario"], ["preciso", "Ações", "mais2"], ["avisos", "Avisos", "avisos"]];
    bar.innerHTML = L.map(function (it) {
      var n = contagem(it[0]), mais = it[0] == "preciso";
      return '<a href="#/' + it[0] + '"' + (mais ? ' class="acao" aria-label="O que você precisa?"' : "") + (r.mod == it[0] ? ' aria-current="page"' : "") + ">" + (mais ? '<i class="mais-c">' + ic("mais2") + "</i>" : ic(it[2])) + "<span>" + it[1] + "</span>" + (n ? '<b class="n" aria-label="' + n + ' pendentes">' + n + "</b>" : "") + "</a>";
    }).join("") + '<button type="button" data-acao="abrir-menu">' + ic("mais") + "<span>Mais</span></button>";
  }
  var setMenu = function () { };
  function fecharMenu() { setMenu(false); }
  function iniciarMenu() {
    var bt = document.querySelector(".menu-bt"), m = document.getElementById("menu"), hd = document.querySelector("header"), H = document.documentElement, topo = document.querySelector(".topo");
    function alt() { H.style.setProperty("--hh", hd.getBoundingClientRect().height + "px"); H.style.setProperty("--th", topo.getBoundingClientRect().height + "px"); }
    var Y = 0, trav = false;
    function trava(on) {
      var st = document.body.style;
      if (on && !trav) { trav = true; Y = window.scrollY; H.classList.add("menu-on"); st.position = "fixed"; st.top = (-Y) + "px"; st.left = "0"; st.right = "0"; st.width = "100%"; }
      else if (!on && trav) { trav = false; H.classList.remove("menu-on"); st.position = st.top = st.left = st.right = st.width = ""; window.scrollTo({ top: Y, left: 0, behavior: "instant" }); }
    }
    function set(on) { if (on && innerWidth > 980 && conta()) on = false; if (on) { alt(); trava(true); } m.classList.toggle("on", on); document.body.classList.toggle("menu-on", on); if (!on) trava(false); bt.setAttribute("aria-expanded", on); bt.setAttribute("aria-label", on ? "Fechar menu" : "Abrir menu"); }
    setMenu = set;
    bt.addEventListener("click", function () { set(!m.classList.contains("on")); });
    m.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    window.addEventListener("resize", function () { if (innerWidth > 980) set(false); alt(); });
    alt();
    if (window.ResizeObserver) new ResizeObserver(alt).observe(topo);
    // a barra de abas some quando o rodapé aparece (não cobre o crédito)
    var bar = document.getElementById("tabbar"), ft = document.querySelector("body>footer");
    if (ft && "IntersectionObserver" in window) new IntersectionObserver(function (es) { es.forEach(function (e) { bar.classList.toggle("some", e.isIntersecting); }); }, { rootMargin: "0px 0px -10px 0px" }).observe(ft);
  }

  // ---------- abertura com a marca (modelo abertura-marca.html) ----------
  function abertura() {
    var el = document.getElementById("intro"), h = document.documentElement;
    function pronto() { h.classList.add("pronto"); }
    if (!el || h.classList.contains("sem-intro")) { if (el) el.remove(); requestAnimationFrame(pronto); return; }
    try { sessionStorage.setItem("pfa-intro", "1"); } catch (e) { }
    var t0 = performance.now(), foi = false;
    function sai() { if (foi) return; foi = true; var falta = Math.max(0, 1500 - (performance.now() - t0)); setTimeout(function () { el.classList.add("sai"); h.classList.add("intro-fim"); setTimeout(pronto, 250); setTimeout(function () { el.remove(); }, 900); }, falta); }
    if (document.readyState === "complete") sai(); else window.addEventListener("load", sai);
    setTimeout(sai, 2800);
  }

  function sairConta() { contaId = null; gravarLS(KC, null); }

  // ---------- ações (cliques com data-acao, formulários com data-form) ----------
  var ACOES = {}, FORMS = {};
  function iniciar() {
    abertura();
    aplicarTema(temaEscolhido());
    var hr = +agora().slice(0, 2), sd = document.getElementById("saud");
    if (sd) sd.textContent = (hr < 12 ? "Bom dia" : hr < 18 ? "Boa tarde" : "Boa noite") + " · Colégio Dom Bosco Vila Matilde";
    iniciarMenu();
    document.addEventListener("click", function (e) {
      var tm = e.target.closest("[data-tema-op]");
      if (tm) { aplicarTema(tm.dataset.temaOp); toast(tm.dataset.temaOp == "sistema" ? "Aparência: igual à do seu aparelho." : "Aparência: " + (tm.dataset.temaOp == "claro" ? "clara." : "escura.")); return; }
      var ct = e.target.closest("a[data-conta]");
      if (ct) { setConta(ct.dataset.conta); if (ct.getAttribute("href") == location.hash) { e.preventDefault(); rerender(false); } return; }
      var sair = e.target.closest("[data-sair]");
      if (sair) { sairConta(); if (window.DECISOES && DECISOES.familiaSair) toast("Você saiu. Até a próxima."); if (location.hash == "#/") { e.preventDefault(); render(); } return; }
      var fh = e.target.closest("[data-filho]");
      if (fh) { var antes = filho(); setFilho(fh.dataset.filho); var a = AL[fh.dataset.filho]; if (!antes || antes.id != a.id) { toast("Agora você vê " + artigo(a) + " " + primeiro(a.nome) + "."); if (fh.tagName != "A") rerender(true); } return; }
      var a2 = e.target.closest("[data-acao]");
      if (a2 && ACOES[a2.dataset.acao]) { e.preventDefault(); ACOES[a2.dataset.acao](a2, e); }
    });
    document.addEventListener("change", function (e) { var c = e.target.closest("[data-muda]"); if (c && ACOES[c.dataset.muda]) ACOES[c.dataset.muda](c, e); });
    document.addEventListener("input", function (e) { var c = e.target.closest("[data-digita]"); if (c && ACOES[c.dataset.digita]) ACOES[c.dataset.digita](c, e); });
    document.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && (e.key == "k" || e.key == "K") && conta() && conta().tipo != "ex") { e.preventDefault(); ir("#/preciso"); } });
    document.addEventListener("submit", function (e) {
      var f = e.target.closest("form[data-form]"); if (!f) return; e.preventDefault();
      if (FORMS[f.dataset.form]) FORMS[f.dataset.form](f, e);
    });
    window.addEventListener("hashchange", render);
    ACOES.restaurar = function () { restaurar(); toast("Prévia restaurada: tudo voltou ao começo."); if (location.hash == "#/" || !location.hash) render(); else ir("#/"); };
    ACOES["abrir-menu"] = function () { setMenu(true); };
    render();
  }

  var api = {
    B: B, S: S, HOJE: HOJE, AL: AL, TU: TU, CONTAS: CONTAS, DF: DF, TELAS: TELAS, ACOES: ACOES, FORMS: FORMS, V: V,
    tela: tela, pode: pode, conta: conta, setConta: setConta, sairConta: sairConta, encerrados: encerrados, contaDeId: contaDeId, ehResp: ehResp, ehAluno: ehAluno, filhos: filhos, filho: filho, setFilho: setFilho, ehFin: ehFin, temFin: temFin, corFilho: corFilho,
    ic: ic, esc: esc, ini: ini, av: av, kid: kid, primeiro: primeiro, fd: fd, fdc: fdc, fdl: fdl, fext: fext, rel: rel, difDias: difDias, st: st, agora: agora, plural: plural, turmaDe: turmaDe, escolar: escolar, seq: seq, artigo: artigo, num: num, publicoOk: publicoOk,
    toast: toast, ponte: ponte, b64url: b64url, b64urlLer: b64urlLer, rota: rota, ir: ir, render: render, rerender: rerender, salvar: salvar, montarMenu: montarMenu, montarAbas: montarAbas, iniciar: iniciar,
    aoRender: function (f) { depois.push(f); }, reduz: reduz, temaEscolhido: temaEscolhido, temaEfetivo: temaEfetivo, aplicarTema: aplicarTema,
    get: function () { return S; }
  };
  return api;
})();
