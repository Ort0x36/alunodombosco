// Portal do Aluno e da Família: camada própria de dados FICTÍCIOS em cima da base comum (dados-escola.js, semente 2027).
// Os alunos, turmas, responsáveis, autorizados, avisos e eventos vêm da base comum, iguais aos do Portal da Equipe.
// Aqui ficam só: as contas da demonstração, a vida escolar de cada aluno (horário, provas, notas, frequência),
// gerada por semente a partir do id do aluno, e o estado inicial da família (coerente com dados-equipe.js:
// OC-0341, atraso do Pedro às 07:15, pedidos P-4202, P-4204 e P-4205).
var DADOS_FAMILIA = (function () {
  "use strict";
  var HOJE = DADOS.HOJE, addDias = DADOS.addDias, addUteis = DADOS.addUteis, subUteis = DADOS.subUteis, pad = DADOS.pad, diaSemana = DADOS.diaSemana;
  function hashN(s) { var h = 7; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

  // ---------- contas da demonstração ----------
  // avisos da escola que são para as famílias (reunião de pais, rematrícula, feira aberta às famílias, autorização de passeio)
  var AVISOS_FAMILIA = ["c0", "c1", "c2", "c3"];
  var ID = { laura: "a173", pedro: "a306", mariana: "a430", lucas: "a474", davi: "a264", benjamin: "a361" };
  // vínculo encerrado pela secretaria (a conta do responsável continua, sem aquele aluno)
  var ENCERRADOS = { a361: [{ resp: "Renata Batista Campos", em: "2026-11-18", motivo: "decisão judicial anexada ao cadastro pela secretaria" }] };
  // ex-aluno (fora da base comum, que só tem alunos ativos): acesso "somente documentos" por um prazo
  var EX = { id: "ex01", nome: "Rafael Moreira Lopes", fem: false, mat: "230412", nasc: "2007-09-21", saida: "Concluiu a 3ª série do Ensino Médio em 2025", ate: "2027-01-31", desde: 2014, turma: "3ª série · Manhã (2025)" };
  function contas(B) {
    var AL = {}; B.A.forEach(function (a) { AL[a.id] = a; });
    var mar = AL[ID.mariana], luc = AL[ID.lucas];
    var C = {
      camila: { id: "camila", tipo: "resp", nome: "Camila Ribeiro Santos", par: "Mãe", filhos: [B.familia[0], B.familia[1]], fin: [B.familia[0], B.familia[1]], resumo: "Mãe da Laura (3º ano) e do Pedro (7º ano). Responsável financeira.", tag: "Dois filhos" },
      luciana: { id: "luciana", tipo: "resp", nome: mar.resp[0].nome, par: "Mãe", filhos: [mar.id], fin: [mar.id], resumo: "Mãe da Mariana (1ª série). Pais separados, guarda compartilhada. Assina o contrato.", tag: "Pais separados" },
      andre: { id: "andre", tipo: "resp", nome: mar.resp[1].nome, par: "Pai", filhos: [mar.id], fin: [], resumo: "Pai da Mariana. Mora em outra casa e tem o próprio login: vê tudo o que é escolar, sem o financeiro.", tag: "Pais separados" },
      "al-pedro": { id: "al-pedro", tipo: "aluno", nome: AL[ID.pedro].nome, aluno: ID.pedro, resumo: "7º ano, manhã. Filho da Camila.", tag: "Fundamental II" },
      "al-mariana": { id: "al-mariana", tipo: "aluno", nome: mar.nome, aluno: mar.id, resumo: "1ª série do médio, manhã.", tag: "Ensino Médio" },
      "al-lucas": { id: "al-lucas", tipo: "aluno", nome: luc.nome, aluno: luc.id, resumo: "Pré-vestibular, tarde. Tem 18 anos.", tag: "Pré-vestibular", maior: true }
    };
    var dav = AL[ID.davi];
    C.renata = { id: "renata", tipo: "resp", nome: dav.resp[0].nome, par: "Mãe", filhos: [dav.id], fin: [dav.id], resumo: "Mãe do Davi (6º ano). O vínculo com o outro filho foi encerrado pela secretaria: a conta continua, só com o Davi.", tag: "Vínculo encerrado" };
    C["ex-rafael"] = { id: "ex-rafael", tipo: "ex", nome: EX.nome, resumo: "Concluiu o Ensino Médio em 2025. Entra só para documentos, até 31/01/2027.", tag: "Somente documentos" };
    C.luciana.casa = "Mora com a Mariana";
    C.andre.casa = "Mora em outra casa";
    return C;
  }
  // conta montada na hora para um aluno qualquer (quando chega da equipe um aviso de outro aluno)
  function contaDe(a) {
    var fora = (ENCERRADOS[a.id] || []).map(function (x) { return x.resp; });
    var L = a.resp.filter(function (x) { return fora.indexOf(x.nome) < 0; });
    var r = L.filter(function (x) { return x.ped; })[0] || L[0] || a.resp[0];
    return { id: "x-" + a.id, tipo: "resp", nome: r.nome, par: r.par, filhos: [a.id], fin: r.fin ? [a.id] : [], resumo: r.par + " de " + a.nome.split(" ")[0] + ".", tag: "Família" };
  }

  // ---------- vida escolar (horário, provas, notas, frequência) ----------
  var DISC = {
    fund1: [["Língua Portuguesa", 6], ["Matemática", 6], ["Ciências", 3], ["História", 2], ["Geografia", 2], ["Inglês", 2], ["Arte", 2], ["Educação Física", 2]],
    fund2: [["Língua Portuguesa", 5], ["Matemática", 5], ["Ciências", 3], ["História", 3], ["Geografia", 3], ["Inglês", 2], ["Arte", 1], ["Educação Física", 2], ["Redação", 1]],
    medio: [["Língua Portuguesa", 4], ["Redação", 2], ["Matemática", 5], ["Física", 3], ["Química", 3], ["Biologia", 3], ["História", 2], ["Geografia", 2], ["Filosofia", 1], ["Sociologia", 1], ["Inglês", 2], ["Educação Física", 2]],
    prevest: [["Matemática", 5], ["Física", 4], ["Química", 4], ["Biologia", 4], ["Língua Portuguesa", 3], ["Redação", 3], ["História", 3], ["Geografia", 3], ["Literatura", 1]]
  };
  var PROF_DISC = { "Ciências": "Ciências e Biologia", "Biologia": "Ciências e Biologia", "Filosofia": "Filosofia e Sociologia", "Sociologia": "Filosofia e Sociologia", "Literatura": "Língua Portuguesa" };
  var SEMANAS = 37; // semanas de aula dadas no ano até o começo de dezembro (fictício)
  function horarios(t) {
    var n = t.seg == "medio" || t.seg == "prevest" ? 6 : 5, base = t.per == "Tarde" ? 13 * 60 : 7 * 60, L = [], m = base;
    for (var i = 0; i < n; i++) { if (i == 3) m += 20; L.push([hm(m), hm(m + 50)]); m += 50; }
    return L;
  }
  function hm(m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
  var cache = {};
  function escolar(a, t, B) {
    if (cache[a.id]) return cache[a.id];
    var R = DADOS.rng(hashN(a.id) + 91), Rt = DADOS.rng(hashN(t.id) + 17);
    function rr(lo, hi) { return lo + R() * (hi - lo); }
    var E = { seg: t.seg, disc: [], grade: null, horas: null, provas: [], freq: null, infantil: t.seg == "infantil" };
    if (E.infantil) {
      var dias = 160, fd = Math.round(dias * (a.faltas || 2) / 100);
      E.freq = { total: dias, faltas: fd, unidade: "dias" };
      E.rotina = t.per == "Tarde" ? [["13:00", "Acolhida e roda de conversa"], ["13:40", "Atividade da semana"], ["14:40", "Lanche"], ["15:10", "Parque e brincadeiras"], ["16:10", "Hora da história"], ["17:00", "Saída"]] : [["07:00", "Acolhida e roda de conversa"], ["07:40", "Atividade da semana"], ["08:40", "Lanche"], ["09:10", "Parque e brincadeiras"], ["10:10", "Hora da história"], ["11:00", "Saída"]];
      cache[a.id] = E; return E;
    }
    var D = DISC[t.seg], profF2 = B.F.filter(function (f) { return f.seg == "fund2" && /Professor/.test(f.cargo); });
    var esp = B.F.filter(function (f) { return f.seg == "fund1" && /Professora? de/.test(f.cargo); });
    D.forEach(function (d) {
      var prof;
      if (t.seg == "fund1") { var e = esp.filter(function (f) { return f.disc == d[0]; })[0]; prof = e ? e.nome : (B.F.filter(function (f) { return f.id == t.prof; })[0] || {}).nome; }
      else { var nd = PROF_DISC[d[0]] || d[0], ps = profF2.filter(function (f) { return f.disc == nd; }); prof = ps.length ? ps[hashN(t.id + d[0]) % ps.length].nome : ""; }
      E.disc.push({ nome: d[0], aulas: d[1], prof: prof });
    });
    // grade semanal da turma (a mesma para todos os alunos da turma)
    E.horas = horarios(t);
    var n = E.horas.length, slots = [];
    D.forEach(function (d) { for (var k = 0; k < d[1]; k++) slots.push(d[0]); });
    while (slots.length < n * 5) slots.push(D[0][0]);
    for (var i = slots.length - 1; i > 0; i--) { var j = Math.floor(Rt() * (i + 1)), x = slots[i]; slots[i] = slots[j]; slots[j] = x; }
    // distribui: no máximo 2 aulas da mesma matéria por dia; as duas ficam lado a lado (aula dupla)
    var dias = [[], [], [], [], []], ini = Math.floor(Rt() * 5);
    slots.forEach(function (sd, k) {
      for (var tt = 0; tt < 10; tt++) {
        var di = (ini + k + tt) % 5, dd = dias[di];
        var rep = dd.filter(function (x) { return x == sd; }).length;
        if (dd.length < n && rep < 2) { dd.push(sd); return; }
      }
      for (var q = 0; q < 5; q++) if (dias[q].length < n) { dias[q].push(sd); return; }
    });
    dias.forEach(function (dd) { var ordem = []; dd.forEach(function (x) { if (ordem.indexOf(x) < 0) ordem.push(x); }); dd.sort(function (p1, p2) { return ordem.indexOf(p1) - ordem.indexOf(p2); }); });
    E.grade = dias;
    // provas do 4º bimestre: uma por dia útil, começando 3 dias úteis atrás
    var prov = E.disc.filter(function (d) { return d.nome != "Educação Física" && d.nome != "Arte"; });
    var dia0 = subUteis(HOJE, 3), w0 = diaSemana(HOJE);
    if (w0 == 0 || w0 == 6) dia0 = subUteis(addUteis(HOJE, 1), 3);
    prov.forEach(function (d, k) {
      var data = k == 0 ? dia0 : addUteis(dia0, k);
      E.provas.push({ disc: d.nome, data: data, tipo: t.seg == "fund1" ? "Avaliação" : t.seg == "prevest" ? "Simulado" : "Prova", conteudo: CONT[d.nome] || "Conteúdo do 4º bimestre" });
    });
    // notas (fictícias): três bimestres fechados e o 4º conforme a prova e a liberação do professor
    var nivel = rr(6.4, 8.9);
    E.disc.forEach(function (d) {
      var nb = [0, 1, 2].map(function () { return Math.max(3.5, Math.min(10, Math.round((nivel + rr(-1.4, 1.3)) * 10) / 10)); });
      var p = E.provas.filter(function (x) { return x.disc == d.nome; })[0], b4 = null, st4;
      if (!p) { b4 = Math.max(4, Math.min(10, Math.round((nivel + rr(-1, 1.2)) * 10) / 10)); st4 = "liberada"; }
      else if (p.data >= HOJE) st4 = "prova";
      else if (R() < .55) { b4 = Math.max(3.5, Math.min(10, Math.round((nivel + rr(-1.5, 1.3)) * 10) / 10)); st4 = "liberada"; }
      else st4 = "espera";
      d.notas = nb; d.b4 = b4; d.st4 = st4; d.prova = p ? p.data : null;
    });
    // frequência por componente
    var totAulas = 0; E.disc.forEach(function (d) { d.dadas = d.aulas * SEMANAS; totAulas += d.dadas; });
    var alvo = Math.round(totAulas * (a.faltas || 1) / 100), resto = alvo;
    E.disc.forEach(function (d) { d.faltas = 0; });
    if (a.id == ID.pedro) { var ing = E.disc.filter(function (d) { return d.nome == "Inglês"; })[0]; ing.faltas = 12; resto -= 12; } // demonstração: Inglês perto do alerta
    var guarda = 0;
    while (resto > 0 && guarda++ < 5000) {
      var dsc = E.disc[Math.floor(R() * E.disc.length)];
      if (a.id == ID.pedro && dsc.nome == "Inglês") continue;
      if ((dsc.faltas + 1) / dsc.dadas > .12) continue;
      dsc.faltas++; resto--;
    }
    E.freq = { total: totAulas, faltas: E.disc.reduce(function (s, d) { return s + d.faltas; }, 0), unidade: "aulas" };
    cache[a.id] = E; return E;
  }
  var CONT = {
    "Língua Portuguesa": "Interpretação de texto e orações coordenadas", "Matemática": "Equações e proporcionalidade", "Ciências": "Sistemas do corpo humano",
    "História": "Brasil República", "Geografia": "Regiões do Brasil e clima", "Inglês": "Simple past e leitura", "Redação": "Texto dissertativo-argumentativo",
    "Física": "Leis de Newton e energia", "Química": "Estequiometria", "Biologia": "Genética", "Filosofia": "Ética", "Sociologia": "Trabalho e sociedade", "Literatura": "Modernismo"
  };

  // ---------- estado inicial da família (coerente com o Portal da Equipe) ----------
  function estadoInicial(B) {
    var fam = B.familia, laura = fam[0], pedro = fam[1];
    return {
      ver: 3, dia: HOJE, aparelhos: {}, sessao: {},
      oc: [{ id: "OC-0341", aluno: pedro, data: subUteis(HOJE, 1), hora: "10:20", categoria: "Uso de celular", local: "Sala de aula", relato: "Celular usado durante a aula, fora do combinado da turma. O aparelho ficou guardado na coordenação até o fim do turno.", prov: "Celular devolvido ao responsável no fim do turno.", quem: "Coordenação do Fundamental II e Médio", ciencia: null }],
      atrasos: [{ id: "at3", aluno: pedro, data: HOJE, hora: "07:15", motivo: "Consulta médica", trouxe: "Marcos Santos (pai)" }],
      atrasosMes: { a306: 3 },
      saidas: [],
      autExtra: { a173: [{ id: "van-laura", nome: "Sandra Moura", par: "Transporte escolar", doc: "562", val: addDias(HOJE, 12), ret: "Van escolar", veic: "Van branca, placa EKT3F19", obs: "Busca na saída da manhã" }] },
      autProp: [{ id: "P-4204", alunos: [laura, pedro], nome: "Regina Ribeiro Alves", par: "Tia", doc: "123", val: "2027-12-31", ret: "Carro", veic: "Onix prata, placa GHT2B47", obs: "Busca às sextas", em: HOJE, por: "Camila Ribeiro Santos", status: "Aguardando aprovação da secretaria" }],
      autDecisao: {},
      pedidos: [
        { id: "P-4202", aluno: laura, tipo: "Declaração de matrícula (assinada pela secretaria)", aberto: subUteis(HOJE, 3), prazo: subUteis(HOJE, 1), status: "Pronto", por: "Camila Ribeiro Santos", obs: "Enviada em PDF pelo portal.", baixado: false },
        { id: "P-4205", aluno: pedro, tipo: "Declaração de frequência (assinada pela secretaria)", aberto: HOJE, prazo: addUteis(HOJE, 3), status: "Em andamento", por: "Camila Ribeiro Santos", obs: "Para o passe escolar." }
      ],
      rematr: { a173: { st: "Pendente" }, a306: { st: "Confirmada", em: "2026-11-18", por: "Camila Ribeiro Santos" }, a430: { st: "Confirmada", em: "2026-11-16", por: B.A.filter(function (a) { return a.id == ID.mariana; })[0].resp[0].nome } },
      lidos: {}, presenca: {}, ciente: {}, recebidos: {}, extraEv: [], extraAv: [], feitos: [], seq: 600, emitidas: [], saude: {}
    };
  }

  return { ID: ID, AVISOS_FAMILIA: AVISOS_FAMILIA, ENCERRADOS: ENCERRADOS, EX: EX, contas: contas, contaDe: contaDe, escolar: escolar, estadoInicial: estadoInicial, horarios: horarios, hashN: hashN, SEMANAS: SEMANAS };
})();
