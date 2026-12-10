import { Pool } from "pg";

let pool: Pool | undefined;

export function database() {
  if (!process.env.DATABASE_URL && !process.env.PGHOST) {
    throw new Error("PostgreSQL connection environment is missing");
  }
  pool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 8,
    connectionTimeoutMillis: 3000,
    idleTimeoutMillis: 15000,
    statement_timeout: 5000,
  });
  return pool;
}

export type Job = { id: string; title: string; location: string; employment_type: string; description: string };
export async function publishedJobs() {
  const result = await database().query<Job>(`
    SELECT id, title, location, employment_type, description
    FROM job_openings WHERE is_published IS TRUE
    ORDER BY published_at DESC NULLS LAST, title
  `);
  return result.rows;
}
