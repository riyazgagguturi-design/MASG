import { setTimeout as sleep } from "node:timers/promises";
import pg from "pg";
import nodemailer from "nodemailer";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, CONTACT_NOTIFY_TO, CAREERS_NOTIFY_TO } = process.env;
if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD || !SMTP_FROM || (!CONTACT_NOTIFY_TO && !CAREERS_NOTIFY_TO)) {
  throw new Error("Set SMTP credentials, SMTP_FROM, and at least one notification recipient");
}
const port = Number(SMTP_PORT || 465);
if (![465, 587].includes(port)) throw new Error("Use SMTP port 465 or 587 with TLS");
const transport = nodemailer.createTransport({
  host: SMTP_HOST,
  port,
  secure: port === 465,
  requireTLS: port === 587,
  auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1, connectionTimeoutMillis: 4000 });

async function sendDueNotification() {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    const { rows: [row] } = await db.query(`
      SELECT n.id, n.contact_id, n.application_id, n.attempts,
             coalesce(c.name, a.name) AS name, coalesce(c.email, a.email) AS email,
             coalesce(c.message, a.message) AS message, c.subject, c.organization,
             a.profile_url, j.title AS role
      FROM mail_notifications n
      LEFT JOIN contact_inquiries c ON c.id = n.contact_id
      LEFT JOIN job_applications a ON a.id = n.application_id
      LEFT JOIN job_openings j ON j.id = a.opening_id
      WHERE n.sent_at IS NULL AND n.next_attempt_at <= now()
            AND ((n.contact_id IS NOT NULL AND $1::boolean) OR (n.application_id IS NOT NULL AND $2::boolean))
      ORDER BY n.next_attempt_at LIMIT 1 FOR UPDATE OF n SKIP LOCKED
    `, [Boolean(CONTACT_NOTIFY_TO), Boolean(CAREERS_NOTIFY_TO)]);
    if (!row) {
      await db.query("COMMIT");
      return false;
    }

    try {
      await transport.sendMail({
        from: SMTP_FROM,
        to: row.contact_id ? CONTACT_NOTIFY_TO : CAREERS_NOTIFY_TO,
        replyTo: row.email,
        subject: row.contact_id ? "New MASG website inquiry" : "New MASG careers application",
        messageId: `<${row.id}@${SMTP_FROM.split("@").at(-1)}>`,
        text: [
          `Reference: ${row.contact_id || row.application_id}`,
          `Name: ${row.name}`,
          `Email: ${row.email}`,
          row.organization && `Organization: ${row.organization}`,
          row.subject && `Subject: ${row.subject}`,
          !row.contact_id && `Role: ${row.role || "General interest"}`,
          row.profile_url && `Profile link: ${row.profile_url}`,
          "",
          row.message,
        ].filter((line) => typeof line === "string").join("\n"),
      });
      await db.query("UPDATE mail_notifications SET sent_at = now() WHERE id = $1", [row.id]);
    } catch {
      const minutes = Math.min(360, 2 ** Math.min(row.attempts, 9));
      await db.query(`
        UPDATE mail_notifications SET attempts = attempts + 1,
          next_attempt_at = now() + $2::integer * interval '1 minute' WHERE id = $1
      `, [row.id, minutes]);
      console.error("SMTP notification attempt failed");
    }
    await db.query("COMMIT");
    return true;
  } catch (error) {
    await db.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    db.release();
  }
}

let stopping = false;
const stop = () => { stopping = true; };
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
try {
  while (!stopping) {
    const sent = await sendDueNotification().catch(() => {
      console.error("Unable to read notification queue");
      return false;
    });
    if (!sent && !stopping) await sleep(5000);
  }
} finally {
  await pool.end();
}
