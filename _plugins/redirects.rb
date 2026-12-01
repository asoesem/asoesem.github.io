# Redirecciones de direcciones antiguas.
#
# Redirects.page crea una página en la dirección `from` que lleva a `to`
# (layout "redirect": meta refresh y location.replace, fuera de sitemap.xml).
# La usan:
# - _plugins/recursos.rb, para el `redirect_from` de cada recurso;
# - este generador, para _data/redirects.yml (artículos retirados o
#   fusionados con otro), con entradas { from, to, title }.
module Redirects
  def self.page(site, from, to, title)
    path = from.sub(%r{\A/}, "")
    dir, name =
      if path.end_with?("/") || path.empty? then [path, "index.html"]
      elsif path.end_with?(".html") then [File.dirname(path), File.basename(path)]
      else [File.dirname(path), "#{File.basename(path)}.html"]
      end
    page = Jekyll::PageWithoutAFile.new(site, site.source, dir == "." ? "" : dir, name)
    page.data.merge!(
      "layout" => "redirect",
      "title" => title,
      "redirect_to" => to,
      "sitemap" => false
    )
    page
  end

  class Generator < Jekyll::Generator
    safe true
    priority :low

    def generate(site)
      Array(site.data["redirects"]).each do |r|
        site.pages << Redirects.page(site, r["from"].to_s, r["to"].to_s, r["title"])
      end
    end
  end
end
