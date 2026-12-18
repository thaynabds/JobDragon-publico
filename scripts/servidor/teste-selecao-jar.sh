#!/usr/bin/env bash
# Prova que publicar.sh escolhe o JAR da versão atual e para com erro quando não há JAR.
# Executa as linhas reais do script (não uma cópia), numa pasta temporária com JARs de duas versões.
set -euo pipefail

script="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/publicar.sh"
trocar="$(mktemp -d)"
trap 'rm -rf "$trocar"' EXIT

apagar="$(grep -F 'rm -f "$raiz"/src/jobdragon-api/target/jobdragon-api-*.jar' "$script")"
escolher="$(grep -F 'jar="$(ls "$raiz"' "$script")"
conferir="$(grep -F '[[ -f "$jar" ]]' "$script")"
[[ -n "$apagar" && -n "$escolher" && -n "$conferir" ]] || { echo "FALHA: linhas de seleção não encontradas em publicar.sh" >&2; exit 1; }

# Cenário 1: sobram JARs antigos (1.5.3) e o build novo (1.6.0). Só o novo pode ser escolhido.
alvo="$trocar/src/jobdragon-api/target"
mkdir -p "$alvo"
touch "$alvo/jobdragon-api-1.5.3.jar" "$alvo/jobdragon-api-1.6.0.jar" "$alvo/jobdragon-api-1.6.0-plain.jar"
raiz="$trocar" bash -c "$apagar" 2>/dev/null
# Simula o build: recria só o JAR da versão atual, como o Maven faria.
touch "$alvo/jobdragon-api-1.6.0.jar"
raiz="$trocar" bash -c "$escolher; $conferir; echo \"\$jar\"" > "$trocar/saida1"
escolhido="$(cat "$trocar/saida1")"
[[ "$escolhido" == "$alvo/jobdragon-api-1.6.0.jar" ]] || { echo "FALHA cenário 1: escolheu '$escolhido'" >&2; exit 1; }

# Cenário 2: o JAR antigo não pode sobreviver ao apagar, então o script também para quando o build não gerou JAR.
rm -f "$alvo"/*.jar
if raiz="$trocar" bash -c "$escolher; $conferir" 2>"$trocar/erro2"; then
  echo "FALHA cenário 2: o script não parou sem JAR" >&2
  exit 1
fi

echo "OK: seleção do JAR (1.6.0 escolhido; sem JAR, o script para)"
