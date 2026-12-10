#!/usr/bin/env bash
set -euo pipefail

psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --set ON_ERROR_STOP=1 <<'SQL'
\getenv app_password MASG_DATABASE_PASSWORD
CREATE ROLE masg LOGIN PASSWORD :'app_password';
ALTER DATABASE masg OWNER TO masg;
SQL
