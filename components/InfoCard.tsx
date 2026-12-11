import Link from "next/link";
import Image from "next/image";
import Icon from "./Icon";

export type InfoItem = { icon: string; image?: string; label: string; value: React.ReactNode; href?: string; external?: boolean; tag?: "live" | "future" };

// Compact fact card used in inner-page heroes (and anywhere a short labelled list is needed).
export default function InfoCard({ title, items, footer }: { title: string; items: InfoItem[]; footer?: React.ReactNode }) {
  return (
    <div className="info-card">
      <p className="info-card-title">{title}</p>
      <ul>
        {items.map((it, i) => {
          const body = (
            <>
              {it.image ? (
                <Image src={it.image} alt="" width={96} height={96} className="info-avatar" />
              ) : (
                <span className={`info-icon${it.tag === "live" ? " is-live" : ""}`}><Icon name={it.icon} size={18} /></span>
              )}
              <span className="info-text">
                <span className="info-label">{it.label}</span>
                <span className="info-value">{it.value}</span>
              </span>
              {it.href && <Icon name={it.external ? "external" : "arrow"} size={16} className="info-go" />}
            </>
          );
          return (
            // index in the key: two directors share the label "Director"
            <li key={`${i}-${it.label}`}>
              {it.href ? (
                it.external || it.href.startsWith("mailto:") || it.href.startsWith("tel:") ? (
                  <a href={it.href} className="info-row" {...(it.external ? { target: "_blank", rel: "noopener" } : {})}>{body}</a>
                ) : (
                  <Link href={it.href} className="info-row">{body}</Link>
                )
              ) : (
                <div className="info-row">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      {footer && <div className="info-card-footer">{footer}</div>}
    </div>
  );
}
