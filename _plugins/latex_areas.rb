# Páginas de las áreas de LaTeX.
#
# Genera /latex/<id>/ (layout "latex-area") por cada área publicada de
# _data/latex/areas.yml, con sus comandos: los de las categorías de `temas`,
# los de `incluir` y los nombrados en los `grupos` del área (subtemas, en su
# orden), o, sin grupos, en el orden de _data/latex/comandos.yml. Avisa si un
# nombre de `incluir` o de un grupo no existe en el área.
module LatexAreas
  class Generator < Jekyll::Generator
    safe true
    priority :low

    def generate(site)
      latex = site.data["latex"] || {}
      areas = latex["areas"] || []
      comandos = latex["comandos"] || []
      nombres = comandos.map { |c| c["nombre"] }

      areas.each do |area|
        next unless area["publicada"]
        temas = Array(area["temas"])
        # Los comandos nombrados en los grupos también son del área.
        incluir = Array(area["incluir"]) + Array(area["grupos"]).flat_map { |g| Array(g["comandos"]) }
        faltan = incluir - nombres
        unless faltan.empty?
          Jekyll.logger.warn "Áreas de LaTeX:", "#{area['id']}: no existen en comandos.yml: #{faltan.join(', ')}"
        end
        propios = comandos.select do |c|
          (Array(c["temas"]) & temas).any? || incluir.include?(c["nombre"])
        end
        grupos = agrupar(area, propios)

        page = Jekyll::PageWithoutAFile.new(site, site.source, "latex/#{area['id']}", "index.html")
        page.data.merge!(
          "layout" => "latex-area",
          "title" => area["nombre"],
          "seo_title" => area["titulo_seo"],
          "description" => area["descripcion"],
          "area" => area,
          "comandos" => propios,
          "grupos" => grupos,
          "author" => "edalorzo",
          "padre" => "latex",
          "math" => true,
          "estilos" => ["latex/componentes", "4-layouts/latex-area"]
        )
        site.pages << page
      end
    end

    private

    # [{ "nombre" => ..., "comandos" => [...] }]; los que no están en ningún
    # grupo, al final en «Otros» (o en un solo grupo sin nombre).
    def agrupar(area, propios)
      definidos = Array(area["grupos"])
      return [{ "nombre" => nil, "comandos" => propios }] if definidos.empty?

      por_nombre = propios.to_h { |c| [c["nombre"], c] }
      usados = []
      grupos = definidos.map do |g|
        faltan = Array(g["comandos"]).reject { |n| por_nombre.key?(n) }
        unless faltan.empty?
          Jekyll.logger.warn "Áreas de LaTeX:", "#{area['id']} / #{g['nombre']}: no están en el área: #{faltan.join(', ')}"
        end
        lista = Array(g["comandos"]).filter_map { |n| por_nombre[n] }
        usados.concat(lista)
        { "nombre" => g["nombre"], "comandos" => lista }
      end
      resto = propios - usados
      grupos << { "nombre" => "Otros", "comandos" => resto } unless resto.empty?
      grupos
    end
  end
end
