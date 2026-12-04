#!/usr/bin/env python3
"""
Genera las cinco insignias del sistema de contribuciones (_docs/insignias.md)
en images/insignias/: <id>.svg, <id>-bloqueada.svg (en gris, para las que
faltan en un perfil) y <id>.png de 512 × 512 (para Open Badges).

Siguen la propuesta del autor (_docs/insignias/propuesta.jpeg): medallones
azul marino con anillos dorados, el nombre en texto curvo y un ícono al
centro. El texto curvo se convierte en trazos con la letra del sitio, Libre
Franklin (LibreFranklin.ttf, licencia OFL), para que no dependa de las fuentes
instaladas.

Uso:
    python3 -m pip install fonttools
    python3 _docs/insignias/generar.py
Los PNG se dibujan con Google Chrome sin interfaz (CHROME=<ruta> para usar otro).
"""
import math
import os
import shutil
import subprocess
import tempfile

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
SALIDA = os.path.join(RAIZ, "images", "insignias")

MARINO = "#1B2F52"
MARINO_CENTRO = "#223F6C"
MARINO_LINEA = "#33528A"
ORO = "#F2C230"
ORO_OSCURO = "#C99A12"
BLANCO = "#FFFFFF"
PLATA = "#C9CED8"
C = 256  # centro del lienzo de 512 × 512

_fuente = TTFont(os.path.join(AQUI, "LibreFranklin.ttf"))
FUENTE = instancer.instantiateVariableFont(_fuente, {"wght": 800})
GLIFOS = FUENTE.getGlyphSet()
CMAP = FUENTE.getBestCmap()
UPM = FUENTE["head"].unitsPerEm


def f(x):
    return f"{x:.2f}".rstrip("0").rstrip(".")


def glifo(ch, tam, x, y, ang=0.0):
    """El contorno de un carácter de `tam` px con su origen (línea base,
    izquierda) en (x, y), girado `ang` radianes. Devuelve (path d, avance)."""
    nombre = CMAP[ord(ch)]
    g = GLIFOS[nombre]
    s = tam / UPM
    ca, sa = math.cos(ang), math.sin(ang)
    # Unidades de la fuente (y hacia arriba) → SVG (y hacia abajo), girado.
    t = (s * ca, s * sa, s * sa, -s * ca, x, y)
    pen = SVGPathPen(GLIFOS)
    g.draw(TransformPen(pen, t))
    return pen.getCommands(), g.width * s


def ancho(texto, tam, espaciado):
    return sum(GLIFOS[CMAP[ord(c)]].width * tam / UPM for c in texto) + espaciado * tam * (len(texto) - 1)


def texto_recto(texto, tam, cx, y, espaciado=0.0):
    """Texto horizontal centrado en cx, convertido en trazos."""
    x = cx - ancho(texto, tam, espaciado) / 2
    d = []
    for c in texto:
        p, av = glifo(c, tam, x, y)
        d.append(p)
        x += av + espaciado * tam
    return " ".join(d)


def texto_arco(texto, tam, radio, arriba, espaciado=0.12, maximo=2.3):
    """Texto en arco alrededor del centro: arriba, de izquierda a derecha con
    las letras hacia afuera; abajo, de izquierda a derecha con las letras hacia
    el centro. `radio` es el de la línea base; si el texto ocupa más de
    `maximo` radianes, se achica."""
    while ancho(texto, tam, espaciado) / radio > maximo:
        tam *= 0.96
    total = ancho(texto, tam, espaciado)
    d, x = [], 0.0
    for c in texto:
        av = GLIFOS[CMAP[ord(c)]].width * tam / UPM
        medio = (x + av / 2 - total / 2) / radio  # ángulo desde el centro del arco
        if arriba:
            th = -math.pi / 2 + medio
            giro = th + math.pi / 2
        else:
            th = math.pi / 2 - medio
            giro = th - math.pi / 2
        px, py = C + radio * math.cos(th), C + radio * math.sin(th)
        # Origen del glifo: media letra hacia atrás, sobre la tangente.
        ox = px - (av / 2) * math.cos(giro)
        oy = py - (av / 2) * math.sin(giro)
        p, _ = glifo(c, tam, ox, oy, giro)
        d.append(p)
        x += av + espaciado * tam
    return " ".join(d)


def estrella(cx, cy, r, color):
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.42
        a = -math.pi / 2 + i * math.pi / 5
        pts.append(f"{f(cx + rr * math.cos(a))},{f(cy + rr * math.sin(a))}")
    return f'<polygon points="{" ".join(pts)}" fill="{color}"/>'


def medallon(arriba, abajo, icono, ident):
    """Las cuatro insignias operativas: disco azul, dos anillos dorados, el
    nombre en la banda y el ícono en el centro."""
    return f"""
  <circle cx="{C}" cy="{C}" r="250" fill="{MARINO}"/>
  <circle cx="{C}" cy="{C}" r="232" fill="none" stroke="{ORO}" stroke-width="8"/>
  <circle cx="{C}" cy="{C}" r="150" fill="{MARINO_CENTRO}" stroke="{ORO}" stroke-width="8"/>
  <path d="{texto_arco(arriba, 40, 176, True)}" fill="{BLANCO}"/>
  <path d="{texto_arco(abajo, 40, 207, False)}" fill="{BLANCO}"/>
  {estrella(C - 192, C, 13, ORO)}
  {estrella(C + 192, C, 13, ORO)}
  <clipPath id="{ident}-centro"><circle cx="{C}" cy="{C}" r="146"/></clipPath>
  <g clip-path="url(#{ident}-centro)">{icono}</g>"""


def rejilla(paso=32, color=MARINO_LINEA):
    lineas = []
    for v in range(C - 160, C + 161, paso):
        lineas.append(f'<line x1="{v}" y1="96" x2="{v}" y2="416"/><line x1="96" y1="{v}" x2="416" y2="{v}"/>')
    return f'<g stroke="{color}" stroke-width="2">{"".join(lineas)}</g>'


# --- Íconos (en el disco central, de radio 146 alrededor de (256, 256)) ---

def icono_correccion():
    seccion = texto_recto("§", 150, 205, 300)
    return f"""{rejilla()}
    <path d="{seccion}" fill="{BLANCO}"/>
    <path d="M250 352 L352 352 L352 250 Z M276 338 L338 338 L338 276 Z" fill="{ORO}" fill-rule="evenodd" opacity=".9"/>
    <g transform="translate(296 248) rotate(40)">
      <rect x="-17" y="-92" width="34" height="22" rx="6" fill="{BLANCO}"/>
      <rect x="-17" y="-74" width="34" height="12" fill="{PLATA}"/>
      <rect x="-17" y="-64" width="34" height="112" fill="{ORO}"/>
      <rect x="-6" y="-64" width="2" height="112" fill="{ORO_OSCURO}"/>
      <path d="M-17 48 L17 48 L0 92 Z" fill="#F7E2A8"/>
      <path d="M-6.5 75 L6.5 75 L0 92 Z" fill="{MARINO}"/>
    </g>"""


def icono_revision():
    return f"""{rejilla()}
    <rect x="318" y="300" width="30" height="30" fill="{BLANCO}"/>
    <polyline points="182,258 236,312 334,200" fill="none" stroke="{MARINO}" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/>
    <polyline points="182,258 236,312 334,200" fill="none" stroke="{ORO}" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>"""


def icono_didactica():
    nodos = [(168, 214), (190, 150), (256, 122), (322, 150), (344, 214)]
    lineas = "".join(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}"/>' for a, b in zip(nodos, nodos[1:]))
    lineas += "".join(f'<line x1="{x}" y1="{y}" x2="256" y2="232"/>' for x, y in (nodos[0], nodos[2], nodos[4]))
    puntos = "".join(f'<circle cx="{x}" cy="{y}" r="10"/>' for x, y in nodos)
    return f"""{rejilla()}
    <g stroke="{BLANCO}" stroke-width="4" opacity=".85">{lineas}</g>
    <g fill="{MARINO_CENTRO}" stroke="{BLANCO}" stroke-width="4">{puntos}</g>
    <circle cx="256" cy="232" r="56" fill="{ORO}"/>
    <path d="M226 262 L286 262 L278 292 L234 292 Z" fill="{ORO}"/>
    <path d="M244 264 L244 240 C244 226 268 226 268 240 L268 264" fill="none" stroke="{MARINO}" stroke-width="5" stroke-linecap="round"/>
    <path d="M249 240 C249 234 263 234 263 240" fill="none" stroke="{MARINO}" stroke-width="4" stroke-linecap="round"/>
    <rect x="232" y="298" width="48" height="10" rx="5" fill="{BLANCO}"/>
    <rect x="236" y="312" width="40" height="10" rx="5" fill="{BLANCO}"/>
    <rect x="246" y="326" width="20" height="9" rx="4.5" fill="{BLANCO}"/>"""


def icono_autoria():
    lineas = "".join(
        f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y + 4}"/>'
        for y in (232, 252, 272) for x1, x2 in ((176, 240), (272, 336)))
    return f"""{rejilla()}
    <path d="M256 214 C226 196 186 196 154 206 L154 318 C186 308 226 308 256 326 Z" fill="{BLANCO}" stroke="{ORO}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M256 214 C286 196 326 196 358 206 L358 318 C326 308 286 308 256 326 Z" fill="{BLANCO}" stroke="{ORO}" stroke-width="7" stroke-linejoin="round"/>
    <g stroke="{PLATA}" stroke-width="4" stroke-linecap="round">{lineas}</g>
    <g transform="translate(318 222) rotate(35)">
      <path d="M0 -96 C30 -60 30 10 0 60 C-30 10 -30 -60 0 -96 Z" fill="{ORO}" stroke="{MARINO}" stroke-width="4"/>
      <path d="M0 -80 L0 92" stroke="{MARINO}" stroke-width="5" stroke-linecap="round"/>
    </g>"""


def comite():
    """La insignia de trayectoria: un sello dentado con un anillo plateado,
    el nombre en la banda y el emblema de ASOESEM (Σ en un círculo dorado)."""
    pts = []
    for i in range(720):
        a = 2 * math.pi * i / 720
        r = 240 + 10 * math.cos(24 * a)
        pts.append(f"{f(C + r * math.cos(a))},{f(C + r * math.sin(a))}")
    hojas = []
    for lado in (-1, 1):
        for k in range(7):
            a = math.radians(118 + k * 16) if lado < 0 else math.radians(62 - k * 16)
            x, y = C + 118 * math.cos(a), C + 118 * math.sin(a)
            giro = math.degrees(a) + 90 + (25 if lado < 0 else -25)
            hojas.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="7" ry="15" transform="rotate({f(giro)} {f(x)} {f(y)})"/>')
    estrellas = "".join(estrella(C + dx, y, r, PLATA) for y in (178, 336) for dx, r in ((-44, 7), (-22, 8), (0, 10), (22, 8), (44, 7)))
    # Libre Franklin no tiene letras griegas: la Σ del emblema se dibuja.
    sigma = "M233 207 L281 207 L281 219 L252 219 L267 234 L252 249 L282 249 L282 261 L232 261 L232 253 L251 234 L232 215 Z"
    return f"""
  <polygon points="{" ".join(pts)}" fill="{MARINO}"/>
  <circle cx="{C}" cy="{C}" r="220" fill="none" stroke="{PLATA}" stroke-width="6"/>
  <circle cx="{C}" cy="{C}" r="150" fill="#F4F5F8" stroke="{PLATA}" stroke-width="8"/>
  <path d="{texto_arco("COMITÉ DE REVISIÓN", 34, 178, True, maximo=2.6)}" fill="{BLANCO}"/>
  <path d="{texto_arco("TRAYECTORIA", 34, 204, False)}" fill="{BLANCO}"/>
  {estrella(C - 192, C, 11, PLATA)}
  {estrella(C + 192, C, 11, PLATA)}
  <g fill="#9AA3B2">{"".join(hojas)}</g>
  {estrellas}
  <circle cx="256" cy="234" r="38" fill="{ORO}"/>
  <path d="{sigma}" fill="{MARINO}"/>
  <path d="{texto_recto("ASOESEM", 30, 256, 306, 0.04)}" fill="{MARINO}"/>"""


INSIGNIAS = [
    ("correccion-estilo", "Corrección de estilo y formato", lambda: medallon("CORRECCIÓN", "ESTILO Y FORMATO", icono_correccion(), "correccion-estilo")),
    ("revision-tecnica", "Revisión técnico-matemática", lambda: medallon("REVISIÓN", "TÉCNICO-MATEMÁTICA", icono_revision(), "revision-tecnica")),
    ("colaboracion-didactica", "Colaboración didáctica", lambda: medallon("COLABORACIÓN", "DIDÁCTICA", icono_didactica(), "colaboracion-didactica")),
    ("autoria", "Autoría publicada", lambda: medallon("AUTORÍA", "PUBLICADA", icono_autoria(), "autoria")),
    ("comite-revision", "Comité de revisión", comite),
]


def mini(ident):
    """La versión pequeña (para 24 a 48 px): sin texto curvo ni estrellas, el
    anillo dorado más grueso y el ícono del centro ampliado para que llene el
    disco. La de comité: el sello dentado con la Σ dorada grande."""
    if ident == "comite-revision":
        pts = []
        for i in range(360):
            a = 2 * math.pi * i / 360
            r = 238 + 14 * math.cos(16 * a)
            pts.append(f"{f(C + r * math.cos(a))},{f(C + r * math.sin(a))}")
        sigma = "M233 207 L281 207 L281 219 L252 219 L267 234 L252 249 L282 249 L282 261 L232 261 L232 253 L251 234 L232 215 Z"
        return f"""
  <polygon points="{" ".join(pts)}" fill="{MARINO}"/>
  <circle cx="{C}" cy="{C}" r="190" fill="none" stroke="{PLATA}" stroke-width="16"/>
  <circle cx="{C}" cy="{C}" r="120" fill="{ORO}"/>
  <path d="{sigma}" fill="{MARINO}" transform="translate(256 234) scale(3.2) translate(-256 -234) translate(0 7)"/>"""
    iconos = {"correccion-estilo": icono_correccion, "revision-tecnica": icono_revision,
              "colaboracion-didactica": icono_didactica, "autoria": icono_autoria}
    return f"""
  <circle cx="{C}" cy="{C}" r="250" fill="{MARINO}"/>
  <circle cx="{C}" cy="{C}" r="226" fill="none" stroke="{ORO}" stroke-width="22"/>
  <clipPath id="{ident}-mini-centro"><circle cx="{C}" cy="{C}" r="214"/></clipPath>
  <g clip-path="url(#{ident}-mini-centro)"><g transform="translate(256 256) scale(1.55) translate(-256 -256)">{iconos[ident]().replace(rejilla(), "")}</g></g>"""


def svg(ident, nombre, cuerpo, bloqueada=False):
    filtro = ""
    if bloqueada:
        filtro = (f'<filter id="{ident}-gris"><feColorMatrix type="saturate" values="0"/>'
                  f'<feComponentTransfer><feFuncA type="linear" slope=".55"/></feComponentTransfer></filter>')
        cuerpo = f'<g filter="url(#{ident}-gris)">{cuerpo}</g>'
    titulo = f"{nombre} (insignia de ASOESEM{', todavía no obtenida' if bloqueada else ''})"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img">'
            f"<title>{titulo}</title>{filtro}{cuerpo}\n</svg>\n")


def chrome():
    ruta = os.environ.get("CHROME") or "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    return ruta if os.path.exists(ruta) else shutil.which("google-chrome") or shutil.which("chromium")


def png(ruta_svg, ruta_png):
    exe = chrome()
    if not exe:
        print("  (sin Chrome: no se generó", os.path.basename(ruta_png) + ")")
        return
    with tempfile.TemporaryDirectory() as tmp:
        html = os.path.join(tmp, "i.html")
        with open(html, "w") as fh:
            fh.write('<html><body style="margin:0;background:transparent">'
                     f'<img src="file://{ruta_svg}" width="512" height="512" style="display:block"></body></html>')
        subprocess.run([exe, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                        "--default-background-color=00000000", "--window-size=512,512",
                        f"--screenshot={ruta_png}", f"file://{html}"],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def main():
    os.makedirs(SALIDA, exist_ok=True)
    for ident, nombre, dibujo in INSIGNIAS:
        cuerpo = dibujo()
        for bloqueada in (False, True):
            ruta = os.path.join(SALIDA, f"{ident}{'-bloqueada' if bloqueada else ''}.svg")
            with open(ruta, "w") as fh:
                fh.write(svg(ident, nombre, cuerpo, bloqueada))
        with open(os.path.join(SALIDA, f"{ident}-mini.svg"), "w") as fh:
            fh.write(svg(ident, nombre, mini(ident)))
        png(os.path.join(SALIDA, f"{ident}.svg"), os.path.join(SALIDA, f"{ident}.png"))
        print(ident)


if __name__ == "__main__":
    main()
