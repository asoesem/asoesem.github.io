# Páginas de temas.
#
# Genera una página estática por cada etiqueta usada en los artículos, en
# /temas/<etiqueta-sin-tildes>/ (p. ej. /temas/teoria-de-numeros/), con el
# layout "topic". El nombre y la descripción de cada tema vienen de
# _data/topics.yml.
#
# También agrega los filtros de Liquid:
#   {{ tag | topic_url }}   -> /temas/teoria-de-numeros/
#   {{ tag | topic_name }}  -> "Teoría de números" (o el name de topics.yml)
# y publica site.data["topic_urls"]: etiqueta (y alias antiguos) -> URL, que
# usa la página /tags/ para redirigir las direcciones viejas.
module Topics
  def self.slug(tag)
    Jekyll::Utils.slugify(tag.to_s, mode: "latin")
  end

  def self.url(site, tag)
    "#{site.config['baseurl']}/temas/#{slug(tag)}/"
  end

  def self.info(site, tag)
    topics = site.data["topics"].is_a?(Hash) ? site.data["topics"] : {}
    topics[tag.to_s] || {}
  end

  def self.name(site, tag)
    info(site, tag)["name"] || tag.to_s.sub(/\A./) { |c| c.upcase }
  end

  class Generator < Jekyll::Generator
    safe true
    priority :low

    def generate(site)
      urls = {}
      site.tags.each_key do |tag|
        info = Topics.info(site, tag)
        page = Jekyll::PageWithoutAFile.new(site, site.source, "temas/#{Topics.slug(tag)}", "index.html")
        page.data.merge!(
          "layout" => "topic",
          "title" => Topics.name(site, tag),
          "description" => info["description"],
          "topic" => tag
        )
        site.pages << page
        urls[tag] = Topics.url(site, tag)
        Array(info["aliases"]).each { |old| urls[old.to_s] = urls[tag] }
      end
      site.data["topic_urls"] = urls

      unknown = (site.data["topics"] || {}).keys - site.tags.keys
      Jekyll.logger.warn "Temas:", "en _data/topics.yml pero sin artículos: #{unknown.join(', ')}" unless unknown.empty?
    end
  end

  module Filters
    def topic_url(tag)
      Topics.url(@context.registers[:site], tag)
    end

    def topic_name(tag)
      Topics.name(@context.registers[:site], tag)
    end
  end
end

Liquid::Template.register_filter(Topics::Filters)
