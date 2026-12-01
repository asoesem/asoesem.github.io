#!/usr/bin/env python3
"""Genera versiones WebP optimizadas de las imágenes del sitio.

Para cada imagen JPEG/PNG en images/ crea variantes WebP en
images/optimized/ con anchos de 480, 960 y 1600 píxeles (nunca más anchas
que el original) y escribe el manifiesto _data/images.json, que usan
_includes/responsive-image.html y _plugins/responsive_images.rb.

Las imágenes originales nunca se modifican. El manifiesto guarda la huella
SHA-1 de cada original; si una imagen se agrega o se reemplaza sin correr
este script, el sitio usa el original (ver _plugins/responsive_images.rb).

Uso (requiere cwebp y sips, disponibles en macOS con MacPorts `webp`):

    python3 _scripts/optimize_images.py          # procesa imágenes nuevas o modificadas
    python3 _scripts/optimize_images.py --force  # regenera todas las variantes
"""

import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "images"
OUT = IMAGES / "optimized"
MANIFEST = ROOT / "_data" / "images.json"

WIDTHS = (480, 960, 1600)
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


def sha1(path):
    return hashlib.sha1(path.read_bytes()).hexdigest()


def main():
    force = "--force" in sys.argv
    previous = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    manifest = {}
    created = 0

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
