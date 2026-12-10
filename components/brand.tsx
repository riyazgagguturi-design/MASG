import Link from "next/link";

export default function Brand() {
  return <Link className="brand" href="/" aria-label="MASG Technologies home">
    <span className="brand-mark" aria-hidden="true"><i/><i/><i/></span>
    <span className="brand-name">MASG<span>TECHNOLOGIES</span></span>
  </Link>;
}
