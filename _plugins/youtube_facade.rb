# Reemplaza los videos de YouTube incrustados por una vista previa liviana.
#
# Un iframe de YouTube descarga unos 4 MB de JavaScript aunque el lector nunca
# reproduzca el video. Este plugin cambia cada <iframe> de youtube.com/embed
# (tanto el de `video_embed` en los layouts como los que van dentro del texto)
# por la miniatura del video y un botón de reproducción. Al hacer clic,
# js/common.js crea el iframe real con autoplay.
#
# Se aplica sobre el HTML final de cada página, así que cubre layouts,
# includes y contenido por igual. El feed RSS no se modifica.
module YoutubeFacade
  IFRAME = %r{<iframe\b[^>]*?\ssrc=(["'])(https?://(?:www\.)?youtube(?:-nocookie)?\.com/embed/([A-Za-z0-9_-]{11})[^"']*)\1[^>]*>\s*</iframe>}im
  TITLE_ATTR = /\stitle=(["'])(.*?)\1/im

  PLAY_ICON = '<svg viewBox="0 0 68 48" width="68" height="48" aria-hidden="true" focusable="false">' \
              '<path d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.3 34 .3 34 .3s-21.2 0-26.5 1.4a8.5 8.5 0 0 0-6 6C.1 13 .1 24 .1 24s0 11 1.4 16.3a8.5 8.5 0 0 0 6 6C12.8 47.7 34 47.7 34 47.7s21.2 0 26.5-1.4a8.5 8.5 0 0 0 6-6C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3z" fill="#f00"/>' \
              '<path d="M45 24 27 14v20z" fill="#fff"/></svg>'

  def self.escape(text)
    text.to_s.gsub("&", "&amp;").gsub('"', "&quot;").gsub("<", "&lt;").gsub(">", "&gt;")
  end

  def self.rewrite(doc)
    return unless doc.output.is_a?(String) && doc.output.include?("youtube")
    return unless doc.output_ext == ".html"

    page_title = doc.data["title"].to_s
    doc.output = doc.output.gsub(IFRAME) do
      tag, src, id = Regexp.last_match[0], Regexp.last_match[2], Regexp.last_match[3]
      title = tag[TITLE_ATTR, 2] || page_title
      label = title.empty? ? "Reproducir video" : "Reproducir video: #{title}"
      # maxresdefault no existe para todos los videos: YouTube responde con una
      # imagen gris de 120 px (sin error), así que se detecta por su tamaño.
      thumb = "https://i.ytimg.com/vi_webp/#{id}/maxresdefault.webp"
      fallback = "https://i.ytimg.com/vi/#{id}/hqdefault.jpg"

      <<~HTML.strip
        <div class="video-facade" data-embed="#{escape(src)}" data-title="#{escape(title)}">
          <img class="video-facade__thumb no-lightense" src="#{thumb}" alt="" loading="lazy" decoding="async" onload="if(this.naturalWidth<=120){this.onload=null;this.src='#{fallback}'}" onerror="this.onerror=null;this.src='#{fallback}'">
          <button type="button" class="video-facade__play" aria-label="#{escape(label)}">#{PLAY_ICON}</button>
        </div>
      HTML
    end
  end
end

Jekyll::Hooks.register [:pages, :documents], :post_render do |doc|
  YoutubeFacade.rewrite(doc)
end
