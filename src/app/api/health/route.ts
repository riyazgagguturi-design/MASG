import { database } from "@/db";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    await database().query(`
      SELECT 1 FROM contact_inquiries, job_applications, job_openings LIMIT 0
    `);
    return Response.json({ status: "ok" }, { headers });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503, headers });
  }
}
