// Página de opções de login (só para o Wendel escolher). Dois modos no mesmo arquivo:
// galeria (padrão) e "tela" (?tela=1&c=1..4&p=equipe|familia&m=claro|escuro&h=manha|tarde|noite), que é a maquete viva
// carregada nos iframes e no "Ver em tela cheia".
(function () {
  "use strict";
  var q = new URLSearchParams(location.search);
  var IC = {
    olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    olhoX: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r="1" fill="currentColor"/>',
    agenda: '<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    doc: '<path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5"/><path d="M9 13h8M9 17h6"/>',
    externo: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    lua: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + "</svg>"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // ---------- hora e data em São Paulo ----------
  function agoraSP() { return new Intl.DateTimeFormat("en-GB", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()); }
  function periodo() { var h = q.get("h"); if (h == "manha" || h == "tarde" || h == "noite") return h; var x = +agoraSP().slice(0, 2); return x < 5 || x >= 18 ? "noite" : x < 12 ? "manha" : "tarde"; }
  var SAUD = { manha: "Bom dia", tarde: "Boa tarde", noite: "Boa noite" }, NOMEP = { manha: "Manhã", tarde: "Tarde", noite: "Noite" };
  var DS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function fext(iso) { var p = iso.split("-"); return DS[DADOS.diaSemana(iso)] + ", " + (+p[2]) + " de " + MES[+p[1] - 1]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // ---------- formulário (os dois portais) ----------
  var SUB = { equipe: "Equipe", familia: "Aluno e Família" };
  function campoSenha(id) {
    return '<div class="cp"><div class="rt"><label for="' + id + '">Senha</label><a class="esq" href="#" data-acao="esqueci">Esqueceu a senha?</a></div><div class="in-w"><input type="password" id="' + id + '" name="senha" autocomplete="current-password" required><button class="olho" type="button" data-acao="olho" aria-label="Mostrar senha" aria-pressed="false">' + ic("olho") + "</button></div></div>";
  }
  function passo(p, n, ola) {
    var h = '<div class="ola"><h2>' + esc(ola) + "</h2><p>" + (p == "equipe" ? "Entre com o seu e-mail da escola." : "Responsável ou aluno, comece por aqui.") + "</p></div>";
    if (n == 1 && p == "equipe") return h + '<div class="cp"><label for="f-mail">E-mail</label><input type="email" id="f-mail" name="mail" autocomplete="username" inputmode="email" required></div>' + campoSenha("f-senha") + '<p class="erro" role="alert"></p><button class="bt" type="submit">Entrar</button><p class="sec">Ainda não tem acesso? <a href="#" data-acao="ajuda">Fale com a direção</a></p><p class="termos">Acesso só para a equipe do colégio. A conta é pessoal e cada entrada fica registrada.</p>';
    if (n == 1) return h + '<div class="cp"><label for="f-id">CPF do responsável ou RA do aluno</label><input type="text" id="f-id" name="id" inputmode="numeric" autocomplete="username" maxlength="14" required><span class="aj">Responsável: o CPF, com 11 números. Aluno: o RA da carteirinha.</span></div><p class="erro" role="alert"></p><button class="bt" type="submit">Continuar</button><p class="sec"><a href="#" data-acao="primeiro">Primeiro acesso</a> · <a href="#" data-acao="ajuda">Preciso de ajuda</a></p><p class="termos">Ao continuar, você concorda com os <a href="#" data-acao="termos">Termos de uso</a> e a <a href="#" data-acao="termos">Política de privacidade</a> do colégio.</p>';
    if (n == "cod") return '<div class="ola"><h2>Confirme que é você</h2><p>' + (p == "equipe" ? "Digite o código de 6 números do aplicativo autenticador ou do WhatsApp." : "Enviamos um código de 6 números para o seu WhatsApp (11) 9••••-0000.") + '</p></div><div class="cp"><label for="f-cod">Código</label><input class="cod" type="text" id="f-cod" name="cod" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></div><p class="erro" role="alert"></p><button class="bt" type="submit">' + (p == "equipe" ? "Confirmar" : "Entrar") + '</button><p class="sim">' + ic("info") + '<span>Prévia: qualquer código de 6 números entra.</span></p><p class="sec"><a href="#" data-acao="voltar">Voltar</a></p>';
    if (n == "senha") return '<div class="ola"><h2>Olá! Agora, a senha</h2><p>RA reconhecido. Digite a sua senha.</p></div>' + campoSenha("f-senha2") + '<p class="erro" role="alert"></p><button class="bt" type="submit">Entrar</button><p class="sec"><a href="#" data-acao="voltar">Usar outro CPF ou RA</a></p>';
    return '<div class="ok-box"><b>Pronto.</b><p>Prévia: aqui o ' + (p == "equipe" ? "Portal da Equipe" : "Portal do Aluno e da Família") + ' abriria.</p><a class="esq" href="#" data-acao="voltar">Voltar ao começo</a></div>';
  }
  function formulario(p, ola) { return '<form class="fm" data-p="' + p + '" data-ola="' + esc(ola) + '" data-n="1" novalidate>' + passo(p, 1, ola) + "</form>"; }
  function ir(f, n) { f.dataset.n = n; f.innerHTML = passo(f.dataset.p, n, f.dataset.ola); var i = f.querySelector("input"); if (i) i.focus({ preventScroll: true }); }
  function enviar(f) {
    var e = f.querySelector(".erro"), n = f.dataset.n, p = f.dataset.p, v;
    if (n == "1" && p == "equipe") {
      if (!/@/.test(f.mail.value)) { e.textContent = "Digite o seu e-mail."; return; }
      if (!f.senha.value) { e.textContent = "Digite a senha."; return; }
      return ir(f, "cod");
    }
    if (n == "1") {
      v = f.id.value.replace(/\D/g, "");
      if (!v) { e.textContent = "Digite o CPF ou o RA."; return; }
      return ir(f, v.length == 11 ? "cod" : "senha");
    }
    if (n == "cod") { if (!/^\d{6}$/.test(f.cod.value.trim())) { e.textContent = "O código tem 6 números."; return; } return ir(f, "fim"); }
    if (n == "senha") { if (!f.senha.value) { e.textContent = "Digite a senha."; return; } return ir(f, "fim"); }
  }
  var AVISOS = { esqueci: "Prévia: aqui abriria a troca de senha.", ajuda: "Prévia: no portal real, abre o WhatsApp da secretaria.", primeiro: "Prévia: aqui abriria a explicação do primeiro acesso.", termos: "Prévia: aqui abriria o texto." };
  function eventosForm() {
    document.addEventListener("submit", function (ev) { var f = ev.target.closest("form.fm"); if (!f) return; ev.preventDefault(); enviar(f); });
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest("[data-acao]"); if (!a) return;
      var k = a.dataset.acao; ev.preventDefault();
      if (k == "olho") {
        var i = a.parentNode.querySelector("input"), mostra = i.type == "password";
        i.type = mostra ? "text" : "password"; i.classList.toggle("com-olho", mostra);
        a.setAttribute("aria-pressed", mostra); a.setAttribute("aria-label", mostra ? "Ocultar senha" : "Mostrar senha"); a.innerHTML = ic(mostra ? "olhoX" : "olho"); return;
      }
      if (k == "voltar") { return ir(a.closest("form.fm"), 1); }
      var f = a.closest("form.fm"), e = f && f.querySelector(".erro");
      if (AVISOS[k]) { if (e) { e.style.color = "var(--muted)"; e.textContent = AVISOS[k]; } }
    });
    document.addEventListener("input", function (ev) { var e = ev.target.form && ev.target.form.querySelector(".erro"); if (e) { e.textContent = ""; e.style.color = ""; } });
  }

  // ---------- os quatro conceitos ----------
  var TIT = {
    equipe: ["A rotina da escola", "num lugar ", "só", "."],
    familia: ["A escola de cada um,", "no ", "celular", "."]
  };
  var FRASE = { equipe: "Portaria, matrículas, ocorrências e pedidos das famílias, cada pessoa da equipe com o seu acesso.", familia: "Notas, frequência, avisos e o que precisa de você. Cada pessoa vê só o que é seu." };
  function marca(p, mono) { return '<a class="marca" href="#" aria-label="Portal Dom Bosco, ' + SUB[p] + '">' + mono + "<span><b>Portal Dom Bosco</b><small>" + SUB[p] + "</small></span></a>"; }
  function titulo(p) { var t = TIT[p]; return "<h1>" + t[0] + "<br>" + t[1] + "<em>" + t[2] + "</em>" + t[3] + "</h1>"; }
  var escuro = document.documentElement.getAttribute("data-tema") == "escuro";
  function c1(p) {
    var ola = p == "equipe" ? "Que bom ver você de novo" : "Que bom ver você por aqui";
    return '<div class="c1"><aside class="pn">' + marca(p, MONO_C) + MONO_W.replace("<svg ", '<svg class="agua" ') +
      '<svg class="visto" viewBox="0 0 560 360" aria-hidden="true"><defs><radialGradient id="gl"><stop offset="0" stop-color="#FFB21C"/><stop offset=".35" stop-color="#FF891C" stop-opacity=".9"/><stop offset="1" stop-color="#FF891C" stop-opacity="0"/></radialGradient></defs><path class="tr" d="M40 200l110 112L516 44"/><path class="tr2" d="M40 200l110 112L516 44"/><circle class="brilho" cx="516" cy="44" r="40" fill="url(#gl)"/><circle class="brilho" cx="516" cy="44" r="9" fill="#FFF3D1"/></svg>' +
      '<div style="flex:1;min-height:120px"></div><div class="tt">' + titulo(p) + "<p>" + FRASE[p] + '</p></div><p class="cr">&copy; 2026 Colégio Dom Bosco Vila Matilde</p></aside><main class="dir">' + formulario(p, ola) + "</main></div>";
  }
  function c2(p) {
    var h = periodo(), est = "";
    for (var i = 0; i < 26; i++) est += '<i style="left:' + ((i * 37) % 100) + "%;top:" + ((i * 53) % 90) + "%;opacity:" + (.4 + (i % 3) * .25) + '"></i>';
    var ola = SAUD[h] + ", que bom ver você de novo";
    var noiteOuEscuro = h == "noite" || escuro;
    return '<div class="c2 h-' + h + '"><div class="ceu" aria-hidden="true"><div class="estrelas">' + est + '</div></div><div class="topo2">' + marca(p, noiteOuEscuro ? MONO_C : MONO_A) + '</div><div class="cena2">' + ESCOLA + '</div><p class="cap">Colégio Dom Bosco · Vila Matilde</p><div class="cartao"><div class="fm" style="gap:6px;margin-bottom:12px"><span class="hora">' + ic(h == "noite" ? "lua" : "sol") + NOMEP[h] + " em São Paulo" + (q.get("h") ? "" : ", " + agoraSP()) + "</span></div>" + formulario(p, ola) + "</div></div>";
  }
  function c3(p) {
    var ola = p == "equipe" ? "Que bom ver você de novo" : "Que bom ver você por aqui";
    return '<div class="c3"><div class="col"><div class="mono-g">' + (escuro ? MONO_C : MONO_A) + '</div><div class="nome"><b>Portal Dom Bosco</b><small>' + SUB[p] + '</small></div><div class="cartao">' + formulario(p, ola) + '</div><p class="cr">&copy; 2026 Colégio Dom Bosco Vila Matilde</p></div></div>';
  }
  function c4(p) {
    var B = DADOS.gerarBase(), E = DADOS.eventos(B), hoje = DADOS.HOJE, h = periodo();
    var reu = E.filter(function (e) { return e.id == "ev1"; })[0], con = E.filter(function (e) { return e.id == "ev3"; })[0];
    function hr(x) { return x.replace(/^0/, "").replace(":00", "h").replace(":", "h"); }
    var L = p == "equipe"
      ? [["agenda", reu.titulo, cap(fext(reu.data)) + ", às " + hr(reu.hora) + ". Salas de aula, por turma."], ["doc", con.titulo, cap(fext(con.data)) + ", às " + hr(con.hora) + "."], ["relogio", "Secretaria aberta hoje até as 18h", "Atendimento no balcão e pelo WhatsApp."]]
      : [["agenda", reu.titulo, cap(fext(reu.data)) + ", às " + hr(reu.hora) + ". Confirme a presença depois de entrar."], ["relogio", "Secretaria aberta hoje até as 18h", "Atendimento no balcão e pelo WhatsApp."], ["doc", "Rematrícula 2027 até o dia 15", "Feita on-line, sem fila, pelo responsável financeiro."]];
    var ola = p == "equipe" ? "Que bom ver você de novo" : "Que bom ver você por aqui";
    return '<div class="c4"><aside class="pn">' + marca(p, MONO_C) + '<div class="dia"><span class="eb">Hoje em São Paulo</span><h1>' + cap(fext(hoje)) + "</h1><p>" + SAUD[h] + ". Antes de entrar, o que acontece na escola:</p></div>" +
      '<div class="agenda">' + L.map(function (x) { return '<div class="it"><span class="ic">' + ic(x[0]) + "</span><b>" + esc(x[1]) + ' <span class="ex">Exemplo</span></b><span class="ds">' + esc(x[2]) + "</span></div>"; }).join("") + '</div><p class="cr">&copy; 2026 Colégio Dom Bosco Vila Matilde · Dados de exemplo</p></aside><main class="dir">' + formulario(p, ola) + "</main></div>";
  }
  var C = { 1: c1, 2: c2, 3: c3, 4: c4 };

  // ---------- modo tela (maquete viva) ----------
  if (q.get("tela")) {
    var c = C[q.get("c")] ? q.get("c") : "1", p = q.get("p") == "familia" ? "familia" : "equipe";
    document.title = ["", "Dividida com a marca", "Fachada da escola", "Cartão central", "Útil antes de entrar"][c] + " | " + (p == "equipe" ? "Equipe" : "Aluno e Família");
    document.getElementById("galeria").remove();
    document.getElementById("tela").innerHTML = C[c](p);
    eventosForm();
    return;
  }

  // ---------- galeria ----------
  document.getElementById("tela").remove();
  var modo = "claro", EST = { 1: { p: "equipe", h: "" }, 2: { p: "equipe", h: "" }, 3: { p: "equipe", h: "" }, 4: { p: "equipe", h: "" } };
  function src(c, w) { var s = EST[c]; return "./?tela=1&c=" + c + "&p=" + s.p + "&m=" + modo + (s.h ? "&h=" + s.h : "") + "&w=" + w; }
  function escala(vp) {
    var fr = vp.querySelector("iframe"); if (!fr) return;
    var W = vp.clientWidth, base = vp.dataset.vp == "d" ? 1280 : 390, k = W / base;
    fr.style.transform = "scale(" + k + ")";
    if (vp.dataset.vp == "m") vp.style.height = Math.round(844 * k) + "px";
  }
  function carregar(c) {
    document.querySelectorAll('.vp[data-c="' + c + '"]').forEach(function (vp) {
      var d = vp.dataset.vp == "d", fr = vp.querySelector("iframe");
      if (!fr) { fr = document.createElement("iframe"); fr.setAttribute("loading", "lazy"); fr.setAttribute("tabindex", "-1"); fr.width = d ? 1280 : 390; fr.height = d ? 800 : 844; vp.appendChild(fr); }
      fr.title = "Maquete do conceito " + c + (d ? " no computador" : " no celular");
      fr.src = src(c, d ? "d" : "m"); escala(vp);
    });
    var s = EST[c], a = document.querySelector('[data-cheia="' + c + '"]'); if (a) a.href = src(c, "cheia");
    var u = document.querySelector('[data-url="' + c + '"]'); if (u) u.textContent = s.p == "equipe" ? "portaldombosco.vercel.app" : "alunodombosco.vercel.app";
  }
  [1, 2, 3, 4].forEach(carregar);
  if (window.ResizeObserver) { var ro = new ResizeObserver(function (es) { es.forEach(function (e) { escala(e.target); }); }); document.querySelectorAll(".vp").forEach(function (v) { ro.observe(v); }); }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-modo]");
    if (b) { modo = b.dataset.modo; document.querySelectorAll("[data-modo]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.modo == modo); }); [1, 2, 3, 4].forEach(carregar); return; }
    var pt = ev.target.closest("[data-portal]");
    if (pt) { var c = pt.closest("[data-seg-c]").dataset.segC; EST[c].p = pt.dataset.portal; pt.parentNode.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === pt); }); carregar(c); return; }
    var hb = ev.target.closest("[data-hora]");
    if (hb) { EST[2].h = hb.dataset.hora; hb.parentNode.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === hb); }); carregar(2); }
  });
  // menu do celular (modelo menu-celular.html)
  (function () {
    var bt = document.querySelector(".menu-bt"), m = document.getElementById("menu"), topo = document.querySelector(".g-topo"), H = document.documentElement;
    function alt() { H.style.setProperty("--hh", topo.getBoundingClientRect().height + "px"); }
    var Y = 0, trav = false;
    function trava(on) { var st = document.body.style; if (on && !trav) { trav = true; Y = scrollY; H.classList.add("menu-on"); st.position = "fixed"; st.top = (-Y) + "px"; st.left = "0"; st.right = "0"; st.width = "100%"; } else if (!on && trav) { trav = false; H.classList.remove("menu-on"); st.position = st.top = st.left = st.right = st.width = ""; scrollTo({ top: Y, left: 0, behavior: "instant" }); } }
    function set(on) { if (on) { alt(); trava(true); } m.classList.toggle("on", on); document.body.classList.toggle("menu-on", on); if (!on) trava(false); bt.setAttribute("aria-expanded", on); bt.setAttribute("aria-label", on ? "Fechar menu" : "Abrir menu"); }
    bt.addEventListener("click", function () { set(!m.classList.contains("on")); });
    m.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    window.addEventListener("resize", function () { if (innerWidth > 980) set(false); alt(); });
    alt();
  })();
})();
