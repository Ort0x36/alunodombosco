// Portal do Aluno e da Família: Hoje do aluno, AVA, entrada, telas de bloqueio e a ponte que recebe o que vem do Portal da Equipe.
(function () {
  "use strict";
  var esc = F.esc, ic = F.ic, HOJE = F.HOJE, ph = R2.ph;
  function S() { return F.get(); }

  // ---------- Hoje do aluno ----------
  // uma contagem só (AUDITORIA F-06): o número do título é o mesmo do menu e da barra de abas
  // decisão 7 (DECISOES.alunoSoDele): o aluno vê no "Precisa de você" só o que é dele; avisos para as famílias ficam com o responsável
  F.avisosDoAluno = function () { var so = window.DECISOES && DECISOES.alunoSoDele; return R2.naoLidos().filter(function (x) { return !so || F.DF.AVISOS_FAMILIA.indexOf(x.c.id) < 0; }); };
  F.contaHojeAluno = function (a) { a = a || F.filho(); return F.avisosDoAluno().length + R2.provasSemana(a, 1).length; };
  F.hojeAluno = function () {
    var c = F.conta(), a = F.filho(), E = F.escolar(a), t = F.turmaDe(a), ag = F.agora(), hr = +ag.slice(0, 2), dd = R2.diaAulas(a), dia = E.grade[dd.w - 1];
    var i = -1, agoraNa = false;
    if (dd.hoje) { E.horas.forEach(function (x, k) { if (i < 0 && ag < x[1]) { i = k; agoraNa = ag >= x[0]; } }); } else i = 0;
    var d = E.disc.filter(function (x) { return x.nome == dia[i]; })[0] || {};
    var nl = F.avisosDoAluno(), pv0 = R2.provasSemana(a, 1), np = F.contaHojeAluno(a);
    var h = R2.chegouBanner() + '<section class="ola" aria-labelledby="t-pend"><span class="eb">' + (hr < 12 ? "Bom dia" : hr < 18 ? "Boa tarde" : "Boa noite") + ", " + esc(F.primeiro(a.nome)) + '</span><h1 id="t-pend">Precisa de você' + (np ? ' <span class="n-ola">' + np + "</span>" : "") + "</h1><p>" + esc(F.fext(HOJE).charAt(0).toUpperCase() + F.fext(HOJE).slice(1)) + ". " + esc(t.nome) + ", " + esc(t.sala) + '.</p><div class="resumo">' + DS.botao({ rotulo: "O que você precisa?", tipo: "secundario", href: "#/preciso", icone: "mais" }) + "</div></section>";
    h += np ? '<ul class="pend">' + pv0.map(function (p) { return '<li class="pi k-ev"><span class="ic al">' + ic("agenda") + '</span><div class="meta ds-grupo">' + F.st(p.data == HOJE ? "Hoje" : "Amanhã", "al") + '</div><div class="tit">' + esc(p.tipo) + " de " + esc(p.disc) + " " + esc(F.rel(p.data)) + '</div><p class="tx">Conteúdo: ' + esc(p.conteudo) + '.</p><div class="acoes ds-grupo"><a class="bt ln" href="#/agenda?v=provas">Ver o calendário</a></div></li>'; }).join("") +
      nl.map(function (x) { return '<li class="pi k-av"><span class="ic">' + ic("avisos") + '</span><div class="meta ds-grupo">' + F.st("Aviso", "in") + '</div><div class="tit">' + esc(x.c.titulo) + '</div><p class="tx">' + esc(x.c.texto) + '</p><div class="acoes ds-grupo"><button class="bt ok" type="button" data-acao="li" data-id="' + esc(x.c.id) + '">' + ic("check") + "Li</button></div></li>"; }).join("") + "</ul>"
      : '<div class="feito">' + ic("check") + "<span>Tudo em dia. Nada pede uma ação sua agora.</span></div>";
    h += '<section class="prox" aria-labelledby="t-prox"><span class="eb" id="t-prox">' + (dd.hoje ? (agoraNa ? "Agora" : "Próxima aula") : "Primeira aula de " + esc(F.fext(dd.data).split(",")[0]) ) + '</span><div class="agora"><span class="hr">' + E.horas[i][0] + '</span><div class="qual"><b>' + esc(dia[i]) + "</b><span>" + esc(d.prof || "") + " · " + esc(t.sala) + " · até " + E.horas[i][1] + '</span></div></div><div class="dia-aulas" aria-label="Aulas do dia">' + dia.map(function (x, k) { return '<i class="' + (dd.hoje && ag >= E.horas[k][1] ? "foi" : k == i ? "ag" : "") + '" title="' + esc(x) + '"></i>'; }).join("") + '</div><a class="lk" href="#/horario">Ver o dia inteiro</a></section>';
    var pv = R2.provasSemana(a, 6);
    h += '<section class="cx"><div class="cx-h"><h2>Provas desta semana</h2><a href="#/agenda?v=provas">Calendário</a></div>' + (pv.length ? '<ul class="lista">' + pv.map(function (p) { return '<li><span class="ic ' + (p.data == HOJE ? "al" : "") + '">' + ic("agenda") + '</span><div><span class="t">' + esc(p.disc) + " " + esc(F.rel(p.data)) + '</span><span class="d">' + esc(F.fdl(p.data)) + ". " + esc(p.conteudo) + ".</span></div></li>"; }).join("") + "</ul>" : '<p class="muted">Nenhuma prova nos próximos dias.</p>') + "</section>";
    var f = R2.freq(a);
    h += '<div class="grade g2"><section class="cx"><div class="cx-h"><h2>Frequência</h2><a href="#/frequencia">Detalhes</a></div><p style="font:700 40px/1 var(--f-tt);color:var(--brand)">' + F.num(f.pres) + '%</p><p class="muted">de presença no ano.' + (f.alerta.length ? " Atenção em " + esc(f.alerta.map(function (x) { return x.nome; }).join(", ")) + "." : "") + "</p></section>";
    var oc = S().oc.filter(function (o) { return o.aluno == a.id && F.difDias(o.data) >= -10; });
    h += '<section class="cx"><div class="cx-h"><h2>Registros</h2><a href="#/ocorrencias">Ver</a></div><p class="muted">' + (oc.length ? "Há " + (oc.length == 1 ? "um registro recente" : oc.length + " registros recentes") + " sobre você. A sua família também recebeu." : "Nenhum registro recente.") + "</p></section></div>";
    h += '<div class="atalhos"><a class="atalho" href="#/notas"><span class="ic">' + ic("notas") + '</span>Notas<small>4º bimestre</small></a><a class="atalho" href="#/carteirinha"><span class="ic ok">' + ic("carteirinha") + '</span>Carteirinha<small>Para a portaria</small></a><a class="atalho" href="#/ava"><span class="ic al">' + ic("ava") + '</span>AVA e Portal SAE<small>Atividades e livros</small></a><a class="atalho" href="#/pedidos"><span class="ic">' + ic("pedidos") + "</span>Declarações<small>Na hora</small></a></div>";
    if (c.maior) h += '<p class="nota">Você tem 18 anos. Veja em <a href="#/conta">Minha conta</a> como ficam os seus dados.</p>';
    return h;
  };

  // ---------- AVA e Portal SAE ----------
  F.tela("ava", "aluno", function () {
    var h = ph("Sistema de ensino", "AVA e Portal SAE", "Atividades, livros digitais e videoaulas ficam no ambiente do SAE Digital, com o login que a escola entrega. O portal só leva você até lá.");
    h += '<section class="cx"><div class="acoes ds-grupo"><button class="bt cta gr" type="button" data-acao="ava">' + ic("externo") + "Abrir o AVA</button></div><p class=\"nota\" style=\"margin-top:12px\">A confirmar com a escola: como o aluno do Dom Bosco entra hoje no AVA. Se a SAE permitir, o login fica um só.</p></section>";
    return h;
  });
  F.ACOES.ava = function () { F.toast("Prévia: no portal real, abre o AVA do SAE Digital."); };

  // ---------- bloqueio e não encontrado ----------
  // bloqueio com o motivo daquele bloqueio (AUDITORIA F-02) e uma saída só; desenho do DS (vazio, tom bloqueio).
  // O título vira h1 (o título da tela). A classe .trancado fica para os scripts da auditoria.
  function bloqueio(titulo, texto) {
    var c = F.conta(), ini = c && c.tipo == "ex" ? "#/documentos" : "#/hoje";
    var h = DS.vazio({ tom: "bloqueio", titulo: titulo, texto: texto, acao: DS.botao({ rotulo: "Ir para o início", tipo: "secundario", href: ini }) });
    return '<div class="trancado">' + h.replace('<p class="ds-vazio-t">', '<h1 class="ds-vazio-t">').replace(/<\/p>/, "</h1>") + "</div>";
  }
  F.tela("semacesso", "todos", function (r) {
    var c = F.conta(), t = F.TELAS[r.mod], perm = t ? t.perm : "";
    if (perm == "ex") return bloqueio("Esta parte é de quem já saiu da escola", "Meus documentos é a tela do ex-aluno, para pedir declarações e o histórico. " + (c.tipo == "aluno" ? "Você encontra as suas declarações em Declarações." : "Os documentos dos seus filhos ficam em Pedidos e documentos."));
    if (perm == "aluno") return bloqueio("Esta parte é do login do aluno", "O AVA e o Portal SAE ficam no login do aluno, com o RA e a senha dele. A família acompanha notas, provas e avisos por aqui.");
    if (c.tipo == "aluno") return bloqueio("Esta parte é só dos responsáveis", "O login do aluno não mostra financeiro, contrato, saúde, autorizados de busca, dados de outros alunos nem nada da equipe da escola. Fale com a sua família.");
    if (perm == "fin") return bloqueio("O financeiro fica com quem assina o contrato", "Você vê tudo o que é escolar. Boletos e contrato aparecem só para o responsável financeiro.");
    if (c.tipo == "ex") return bloqueio("O acesso agora é só para documentos", "Depois que o aluno sai da escola, o portal guarda só os documentos, até o fim do prazo.");
    return bloqueio("Esta parte não está no seu acesso", "Fale com a secretaria se precisar dela.");
  });
  F.tela("naoachei", "todos", function () { return bloqueio("Página não encontrada", "O endereço pode estar incompleto. Volte ao início e use o menu."); });

  // ---------- entrada ----------
  F.entrada = function () {
    F.aplicarTema(F.temaEscolhido());
    if (F.avisoFalta) F.avisoFalta();
    if (F.preencherEntrada) F.preencherEntrada();
  };

  // ---------- ponte: o que chega do Portal da Equipe (#/chegou?d=) ----------
  function normPub(p) {
    if (p && typeof p == "object" && p.tipo) return { tipo: p.tipo, valor: p.valor };
    if (typeof p == "string") { if (F.B.SEG[p]) return { tipo: "segmento", valor: p }; if (F.TU[p]) return { tipo: "turma", valor: p }; }
    return { tipo: "escola" };
  }
  function corta(s, n) { return String(s == null ? "" : s).trim().slice(0, n); }
  function usarConta(kidIds, soResp) {
    var c = F.conta();
    function serve(x) { if (!x || (soResp && x.tipo != "resp")) return null; var L = x.tipo == "resp" ? x.filhos : [x.aluno]; return L.filter(function (id) { return kidIds.indexOf(id) > -1; })[0] || null; }
    var k = serve(c);
    if (!k) { ["camila", "luciana"].some(function (id) { var x = F.CONTAS[id], kk = serve(x); if (kk) { c = x; k = kk; return true; } return false; }); }
    if (!k) { var a = F.AL[kidIds[0]]; c = F.DF.contaDe(a); k = a.id; }
    F.setConta(c.id); if (c.tipo == "resp") F.setFilho(k);
  }
  F.chegou = function (raw) {
    var d; try { d = F.b64urlLer(raw); } catch (e) { F.toast("Não deu para ler o que veio do Portal da Equipe."); return "#/"; }
    var s = S(), tipo = d && d.tipo, id = corta(d && d.id, 30) || ("eq-" + F.DF.hashN(raw).toString(36));
    var alunoId = d && (d.alunoId || (d.alunos && d.alunos[0]));
    var a = alunoId && F.AL[alunoId];
    if (tipo == "ocorrencia" || tipo == "atraso") {
      if (!a) { F.toast("O link do Portal da Equipe está incompleto."); return "#/"; }
      usarConta([a.id], true);
      if (tipo == "ocorrencia") {
        var o = s.oc.filter(function (x) { return x.id == id; })[0];
        if (!o) { o = { id: id, aluno: a.id, data: /^\d{4}-\d{2}-\d{2}$/.test(d.data || "") ? d.data : HOJE, hora: corta(d.hora, 5), categoria: corta(d.categoria || d.tipoOcorrencia, 40) || "Outros", local: corta(d.local, 40), relato: corta(d.relato, 280) || "Registro da escola.", prov: corta(d.providencia, 200) || "A coordenação acompanha.", quem: corta(d.quemRegistrou, 60) || "Coordenação", ciencia: null }; s.oc.push(o); }
        F.V.chegou = { id: o.id, txt: "Ocorrência d" + F.artigo(a) + " " + F.primeiro(a.nome) + " registrada por: " + o.quem + "." };
        F.salvar(); F.toast("Chegou agora do Portal da Equipe: ocorrência.");
        return o.ciencia ? "#/ocorrencias" : "#/hoje";
      }
      var x = s.atrasos.filter(function (y) { return y.id == id; })[0];
      if (!x) { x = { id: id, aluno: a.id, data: HOJE, hora: corta(d.hora, 5) || F.agora(), motivo: corta(d.motivo, 60) || "Não informado", trouxe: corta(d.quemTrouxe, 60) || "Não informado" }; s.atrasos.push(x); s.atrasosMes[a.id] = (s.atrasosMes[a.id] || 0) + 1; }
      F.V.chegou = { id: x.id, txt: "A portaria registrou a chegada d" + F.artigo(a) + " " + F.primeiro(a.nome) + " às " + x.hora + "." };
      F.salvar(); F.toast("Chegou agora do Portal da Equipe: atraso.");
      return "#/dia";
    }
    if (tipo == "comunicado" || tipo == "evento") {
      var pub = normPub(d.publico), kids = F.B.A.filter(function (y) { return F.publicoOk(pub, y); }).map(function (y) { return y.id; });
      if (!kids.length) { F.toast("O link do Portal da Equipe está incompleto."); return "#/"; }
      var c = F.conta(), meus = c ? (c.tipo == "resp" ? c.filhos : [c.aluno]) : [];
      var pref = meus.filter(function (k) { return kids.indexOf(k) > -1; });
      usarConta(pref.length ? pref : (function () { var dem = F.CONTAS.camila.filhos.concat(F.CONTAS.luciana.filhos).filter(function (k) { return kids.indexOf(k) > -1; }); return dem.length ? dem : kids; })(), false);
      if (tipo == "comunicado") {
        var base = DADOS.avisos(F.B).some(function (y) { return y.id == id; });
        if (!base && !s.extraAv.some(function (y) { return y.id == id; })) s.extraAv.push({ id: id, titulo: corta(d.titulo, 90) || "Comunicado", texto: corta(d.texto, 600), pub: pub, em: HOJE, por: corta(d.quem || d.por, 40) || "Escola", pedeLeitura: d.pedeLeitura !== false, novo: true });
        F.V.chegou = { id: id, txt: "Comunicado da escola: " + (corta(d.titulo, 90) || "novo aviso") + "." };
        F.salvar(); F.toast("Chegou agora do Portal da Equipe: comunicado.");
        return "#/avisos";
      }
      var baseE = DADOS.eventos(F.B).some(function (y) { return y.id == id; });
      if (!baseE && !s.extraEv.some(function (y) { return y.id == id; })) s.extraEv.push({ id: id, titulo: corta(d.titulo, 90) || "Evento", data: /^\d{4}-\d{2}-\d{2}$/.test(d.data || "") ? d.data : DADOS.addUteis(HOJE, 3), hora: corta(d.hora, 5) || "08:00", local: corta(d.local, 60) || "Escola", pub: pub, confirma: d.pedeConfirmacao !== false });
      F.V.chegou = { id: id, txt: "Evento na agenda: " + (corta(d.titulo, 90) || "novo evento") + "." };
      F.salvar(); F.toast("Chegou agora do Portal da Equipe: evento.");
      return "#/agenda";
    }
    F.toast("Este link não é do Portal da Equipe.");
    return "#/";
  };

  F.iniciar();
})();
