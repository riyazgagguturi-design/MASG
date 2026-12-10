import Link from "next/link";
import { CallToAction, ServiceGrid } from "@/frontend/components/pages";

export default function Home() {
  return <>
    <section className="hero">
      <img className="hero-image" src="/assets/neural-circuits.webp" alt="" fetchPriority="high"/>
      <div className="container hero-inner"><div className="hero-content">
        <p className="eyebrow"><span/> MASG AI</p>
        <h1>Intelligent Technology.<br/><em>Infinite Possibilities.</em></h1>
        <p className="hero-lead">We build software, automate workflows and modernize the cloud systems your business relies on.</p>
        <div className="actions"><Link className="button" href="/services/">Explore our services</Link>
          <Link className="button outline" href="/contact-us/">Discuss your project</Link></div>
      </div></div>
    </section>
    <section className="section container" id="capabilities">
      <div className="section-heading"><div><p className="eyebrow">Our capabilities</p><h2>From strategy to software.</h2></div>
        <p>Bring in the expertise you need, from the first architecture decision to a release your team can support.</p></div>
      <ServiceGrid/>
    </section>
    <section className="approach"><div className="section container approach-grid">
      <div><p className="eyebrow">How we work</p><h2>Start with a real problem.</h2>
        <p>Define what needs to improve, agree on what success looks like and build in steps your team can validate.</p>
        <Link href="/about-us/" className="text-link">About MASG Technologies</Link></div>
      <div className="approach-steps">
        <div><h3>Understand the work</h3><p>Map the workflow, identify constraints and define the outcome with the people who own it.</p></div>
        <div><h3>Deliver in stages</h3><p>Build in usable increments, test real scenarios and prepare your team to run what ships.</p></div>
        <div><Link href="/products-solutions/" className="text-link">See example solutions</Link></div>
      </div>
    </div></section>
    <CallToAction/>
  </>;
}
