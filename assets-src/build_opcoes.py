"""Gera ../opcoes-login/index.html: página interna com 4 conceitos de tela de login para o Wendel escolher.
Uso: python3 assets-src/build_opcoes.py   (dentro de portal-familia/site). Não é ligada a partir do portal; noindex."""
import json, pathlib, re, subprocess
HERE = pathlib.Path(__file__).resolve().parent; OUT = HERE.parent / "opcoes-login"; OUT.mkdir(exist_ok=True)
js = """const DB=require(%s);const C=DB.C;process.stdout.write(JSON.stringify({
 a:DB.mono(''),
 c:DB.mono('',{dA:C.tealL,dB:'#9BE6E3'}),
 w:DB.mono('',{dA:'#fff',dB:'#fff',bA:'#fff',bB:'#fff',check:'#fff'}),
 e:DB.escola('class="fach"')}))""" % json.dumps(str(HERE / "marca.js"))
M = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
def pref(s, p): return re.sub(r'(id="|url\(#)db', r"\g<1>" + p, s)
CONC = [
 ("1", "Dividida com a marca", "A estrutura das boas telas de entrada: a marca de um lado, o formulário limpo do outro, com saudação calorosa e botão laranja largo.", "O visto do monograma vira a forma assinatura, com um ponto de luz no fim, e a frase do portal deixa claro onde a pessoa está."),
 ("2", "Fachada da escola", "A própria escola recebe quem entra: a fachada ilustrada da marca, com o céu de São Paulo mudando conforme a hora.", "A saudação acompanha o céu (Bom dia, Boa tarde, Boa noite). Calorosa, sem deixar de ser uma tela de login séria."),
 ("3", "Cartão central com o monograma", "O mais leve e o mais rápido no celular: só o monograma, o nome do portal e o formulário num cartão.", "O visto se desenha quando a tela abre, como na abertura do site. Funciona igual em qualquer tamanho de tela."),
 ("4", "Útil antes de entrar", "A entrada já serve para alguma coisa: a data, o próximo evento e o horário da secretaria, antes mesmo do login.", "Só informação pública da escola, igual para todo mundo (aqui marcada como exemplo); o que é pessoal continua depois do login."),
]
sec = []
for n, nome, l1, l2 in CONC:
    hora = '<div class="seg" role="group" aria-label="Hora do céu"><button type="button" data-hora="" aria-pressed="true">Agora</button><button type="button" data-hora="manha" aria-pressed="false">Manhã</button><button type="button" data-hora="tarde" aria-pressed="false">Tarde</button><button type="button" data-hora="noite" aria-pressed="false">Noite</button></div>' if n == "2" else ""
    sec.append(f'''<section class="conceito" id="c{n}" aria-labelledby="t-c{n}">
   <div class="c-h"><h2 id="t-c{n}"><span>{n}</span>{nome}</h2></div>
   <div class="porque"><p>{l1}</p><p>{l2}</p></div>
   <div class="c-ac"><div class="seg" role="group" aria-label="Portal" data-seg-c="{n}"><button type="button" data-portal="equipe" aria-pressed="true">Portal da Equipe</button><button type="button" data-portal="familia" aria-pressed="false">Portal do Aluno e da Família</button></div>{hora}
    <a class="cheia" data-cheia="{n}" href="./?tela=1&amp;c={n}&amp;p=equipe&amp;m=claro" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>Ver em tela cheia</a></div>
   <div class="frames"><div style="width:100%"><div class="nav-fr"><div class="nav-bar" aria-hidden="true"><i></i><i></i><i></i><span data-url="{n}">portaldombosco.vercel.app</span></div><div class="vp vp-d" data-vp="d" data-c="{n}"></div></div><p class="legenda">Computador</p></div>
    <div><div class="cel-fr"><div class="vp" data-vp="m" data-c="{n}"></div></div><p class="legenda">Celular</p></div></div>
  </section>''')
t = (HERE / "opcoes-login.src.html").read_text(encoding="utf-8")
t = t.replace("{{MONO_A}}", pref(M["a"], "oa").replace("<svg ", '<svg class="mono" ', 1))
t = t.replace("{{CONCEITOS}}", "\n  ".join(sec))
t = t.replace("{{J_MONO_A}}", json.dumps(pref(M["a"], "ob"))).replace("{{J_MONO_C}}", json.dumps(pref(M["c"], "oc"))).replace("{{J_MONO_W}}", json.dumps(pref(M["w"], "ow"))).replace("{{J_ESCOLA}}", json.dumps(pref(M["e"], "oe")))
assert "{{" not in t.replace("{{DADOS}}", "").replace("{{JS}}", ""), t[t.index("{{"):t.index("{{") + 30]
t = t.replace("{{DADOS}}", (HERE / "dados-escola.js").read_text(encoding="utf-8")).replace("{{JS}}", (HERE / "opcoes.js").read_text(encoding="utf-8"))
(OUT / "index.html").write_text(t, encoding="utf-8")
print("opcoes-login/index.html", (OUT / "index.html").stat().st_size // 1024, "KB")
