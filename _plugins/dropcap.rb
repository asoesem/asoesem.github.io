# Capitular al estilo de The Economist.
#
# En cada artículo marca el primer párrafo de texto con la clase
# "has-dropcap" (la primera letra se dibuja grande, ver _sass/4-layouts/_post.scss)
# y envuelve sus primeras palabras en <span class="lead-in"> (en versalitas).
#
# Solo considera párrafos de nivel superior (no dentro de listas, citas o
# tablas) que empiecen con letra y tengan al menos 60 caracteres, así que
# un artículo que empieza con un encabezado, una imagen o una fórmula usa
# el primer párrafo de texto que sigue. Se desactiva con `dropcap: false`.
module Dropcap
  PARAGRAPH = /^<p>(.*?)<\/p>/m
  STARTS_WITH_LETTER = /\A[¿¡«"“(]?[[:alpha:]]/
  MIN_LENGTH = 60

  # Primeras 2 a 4 palabras del texto inicial (antes de cualquier etiqueta,
  # fórmula o signo de puntuación que cierre la frase).
  def self.lead_in(html)
    text = html[/\A[^<\\$]*/]
    words = text.scan(/[^\s]+\s*/)
    taken = ""
    words.each_with_index do |word, i|
      break if i >= 4
      taken += word
      break if word =~ /[,.;:!?»”)]\s*\z/
      break if i >= 1 && taken.strip.length >= 14
    end
    taken = taken.rstrip
    return nil if taken.empty?
    # Una sola palabra seguida de un enlace, negrita o cursiva: incluirlo
    # (p. ej. "La <a>división sintética</a>").
    if taken.split.size == 1 && (inline = html[taken.length..][/\A\s*<(a|strong|em|b|i)\b[^>]*>[^<]*<\/\1>/])
      taken += inline
    end
    rest = html[taken.length..]
    %(<span class="lead-in">#{taken}</span>#{rest})
  end

  def self.apply(doc)
    return if doc.data["dropcap"] == false
    done = false
    doc.content = doc.content.gsub(PARAGRAPH) do |match|
      next match if done
      inner = Regexp.last_match(1)
      plain = inner.gsub(/<[^>]+>/, "").strip
      next match unless plain =~ STARTS_WITH_LETTER && plain.length >= MIN_LENGTH && !plain.start_with?("Regresar")
      done = true
      %(<p class="has-dropcap">#{lead_in(inner) || inner}</p>)
    end
  end
end

Jekyll::Hooks.register :posts, :post_convert do |doc|
  Dropcap.apply(doc)
end
