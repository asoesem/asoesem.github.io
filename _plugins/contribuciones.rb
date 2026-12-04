# Valida el registro de contribuciones (_data/contribuciones.yml, issue #77) al
# construir el sitio y completa el periodo de cada entrada (site.data, para las
# plantillas y el cálculo de insignias, #80). No detiene el build: avisa.
#   - la persona debe existir en _authors/ (username);
#   - la página debe existir (una página, un artículo o un área generada);
#   - el nivel debe ser 1 a 4, la fecha válida y el periodo coherente;
#   - no puede haber dos entradas de la misma persona, página, nivel y periodo.
require "date"
require "set"

module Contribuciones
  def self.periodo(fecha)
    "#{fecha.year}-#{%w[I II III][(fecha.month - 1) / 4]}"
  end

  class Generator < Jekyll::Generator
    safe true
    priority :lowest # después de los generadores que crean páginas (áreas, temas)

    def generate(site)
      lista = Array((site.data["contribuciones"] || {})["contribuciones"])
      return if lista.empty?
      personas = site.collections["authors"].docs.map { |d| d.data["username"] }.compact
      # Las páginas de _pages/ son una colección (pages), como los artículos.
      urls = (site.pages + site.collections.values.flat_map(&:docs)).map { |p| normalizar(p.url) }.to_set
      vistas = {}
      lista.each_with_index do |c, i|
        donde = "contribución #{i + 1} (#{c["persona"]}, #{c["pagina"]})"
        avisar(donde, "persona «#{c["persona"]}» no está en _authors/") unless personas.include?(c["persona"])
        ruta = normalizar(c["pagina"].to_s.split("#").first.to_s)
        avisar(donde, "la página #{c["pagina"]} no existe") unless urls.include?(ruta)
        avisar(donde, "nivel #{c["nivel"].inspect} inválido (1 a 4)") unless (1..4).include?(c["nivel"])
        avisar(donde, "falta el resumen") if c["resumen"].to_s.strip.empty?
        fecha = leer_fecha(c["fecha"])
        unless fecha
          avisar(donde, "fecha #{c["fecha"].inspect} inválida (AAAA-MM-DD)")
          next
        end
        calculado = Contribuciones.periodo(fecha)
        avisar(donde, "periodo #{c["periodo"]} no coincide con la fecha (#{calculado})") if c["periodo"] && c["periodo"] != calculado
        c["periodo"] = calculado
        c["integrada"] = true if c["integrada"].nil?
        clave = [c["persona"], ruta, c["nivel"], calculado]
        avisar(donde, "repite persona, página, nivel y periodo con la contribución #{vistas[clave]}: se cuentan como una") if vistas[clave]
        vistas[clave] ||= i + 1
      end
    end

    private

    def normalizar(url)
      u = url.to_s.sub(%r{^https?://[^/]+}, "").sub(/index\.html$/, "")
      u.sub(/\.html$/, "")
    end

    def leer_fecha(v)
      return v if v.is_a?(Date)
      Date.strptime(v.to_s, "%Y-%m-%d")
    rescue ArgumentError
      nil
    end

    def avisar(donde, msg)
      Jekyll.logger.warn "Contribuciones:", "#{donde}: #{msg}"
    end
  end
end
