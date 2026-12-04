# Open Badges 2.0 «hosted» (_docs/insignias.md, issue #83): genera, a partir
# de _data/insignias.yml, los archivos JSON públicos que identifican al emisor
# y a cada insignia, con direcciones absolutas (site.url):
#   /insignias/emisor.json   el perfil del emisor (Issuer)
#   /insignias/<id>.json     la definición de cada insignia (BadgeClass), con su
#                            imagen PNG, su criterio (/insignias/#<id> y el
#                            texto) y sus etiquetas
# Las aserciones de cada insignia otorgada (/insignias/otorgadas/<id>.json)
# las genera el #84. https://www.imsglobal.org/sites/default/files/Badges/OBv2p0Final/index.html
require "json"

module OpenBadges
  CONTEXTO = "https://w3id.org/openbadges/v2".freeze

  def self.absoluta(site, ruta)
    return ruta if ruta.to_s.start_with?("http")
    "#{site.config["url"]}#{site.config["baseurl"]}#{ruta}"
  end

  def self.emisor_id(site)
    absoluta(site, "/insignias/emisor.json")
  end

  def self.badge_id(site, id)
    absoluta(site, "/insignias/#{id}.json")
  end

  # Un archivo JSON generado, fuera del mapa del sitio.
  def self.archivo(site, ruta, datos)
    pagina = Jekyll::PageWithoutAFile.new(site, site.source, File.dirname(ruta), File.basename(ruta))
    pagina.content = JSON.pretty_generate(datos) + "\n"
    pagina.data["layout"] = nil
    pagina.data["sitemap"] = false
    pagina
  end

  class Generador < Jekyll::Generator
    safe true
    priority :low

    def generate(site)
      datos = site.data["insignias"] || {}
      emisor = datos["emisor"] || {}
      return if emisor.empty?

      perfil = {
        "@context" => CONTEXTO, "type" => "Issuer", "id" => OpenBadges.emisor_id(site),
        "name" => emisor["nombre"], "url" => emisor["url"], "description" => emisor["descripcion"],
        "image" => OpenBadges.absoluta(site, emisor["imagen"])
      }
      if emisor["correo"].to_s.empty?
        Jekyll.logger.warn "Open Badges:", "falta el correo del emisor (emisor.correo en _data/insignias.yml)"
      else
        perfil["email"] = emisor["correo"]
      end
      site.pages << OpenBadges.archivo(site, "/insignias/emisor.json", perfil.compact)

      Array(datos["insignias"]).each do |b|
        imagen = "/images/insignias/#{b["id"]}.png"
        Jekyll.logger.warn "Open Badges:", "falta #{imagen}" unless File.exist?(File.join(site.source, imagen))
        clase = {
          "@context" => CONTEXTO, "type" => "BadgeClass", "id" => OpenBadges.badge_id(site, b["id"]),
          "name" => b["nombre"], "description" => b["descripcion"],
          "image" => OpenBadges.absoluta(site, imagen),
          "criteria" => { "id" => OpenBadges.absoluta(site, "/insignias/##{b["id"]}"), "narrative" => b["criterio"] },
          "issuer" => OpenBadges.emisor_id(site),
          "tags" => Array(b["etiquetas"])
        }
        site.pages << OpenBadges.archivo(site, "/insignias/#{b["id"]}.json", clase)
      end
    end
  end
end
