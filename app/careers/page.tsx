import { DetailGrid, PageHero } from "@/components/pages";
import SubmissionForm from "@/components/submission-form";
import { pages } from "@/lib/content";
import { publishedJobs } from "@/lib/db";

const page = pages.careers;
export const metadata = { title: page.title, description: page.description };
export const dynamic = "force-dynamic";

export default async function Careers() {
  const jobs = await publishedJobs().catch(() => null);
  const email = process.env.PUBLIC_CAREERS_EMAIL;
  return <>
    <PageHero page={page}/>
    <DetailGrid items={page.items}/>
    <section className="container section openings">
      <h2>Open roles</h2>
      {jobs === null ? <p>Job listings are temporarily unavailable. You can still introduce yourself below.</p>
        : jobs.length === 0 ? <p>There are no open roles listed. You can submit a general application below.</p>
        : <div className="detail-grid">{jobs.map((job) => <article key={job.id}>
          <h3>{job.title}</h3><p>{job.location} · {job.employment_type}</p>
          <p className="job-description">{job.description}</p>
        </article>)}</div>}
    </section>
    <section className="container section form-layout">
      <div className="form-intro"><h2>Apply to MASG</h2>
        <p>Select an open role or tell us what kind of work you’re interested in.</p>
        {email && <p><a className="text-link" href={`mailto:${email}`}>{email}</a></p>}
      </div>
      <SubmissionForm kind="application" jobs={jobs?.map(({ id, title }) => ({ id, title }))}/>
    </section>
  </>;
}
