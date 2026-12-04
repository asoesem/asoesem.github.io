#!/usr/bin/env ruby
# Otorga una insignia (_docs/insignias.md, issue #84): agrega la aserción a
# _data/otorgadas.yml con un UUID y el correo de la persona cifrado (sha256 con
# una sal propia, como pide Open Badges 2.0). El correo se pide sin mostrarlo y
# nunca se escribe en el repositorio.
#
#   ruby _scripts/otorgar.rb <persona> <insignia> [--fecha AAAA-MM-DD]
#   ruby _scripts/otorgar.rb --revocar <id> "motivo"
#
# Al construir el sitio, _plugins/open_badges.rb publica la aserción en
# /insignias/otorgadas/<id>.json y su página de verificación en
# /insignias/verificar/<id>/. También se puede pasar el correo en la variable
# CORREO (p. ej., en pruebas), en lugar de escribirlo.
require "date"
require "digest"
require "io/console"
require "optparse"
require "securerandom"
require "yaml"

RAIZ = File.expand_path("..", __dir__)
ARCHIVO = File.join(RAIZ, "_data", "otorgadas.yml")
URL = "https://asoesem.org"

def leer
  texto = File.exist?(ARCHIVO) ? File.read(ARCHIVO) : ""
  encabezado = texto.lines.take_while { |l| l.start_with?("#") || l.strip.empty? }.join
  datos = YAML.safe_load(texto, permitted_classes: [Date]) || {}
  [encabezado, Array(datos["otorgadas"])]
end

def escribir(encabezado, lista)
  cuerpo = { "otorgadas" => lista }.to_yaml.sub(/\A---\n/, "")
  File.write(ARCHIVO, encabezado + cuerpo)
end

opciones = { fecha: Date.today.to_s }
revocar = nil
OptionParser.new do |o|
  o.banner = "Uso: ruby _scripts/otorgar.rb <persona> <insignia> [--fecha AAAA-MM-DD]\n     ruby _scripts/otorgar.rb --revocar <id> \"motivo\""
  o.on("--fecha FECHA", "Fecha en que se otorga (por omisión, hoy)") { |v| opciones[:fecha] = Date.strptime(v, "%Y-%m-%d").to_s }
  o.on("--revocar ID", "Revoca la insignia con ese id") { |v| revocar = v }
end.parse!

encabezado, lista = leer

if revocar
  motivo = ARGV.join(" ").strip
  abort "Falta el motivo de la revocación." if motivo.empty?
  o = lista.find { |x| x["id"] == revocar }
  abort "No hay ninguna insignia otorgada con id #{revocar}." unless o
  abort "Esa insignia ya estaba revocada: #{o["revocada"]}" if o["revocada"]
  o["revocada"] = motivo
  o["revocada_fecha"] = Date.today.to_s
  escribir(encabezado, lista)
  puts "Revocada: #{o["insignia"]} de #{o["persona"]} (#{o["id"]}). Motivo: #{motivo}"
  exit
end

persona, insignia = ARGV
abort "Uso: ruby _scripts/otorgar.rb <persona> <insignia> [--fecha AAAA-MM-DD]" unless persona && insignia

personas = Dir[File.join(RAIZ, "_authors", "*.md")].map { |f| (YAML.safe_load(File.read(f).split(/^---\s*$/)[1].to_s) || {})["username"] }
abort "«#{persona}» no está en _authors/." unless personas.include?(persona)
catalogo = YAML.safe_load(File.read(File.join(RAIZ, "_data", "insignias.yml")))["insignias"].map { |b| b["id"] }
abort "«#{insignia}» no está en _data/insignias.yml (#{catalogo.join(", ")})." unless catalogo.include?(insignia)
if (previa = lista.find { |x| x["persona"] == persona && x["insignia"] == insignia && !x["revocada"] })
  abort "#{persona} ya tiene «#{insignia}» (#{previa["id"]})."
end

correo = ENV["CORREO"]
unless correo
  print "Correo de #{persona} (no se muestra ni se guarda): "
  correo = $stdin.noecho(&:gets).to_s
  puts
end
correo = correo.strip.downcase
abort "Ese correo no parece válido." unless correo.match?(/\A[^@\s]+@[^@\s]+\.[^@\s]+\z/)

sal = SecureRandom.hex(16)
id = SecureRandom.uuid
lista << {
  "id" => id, "persona" => persona, "insignia" => insignia, "fecha" => opciones[:fecha],
  "receptor" => "sha256$" + Digest::SHA256.hexdigest(correo + sal), "sal" => sal
}
escribir(encabezado, lista)
puts "Otorgada: #{insignia} a #{persona} (#{opciones[:fecha]})."
puts "  Verificación: #{URL}/insignias/verificar/#{id}/"
puts "  Aserción:     #{URL}/insignias/otorgadas/#{id}.json"
puts "Construye el sitio para comprobarla y publícala con un pull request."
