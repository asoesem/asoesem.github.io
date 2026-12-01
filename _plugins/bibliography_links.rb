# Bibliografías: enlaces y sección plegable.
#
# jekyll-scholar escribe las URLs de las referencias como texto plano. Este
# plugin, solo dentro de <ol class="bibliography">:
#   - convierte cada URL en un enlace, mostrando la URL completa (formato APA);
#   - envuelve la lista en un <details> plegable ("Ver las N referencias").
#     js/common.js la abre al seguir una cita del texto y al imprimir.
# El feed RSS no se modifica.
module BibliographyLinks
  BIBLIOGRAPHY = %r{<ol class="bibliography">.*?</ol>}m
  URL = %r{https?://[^\s<>"]+}
  TRAILING = /[.,;:)\]]+\z/

  def self.linkify(text)
    text.gsub(URL) do |match|
      trailing = match[TRAILING] || ""
      url = match.delete_suffix(trailing)
      %(<a class="bibliography__link" href="#{url}">#{url}</a>#{trailing})
    end
  end

  def self.rewrite(doc)
    return unless doc.output.is_a?(String) && doc.output.include?('<ol class="bibliography">')

    doc.output = doc.output.gsub(BIBLIOGRAPHY) do |list|
      # Only text between tags; never touch attributes or existing links.
      list = list.gsub(/>([^<]+)</) { ">#{linkify(Regexp.last_match(1))}<" }
      count = list.scan(/<li\b/).size
      label = count == 1 ? "Ver la referencia" : "Ver las #{count} referencias"
      %(<details class="post-references"><summary class="post-references__toggle">#{label}</summary>#{list}</details>)
    end
  end
end

Jekyll::Hooks.register [:pages, :documents], :post_render do |doc|
  BibliographyLinks.rewrite(doc)
end
