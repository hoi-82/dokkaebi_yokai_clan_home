#!/usr/bin/env bash
# 백업 복원:  scripts/restore.sh backups/db-20261210-0410.sql.gz [backups/uploads-20261210-0410.tar.gz]
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f "${1:-}" ] || { echo "사용법: $0 <db-백업.sql.gz> [uploads-백업.tar.gz]"; exit 1; }
read -r -p "현재 DB를 덮어씁니다. 계속할까요? (yes) " ok; [ "$ok" = "yes" ] || exit 1
gunzip -c "$1" | docker compose exec -T db psql -q -U yokai -d yokai
if [ -n "${2:-}" ]; then
  docker compose run --rm --no-deps -T --user 0 -v "$PWD/$(dirname "$2"):/backup" --entrypoint sh backend \
    -c "tar xzf /backup/$(basename "$2") -C /data"
fi
docker compose restart backend
echo "복원 완료"
