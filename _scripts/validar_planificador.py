#!/usr/bin/env python3
"""Valida los datos del Planificador (recursos/planificador/curriculumdb.json).

Uso:
    python3 _scripts/validar_planificador.py [ruta/al/curriculumdb.json]

Revisa que los datos tengan la forma que espera recursos/planificador/app.js:
- cada curso del catálogo tiene código, nombre, créditos, categorías, nivel,
  disponibilidad con `quarters` (1-3) o `semesters` (1-2) y cátedra (null si no
  se sabe); `"orientaciones": false` marca los cursos sin orientaciones académicas;
- los cursos de los planes, los prerrequisitos, las electivas y las reglas de
  las credenciales nombran cursos, bloques, categorías y credenciales que existen;
- un curso de una electiva por categorías tiene alguna de esas categorías (si no,
  el Planificador nunca cuenta sus créditos);
- los prerrequisitos no forman ciclos;
- `matricula` tiene un enlace https al formulario de autorización y fechas
  { anio, cuatrimestre, inicio, fin } válidas (AAAA-MM-DD, inicio <= fin), sin repetir periodos.

Termina con código 1 si hay errores; las advertencias no lo hacen fallar.
"""
import datetime
import json
import sys
from pathlib import Path

RUTA = Path(__file__).resolve().parent.parent / "recursos" / "planificador" / "curriculumdb.json"
CAMPOS = {"code", "name", "credits", "categories", "level", "availability", "chair", "requiresAuth", "orientaciones"}
NIVELES = {"Introductorio", "Intermedio", "Avanzado"}

errores, avisos = [], []


def validar_catalogo(catalogo):
    for clave, curso in catalogo.items():
        if not isinstance(curso, dict):
            errores.append(f"catálogo: «{clave}» no es un curso ({curso!r})")
            continue
        donde = f"curso {clave}"
        if curso.get("code") != clave:
            errores.append(f"{donde}: `code` es {curso.get('code')!r}, distinto de su clave")
        extra = set(curso) - CAMPOS
        if extra:
            errores.append(f"{donde}: campos desconocidos {sorted(extra)}")
        if not isinstance(curso.get("name"), str) or not curso["name"].strip():
            errores.append(f"{donde}: sin `name`")
        if not isinstance(curso.get("credits"), int) or curso["credits"] < 0:
            errores.append(f"{donde}: `credits` debe ser un entero ≥ 0")
        cats = curso.get("categories")
        if not isinstance(cats, list) or not cats or not all(isinstance(c, str) for c in cats):
            errores.append(f"{donde}: `categories` debe ser una lista de textos")
        if curso.get("level") not in NIVELES:
            errores.append(f"{donde}: `level` {curso.get('level')!r} no es uno de {sorted(NIVELES)}")
        disp = curso.get("availability")
        if not isinstance(disp, dict) or not ({"quarters", "semesters"} & set(disp)):
            errores.append(f"{donde}: `availability` debe ser {{\"quarters\": [...]}} o {{\"semesters\": [...]}}, no {disp!r}")
        else:
            for tipo, maximo in (("quarters", 3), ("semesters", 2)):
                if tipo in disp:
                    p = disp[tipo]
                    if not isinstance(p, list) or not p or any(not isinstance(x, int) or not 1 <= x <= maximo for x in p):
                        errores.append(f"{donde}: `availability.{tipo}` debe tener números del 1 al {maximo}")
            if set(disp) - {"quarters", "semesters"}:
                errores.append(f"{donde}: `availability` con claves desconocidas {sorted(set(disp) - {'quarters', 'semesters'})}")
        # "chair": null indica a propósito que no se sabe (por ejemplo, el TFG no tiene orientaciones).
        if "chair" not in curso:
            avisos.append(f"{donde} ({curso.get('name')}): sin cátedra (`chair`); usa null si no se sabe")
        elif curso["chair"] is not None and (not isinstance(curso["chair"], str) or not curso["chair"].strip()):
            errores.append(f"{donde}: `chair` debe ser un texto o null")
        if "orientaciones" in curso and curso["orientaciones"] is not False:
            errores.append(f"{donde}: `orientaciones` solo puede ser false (el curso no tiene orientaciones académicas)")
        if "requiresAuth" in curso and not isinstance(curso["requiresAuth"], bool):
            errores.append(f"{donde}: `requiresAuth` debe ser true o false")


def validar_requisito(req, donde, catalogo, bloques):
    tipo = req.get("type") if isinstance(req, dict) else None
    if tipo == "none":
        return []
    if tipo == "courses":
        for c in req.get("courses", []):
            if c not in catalogo:
                errores.append(f"{donde}: prerrequisito {c} no está en el catálogo")
        if not req.get("courses"):
            errores.append(f"{donde}: prerrequisito de cursos sin cursos")
        return list(req.get("courses", []))
    if tipo == "blocks":
        cursos = []
        for b in req.get("blocks", []):
            if b not in bloques:
                errores.append(f"{donde}: el bloque prerrequisito {b} no existe en el plan")
            else:
                cursos += bloques[b]
        return cursos
    errores.append(f"{donde}: prerrequisito con tipo desconocido {tipo!r}")
    return []


def validar_plan(plan, catalogo):
    pid = plan.get("id")
    bloques = {}
    for b in plan.get("blocks", []):
        if b["id"] in bloques:
            errores.append(f"plan {pid}: bloque {b['id']} repetido")
        bloques[b["id"]] = [c["courseCode"] for c in b.get("courses", [])]

    grafo, vistos = {}, set()
    for b in plan.get("blocks", []):
        for entrada in b.get("courses", []):
            codigo = entrada.get("courseCode")
            donde = f"plan {pid}, bloque {b['id']}, curso {codigo}"
            if codigo not in catalogo:
                errores.append(f"{donde}: no está en el catálogo")
            if codigo in vistos:
                errores.append(f"{donde}: aparece dos veces en el plan")
            vistos.add(codigo)
            grafo[codigo] = validar_requisito(entrada.get("prerequisites"), donde, catalogo, bloques)
        for e in b.get("electives", []):
            donde = f"plan {pid}, bloque {b['id']}, electiva «{e.get('name')}»"
            if not isinstance(e.get("creditsRequired"), int):
                errores.append(f"{donde}: `creditsRequired` debe ser un entero")
            reqs = e.get("categoryRequirements", []) + e.get("courseRequirements", [])
            if not reqs:
                errores.append(f"{donde}: sin `categoryRequirements` ni `courseRequirements`")
            for r in e.get("categoryRequirements", []):
                for c in r.get("availableCourses", []):
                    if c not in catalogo:
                        errores.append(f"{donde}: {c} no está en el catálogo")
                    elif not set(catalogo[c].get("categories", [])) & set(r.get("categories", [])):
                        errores.append(
                            f"{donde}: {c} ({catalogo[c]['name']}) no tiene ninguna de las categorías "
                            f"{r.get('categories')}, así que sus créditos nunca cuentan"
                        )
            for r in e.get("courseRequirements", []):
                for c in r.get("availableCourses", []):
                    if c not in catalogo:
                        errores.append(f"{donde}: {c} no está en el catálogo")

    # Ciclos en los prerrequisitos
    estado = {}

    def visitar(c, camino):
        if estado.get(c) == 1:
            errores.append(f"plan {pid}: ciclo de prerrequisitos {' → '.join(camino + [c])}")
            return
        if estado.get(c) == 2:
            return
        estado[c] = 1
        for r in grafo.get(c, []):
            visitar(r, camino + [c])
        estado[c] = 2

    for c in grafo:
        visitar(c, [])


def validar_credenciales(credenciales, catalogo):
    categorias = {cat for c in catalogo.values() if isinstance(c, dict) for cat in c.get("categories", [])}

    def condicion(cond, donde):
        tipo, op = cond.get("type"), cond.get("operator")
        if tipo == "and":
            for c in cond.get("conditions", []):
                condicion(c, donde)
        elif tipo == "courses" and op == "all":
            for c in cond.get("courses", []):
                if c not in catalogo:
                    errores.append(f"{donde}: {c} no está en el catálogo")
        elif tipo == "courses" and op == "credits":
            for c in cond.get("availableCourses", []):
                if c not in catalogo:
                    errores.append(f"{donde}: {c} no está en el catálogo")
        elif tipo == "categories" and op == "credits":
            for cat in cond.get("categories", []):
                if cat not in categorias:
                    errores.append(f"{donde}: ningún curso tiene la categoría «{cat}»")
        elif tipo == "credentials" and op == "all":
            for c in cond.get("credentials", []):
                if c not in credenciales:
                    errores.append(f"{donde}: la credencial {c} no existe")
        else:
            errores.append(f"{donde}: condición desconocida type={tipo!r} operator={op!r}")

    for clave, cred in credenciales.items():
        for campo in ("nivel", "descripcion"):
            if campo in cred and (not isinstance(cred[campo], str) or not cred[campo].strip()):
                errores.append(f"credencial {clave}: `{campo}` debe ser un texto")
        if cred.get("name") != clave:
            errores.append(f"credencial {clave}: `name` es {cred.get('name')!r}")
        condicion(cred.get("rules", {}), f"credencial {clave}")


def validar_matricula(m):
    if m is None:
        avisos.append("sin `matricula`: no se mostrarán fechas ni el formulario de autorización")
        return
    url = m.get("formularioAutorizacion")
    if not isinstance(url, str) or not url.startswith("https://"):
        errores.append(f"matricula: `formularioAutorizacion` debe ser un enlace https, no {url!r}")
    vistos = set()
    for f in m.get("fechas", []):
        donde = f"matricula, fechas {f.get('anio')}-{f.get('cuatrimestre')}"
        if not isinstance(f.get("anio"), int) or f.get("cuatrimestre") not in (1, 2, 3):
            errores.append(f"{donde}: `anio` debe ser un entero y `cuatrimestre` 1, 2 o 3")
            continue
        clave = (f["anio"], f["cuatrimestre"])
        if clave in vistos:
            errores.append(f"{donde}: periodo repetido")
        vistos.add(clave)
        try:
            inicio = datetime.date.fromisoformat(f.get("inicio", ""))
            fin = datetime.date.fromisoformat(f.get("fin", ""))
        except (TypeError, ValueError):
            errores.append(f"{donde}: `inicio` y `fin` deben ser fechas AAAA-MM-DD")
            continue
        if inicio > fin:
            errores.append(f"{donde}: `inicio` es después de `fin`")
        if abs(inicio.year - f["anio"]) > 1:
            avisos.append(f"{donde}: la fecha de inicio ({inicio}) parece de otro año")


def main():
    ruta = Path(sys.argv[1]) if len(sys.argv) > 1 else RUTA
    try:
        datos = json.loads(ruta.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as e:
        print(f"No se pudo leer {ruta}: {e}")
        return 1
    catalogo = datos.get("courseCatalog", {})
    validar_catalogo(catalogo)
    cursos = {k: v for k, v in catalogo.items() if isinstance(v, dict)}
    ids = [p.get("id") for p in datos.get("programs", [])]
    for p in datos.get("programs", []):
        if "vence" in p and not isinstance(p["vence"], int):
            errores.append(f"plan {p.get('id')}: `vence` debe ser un año (entero)")
    if len(ids) != len(set(ids)):
        errores.append(f"planes con `id` repetido: {ids}")
    for plan in datos.get("programs", []):
        validar_plan(plan, cursos)
    validar_credenciales(datos.get("credentials", {}), cursos)
    validar_matricula(datos.get("matricula"))

    for a in avisos:
        print(f"Aviso: {a}")
    for e in errores:
        print(f"Error: {e}")
    print(f"{len(cursos)} cursos, {len(ids)} planes, {len(datos.get('credentials', {}))} credenciales: "
          f"{len(errores)} errores, {len(avisos)} avisos.")
    return 1 if errores else 0


if __name__ == "__main__":
    sys.exit(main())
