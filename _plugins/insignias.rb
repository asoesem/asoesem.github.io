# El progreso de cada persona hacia cada insignia (issue #80), a partir de las
# contribuciones aprobadas (_data/contribuciones.yml) y los criterios del
# catálogo (`requiere` en _data/insignias.yml). Solo calcula y avisa:
# otorgar una insignia sigue siendo una decisión del editor (#84).
#
# Reglas (_docs/insignias.md, «Cómo se cuentan las contribuciones»):
#   - solo cuentan las contribuciones integradas (integrada no es false);
#   - lo de una misma persona, página (sin #ancla), nivel y periodo cuenta una vez;
#   - con paginas_distintas, cuentan las páginas distintas de ese nivel;
#   - la insignia de trayectoria (comité) pide las insignias de `insignias`
#     (cumplidas u otorgadas), `otras` insignias más del catálogo, aportes en
#     `periodos` periodos distintos y, con `invitacion`, la invitación del
#     editor: el plugin dice que está lista para invitar, nunca que se cumple.
#
# Resultado, para las plantillas (perfiles, #81):
#   site.data["progreso"][username] = {
#     "contribuciones" => n, "periodos" => [...],
#     "insignias" => { id => { "cumple", "otorgada", "lista_invitacion",
#                              "cuenta", "requiere", "faltan", "texto",
#                              "contribuciones" (las que cuentan: título, url,
#                              fecha, nivel, resumen; operativas),
#                              "requisitos" ([{ texto, cumple }]; trayectoria) } } }
# También arma site.data["perfiles"] (páginas revisadas e historial de cada
# persona, para su perfil).
# Avisos en el build: quien cumple una insignia que no tiene otorgada (en
# _data/otorgadas.yml, #84) y quien está lista para el comité.
module Insignias
  class Progreso < Jekyll::Generator
    safe true
    priority :lowest

    def generate(site)
      catalogo = Array((site.data["insignias"] || {})["insignias"])
      lista = Array((site.data["contribuciones"] || {})["contribuciones"])
      otorgadas = Array((site.data["otorgadas"] || {})["otorgadas"]).reject { |o| o["revocada"] }
      progreso = {}
      @titulos = titulos(site)
      nombres = catalogo.to_h { |b| [b["id"], b["nombre"]] }

      unicas(lista).group_by { |c| c[:persona] }.each do |persona, cs|
        resultado = { "contribuciones" => cs.size, "periodos" => cs.map { |c| c[:periodo] }.uniq.sort, "insignias" => {} }
        otorgada = ->(id) { otorgadas.find { |o| o["persona"] == persona && o["insignia"] == id } }
        tiene = ->(id) { !otorgada.(id).nil? }

        catalogo.reject { |b| b["tipo"] == "trayectoria" }.each do |b|
          r = b["requiere"] || {}
          del_nivel = cs.select { |c| c[:nivel] == r["nivel"] }
          cuenta = r["paginas_distintas"] ? del_nivel.map { |c| c[:pagina] }.uniq.size : del_nivel.size
          cumple = cuenta >= r["cantidad"].to_i
          resultado["insignias"][b["id"]] = {
            "cumple" => cumple, "otorgada" => tiene.(b["id"]),
            "cuenta" => [cuenta, r["cantidad"].to_i].min, "requiere" => r["cantidad"].to_i,
            "faltan" => [r["cantidad"].to_i - cuenta, 0].max,
            "texto" => "#{[cuenta, r["cantidad"].to_i].min} de #{r["cantidad"]}",
            # Las contribuciones que cuentan (o ya justificaron) la insignia, más recientes primero.
            "contribuciones" => del_nivel.sort_by { |c| c[:fecha] }.reverse.map { |c| detalle(c) }
          }
          # La evidencia de una insignia otorgada: las contribuciones de ese
          # nivel aprobadas hasta la fecha en que se otorgó (no las posteriores),
          # para el perfil, la verificación y la aserción de Open Badges (#84).
          if (o = otorgada.(b["id"]))
            hasta = fecha_de(o["fecha"])
            resultado["insignias"][b["id"]]["evidencia"] =
              del_nivel.select { |c| hasta.nil? || c[:fecha] <= hasta }.sort_by { |c| c[:fecha] }.reverse.map { |c| detalle(c) }
          end
        end

        catalogo.select { |b| b["tipo"] == "trayectoria" }.each do |b|
          r = b["requiere"] || {}
          logrado = ->(id) { (resultado["insignias"][id] || {})["cumple"] || tiene.(id) }
          obligatorias = Array(r["insignias"])
          otras = resultado["insignias"].keys.reject { |id| obligatorias.include?(id) }.count { |id| logrado.(id) }
          condiciones = [obligatorias.all? { |id| logrado.(id) }, otras >= r["otras"].to_i, resultado["periodos"].size >= r["periodos"].to_i]
          listo = condiciones.all?
          requisitos = [
            { "texto" => "Tener la insignia #{obligatorias.map { |id| nombres[id] || id }.join(" y ")}", "cumple" => condiciones[0] },
            { "texto" => "Tener #{r["otras"].to_i == 1 ? "otra insignia" : "#{r["otras"]} insignias más"} del catálogo", "cumple" => condiciones[1] },
            { "texto" => "Contribuir en #{r["periodos"]} periodos distintos (lleva #{resultado["periodos"].size})", "cumple" => condiciones[2] }
          ]
          requisitos << { "texto" => "Aceptar la invitación del equipo editorial", "cumple" => tiene.(b["id"]) } if r["invitacion"]
          cumplidos = requisitos.count { |x| x["cumple"] }
          resultado["insignias"][b["id"]] = {
            "cumple" => listo && !r["invitacion"], "lista_invitacion" => listo && r["invitacion"] ? true : false,
            "otorgada" => tiene.(b["id"]), "cuenta" => cumplidos, "requiere" => requisitos.size,
            "texto" => "#{cumplidos} de #{requisitos.size} requisitos",
            "requisitos" => requisitos
          }
        end

        progreso[persona] = resultado
        avisar(persona, resultado, catalogo)
      end
      site.data["progreso"] = progreso
      site.data["perfiles"] = perfiles(site, lista)
      site.data["indice_personas"] = indice(site, progreso, otorgadas, catalogo)
    end

    private

    # El índice de personas (/autores/, #82), por grupos y ya ordenado:
    #   [{ "grupo" => "autores" | "comite" | "colaboradores", "titulo",
    #      "personas" => [{ "username", "articulos", "revisadas",
    #                       "contribuciones", "insignias" => [ids obtenidas] }] }]
    # Autores: quien publicó artículos (y el editor, primero), por artículos.
    # Comité: quien tiene la insignia de comité o `rol: comite`.
    # Colaboradores: los demás, por contribuciones y páginas revisadas.
    def indice(site, progreso, otorgadas, catalogo)
      articulos = site.posts.docs.group_by { |p| p.data["author"] }.transform_values(&:size)
      revisadas = site.data["perfiles"] || {}
      orden_catalogo = catalogo.map { |b| b["id"] }
      grupos = { "autores" => [], "comite" => [], "colaboradores" => [] }
      site.collections["authors"].docs.each do |d|
        u = d.data["username"]
        next unless u
        obtenidas = otorgadas.select { |o| o["persona"] == u }.map { |o| o["insignia"] }.uniq
        obtenidas.sort_by! { |id| orden_catalogo.index(id) || 99 }
        persona = {
          "username" => u, "nombre" => d.data["name"].to_s, "editor" => d.data["rol"] == "editor",
          "articulos" => articulos[u] || 0, "revisadas" => (revisadas[u] || {})["revisadas"].to_a.size,
          "contribuciones" => (progreso[u] || {})["contribuciones"] || 0, "insignias" => obtenidas
        }
        grupo = if persona["editor"] || persona["articulos"] > 0 then "autores"
                elsif obtenidas.include?("comite-revision") || d.data["rol"] == "comite" then "comite"
                else "colaboradores"
                end
        grupos[grupo] << persona
      end
      grupos["autores"].sort_by! { |p| [p["editor"] ? 0 : 1, -p["articulos"], p["nombre"]] }
      %w[comite colaboradores].each { |g| grupos[g].sort_by! { |p| [-p["contribuciones"], -p["revisadas"], p["nombre"]] } }
      titulos = { "autores" => "Autores", "comite" => "Comité de revisión", "colaboradores" => "Colaboradores" }
      grupos.reject { |_, ps| ps.empty? }.map { |g, ps| { "grupo" => g, "titulo" => titulos[g], "personas" => ps } }
    end

    # Lo que muestra el perfil de cada persona (#81), con los títulos de las
    # páginas ya resueltos:
    #   site.data["perfiles"][username] = {
    #     "revisadas" => [{ "titulo", "url", "imagen" }],  # de `revisores`
    #     "historial" => [{ "fecha", "periodo", "nivel", "nivel_nombre",
    #                       "titulo", "url", "imagen", "resumen" }] } # más recientes primero
    def perfiles(site, lista)
      docs = (site.pages + site.collections.values.flat_map(&:docs))
      titulos = docs.each_with_object({}) { |d, h| h[d.url.sub(/index\.html$/, "")] = d.data["title"] }
      imagenes = docs.each_with_object({}) { |d, h| h[d.url.sub(/index\.html$/, "")] = imagen(d) }
      niveles = Array((site.data["insignias"] || {})["niveles"]).to_h { |n| [n["nivel"], n["nombre"]] }
      resultado = Hash.new { |h, k| h[k] = { "revisadas" => [], "historial" => [] } }
      docs.each do |d|
        Array(d.data["revisores"]).each do |r|
          resultado[r]["revisadas"] << { "titulo" => d.data["title"], "url" => d.url, "imagen" => imagen(d) }
        end
      end
      lista.each do |c|
        next if c["integrada"] == false
        fecha = c["fecha"].is_a?(Date) ? c["fecha"] : (Date.strptime(c["fecha"].to_s, "%Y-%m-%d") rescue nil)
        next unless fecha && c["persona"]
        ruta = c["pagina"].to_s.split("#").first.to_s
        resultado[c["persona"]]["historial"] << {
          "fecha" => fecha, "periodo" => Contribuciones.periodo(fecha), "nivel" => c["nivel"],
          "nivel_nombre" => niveles[c["nivel"]], "titulo" => titulos[ruta] || ruta, "url" => c["pagina"].to_s,
          "imagen" => imagenes[ruta],
          "resumen" => c["resumen"]
        }
      end
      resultado.each_value do |p|
        p["revisadas"].sort_by! { |x| x["titulo"].to_s }
        p["historial"].sort_by! { |x| x["fecha"] }.reverse!
      end
      resultado.to_h
    end

    # Una contribución por persona, página (sin ancla), nivel y periodo (se
    # queda la primera); solo las integradas y con fecha válida.
    def unicas(lista)
      lista.filter_map do |c|
        next if c["integrada"] == false
        fecha = c["fecha"].is_a?(Date) ? c["fecha"] : (Date.strptime(c["fecha"].to_s, "%Y-%m-%d") rescue nil)
        next unless fecha && c["persona"] && c["nivel"]
        { persona: c["persona"], pagina: c["pagina"].to_s.split("#").first.to_s, nivel: c["nivel"],
          periodo: Contribuciones.periodo(fecha), fecha: fecha, url: c["pagina"].to_s, resumen: c["resumen"] }
      end.uniq { |c| c.values_at(:persona, :pagina, :nivel, :periodo) }
    end

    # La miniatura de una página: su portada (`image`); las áreas de LaTeX,
    # que no tienen, la imagen de LaTeX que usa la búsqueda (search.json).
    def imagen(doc)
      doc.data["image"] || (doc.url.start_with?("/latex/") ? "/images/42.jpg" : nil)
    end

    def fecha_de(v)
      return v if v.is_a?(Date)
      Date.strptime(v.to_s[0, 10], "%Y-%m-%d")
    rescue ArgumentError
      nil
    end

    # Los títulos de todas las páginas, por su ruta.
    def titulos(site)
      (site.pages + site.collections.values.flat_map(&:docs)).each_with_object({}) do |d, h|
        h[d.url.sub(/index\.html$/, "")] = d.data["title"]
      end
    end

    def detalle(c)
      { "titulo" => @titulos[c[:pagina]] || c[:pagina], "url" => c[:url], "fecha" => c[:fecha],
        "nivel" => c[:nivel], "resumen" => c[:resumen] }
    end

    def avisar(persona, resultado, catalogo)
      resultado["insignias"].each do |id, p|
        nombre = (catalogo.find { |b| b["id"] == id } || {})["nombre"] || id
        if p["cumple"] && !p["otorgada"]
          Jekyll.logger.warn "Insignias:", "#{persona} ya cumple «#{nombre}» y no la tiene otorgada"
        elsif p["lista_invitacion"] && !p["otorgada"]
          Jekyll.logger.warn "Insignias:", "#{persona} cumple los requisitos de «#{nombre}»: puedes invitarla al comité"
        end
      end
    end
  end
end
