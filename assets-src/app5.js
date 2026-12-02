// Portal do Aluno e da Família: login simulado (CPF + código no WhatsApp; RA + senha), aparelhos conectados,
// "O que você precisa?" (ações por intenção, com busca) e o ex-aluno com acesso "somente documentos".
(function () {
  "use strict";
  var esc = F.esc, ic = F.ic, HOJE = F.HOJE, ph = R2.ph;
  function S() { return F.get(); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  // ---------- login simulado ----------
  // Passo 1 é a própria tela de entrada (#/): um campo só, "CPF do responsável ou RA do aluno".
  // 11 números é CPF (código no WhatsApp); o resto é RA (senha). Passo 2 em #/entrar/<conta>.
  // CPF fictício com dígitos verificadores válidos (FA1). Os 9 primeiros números são os mesmos de antes;
  // os números antigos, terminados em "-00", continuam aceitos (comparação pelos 9 primeiros).
  function dv(b) { var s = 0, i; for (i = 0; i < b.length; i++) s += +b[i] * (b.length + 1 - i); var r = (s * 10) % 11; return r == 10 ? 0 : r; }
  function cpfFicticio(nome) { var n = String(F.DF.hashN(nome + "cpf")).padStart(9, "3").slice(0, 9), d1 = dv(n), d2 = dv(n + d1); return n.slice(0, 3) + "." + n.slice(3, 6) + "." + n.slice(6, 9) + "-" + d1 + d2; }
  function so(s) { return String(s || "").replace(/\D/g, ""); }
  var DEMO_RESP = ["camila", "luciana", "andre", "renata"], DEMO_ALUNO = ["al-pedro", "al-mariana", "al-lucas", "ex-rafael"];
  function numeroDe(k) { var c = F.CONTAS[k]; return c.tipo == "resp" ? cpfFicticio(c.nome) : raDe(c); }
  F.numeroDemo = numeroDe;
  function telDe(c) {
    var t = "";
    c.filhos.some(function (id) { var r = F.AL[id].resp.filter(function (x) { return x.nome == c.nome; })[0]; if (r) { t = r.tel; return true; } return false; });
    return t ? t.replace(/9(\d{4})-/, "9••••-") : "(11) 9••••-0000";
  }
  function raDe(c) { return c.tipo == "ex" ? F.DF.EX.mat : F.AL[c.aluno].mat; }
  function mascaraCpf(c) { var x = cpfFicticio(c.nome); return x.slice(0, 4) + "•••.•••-" + x.slice(-2); }
  // CPF antigo de demonstração ("-00"): ao sair do campo, vira o número novo da mesma pessoa, antes da validação
  // do DS (que acusaria "os dígitos não batem" e deslocaria o botão). Ouvinte em captura, roda antes do DS.
  document.addEventListener("focusout", function (e) {
    var i = e.target; if (!i || i.id != "l-id") return;
    var d = so(i.value); if (d.length != 11 || DS.cpfValido(d)) return;
    DEMO_RESP.forEach(function (k) { var n = cpfFicticio(F.CONTAS[k].nome); if (so(n).slice(0, 9) == d.slice(0, 9)) i.value = n; });
  }, true);
  F.FORMS.identificar = function (f) {
    var d = so(f.id.value), achou = null;
    function erro(m) { DS.erroCampo(f, "id", m); }
    DS.limparErros(f);
    if (!d) { erro("Digite o CPF do responsável ou o RA do aluno."); return; }
    if (d.length == 11) {
      DEMO_RESP.forEach(function (k) { if (so(cpfFicticio(F.CONTAS[k].nome)).slice(0, 9) == d.slice(0, 9)) achou = k; });
      if (!achou && !DS.cpfValido(d)) { erro("Confira o CPF: os dígitos não batem."); return; }
      if (!achou) { erro("Não achamos esse CPF na escola. Confira o número ou toque em Preciso de ajuda."); return; }
    } else if (d.length > 6 && d.length < 11) { erro("CPF incompleto: são 11 números. O RA tem 6."); return; }
    else {
      DEMO_ALUNO.forEach(function (k) { if (raDe(F.CONTAS[k]) == d) achou = k; });
      if (!achou) {
        var a = F.B.A.filter(function (x) { return x.mat == d; })[0];
        if (!a) { erro(d.length > 11 ? "O CPF tem 11 números." : "Não achamos esse RA. Confira na carteirinha ou toque em Preciso de ajuda."); return; }
        var sg = F.turmaDe(a).seg;
        if (sg == "infantil" || sg == "fund1") { erro("Até o 5º ano não há login de aluno. Quem entra é o responsável, com o CPF."); return; }
        achou = "xa-" + a.id;
      }
    }
    F.ir("#/entrar/" + achou);
  };
  function molde(h) { return LOGIN_MOLDE.replace("<!--CONTEUDO-->", h); }
  F.telaLogin = function (r) {
    F.aoRender(function () { F.aplicarTema(F.temaEscolhido()); var i = document.querySelector("#app input:not([type=hidden])"); if (i && innerWidth > 899) i.focus({ preventScroll: true }); });
    if (r.mod == "primeiro-acesso") {
      return molde('<a class="lk lg-volta" href="#/">' + ic("voltar") + 'Voltar para a entrada</a><div class="lg-ola"><span class="eb">Primeiro acesso</span><h2>Como entrar pela primeira vez</h2></div>' +
        '<div class="passo-pa"><span class="ic">' + ic("casa") + '</span><div><b>Responsável</b><p>Digite o CPF que está no cadastro da escola. O código chega no WhatsApp cadastrado. Se o número mudou, avise a secretaria antes.</p></div></div>' +
        '<div class="passo-pa"><span class="ic ok">' + ic("mochila") + '</span><div><b>Aluno do 6º ano em diante</b><p>Digite o RA, que está na carteirinha e no boletim. No primeiro acesso, a senha é criada com um código enviado à sua família.</p></div></div>' +
        '<div class="passo-pa"><span class="ic al">' + ic("info") + '</span><div><b>Até o 5º ano</b><p>Não há login de aluno. Quem acompanha é a família, pelo CPF do responsável.</p></div></div>' +
        '<a class="bt cta gr" href="#/">Ir para a entrada</a><p class="lg-sec"><button type="button" data-acao="ajuda">Preciso de ajuda</button></p>');
    }
    var c = F.contaDeId(r.seg[0]);
    if (!c) return molde('<div class="lg-ola"><h2>Conta não encontrada</h2><p>Confira o CPF ou o RA.</p></div><a class="bt cta gr" href="#/">Voltar para a entrada</a>');
    var h = '<a class="lk lg-volta" href="#/">' + ic("voltar") + "Usar outro CPF ou RA</a>";
    h += '<div class="lg-quem">' + F.av(c.nome, c.tipo == "resp" ? "c2" : c.tipo == "ex" ? "c3" : "c0", true) + "<div><span class=\"eb\">" + (c.tipo == "resp" ? "Responsável" : c.tipo == "ex" ? "Ex-aluno" : "Aluno") + '</span><h2 id="t-login">Olá, ' + esc(c.nome.split(" ")[0]) + '</h2><p class="muted">' + (c.tipo == "resp" ? "CPF " + esc(mascaraCpf(c)) : "RA " + esc(raDe(c))) + "</p></div></div>";
    if (F.V.depois) h += '<p class="lg-falta">' + ic("info") + "<span>Depois de entrar, você volta para <b>" + esc(nomeTela(F.V.depois)) + "</b>.</span></p>";
    if (c.tipo == "resp") {
      h += '<form class="lg-form" data-form="login-codigo" data-login="' + esc(c.id) + '" novalidate><p>Enviamos um código de 6 números para o WhatsApp <b>' + esc(telDe(c)) + '</b>.</p>' + DS.campo({ id: "l-cod", nome: "cod", rotulo: "Código", mascara: "codigo", valor: "482915" }) + '<label class="aceite"><input type="checkbox" name="confiar" checked><span>Confiar neste aparelho por 90 dias</span></label><button class="bt cta gr" type="submit" data-um-clique>Entrar</button>' +
        '<div class="lg-reenv ds-grupo"><button class="lk" type="button" data-acao="reenviar" id="bt-reenviar" disabled>Reenviar código em 30 s</button><button class="lk" type="button" data-acao="sem-numero" aria-expanded="false" aria-controls="lg-sem-numero">Não tenho mais acesso a este número</button></div>' +
        '<div id="lg-sem-numero" hidden>' + DS.alerta({ tom: "info", titulo: "Fale com a secretaria", texto: "Por segurança, o código só vai para o número de WhatsApp cadastrado na escola. Se você trocou de número, a secretaria atualiza o cadastro (no balcão, com documento) e o próximo código já chega no número novo.", acoesHtml: '<button class="lk" type="button" data-acao="ajuda">Preciso de ajuda</button>' }) + "</div></form>";
      h += '<p class="aviso-sim">' + ic("info") + "<span>Simulação: o código já vem preenchido e qualquer código de 6 números entra. No portal real, ele chega no WhatsApp e vale 5 minutos.</span></p>";
      F.aoRender(function () { contagem(30); });
    } else {
      h += '<form class="lg-form" data-form="login-ra" data-login="' + esc(c.id) + '" novalidate><input type="hidden" name="ra" value="' + esc(raDe(c)) + '">' + DS.campo({ id: "l-senha", nome: "senha", rotulo: "Senha", tipo: "senha", valor: "previa2026", rotuloDireitaHtml: '<a class="lg-esq" href="#/" data-acao="esqueci">Esqueceu a senha?</a>' }) + '<button class="bt cta gr" type="submit" data-um-clique>Entrar</button></form>';
      h += '<p class="aviso-sim">' + ic("info") + "<span>Simulação: a senha já vem preenchida. No portal real, ela é criada no primeiro acesso, com um código enviado à família.</span></p>";
    }
    return molde(h);
  };
  var NOMES_TELA = { hoje: "Hoje", agenda: "Agenda", avisos: "Avisos", notas: "Notas", frequencia: "Frequência", horario: "Horário", ocorrencias: "Ocorrências", autorizados: "Autorizados de busca", pedidos: "Pedidos e documentos", rematricula: "Rematrícula 2027", saude: "Saúde", carteirinha: "Carteirinha", financeiro: "Financeiro", conta: "Minha conta", dia: "Registros do dia", preciso: "O que você precisa?", ava: "AVA e Portal SAE", documentos: "Meus documentos" };
  function nomeTela(h) { var m = String(h).replace(/^#\/?/, "").split(/[/?]/)[0]; return NOMES_TELA[m] || "a página que você abriu"; }
  F.nomeTela = nomeTela;
  F.ACOES.olho = function (b) {
    var i = b.parentNode.querySelector("input"), mostra = i.type == "password";
    i.type = mostra ? "text" : "password"; b.setAttribute("aria-pressed", mostra); b.setAttribute("aria-label", mostra ? "Ocultar senha" : "Mostrar senha"); b.innerHTML = ic(mostra ? "olhoX" : "olho");
  };
  F.ACOES.termos = function () { F.toast("Prévia: aqui abriria o texto dos termos e da política de privacidade."); };
  function entrar(id) {
    var s = S(), w = innerWidth < 760 ? "Celular" : "Computador", agora = F.agora();
    s.aparelhos[id] = (s.aparelhos[id] || aparelhosIniciais()).filter(function (x) { return x.id != "atual"; });
    s.aparelhos[id].unshift({ id: "atual", nome: w + ", este aparelho", quando: "hoje, " + agora, atual: true });
    F.setConta(id); F.salvar(); if (F.depoisDoLogin) F.depoisDoLogin();
    var c = F.conta(), volta = F.V.depois; F.V.depois = null;
    var mod = volta ? volta.replace(/^#\/?/, "").split(/[/?]/)[0] : "";
    F.toast("Você entrou como " + c.nome.split(" ")[0] + "." + (volta && F.pode(mod) ? " Voltando para " + nomeTela(volta) + "." : ""));
    F.ir(c.tipo == "ex" ? "#/documentos" : volta && F.pode(mod) ? volta : "#/hoje");
  }
  F.FORMS["login-codigo"] = function (f) {
    DS.limparErros(f);
    if (!/^\d{6}$/.test(DS.digitos(f.cod.value))) { DS.erroCampo(f, "cod", "O código tem 6 números."); return; }
    entrar(f.dataset.login);
  };
  F.FORMS["login-ra"] = function (f) {
    DS.limparErros(f);
    if (!String(f.senha.value)) { DS.erroCampo(f, "senha", "Digite a senha."); return; }
    entrar(f.dataset.login);
  };
  // reenviar código: liberado depois de 30 s; envio honesto de até 400 ms (na versão real, é rede)
  var tempo = null;
  function contagem(s) {
    clearInterval(tempo); var b = document.getElementById("bt-reenviar"); if (!b) return;
    var fim = Date.now() + s * 1000;
    function passo() {
      var bb = document.getElementById("bt-reenviar"); if (!bb) { clearInterval(tempo); return; }
      var r = Math.ceil((fim - Date.now()) / 1000);
      if (r > 0) { bb.disabled = true; bb.textContent = "Reenviar código em " + r + " s"; } else { bb.disabled = false; bb.textContent = "Reenviar código"; clearInterval(tempo); }
    }
    passo(); tempo = setInterval(passo, 250);
  }
  F.ACOES.reenviar = function (b) {
    if (b.disabled) return;
    DS.enviando(b, { texto: "Enviando o código", ms: 400 }).then(function () { DS.toast("Prévia: no portal real, um código novo chega agora no WhatsApp cadastrado.", { tipo: "info" }); contagem(30); });
  };
  F.ACOES["sem-numero"] = function (b) { var x = document.getElementById("lg-sem-numero"); if (!x) return; x.hidden = !x.hidden; b.setAttribute("aria-expanded", String(!x.hidden)); };
  F.ACOES.esqueci = function () { F.toast("Peça à sua família: o responsável cria uma nova senha pelo portal dele."); };
  F.ACOES.ajuda = function () { F.toast("Prévia: no portal real, abre o WhatsApp da secretaria com a mensagem pronta."); };

  // ---------- contas de demonstração (ferramenta da prévia, escondida na faixa) ----------
  var dlg = null, Yd = 0;
  function linha(k) {
    var c = F.CONTAS[k], resp = c.tipo == "resp";
    return '<li><div><b>' + esc(c.nome) + '</b><span>' + esc(c.resumo) + '</span><code>' + (resp ? "CPF " : "RA ") + esc(numeroDe(k)) + '</code></div><button class="bt ln" type="button" data-acao="usar-demo" data-k="' + k + '">Usar esta conta</button></li>';
  }
  function montarDemo() {
    dlg = document.getElementById("demo");
    dlg.innerHTML = '<div class="demo-c"><div class="demo-h"><h2 id="t-demo">Contas de demonstração</h2><button class="demo-x" type="button" data-acao="fechar-demo" aria-label="Fechar">' + ic("x") + '</button></div>' +
      '<p class="muted">Ferramenta da prévia. No portal real esta lista não existe: cada pessoa entra com o próprio CPF ou RA. "Usar esta conta" preenche a tela de entrada para você ver o login acontecer.</p>' +
      '<h3>Responsáveis</h3><ul class="demo-l">' + DEMO_RESP.map(linha).join("") + '</ul><h3>Alunos</h3><ul class="demo-l">' + DEMO_ALUNO.map(linha).join("") + "</ul>" +
      '<div class="demo-p"><button class="bt dc" type="button" data-acao="restaurar">Restaurar a prévia</button><a class="lk" href="https://portaldombosco.vercel.app/" target="_blank" rel="noopener">' + ic("externo") + 'Abrir o Portal da Equipe</a></div></div>';
  }
  function travar(on) {
    var H = document.documentElement, st = document.body.style;
    if (on) { Yd = scrollY; H.classList.add("demo-on"); st.position = "fixed"; st.top = (-Yd) + "px"; st.left = st.right = "0"; st.width = "100%"; }
    else { H.classList.remove("demo-on"); st.position = st.top = st.left = st.right = st.width = ""; scrollTo({ top: Yd, behavior: "instant" }); }
  }
  F.ACOES.demo = function () {
    montarDemo();
    if (dlg.open) return;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    travar(true);
    dlg.addEventListener("close", fechou, { once: true });
  };
  function fechou() { travar(false); }
  F.ACOES["fechar-demo"] = function () { if (dlg && dlg.open) dlg.close(); };
  document.addEventListener("click", function (e) { if (dlg && dlg.open && e.target === dlg) dlg.close(); });
  F.ACOES["usar-demo"] = function (b) {
    var k = b.dataset.k; F.ACOES["fechar-demo"]();
    if (F.conta()) F.sairConta();
    F.V.preencher = numeroDe(k);
    if (location.hash == "" || location.hash == "#/" || location.hash == "#") F.render(); else F.ir("#/");
  };
  F.avisoFalta = function () {
    var el = document.getElementById("lg-falta"); if (!el) return;
    if (F.V.depois) { el.hidden = false; el.innerHTML = ic("info") + "<span><b>Falta entrar.</b> Depois do login, você volta direto para " + esc(nomeTela(F.V.depois)) + ".</span>"; }
    else el.hidden = true;
  };
  F.preencherEntrada = function () {
    var v = F.V.preencher; if (!v) return; F.V.preencher = null;
    var i = document.getElementById("l-id"), bt = document.getElementById("bt-continuar"); if (!i) return;
    i.value = v; i.dispatchEvent(new Event("input"));
    bt.classList.remove("pisca"); void bt.offsetWidth; bt.classList.add("pisca"); bt.focus({ preventScroll: true });
    F.toast("Conta de demonstração preenchida. Toque em Continuar.");
  };

  // ---------- aparelhos conectados (Minha conta) ----------
  function aparelhosIniciais() {
    return [{ id: "and", nome: "Celular Android", quando: "ontem, 21:14", confiavel: true }, { id: "pc", nome: "Computador, navegador Chrome", quando: F.fdl(DADOS.subUteis(HOJE, 3)) + ", 08:02" }];
  }
  F.aparelhos = function (c) {
    var s = S(); if (!s.aparelhos[c.id]) s.aparelhos[c.id] = [{ id: "atual", nome: (innerWidth < 760 ? "Celular" : "Computador") + ", este aparelho", quando: "agora", atual: true }].concat(aparelhosIniciais());
    return s.aparelhos[c.id];
  };
  F.ACOES["sair-ap"] = function (b) {
    var c = F.conta(), s = S(), id = b.dataset.id;
    if (id == "atual") { F.sairConta(); F.salvar(); F.toast("Você saiu deste aparelho."); F.ir("#/"); return; }
    s.aparelhos[c.id] = F.aparelhos(c).filter(function (x) { return x.id != id; }); F.salvar();
    F.toast("Esse aparelho saiu da conta. Para entrar de novo nele, só com um código novo."); F.rerender(true);
  };
  F.ACOES["sair-todos"] = function () {
    var c = F.conta(), s = S(); s.aparelhos[c.id] = []; F.sairConta(); F.salvar();
    F.toast("Você saiu de todos os aparelhos, inclusive deste."); F.ir("#/");
  };

  // ---------- O que você precisa? ----------
  function acoes() {
    var c = F.conta(), a = F.filho(), L;
    if (c.tipo == "resp") {
      L = [
        ["Avisar que vou buscar mais cedo", "saida", "#/dia?ir=saida", "saída antecipada buscar cedo portaria sair mais cedo consulta", "Buscar e portaria"],
        ["Pedir declaração", "pedidos", "#/pedidos", "declaração matrícula frequência documento comprovante passe escolar", "Documentos e conversas"],
        ["Pedir histórico ou transferência", "pedidos", "#/pedidos?novo=historico", "histórico transferência documento mudar de escola", "Documentos e conversas"],
        ["Incluir autorizado", "autorizados", "#/autorizados?ir=propor", "autorizado buscar avó tia van transporte pessoa retirada", "Buscar e portaria"],
        ["Falar com a coordenação", "conversa", "#/pedidos?novo=reuniao", "coordenação reunião conversar professor falar", "Documentos e conversas"],
        ["Confirmar presença em evento", "agenda", "#/agenda", "evento reunião de pais festa feira confirmar vou", "Dia a dia na escola"],
        ["Dar ciência de ocorrência", "ocorrencias", "#/ocorrencias", "ocorrência ciente advertência registro", "Dia a dia na escola"],
        ["Ver notas", "notas", "#/notas", "nota boletim média prova resultado", "Dia a dia na escola"],
        ["Ver faltas", "frequencia", "#/frequencia", "falta frequência presença limite", "Dia a dia na escola"],
        ["Atualizar a ficha de saúde", "saude", "#/pedidos?novo=cadastro&obs=" + encodeURIComponent("Atualizar a ficha de saúde"), "saúde alergia remédio medicação ficha cadastro telefone", "Documentos e conversas"],
        ["Mostrar a carteirinha", "carteirinha", "#/carteirinha", "carteirinha qr portaria", c.tipo == "resp" ? "Buscar e portaria" : "Documentos e conta"]
      ];
      if (F.temFin()) L.splice(6, 0, ["Fazer a rematrícula 2027", "rematricula", "#/rematricula", "rematrícula vaga 2027 contrato", "Contrato"], ["Pagar a mensalidade", "financeiro", "#/financeiro", "boleto pix mensalidade fatura pagar educbank segunda via", "Contrato"]);
    } else {
      L = [
        ["Ver minhas provas", "agenda", "#/agenda?v=provas", "prova provas calendário simulado avaliação", "Estudos"],
        ["Pegar declaração", "pedidos", "#/pedidos", "declaração matrícula frequência documento passe escolar", "Documentos e conta"],
        ["Ver minhas notas", "notas", "#/notas", "nota boletim média", "Estudos"],
        ["Ver meu horário", "horario", "#/horario", "horário aula sala professor", "Estudos"],
        ["Ver minhas faltas", "frequencia", "#/frequencia", "falta frequência presença", "Estudos"],
        ["Mostrar a carteirinha", "carteirinha", "#/carteirinha", "carteirinha qr portaria", c.tipo == "resp" ? "Buscar e portaria" : "Documentos e conta"],
        ["Abrir o AVA", "ava", "#/ava", "ava sae atividade livro videoaula tarefa", "Estudos"],
        ["Trocar minha senha", "conta", "#/conta", "senha conta login", "Documentos e conta"]
      ];
    }
    return L;
  }
  F.tela("preciso", "ambos", function (r) {
    var c = F.conta(), L = acoes(), q = r.q.q || "";
    var h = ph(c.tipo == "resp" ? "Atalhos da família" : "Atalhos", "O que você precisa?", "Escolha pelo que quer fazer. Também dá para escrever: \"declaração\", \"buscar mais cedo\", \"prova\"." + (innerWidth > 980 ? " No computador, Ctrl+K abre esta tela." : ""));
    h += '<div class="busca"><label class="sr" for="busca-preciso">O que você precisa?</label>' + ic("busca") + '<input type="search" id="busca-preciso" placeholder="Escreva o que você precisa" value="' + esc(q) + '" data-digita="filtrar" autocomplete="off"></div>';
    // agrupado por assunto, para caber com pouca rolagem no celular (duas colunas por grupo)
    var GR = []; L.forEach(function (x) { if (GR.indexOf(x[4]) < 0) GR.push(x[4]); });
    h += '<div id="acoes-lista">' + GR.map(function (g, gi) {
      return '<section class="prec-g" aria-labelledby="pg-' + gi + '"><h2 id="pg-' + gi + '">' + esc(g) + '</h2><ul class="acoes-lista">' + L.filter(function (x) { return x[4] == g; }).map(function (x) { return '<li data-k="' + esc(norm(x[0] + " " + x[3] + " " + g)) + '"><a href="' + x[2] + '"><span class="ic">' + ic(x[1]) + '</span><span class="t">' + esc(x[0]) + "</span>" + ic("seta", "vai-s") + "</a></li>"; }).join("") + "</ul></section>";
    }).join("") + '</div><p class="vazio" id="acoes-vazio" hidden>Nada com esse nome. Tente outra palavra ou abra o menu.</p>';
    F.aoRender(function () { var i = document.getElementById("busca-preciso"); if (q) filtrar(i); if (innerWidth > 980) i.focus(); });
    return h;
  });
  function filtrar(i) {
    var q = norm(i.value).trim().split(/\s+/).filter(Boolean), n = 0;
    document.querySelectorAll("#acoes-lista li").forEach(function (li) { var ok = q.every(function (w) { return li.dataset.k.indexOf(w) > -1; }); li.hidden = !ok; if (ok) n++; });
    document.querySelectorAll("#acoes-lista .prec-g").forEach(function (g) { g.hidden = !g.querySelector("li:not([hidden])"); });
    document.getElementById("acoes-vazio").hidden = n > 0;
  }
  F.ACOES.filtrar = function (i) { filtrar(i); };

  // ---------- ex-aluno: somente documentos ----------
  F.tela("documentos", "ex", function () {
    var X = F.DF.EX, dias = F.difDias(X.ate), V = F.V.exPed;
    var h = ph("Ex-aluno", "Meus documentos", esc(X.saida) + ". O acesso ficou só para documentos e se encerra em " + esc(F.fdc(X.ate)) + (dias > 0 ? " (faltam " + dias + " dias)" : "") + ". Depois disso, os pedidos são feitos com a secretaria.");
    h += '<div class="alerta in"><h3>Somente documentos</h3><p>Notas, horário, avisos e agenda não aparecem mais. A escola guarda o histórico e os registros, que você pode pedir a qualquer tempo.</p></div>';
    h += '<section class="cx"><div class="cx-h"><h2>Na hora</h2></div><div class="atalhos"><a class="atalho" href="#/documentos?doc=conclusao"><span class="ic ok">' + ic("pedidos") + '</span>Declaração de conclusão<small>PDF na hora</small></a></div></section>';
    if (F.rota().q.doc == "conclusao") {
      h += '<article class="doc" aria-label="Documento"><div class="dcab">' + document.querySelector(".logo svg").outerHTML + '<div><b>Colégio Dom Bosco Vila Matilde</b><small>Secretaria escolar</small></div></div><h2>Declaração</h2><p>Declaramos, para os devidos fins, que <b>' + esc(X.nome.toUpperCase()) + "</b>, RA " + esc(X.mat) + ", nascido em " + esc(F.fdc(X.nasc)) + ", concluiu o Ensino Médio neste estabelecimento de ensino no ano letivo de 2025.</p><p>São Paulo, " + esc(F.fext(HOJE).replace(/^\w+, /, "")) + " de " + HOJE.slice(0, 4) + '.</p><p class="cod">Código de verificação: <b>DB-EX01-2025</b>. Documento de demonstração, sem validade: dados fictícios.</p></article><div class="acoes ds-grupo"><button class="bt" type="button" data-acao="pdf">' + ic("baixar") + "Baixar PDF</button></div>";
    }
    if (V) { h += '<div class="alerta ok realce"><h3>Protocolo ' + esc(V.id) + "</h3><p>" + esc(V.tipo) + ". Prazo: " + esc(F.fext(V.prazo)) + ". Você acompanha aqui enquanto o acesso estiver aberto.</p></div>"; F.V.exPed = null; }
    var meus = S().pedidos.filter(function (p) { return p.aluno == "ex01"; });
    h += '<section class="cx"><div class="cx-h"><h2>Pedir com prazo</h2></div><form class="form" data-form="ex-pedido"><fieldset><legend>Documento</legend><div class="opcs"><label><input type="radio" name="tipo" value="Histórico escolar" checked><span>Histórico escolar · 15 dias úteis</span></label><label><input type="radio" name="tipo" value="Certificado de conclusão (2ª via)"><span>Certificado de conclusão, 2ª via · 15 dias úteis</span></label></div></fieldset>' +
      '<div class="resumo-envio">' + ic("info") + "<span><b>Ao enviar:</b> a secretaria recebe o pedido, o prazo é de 15 dias úteis (até " + esc(F.fd(DADOS.addUteis(HOJE, 15))) + ") e você acompanha nesta tela.</span></div>" +
      '<div class="acoes ds-grupo"><button class="bt" type="submit">' + ic("pedidos") + "Fazer o pedido</button></div></form></section>";
    if (meus.length) h += '<section class="cx"><div class="cx-h"><h2>Meus pedidos</h2></div><ul class="lista">' + meus.map(function (p) { return '<li><span class="ic">' + ic("pedidos") + '</span><div><span class="t">' + esc(p.tipo) + '</span><span class="d">' + esc(p.id) + " · prazo " + esc(F.fd(p.prazo)) + '</span></div><span class="fim">' + F.st(p.status, "in") + "</span></li>"; }).join("") + "</ul></section>";
    return h;
  });
  F.FORMS["ex-pedido"] = function (f) {
    var tipo = (f.querySelector('input[name="tipo"]:checked') || {}).value || "Histórico escolar";
    var p = { id: "P-" + (4300 + F.seq()), aluno: "ex01", tipo: tipo, aberto: HOJE, prazo: DADOS.addUteis(HOJE, 15), status: "Novo", por: F.DF.EX.nome, obs: "" };
    S().pedidos.unshift(p); F.salvar(); F.V.exPed = p; F.toast("Protocolo " + p.id + " aberto."); F.rerender(false);
  };
})();
