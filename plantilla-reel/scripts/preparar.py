"""Corrige el color, lleva los clips a 1080x1920 a 30 fps y los une en public/base.mp4.
Uso: python3 scripts/preparar.py <carpeta_proyecto>   (los clips van en <carpeta_proyecto>/src/*.mp4)
Los clips deben ser verticales 9:16; los demas se recortan al centro."""
import json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
P = Path(sys.argv[1]).resolve(); R = Path(__file__).resolve().parents[1]
G = ("hqdn3d=1.5:1.5:3:3,fps=30,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,"
     "eq=contrast=1.08:brightness=-0.01:saturation=1.05,unsharp=5:5:0.6,setsar=1,format=yuv420p")
clips = sorted((P / "src").glob("*.mp4"))
if not clips: raise SystemExit(f"No hay clips en {P / 'src'}")
(P / "norm").mkdir(exist_ok=True)
def norm(c):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", c, "-an", "-vf", G, "-c:v", "libx264", "-crf", "15", "-preset", "veryfast",
                    "-g", "10", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", P / "norm" / c.name], check=True)
with ThreadPoolExecutor(2) as ex: list(ex.map(norm, clips))
off, t = {}, 0
for c in clips:
    n = int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets",
                            "-of", "csv=p=0", P / "norm" / c.name], capture_output=True, text=True, check=True).stdout.strip().strip(","))
    off[c.stem] = t; t += n
(P / "lista.txt").write_text("".join(f"file '{P / 'norm' / c.name}'\n" for c in clips))
(R / "public").mkdir(exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", P / "lista.txt", "-c", "copy", R / "public/base.mp4"], check=True)
(P / "offsets.json").write_text(json.dumps(off)); print(off)
