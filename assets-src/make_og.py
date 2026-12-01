"""Gera ../og-image.jpg (1200x630), a prévia do link no WhatsApp. Uso: python3 assets-src/make_og.py
Monograma, nome do portal, frase que diz o que é e um celular desenhado com a tela Hoje da família.
JPEG abaixo de 300 KB. Aumente OG_VER no build.py quando mudar."""
import json, pathlib, subprocess
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent; FONTS = (HERE.parent / "fonts").as_uri()
js = "const DB=require(%s);process.stdout.write(JSON.stringify({m:DB.mono('width=\"190\" height=\"133\"')}))" % json.dumps(str(HERE / "marca.js"))
M = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
HTML = f"""<!DOCTYPE html><html><head><meta charset="utf-8">
<style>
@font-face{{font-family:"Barlow Condensed";font-weight:700;src:url({FONTS}/barlow-condensed-700.woff2)}}
@font-face{{font-family:Figtree;font-weight:400 700;src:url({FONTS}/figtree.woff2)}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;background:#0B1F49;color:#fff;font-family:Figtree;position:relative}}
.arco{{position:absolute;right:-200px;top:-200px;width:700px;height:700px;border-radius:50%;border:70px solid #FF891C}}
.arco2{{position:absolute;right:250px;bottom:-280px;width:420px;height:420px;border-radius:50%;background:#0E5C78}}
.tx{{position:absolute;left:72px;top:64px;width:600px}}
.tx svg{{display:block;margin-bottom:22px}}
h1{{font:700 92px/0.92 "Barlow Condensed";letter-spacing:.5px}}
h1 span{{color:#FF891C}}
.eq{{font:700 30px/1 Figtree;color:#5CC9C6;letter-spacing:.06em;margin-top:14px}}
p{{font-size:28px;line-height:1.35;color:#E4EEF6;margin-top:24px;width:560px}}
.chip{{display:inline-block;margin-top:26px;background:#FFB21C;color:#0B1F49;font-weight:700;font-size:22px;border-radius:12px;padding:9px 16px}}
.cel{{position:absolute;right:92px;top:44px;width:340px;height:620px;border-radius:46px;background:#F4F8FB;border:12px solid #14223A;padding:24px 18px;display:grid;gap:12px;align-content:start;color:#14223A}}
.cel .t{{font:700 36px/1 "Barlow Condensed";color:#12306B}}
.cel .s{{font-size:17px;color:#4A5873;margin-top:-4px}}
.k{{display:flex;gap:8px}}
.k span{{display:inline-flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border-radius:99px;background:#fff;border:2px solid #D3DEEA;font-weight:700;font-size:17px}}
.k span.on{{border-color:#12306B}}
.k i{{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:13px;background:#FFE9D2;color:#8A3D00}}
.k span+span i{{background:#DDF1F0;color:#0C5859}}
.c{{background:#fff;border:1px solid #D3DEEA;border-radius:16px;padding:12px 14px;display:grid;gap:4px;position:relative;overflow:hidden}}
.c:before{{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:#FF891C}}
.c b{{font-size:18px}} .c small{{font-size:15px;color:#4A5873}}
.c em{{font-style:normal;justify-self:start;margin-top:4px;background:#11696A;color:#fff;font-weight:700;font-size:15px;border-radius:9px;padding:5px 12px}}
</style></head><body><div class="arco"></div><div class="arco2"></div>
<div class="tx">{M['m']}<h1>Portal <span>Dom Bosco</span></h1><div class="eq">ALUNO E FAMÍLIA · VILA MATILDE</div>
<p>O dia de cada filho num lugar só: o que precisa de você, notas, frequência, avisos e pedidos.</p><span class="chip">Prévia com dados fictícios</span></div>
<div class="cel"><div class="t">Hoje</div><div class="s">Boa tarde, Camila</div>
<div class="k"><span class="on"><i>LS</i>Laura</span><span><i>PS</i>Pedro</span></div>
<div class="c"><b>Pedro: ocorrência</b><small>Uso de celular em aula, ontem</small><em>Estou ciente</em></div>
<div class="c"><b>Reunião de pais no sábado</b><small>08:00, salas de aula</small><em>Vou</em></div>
<div class="c"><b>Laura: declaração pronta</b><small>Declaração de matrícula em PDF</small><em>Baixar PDF</em></div>
</div>
</body></html>"""
tmp = HERE / "og-image.html"; tmp.write_text(HTML, encoding="utf-8")
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.goto(tmp.as_uri()); pg.wait_for_load_state("networkidle"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(500)
    pg.screenshot(path=str(HERE.parent / "og-image.jpg"), type="jpeg", quality=86); b.close()
tmp.unlink()
kb = (HERE.parent / "og-image.jpg").stat().st_size // 1024
print("og-image.jpg", kb, "KB", "(ATENÇÃO: acima de 300 KB)" if kb > 300 else "")
