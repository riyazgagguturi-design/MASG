import Link from "next/link";
import { href, services, type SitePage } from "@/frontend/content";

const serviceDetails = [
  ["code", "Build applications, APIs and integrations that fit the way your business operates."],
  ["network", "Automate repetitive work and test AI against the outcomes that matter to your team."],
  ["cloud", "Move workloads with a plan and make software delivery more reliable."],
  ["consulting", "Clarify priorities, assess your systems and turn decisions into a delivery roadmap."],
];

export function PageHero({ page }: { page: SitePage }) {
  return <section className="page-hero"><div className="container">
    <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link>
      <span aria-hidden="true">/</span><span aria-current="page">{page.title}</span></nav>
    <p className="eyebrow">{page.title}</p><h1>{page.headline}</h1><p>{page.description}</p>
  </div></section>;
}

export function DetailGrid({ items }: { items: SitePage["items"] }) {
  return <section className="section container detail-grid">{items.map(([title, body]) =>
    <article key={title}><h2>{title}</h2><p>{body}</p></article>)}</section>;
}

export function CallToAction() {
  return <section className="container section"><div className="cta">
    <div><h2>What are you working on?</h2><p>Tell us what you want to improve and where you need support.</p></div>
    <Link href="/contact-us/" className="button">Talk to us</Link>
  </div></section>;
}

export function ServiceGrid() {
  return <div className="service-grid">{Object.entries(services).map(([slug, page], index) => {
    const [icon, description] = serviceDetails[index];
    return <Link key={slug} className="service-card" href={href(slug)}>
      <span className={`service-icon icon-${icon}`} aria-hidden="true"><i/><i/><i/></span>
      <h3>{page.title}</h3><p>{description}</p><span className="card-link">Explore service</span>
    </Link>;
  })}</div>;
}
