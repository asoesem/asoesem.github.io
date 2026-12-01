# Tablas al estilo de The Economist (estilos en _sass/3-modules/_tables.scss).
#
# Procesa cada <table> del contenido de artículos y páginas en Markdown:
# - La envuelve en <div class="table-wrap"> para desplazarla horizontalmente
#   en pantallas angostas (js/common.js la hace enfocable si desborda).
# - Marca con la clase "num" las columnas numéricas (salvo la primera), que
#   se alinean a la derecha con cifras de ancho fijo.
# - Marca como "table--wide" las de 4 o más columnas (más anchas que la
#   columna de lectura en escritorio) y como "table--stack" las de texto
#   largo, que en móvil se muestran como tarjetas; para eso copia el
#   encabezado de cada columna en el atributo data-label de sus celdas.
# - Marca con "is-continued" las filas seguidas de otra cuya primera celda
#   está vacía (continúa el mismo grupo), para no separarlas con una línea.
#
# Las tablas se siguen escribiendo en Markdown como siempre.
require "nokogiri"

module Tables
  TABLE = /<table\b.*?<\/table>/m
  NUMBER = /\A[+\-−]?\d[\d.,\s]*%?\z/
  STACK_AVG_CHARS = 60   # promedio de caracteres por celda para usar tarjetas

  def self.text(node)
    node.text.gsub(/[[:space:]]+/, " ").strip
  end

  def self.process(html)
    fragment = Nokogiri::HTML::DocumentFragment.parse(html, "UTF-8")
    table = fragment.at_css("table")
    return html unless table

    rows = table.css("tr")
    header = table.css("thead tr").first
    body_rows = table.css("tbody tr").to_a
    body_rows = rows.to_a - [header] if body_rows.empty?
    cols = rows.map { |r| r.css("th, td").size }.max.to_i
    return html if cols.zero?

    labels = header ? header.css("th, td").map { |c| text(c) } : []

    # Columnas numéricas
    (1...cols).each do |i|
      values = body_rows.map { |r| r.css("td")[i] }.compact.map { |c| text(c) }.reject(&:empty?)
      next if values.empty? || !values.all? { |v| v =~ NUMBER }
      rows.each { |r| (cell = r.css("th, td")[i]) && cell.add_class("num") }
    end

    # Filas cuya primera celda está vacía continúan el grupo de la anterior
    # (p. ej. varias fórmulas de una misma identidad): sin línea entre ellas.
    body_rows.each_cons(2) do |row, following|
      first = following.css("td").first
      row.add_class("is-continued") if first && text(first).empty? && first.children.none?(&:element?)
    end

    cells = body_rows.flat_map { |r| r.css("td").to_a }
    avg = cells.empty? ? 0 : cells.sum { |c| text(c).length } / cells.size
    stack = header && cols >= 3 && avg >= STACK_AVG_CHARS

    classes = []
    classes << "table--wide" if cols >= 4
    classes << "table--stack" if stack
    classes << "table--headless" unless header
    classes.each { |c| table.add_class(c) }

    if stack
      body_rows.each do |r|
        r.css("td").each_with_index do |cell, i|
          cell["data-label"] = labels[i] if labels[i] && !labels[i].empty?
        end
      end
    end

    wrap = %(<div class="table-wrap#{cols >= 4 ? ' table-wrap--wide' : ''}">)
    "#{wrap}#{table.to_html(encoding: "UTF-8")}</div>"
  end
end

Jekyll::Hooks.register :posts, :post_convert do |post|
  next unless post.content.include?("<table")
  post.content = post.content.gsub(Tables::TABLE) { |t| Tables.process(t) }
end

Jekyll::Hooks.register :pages, :post_convert do |page|
  next unless %w[.md .markdown].include?(File.extname(page.path.to_s)) && page.content.include?("<table")
  page.content = page.content.gsub(Tables::TABLE) { |t| Tables.process(t) }
end
