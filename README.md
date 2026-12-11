# MASG Technologies

MASG uses Next.js App Router, TypeScript, CSS, and PostgreSQL. The application keeps the existing public page URLs and adds `/services/`, a contact form, and a careers application form. Careers lists job openings that are published in PostgreSQL.

## Project structure

- `src/app/(site)/` contains public Next.js pages and preserves their URLs.
- `src/app/api/` contains the form and health endpoints. `src/backend/` processes form submissions.
- `src/frontend/` contains shared UI components and site copy.
- `src/db/` contains the PostgreSQL connection, migrations, and migration runner.
- `deploy/oci/` contains the production scripts and Nginx and Compose configuration.
- `logs/` documents how to read production logs.

## Local development

Install Node 24 LTS and start a PostgreSQL database. Copy `.env.example` to `.env.local`, set the database URL and site URL, and run the following commands.

```bash
npm ci
npm run db:migrate
npm run dev
```

The API saves each valid Contact or Careers submission in PostgreSQL. The client reuses its request ID when retrying. The team can use GoDaddy Webmail for regular email and query PostgreSQL to review website submissions.

## OCI production

Run the Docker Compose project from the MASG source checkout on the OCI host. The following commands generate a root-readable environment file once, build the app, apply the database migrations, and start the web process on local port 3100.

```bash
sudo bash deploy/oci/bootstrap-env.sh
sudo docker compose --env-file /etc/masg/production.env up -d --build --wait
curl -fsS http://127.0.0.1:3100/api/health/
```

The bootstrap initializes production database credentials on the host. Keep `/etc/masg/production.env` outside the checkout, owned by root with mode 600. PostgreSQL has a named data volume and no public port. The app uses its own database role. The checked-in `.env.production.example` lists the available settings.

Use `deploy/oci/masg-next-location.conf` for the existing MASG Nginx virtual host. Keep the existing TLS certificate and www redirect, then validate with `sudo nginx -t` before reloading. Keep Cloudflare in Full (strict) mode and keep form APIs outside any cache-everything rule. The legacy static files in `dist/` are retained for the existing Sites deployment and rollback.

### Manage job openings and review submissions

Use the private database connection on OCI. To open a PostgreSQL session:

```bash
sudo docker compose --env-file /etc/masg/production.env exec db psql -U postgres -d masg
```

An opening appears on Careers when `is_published` is true. For example:

```sql
INSERT INTO job_openings (title, location, employment_type, description, is_published, published_at)
VALUES ('Role title', 'Location', 'Employment type', 'Role description', true, now());

SELECT id, subject, created_at FROM contact_inquiries ORDER BY created_at DESC;
SELECT id, opening_id, created_at FROM job_applications ORDER BY created_at DESC;
```

Update an opening to `is_published = false` to close it. To back up the database before a release, run `pg_dump` through the database service and write its output to storage with restricted access.
