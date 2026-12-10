import Link from "next/link";
import { PageHero } from "@/frontend/components/pages";
import SubmissionForm from "@/frontend/components/submission-form";
import { pages } from "@/frontend/content";

const page = pages["contact-us"];
export const metadata = { title: page.title, description: page.description };

export default function Contact() {
  return <>
    <PageHero page={page}/>
    <section className="container section form-layout">
      <div className="form-intro"><h2>Business inquiries</h2>
        <p>Tell us about your project, timeline, or staffing needs.</p>
        <p>Looking for a role? <Link className="text-link" href="/careers/">Use the Careers form.</Link></p>
      </div>
      <SubmissionForm kind="contact"/>
    </section>
  </>;
}
