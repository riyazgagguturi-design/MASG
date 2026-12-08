from html import escape
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
CONTACT = json.loads((ROOT / "site-content.json").read_text(encoding="utf-8"))

SERVICES = {
    "software-development": ("Software Development", "Build software around the way you work.", "From a new product to a system that has outgrown its original design, we help define, build and release software your team can maintain.", [
        ("Product engineering", "Design and build web applications, internal tools and customer portals, beginning with the workflows people use most."),
        ("APIs and integration", "Connect systems with documented interfaces and clear ownership for the data exchanged between them."),
        ("Application modernization", "Assess where an existing application slows delivery and plan incremental changes with testing and rollback in mind."),
    ]),
    "ai-automation": ("AI & Automation", "Make routine work easier to run.", "Identify repetitive work, establish a baseline and test whether automation or AI genuinely improves the process.", [
        ("Workflow automation", "Map approvals, handoffs and exceptions before connecting tools or automating repetitive steps."),
        ("AI assistants", "Explore assistants for internal knowledge, document review and task support with human review where decisions matter."),
        ("Data and evaluation", "Check data quality, define success criteria and evaluate the system against representative examples before rollout."),
    ]),
    "cloud-devops": ("Cloud & DevOps", "Make releases routine.", "Plan cloud adoption and build delivery practices that help teams release frequently, diagnose issues quickly and recover safely.", [
        ("Cloud readiness and migration", "Inventory workloads and dependencies, then sequence migration around business risk and recovery needs."),
        ("Release engineering", "Set up versioned infrastructure and delivery pipelines with automated checks and repeatable deployments."),
        ("Reliability and operations", "Define service health signals, monitor the systems that matter and document how to respond when they fail."),
    ]),
    "it-consulting": ("IT Consulting", "Turn technology decisions into a delivery plan.", "Get clarity on systems, priorities and tradeoffs before committing your team to a major technology change.", [
        ("Technology roadmaps", "Compare options based on dependencies, cost and the skills needed to operate the resulting system."),
        ("Architecture reviews", "Identify design constraints, integration gaps and reliability risks that can affect delivery."),
        ("Delivery planning", "Break an initiative into milestones, define which teams own each decision and identify early ways to measure progress."),
    ]),
}

PAGES = {
    "about-us": ("About Us", "Technology built around your business.", "MASG Technologies brings software development, AI and automation, cloud engineering and IT consulting into one delivery practice.", [
        ("Start with the people doing the work", "The best starting point is a conversation with the users, operators and owners who know the problem firsthand."),
        ("Make tradeoffs visible", "We favor clear scopes, shared priorities and practical decisions that teams can revisit as they learn."),
        ("Plan for the handover", "Documentation, operational ownership and maintainability should be part of the work from the beginning."),
    ]),
    "products-solutions": ("Products & Solutions", "Solve the workflow first.", "Explore example solution patterns we can scope around your systems and priorities.", [
        ("Customer and partner portals", "Give customers or partners one place to submit requests, access records and track progress."),
        ("Operations dashboards", "Bring essential metrics and exceptions into one view, with a clear source for each number."),
        ("Document workflows", "Route forms and documents through intake, review and follow-up, with a person handling sensitive or ambiguous cases."),
    ]),
    "careers": ("Careers", "Build systems people can rely on.", "Explore work across software engineering, automation, cloud delivery and technology consulting.", [
        ("Engineering and delivery", "Relevant backgrounds include web and backend engineering, platform engineering, testing, data and workflow design."),
        ("Introduce yourself", "Tell us what you build, the kind of work you want to do and where we can see a relevant example. Please keep sensitive personal documents out of an initial message."),
    ]),
    "contact-us": ("Contact Us", "Tell us what you want to improve.", "For a project conversation, share the workflow or system involved, the outcome you need, and any timing or implementation constraints.", []),
    "privacy-policy": ("Privacy Policy", "How this website handles information.", "This notice describes the public MASG Technologies website and how information may be handled when you visit or choose to get in touch.", [
        ("Visiting the site", "The website does not ask you to create an account or enter payment details. Hosting providers may process technical information such as IP addresses and request logs to deliver and protect the website."),
        ("When you email us", "If you choose to email an address listed on this website, the receiving mailbox can access the address, message and attachments you send. We use those details to review and respond to your inquiry. Please share only what is necessary."),
        ("Questions about privacy", "Use the business inquiry details on the Contact Us page to ask about your message or request a correction or deletion."),
    ]),
    "terms": ("Terms", "Terms of website use.", "These terms apply when you browse the public MASG Technologies website.", [
        ("Website information", "Service descriptions are general information. Scope, fees, timelines and obligations for any engagement are agreed separately in writing."),
        ("Acceptable use", "Use the website lawfully and respect its availability and the privacy of other people."),
        ("Names and materials", "The MASG Technologies name and logo identify this website. Other names or materials, where present, may belong to their respective owners."),
    ]),
}

def url(slug):
    return f"/{slug}/" if slug else "/"


def link(slug, label, current=None, css=""):
    active = ' aria-current="page"' if slug == current else ""
    style = f' class="{css}"' if css else ""
    return f'<a href="{url(slug)}"{style}{active}>{escape(label)}</a>'


def brand_link(css):
    return f'''<a class="{css}" href="/" aria-label="MASG Technologies home">
      <img src="/assets/masg-brand.webp" alt="" width="1672" height="941">
    </a>'''


def nav(current):
    service_links = "".join(link(slug, data[0], current) for slug, data in SERVICES.items())
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="container header-inner">
  {brand_link("brand")}
  <details class="navigation" open><summary>Menu</summary><nav aria-label="Main navigation">
    {link("", "Home", current)}{link("about-us", "About Us", current)}
    <details class="service-menu"><summary>Services</summary><div class="dropdown">{service_links}</div></details>
    {link("products-solutions", "Products & Solutions", current)}{link("careers", "Careers", current)}
    {link("contact-us", "Contact Us", current, "button nav-button")}
  </nav></details>
</div></header>'''


def footer(current):
    services = "".join(link(slug, data[0], current) for slug, data in SERVICES.items())
    return f'''<footer class="site-footer"><div class="container">
  <div class="footer-main">
    <div>{brand_link("brand")}<p>Innovating. Empowering Business.</p></div>
    <div class="footer-links"><h2>Services</h2>{services}</div>
    <div class="footer-links"><h2>Company</h2>{link("about-us", "About Us", current)}{link("products-solutions", "Products & Solutions", current)}{link("careers", "Careers", current)}{link("contact-us", "Contact Us", current)}</div>
  </div>
  <div class="footer-bottom"><span>© MASG Technologies</span><div>{link("privacy-policy", "Privacy Policy", current)}{link("terms", "Terms", current)}</div></div>
</div></footer>'''


def document(slug, title, description, content):
    return f'''<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{escape(title)}</title><meta name="description" content="{escape(description, quote=True)}">
  <meta name="theme-color" content="#061727">
  <link rel="icon" href="/assets/masg-brand.webp" type="image/webp">
  <link rel="stylesheet" href="/assets/site.css"><script src="/assets/site.js" defer></script>
</head><body>
{nav(slug)}
<main id="main" tabindex="-1">{content}</main>
{footer(slug)}
</body></html>'''


def cta():
    return f'''<section class="container section"><div class="cta">
    <div><h2>What are you working on?</h2><p>Tell us what you want to improve and where you need support.</p></div>
    {link("contact-us", "Talk to us", css="button")}
  </div></section>'''


def home():
    descriptions = [
        "Build applications, APIs and integrations that fit the way your business operates.",
        "Automate repetitive work and test AI against the outcomes that matter to your team.",
        "Move workloads with a plan and make software delivery more reliable.",
        "Clarify priorities, assess your systems and turn decisions into a delivery roadmap.",
    ]
    icons = ("⌘", "✳", "☁", "◇")
    cards = "".join(f'''<a class="service-card" href="{url(slug)}">
      <span class="service-icon" aria-hidden="true">{icon}</span>
      <h3>{escape(data[0])}</h3><p>{escape(description)}</p><span class="card-link">Explore service</span>
    </a>''' for (slug, data), description, icon in zip(SERVICES.items(), descriptions, icons))
    return f'''<section class="hero">
    <div class="container hero-inner"><div class="hero-content">
      <p class="eyebrow"><span></span> Engineering &amp; technology consulting</p>
      <h1>Innovating.<br><em>Empowering business.</em></h1>
      <p class="hero-lead">Build better software, simplify everyday work and modernize the systems your business relies on.</p>
      <div class="actions">{link("contact-us", "Discuss your project", css="button")}<a class="button outline" href="#capabilities">Explore services</a></div>
    </div>
    <img class="hero-image" src="/assets/masg-brand.webp" alt="MASG Technologies logo" width="1672" height="941" fetchpriority="high"></div>
  </section>
  <section class="section container" id="capabilities">
    <div class="section-heading"><p class="eyebrow">Our capabilities</p><h2>Technology that works for your business.</h2><p>Bring in the expertise you need, from the first architecture decision to a release your team can support.</p></div>
    <div class="service-grid">{cards}</div>
  </section>
  <section class="approach"><div class="section container approach-grid">
    <div><p class="eyebrow">How we work</p><h2>Start with a real problem.</h2><p>Define what needs to improve, agree on what success looks like and build in steps your team can validate.</p>{link("about-us", "Get to know MASG Technologies", css="text-link")}</div>
    <div class="approach-steps"><div><h3>Understand the work</h3><p>Map the workflow, identify constraints and define the outcome with the people who own it.</p></div><div><h3>Deliver in stages</h3><p>Build in usable increments, test real scenarios and prepare your team to run what ships.</p></div><div>{link("products-solutions", "See example solutions", css="text-link")}</div></div>
  </div></section>{cta()}'''


def email_address(key, label):
    address = CONTACT[key].strip()
    if not address:
        return "<p>Email address pending.</p>"
    address = escape(address, quote=True)
    return f'<p><a class="text-link" href="mailto:{address}" aria-label="{label}">{address}</a></p>'


def standard_page(slug, content):
    title, headline, description, items = content
    grouped = "".join(f"<article><h2>{escape(name)}</h2><p>{escape(body)}</p></article>" for name, body in items)
    if items:
        grouped = f'<section class="section container detail-grid">{grouped}</section>'
    if slug == "contact-us":
        grouped = f'''<section class="section container detail-grid">
          <article><h2>Business inquiries</h2><p>For technology consulting, delivery and partnerships.</p>{email_address("business_email", "Email business inquiries")}</article>
          <article><h2>Careers inquiries</h2><p>For introductions and questions about working with MASG Technologies.</p>{email_address("careers_email", "Email careers inquiries")}</article>
        </section>'''
    extra = cta() if slug in SERVICES or slug in {"about-us", "products-solutions"} else ""
    if slug == "careers":
        extra = f'<section class="container section"><div class="cta"><div><h2>Careers inquiries</h2>{email_address("careers_email", "Email careers inquiries")}</div></div></section>'
    if slug == "privacy-policy":
        extra = f'<div class="container policy-contact">{link("contact-us", "Contact Us", css="text-link")}</div>'
    return f'''<section class="page-hero"><div class="container">
      <p class="eyebrow">{escape(title)}</p><h1>{escape(headline)}</h1><p>{escape(description)}</p>
    </div></section>{grouped}{extra}'''


def write_page(slug, title, description, content):
    out = DIST / slug
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(document(slug, title, description, content), encoding="utf-8")


write_page("", "MASG Technologies | Software, AI, Cloud & IT Consulting",
           "MASG Technologies provides software development, AI and automation, cloud and DevOps, and IT consulting.", home())
for slug, content in (SERVICES | PAGES).items():
    write_page(slug, f"{content[0]} | MASG Technologies", content[2], standard_page(slug, content))
(DIST / "404.html").write_text(document(None, "Page not found | MASG Technologies", "Page not found.",
    f'<section class="page-hero"><div class="container"><h1>Page not found.</h1>{link("", "Go to homepage", css="button")}</div></section>'), encoding="utf-8")
