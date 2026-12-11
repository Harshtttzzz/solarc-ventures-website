"use client";

import { useRef, useState } from "react";
import { FORM_BACKEND, company } from "@/lib/site";
import Icon from "./Icon";

// Delivery is set by FORM_BACKEND in lib/site.ts.
// - "mailto" (current): the site is static, so the form validates the enquiry and then opens the
//   visitor's email app with the message addressed to the company inbox. The visitor is told this
//   before and after submitting, so the page never claims a message was sent.
// - "netlify": the same form posts to Netlify Forms (spam filtered, emailed to the team). The page
//   reports "sent" only after Netlify accepts the post; on failure it offers the email route instead.
const NETLIFY = FORM_BACKEND === "netlify";
const FORM_NAME = "contact";
const HONEYPOT = "website-url"; // hidden from people; bots that fill it are rejected by Netlify

type Fields = { name: string; company: string; email: string; phone: string; subject: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

const SUBJECTS = ["General enquiry", "Custom software project", "LPG Guru", "Partnership", "Careers", "Other"];
const MAX_MESSAGE = 1000; // keeps the mailto link under ~2,000 characters, the safe limit for desktop mail clients
const EMPTY: Fields = { name: "", company: "", email: "", phone: "", subject: "", message: "" };

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.phone.trim() && !/^\+?[\d\s()-]{7,18}$/.test(f.phone.trim())) e.phone = "Please enter a valid phone number, or leave it blank.";
  if (!f.subject) e.subject = "Please choose a subject.";
  if (f.message.trim().length < 10) e.message = "Please tell us a little more (at least 10 characters).";
  return e;
}

export default function ContactForm() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<null | string>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "delivered" | "failed">("idle");
  const summaryRef = useRef<HTMLDivElement>(null);

  const set = (k: keyof Fields) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = ev.target.value;
    setFields((f) => ({ ...f, [k]: value }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (status === "sending") return;
    const e = validate(fields);
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    const lines = [`Name: ${fields.name.trim()}`];
    if (fields.company.trim()) lines.push(`Company: ${fields.company.trim()}`);
    lines.push(`Email: ${fields.email.trim()}`);
    if (fields.phone.trim()) lines.push(`Phone: ${fields.phone.trim()}`);
    lines.push("", fields.message.trim());
    const body = lines.join("\n");
    const href = `mailto:${company.email}?subject=${encodeURIComponent(`[Website] ${fields.subject}: ${fields.name.trim()}`)}&body=${encodeURIComponent(body)}`;
    if (!NETLIFY) {
      setSent(href);
      window.location.href = href;
      return;
    }
    setStatus("sending");
    try {
      const data = new URLSearchParams({ "form-name": FORM_NAME, [HONEYPOT]: new FormData(ev.currentTarget).get(HONEYPOT)?.toString() ?? "" });
      (Object.keys(fields) as (keyof Fields)[]).forEach((k) => data.append(k, fields[k].trim()));
      // Netlify uses the "subject" field as the notification email's subject line and "email" as its Reply-To.
      data.set("subject", `[Website] ${fields.subject}: ${fields.name.trim()}`);
      const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: data.toString() });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("delivered");
    } catch {
      setSent(href); // keeps the email route available on the error message
      setStatus("failed");
      requestAnimationFrame(() => summaryRef.current?.focus());
    }
  };

  const reset = () => { setSent(null); setStatus("idle"); setFields(EMPTY); };

  if (status === "delivered") {
    return (
      <div className="form-success" role="status" aria-live="polite">
        <span className="success-icon"><Icon name="check" size={28} /></span>
        <h3>Thank you, your message has been sent</h3>
        <p>
          Your enquiry has reached our team. We will reply to <strong>{fields.email.trim()}</strong>.
        </p>
        <p className="muted">
          Need to add something? Write to <a href={`mailto:${company.email}`}>{company.email}</a> or call{" "}
          <a href={company.phoneHref}>{company.phoneDisplay}</a>.
        </p>
        <button type="button" className="btn btn-outline" onClick={reset}>
          Write Another Message
        </button>
      </div>
    );
  }

  if (sent && !NETLIFY) {
    return (
      <div className="form-success" role="status" aria-live="polite">
        <span className="success-icon"><Icon name="check" size={28} /></span>
        <h3>Your message is ready to send</h3>
        <p>
          Your email app should now be open with your enquiry addressed to <strong>{company.email}</strong>. Press send in
          your email app to deliver it. We have not received it until you do.
        </p>
        <p className="muted">
          Nothing opened? <a href={sent}>Open the email again</a>, write to{" "}
          <a href={`mailto:${company.email}`}>{company.email}</a> directly, or call{" "}
          <a href={company.phoneHref}>{company.phoneDisplay}</a>.
        </p>
        <button type="button" className="btn btn-outline" onClick={reset}>
          Write Another Message
        </button>
      </div>
    );
  }

  const errorList = Object.entries(errors).filter(([, v]) => v) as [keyof Fields, string][];
  const field = (k: keyof Fields) => ({
    id: `f-${k}`,
    name: k,
    value: fields[k],
    onChange: set(k),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `f-${k}-err` : undefined,
  });
  const err = (k: keyof Fields) => errors[k] && <p className="field-error" id={`f-${k}-err`}>{errors[k]}</p>;

  return (
    <form
      className="contact-form"
      onSubmit={submit}
      noValidate
      {...(NETLIFY ? { name: FORM_NAME, method: "POST", "data-netlify": "true", "netlify-honeypot": HONEYPOT } : {})}
    >
      {NETLIFY && (
        <>
          <input type="hidden" name="form-name" value={FORM_NAME} />
          <p className="visually-hidden" aria-hidden="true">
            <label>Leave this field empty <input name={HONEYPOT} tabIndex={-1} autoComplete="off" /></label>
          </p>
        </>
      )}
      {status === "failed" && sent && (
        <div className="form-errors" ref={summaryRef} tabIndex={-1} role="alert">
          <p>Your message could not be sent just now.</p>
          <ul>
            <li><a href={sent}>Send it from your email app instead</a> (your message is already filled in), or</li>
            <li>try again in a moment, or call <a href={company.phoneHref}>{company.phoneDisplay}</a>.</li>
          </ul>
        </div>
      )}
      {errorList.length > 0 && (
        <div className="form-errors" ref={summaryRef} tabIndex={-1} role="alert">
          <p>Please check {errorList.length === 1 ? "one field" : `${errorList.length} fields`}:</p>
          <ul>{errorList.map(([k, v]) => <li key={k}><a href={`#f-${k}`}>{v}</a></li>)}</ul>
        </div>
      )}

      <div className="form-row">
        <div className="field">
          <label htmlFor="f-name">Name <span aria-hidden="true">*</span></label>
          <input type="text" autoComplete="name" required {...field("name")} />
          {err("name")}
        </div>
        <div className="field">
          <label htmlFor="f-company">Company</label>
          <input type="text" autoComplete="organization" {...field("company")} />
        </div>
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor="f-email">Email <span aria-hidden="true">*</span></label>
          <input type="email" autoComplete="email" inputMode="email" required {...field("email")} />
          {err("email")}
        </div>
        <div className="field">
          <label htmlFor="f-phone">Phone</label>
          <input type="tel" autoComplete="tel" inputMode="tel" {...field("phone")} />
          {err("phone")}
        </div>
      </div>

      <div className="field">
        <label htmlFor="f-subject">Subject <span aria-hidden="true">*</span></label>
        <select required {...field("subject")}>
          <option value="">Choose a subject</option>
          {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {err("subject")}
      </div>

      <div className="field">
        <label htmlFor="f-message">Message <span aria-hidden="true">*</span></label>
        <textarea rows={6} required maxLength={MAX_MESSAGE} {...field("message")} />
        <p className="field-hint" aria-live="polite">{fields.message.length}/{MAX_MESSAGE} characters. For longer details or attachments, email us directly.</p>
        {err("message")}
      </div>

      {NETLIFY ? (
        <>
          <p className="form-note">
            <Icon name="mail" size={16} /> Your message goes straight to our team at {company.email}.
          </p>
          <button type="submit" className="btn btn-primary btn-lg" disabled={status === "sending"} aria-busy={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send Message"} <Icon name="arrow" size={18} />
          </button>
        </>
      ) : (
        <>
          <p className="form-note">
            <Icon name="mail" size={16} /> Submitting opens your email app with this message addressed to {company.email}. You then press send.
          </p>
          <button type="submit" className="btn btn-primary btn-lg">
            Compose Email <Icon name="arrow" size={18} />
          </button>
        </>
      )}
    </form>
  );
}
