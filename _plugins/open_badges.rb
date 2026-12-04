# Open Badges 2.0 «hosted» (_docs/insignias.md, issue #83): genera, a partir
# de _data/insignias.yml, los archivos JSON públicos que identifican al emisor
# y a cada insignia, con direcciones absolutas (site.url):
#   /insignias/emisor.json   el perfil del emisor (Issuer)
#   /insignias/<id>.json     la definición de cada insignia (BadgeClass), con su
#                            imagen PNG, su criterio (/insignias/#<id> y el
#                            texto) y sus etiquetas
#   /insignias/otorgadas/<uuid>.json   la aserción (Assertion) de cada insignia
#                            otorgada (_data/otorgadas.yml, #84): el receptor
#                            cifrado, la fecha, la evidencia y, si se revocó,
#                            revoked y revocationReason
#   /insignias/verificar/<uuid>/   su página de verificación, para personas
#                            (_includes/insignia-verificacion.html)
#   /insignias/otorgadas/<uuid>.png   la imagen «horneada» (#85): el PNG de la
#                            insignia con la aserción en un bloque iTXt
#                            «openbadges», para importarla en una mochila
#                            desde la imagen; se escribe al final del build
# https://www.imsglobal.org/sites/default/files/Badges/OBv2p0Final/index.html
require "json"
require "zlib"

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

  # Las aserciones se generan cuando ya corrieron todos los generadores
  # (antes de dibujar el sitio), porque su evidencia sale del progreso que
  # calcula _plugins/insignias.rb.
  Jekyll::Hooks.register :site, :pre_render do |site|
    Aserciones.new.generar(site, site.data["insignias"] || {})
  end

  class Aserciones
    def generar(site, datos)
      catalogo = Array(datos["insignias"]).to_h { |b| [b["id"], b] }
      personas = site.collections["authors"].docs.to_h { |d| [d.data["username"], d] }
      progreso = site.data["progreso"] || {}
      Array((site.data["otorgadas"] || {})["otorgadas"]).each do |o|
        b = catalogo[o["insignia"]]
        p = personas[o["persona"]]
        unless b && p && o["id"] && o["receptor"] && o["sal"]
          Jekyll.logger.warn "Open Badges:", "insignia otorgada incompleta o con persona o insignia inexistente: #{o.inspect}"
          next
        end
        evidencia = evidencia_de(site, o, b, p, progreso)
        fecha = o["fecha"].to_s[0, 10]
        aserto = {
          "@context" => CONTEXTO, "type" => "Assertion",
          "id" => OpenBadges.absoluta(site, "/insignias/otorgadas/#{o["id"]}.json"),
          "recipient" => { "type" => "email", "hashed" => true, "salt" => o["sal"], "identity" => o["receptor"] },
          "badge" => OpenBadges.badge_id(site, b["id"]),
          "issuedOn" => "#{fecha}T12:00:00-06:00",
          "verification" => { "type" => "hosted" },
          "evidence" => evidencia.map { |e| { "id" => e["url"], "name" => e["titulo"], "narrative" => e["narrativa"] }.compact }
        }
        if o["revocada"]
          aserto["revoked"] = true
          aserto["revocationReason"] = o["revocada"].to_s
        end
        site.pages << OpenBadges.archivo(site, "/insignias/otorgadas/#{o["id"]}.json", aserto)
        (site.data["insignias_horneadas"] ||= []) << { "id" => o["id"], "insignia" => b["id"], "aserto" => aserto }

        pagina = Jekyll::PageWithoutAFile.new(site, site.source, "insignias/verificar/#{o["id"]}", "index.html")
        pagina.content = "{% include insignia-verificacion.html %}"
        pagina.data.merge!(
          "layout" => "default", "title" => "#{b["nombre"]}: insignia de #{p.data["name"]}",
          "description" => "Verificación de la insignia «#{b["nombre"]}» que ASOESEM otorgó a #{p.data["name"]}.",
          "sitemap" => false, "reportar" => false, "estilos" => ["insignias/verificacion"],
          "otorgada" => o.merge("fecha" => fecha), "insignia" => b, "persona" => o["persona"],
          "aserto_url" => aserto["id"], "evidencia" => evidencia,
          "imagen_horneada" => "/insignias/otorgadas/#{o["id"]}.png"
        )
        site.pages << pagina
      end
    end

    private

    # La evidencia: las contribuciones que justificaron la insignia (la misma
    # lista del perfil, hasta la fecha en que se otorgó); para la de comité, el
    # perfil de la persona con su historial.
    def evidencia_de(site, o, b, persona, progreso)
      estado = ((progreso[o["persona"]] || {})["insignias"] || {})[b["id"]] || {}
      lista = estado["evidencia"]
      # Una insignia revocada no está entre las otorgadas del progreso: su
      # evidencia son las contribuciones de ese nivel hasta la fecha en que se otorgó.
      if lista.nil? && estado["contribuciones"]
        hasta = o["fecha"].to_s[0, 10]
        lista = estado["contribuciones"].select { |c| c["fecha"].to_s[0, 10] <= hasta }
      end
      if lista.nil? || lista.empty? || b["tipo"] == "trayectoria"
        return [{ "url" => OpenBadges.absoluta(site, persona.url), "titulo" => "Perfil de #{persona.data["name"]} en ASOESEM",
                  "narrativa" => "Historial de contribuciones aprobadas." }]
      end
      lista.map do |c|
        { "url" => OpenBadges.absoluta(site, c["url"].to_s), "titulo" => c["titulo"], "narrativa" => c["resumen"],
          "fecha" => c["fecha"] }
      end
    end
  end

  # Hornea una imagen PNG (Open Badges 2.0, «Baking»): inserta antes del bloque
  # IEND un bloque iTXt con la clave «openbadges» y la aserción en JSON.
  def self.hornear(png, texto)
    iend = png.rindex("IEND".b) - 4
    datos = "openbadges".b + "\x00\x00\x00\x00\x00".b + texto.dup.force_encoding("BINARY")
    tipo = "iTXt".b
    bloque = [datos.bytesize].pack("N") + tipo + datos + [Zlib.crc32(tipo + datos)].pack("N")
    png.byteslice(0, iend) + bloque + png.byteslice(iend..)
  end

  # Las imágenes horneadas se escriben al final, en la carpeta del sitio
  # generado: son binarias y no pasan por Liquid ni por las páginas.
  Jekyll::Hooks.register :site, :post_write do |site|
    Array(site.data["insignias_horneadas"]).each do |h|
      original = File.join(site.source, "images", "insignias", "#{h["insignia"]}.png")
      next unless File.exist?(original)
      destino = File.join(site.dest, "insignias", "otorgadas", "#{h["id"]}.png")
      FileUtils.mkdir_p(File.dirname(destino))
      File.binwrite(destino, hornear(File.binread(original), JSON.generate(h["aserto"])))
    end
    site.data["insignias_horneadas"] = []
  end
end
