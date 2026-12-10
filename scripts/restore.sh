#!/usr/bin/env bash
# (서버 한 대 구성용) 백업 복원:  scripts/restore.sh backups/db-20261210-0410.sql.gz
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f "${1:-}" ] || { echo "사용법: $0 <db-백업.sql.gz>"; exit 1; }
read -r -p "현재 DB를 덮어씁니다. 계속할까요? (yes) " ok; [ "$ok" = "yes" ] || exit 1
gunzip -c "$1" | docker compose exec -T db psql -q -U yokai -d yokai
docker compose restart backend
echo "복원 완료"
