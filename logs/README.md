# Production logs

On OCI, run this from the deployed source directory to read recent web, database, migration and email worker logs.

```bash
sudo docker compose --env-file /etc/masg/production.env \
  -f compose.yaml -f deploy/oci/mail.compose.yaml --profile notifications \
  logs --tail=100 web db migrate notifications
```

Docker keeps up to three 10 MB log files per container with the rotating local driver. Keep production logs on the server. Nginx access and error logs are under `/var/log/nginx/` on the OCI host.
