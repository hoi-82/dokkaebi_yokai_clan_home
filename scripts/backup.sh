#!/usr/bin/env bash
# (서버 한 대 구성용) DB를 매일 백업한다 (14일 보관). 이미지도 DB 안에 있다.
#   crontab -e  →  10 4 * * * /home/ubuntu/dokkaebi_Yokai_clan_home/scripts/backup.sh >> /home/ubuntu/yokai-backup.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."
DIR=backups
KEEP_DAYS=${KEEP_DAYS:-14}
STAMP=$(date +%Y%m%d-%H%M)
mkdir -p "$DIR"

docker compose exec -T db pg_dump -U yokai -d yokai --clean --if-exists | gzip > "$DIR/db-$STAMP.sql.gz"

find "$DIR" -name 'db-*.sql.gz' -mtime +"$KEEP_DAYS" -delete
echo "$(date '+%F %T') 백업 완료: $DIR/db-$STAMP.sql.gz"
