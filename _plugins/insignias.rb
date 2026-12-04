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
        tiene = ->(id) { otorgadas.any? { |o| o["persona"] == persona && o["insignia"] == id } }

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
    end

    private

    # Lo que muestra el perfil de cada persona (#81), con los títulos de las
    # páginas ya resueltos:
    #   site.data["perfiles"][username] = {
    #     "revisadas" => [{ "titulo", "url" }],          # de `revisores`
    #     "historial" => [{ "fecha", "periodo", "nivel", "nivel_nombre",
    #                       "titulo", "url", "resumen" }] } # más recientes primero
    def perfiles(site, lista)
      docs = (site.pages + site.collections.values.flat_map(&:docs))
      titulos = docs.each_with_object({}) { |d, h| h[d.url.sub(/index\.html$/, "")] = d.data["title"] }
      niveles = Array((site.data["insignias"] || {})["niveles"]).to_h { |n| [n["nivel"], n["nombre"]] }
      resultado = Hash.new { |h, k| h[k] = { "revisadas" => [], "historial" => [] } }
      docs.each do |d|
        Array(d.data["revisores"]).each do |r|
          resultado[r]["revisadas"] << { "titulo" => d.data["title"], "url" => d.url }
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
