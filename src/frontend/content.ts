import content from "@/frontend/content/site.json";

export type SitePage = {
  title: string;
  headline: string;
  description: string;
  items: string[][];
};

export const services: Record<string, SitePage> = content.services;
export const pages: Record<string, SitePage> = content.pages;
export const tagline = content.tagline;
export const pillars = content.brand_pillars;
export const companyLinks = [
  ["about-us", "About Us"],
  ["products-solutions", "Products & Solutions"],
  ["careers", "Careers"],
  ["contact-us", "Contact Us"],
];
export const href = (slug: string) => slug ? `/${slug}/` : "/";
