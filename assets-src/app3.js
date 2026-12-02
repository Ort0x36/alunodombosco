// Portal do Aluno e da Família: telas do responsável (Hoje, registros do dia, autorizados, pedidos, rematrícula, saúde,
// financeiro) e as que o aluno também usa com menos coisas (pedidos, carteirinha, conta).
(function () {
  "use strict";
  var esc = F.esc, ic = F.ic, HOJE = F.HOJE, ph = R2.ph;
  function S() { return F.get(); }
  function corta(s, n) { return String(s || "").trim().slice(0, n); }
  function nomeKid(id) { return F.primeiro(F.AL[id].nome); }
  var PRAZO = { "Histórico escolar": 15, "Transferência": 5, "Reunião com a coordenação": 5, "Atualização de cadastro": 2, "Declaração de frequência (assinada pela secretaria)": 3, "Declaração de matrícula (assinada pela secretaria)": 2 };
  var TIPO_PONTE = { "Histórico escolar": "Histórico escolar", "Transferência": "Transferência", "Reunião com a coordenação": "Reunião com a coordenação", "Atualização de cadastro": "Atualização de cadastro", "Declaração de frequência (assinada pela secretaria)": "Declaração de frequência", "Declaração de matrícula (assinada pela secretaria)": "Declaração de matrícula" };

  // ---------- Hoje (responsável) ----------
  function itemPend(p) {
    var real = F.V.chegou && F.V.chegou.id == p.id, k = p.kid ? F.kid(p.kid) : p.kids ? R2.kids(p.kids) : "";
    var cls = "pi k-" + p.k + (real ? " realce" : ""), h = "";
    if (p.k == "oc") {
      var o = p.o;
      h = '<span class="ic pe">' + ic("ocorrencias") + '</span><div class="meta ds-grupo">' + k + F.st("Dar ciência", "pe") + '</div><div class="tit">Ocorrência: ' + esc(o.categoria.toLowerCase()) + ", " + esc(F.rel(o.data)) + '</div><p class="tx">' + esc(o.relato) + " Registrada por: " + esc(o.quem) + '.</p><div class="acoes ds-grupo"><button class="bt ok" type="button" data-acao="ciente" data-id="' + esc(o.id) + '">' + ic("check") + 'Estou ciente</button><a class="bt ln" href="#/ocorrencias" data-filho="' + p.kid + '">Ver o registro</a></div>';
    } else if (p.k == "ev") {
      var e = p.e;
      h = '<span class="ic">' + ic("agenda") + '</span><div class="meta ds-grupo">' + k + F.st("Confirmar presença", "in") + '</div><div class="tit">' + esc(e.titulo) + '</div><p class="tx">' + esc(F.fext(e.data)) + ", às " + esc(e.hora) + ". " + esc(e.local) + '.</p><div class="acoes ds-grupo"><button class="bt ok" type="button" data-acao="presenca" data-id="' + e.id + '" data-v="sim">' + ic("check") + 'Vou</button><button class="bt ln" type="button" data-acao="presenca" data-id="' + e.id + '" data-v="nao">Não vou</button></div>';
    } else if (p.k == "aut") {
      var u = p.u, dd = F.difDias(u.val);
      h = '<span class="ic al">' + ic("autorizados") + '</span><div class="meta ds-grupo">' + k + F.st("Vence " + (dd == 0 ? "hoje" : "em " + F.plural(dd, "dia", "dias")), "al") + '</div><div class="tit">Autorização de ' + esc(u.nome) + " vai vencer</div><p class=\"tx\">" + esc(u.par) + ". Depois de " + esc(F.fdc(u.val)) + ", a portaria não libera " + F.artigo(F.AL[p.kid]) + " " + esc(nomeKid(p.kid)) + ' com essa pessoa. Renove para 2027 ou deixe vencer.</p><div class="acoes ds-grupo"><a class="bt ok" href="#/autorizados?renovar=' + esc(u.id) + '" data-filho="' + p.kid + '">Renovar</a><button class="bt ln" type="button" data-acao="deixar" data-id="' + esc(u.id) + '">Deixar vencer</button></div>';
    } else if (p.k == "ped") {
      var q = p.p;
      h = '<span class="ic ok">' + ic("pedidos") + '</span><div class="meta ds-grupo">' + k + F.st("Pronto", "ok") + '</div><div class="tit">' + esc(q.tipo) + '</div><p class="tx">Pedido ' + esc(q.id) + ", feito em " + esc(F.fd(q.aberto)) + '. Já está assinado pela secretaria, com código de verificação.</p><div class="acoes ds-grupo"><button class="bt ok" type="button" data-acao="baixar" data-id="' + esc(q.id) + '">' + ic("baixar") + "Baixar PDF</button></div>";
    } else if (p.k == "rem") {
      h = '<span class="ic al">' + ic("rematricula") + '</span><div class="meta ds-grupo">' + k + F.st("Até o dia 15", "al") + '</div><div class="tit">Rematrícula 2027</div><p class="tx">Falta confirmar a vaga d' + F.artigo(F.AL[p.kid]) + " " + esc(nomeKid(p.kid)) + " no " + esc(R2.PROX(p.kid)) + ' para 2027. Leva uns 3 minutos, sem ir à escola.</p><div class="acoes ds-grupo"><a class="bt cta" href="#/rematricula" data-filho="' + p.kid + '">Fazer agora</a></div>';
    } else if (p.k == "av") {
      h = '<span class="ic">' + ic("avisos") + '</span><div class="meta ds-grupo">' + F.st(p.n == 1 ? "1 aviso" : p.n + " avisos", "in") + '</div><div class="tit">' + (p.n == 1 ? "Um aviso pede" : p.n + " avisos pedem") + ' confirmação de leitura</div><p class="tx">' + esc(p.x.slice(0, 3).map(function (x) { return x.c.titulo; }).join("; ")) + '.</p><div class="acoes ds-grupo"><a class="bt ln" href="#/avisos?v=nao-lidos">Ler os avisos</a></div>';
    }
    return '<li class="' + cls + '" id="p-' + esc(p.id) + '">' + h + "</li>";
  }
  function linhasFilho(a) {
    var E = F.escolar(a), L = [], s = S(), ag = F.agora();
    s.atrasos.filter(function (x) { return x.aluno == a.id && x.data == HOJE; }).forEach(function (x) { L.push(["al", "relogio", "Chegou às " + x.hora + ", com atraso. " + x.motivo + ", trazid" + F.artigo(a) + " por " + x.trouxe + "."]); });
    s.saidas.filter(function (x) { return x.aluno == a.id && x.data == HOJE; }).forEach(function (x) { L.push(["al", "saida", "Saída antecipada avisada para as " + x.hora + ", com " + x.quem + "."]); });
    if (!E.infantil) {
      var dd = R2.diaAulas(a), hor = E.horas, w = DADOS.diaSemana(HOJE);
      if (w > 0 && w < 6 && dd.hoje) {
        var i = hor.findIndex(function (h) { return ag >= h[0] && ag < h[1]; });
        if (i > -1) L.push(["", "horario", "Em aula agora: " + E.grade[w - 1][i] + ", até " + hor[i][1] + "."]);
        else if (ag < hor[0][0]) L.push(["", "horario", "Entra às " + hor[0][0] + "."]);
      } else if (w > 0 && w < 6) L.push(["", "horario", "Aulas de hoje terminaram às " + hor[hor.length - 1][1] + "."]);
      var pv = R2.provasSemana(a, 2)[0]; if (pv) L.push(["", "agenda", pv.tipo + " de " + pv.disc + " " + F.rel(pv.data) + "."]);
      var f = R2.freq(a); if (f.alerta.length) L.push(["al", "frequencia", f.alerta[0].nome + ": " + F.num(f.alerta[0].pct) + "% de faltas (limite 25%)."]);
    } else L.push(["", "horario", "Rotina da " + F.turmaDe(a).serie + ", turno da " + F.turmaDe(a).per.toLowerCase() + "."]);
    return L.slice(0, 4);
  }
  function acompanhar() {
    var c = F.conta(), ids = c.filhos, L = [], s = S();
    ids.forEach(function (id) {
      var a = F.AL[id];
      s.atrasos.filter(function (x) { return x.aluno == id && x.data == HOJE; }).forEach(function (x) { L.push({ i: "relogio", c: "al", t: F.primeiro(a.nome) + " chegou atrasad" + F.artigo(a) + " às " + x.hora, d: x.motivo + ", com " + x.trouxe + ". Registrado pela portaria.", h: "#/dia", kid: id, id: x.id }); });
      var f = R2.freq(a);
      f.alerta.forEach(function (x) { L.push({ i: "frequencia", c: "al", t: F.primeiro(a.nome) + ": " + F.num(x.pct) + "% de faltas em " + x.nome, d: "O limite é 25%. Faltam " + F.plural(x.falta25, "falta", "faltas") + " para chegar nele.", h: "#/frequencia", kid: id }); });
      R2.provasSemana(a, 6).slice(0, 1).forEach(function (p) { L.push({ i: "agenda", c: "", t: F.primeiro(a.nome) + ": " + p.tipo.toLowerCase() + " de " + p.disc + " " + F.rel(p.data), d: F.fdl(p.data) + ". " + p.conteudo + ".", h: "#/agenda?v=provas", kid: id }); });
      var E = F.escolar(a);
      if (!E.infantil) { var nov = E.disc.filter(function (d) { return d.st4 == "liberada" && d.prova; }); if (nov.length) L.push({ i: "notas", c: "ok", t: F.primeiro(a.nome) + ": " + F.plural(nov.length, "nota nova", "notas novas") + " do 4º bimestre", d: nov.map(function (d) { return d.nome; }).join(", ") + ".", h: "#/notas", kid: id }); }
      var r = s.rematr[id];
      if (r && r.st == "Confirmada" && !F.ehFin(id)) L.push({ i: "rematricula", c: "ok", t: "Rematrícula 2027 d" + F.artigo(a) + " " + F.primeiro(a.nome) + " confirmada", d: "Feita por " + r.por + " em " + F.fd(r.em) + ", que assina o contrato.", h: "#/rematricula", kid: id });
    });
    s.pedidos.filter(function (p) { return ids.indexOf(p.aluno) > -1 && p.status != "Pronto" && p.status != "Entregue"; }).forEach(function (p) { L.push({ i: "pedidos", c: "", t: p.tipo + " (" + nomeKid(p.aluno) + ")", d: "Protocolo " + p.id + ", " + p.status.toLowerCase() + ". Prazo: " + F.fdl(p.prazo) + ".", h: "#/pedidos/" + p.id, kid: p.aluno }); });
    s.autProp.filter(function (p) { return p.alunos.some(function (x) { return ids.indexOf(x) > -1; }) && p.status.indexOf("Aguardando") == 0; }).forEach(function (p) { L.push({ i: "autorizados", c: "", t: p.nome + " (" + p.par.toLowerCase() + ") aguardando aprovação", d: "A secretaria confere o documento. Até lá, a portaria não libera com essa pessoa.", h: "#/autorizados", kid: p.alunos.filter(function (x) { return ids.indexOf(x) > -1; })[0] }); });
    return L;
  }
  F.tela("hoje", "ambos", function () {
    if (F.talvezInstalar) F.aoRender(F.talvezInstalar);
    if (F.ehAluno()) return F.hojeAluno();
    var c = F.conta(), P = R2.pendencias(), hr = +F.agora().slice(0, 2), n = P.length;
    var h = R2.chegouBanner();
    h += '<section class="ola" aria-labelledby="t-pend"><span class="eb">' + (hr < 12 ? "Bom dia" : hr < 18 ? "Boa tarde" : "Boa noite") + ", " + esc(F.primeiro(c.nome)) + '</span><h1 id="t-pend">Precisa de você' + (n ? ' <span class="n-ola" data-conta="' + n + '">' + n + "</span>" : "") + "</h1><p>" + esc(F.fext(HOJE).charAt(0).toUpperCase() + F.fext(HOJE).slice(1)) + ". " + (n ? (n == 1 ? "Uma coisa pede uma ação sua." : n + " coisas pedem uma ação sua.") + " Cada uma diz de qual filho é." : "Nada pede uma ação sua agora. Veja abaixo como foi o dia.") + '</p><div class="resumo">' + DS.botao({ rotulo: "O que você precisa?", tipo: "secundario", href: "#/preciso", icone: "mais" }) + "</div></section>";
    h += n ? '<ul class="pend">' + P.map(itemPend).join("") + "</ul>" : '<div class="feito">' + ic("check") + "<span>Tudo em dia. Nada precisa de você agora.</span></div>";
    F.encerrados(c).forEach(function (x) { var a = F.AL[x.aluno]; h += '<div class="alerta in"><h3>O vínculo com ' + esc(a.nome.split(" ")[0]) + " foi encerrado pela secretaria em " + esc(F.fd(x.em)) + "</h3><p>Motivo: " + esc(x.motivo) + ". A sua conta continua, com " + c.filhos.map(function (k) { return F.artigo(F.AL[k]) + " " + F.primeiro(F.AL[k].nome); }).join(" e ") + ". " + esc(a.nome.split(" ")[0]) + " não aparece mais na troca de filho, e os registros anteriores continuam guardados na escola.</p></div>"; });
    h += '<section class="ph" aria-labelledby="t-filhos"><h2 id="t-filhos">' + (c.filhos.length == 1 ? "Seu filho hoje" : "Seus filhos hoje") + "</h2></section>";
    h += '<div class="filhos-hoje">' + c.filhos.map(function (id) {
      var a = F.AL[id];
      return '<a class="fcard" href="#/dia" data-filho="' + id + '"><div class="top">' + '<span class="av ' + F.corFilho(id) + '" aria-hidden="true">' + esc(F.ini(a.nome)) + "</span><div><b>" + esc(a.nome) + "</b><small>" + esc(F.turmaDe(a).nome) + "</small></div></div><ul>" + linhasFilho(a).map(function (l) { return '<li class="' + l[0] + '">' + ic(l[1]) + "<span>" + esc(l[2]) + "</span></li>"; }).join("") + "</ul></a>";
    }).join("") + "</div>";
    var A = acompanhar();
    h += '<section class="cx" aria-labelledby="t-acomp"><div class="cx-h"><h2 id="t-acomp">Para acompanhar</h2></div>' + (A.length ? '<ul class="acomp">' + A.map(function (x) {
      var real = F.V.chegou && F.V.chegou.id == x.id;
      return '<li' + (real ? ' class="realce"' : "") + '><span class="ic ' + x.c + '">' + ic(x.i) + "</span><div><b>" + esc(x.t) + '</b><span class="d">' + esc(x.d) + '</span></div><a class="lk" href="' + x.h + '" data-filho="' + x.kid + '" aria-label="Ver: ' + esc(x.t) + '">Ver</a></li>';
    }).join("") + "</ul>" : '<p class="muted">Nada novo para acompanhar hoje.</p>') + "</section>";
    if (!F.temFin()) h += '<p class="nota">O financeiro, o contrato e a rematrícula ficam com quem assina o contrato. Você vê tudo o que é escolar dos seus filhos, como manda a lei para pai e mãe, morando juntos ou não (LDB, art. 12, VII).</p>';
    return h;
  });
  F.ACOES.deixar = function (b) { S().autDecisao[b.dataset.id] = "deixar"; F.salvar(); F.toast("Combinado: a autorização vence na data e a portaria deixa de liberar com essa pessoa."); F.rerender(true); };
  F.ACOES.baixar = function (b) {
    var p = S().pedidos.filter(function (x) { return x.id == b.dataset.id; })[0]; if (!p) return;
    p.baixado = true; F.salvar(); F.toast("Prévia: no portal real, o PDF baixa aqui, com código de verificação."); F.ir("#/pedidos/" + p.id);
  };

  // ---------- Registros do dia ----------
  F.tela("dia", "resp", function () {
    var a = F.filho(), s = S(), nome = F.primeiro(a.nome);
    var at = s.atrasos.filter(function (x) { return x.aluno == a.id && x.data == HOJE; }), sd = s.saidas.filter(function (x) { return x.aluno == a.id && x.data == HOJE; });
    var h = R2.chegouBanner() + ph(R2.ebFilho(a), "Registros do dia", "O que a portaria anotou hoje sobre " + F.artigo(a) + " " + esc(nome) + ". Entrada no horário não gera registro; atraso e saída antecipada, sim.");
    var L = at.map(function (x) { return { h: x.hora, t: "Chegada com atraso", d: x.motivo + ". Trouxe: " + x.trouxe + ". Registrado pela portaria.", c: "al", i: "relogio", id: x.id }; })
      .concat(sd.map(function (x) { return { h: x.hora, t: "Saída antecipada avisada", d: "Quem busca: " + x.quem + (x.motivo ? ". " + x.motivo : "") + ". A portaria confere o documento na saída.", c: "in", i: "saida", id: x.id }; }))
      .sort(function (p, q) { return p.h < q.h ? -1 : 1; });
    h += '<section class="cx"><div class="cx-h"><h2>Hoje, ' + esc(F.fext(HOJE)) + "</h2></div>" + (L.length ? '<ul class="lista">' + L.map(function (x) {
      var real = F.V.chegou && F.V.chegou.id == x.id;
      return '<li' + (real ? ' class="realce"' : "") + '><span class="h">' + esc(x.h) + '</span><span class="ic ' + (x.c == "al" ? "al" : "") + '">' + ic(x.i) + '</span><div><span class="t">' + esc(x.t) + '</span><span class="d">' + esc(x.d) + "</span></div></li>";
    }).join("") + "</ul>" : '<p class="vazio">Nenhum registro da portaria hoje. ' + esc(nome) + " entrou no horário.</p>") + "</section>";
    var mes = s.atrasosMes[a.id] || at.length;
    if (mes) h += '<p class="nota">Neste mês: ' + F.plural(mes, "atraso", "atrasos") + " registrado" + (mes == 1 ? "" : "s") + ".</p>";
    var auts = R2.autorizados(a).filter(function (u) { return R2.vence(u) != "vencido"; });
    h += '<section class="cx" id="saida"><div class="cx-h"><h2>Avisar uma saída antecipada</h2></div><form class="form" data-form="saida"><p class="muted">A portaria recebe o aviso na lista do dia e só libera com quem está autorizado.</p><div class="linha2"><div class="campo"><label for="s-hora">Horário</label><input type="time" id="s-hora" name="hora" value="10:30" required></div><div class="campo"><label for="s-quem">Quem vai buscar</label><select class="in" id="s-quem" name="quem">' + auts.map(function (u) { return "<option>" + esc(u.nome + " (" + u.par.toLowerCase() + ")") + "</option>"; }).join("") + '</select></div></div><div class="campo"><label for="s-mot">Motivo (opcional)</label><input type="text" id="s-mot" name="motivo" maxlength="80" placeholder="Consulta médica, viagem"></div><div class="resumo-envio">' + ic("info") + '<span><b>Ao enviar:</b> a portaria vê o aviso na lista do dia e só libera com quem está autorizado, conferindo o documento. Você acompanha aqui.</span></div><p class="erro" role="alert"></p><div class="acoes ds-grupo"><button class="bt" type="submit">' + ic("saida") + 'Avisar a portaria</button></div></form><p class="nota">Quem não está na lista precisa ser incluído antes em <a href="#/autorizados">Autorizados de busca</a>.</p></section>';
    return h;
  });
  F.FORMS.saida = function (f) {
    var a = F.filho(); if (!f.hora.value) { f.querySelector(".erro").textContent = "Escolha o horário."; return; }
    S().saidas.push({ id: "sd" + F.seq(), aluno: a.id, data: HOJE, hora: f.hora.value, quem: f.quem.value, motivo: corta(f.motivo.value, 80) });
    F.salvar(); F.toast("Aviso enviado. Prévia: no portal real, a portaria vê na lista do dia."); F.rerender(true);
  };

  // ---------- Autorizados de busca ----------
  var PARENTES = ["Avó", "Avô", "Tia", "Tio", "Madrinha", "Padrinho", "Irmã maior de idade", "Irmão maior de idade", "Vizinha", "Vizinho", "Transporte escolar", "Outro"];
  F.tela("autorizados", "resp", function (r) {
    var a = F.filho(), c = F.conta(), nome = F.primeiro(a.nome), ren = r.q.renovar ? R2.autorizados(a).filter(function (u) { return u.id == r.q.renovar; })[0] : null;
    var h = ph(R2.ebFilho(a), "Autorizados de busca", "Quem pode buscar " + F.artigo(a) + " " + esc(nome) + ". A família propõe; a secretaria confere o documento e aprova. A portaria só vê quem foi aprovado.", DS.botao({ rotulo: "Propor um autorizado", tipo: "primario", href: "#/autorizados?ir=propor", icone: "mais" }));
    var V = F.V.novaProp;
    if (V) {
      h += '<div class="alerta ok realce"><div style="display:flex;gap:14px;align-items:center"><span class="visto anima">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><div><h3>Pedido ' + esc(V.id) + " enviado à secretaria</h3><p>" + esc(V.nome) + " (" + esc(V.par.toLowerCase()) + ") fica como \"aguardando aprovação\". Você recebe o aviso quando a secretaria aprovar.</p></div></div>" +
        F.ponte({ tipo: "autorizado", id: V.id, alunoId: V.alunos[0], alunos: V.alunos, nome: V.nome, parentesco: V.par, documento: V.docFull || V.doc, validade: V.val, retirada: V.ret, veiculo: V.veic, observacao: V.obs, quemPediu: c.nome }) + "</div>";
      F.V.novaProp = null;
    }
    h += '<section class="cx"><div class="cx-h"><h2>Aprovados</h2></div><ul class="lista">' + R2.autorizados(a).map(function (u) {
      var v = R2.vence(u), dec = S().autDecisao[u.id];
      var stt = v == "vencido" ? F.st("Venceu em " + F.fd(u.val), "pe") : v == "vencendo" ? F.st((dec ? "Vai vencer em " : "Vence em ") + F.fd(u.val), "al") + (dec ? "" : ' <a class="bt ok" href="#/autorizados?renovar=' + esc(u.id) + '">Renovar</a>') : u.val ? F.st("Válido até " + F.fdc(u.val), "ok") : F.st("Sem prazo", "ok");
      return "<li>" + F.av(u.nome) + '<div><span class="t">' + esc(u.nome) + '</span><span class="d">' + esc(u.par) + ". Documento com final " + esc(u.doc) + ". " + esc(u.ret || "A pé") + (u.veic ? ", " + esc(u.veic) : "") + (u.obs ? ". " + esc(u.obs) : "") + '.</span><div class="meta ds-grupo">' + stt + "</div></div></li>";
    }).join("") + "</ul></section>";
    var P = R2.propostas(a);
    if (P.length) h += '<section class="cx"><div class="cx-h"><h2>Pedidos de inclusão</h2></div><ul class="lista">' + P.map(function (p) {
      return '<li><span class="ic al">' + ic("autorizados") + '</span><div><span class="t">' + esc(p.nome) + " (" + esc(p.par.toLowerCase()) + ')</span><span class="d">Pedido ' + esc(p.id) + " por " + esc(p.por) + " em " + esc(F.fd(p.em)) + ". Validade pedida: " + esc(F.fdc(p.val)) + '.</span></div><span class="fim">' + F.st("Aguardando a secretaria", "al") + "</span></li>";
    }).join("") + "</ul></section>";
    var ks = c.filhos;
    h += '<section class="cx" id="propor"><div class="cx-h"><h2>' + (ren ? "Renovar a autorização de " + esc(ren.nome) : "Propor um autorizado") + '</h2></div><form class="form" data-form="autorizado" novalidate><div class="linha2">' + DS.campo({ id: "u-nome", nome: "nome", rotulo: "Nome completo", valor: ren ? ren.nome : "", max: 60, autocomplete: "off" }) + '<div class="campo"><label for="u-par">Parentesco ou relação</label><select class="in" id="u-par" name="par">' + PARENTES.map(function (p) { return "<option" + (ren && ren.par == p ? " selected" : "") + ">" + p + "</option>"; }).join("") + "</select></div></div>" +
      '<div class="linha2">' + DS.campo({ id: "u-doc", nome: "doc", rotulo: "RG ou CPF", ajuda: "A portaria vê só os 3 últimos números.", inputmode: "numeric", max: 14 }) + '<div class="campo"><label for="u-val">Válido até</label><input type="date" id="u-val" name="val" value="2027-12-31" min="' + HOJE + '" required></div></div>' +
      '<fieldset><legend>Como busca</legend><div class="opcs">' + ["A pé", "Carro", "Moto", "Van escolar"].map(function (x, i) { return '<label><input type="radio" name="ret" value="' + x + '"' + ((ren ? ren.ret == x : i == 0) ? " checked" : "") + "><span>" + x + "</span></label>"; }).join("") + "</div></fieldset>" +
      '<div class="linha2"><div class="campo"><label for="u-veic">Veículo e placa (opcional)</label><input type="text" id="u-veic" name="veic" maxlength="60" value="' + (ren && ren.veic ? esc(ren.veic) : "") + '"></div><div class="campo"><label for="u-obs">Observação (opcional)</label><input type="text" id="u-obs" name="obs" maxlength="80" placeholder="Busca às sextas" value="' + (ren && ren.obs ? esc(ren.obs) : "") + '"></div></div>' +
      (ks.length > 1 ? '<fieldset><legend>Pode buscar</legend><div class="opcs">' + ks.map(function (id) { return '<label><input type="checkbox" name="kids" value="' + id + '"' + (id == a.id ? " checked" : "") + "><span>" + esc(nomeKid(id)) + "</span></label>"; }).join("") + "</div></fieldset>" : "") +
      '<div class="resumo-envio">' + ic("info") + '<span><b>Ao enviar:</b> a secretaria recebe e confere o documento, em até 1 dia útil. Até a aprovação, a portaria não libera com essa pessoa. Você acompanha em Autorizados de busca.</span></div>' +
      '<p class="erro" role="alert" id="u-kids-er"></p><div class="acoes ds-grupo"><button class="bt" type="submit" data-um-clique>' + ic("autorizados") + "Enviar para a secretaria aprovar</button></div></form></section>";
    h += '<p class="nota">O aluno não vê esta tela. Só a secretaria muda a lista, a pedido de quem tem a guarda, com documento.</p>';
    return h;
  });
  F.FORMS.autorizado = function (f) {
    var e = f.querySelector("#u-kids-er"), nome = corta(f.nome.value, 60), doc = String(f.doc.value).replace(/\D/g, ""), erros = 0;
    DS.limparErros(f); e.textContent = "";
    if (nome.split(" ").length < 2) { DS.erroCampo(f, "nome", "Escreva o nome e o sobrenome."); erros++; }
    if (doc.length < 5) { DS.erroCampo(f, "doc", "Confira o número do documento: pelo menos 5 números."); erros++; }
    if (erros) { var x = f.querySelector('[aria-invalid="true"]'); if (x) x.focus(); return; }
    var kids = f.kids ? [].slice.call(f.querySelectorAll('input[name="kids"]:checked')).map(function (x) { return x.value; }) : [F.filho().id];
    if (!kids.length) { e.textContent = "Escolha pelo menos um filho."; DS.liberar(f); return; }
    var ret = (f.querySelector('input[name="ret"]:checked') || {}).value || "A pé";
    var p = { id: "P-" + (4300 + F.seq()), alunos: kids, nome: nome, par: f.par.value, doc: doc.slice(-3), docFull: doc, val: f.val.value || "2027-12-31", ret: ret, veic: corta(f.veic.value, 60), obs: corta(f.obs.value, 80), em: HOJE, por: F.conta().nome, status: "Aguardando aprovação da secretaria" };
    var guard = { id: p.id, alunos: p.alunos, nome: p.nome, par: p.par, doc: p.doc, val: p.val, ret: p.ret, veic: p.veic, obs: p.obs, em: p.em, por: p.por, status: p.status };
    S().autProp.push(guard); F.salvar();
    F.V.novaProp = p; F.toast("Pedido " + p.id + " enviado à secretaria.");
    if (location.hash.indexOf("renovar") > -1) F.ir("#/autorizados"); else F.rerender(false);
  };

  // ---------- Pedidos e documentos ----------
  var COM_PRAZO = ["Declaração de frequência (assinada pela secretaria)", "Histórico escolar", "Transferência", "Reunião com a coordenação", "Atualização de cadastro"];
  F.tela("pedidos", "ambos", function (r) {
    var a = F.filho(), resp = F.ehResp(), nome = F.primeiro(a.nome), s = S();
    if (r.seg[0] == "doc") return documento(r.q.tipo == "frequencia" ? "frequencia" : "matricula", a);
    if (r.seg[0]) return detalhe(r.seg[0]);
    var pre = r.q.novo == "reuniao" ? "Reunião com a coordenação" : r.q.novo == "cadastro" ? "Atualização de cadastro" : r.q.novo == "historico" ? "Histórico escolar" : null;
    if (pre) F.aoRender(function () { var el = document.getElementById("novo"); if (el) el.scrollIntoView({ block: "start", behavior: "instant" }); });
    var h = ph(R2.ebFilho(a), resp ? "Pedidos e documentos" : "Declarações", resp ? "Declarações de matrícula e de frequência saem na hora, com código de verificação. O resto vira protocolo, com prazo e acompanhamento, sem ir ao balcão." : "Você mesmo emite as declarações de matrícula e de frequência, na hora. Os outros documentos quem pede é a sua família.", resp ? DS.botao({ rotulo: "Pedir com prazo", tipo: "primario", href: "#/pedidos?ir=novo", icone: "mais" }) : "");
    h += '<section class="cx"><div class="cx-h"><h2>Na hora</h2></div><div class="atalhos"><a class="atalho" href="#/pedidos/doc?tipo=matricula"><span class="ic ok">' + ic("pedidos") + '</span>Declaração de matrícula<small>PDF na hora</small></a><a class="atalho" href="#/pedidos/doc?tipo=frequencia"><span class="ic ok">' + ic("frequencia") + "</span>Declaração de frequência<small>PDF na hora</small></a></div></section>";
    if (resp) {
      var V = F.V.novoPed;
      if (V) {
        h += '<div class="alerta ok realce"><div style="display:flex;gap:14px;align-items:center"><span class="visto anima"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><div><h3>Protocolo ' + esc(V.id) + "</h3><p>" + esc(V.tipo) + " d" + F.artigo(F.AL[V.aluno]) + " " + esc(nomeKid(V.aluno)) + ". Prazo: " + esc(F.fext(V.prazo)) + ". Você acompanha aqui e recebe o aviso quando ficar pronto.</p></div></div>" +
          F.ponte({ tipo: "pedido", id: V.id, alunoId: V.aluno, tipoPedido: TIPO_PONTE[V.tipo] || V.tipo, observacao: V.obs, quemPediu: F.conta().nome }) + "</div>";
        F.V.novoPed = null;
      }
      // Meus pedidos antes do formulário: abre nos que ainda não foram entregues, com contagem
      var T = s.pedidos.filter(function (p) { return F.filhos().indexOf(p.aluno) > -1; }).sort(function (p, q) { return p.aberto < q.aberto ? 1 : -1; });
      var AB = T.filter(function (p) { return p.status != "Entregue"; }), so = r.q.f != "todos" && AB.length > 0, L = so ? AB : T;
      var lp = R2.lista("pedidos", L, function (p) {
        return '<li><span class="ic ' + (p.status == "Pronto" ? "ok" : "") + '">' + ic("pedidos") + '</span><div><a class="t" href="#/pedidos/' + esc(p.id) + '" style="text-decoration:none;color:var(--brand);padding:10px 0;display:inline-block">' + esc(p.tipo) + '</a><span class="d">' + esc(p.id) + " · " + esc(nomeKid(p.aluno)) + " · pedido em " + esc(F.fd(p.aberto)) + ", prazo " + esc(F.fd(p.prazo)) + '</span></div><span class="fim">' + F.st(p.status, p.status == "Pronto" || p.status == "Entregue" ? "ok" : "in") + "</span></li>";
      });
      h += '<section class="cx" id="meus"><div class="cx-h"><h2>Meus pedidos</h2></div>' + (T.length ? R2.abas("Filtro", [R2.aba("#/pedidos?ir=meus", "Em aberto", AB.length, so), R2.aba("#/pedidos?f=todos&ir=meus", "Todos", T.length, !so)]) + '<ul class="lista" data-lista="pedidos">' + lp.h + "</ul>" + lp.bt : '<p class="muted">Nenhum pedido ainda.</p>') + "</section>";
      h += '<section class="cx" id="novo"><div class="cx-h"><h2>Pedir com prazo</h2></div><form class="form" data-form="pedido"><fieldset><legend>O que você precisa</legend><div class="opcs">' + COM_PRAZO.map(function (t, i) { return '<label><input type="radio" name="tipo" data-muda="resumo-ped" value="' + esc(t) + '"' + ((pre ? pre == t : i == 1) ? " checked" : "") + "><span>" + esc(t.replace(" (assinada pela secretaria)", " em papel")) + " · " + PRAZO[t] + " dias úteis</span></label>"; }).join("") + '</div></fieldset><div class="campo"><label for="p-obs">Observação (opcional)</label><textarea id="p-obs" name="obs" maxlength="200" placeholder="Para que é, ou o melhor horário para a reunião">' + esc(r.q.obs || "") + '</textarea></div><div class="resumo-envio" id="res-ped">' + ic("info") + "<span>" + resumoPed(pre || COM_PRAZO[1]) + '</span></div><p class="erro" role="alert"></p><div class="acoes ds-grupo"><button class="bt" type="submit">' + ic("pedidos") + "Fazer o pedido para " + esc(nome) + "</button></div></form></section>";
      h += '<div class="alerta in"><h3>Documento não fica preso por mensalidade</h3><p>A escola não pode reter documentos escolares por falta de pagamento (Lei 9.870/1999, art. 6º). Histórico e transferência saem no prazo, mesmo com pendência na educbank.</p></div>';
    }
    return h;
  });
  function resumoPed(tipo) {
    var quem = tipo == "Reunião com a coordenação" ? "a coordenação recebe o pedido e marca o horário" : "a secretaria recebe o pedido";
    return "<b>Ao enviar:</b> " + quem + ", o prazo é de " + PRAZO[tipo] + " dias úteis (até " + esc(F.fd(DADOS.addUteis(HOJE, PRAZO[tipo]))) + ") e você acompanha em Pedidos e documentos.";
  }
  F.ACOES["resumo-ped"] = function (i) { var b = document.querySelector("#res-ped span"); if (b) b.innerHTML = resumoPed(i.value); };
  F.FORMS.pedido = function (f) {
    var tipo = (f.querySelector('input[name="tipo"]:checked') || {}).value, a = F.filho();
    if (!tipo) { f.querySelector(".erro").textContent = "Escolha o tipo."; return; }
    var p = { id: "P-" + (4300 + F.seq()), aluno: a.id, tipo: tipo, aberto: HOJE, prazo: DADOS.addUteis(HOJE, PRAZO[tipo] || 3), status: "Novo", por: F.conta().nome, obs: corta(f.obs.value, 200) };
    S().pedidos.unshift(p); F.salvar(); F.V.novoPed = p; F.toast("Protocolo " + p.id + " aberto.");
    if (location.hash != "#/pedidos") F.ir("#/pedidos"); else F.rerender(false);
  };
  function codigo(a, t) { var n = F.DF.hashN(a.id + t + HOJE).toString(36).toUpperCase(); return "DB-" + n.slice(0, 4) + "-" + n.slice(4, 8).padEnd(4, "7"); }
  function documento(tipo, a) {
    var t = F.turmaDe(a), seg = F.B.SEG[t.seg], f = R2.freq(a), cod = codigo(a, tipo);
    var corpo = tipo == "matricula" ? "Declaramos, para os devidos fins, que <b>" + esc(a.nome.toUpperCase()) + "</b>, RA " + esc(a.mat) + ", nascid" + F.artigo(a) + " em " + esc(F.fdc(a.nasc)) + ", está regularmente matriculad" + F.artigo(a) + " no " + esc(t.serie) + " (" + esc(seg) + "), período da " + esc(t.per.toLowerCase()) + ", no ano letivo de 2026, neste estabelecimento de ensino."
      : "Declaramos, para os devidos fins, que <b>" + esc(a.nome.toUpperCase()) + "</b>, RA " + esc(a.mat) + ", aluno" + (a.fem ? "a" : "") + " do " + esc(t.serie) + " (" + esc(seg) + "), período da " + esc(t.per.toLowerCase()) + ", tem frequência de " + F.num(f.pres) + "% no ano letivo de 2026, até " + esc(F.fdc(HOJE)) + ".";
    var h = '<a class="lk" href="#/pedidos">' + ic("voltar") + "Voltar</a>" + ph("Documento na hora", tipo == "matricula" ? "Declaração de matrícula" : "Declaração de frequência", "Pronta agora. Quem recebe confere a autenticidade pelo código de verificação, no site da escola.");
    h += '<article class="doc" aria-label="Documento"><div class="dcab">' + document.querySelector(".logo svg").outerHTML + "<div><b>Colégio Dom Bosco Vila Matilde</b><small>Secretaria escolar</small></div></div><h2>Declaração</h2><p>" + corpo + "</p><p>São Paulo, " + esc(F.fext(HOJE).replace(/^\w+, /, "")) + " de " + HOJE.slice(0, 4) + '.</p><p class="cod">Código de verificação: <b>' + cod + "</b>. Documento de demonstração, sem validade: dados fictícios.</p></article>";
    h += '<div class="acoes ds-grupo"><button class="bt" type="button" data-acao="pdf">' + ic("baixar") + 'Baixar PDF</button><a class="bt ln" href="#/pedidos">Voltar aos pedidos</a></div>';
    return h;
  }
  F.ACOES.pdf = function () { F.toast("Prévia: no portal real, o PDF baixa aqui, assinado pela escola."); };
  function detalhe(id) {
    var p = S().pedidos.filter(function (x) { return x.id == id && F.filhos().indexOf(x.aluno) > -1; })[0];
    if (!p) return '<a class="lk" href="#/pedidos">' + ic("voltar") + "Voltar</a>" + '<p class="vazio">Pedido não encontrado.</p>';
    var feito = p.status == "Pronto" || p.status == "Entregue", meio = p.status == "Em andamento";
    var h = '<a class="lk" href="#/pedidos">' + ic("voltar") + "Voltar aos pedidos</a>" + ph("Protocolo " + p.id, p.tipo, esc(nomeKid(p.aluno)) + ". Pedido por " + esc(p.por) + " em " + esc(F.fd(p.aberto)) + ". Prazo: " + esc(F.fext(p.prazo)) + ".");
    h += '<section class="cx"><ol class="tl"><li class="feito"><b>Pedido recebido</b><span>' + esc(F.fdl(p.aberto)) + ', pelo Portal da Família</span></li><li class="' + (feito ? "feito" : meio ? "atual" : "") + '"><b>Em andamento na secretaria</b><span>' + (feito || meio ? "A secretaria já está cuidando." : "Ainda na fila.") + '</span></li><li class="' + (feito ? "feito" : "") + '"><b>Pronto</b><span>' + (feito ? "Assinado, com código de verificação." : "Até " + esc(F.fd(p.prazo)) + ".") + "</span></li></ol>" + (p.obs ? '<p class="nota" style="margin-top:14px">Observação: ' + esc(p.obs) + "</p>" : "") + "</section>";
    if (feito && /matrícula|frequência/.test(p.tipo)) h += '<div class="acoes ds-grupo"><a class="bt" href="#/pedidos/doc?tipo=' + (/frequência/.test(p.tipo) ? "frequencia" : "matricula") + '" data-filho="' + p.aluno + '">' + ic("pedidos") + 'Ver o documento</a><button class="bt ln" type="button" data-acao="pdf">' + ic("baixar") + "Baixar PDF</button></div>";
    return h;
  }

  // ---------- Rematrícula 2027 ----------
  F.tela("rematricula", "resp", function () {
    var a = F.filho(), r = S().rematr[a.id] || { st: "Pendente" }, prox = R2.PROX(a.id), t = F.turmaDe(a), nome = F.primeiro(a.nome);
    var h = ph(R2.ebFilho(a), "Rematrícula 2027", "On-line, sem fila e sem papel. Confira os dados, confirme a ficha de saúde e os autorizados, aceite o contrato e pronto.");
    if (!prox) return h + '<div class="alerta in"><h3>Não há rematrícula para ' + esc(nome) + "</h3><p>" + esc(t.serie) + " é a última etapa do colégio. A secretaria fala com a família sobre o histórico e os próximos passos.</p></div>";
    if (r.st == "Confirmada") {
      var V = F.V.remOk;
      h += '<div class="alerta ok' + (V ? " realce" : "") + '"><div style="display:flex;gap:14px;align-items:center"><span class="visto' + (V ? " anima" : "") + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><div><h3>Vaga de 2027 confirmada</h3><p>' + esc(nome) + " no " + esc(prox) + ", período da " + esc((r.per || t.per).toLowerCase()) + ". Confirmada por " + esc(r.por) + " em " + esc(F.fd(r.em)) + (r.prot ? ". Protocolo " + esc(r.prot) : "") + ".</p></div></div></div>";
      if (V) { h += '<p class="nota">Prévia: no portal real, a confirmação segue as regras da escola e da educbank (por exemplo, sem débito em aberto) e o contrato assinado fica em Financeiro.</p>'; F.V.remOk = null; }
      return h;
    }
    if (!F.ehFin(a.id)) return h + '<div class="alerta in"><h3>Quem faz a rematrícula é quem assina o contrato</h3><p>A rematrícula de ' + esc(nome) + " ainda está pendente. Ela é feita pelo responsável financeiro. Você recebe a confirmação aqui quando estiver feita.</p></div>";
    var c = F.conta();
    h += '<ol class="passos ds-grupo" aria-label="Passos"><li class="atual">1. Dados</li><li>2. Saúde e autorizados</li><li>3. Contrato</li></ol>';
    h += '<form class="form" data-form="rematr"><section class="cx"><div class="cx-h"><h2>1. Confira os dados</h2></div><dl class="dl"><div><dt>Aluno</dt><dd>' + esc(a.nome) + "</dd></div><div><dt>Em 2027</dt><dd>" + esc(prox) + "</dd></div><div><dt>Responsáveis</dt><dd>" + a.resp.map(function (x) { return esc(x.nome) + " (" + esc(x.par.toLowerCase()) + (x.fin ? ", financeiro" : "") + ")"; }).join("; ") + '</dd></div></dl><fieldset style="margin-top:12px"><legend>Período em 2027</legend><div class="opcs">' + ["Manhã", "Tarde"].map(function (p) { return '<label><input type="radio" name="per" value="' + p + '"' + (p == t.per ? " checked" : "") + "><span>" + p + "</span></label>"; }).join("") + '</div></fieldset></section>' +
      '<section class="cx"><div class="cx-h"><h2>2. Saúde e autorizados</h2></div><p class="muted">Na ficha: ' + (a.saude.alergias.length ? "alergia a " + esc(a.saude.alergias.join(", ").toLowerCase()) : "sem alergias informadas") + ". " + F.plural(R2.autorizados(a).length, "pessoa autorizada", "pessoas autorizadas") + ' a buscar.</p><label class="aceite" style="margin-top:12px"><input type="checkbox" name="saude"><span>Conferi a ficha de saúde e os autorizados de busca, e estão certos.</span></label><p class="nota" style="margin-top:6px">Para conferir antes: <a href="#/saude">ficha de saúde</a> e <a href="#/autorizados">autorizados de busca</a>.</p></section>' +
      '<section class="cx"><div class="cx-h"><h2>3. Contrato 2027</h2></div><p class="muted">Na prévia, o contrato é um texto de exemplo. No portal real, aparece o contrato da escola, com aceite eletrônico registrado.</p><label class="aceite" style="margin-top:12px"><input type="checkbox" name="contrato"><span>Li e aceito o contrato de prestação de serviços educacionais de 2027, em nome de ' + esc(c.nome) + '.</span></label></section><div class="resumo-envio">' + ic("info") + '<span><b>Ao confirmar:</b> a vaga de 2027 fica reservada, a secretaria recebe a confirmação e o contrato aceito fica guardado em Financeiro.</span></div><p class="erro" role="alert"></p><div class="acoes ds-grupo"><button class="bt cta gr" type="submit">' + ic("rematricula") + "Confirmar a rematrícula</button></div></form>";
    return h;
  });
  F.FORMS.rematr = function (f) {
    var e = f.querySelector(".erro");
    if (!f.saude.checked) { e.textContent = "Confira a ficha de saúde e os autorizados."; return; }
    if (!f.contrato.checked) { e.textContent = "Para confirmar, aceite o contrato."; return; }
    var a = F.filho(), per = (f.querySelector('input[name="per"]:checked') || {}).value || F.turmaDe(a).per;
    S().rematr[a.id] = { st: "Confirmada", em: HOJE, por: F.conta().nome, per: per, prot: "R-27" + String(F.seq()).padStart(4, "0") };
    F.salvar(); F.V.remOk = true; F.toast("Rematrícula 2027 confirmada."); F.rerender(false);
  };

  // ---------- Saúde ----------
  F.tela("saude", "resp", function () {
    var a = F.filho(), sa = a.saude;
    var h = ph(R2.ebFilho(a), "Saúde", "Dado sensível: só os responsáveis veem esta tela. O aluno não vê. Na escola, cada acesso a ela fica registrado.");
    h += '<section class="cx"><dl class="dl"><div><dt>Alergias</dt><dd>' + (sa.alergias.length ? esc(sa.alergias.join(", ")) : "Nenhuma informada") + "</dd></div><div><dt>Medicação</dt><dd>" + (sa.med ? esc(sa.med) : "Nenhuma informada") + "</dd></div><div><dt>Observações</dt><dd>" + (sa.obs ? esc(sa.obs) : "Nenhuma") + "</dd></div><div><dt>Contato de emergência</dt><dd>" + esc(sa.emerg) + '</dd></div></dl><div class="acoes ds-grupo" style="margin-top:14px"><a class="bt ln" href="#/pedidos?novo=cadastro&amp;obs=' + encodeURIComponent("Atualizar a ficha de saúde") + '">Pedir atualização</a></div></section>';
    h += '<p class="nota">Remédio na escola só com receita entregue na secretaria. A portaria e o professor veem apenas o alerta que importa para o dia (por exemplo, uma alergia), nunca a ficha inteira.</p>';
    return h;
  });

  // ---------- Financeiro (só o responsável financeiro) ----------
  F.tela("financeiro", "fin", function () {
    var c = F.conta(), L = c.fin.map(function (id) { return F.AL[id]; });
    var h = ph("Responsável financeiro", "Financeiro", "Boletos, Pix e segunda via ficam no Minhas Faturas, da educbank. O portal leva você até lá e não guarda boleto nem cartão.");
    h += '<section class="cx"><div class="cx-h"><h2>Minhas Faturas</h2></div><p class="muted">Acesso com o seu CPF, no site da educbank.</p><div class="acoes ds-grupo" style="margin-top:12px"><button class="bt cta gr" type="button" data-acao="educbank">' + ic("externo") + "Abrir o Minhas Faturas</button></div></section>";
    h += '<section class="cx"><div class="cx-h"><h2>Contratos</h2></div><ul class="lista">' + L.map(function (a) {
      var r = S().rematr[a.id] || {};
      return '<li><span class="ic ok">' + ic("pedidos") + '</span><div><span class="t">' + esc(a.nome) + '</span><span class="d">Contrato 2026 ' + (a.docs["Contrato 2026 assinado"] ? "assinado" : "pendente") + ". Rematrícula 2027: " + esc((r.st || "não se aplica").toLowerCase()) + ".</span></div></li>";
    }).join("") + "</ul></section>";
    h += '<p class="nota">Situação "em dia" ou "pendente" aparece aqui só se a educbank liberar a integração (a confirmar com a escola). Os outros responsáveis e o aluno não veem esta tela.</p>';
    return h;
  });
  F.ACOES.educbank = function () { F.toast("Prévia: no portal real, abre o Minhas Faturas da educbank."); };

  // ---------- Carteirinha ----------
  function qr(seed) {
    var n = 25, R = DADOS.rng(F.DF.hashN(seed)), m = [], x, y, s = "";
    for (y = 0; y < n; y++) { m.push([]); for (x = 0; x < n; x++) m[y].push(R() < .5); }
    function finder(ox, oy) { for (var j = -1; j < 8; j++) for (var i = -1; i < 8; i++) { var X = ox + i, Y = oy + j; if (X < 0 || Y < 0 || X >= n || Y >= n) continue; var d = Math.max(Math.abs(i - 3), Math.abs(j - 3)); m[Y][X] = d != 2 && d != 4 && d <= 3; } }
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (m[y][x]) s += "M" + x + " " + y + "h1v1h-1z";
    return '<svg viewBox="-1 -1 27 27" aria-hidden="true"><path d="' + s + '" fill="#0B1F49"/></svg>';
  }
  F.tela("carteirinha", "ambos", function () {
    var a = F.filho(), t = F.turmaDe(a), resp = F.ehResp();
    var h = ph(R2.ebFilho(a), "Carteirinha", "Para a portaria conferir quem entra e sai: o QR mostra o nome, a turma e se a matrícula está ativa.");
    h += '<div class="cart"><div class="cab">' + document.querySelector(".logo svg").outerHTML + "<div><b>Colégio Dom Bosco</b><small>Vila Matilde · 2026</small></div></div><div class=\"pess\">" + '<span class="av ' + (resp ? F.corFilho(a.id) : "c0") + '" aria-hidden="true">' + esc(F.ini(a.nome)) + "</span><div><b>" + esc(a.nome) + "</b><span>" + esc(t.nome) + "</span><span>RA " + esc(a.mat) + '</span></div></div><div class="qr"><div class="qrb">' + qr(a.id) + "</div><p><b>Matrícula ativa</b><br>Válida até 31/01/2027. QR ilustrativo na prévia.</p></div></div>";
    h += '<p class="nota">Sem foto de criança na prévia: as iniciais ficam no lugar. No portal real, a foto é enviada pela família e aprovada pela secretaria.</p>';
    h += '<div class="alerta in"><h3>Não é carteira de meia-entrada</h3><p>A carteirinha serve para a portaria. A carteira de estudante para meia-entrada é emitida pela UNE, pela UBES e por outras entidades estudantis (Lei 12.933/2013).</p></div>';
    return h;
  });

  // ---------- Minha conta ----------
  // "todos": o ex-aluno também tem Minha conta (aparelhos e senha), além dos documentos (AUDITORIA F-01)
  F.tela("conta", "todos", function () {
    var c = F.conta(), resp = c.tipo == "resp", h = ph(resp ? "Responsável" : c.tipo == "ex" ? "Ex-aluno" : "Aluno", "Minha conta", resp ? "Você entra com CPF e um código de 6 números no WhatsApp. Sem senha para esquecer." : "Você entra com o seu RA e a sua senha.");
    var AP = F.aparelhos(c);
    h += '<section class="cx" id="aparelhos"><div class="cx-h"><h2>Aparelhos conectados</h2></div>' + (AP.length ? '<ul class="lista">' + AP.map(function (x) {
      return '<li><span class="ic' + (x.atual ? " ok" : "") + '">' + ic(/Celular/.test(x.nome) ? "celular" : "monitor") + '</span><div><span class="t">' + esc(x.nome) + '</span><span class="d">Último acesso: ' + esc(x.quando) + (x.confiavel ? ". Aparelho confiável" : "") + '</span></div><span class="fim">' + DS.botao({ tipo: "sair", acao: "sair-ap", rotulo: "Sair deste aparelho", dados: { id: x.id } }) + '</span></li>';
    }).join("") + "</ul>" : '<p class="muted">Nenhum aparelho conectado.</p>') + '<p class="nota">Lista de exemplo. Se aparecer um aparelho que não é seu, tire ele da conta.</p><div class="acoes ds-grupo" style="margin-top:12px">' + DS.botao({ tipo: "sair", acao: "sair-todos", rotulo: "Sair de todos" }) + '</div></section>';
    if (resp) {
      // vínculos e login dos filhos numa seção só (antes eram duas): menos rolagem no celular, sem tirar nada
      var enc = F.encerrados(c);
      h += '<section class="cx"><div class="cx-h"><h2>Filhos: vínculo e login</h2></div><ul class="lista">' + c.filhos.map(function (id) {
        var a = F.AL[id], sg = F.turmaDe(a).seg, tem = sg != "infantil" && sg != "fund1";
        return '<li>' + '<span class="av ' + F.corFilho(id) + '" aria-hidden="true">' + esc(F.ini(a.nome)) + '</span><div><span class="ds-grupo"><span class="t">' + esc(a.nome) + "</span>" + F.st("Ativo", "ok") + "</span>" + '<span class="d">' + esc(F.turmaDe(a).nome) + (F.ehFin(id) ? ". Responsável pedagógico e financeiro" : ". Responsável pedagógico") + ".</span>" +
          '<span class="d">' + (tem ? "Tem login próprio (RA " + esc(a.mat) + '). <button class="lk" type="button" data-acao="senha-filho">Criar nova senha</button>' : "Não tem login: no " + esc(F.turmaDe(a).serie) + ", quem acompanha é a família.") + "</span></div></li>";
      }).join("") +
        enc.map(function (x) { var a = F.AL[x.aluno]; return "<li>" + F.av(a.nome, "c3") + '<div><span class="t">' + esc(a.nome) + '</span><span class="d">O vínculo com ' + esc(a.nome.split(" ")[0]) + " foi encerrado pela secretaria em " + esc(F.fd(x.em)) + ". " + esc(x.motivo.charAt(0).toUpperCase() + x.motivo.slice(1)) + '.</span></div><span class="fim">' + F.st("Encerrado", "pe") + "</span></li>"; }).join("") + '</ul><p class="nota">Só a secretaria cria e encerra vínculos. Encerrar um vínculo não apaga a conta: ela continua com os outros filhos.</p></section>';
    } else {
      if (c.maior) h += '<div class="alerta in"><h3>Você tem 18 anos</h3><p>A proposta é que os seus dados sejam seus: o responsável vê o que você autorizar ou o que o contrato prevê. A escola confirma essa regra com o advogado dela.</p></div>';
      h += '<section class="cx"><div class="cx-h"><h2>Senha</h2></div><p class="muted">Esqueceu? A sua família cria uma nova pelo portal dela.</p><div class="acoes ds-grupo" style="margin-top:12px"><button class="bt ln" type="button" data-acao="senha">Trocar a senha</button></div></section>';
    }
    var tema = '<div class="tema-bloco" style="margin-top:16px"><span class="rot" id="rot-tema-c">Aparência</span><div class="tema ds-grupo" role="group" aria-labelledby="rot-tema-c" data-tema-sel></div></div>';
    h += F.blocoInstalar ? F.blocoInstalar(tema) : '<section class="cx">' + tema + "</section>";
    h += '<p class="cred-conta">Website by <a href="https://instagram.com/wxrtiz" target="_blank" rel="noopener">Sentiero AI</a></p>';
    F.aoRender(function () { F.aplicarTema(F.temaEscolhido()); });
    return h;
  });
  F.ACOES["senha-filho"] = function () { F.toast("Prévia: no portal real, o código para a nova senha vai para o seu WhatsApp."); };
  F.ACOES.senha = function () { F.toast("Prévia: no portal real, você troca a senha aqui."); };
})();
