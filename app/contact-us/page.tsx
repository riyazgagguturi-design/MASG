import { PageHero } from "@/components/pages";
import SubmissionForm from "@/components/submission-form";
import { pages } from "@/lib/content";

const page = pages["contact-us"];
export const metadata = { title: page.title, description: page.description };
export const dynamic = "force-dynamic";

export default function Contact() {
  const contact = process.env.PUBLIC_CONTACT_EMAIL;
  const careers = process.env.PUBLIC_CAREERS_EMAIL;
  return <>
    <PageHero page={page}/>
    <section className="container section form-layout">
      <div className="form-intro"><h2>Business inquiries</h2>
        <p>Tell us about your project, timeline, or staffing needs.</p>
        {contact && <p><a className="text-link" href={`mailto:${contact}`}>{contact}</a></p>}
        {careers && <><h3>Careers inquiries</h3><p><a className="text-link" href={`mailto:${careers}`}>{careers}</a></p></>}
      </div>
      <SubmissionForm kind="contact"/>
    </section>
  </>;
}
