# Copialo a work/<proyecto>/guion.py. Los tiempos son segundos dentro de cada clip (src/<clip>.mp4).
# (clip, voz_desde, voz_hasta, imagen_de_apoyo (clip, segundo) | None, zoom_ini, zoom_fin, (foco_x, foco_y), destello, velocidad)
# Plano sin voz: (None, duracion, None, (clip, segundo), ...). El ultimo plano es el del cierre.
PLANOS = [
    ("01", 0.0, 2.0, None, 1.0, 1.1, (.5, .4), None, 1),
    ("01", 2.0, 5.0, None, 1.1, 1.2, (.5, .4), "calido", 1),   # destello: calido | turquesa | blanco | None
    (None, 4.0, None, ("01", 1.0), 1.0, 1.1, (.5, .4), "turquesa", .8),
]
# (clip, fin, [(instante, texto, tamano, "n" normal | "a" acento)])  MAYUSCULAS = subrayado
SUBTITULOS = [("01", 4.9, [(2.1, "texto normal", 84, "n"), (3.2, "palabra clave", 120, "a")])]
LISTAS = [dict(clip="01", fin=4.9, items=[("Primera ventaja", 2.5), ("Segunda ventaja", 3.5)])]
GANCHO = dict(linea1="¿Una pregunta", linea2="QUE ENGANCHE?", segundos=2.0)
CIERRE = dict(linea1="Cotiza", linea2="tu proyecto", contacto="")   # contacto vacio = sin boton. No subas datos personales al repo.
