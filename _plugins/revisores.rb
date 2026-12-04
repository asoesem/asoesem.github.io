# Avisa al construir el sitio si un artículo o una página nombra en
# `revisores` a alguien que no está en _authors/ (issue #79). La firma
# («Revisado por», _includes/revisores.html) omite a quien no existe.
module Revisores
  class Generator < Jekyll::Generator
    safe true
    priority :lowest

    def generate(site)
      personas = site.collections["authors"].docs.map { |d| d.data["username"] }.compact
      (site.pages + site.collections.values.flat_map(&:docs)).each do |doc|
        revisores = doc.data["revisores"]
        next if revisores.nil?
        unless revisores.is_a?(Array)
          Jekyll.logger.warn "Revisores:", "#{doc.url}: `revisores` debe ser una lista de usernames"
          next
        end
        (revisores - personas).each do |r|
          Jekyll.logger.warn "Revisores:", "#{doc.url}: «#{r}» no está en _authors/"
        end
      end
    end
  end
end
