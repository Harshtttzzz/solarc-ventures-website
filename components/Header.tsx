"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { company, nav } from "@/lib/site";
import Icon from "./Icon";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <a href="#main" className="skip-link">Skip to content</a>
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Solarc Ventures home">
          <Image src="/images/solarc-logo-navy.png" alt="Solarc Ventures Pvt. Ltd." width={176} height={40} priority />
        </Link>

        <nav className="main-nav" aria-label="Main">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={isActive(item.href) ? "active" : undefined} aria-current={isActive(item.href) ? "page" : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link href="/contact-us" className="btn btn-primary btn-sm header-cta">Let&apos;s Talk <Icon name="arrow" size={16} /></Link>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>

      <div id="mobile-menu" className={`mobile-menu${open ? " is-open" : ""}`} inert={!open} aria-hidden={!open}>
        <nav aria-label="Mobile">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={isActive(item.href) ? "active" : undefined} aria-current={isActive(item.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                  {item.label}
                  <Icon name="arrow" size={18} />
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/contact-us" className="btn btn-primary btn-block btn-lg" onClick={() => setOpen(false)}>Let&apos;s Talk <Icon name="arrow" size={18} /></Link>
          <div className="mobile-menu-contact">
            <a href={`mailto:${company.email}`}><Icon name="mail" size={18} /> {company.email}</a>
            <a href={company.phoneHref}><Icon name="phone" size={18} /> {company.phoneDisplay}</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
