"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";

type JobOption = { id: string; title: string };
type State = { status: "idle" | "sending" | "success" | "error"; message: string };

export default function SubmissionForm({ kind, jobs = [] }: { kind: "contact" | "application"; jobs?: JobOption[] }) {
  const isContact = kind === "contact";
  const formId = isContact ? "contact-form" : "application";
  const requestId = useRef<string | null>(null);
  const submitting = useRef(false);
  const [state, setState] = useState<State>({ status: "idle", message: "" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    requestId.current ??= crypto.randomUUID();
    const fields = Object.fromEntries(new FormData(form));
    submitting.current = true;
    setState({ status: "sending", message: "Sending…" });
    try {
      const response = await fetch(isContact ? "/api/contact/" : "/api/applications/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, id: requestId.current }),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || "We could not submit the form. Please try again.");
      }
      form.reset();
      requestId.current = null;
      setState({
        status: "success",
        message: isContact ? "Thanks. We received your inquiry." : "Thanks. We received your application.",
      });
    } catch (error) {
      const message = error instanceof Error && error.name === "Error" ? error.message : "We could not submit the form. Please try again.";
      setState({ status: "error", message });
    } finally {
      submitting.current = false;
    }
  }

  return <form id={formId} className="submission-form" onSubmit={handleSubmit}>
    <div className="form-row">
      <label>Full name<input name="name" minLength={2} maxLength={120} autoComplete="name" required/></label>
      <label>Email address<input name="email" type="email" maxLength={254} autoComplete="email" required/></label>
    </div>
    {isContact ? <>
      <label>Organization (optional)<input name="organization" maxLength={160} autoComplete="organization"/></label>
      <label>Subject<input name="subject" minLength={3} maxLength={180} required/></label>
    </> : <>
      <label>Role<select name="jobId" defaultValue="">
        <option value="">General interest</option>
        {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
      </select></label>
      <label>Portfolio or résumé link (optional)<input name="profileUrl" type="url" maxLength={500}/></label>
    </>}
    <label>{isContact ? "How can we help?" : "Tell us about your experience"}<textarea name="message"
      required minLength={10} maxLength={3000} rows={5}/></label>
    <div className="form-trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <p className="form-help">Please share only relevant details. See our <Link href="/privacy-policy/">Privacy Policy</Link>.</p>
    <button type="submit" className="button" disabled={state.status === "sending"}>
      {state.status === "sending" ? "Sending…" : isContact ? "Send inquiry" : "Submit application"}
    </button>
    <p className={`form-status ${state.status}`} role="status" aria-live="polite">{state.message}</p>
  </form>;
}
