import { CallToAction, PageHero, ServiceGrid } from "@/frontend/components/pages";

export const metadata = { title: "Services", description: "Explore software development, AI and automation, cloud and DevOps, and IT consulting." };

export default function Services() {
  return <>
    <PageHero page={{ title: "Services", headline: "From strategy to software.", description: metadata.description, items: [] }}/>
    <section className="container section" aria-label="Available services"><ServiceGrid/></section>
    <CallToAction/>
  </>;
}
