#!/usr/bin/env ruby
# Propone las entradas de _data/contribuciones.yml a partir de las respuestas
# del formulario de contribuciones (_docs/insignias.md, issue #77).
#
# Uso:
#   ruby _scripts/contribuciones.rb respuestas.csv [--fecha AAAA-MM-DD] [-o borrador.yml]
#
# respuestas.csv es la hoja de respuestas exportada de Google Sheets (Archivo →
# Descargar → CSV). El script:
#   - omite las respuestas ya registradas (su marca temporal está en algún
#     `respuestas` de _data/contribuciones.yml); las rechazadas se borran de la
#     hoja después de responderlas, así que no vuelven a aparecer;
#   - separa los avisos sin crédito (se corrigen, pero no se registran);
#   - agrupa los envíos de una misma persona, página y nivel (la regla de una
#     contribución por página, nivel y periodo) y avisa si ya hay una entrada
#     igual en el periodo;
#   - sugiere el nivel según el tipo de aporte y la persona según el nombre
#     (o un username nuevo, con su ficha para _authors/).
# El borrador lleva como comentarios lo que escribió cada persona, para
# clasificar y escribir el resumen; nunca incluye correos. Lo que se aprueba se
# copia a _data/contribuciones.yml.
require "csv"
require "set"
require "date"
require "optparse"
require "yaml"

RAIZ = File.expand_path("..", __dir__)
REGISTRO = File.join(RAIZ, "_data", "contribuciones.yml")

opciones = { fecha: Date.today }
OptionParser.new do |o|
  o.banner = "Uso: ruby _scripts/contribuciones.rb respuestas.csv [--fecha AAAA-MM-DD] [-o borrador.yml]"
  o.on("--fecha FECHA", "Fecha de aprobación (por omisión, hoy)") { |v| opciones[:fecha] = Date.strptime(v, "%Y-%m-%d") }
  o.on("-o", "--salida ARCHIVO", "Escribe el borrador en un archivo") { |v| opciones[:salida] = v }
end.parse!
abort "Falta el archivo CSV de respuestas." if ARGV.empty?

# Las columnas de la hoja, por el título de su pregunta (la primera puede
# llamarse «Marca temporal» o «Timestamp» según el idioma de la cuenta).
COLUMNAS = {
  marca: ["Marca temporal", "Timestamp"],
  pagina: ["Página"],
  fragmento: ["Fragmento o fórmula"],
  tipo: ["Tipo de aporte"],
  descripcion: ["Describe el error o tu propuesta"],
  porque: ["¿Por qué? ¿Cómo se corrige?"],
  credito: ["¿Quieres que tu nombre aparezca en los créditos?"],
  nombre: ["Nombre para los créditos"],
  uned: ["Correo institucional de la UNED"],
  perfil: ["ORCID o LinkedIn"],
  autorizacion: ["Autorización"]
}.freeze

NIVELES = {
  "Error de redacción" => 1,
  "Error matemático" => 2,
  "Revisión completa" => 2,
  "Sugerencia didáctica" => 3,
  "Propuesta de artículo" => 4
}.freeze

def periodo(fecha)
  "#{fecha.year}-#{%w[I II III][(fecha.month - 1) / 4]}"
end

def sin_tildes(t)
  t.to_s.unicode_normalize(:nfd).gsub(/\p{Mn}/, "").downcase.strip
end

def username(nombre)
  partes = sin_tildes(nombre).gsub(/[^a-z ]/, "").split
  partes.empty? ? "persona" : (partes.first + (partes[1] ? partes[1][0] : "")).slice(0, 20)
end

def ruta(url)
  u = url.to_s.strip.sub(%r{^https?://[^/]+}, "")
  u.empty? ? "(sin página)" : u
end

def comentario(etiqueta, texto)
  lineas = texto.to_s.strip.split(/\r?\n/).reject(&:empty?)
  return [] if lineas.empty?
  ["  # #{etiqueta}: #{lineas.first}"] + lineas.drop(1).map { |l| "  #   #{l}" }
end

filas = CSV.read(ARGV[0], headers: true, encoding: "bom|utf-8")
col = COLUMNAS.transform_values { |nombres| nombres.find { |n| filas.headers.include?(n) } }
faltan = col.select { |_, v| v.nil? }.keys
abort "Al CSV le faltan columnas: #{faltan.join(", ")}" if faltan.include?(:marca) || faltan.include?(:pagina)

registro = (YAML.safe_load(File.read(REGISTRO), permitted_classes: [Date]) || {})["contribuciones"] || []
procesadas = registro.flat_map { |c| Array(c["respuestas"]).map(&:to_s) }.to_set
existentes = registro.map do |c|
  f = c["fecha"].is_a?(Date) ? c["fecha"] : (Date.strptime(c["fecha"].to_s, "%Y-%m-%d") rescue nil)
  [c["persona"], c["pagina"].to_s.split("#").first, c["nivel"], c["periodo"] || (f && periodo(f))]
end.to_set

personas = Dir[File.join(RAIZ, "_authors", "*.md")].map do |f|
  datos = YAML.safe_load(File.read(f).split(/^---\s*$/)[1].to_s) || {}
  [sin_tildes(datos["name"]), datos["username"]]
end.to_h

leer = ->(fila, campo) { col[campo] ? fila[col[campo]].to_s.strip : "" }
nuevas = filas.reject { |f| procesadas.include?(leer.(f, :marca)) }

sin_credito, con_credito = nuevas.partition { |f| !leer.(f, :credito).start_with?("Sí") }
grupos = con_credito.group_by do |f|
  nombre = leer.(f, :nombre)
  persona = personas[sin_tildes(nombre)] || username(nombre)
  nivel = NIVELES.find { |k, _| leer.(f, :tipo).start_with?(k) }&.last || 1
  [persona, ruta(leer.(f, :pagina)).split("#").first, nivel]
end

per = periodo(opciones[:fecha])
salida = []
salida << "# Borrador de contribuciones (#{opciones[:fecha]}, periodo #{per}), de #{ARGV[0]}."
salida << "# #{filas.size} respuestas, #{nuevas.size} sin procesar: #{con_credito.size} con crédito (#{grupos.size} entradas propuestas) y #{sin_credito.size} sin crédito."
salida << "# Revisa el nivel, escribe el resumen y copia las aprobadas a _data/contribuciones.yml."
salida << "# Borra de la hoja las respuestas rechazadas después de responderlas."
salida << ""
salida << "contribuciones:"
grupos.each do |(persona, pagina, nivel), fs|
  salida << ""
  nombre = leer.(fs.first, :nombre)
  nueva = personas.value?(persona) ? "" : " (persona nueva: ver abajo)"
  salida << "  # #{nombre}#{nueva} · #{fs.size} #{fs.size == 1 ? "envío" : "envíos"}"
  salida << "  # ATENCIÓN: ya hay una contribución de #{persona} en #{pagina}, nivel #{nivel}, #{per}: se cuenta como una." if existentes.include?([persona, pagina, nivel, per])
  salida << "  # ATENCIÓN: no autorizó la publicación de su nombre." unless fs.all? { |f| leer.(f, :autorizacion).start_with?("Autorizo") }
  fs.each do |f|
    salida << "  # — #{leer.(f, :marca)} · #{leer.(f, :tipo)} · #{ruta(leer.(f, :pagina))}"
    salida.concat(comentario("Fragmento", leer.(f, :fragmento)))
    salida.concat(comentario("Descripción", leer.(f, :descripcion)))
    salida.concat(comentario("Por qué", leer.(f, :porque)))
  end
  salida << "  - fecha: #{opciones[:fecha]}"
  salida << "    persona: #{persona}"
  salida << "    pagina: #{pagina}"
  salida << "    nivel: #{nivel}"
  salida << "    resumen: 'POR ESCRIBIR'"
  salida << "    respuestas: [#{fs.map { |f| "'#{leer.(f, :marca)}'" }.join(", ")}]"
  salida << "    integracion: ''"
end

nuevas_personas = grupos.keys.map(&:first).uniq.reject { |p| personas.value?(p) }
unless nuevas_personas.empty?
  salida << ""
  salida << "# Personas nuevas: crear _authors/<username>.md (revisa que el username no se repita)."
  nuevas_personas.each do |p|
    f = con_credito.find { |x| grupos.any? { |(pp, _, _), fs| pp == p && fs.include?(x) } }
    salida << "#   _authors/#{p}.md: name: #{leer.(f, :nombre)}#{leer.(f, :uned).empty? ? "" : " · estudiante de la UNED (confirmar)"}#{leer.(f, :perfil).empty? ? "" : " · perfil: #{leer.(f, :perfil)}"}"
  end
end

unless sin_credito.empty?
  salida << ""
  salida << "# Avisos sin crédito (corregir, pero no se registran):"
  sin_credito.each do |f|
    salida << "#   — #{leer.(f, :marca)} · #{leer.(f, :tipo)} · #{ruta(leer.(f, :pagina))}"
    texto = leer.(f, :descripcion).gsub(/\s+/, " ")
    salida << "#     #{texto}" unless texto.empty?
  end
end

texto = salida.join("\n") + "\n"
if opciones[:salida]
  File.write(opciones[:salida], texto)
  puts "Borrador en #{opciones[:salida]}: #{grupos.size} entradas propuestas, #{sin_credito.size} avisos sin crédito."
else
  print texto
end
