import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "./db";

const uuid = z.uuid();
const link = z.url({ protocol: /^https?$/ }).max(500);
const base = {
  id: uuid,
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  message: z.string().trim().min(10).max(3000),
};
const contact = z.object({ ...base, organization: z.string().trim().max(160), subject: z.string().trim().min(3).max(180) });
const application = z.object({ ...base, jobId: z.union([uuid, z.literal("")]), profileUrl: z.union([link, z.literal("")]) });
const maxBodyBytes = 16 * 1024;

type Kind = "contact" | "application";

async function parseBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return undefined;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let json = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(json + decoder.decode()) as unknown;
      bytes += value.byteLength;
      if (bytes > maxBodyBytes) {
        await reader.cancel();
        return undefined;
      }
      json += decoder.decode(value, { stream: true });
    }
  } catch {
    return undefined;
  } finally {
    reader.releaseLock();
  }
}

const problem = (message: string, status: number) => NextResponse.json({ message }, { status });

export async function submit(request: Request, kind: Kind) {
  const origin = process.env.SITE_URL || new URL(request.url).origin;
  if (request.headers.get("origin") !== new URL(origin).origin) {
    return problem("Submit this form from the MASG website.", 403);
  }
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return problem("This form requires a JSON submission.", 415);
  }
  const body = await parseBody(request);
  if (!body || typeof body !== "object") return problem("Invalid submission.", 400);
  if ("website" in body && body.website) return NextResponse.json({ ok: true }, { status: 202 });
  const result = kind === "contact" ? contact.safeParse(body) : application.safeParse(body);
  if (!result.success) return problem("Check the form fields and try again.", 400);
  const data = result.data;
  const table = kind === "contact" ? "contact_inquiries" : "job_applications";

  try {
    const db = await database().connect();
    try {
      await db.query("BEGIN");
      await db.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`${kind}:${data.email}`]);
      const prior = await db.query(`SELECT id FROM ${table} WHERE id = $1`, [data.id]);
      if (prior.rowCount) {
        await db.query("COMMIT");
        return NextResponse.json({ ok: true }, { status: 200 });
      }

      const recent = await db.query<{ count: number }>(
        `SELECT count(*)::int AS count FROM ${table} WHERE email = $1 AND created_at > now() - interval '1 hour'`,
        [data.email],
      );
      if (recent.rows[0].count >= 5) {
        await db.query("ROLLBACK");
        return problem("Please wait before sending another submission.", 429);
      }

      if ("organization" in data) {
        await db.query(`
          WITH submitted AS (
            INSERT INTO contact_inquiries (id, name, email, organization, subject, message)
            VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING RETURNING id
          )
          INSERT INTO mail_notifications (contact_id) SELECT id FROM submitted
        `, [data.id, data.name, data.email, data.organization || null, data.subject, data.message]);
      } else {
        const saved = await db.query(`
          WITH submitted AS (
            INSERT INTO job_applications (id, name, email, opening_id, profile_url, message)
            SELECT $1, $2, $3, $4::uuid, $5, $6
            WHERE $4::uuid IS NULL OR EXISTS (
              SELECT 1 FROM job_openings WHERE id = $4 AND is_published IS TRUE
            )
            ON CONFLICT (id) DO NOTHING RETURNING id
          )
          INSERT INTO mail_notifications (application_id) SELECT id FROM submitted
        `, [data.id, data.name, data.email, data.jobId || null, data.profileUrl || null, data.message]);
        if (!saved.rowCount && data.jobId) {
          const exists = await db.query("SELECT 1 FROM job_applications WHERE id = $1", [data.id]);
          if (!exists.rowCount) {
            await db.query("ROLLBACK");
            return problem("That role is unavailable. Please reload the careers page.", 409);
          }
        }
      }

      await db.query("COMMIT");
      return NextResponse.json({ ok: true }, { status: 201 });
    } catch (error) {
      await db.query("ROLLBACK").catch(() => {});
      throw error;
    } finally {
      db.release();
    }
  } catch (error) {
    console.error(`Unable to save ${kind} submission`, error instanceof Error ? error.name : "Unknown error");
    return problem("We could not save your submission. Please try again shortly.", 503);
  }
}
