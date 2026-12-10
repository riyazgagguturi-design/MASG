import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Brand from "@/frontend/components/brand";
import Navigation from "@/frontend/components/navigation";
import { companyLinks, href, services, tagline } from "@/frontend/content";
import "./globals.css";

const description = "MASG Technologies provides software development, AI and automation, cloud and DevOps, and IT consulting.";
export const metadata: Metadata = {
  title: { default: "MASG Technologies | Software, AI, Cloud & IT Consulting", template: "%s | MASG Technologies" },
  description,
  icons: { icon: "/assets/masg-icon.png" },
  openGraph: { type: "website", siteName: "MASG Technologies", description },
};
export const viewport: Viewport = { themeColor: "#090f20" };

export default function Layout({ children }: { children: React.ReactNode }) {
  const serviceLinks: [string, string][] = Object.entries(services).map(([slug, page]) => [href(slug), page.title]);
  return <html lang="en"><body>
    <Navigation serviceLinks={serviceLinks}/>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="site-footer"><div className="container">
      <div className="footer-main">
        <div><Brand/><p>{tagline}</p></div>
        <div className="footer-links"><h2>Services</h2>{serviceLinks.map(([url, title]) =>
          <Link key={url} href={url}>{title}</Link>)}</div>
        <div className="footer-links"><h2>Company</h2>{companyLinks.map(([slug, title]) =>
          <Link key={slug} href={href(slug)}>{title}</Link>)}</div>
      </div>
      <div className="footer-bottom"><span>© MASG Technologies</span><div>
        <Link href="/privacy-policy/">Privacy Policy</Link><Link href="/terms/">Terms</Link>
      </div></div>
    </div></footer>
  </body></html>;
}
