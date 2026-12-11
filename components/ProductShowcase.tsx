"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";

// Tabbed viewer for real LPG Guru screens (demo account). All screens stay mounted so
// switching cross-fades; keyboard: arrow keys move between tabs (WAI-ARIA tabs pattern).
const screens = [
  {
    id: "hrms",
    label: "HRMS dashboard",
    src: "/images/lpgguru-hrms-dashboard.webp",
    alt: "LPG Guru HRMS dashboard with employee, leave, onboarding and payroll status tiles and quick actions",
    caption: "Employees, leave, onboarding and payroll status at a glance.",
  },
  {
    id: "payroll",
    label: "Payroll",
    src: "/images/lpgguru-payroll.webp",
    alt: "LPG Guru payroll management screen with salaried and commission-based employee tabs and a statutory compliance summary",
    caption: "Salaried and commission-based staff handled in one payroll view.",
  },
  {
    id: "modules",
    label: "All modules",
    src: "/images/lpgguru-modules.webp",
    alt: "LPG Guru home screen listing modules including CRM, IVRS, daily operations, inventory, accounts, tickets, credit management, HRMS and payroll, and billing",
    caption: "CRM, operations, inventory, accounts and HR, reached from one home screen.",
  },
];

export default function ProductShowcase({ detail = true }: { detail?: boolean }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent) => {
    const last = screens.length - 1;
    let next = -1;
    if (e.key === "ArrowRight") next = active === last ? 0 : active + 1;
    if (e.key === "ArrowLeft") next = active === 0 ? last : active - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = last;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="showcase">
      <div className="showcase-tabs" role="tablist" aria-label="LPG Guru screens" onKeyDown={onKey}>
        {screens.map((s, i) => (
          <button
            key={s.id}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`${base}-tab-${s.id}`}
            aria-selected={i === active}
            aria-controls={`${base}-panel`}
            tabIndex={i === active ? 0 : -1}
            className={i === active ? "is-active" : undefined}
            onClick={() => setActive(i)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="showcase-stage">
        <div className="showcase-glow" aria-hidden="true" />
        <div className="hv-window showcase-window" role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${screens[active].id}`}>
          <div className="hv-bar"><i /><i /><i /><span>LPG Guru · {screens[active].label}</span></div>
          <div className="showcase-screens">
            {screens.map((s, i) => (
              <Image
                key={s.id}
                src={s.src}
                alt={i === active ? s.alt : ""}
                aria-hidden={i !== active}
                width={1440}
                height={900}
                sizes="(max-width: 960px) 92vw, 680px"
                className={i === active ? "is-active" : undefined}
              />
            ))}
          </div>
        </div>
        {detail && (
          <div className="showcase-detail" aria-hidden="true">
            <Image src="/images/lpgguru-quick-actions.webp" alt="" width={480} height={480} sizes="200px" />
          </div>
        )}
      </div>
      <p className="showcase-caption" aria-live="polite">
        {screens[active].caption} <span>Demo account screens; figures shown are demo data.</span>
      </p>
    </div>
  );
}
