#!/usr/bin/env python3
"""
Genera las imágenes de /geometria-latex/ a partir de los datos.

- Compila cada ejemplo de _data/geometria/ejemplos.json con pdflatex (con los
  archivos que indique `archivos`, por ejemplo una foto) y lo convierte a
  SVG en images/geometria-latex/<id>.svg, así la imagen corresponde siempre
  al código. Si el SVG pasa de 100 KB (las tramas y las fotos se vuelven
  miles de trazos), genera en su lugar un WebP al doble de resolución; la
  ruta elegida queda en `imagen`. Con `codigo_imagen`, la imagen sale de ese
  código (por ejemplo, la plantilla con sus pasos activados); con
  `imagen_fija`, el ejemplo solo se compila y su imagen no se toca.
- Anota en cada ejemplo los comandos de tkz-euclide que usa (`comandos`) y
  avisa si alguno no está en _data/geometria/comandos.yml.
- Genera las vistas previas de las opciones de estilo (líneas, grosores,
  flechas y patrones) en images/geometria-latex/opciones/ y anota sus rutas
  en _data/geometria/vistas.json.

Requiere pdflatex con tkz-euclide, pdftocairo (poppler) y cwebp.
Uso:  python3 _scripts/geometria_latex.py [id ...]   (sin argumentos, todos)
"""
import json, os, re, shutil, subprocess, sys, tempfile, unicodedata
from concurrent.futures import ThreadPoolExecutor

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATOS = os.path.join(RAIZ, "_data/geometria/ejemplos.json")
COMANDOS = os.path.join(RAIZ, "_data/geometria/comandos.yml")
OPCIONES = os.path.join(RAIZ, "_data/geometria/opciones.yml")
SALIDA = os.path.join(RAIZ, "images/geometria-latex")
VISTAS_JSON = os.path.join(RAIZ, "_data/geometria/vistas.json")
MAX_SVG = 100 * 1024   # más que esto, mejor un WebP
ANCHO_WEBP = 1200      # el doble del ancho al que se muestran


def compilar(nombre, tex, archivos=(), destino=None):
    """Compila un documento standalone y deja su imagen en destino (sin
    extensión). Devuelve (ruta de la imagen, error)."""
    with tempfile.TemporaryDirectory() as d:
        for a in archivos:
            shutil.copy(os.path.join(RAIZ, a.lstrip("/")), d)
        with open(os.path.join(d, "doc.tex"), "w", encoding="utf-8") as f:
            f.write(tex)
        r = subprocess.run(["pdflatex", "-interaction=nonstopmode", "-halt-on-error", "doc.tex"],
                           cwd=d, capture_output=True, text=True, errors="replace")
        if r.returncode != 0:
            error = [l for l in r.stdout.splitlines() if l.startswith("!")]
            return None, f"{nombre}: no compila: {error[:1]}"
        for viejo in (destino + ".svg", destino + ".webp"):
            if os.path.exists(viejo):
                os.remove(viejo)
        subprocess.run(["pdftocairo", "-svg", "doc.pdf", "doc.svg"], cwd=d, check=True)
        if os.path.getsize(os.path.join(d, "doc.svg")) <= MAX_SVG:
            shutil.move(os.path.join(d, "doc.svg"), destino + ".svg")
            return destino + ".svg", None
        subprocess.run(["pdftocairo", "-png", "-singlefile", "-scale-to-x", str(ANCHO_WEBP),
                        "-scale-to-y", "-1", "doc.pdf", "doc"], cwd=d, check=True)
        subprocess.run(["cwebp", "-quiet", "-q", "88", "doc.png", "-o", destino + ".webp"],
                       cwd=d, check=True)
        return destino + ".webp", None


def slug(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def opciones_simples(seccion):
    """Lee la lista `opciones: [...]` de una sección de opciones.yml."""
    texto = open(OPCIONES, encoding="utf-8").read()
    bloque = texto.split(f"\n{seccion}:\n", 1)[1].split("\n\n", 1)[0]
    lista = re.search(r"opciones: \[(.*)\]", bloque).group(1)
    return [o.strip().strip("'") for o in re.findall(r"'[^']*'|[^,]+", lista)]


PLANTILLA = r"""\documentclass[tikz,border=1pt]{standalone}
\usepackage{tkz-euclide}
\usetikzlibrary{patterns}
\begin{document}
\begin{tikzpicture}
\tkzDefPoints{0/0/A, 2.4/0/B, 2.4/0.9/C, 0/0.9/D}
%s
\end{tikzpicture}
\end{document}
"""

VISTAS = {
    "lineas": lambda o: r"\tkzDrawSegment[%s, thick](A,B)" % o,
    "grosores": lambda o: r"\tkzDrawSegment[%s](A,B)" % o,
    "flechas": lambda o: r"\tkzDrawSegment[-{%s}, thick](A,B)" % o,
    "patrones": lambda o: r"\tkzDrawPolygon[pattern=%s, pattern color=blue](A,B,C,D)" % o,
}


def main():
    ejemplos = json.load(open(DATOS, encoding="utf-8"))
    conocidos = set(re.findall(r"nombre: (tkz\w+)", open(COMANDOS, encoding="utf-8").read()))
    pedidos = set(sys.argv[1:])
    os.makedirs(os.path.join(SALIDA, "opciones"), exist_ok=True)

    tareas, avisos = [], []
    for e in ejemplos:
        usados = []
        for c in re.findall(r"\\(tkz[A-Za-z]+)", e["codigo"]):
            if c not in usados:
                usados.append(c)
        e["comandos"] = usados
        avisos += [f"{e['id']}: {c} no está en comandos.yml" for c in usados if c not in conocidos]
        if not pedidos or e["id"] in pedidos:
            if e.get("imagen_fija"):
                # Solo comprobar que compila, en una carpeta descartable.
                tareas.append((e["id"] + " (solo compilar)", e["codigo"], e.get("archivos", []),
                               os.path.join(tempfile.mkdtemp(), e["id"])))
            else:
                tareas.append((e["id"], e.get("codigo_imagen", e["codigo"]), e.get("archivos", []),
                               os.path.join(SALIDA, e["id"])))
    if not pedidos:
        for seccion, linea in VISTAS.items():
            for o in opciones_simples(seccion):
                tareas.append((f"{seccion}/{o}", PLANTILLA % linea(o), [],
                               os.path.join(SALIDA, "opciones", f"{seccion}-{slug(o)}")))

    with ThreadPoolExecutor(max_workers=os.cpu_count()) as ex:
        resultados = list(ex.map(lambda t: compilar(*t), tareas))
    errores = [err for _, err in resultados if err]
    rutas = {t[0]: "/" + os.path.relpath(r, RAIZ) for t, (r, _) in zip(tareas, resultados) if r}
    for e in ejemplos:
        if e["id"] in rutas:
            e["imagen"] = rutas[e["id"]]
    if not pedidos:
        with open(VISTAS_JSON, "w", encoding="utf-8") as f:
            json.dump({k: v for k, v in rutas.items() if "/" in k}, f, ensure_ascii=False, indent=1)
            f.write("\n")

    with open(DATOS, "w", encoding="utf-8") as f:
        json.dump(ejemplos, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"{len(tareas)} compilaciones, {len(errores)} errores")
    for m in errores + avisos:
        print("  " + m)
    sys.exit(1 if errores else 0)


if __name__ == "__main__":
    main()
