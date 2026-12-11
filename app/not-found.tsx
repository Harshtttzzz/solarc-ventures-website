import Link from "next/link";
import Icon from "@/components/Icon";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="section not-found">
      <div className="container center">
        <p className="label">404</p>
        <h1>We couldn&apos;t find that page</h1>
        <p className="lead">The page may have moved. These links will get you back on track.</p>
        <div className="btn-row btn-row-center">
          <Link href="/" className="btn btn-primary">Go to Home <Icon name="arrow" size={18} /></Link>
          <Link href="/contact-us" className="btn btn-outline">Contact Us</Link>
        </div>
      </div>
    </section>
  );
}
