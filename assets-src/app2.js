// Portal do Aluno e da Família: regras (o que está pendente, frequência, notas, agenda) e telas comuns aos dois perfis.
// Sempre filtradas pelo vínculo: a família só vê os próprios filhos; o aluno, só a si mesmo.
var R2 = (function () {
  "use strict";
  var esc = F.esc, ic = F.ic, HOJE = F.HOJE;
  function S() { return F.get(); }
  var MEDIA = 6; // média da prévia; no portal real vale a regra do regimento da escola

  // ---------- agenda e avisos ----------
  function eventos() {
    var ids = F.filhos();
    return DADOS.eventos(F.B).concat(S().extraEv).map(function (e) {
      var k = ids.filter(function (id) { return F.publicoOk(e.pub, F.AL[id]); });
      return k.length ? { e: e, kids: k } : null;
    }).filter(Boolean).sort(function (a, b) { return a.e.data < b.e.data ? -1 : 1; });
  }
  function avisos() {
    var ids = F.filhos();
    return DADOS.avisos(F.B).concat(S().extraAv).map(function (c) {
      var k = ids.filter(function (id) { return F.publicoOk(c.pub, F.AL[id]); });
      return k.length ? { c: c, kids: k } : null;
    }).filter(Boolean).sort(function (a, b) { return a.c.em > b.c.em ? -1 : 1; });
  }
  function chave(id) { return id + "|" + F.conta().id; }
  function lido(id) { return !!S().lidos[chave(id)]; }
  function resposta(id) { return S().presenca[chave(id)] || null; }
  function naoLidos() { return avisos().filter(function (x) { return x.c.pedeLeitura !== false && !lido(x.c.id); }); }

  // ---------- autorizados ----------
  function autorizados(a) { return a.aut.concat(S().autExtra[a.id] || []); }
  function vence(u) { if (!u.val) return null; var d = F.difDias(u.val); return d < 0 ? "vencido" : d <= 30 ? "vencendo" : null; }
  function propostas(a) { return S().autProp.filter(function (p) { return p.alunos.indexOf(a.id) > -1; }); }

  // ---------- frequência ----------
  function freq(a) {
    var E = F.escolar(a), pres = 100 - E.freq.faltas / E.freq.total * 100;
    var L = E.infantil ? [] : E.disc.map(function (d) { var p = d.faltas / d.dadas * 100; return { nome: d.nome, faltas: d.faltas, dadas: d.dadas, pct: p, nivel: p >= 25 ? "pe" : p >= 15 ? "al" : "", falta25: Math.max(0, Math.floor(d.dadas * .25) - d.faltas) }; });
    var pior = L.slice().sort(function (x, y) { return y.pct - x.pct; })[0];
    return { E: E, pres: pres, L: L, pior: pior, alerta: L.filter(function (x) { return x.nivel; }) };
  }

  // ---------- notas ----------
  function media(d) { var v = d.notas.slice(); if (d.b4 != null && d.st4 == "liberada") v.push(d.b4); return v.reduce(function (s, x) { return s + x; }, 0) / v.length; }
  function provasSemana(a, dias) {
    var E = F.escolar(a); if (E.infantil) return [];
    var fim = DADOS.addDias(HOJE, dias || 6);
    return E.provas.filter(function (p) { return p.data >= HOJE && p.data <= fim; });
  }

  // ---------- o que precisa de você (responsável) ----------
  function pendencias() {
    var c = F.conta(), L = [], s = S(); if (!c) return L;
    var ids = F.filhos();
    if (c.tipo == "resp") {
      s.oc.forEach(function (o) { if (ids.indexOf(o.aluno) > -1 && !o.ciencia) L.push({ k: "oc", id: o.id, kid: o.aluno, o: o }); });
      eventos().forEach(function (x) { var e = x.e; if (e.confirma && e.data >= HOJE && F.difDias(e.data) <= 14 && !resposta(e.id)) L.push({ k: "ev", id: e.id, kids: x.kids, e: e }); });
      ids.forEach(function (id) {
        autorizados(F.AL[id]).forEach(function (u) { if (vence(u) == "vencendo" && !s.autDecisao[u.id]) L.push({ k: "aut", id: u.id, kid: id, u: u }); });
      });
      s.pedidos.forEach(function (p) { if (ids.indexOf(p.aluno) > -1 && p.status == "Pronto" && !p.baixado) L.push({ k: "ped", id: p.id, kid: p.aluno, p: p }); });
      ids.forEach(function (id) { var r = s.rematr[id]; if (r && r.st == "Pendente" && F.ehFin(id) && DADOS_PROX(id)) L.push({ k: "rem", id: "rem-" + id, kid: id }); });
    }
    var nl = naoLidos(); if (nl.length) L.push({ k: "av", id: "avisos", n: nl.length, x: nl });
    return L;
  }
  function DADOS_PROX(id) { var t = F.turmaDe(F.AL[id]); return F.B.PROX[t.serie] || null; }

  function contagem(mod) {
    if (!F.conta()) return 0;
    if (mod == "hoje") return F.ehAluno() ? (F.contaHojeAluno ? F.contaHojeAluno() : 0) : pendencias().length;
    if (mod == "avisos") return naoLidos().length;
    if (mod == "ocorrencias") return F.ehResp() ? S().oc.filter(function (o) { return F.filhos().indexOf(o.aluno) > -1 && !o.ciencia; }).length : 0;
    if (mod == "agenda") return F.ehResp() ? eventos().filter(function (x) { return x.e.confirma && x.e.data >= HOJE && !resposta(x.e.id); }).length : 0;
    if (mod == "rematricula") return F.filhos().filter(function (id) { var r = S().rematr[id]; return r && r.st == "Pendente" && F.ehFin(id) && DADOS_PROX(id); }).length;
    return 0;
  }
  F.contagem = contagem;

  // ---------- peças de tela ----------
  // acao (opcional): a ação principal da tela no cabeçalho (FA4, FA5), um DS.botao
  function ph(eb, t, sub, acao) { return '<header class="ph' + (acao ? " ph-com-acao" : "") + '"><div class="ph-t"><span class="eb">' + esc(eb) + "</span><h1>" + esc(t) + "</h1>" + (sub ? '<p class="sub">' + sub + "</p>" : "") + "</div>" + (acao ? '<div class="ph-a">' + acao + "</div>" : "") + "</header>"; }
  function ebFilho(a) { return F.ehResp() ? F.primeiro(a.nome) + " · " + F.turmaDe(a).nome : F.turmaDe(a).nome; }
  function chegouBanner() {
    var v = F.V.chegou; if (!v) return "";
    return '<div class="chegou-b" role="status"><span class="ic">' + ic("seta") + "</span><div><h2>Chegou agora do Portal da Equipe</h2><p>" + esc(v.txt) + " No sistema real, isso aparece sozinho, porque os dois portais usam o mesmo banco de dados.</p></div></div>";
  }
  function dataBox(iso) { var p = iso.split("-"); return '<span class="data" aria-hidden="true"><b>' + (+p[2]) + "</b><small>" + ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][+p[1] - 1] + "</small></span>"; }
  function kids(L) { return L.map(F.kid).join(" "); }

  // ---------- Agenda e eventos / provas ----------
  F.tela("agenda", "ambos", function (r) {
    var a = F.filho(), aba = r.q.v == "provas" ? "provas" : "eventos", resp = F.ehResp();
    var h = chegouBanner() + ph(resp ? "Agenda da família" : ebFilho(a), resp ? "Agenda e eventos" : "Agenda e provas", resp ? "Eventos da escola para os seus filhos e as provas de " + esc(F.primeiro(a.nome)) + ". Confirme presença aqui: a escola vê quem vai, sem grupo de WhatsApp." : "Eventos da sua turma e o calendário de provas.");
    h += '<div class="abas" role="group" aria-label="Ver"><a href="#/agenda"' + (aba == "eventos" ? ' aria-current="page"' : "") + ">Eventos</a><a href=\"#/agenda?v=provas\"" + (aba == "provas" ? ' aria-current="page"' : "") + ">Provas" + (resp ? " de " + esc(F.primeiro(a.nome)) : "") + "</a></div>";
    if (aba == "provas") {
      var E = F.escolar(a);
      if (E.infantil) return h + '<p class="vazio">Na Educação Infantil não há provas. O acompanhamento é feito por relatório.</p>';
      h += '<div class="evs">' + E.provas.map(function (p) {
        var passou = p.data < HOJE;
        return '<article class="ev">' + dataBox(p.data) + '<div class="tit">' + esc(p.tipo) + " de " + esc(p.disc) + '</div><div class="tx">' + esc(F.fdl(p.data)) + ", " + esc(F.rel(p.data)) + ". Conteúdo: " + esc(p.conteudo) + '.</div><div class="acoes">' + (passou ? F.st("Já feita", "ok") : p.data == HOJE ? F.st("Hoje", "al") : F.st("Vem aí", "in")) + "</div></article>";
      }).join("") + "</div><p class=\"nota\">Calendário fictício do 4º bimestre. No portal real, vem do planejamento da coordenação.</p>";
      return h;
    }
    var L = eventos();
    if (!L.length) return h + '<p class="vazio">Nenhum evento para ' + (resp ? "os seus filhos" : "a sua turma") + " por enquanto.</p>";
    h += '<div class="evs">' + L.map(function (x) {
      var e = x.e, rp = resposta(e.id), passou = e.data < HOJE, real = F.V.chegou && F.V.chegou.id == e.id;
      var acoes = "";
      if (e.confirma && !passou) {
        acoes = '<button class="bt ' + (rp == "sim" ? "ok on" : "ln") + '" type="button" data-acao="presenca" data-id="' + e.id + '" data-v="sim" aria-pressed="' + (rp == "sim") + '">' + (rp == "sim" ? ic("check") : "") + "Vou</button>" +
          '<button class="bt ' + (rp == "nao" ? "pe on" : "ln") + '" type="button" data-acao="presenca" data-id="' + e.id + '" data-v="nao" aria-pressed="' + (rp == "nao") + '">Não vou</button>';
        if (rp) acoes += '<span class="conta-c">' + (rp == "sim" ? "Presença confirmada." : "A escola sabe que você não vai.") + "</span>";
      } else if (!e.confirma) acoes = F.st("Só para saber", "in");
      else acoes = F.st("Já aconteceu", "");
      return '<article class="ev' + (real ? " realce" : "") + '" id="ev-' + e.id + '">' + dataBox(e.data) + '<div class="tit">' + esc(e.titulo) + '</div><div class="tx">' + esc(F.fext(e.data)) + ", às " + esc(e.hora) + ". " + esc(e.local) + ".</div>" + (resp ? '<div class="meta">' + kids(x.kids) + "</div>" : "") + '<div class="acoes">' + acoes + "</div></article>";
    }).join("") + "</div>";
    return h;
  });
  F.ACOES.presenca = function (b) {
    // tocar de novo na mesma resposta não desfaz (AUDITORIA F-08); para mudar, toca-se na outra opção
    var id = b.dataset.id, v = b.dataset.v, s = S();
    if (s.presenca[chave(id)] == v) { F.toast(v == "sim" ? "Sua presença já está confirmada." : "A escola já sabe que você não vai."); return; }
    s.presenca[chave(id)] = v;
    F.salvar(); F.toast(v == "sim" ? "Presença confirmada. A escola já sabe." : "Resposta enviada: você não vai.");
    F.rerender(true);
  };

  // ---------- Avisos ----------
  F.tela("avisos", "ambos", function (r) {
    var L = avisos(), so = r.q.v == "nao-lidos", nl = naoLidos().length, resp = F.ehResp();
    var h = chegouBanner() + ph(resp ? "Comunicados da escola" : F.turmaDe(F.filho()).nome, "Avisos", resp ? "Cada aviso diz para qual filho é. Toque em \"Li\" e a escola sabe que chegou; ela só lembra quem ainda não leu." : "Avisos da escola para a sua turma.");
    h += '<div class="abas" role="group" aria-label="Filtro"><a href="#/avisos"' + (!so ? ' aria-current="page"' : "") + ">Todos</a><a href=\"#/avisos?v=nao-lidos\"" + (so ? ' aria-current="page"' : "") + ">Não lidos (" + nl + ")</a></div>";
    if (so) L = L.filter(function (x) { return !lido(x.c.id); });
    if (!L.length) return h + '<p class="vazio">' + (so ? "Tudo lido. Nenhum aviso esperando você." : "Nenhum aviso por enquanto.") + "</p>";
    h += '<div class="evs">' + L.map(function (x) {
      var c = x.c, li = lido(c.id), real = F.V.chegou && F.V.chegou.id == c.id;
      return '<article class="ev' + (real ? " realce" : "") + '" id="av-' + esc(c.id) + '">' + dataBox(c.em.slice(0, 10)) + '<div class="tit">' + esc(c.titulo) + (c.novo ? ' <span class="selo-novo">Novo</span>' : "") + '</div><div class="tx">' + esc(c.texto) + "</div>" +
        '<div class="meta">' + (resp ? kids(x.kids) + " " : "") + '<span class="conta-c">' + esc(c.por || "Escola") + ", " + esc(F.fdl(c.em.slice(0, 10))) + "</span></div>" +
        '<div class="acoes">' + (c.pedeLeitura === false ? F.st("Sem confirmação", "") : li ? F.st("Lido " + (S().lidos[chave(c.id)] == HOJE ? "hoje" : "em " + F.fd(S().lidos[chave(c.id)])), "ok") : '<button class="bt ok" type="button" data-acao="li" data-id="' + esc(c.id) + '">' + ic("check") + "Li</button>") + "</div></article>";
    }).join("") + "</div>";
    return h;
  });
  F.ACOES.li = function (b) { S().lidos[chave(b.dataset.id)] = HOJE; F.salvar(); F.toast("Leitura confirmada. A escola vê que você leu."); F.rerender(true); };

  // ---------- Frequência ----------
  F.tela("frequencia", "ambos", function () {
    var a = F.filho(), f = freq(a), E = f.E, resp = F.ehResp(), nome = F.primeiro(a.nome);
    var h = ph(ebFilho(a), "Frequência", E.infantil ? "Na pré-escola, a frequência mínima é de 60% das horas (LDB, art. 31)." : "A lei exige pelo menos 75% de presença (LDB, art. 24). O portal avisa antes: em 15% de faltas numa matéria, o alerta acende; em 20%, a coordenação liga.");
    h += '<section class="cx"><div class="freq-top"><div class="anel" style="--p:' + f.pres.toFixed(1) + '"><div><b><span data-conta="' + f.pres.toFixed(1) + '" data-dec="1">' + F.num(f.pres) + "</span>%</b><small>presença</small></div></div><div class=\"ph\"><h2>" + (resp ? esc(nome) + " está" : "Você está") + " com " + F.num(f.pres) + "% de presença</h2><p class=\"muted\">" + F.plural(E.freq.faltas, "falta", "faltas") + " em " + E.freq.total + " " + E.freq.unidade + " dadas até agora (dados fictícios).</p></div></div></section>";
    if (E.infantil) return h;
    if (f.alerta.length) {
      h += f.alerta.map(function (x) {
        return '<div class="alerta ' + x.nivel + '"><h3>' + (x.nivel == "pe" ? "Acima do limite" : "Atenção") + " em " + esc(x.nome) + "</h3><p>" + (resp ? esc(nome) + " já faltou" : "Você já faltou") + " a " + x.faltas + " de " + x.dadas + " aulas (" + F.num(x.pct) + "%). O limite é 25%: " + (x.falta25 ? "faltam " + F.plural(x.falta25, "falta", "faltas") + " para chegar nele." : "o limite foi atingido.") + "</p>" + (resp ? '<div class="acoes"><a class="bt ln" href="#/pedidos?novo=reuniao&amp;obs=' + encodeURIComponent("Conversar sobre as faltas em " + x.nome) + '">Conversar com a coordenação</a></div>' : "") + "</div>";
      }).join("");
    } else h += '<div class="alerta ok"><h3>Tudo dentro do esperado</h3><p>Nenhuma matéria perto do limite de faltas.</p></div>';
    h += '<section class="cx"><div class="cx-h"><h2>Por matéria</h2></div><div class="fq">' + f.L.map(function (x) {
      return '<div class="fq-l"><div class="r"><b>' + esc(x.nome) + "</b><span>" + F.plural(x.faltas, "falta", "faltas") + " · " + F.num(x.pct) + '%</span></div><div class="fq-tr" aria-hidden="true"><i class="pre ' + x.nivel + '" style="width:' + Math.min(100, x.pct * 3) + '%"></i><u style="left:45%"></u><u style="left:60%"></u><u class="lim" style="left:75%"></u></div></div>';
    }).join("") + '</div><p class="fq-leg"><span>A barra vai até 33% de faltas.</span><span>Marcas: 15% (atenção), 20% (a escola liga) e 25% (limite).</span></p></section>';
    return h;
  });

  // ---------- Notas ----------
  F.tela("notas", "ambos", function () {
    var a = F.filho(), E = F.escolar(a), resp = F.ehResp(), nome = F.primeiro(a.nome);
    var h = ph(ebFilho(a), "Notas", "Notas fictícias. Na versão real, vêm do diário oficial da escola e só aparecem depois que o professor libera a etapa.");
    if (E.infantil) return h + '<div class="alerta in"><h3>Na Educação Infantil não há nota</h3><p>A avaliação é feita por acompanhamento e registro do desenvolvimento, sem objetivo de promoção (LDB, art. 31). O relatório do semestre aparece aqui quando a professora entrega.</p></div>';
    var esp = E.disc.filter(function (d) { return d.st4 == "espera"; }).length, lib = E.disc.filter(function (d) { return d.st4 == "liberada" && d.prova; }).length;
    if (esp) h += '<div class="alerta al"><h3>' + F.plural(esp, "nota do 4º bimestre ainda não foi liberada", "notas do 4º bimestre ainda não foram liberadas") + "</h3><p>A prova já aconteceu, mas o professor ainda não liberou a etapa no diário. A nota não sumiu: aparece aqui assim que for liberada" + (resp ? ", e você recebe o aviso." : ".") + "</p></div>";
    h += '<section class="cx"><table class="notas"><thead><tr><th>Matéria</th><th class="n">1º bim.</th><th class="n">2º bim.</th><th class="n">3º bim.</th><th class="n">4º bim.</th><th class="n">Média do ano</th></tr></thead><tbody>' + E.disc.map(function (d) {
      var m = media(d), b4;
      if (d.st4 == "liberada") b4 = '<span class="' + (d.b4 < MEDIA ? "baixa" : "") + '">' + F.num(d.b4) + "</span>";
      else if (d.st4 == "espera") b4 = '<span class="esp">Aguardando o professor</span>';
      else b4 = '<span class="esp pv">Prova ' + esc(F.fd(d.prova)) + "</span>";
      return '<tr><td class="disc">' + esc(d.nome) + "<small>" + esc(d.prof || "") + "</small></td>" + d.notas.map(function (n, i) { return '<td class="n" data-r="' + (i + 1) + 'º bim."><span class="' + (n < MEDIA ? "baixa" : "") + '">' + F.num(n) + "</span></td>"; }).join("") + '<td class="n b4" data-r="4º bim.">' + b4 + '</td><td class="n mm"><span class="m' + (m < MEDIA ? " baixa" : "") + '">' + F.num(m) + "</span>" + (d.st4 != "liberada" ? "<small>parcial</small>" : "") + "</td></tr>";
    }).join("") + "</tbody></table></section>";
    h += '<p class="nota">Na prévia, a média para aprovação é ' + MEDIA + ",0. No portal real, vale a regra do regimento da escola. Notas abaixo da média aparecem em vermelho." + (lib ? " " + F.plural(lib, "nota nova do 4º bimestre já foi liberada", "notas novas do 4º bimestre já foram liberadas") + "." : "") + "</p>";
    return h;
  });

  // ---------- Horário ----------
  var DSEM = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"];
  function diaAulas(a) {
    // hoje, ou o próximo dia de aula depois que o turno acabou (à noite mostra amanhã)
    var E = F.escolar(a), w = DADOS.diaSemana(HOJE), ag = F.agora(), d = HOJE;
    var fim = E.horas ? E.horas[E.horas.length - 1][1] : "12:00";
    if (w == 0 || w == 6 || ag >= fim) d = DADOS.addUteis(HOJE, 1);
    return { data: d, hoje: d == HOJE, w: DADOS.diaSemana(d) };
  }
  F.tela("horario", "ambos", function (r) {
    var a = F.filho(), E = F.escolar(a), t = F.turmaDe(a), dd = diaAulas(a), ag = F.agora();
    var h = ph(ebFilho(a), "Horário", "Turma " + esc(t.nome) + ", " + esc(t.sala) + ". Horário fictício da prévia.");
    if (E.infantil) return h + '<section class="cx"><h2>Rotina do dia</h2><ul class="lista">' + E.rotina.map(function (x) { return '<li><span class="h">' + x[0] + "</span><div><span class=\"t\">" + esc(x[1]) + "</span></div></li>"; }).join("") + "</ul></section>";
    var esc1 = +r.q.d >= 1 && +r.q.d <= 5 ? +r.q.d : dd.w, ehDia = esc1 == dd.w, dia = E.grade[esc1 - 1];
    h += '<div class="abas" role="group" aria-label="Dia da semana">' + DSEM.map(function (n, i) { return '<a href="#/horario?d=' + (i + 1) + '"' + (esc1 == i + 1 ? ' aria-current="page"' : "") + ">" + n + (i + 1 == dd.w ? (dd.hoje ? " (hoje)" : " (próximo)") : "") + "</a>"; }).join("") + "</div>";
    h += '<section class="cx"><div class="cx-h"><h2>' + (ehDia ? (dd.hoje ? "Hoje" : "Próximo dia de aula") + ", " + esc(F.fext(dd.data)) : DSEM[esc1 - 1]) + '</h2></div><div class="hor">' + dia.map(function (disc, i) {
      var hr = E.horas[i], vivo = ehDia && dd.hoje, cls = vivo && ag >= hr[1] ? " foi" : vivo && ag >= hr[0] && ag < hr[1] ? " agora" : "";
      var d = E.disc.filter(function (x) { return x.nome == disc; })[0] || {};
      return (i == 3 ? '<div class="int">Intervalo</div>' : "") + '<div class="aula' + cls + '"><span class="h">' + hr[0] + " a " + hr[1] + "</span><div><b>" + esc(disc) + "</b><small>" + esc(d.prof || "") + (cls == " agora" ? " · agora" : "") + "</small></div></div>";
    }).join("") + "</div></section>";
    h += '<section class="cx so-larga"><div class="cx-h"><h2>Semana</h2></div><table class="semana"><thead><tr><th style="width:92px">Horário</th>' + DSEM.map(function (n) { return "<th>" + n + "</th>"; }).join("") + "</tr></thead><tbody>" + E.horas.map(function (hr, i) {
      return "<tr><td class=\"h\">" + hr[0] + "</td>" + E.grade.map(function (d2, k) { return '<td class="' + (dd.w - 1 == k ? "hj" : "") + '">' + esc(d2[i]) + "</td>"; }).join("") + "</tr>";
    }).join("") + "</tbody></table></section>";
    return h;
  });

  // ---------- Ocorrências ----------
  F.tela("ocorrencias", "ambos", function () {
    var resp = F.ehResp(), a = F.filho(), L = S().oc.filter(function (o) { return o.aluno == a.id; }).sort(function (x, y) { return x.data < y.data ? 1 : -1; });
    var h = chegouBanner() + ph(ebFilho(a), "Ocorrências", resp ? "O registro completo do que a escola anotou. Toque em \"Estou ciente\" para a coordenação saber que você leu. Se quiser conversar, peça uma reunião." : "Um resumo dos registros sobre você. Os detalhes ficam com a sua família e a coordenação.");
    if (resp) F.filhos().forEach(function (id) {
      if (id == a.id) return; var n = S().oc.filter(function (o) { return o.aluno == id && !o.ciencia; }).length;
      if (n) h += '<div class="alerta al"><p>' + F.kid(id) + " tem " + (n == 1 ? "uma ocorrência" : n + " ocorrências") + ' para dar ciência. <button class="lk" type="button" data-filho="' + id + '">Ver ' + F.artigo(F.AL[id]) + " " + esc(F.primeiro(F.AL[id].nome)) + "</button></p></div>";
    });
    if (!L.length) return h + '<p class="vazio">Nenhuma ocorrência registrada para ' + (resp ? esc(F.primeiro(a.nome)) : "você") + ".</p>";
    h += '<div class="evs">' + L.map(function (o) {
      var real = F.V.chegou && F.V.chegou.id == o.id;
      if (!resp) return '<article class="ev' + (real ? " realce" : "") + '">' + dataBox(o.data) + '<div class="tit">' + esc(o.categoria) + '</div><div class="tx">' + esc(F.fdl(o.data)) + (o.hora ? ", " + esc(o.hora) : "") + ". O que a escola fez: " + esc(o.prov) + '</div><div class="acoes">' + (o.ciencia ? F.st("Sua família já leu", "ok") : F.st("Sua família foi avisada", "in")) + "</div></article>";
      return '<article class="ev' + (real ? " realce" : "") + '" id="oc-' + esc(o.id) + '">' + dataBox(o.data) + '<div class="tit">' + esc(o.categoria) + ' <span class="conta-c">' + esc(o.id) + "</span></div>" +
        '<dl class="dl"><div><dt>Quando</dt><dd>' + esc(F.fdl(o.data)) + (o.hora ? ", " + esc(o.hora) : "") + (o.local ? ". " + esc(o.local) : "") + "</dd></div><div><dt>O que aconteceu</dt><dd>" + esc(o.relato) + "</dd></div><div><dt>O que a escola fez</dt><dd>" + esc(o.prov) + "</dd></div><div><dt>Quem registrou</dt><dd>" + esc(o.quem) + "</dd></div></dl>" +
        '<div class="acoes">' + (o.ciencia ? F.st("Ciente: " + o.ciencia.por + ", " + F.fd(o.ciencia.em), "ok") : '<button class="bt ok" type="button" data-acao="ciente" data-id="' + esc(o.id) + '">' + ic("check") + "Estou ciente</button>") + '<a class="bt ln" href="#/pedidos?novo=reuniao&amp;obs=' + encodeURIComponent("Sobre a ocorrência " + o.id) + '">Quero conversar</a></div></article>';
    }).join("") + "</div>";
    return h;
  });
  F.ACOES.ciente = function (b) {
    var o = S().oc.filter(function (x) { return x.id == b.dataset.id; })[0]; if (!o) return;
    o.ciencia = { em: HOJE, por: F.conta().nome.split(" ")[0] + " (" + F.conta().par.toLowerCase() + ")" }; F.salvar();
    var li = b.closest(".pi");
    F.toast("Ciência registrada. A coordenação vê que você leu.");
    if (li && !F.reduz) { li.classList.add("sai"); setTimeout(function () { F.rerender(true); }, 330); } else F.rerender(true);
  };

  return { eventos: eventos, avisos: avisos, naoLidos: naoLidos, lido: lido, resposta: resposta, chave: chave, autorizados: autorizados, vence: vence, propostas: propostas, freq: freq, media: media, provasSemana: provasSemana, pendencias: pendencias, ph: ph, ebFilho: ebFilho, chegouBanner: chegouBanner, dataBox: dataBox, kids: kids, diaAulas: diaAulas, PROX: DADOS_PROX, MEDIA: MEDIA };
})();
