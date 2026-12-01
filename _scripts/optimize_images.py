#!/usr/bin/env python3
"""Genera versiones WebP optimizadas de las imágenes del sitio.

1. Estandariza las imágenes de portada (el campo `image:` de los artículos
   y páginas): las recorta al centro a proporción 4:3 y las reduce a un
   máximo de 1200x900. El sitio ya muestra estas imágenes recortadas a 4:3
   (object-fit: cover), así que solo se eliminan píxeles que nadie ve.
   Esto modifica el archivo original.

2. Para cada imagen JPEG/PNG en images/ crea variantes WebP en
   images/optimized/ con anchos de 480, 720, 960 y 1200 píxeles (nunca más
   anchas que el original) y escribe el manifiesto _data/images.json, que
   usan _includes/responsive-image.html y _plugins/responsive_images.rb.

Las demás imágenes (ilustraciones dentro de los artículos) conservan su
original y sus proporciones; nunca se sirven a más de 1200 px. El
manifiesto guarda la huella SHA-1 de cada original; si una imagen se agrega
o se reemplaza sin correr este script, el sitio usa el original (ver
_plugins/responsive_images.rb).

Uso (requiere cwebp y sips, disponibles en macOS con MacPorts `webp`):

    python3 _scripts/optimize_images.py          # procesa imágenes nuevas o modificadas
    python3 _scripts/optimize_images.py --force  # regenera todas las variantes
"""

import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "images"
OUT = IMAGES / "optimized"
MANIFEST = ROOT / "_data" / "images.json"

# Anchos estándar, elegidos según el ancho real de cada lugar en pantallas de
# alta densidad: miniaturas (480), tarjetas de ~300 px (720), tarjetas de
# ~410 px (960) y la columna de texto de 600 px o la imagen principal (1200).
# Ninguna imagen se sirve a más de 1200 px.
WIDTHS = (480, 720, 960, 1200)

# Imágenes de portada: proporción 4:3, máximo 1200x900.
COVER_RATIO = (4, 3)
COVER_MAX_WIDTH = 1200
COVER_SOURCES = ("_posts/*.md", "_pages/*")
EXTENSIONS = {".jpg", ".jpeg", ".png"}
SRGB_PROFILES = {"sRGB IEC61966-2.1", "sRGB", "<nil>", ""}
SRGB_ICC = "/System/Library/ColorSync/Profiles/sRGB Profile.icc"


def sips_props(path):
    out = subprocess.run(
        ["sips", "-g", "pixelWidth", "-g", "pixelHeight", "-g", "profile", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout
    props = {}
    for line in out.splitlines()[1:]:
        key, _, value = line.strip().partition(": ")
        props[key] = value.strip()
    return int(props["pixelWidth"]), int(props["pixelHeight"]), props.get("profile", "")


def variant_widths(width):
    widths = [w for w in WIDTHS if w < width]
    widths.append(min(width, WIDTHS[-1]))
    return sorted(set(widths))


def encode(source, target, width, is_png):
    target.parent.mkdir(parents=True, exist_ok=True)
    quality = ["-q", "90", "-alpha_q", "100"] if is_png else ["-q", "80"]
    subprocess.run(
        ["cwebp", "-quiet", "-m", "6", "-metadata", "none", *quality,
         "-resize", str(width), "0", str(source), "-o", str(target)],
        check=True,
    )


def cover_images():
    """Rutas de las imágenes de portada declaradas en el front matter."""
    covers = set()
    for pattern in COVER_SOURCES:
        for doc in ROOT.glob(pattern):
            text = doc.read_text(encoding="utf-8", errors="ignore")
            if not text.startswith("---"):
                continue
            front_matter = text.split("---", 2)[1]
            match = re.search(r"^image:\s*['\"]?([^'\"\n]+)", front_matter, re.M)
            if match and match.group(1).strip().startswith("/images/"):
                covers.add(ROOT / match.group(1).strip().lstrip("/"))
    return covers


def standardize_cover(path):
    """Recorta al centro a 4:3 y reduce a 1200x900 como máximo. Devuelve True si cambió."""
    width, height, _ = sips_props(path)
    rw, rh = COVER_RATIO
    if width * rh > height * rw:
        crop_w, crop_h = round(height * rw / rh), height
    else:
        crop_w, crop_h = width, round(width * rh / rw)
    final_w = min(crop_w, COVER_MAX_WIDTH)
    final_h = round(final_w * rh / rw)
    if (width, height) == (final_w, final_h):
        return False
    options = ["-s", "formatOptions", "90"] if path.suffix.lower() in {".jpg", ".jpeg"} else []
    subprocess.run(["sips", *options, "-c", str(crop_h), str(crop_w), str(path)],
                   capture_output=True, check=True)
    if final_w != crop_w:
        subprocess.run(["sips", *options, "-z", str(final_h), str(final_w), str(path)],
                       capture_output=True, check=True)
    print(f"  portada {path.relative_to(ROOT)}: {width}x{height} -> {final_w}x{final_h}")
    return True


def sha1(path):
    return hashlib.sha1(path.read_bytes()).hexdigest()


def main():
    force = "--force" in sys.argv
    previous = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    manifest = {}
    created = 0

    covers = cover_images()
    for cover in sorted(covers):
        if cover.is_file():
            standardize_cover(cover)

    sources = sorted(
        p for p in IMAGES.rglob("*")
        if p.is_file() and p.suffix.lower() in EXTENSIONS and OUT not in p.parents
    )

    for source in sources:
        rel = source.relative_to(IMAGES)
        width, height, profile = sips_props(source)
        widths = variant_widths(width)
        # Incluye la extensión en el nombre: hay pares como 111.jpg y 111.png.
        stem = rel.with_suffix("").as_posix() + "-" + rel.suffix.lower().lstrip(".")
        targets = {w: OUT / f"{stem}-{w}.webp" for w in widths}

        key = f"/images/{rel.as_posix()}"
        digest = sha1(source)
        # Regenera si la imagen original cambió (según su huella SHA-1) o si
        # falta alguna variante.
        stale = (
            force
            or previous.get(key, {}).get("sha1") != digest
            or any(not t.exists() for t in targets.values())
        )
        if stale:
            with tempfile.TemporaryDirectory() as tmp:
                encode_from = source
                # Convierte perfiles de color amplios (Adobe RGB, Display P3,
                # perfiles de pantalla) a sRGB: cwebp descarta el perfil y los
                # colores se verían deslavados.
                if profile not in SRGB_PROFILES:
                    encode_from = Path(tmp) / "srgb.png"
                    subprocess.run(
                        ["sips", "-s", "format", "png", "-m", SRGB_ICC,
                         str(source), "--out", str(encode_from)],
                        capture_output=True, check=True,
                    )
                for w, target in targets.items():
                    encode(encode_from, target, w, source.suffix.lower() == ".png")
                    created += 1
            print(f"  {rel} ({width}x{height}, {profile or 'sin perfil'}) -> {widths}")

        url = lambda w: f"/images/optimized/{stem}-{w}.webp"
        manifest[key] = {
            "sha1": digest,
            "width": width,
            "height": height,
            "srcset": ", ".join(f"{url(w)} {w}w" for w in widths),
            "small": url(widths[0]),
            "large": url(widths[-1]),
        }

    # Elimina variantes huérfanas (de imágenes que se borraron o renombraron).
    expected = {
        OUT / url_path.removeprefix("/images/optimized/")
        for entry in manifest.values()
        for url_path in (part.split(" ")[0] for part in entry["srcset"].split(", "))
    }
    removed = 0
    for variant in OUT.rglob("*.webp"):
        if variant not in expected:
            variant.unlink()
            removed += 1
    for folder in sorted((d for d in OUT.rglob("*") if d.is_dir()), reverse=True):
        if not any(folder.iterdir()):
            folder.rmdir()
    if removed:
        print(f"{removed} variantes huérfanas eliminadas")

    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
    print(f"{len(sources)} imágenes, {created} variantes generadas, manifiesto: {MANIFEST.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
