#!/usr/bin/env bash
# DB와 업로드 파일을 매일 백업한다 (14일 보관).
#   crontab -e  →  10 4 * * * /home/ubuntu/dokkaebi_Yokai_clan_home/scripts/backup.sh >> /home/ubuntu/yokai-backup.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."
DIR=backups
KEEP_DAYS=${KEEP_DAYS:-14}
STAMP=$(date +%Y%m%d-%H%M)
mkdir -p "$DIR"

docker compose exec -T db pg_dump -U yokai -d yokai --clean --if-exists | gzip > "$DIR/db-$STAMP.sql.gz"
docker compose run --rm --no-deps -T --user 0 -v "$PWD/$DIR:/backup" --entrypoint sh backend \
  -c "tar czf /backup/uploads-$STAMP.tar.gz -C /data uploads" 2>/dev/null \
  || echo "업로드 백업 건너뜀"

find "$DIR" -name 'db-*.sql.gz' -mtime +"$KEEP_DAYS" -delete
find "$DIR" -name 'uploads-*.tar.gz' -mtime +"$KEEP_DAYS" -delete
echo "$(date '+%F %T') 백업 완료: $DIR/db-$STAMP.sql.gz"
