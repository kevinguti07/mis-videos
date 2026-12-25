# CLAUDE.md

Reglas permanentes para editar videos en este repositorio. Se aplican en todas las sesiones.

## Skills disponibles

En `.claude/skills/`:

- `video-editing`: cortes de silencio, subtítulos, textos y velocidad con ffmpeg y Whisper. Sus scripts están en `.claude/skills/video-editing/scripts/`.
- `remotion-*`: composición y animación en React (zooms, subtítulos animados, render final). Empieza por `remotion-best-practices`.
- `ffmpeg`: recetas de conversión, recorte, audio y compresión.
- `beat-sync-editing` (iart-ai/motion-design-skills): cortes y rampas de velocidad al ritmo de la música. Ideal para clips de juegos.
- `short-form-video` (iart-ai/tiktok-video-skills): gancho, ritmo y retención en vertical.
- `animation-principles` (iart-ai/motion-design-skills): curvas y tiempos de animación.
- `sound-effects` (barty-bart/motion-graphics): colocación y medición de efectos. Incluye 109 sonidos CC0 en `sfx/` (catálogo en `sfx/manifest.json`), que se suman a los de `assets/sfx/`. El volumen final sigue siendo -14 LUFS, no los -16 de la skill.
- `find-skills`: buscar skills nuevas. Revisa siempre su repositorio y pide confirmación antes de instalar una.

## 1. Preparar el entorno antes de editar

Antes de tocar cualquier video, comprueba estas herramientas e instala las que falten sin preguntar:

```bash
command -v ffmpeg  || (apt-get update && apt-get install -y ffmpeg)
command -v whisper || pip install -U openai-whisper
python3 -c "import librosa, scenedetect" 2>/dev/null || pip install -U librosa scenedetect soundfile matplotlib
node --version     # Node.js 18 o superior
```

- **Whisper**: transcribe siempre con marcas de tiempo palabra por palabra:
  `whisper video.mp4 --model small --word_timestamps True --output_format json --output_dir work/`.
  El JSON (`segments[].words[]` con `start` y `end`) es la fuente de tiempos para cortes, subtítulos, zooms y efectos.
  Usa `medium` si el audio es ruidoso o el idioma se detecta mal, e indica el idioma con `--language es` cuando se sepa.
  La primera instalación descarga PyTorch (varios GB). Si el disco se llena, borra cachés (`pip cache purge`) antes de reintentar.
- **Remotion**: si el proyecto de Remotion ya existe, ejecuta `npm install` dentro de él. Si no existe, créalo con la skill `remotion-create`.
- Antes de empezar, confirma que todo funciona con `ffmpeg -version`, `whisper --help` y `npx remotion --version`.

## 2. Estilo estándar: TikTok/Reels de alta retención

Si no te pido otra cosa, aplica siempre este estilo:

| Elemento | Especificación |
|---|---|
| Formato | Vertical 9:16, **1080x1920**, 30 fps, H.264 + AAC, MP4. Recorta o reencuadra hacia el sujeto; nunca estires la imagen. |
| Silencios | Corta automáticamente los silencios muertos, como en `jumpcut.sh`: umbral -30 dB, silencio mínimo de 0.5 s y 0.1 s de margen alrededor de la voz. Nunca cortes a mitad de palabra; comprueba los cortes con los tiempos de Whisper. |
| Zoom | Alterna un zoom suave entre **100% y 112%** en cada cambio de frase (una frase sí y otra no), con una transición corta y suavizada (unos 8–10 frames) y centrado en la cara o el sujeto. |
| Subtítulos | Dinámicos y **centrados**, de **2 a 4 palabras** por bloque, sincronizados palabra por palabra con Whisper. Fuente gruesa (Montserrat Black, Anton o similar) en **blanco** con contorno o sombra negra para que se lean bien. Resalta las **palabras clave en amarillo brillante** (`#FFE600`). Deja libres las zonas de la interfaz de TikTok/Reels (franjas superior e inferior). |
| Efectos de sonido | Sutiles (**whoosh, pop, ding**) y sincronizados con los cortes y los cambios de zoom: whoosh en los cortes, pop al aparecer palabras clave, ding en los momentos destacados. Pon el volumen bajo (unos -18 a -12 dB respecto a la voz) y no los pongas en cada corte si saturan. |
| Música | De fondo, suave y a volumen bajo (unos -25 a -20 dB), con *ducking* bajo la voz y entrada y salida en fundido. La voz siempre debe entenderse con claridad. |

Banco de efectos incluido en `assets/sfx/`: 18 efectos de Pixabay (licencia Pixabay: uso comercial libre y sin atribución; ver `assets/sfx/CREDITS.md`). En `assets/sfx/manifest.json` está la duración y el uso recomendado de cada uno. Los más útiles para este estilo:
- Cortes: `whoosh-short.mp3` y `whoosh.mp3`.
- Palabras clave: `pop.mp3` y `click-soft.mp3`.
- "Ding" en momentos destacados: `ping.mp3` y `chime.mp3`.
- Golpes de énfasis: `impact-bass-1.mp3` y `riser.mp3`.

Usa solo música y efectos que yo proporcione o que sean libres de derechos con una licencia verificable, y dime de dónde salió cada uno. Si no hay ninguno disponible, pregúntame antes de seguir.

Flujo recomendado:
1. Transcribir con Whisper (JSON por palabras).
2. Cortar los silencios.
3. Volver a transcribir el video ya cortado para tener tiempos exactos.
4. Componer en Remotion: zooms, subtítulos, efectos y música.
5. Renderizar en 1080x1920.
6. Revisar el resultado (extraer algunos fotogramas y comprobar la sincronía) antes de entregarlo.

## 3. Trabajar solo con mi material

- **Espera siempre a que adjunte o suba mi video antes de empezar a editar.** Si no hay video, pídemelo y no hagas nada más.
- **Nunca generes videos con contenido inventado**: nada de metraje, voces, avatares ni guiones creados por IA que sustituyan a mi material. Solo se edita lo que yo entrego.
- Guarda los archivos intermedios fuera del repositorio o en carpetas ignoradas por git. No hagas commit de los videos salvo que te lo pida.

## Plantilla de Reel

`plantilla-reel/` tiene el estilo ya montado en Remotion y los scripts de color, guion y mezcla. Lee su `README.md` y parte de ella para los videos nuevos.
