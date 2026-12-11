import Link from "next/link";
import Icon from "./Icon";
import { company } from "@/lib/site";

// Closing enquiry panel: the invitation on the left, the real ways to reach the company on the right.
export default function CtaBand({
  title = "Let's Build Something That Moves Your Business Forward.",
  text = "Have an operational challenge or a business idea? Let's explore how technology can help you achieve more.",
  cta = "Get in Touch",
  tone = "blue",
}: {
  title?: string;
  text?: string;
  cta?: string;
  tone?: "blue" | "mint" | "sage" | "lavender";
}) {
  return (
    <section className="section cta-section">
      <div className="container">
        <div className={`cta-panel bg-${tone}`}>
          <div className="cta-copy">
            <p className="label">Start a conversation</p>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="cta-contact">
            <a href={`mailto:${company.email}`}><Icon name="mail" size={18} /> {company.email}</a>
            <a href={company.phoneHref}><Icon name="phone" size={18} /> {company.phoneDisplay}</a>
            <Link href="/contact-us" className="btn btn-primary btn-lg">
              {cta} <Icon name="arrow" size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
