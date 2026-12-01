"""Gera ../index.html, favicon.svg, robots.txt e sitemap.xml a partir de index.src.html.
Uso: python3 assets-src/build.py   (rodar dentro de portal-familia/site)
Junta num arquivo só: portal.css (+ tokens do modo escuro em tema-escuro.css) + marca.js + icones.js + dados-escola.js
(base comum, cópia sem mudança do Portal da Equipe) + dados-familia.js + app1, app2, app3, app5 e app4 (app4 inicia).
O _ferramentas/publicar.py troca SITE sozinho pelo domínio real da Vercel."""
import json, pathlib, re, subprocess
HERE = pathlib.Path(__file__).resolve().parent; SITE_DIR = HERE.parent
SITE = "https://alunodombosco.vercel.app/"
OG_VER = 1
PREVIEW = True   # noindex enquanto for prévia

js = """const DB=require(%s),IC=require(%s);const o={mono:DB.mono('class="mono"'),intro:DB.mono(''),ent:DB.mono('class="mono-ent"'),ico:{}};
for(const k of Object.keys(IC))o.ico[k]='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>';
process.stdout.write(JSON.stringify(o));""" % (json.dumps(str(HERE / "marca.js")), json.dumps(str(HERE / "icones.js")))
M = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
def pref(s, p):  # ids únicos: os gradientes gerados aqui não podem colidir com os do navegador
    return re.sub(r'(id="|url\(#)db', r"\g<1>" + p, s)

escuro = (HERE / "tema-escuro.css").read_text(encoding="utf-8").strip()
css = (HERE / "portal.css").read_text(encoding="utf-8").replace("/*ESCURO*/", escuro)
assert "#" not in "".join(re.findall(r"\b(?:fill|stroke)=\"#", css)), "cor solta em atributo"
I = {
 "MONO": pref(M["mono"], "dbh"),
 "MONO_INTRO": pref(M["intro"], "dbi"),
 "MONO_ENT": pref(M["ent"], "dbn"),
 "CSS": css,
 "JS": "\n".join((HERE / f).read_text(encoding="utf-8") for f in ["marca.js", "icones.js", "dados-escola.js", "dados-familia.js", "app1.js", "app2.js", "app3.js", "app5.js", "app4.js"]),
}
t = (HERE / "index.src.html").read_text(encoding="utf-8")
t = t.replace("{{SITE}}", SITE).replace("{{OG_VER}}", str(OG_VER)).replace("{{ROBOTS}}", '<meta name="robots" content="noindex">' if PREVIEW else "")
t = re.sub(r"\{\{ico:(\w+)\}\}", lambda m: M["ico"][m.group(1)], t)
for k in ["MONO_ENT", "MONO_INTRO", "MONO", "CSS"]:
    t = t.replace("{{%s}}" % k, I[k])
assert "{{" not in t.replace("{{JS}}", ""), "marcador sem valor: " + t[t.index("{{"):t.index("{{") + 30]
t = t.replace("{{JS}}", I["JS"])  # por último: o JS pode ter chaves duplas no meio do código
(SITE_DIR / "index.html").write_text(t, encoding="utf-8")
fav = M["intro"].replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1).replace(' aria-hidden="true"', "")
(SITE_DIR / "favicon.svg").write_text(fav, encoding="utf-8")
(SITE_DIR / "robots.txt").write_text(("User-agent: *\nDisallow: /\n" if PREVIEW else "User-agent: *\nAllow: /\n") + f"Sitemap: {SITE}sitemap.xml\n", encoding="utf-8")
(SITE_DIR / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{SITE}</loc></url></urlset>\n', encoding="utf-8")
print("index.html", (SITE_DIR / "index.html").stat().st_size // 1024, "KB")
