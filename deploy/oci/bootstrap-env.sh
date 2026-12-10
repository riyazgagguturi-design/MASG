#!/usr/bin/env bash
set -euo pipefail
umask 077

if (( EUID != 0 )); then
    echo "Run with sudo on the OCI host." >&2
    exit 1
fi
env_dir=/etc/masg
env_file="$env_dir/production.env"
install -d -o root -g root -m 0700 "$env_dir"
if [[ -e "$env_file" || -L "$env_file" ]]; then
    [[ -f "$env_file" && ! -L "$env_file" && "$(stat -c '%u:%a' "$env_file")" == 0:600 ]]
    printf 'Using existing private environment file %s\n' "$env_file"
    exit 0
fi
password=$(openssl rand -hex 32)
admin_password=$(openssl rand -hex 32)
temporary=$(mktemp "$env_dir/.production.XXXXXXXX")
trap 'rm -f -- "$temporary"' EXIT
{
    printf 'SITE_URL=https://masg.in\n'
    printf 'POSTGRES_PASSWORD=%s\n' "$password"
    printf 'POSTGRES_ADMIN_PASSWORD=%s\n' "$admin_password"
    printf 'PUBLIC_CONTACT_EMAIL=\nPUBLIC_CAREERS_EMAIL=careers@masg.in\n'
    printf 'SMTP_HOST=\nSMTP_PORT=465\nSMTP_USER=\nSMTP_PASSWORD=\nSMTP_FROM=\n'
    printf 'CONTACT_NOTIFY_TO=\nCAREERS_NOTIFY_TO=\n'
} > "$temporary"
ln -- "$temporary" "$env_file"
printf 'Created private environment file %s\n' "$env_file"
