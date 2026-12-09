#!/usr/bin/env bash
set -euo pipefail

# Phục hồi & kiểm tra tính toàn vẹn bản sao lưu MySQL
# Cách dùng: ./tools/restore-db.sh <duong_dan_file.sql.gz> [ten_db_dich]
if [[ $# -lt 1 ]]; then
  echo "Cách dùng: $0 <backup_file.sql.gz|backup_file.sql> [target_db]" >&2
  exit 1
fi

BACKUP_FILE="$1"
if [[ ! -f "$BACKUP_FILE" ]]; then
  echo "Không tìm thấy file backup: $BACKUP_FILE" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
if [[ -f "$ROOT_DIR/backend/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/backend/.env"
  set +a
fi

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
TARGET_DB="${2:-${DB_NAME:-AetherPlant}_restore_test}"
DB_USER="${DB_USER:-root}"
DB_PASSWORD="${DB_PASSWORD:-}"

export MYSQL_PWD="$DB_PASSWORD"
mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -e "CREATE DATABASE IF NOT EXISTS \`$TARGET_DB\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

if [[ "$BACKUP_FILE" == *.gz ]]; then
  gunzip -c "$BACKUP_FILE" | mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" "$TARGET_DB"
else
  mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" "$TARGET_DB" < "$BACKUP_FILE"
fi

TABLE_COUNT="$(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='$TARGET_DB';")"
unset MYSQL_PWD

echo "Phục hồi thành công vào '$TARGET_DB' (số bảng: $TABLE_COUNT)."
