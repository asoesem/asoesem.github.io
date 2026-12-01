# Optimiza las imágenes que aparecen dentro del contenido de artículos y páginas.
#
# Después de convertir el Markdown, reemplaza el src de cada <img> que apunta a
# una imagen de /images/ por su variante WebP más grande (máximo 1200 px, el doble de la columna de texto),
# generada por _scripts/optimize_images.py y registrada en _data/images.json.
#
# Se usa una sola variante (y no srcset) porque el zoom de imágenes (Lightense)
# amplía el mismo elemento; una variante pequeña se vería borrosa al ampliarla.
#
# Las imágenes sin variantes, las externas y las que ya tienen srcset no se
# modifican. Se conserva el fragmento (#wide) y el resto de los atributos.
module ResponsiveImages
  IMG_TAG = /<img\b[^>]*>/i
  SRC_ATTR = /\ssrc=(["'])(.*?)\1/i

  def self.rewrite(doc)
    images = doc.site.data["images"]
    return unless images.is_a?(Hash) && doc.content.include?("<img")

    site_url = doc.site.config["url"].to_s
    baseurl = doc.site.config["baseurl"].to_s

    doc.content = doc.content.gsub(IMG_TAG) do |tag|
      next tag if tag =~ /\ssrcset=/i

      match = tag.match(SRC_ATTR)
      next tag unless match

      original = match[2]
      path, fragment = original.split("#", 2)
      key = path.sub(/\A#{Regexp.escape(site_url)}/, "")
      key = key.sub(/\A#{Regexp.escape(baseurl)}/, "") unless baseurl.empty?
      key = "/#{key}" unless key.start_with?("/")

      entry = images[key]
      next tag unless entry

      src = baseurl + entry["large"] + (fragment ? "##{fragment}" : "")
      new_tag = tag.sub(SRC_ATTR) { " src=#{match[1]}#{src}#{match[1]}" }
      new_tag = new_tag.sub(/\s*\/?>\z/) { |close| " loading=\"lazy\"#{close}" } unless new_tag =~ /\sloading=/i
      new_tag = new_tag.sub(/\s*\/?>\z/) { |close| " decoding=\"async\"#{close}" } unless new_tag =~ /\sdecoding=/i
      new_tag
    end
  end
end

# Descarta del manifiesto las imágenes cuyo original cambió (o desapareció)
# desde la última vez que se corrió _scripts/optimize_images.py. Así nunca se
# sirve una variante desactualizada: se usa el original y se avisa en el build.
Jekyll::Hooks.register :site, :post_read do |site|
  images = site.data["images"]
  next unless images.is_a?(Hash)

  require "digest"
  stale = images.select do |path, entry|
    file = File.join(site.source, path)
    !File.file?(file) || Digest::SHA1.file(file).hexdigest != entry["sha1"]
  end
  stale.each_key { |path| images.delete(path) }
  unless stale.empty?
    Jekyll.logger.warn "Imágenes:", "#{stale.size} sin variantes actualizadas " \
      "(#{stale.keys.first(3).join(', ')}#{stale.size > 3 ? ', …' : ''}). " \
      "Corre python3 _scripts/optimize_images.py"
  end
end

Jekyll::Hooks.register [:pages, :documents], :post_convert do |doc|
  ResponsiveImages.rewrite(doc)
end
