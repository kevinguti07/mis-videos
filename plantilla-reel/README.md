# Plantilla de Reel (1080x1920, 30 fps)

Gancho, subtítulos dinámicos en blanco y turquesa, listas animadas, destellos y cierre con llamada a la acción.

```bash
cd plantilla-reel
bash scripts/instalar.sh
P=../work/mi-proyecto                 # clips verticales en $P/src/01.mp4, 02.mp4...
mkdir -p $P/src && cp guion.example.py $P/guion.py
python3 scripts/preparar.py $P        # color, 1080x1920 y unión -> public/base.mp4
# transcribe con Whisper y edita $P/guion.py
python3 scripts/edl.py $P             # -> src/edl.json
python3 scripts/mezcla.py $P musica.mp3 15   # voz limpia, efectos y música -> $P/final.wav
npx remotion render src/index.ts Reel $P/imagen.mp4 --crf=17 --muted --concurrency=4
ffmpeg -i $P/imagen.mp4 -i $P/final.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart $P/reel.mp4
```

`src/edl.json`, `public/` y `work/` no se suben. No pongas teléfonos ni datos de clientes en los archivos de ejemplo: el repositorio es público.
