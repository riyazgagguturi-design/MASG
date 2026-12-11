# Production logs

On OCI, run this from the deployed source directory to read recent web, database and migration logs.

```bash
sudo docker compose --env-file /etc/masg/production.env \
  logs --tail=100 web db migrate
```

Docker keeps up to three 10 MB log files per container with the rotating local driver. Keep production logs on the server. Nginx access and error logs are under `/var/log/nginx/` on the OCI host.
