import Link from "next/link";

export default function NotFound() {
  return <section className="page-hero"><div className="container">
    <h1>Page not found.</h1><Link className="button" href="/">Go to homepage</Link>
  </div></section>;
}
