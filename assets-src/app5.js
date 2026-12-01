// Portal do Aluno e da Família: login simulado (CPF + código no WhatsApp; RA + senha), aparelhos conectados,
// "O que você precisa?" (ações por intenção, com busca) e o ex-aluno com acesso "somente documentos".
(function () {
  "use strict";
  var esc = F.esc, ic = F.ic, HOJE = F.HOJE, ph = R2.ph;
  function S() { return F.get(); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  // ---------- login simulado ----------
  function cpfFicticio(nome) { var n = String(F.DF.hashN(nome + "cpf")).padStart(9, "3").slice(0, 9); return n.slice(0, 3) + "." + n.slice(3, 6) + "." + n.slice(6, 9) + "-00"; }
  function telDe(c) {
    var t = "";
    c.filhos.some(function (id) { var r = F.AL[id].resp.filter(function (x) { return x.nome == c.nome; })[0]; if (r) { t = r.tel; return true; } return false; });
    return t ? t.replace(/9(\d{4})-/, "9••••-") : "(11) 9••••-0000";
  }
  function raDe(c) { return c.tipo == "ex" ? F.DF.EX.mat : F.AL[c.aluno].mat; }
  F.telaLogin = function (r) {
    var c = F.contaDeId(r.seg[0]);
    if (!c) return '<div class="trancado"><h1>Conta não encontrada</h1><a class="bt" href="#/">Voltar para a entrada</a></div>';
    var passo = r.q.passo == "2" ? 2 : 1, h = '<a class="lk" href="#/">' + ic("voltar") + "Voltar para a entrada</a>";
    h += '<section class="login-c" aria-labelledby="t-login"><div class="login-top">' + F.av(c.nome, c.tipo == "resp" ? "c2" : c.tipo == "ex" ? "c3" : "c0", true) + "<div><span class=\"eb\">" + (c.tipo == "resp" ? "Responsável" : c.tipo == "ex" ? "Ex-aluno" : "Aluno") + '</span><h1 id="t-login">Entrar</h1><p class="muted">' + esc(c.nome) + "</p></div></div>";
    if (c.tipo == "resp" && passo == 1) {
      h += '<form class="form" data-form="login-cpf" data-conta="' + esc(c.id) + '"><div class="campo"><label for="l-cpf">CPF</label><input type="text" id="l-cpf" name="cpf" inputmode="numeric" autocomplete="username" value="' + cpfFicticio(c.nome) + '" required></div><p class="erro" role="alert"></p><button class="bt cta gr" type="submit">' + ic("whats") + "Receber código no WhatsApp</button></form>";
      h += '<p class="nota">Sem senha para esquecer: a cada entrada, um código de 6 números chega no WhatsApp cadastrado na escola.</p>';
    } else if (c.tipo == "resp") {
      h += '<form class="form" data-form="login-codigo" data-conta="' + esc(c.id) + '"><p>Enviamos um código de 6 números para o WhatsApp <b>' + esc(telDe(c)) + '</b>.</p><div class="campo"><label for="l-cod">Código</label><input type="text" id="l-cod" name="cod" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="482915" required class="cod"></div><label class="aceite"><input type="checkbox" name="confiar" checked><span>Confiar neste aparelho por 90 dias</span></label><p class="erro" role="alert"></p><button class="bt cta gr" type="submit">Entrar</button><button class="lk" type="button" data-acao="reenviar">Não recebi o código</button></form>';
      h += '<p class="aviso-sim">' + ic("info") + "<span>Simulação: qualquer código de 6 números entra. No portal real, o código chega no seu WhatsApp e vale 5 minutos.</span></p>";
    } else {
      h += '<form class="form" data-form="login-ra" data-conta="' + esc(c.id) + '"><div class="campo"><label for="l-ra">RA</label><input type="text" id="l-ra" name="ra" inputmode="numeric" autocomplete="username" value="' + esc(raDe(c)) + '" required></div><div class="campo"><label for="l-senha">Senha</label><input type="password" id="l-senha" name="senha" autocomplete="current-password" value="previa2026" required></div><p class="erro" role="alert"></p><button class="bt cta gr" type="submit">Entrar</button><button class="lk" type="button" data-acao="esqueci">Esqueci a senha</button></form>';
      h += '<p class="aviso-sim">' + ic("info") + "<span>Simulação: os campos já vêm preenchidos. No portal real, a senha é criada no primeiro acesso, com um código enviado à família.</span></p>";
    }
    return h + "</section>";
  };
  F.FORMS["login-cpf"] = function (f) {
    var d = String(f.cpf.value).replace(/\D/g, "");
    if (d.length != 11) { f.querySelector(".erro").textContent = "O CPF tem 11 números."; return; }
    F.ir("#/entrar/" + f.dataset.conta + "?passo=2");
  };
  function entrar(id) {
    var s = S(), w = innerWidth < 760 ? "Celular" : "Computador", agora = F.agora();
    s.aparelhos[id] = (s.aparelhos[id] || aparelhosIniciais()).filter(function (x) { return x.id != "atual"; });
    s.aparelhos[id].unshift({ id: "atual", nome: w + ", este aparelho", quando: "hoje, " + agora, atual: true });
    F.setConta(id); F.salvar();
    var c = F.conta(); F.toast("Você entrou como " + c.nome.split(" ")[0] + ".");
    F.ir(c.tipo == "ex" ? "#/documentos" : "#/hoje");
  }
  F.FORMS["login-codigo"] = function (f) {
    if (!/^\d{6}$/.test(String(f.cod.value).trim())) { f.querySelector(".erro").textContent = "O código tem 6 números."; return; }
    entrar(f.dataset.conta);
  };
  F.FORMS["login-ra"] = function (f) {
    if (!String(f.ra.value).trim() || !String(f.senha.value)) { f.querySelector(".erro").textContent = "Preencha o RA e a senha."; return; }
    entrar(f.dataset.conta);
  };
  F.ACOES.reenviar = function () { F.toast("Prévia: no portal real, dá para pedir o código de novo por SMS depois de 30 segundos."); };
  F.ACOES.esqueci = function () { F.toast("Peça à sua família: o responsável cria uma nova senha pelo portal dele."); };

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
        ["Avisar que vou buscar mais cedo", "saida", "#/dia?ir=saida", "saída antecipada buscar cedo portaria sair mais cedo consulta"],
        ["Pedir declaração", "pedidos", "#/pedidos", "declaração matrícula frequência documento comprovante passe escolar"],
        ["Pedir histórico ou transferência", "pedidos", "#/pedidos?novo=historico", "histórico transferência documento mudar de escola"],
        ["Incluir autorizado", "autorizados", "#/autorizados?ir=propor", "autorizado buscar avó tia van transporte pessoa retirada"],
        ["Falar com a coordenação", "conversa", "#/pedidos?novo=reuniao", "coordenação reunião conversar professor falar"],
        ["Confirmar presença em evento", "agenda", "#/agenda", "evento reunião de pais festa feira confirmar vou"],
        ["Dar ciência de ocorrência", "ocorrencias", "#/ocorrencias", "ocorrência ciente advertência registro"],
        ["Ver notas", "notas", "#/notas", "nota boletim média prova resultado"],
        ["Ver faltas", "frequencia", "#/frequencia", "falta frequência presença limite"],
        ["Atualizar a ficha de saúde", "saude", "#/pedidos?novo=cadastro&obs=" + encodeURIComponent("Atualizar a ficha de saúde"), "saúde alergia remédio medicação ficha cadastro telefone"],
        ["Mostrar a carteirinha", "carteirinha", "#/carteirinha", "carteirinha qr portaria"]
      ];
      if (F.temFin()) L.splice(6, 0, ["Fazer a rematrícula 2027", "rematricula", "#/rematricula", "rematrícula vaga 2027 contrato"], ["Pagar a mensalidade", "financeiro", "#/financeiro", "boleto pix mensalidade fatura pagar educbank segunda via"]);
    } else {
      L = [
        ["Ver minhas provas", "agenda", "#/agenda?v=provas", "prova provas calendário simulado avaliação"],
        ["Pegar declaração", "pedidos", "#/pedidos", "declaração matrícula frequência documento passe escolar"],
        ["Ver minhas notas", "notas", "#/notas", "nota boletim média"],
        ["Ver meu horário", "horario", "#/horario", "horário aula sala professor"],
        ["Ver minhas faltas", "frequencia", "#/frequencia", "falta frequência presença"],
        ["Mostrar a carteirinha", "carteirinha", "#/carteirinha", "carteirinha qr portaria"],
        ["Abrir o AVA", "ava", "#/ava", "ava sae atividade livro videoaula tarefa"],
        ["Trocar minha senha", "conta", "#/conta", "senha conta login"]
      ];
    }
    return L;
  }
  F.tela("preciso", "ambos", function (r) {
    var c = F.conta(), L = acoes(), q = r.q.q || "";
    var h = ph(c.tipo == "resp" ? "Atalhos da família" : "Atalhos", "O que você precisa?", "Escolha pelo que quer fazer. Também dá para escrever: \"declaração\", \"buscar mais cedo\", \"prova\"." + (innerWidth > 980 ? " No computador, Ctrl+K abre esta tela." : ""));
    h += '<div class="busca"><label class="sr" for="busca-preciso">O que você precisa?</label>' + ic("busca") + '<input type="search" id="busca-preciso" placeholder="Escreva o que você precisa" value="' + esc(q) + '" data-digita="filtrar" autocomplete="off"></div>';
    h += '<ul class="acoes-lista" id="acoes-lista">' + L.map(function (x) { return '<li data-k="' + esc(norm(x[0] + " " + x[3])) + '"><a href="' + x[2] + '"><span class="ic">' + ic(x[1]) + '</span><span class="t">' + esc(x[0]) + "</span>" + ic("seta", "vai-s") + "</a></li>"; }).join("") + '</ul><p class="vazio" id="acoes-vazio" hidden>Nada com esse nome. Tente outra palavra ou abra o menu.</p>';
    F.aoRender(function () { var i = document.getElementById("busca-preciso"); if (q) filtrar(i); if (innerWidth > 980) i.focus(); });
    return h;
  });
  function filtrar(i) {
    var q = norm(i.value).trim().split(/\s+/).filter(Boolean), n = 0;
    document.querySelectorAll("#acoes-lista>li").forEach(function (li) { var ok = q.every(function (w) { return li.dataset.k.indexOf(w) > -1; }); li.hidden = !ok; if (ok) n++; });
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
      h += '<article class="doc" aria-label="Documento"><div class="dcab">' + document.querySelector(".logo svg").outerHTML + '<div><b>Colégio Dom Bosco Vila Matilde</b><small>Secretaria escolar</small></div></div><h2>Declaração</h2><p>Declaramos, para os devidos fins, que <b>' + esc(X.nome.toUpperCase()) + "</b>, RA " + esc(X.mat) + ", nascido em " + esc(F.fdc(X.nasc)) + ", concluiu o Ensino Médio neste estabelecimento de ensino no ano letivo de 2025.</p><p>São Paulo, " + esc(F.fext(HOJE).replace(/^\w+, /, "")) + " de " + HOJE.slice(0, 4) + '.</p><p class="cod">Código de verificação: <b>DB-EX01-2025</b>. Documento de demonstração, sem validade: dados fictícios.</p></article><div class="acoes"><button class="bt" type="button" data-acao="pdf">' + ic("baixar") + "Baixar PDF</button></div>";
    }
    if (V) { h += '<div class="alerta ok realce"><h3>Protocolo ' + esc(V.id) + "</h3><p>" + esc(V.tipo) + ". Prazo: " + esc(F.fext(V.prazo)) + ". Você acompanha aqui enquanto o acesso estiver aberto.</p></div>"; F.V.exPed = null; }
    var meus = S().pedidos.filter(function (p) { return p.aluno == "ex01"; });
    h += '<section class="cx"><div class="cx-h"><h2>Pedir com prazo</h2></div><form class="form" data-form="ex-pedido"><fieldset><legend>Documento</legend><div class="opcs"><label><input type="radio" name="tipo" value="Histórico escolar" checked><span>Histórico escolar · 15 dias úteis</span></label><label><input type="radio" name="tipo" value="Certificado de conclusão (2ª via)"><span>Certificado de conclusão, 2ª via · 15 dias úteis</span></label></div></fieldset>' +
      '<div class="resumo-envio">' + ic("info") + "<span><b>Ao enviar:</b> a secretaria recebe o pedido, o prazo é de 15 dias úteis (até " + esc(F.fd(DADOS.addUteis(HOJE, 15))) + ") e você acompanha nesta tela.</span></div>" +
      '<div class="acoes"><button class="bt" type="submit">' + ic("pedidos") + "Fazer o pedido</button></div></form></section>";
    if (meus.length) h += '<section class="cx"><div class="cx-h"><h2>Meus pedidos</h2></div><ul class="lista">' + meus.map(function (p) { return '<li><span class="ic">' + ic("pedidos") + '</span><div><span class="t">' + esc(p.tipo) + '</span><span class="d">' + esc(p.id) + " · prazo " + esc(F.fd(p.prazo)) + '</span></div><span class="fim">' + F.st(p.status, "in") + "</span></li>"; }).join("") + "</ul></section>";
    return h;
  });
  F.FORMS["ex-pedido"] = function (f) {
    var tipo = (f.querySelector('input[name="tipo"]:checked') || {}).value || "Histórico escolar";
    var p = { id: "P-" + (4300 + F.seq()), aluno: "ex01", tipo: tipo, aberto: HOJE, prazo: DADOS.addUteis(HOJE, 15), status: "Novo", por: F.DF.EX.nome, obs: "" };
    S().pedidos.unshift(p); F.salvar(); F.V.exPed = p; F.toast("Protocolo " + p.id + " aberto."); F.rerender(false);
  };
})();
