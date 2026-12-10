import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CallToAction, DetailGrid, PageHero } from "@/frontend/components/pages";
import { pages, pillars, services } from "@/frontend/content";

const details = Object.fromEntries(Object.entries({ ...pages, ...services })
  .filter(([slug]) => slug !== "careers" && slug !== "contact-us"));
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(details).map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = details[(await params).slug];
  return page ? { title: page.title, description: page.description } : {};
}

export default async function Detail({ params }: Props) {
  const { slug } = await params;
  const page = details[slug];
  if (!page) notFound();
  return <>
    <PageHero page={page}/>
    {slug === "about-us" && <section className="brand-story"><div className="container section">
      <p className="eyebrow">MASG AI</p><h2>What MAASRG stands for</h2>
      <ul className="pillars">{pillars.map(([letter, name]) => <li key={name}><b>{letter}</b><span>{name}</span></li>)}</ul>
    </div></section>}
    <DetailGrid items={page.items}/>
    {slug === "privacy-policy" && <div className="container policy-contact"><Link className="text-link" href="/contact-us/">Contact Us</Link></div>}
    {(Object.hasOwn(services, slug) || slug === "about-us" || slug === "products-solutions") && <CallToAction/>}
  </>;
}
