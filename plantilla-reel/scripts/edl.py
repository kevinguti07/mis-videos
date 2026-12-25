"""Convierte <carpeta_proyecto>/guion.py en src/edl.json.  Uso: python3 scripts/edl.py <carpeta_proyecto>"""
import json, runpy, sys
from pathlib import Path
P = Path(sys.argv[1]).resolve(); R = Path(__file__).resolve().parents[1]
off = json.loads((P / "offsets.json").read_text()); g = runpy.run_path(str(P / "guion.py"))
shots, voz, t = [], [], 0
for clip, a, b, src, z0, z1, foco, destello, vel in g["PLANOS"]:
    if clip is None:                                   # plano sin voz: a = duracion
        n = round(a * 30); s = off[src[0]] + round(src[1] * 30)
    else:
        n = round(b * 30) - round(a * 30); voz.append((clip, round(a * 30) / 30, t, n))
        s = off[src[0]] + round(src[1] * 30) if src else off[clip] + round(a * 30)
    shots.append(dict(from_=t, dur=n, src=s, z0=z0, z1=z1, ox=foco[0] * 100, oy=foco[1] * 100, flash=destello, speed=vel, hook=False)); t += n
def m(clip, x):
    for k, a, o, n in voz:
        if k == clip and a - .03 <= x <= a + n / 30 + .02: return min(o + n, o + round((x - a) * 30))
    raise SystemExit(f"El instante {x} del clip {clip} no esta en ningun plano")
caps = [dict(from_=m(c, w[0][0]), to=m(c, fin), words=[dict(at=m(c, x), text=T, size=max(z, 72), accent=e == "a") for x, T, z, e in w])
        for c, fin, w in g["SUBTITULOS"]]
listas = [dict(items=[i for i, _ in l["items"]], at=[m(l["clip"], x) for _, x in l["items"]], end=m(l["clip"], l["fin"])) for l in g["LISTAS"]]
ga, ci = g["GANCHO"], g["CIERRE"]; hasta = round(ga["segundos"] * 30)
for s in shots: s["hook"] = s["from_"] < hasta
edl = dict(total=t, shots=shots, caps=caps, lists=listas, voice=voz, gancho=dict(linea1=ga["linea1"], linea2=ga["linea2"], hasta=hasta),
           cierre=dict(linea1=ci["linea1"], linea2=ci["linea2"], contacto=ci["contacto"], desde=shots[-1]["from_"]))
(R / "src/edl.json").write_text(json.dumps(edl, ensure_ascii=False, indent=1)); print(f"{t / 30:.1f} s, {len(shots)} planos")
