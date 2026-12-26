#!/usr/bin/env bash
# Teste mensal: baixa o backup mais novo do R2, decifra no SEU computador (a chave privada não sai dele),
# restaura num banco descartável no servidor, conta as contas e apaga tudo. Não toca no banco de produção.
# Uso: scripts/servidor/testar-restauracao.sh <chave-privada-age> [servidor-ssh] [porta]
set -euo pipefail
chave="${1:?informe o arquivo da chave privada do age}"; srv="${2:-servidor}"; porta="${3:-8060}"
[[ -f "$chave" ]] || { echo "chave não encontrada" >&2; exit 2; }
[[ "$srv" =~ ^[A-Za-z0-9_@][A-Za-z0-9._@-]*$ && "$porta" =~ ^[0-9]{1,5}$ ]] || { echo "servidor ou porta inválidos" >&2; exit 2; }
command -v age >/dev/null || { echo "instale o age" >&2; exit 2; }
ssh_srv() { ssh -p "$porta" "$srv" "$@"; }
limpar() { ssh_srv 'rm -f "$HOME/restauracao.dump.age" "$HOME/restauracao.dump"' || true; }
trap limpar EXIT

echo "1/3 Buscando no R2 o backup mais novo (senha do sudo do servidor)..."
ssh -t -p "$porta" "$srv" 'sudo sh -c '\''set -eu; umask 077
  n=$(rclone lsf r2:jobdragon-backups | grep -E "^jobdragon-[0-9TZ]+\.dump\.age$" | sort | tail -n 1); [ -n "$n" ]
  rclone copyto "r2:jobdragon-backups/$n" "$1/restauracao.dump.age"; chown "$SUDO_UID:$SUDO_GID" "$1/restauracao.dump.age"; echo "$n"'\'' sh "$HOME"'

echo "2/3 Decifrando aqui e enviando ao servidor..."
ssh_srv 'cat "$HOME/restauracao.dump.age"' | age -d -i "$chave" | ssh_srv 'umask 077; cat > "$HOME/restauracao.dump"'

echo "3/3 Restaurando num banco descartável (senha do sudo de novo)..."
ssh -t -p "$porta" "$srv" 'sudo sh -c '\''set -eu; b=jobdragon_teste_restauracao
  sudo -u postgres createdb -O jobdragon "$b"; trap "sudo -u postgres dropdb --if-exists $b" EXIT
  sudo -u postgres pg_restore --no-owner --role=jobdragon --exit-on-error -d "$b" < "$1/restauracao.dump"
  echo "contas restauradas: $(sudo -u postgres psql -tAc "select count(*) from app_user" "$b")"
  echo RESTAURACAO_OK'\'' sh "$HOME"'
