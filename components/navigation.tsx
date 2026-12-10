"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Brand from "./brand";

export default function Navigation({ serviceLinks }: { serviceLinks: [string, string][] }) {
  const pathname = usePathname();
  const navigation = useRef<HTMLDetailsElement>(null);
  const services = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const nav = navigation.current!;
    const menu = services.current!;
    const breakpoint = matchMedia("(max-width: 820px)");
    const reset = () => { nav.open = !breakpoint.matches; menu.open = false; };
    const outside = (event: MouseEvent) => {
      if (!menu.contains(event.target as Node)) menu.open = false;
      if (breakpoint.matches && !nav.contains(event.target as Node)) nav.open = false;
    };
    reset();
    breakpoint.addEventListener("change", reset);
    document.addEventListener("click", outside);
    return () => {
      breakpoint.removeEventListener("change", reset);
      document.removeEventListener("click", outside);
    };
  }, []);

  useEffect(() => {
    if (services.current) services.current.open = false;
    if (navigation.current && matchMedia("(max-width: 820px)").matches) navigation.current.open = false;
  }, [pathname]);

  const navLink = (href: string, label: string, className?: string) =>
    <Link key={href} className={className} href={href}
      aria-current={pathname.replace(/\/$/, "") === href.replace(/\/$/, "") ? "page" : undefined}>{label}</Link>;

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header"><div className="container header-inner">
      <Brand/>
      <details className="navigation" ref={navigation} open onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        const open = services.current?.open ? services.current
          : matchMedia("(max-width: 820px)").matches ? navigation.current : null;
        if (open?.open) {
          open.open = false;
          open.querySelector("summary")?.focus();
        }
      }}><summary>Menu</summary><nav aria-label="Main navigation">
        {navLink("/", "Home")}
        {navLink("/about-us/", "About Us")}
        <details className="service-menu" ref={services}><summary>Services</summary><div className="dropdown">
          {navLink("/services/", "All services")}
          {serviceLinks.map(([url, label]) => navLink(url, label))}
        </div></details>
        {navLink("/products-solutions/", "Products & Solutions")}
        {navLink("/careers/", "Careers")}
        {navLink("/contact-us/", "Contact Us", "button nav-button")}
      </nav></details>
    </div></header>
  </>;
}
