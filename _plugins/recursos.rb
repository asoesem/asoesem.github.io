# Recursos (_data/recursos.yml).
#
# Los recursos viven en recursos/<nombre>/ como sitios independientes: Jekyll
# solo copia sus archivos (no tienen front matter). Este generador:
# - crea una página de redirección por cada dirección de `redirect_from`
#   hacia la `url` del recurso (Redirects.page, en _plugins/redirects.rb);
# - avisa si un recurso de recursos/ no tiene index.html o si alguno de sus
#   archivos HTML empieza con front matter (Jekyll lo procesaría).
module Recursos
  class Generator < Jekyll::Generator
    safe true
    priority :low

    def generate(site)
      Array(site.data["recursos"]).each do |recurso|
        url = recurso["url"].to_s
        check(site, url) if url.start_with?("/recursos/")
        Array(recurso["redirect_from"]).each do |old|
          site.pages << Redirects.page(site, old.to_s, url, recurso["title"])
        end
      end
    end

    private

    def check(site, url)
      dir = File.join(site.source, url)
      unless File.file?(File.join(dir, "index.html"))
        Jekyll.logger.warn "Recursos:", "#{url} no tiene index.html"
        return
      end
      Dir.glob(File.join(dir, "**", "*.html")).each do |file|
        next unless File.read(file, 3) == "---"
        Jekyll.logger.warn "Recursos:", "#{file.sub(site.source, '')} empieza con front matter; Jekyll lo procesará"
      end
    end
  end
end
