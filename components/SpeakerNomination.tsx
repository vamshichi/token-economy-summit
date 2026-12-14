"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Check, ArrowRight } from "lucide-react";
import { useRegistrationModal } from "./RegistrationModalProvider";

const sessionFormats = [
  "Keynote",
  "Panel Discussion",
  "Fireside Chat",
  "Practitioner Case Study",
  "Technical Presentation",
  "Product Demonstration",
  "Workshop / Masterclass",
  "Open to Recommendation",
];

const agendaThemes = [
  "Real-World Asset (RWA) Tokenization",
  "Stablecoins & Digital Payments",
  "CBDCs & Tokenized Deposits",
  "Institutional Digital Assets",
  "Cross-Border Payments",
  "Digital Asset Custody",
  "Blockchain Infrastructure",
  "Tokenized Financial Markets",
  "Digital Asset Regulation & Compliance",
  "DeFi & Decentralized Finance",
  "Cybersecurity & Digital Asset Risk",
  "Programmable Money",
  "AI & Blockchain Convergence",
  "Enterprise Blockchain Adoption",
  "Other",
];

const initialForm = {
  nomineeName: "",
  currentTitle: "",
  organisation: "",
  email: "",
  phone: "",
  linkedin: "",
  nominatedBy: "",
  sessionFormat: "",
  agendaTheme: "",
  proposedTopic: "",
  biography: "",
  experience: "",
  profileLink: "",
  consent: false,
};

export default function SpeakerNomination() {
  const { closeRegistration } = useRegistrationModal();

  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const updateField = (
    field: keyof typeof initialForm,
    value: string | boolean
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!form.consent) {
      setErrorMessage(
        "Please confirm the nomination consent before submitting."
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/speaker-nomination", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to submit nomination.");
      }

      setSubmitted(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ---------- SUCCESS ---------- */
  if (submitted) {
    return (
      <div className="sn">
        <style>{css}</style>
        <div className="sn-success">
          <div className="sn-success-icon">
            <Check size={32} strokeWidth={2} />
          </div>

          <p className="sn-eyebrow">Nomination received</p>

          <h3 className="sn-success-title">
            Thank you for your <em>nomination.</em>
          </h3>

          <p className="sn-success-text">
            Our content team has received your nomination for The Token Economy
            Summit &amp; Expo 2027. The team will review the submission and
            contact the nominee or nominator if there is a suitable speaking
            opportunity.
          </p>

          <p className="sn-success-note">
            Submission does not guarantee a speaking opportunity.
          </p>

          <button
            type="button"
            className="sn-btn sn-btn-ghost"
            onClick={closeRegistration}
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  /* ---------- FORM ---------- */
  return (
    <div className="sn">
      <style>{css}</style>

      <form onSubmit={handleSubmit}>
       
        {/* 01 Nominee */}
        <div className="sn-section-head">
          <span className="sn-step">01</span>
          <h3>Nominee details</h3>
        </div>

        <div className="sn-grid">
          <Field label="Nominee full name" required>
            <input
              className="sn-input"
              type="text"
              required
              placeholder="Jane Doe"
              value={form.nomineeName}
              onChange={(e) => updateField("nomineeName", e.target.value)}
            />
          </Field>

          <Field label="Current title" required>
            <input
              className="sn-input"
              type="text"
              required
              placeholder="Chief Digital Officer"
              value={form.currentTitle}
              onChange={(e) => updateField("currentTitle", e.target.value)}
            />
          </Field>

          <Field label="Organisation" required>
            <input
              className="sn-input"
              type="text"
              required
              placeholder="Acme Bank"
              value={form.organisation}
              onChange={(e) => updateField("organisation", e.target.value)}
            />
          </Field>

          <Field label="Professional email" required>
            <input
              className="sn-input"
              type="email"
              required
              placeholder="name@company.com"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
            />
          </Field>

          <Field label="Phone number">
            <input
              className="sn-input"
              type="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
            />
          </Field>

          <Field label="LinkedIn profile">
            <input
              className="sn-input"
              type="url"
              placeholder="https://linkedin.com/in/…"
              value={form.linkedin}
              onChange={(e) => updateField("linkedin", e.target.value)}
            />
          </Field>

          <Field
            label="Nominated by"
            helper="Complete if submitting on behalf of someone else."
            full
          >
            <input
              className="sn-input"
              type="text"
              value={form.nominatedBy}
              onChange={(e) => updateField("nominatedBy", e.target.value)}
            />
          </Field>
        </div>

        {/* 02 Opportunity */}
        <div className="sn-section-head" style={{ marginTop: 34 }}>
          <span className="sn-step">02</span>
          <h3>Speaking opportunity</h3>
        </div>

        <div className="sn-grid">
          <Field label="Proposed session format" required>
            <SelectBox
              value={form.sessionFormat}
              options={sessionFormats}
              onChange={(v) => updateField("sessionFormat", v)}
            />
          </Field>

          <Field label="Relevant agenda theme" required>
            <SelectBox
              value={form.agendaTheme}
              options={agendaThemes}
              onChange={(v) => updateField("agendaTheme", v)}
            />
          </Field>
        </div>

        {/* 03 Point of view */}
        <div className="sn-section-head" style={{ marginTop: 34 }}>
          <span className="sn-step">03</span>
          <h3>Point of view</h3>
        </div>

        <div className="sn-stack">
          <Field
            label="Proposed topic or point of view"
            helper="Share a working title and the key insight the speaker would bring to the event."
            required
          >
            <textarea
              className="sn-input sn-textarea"
              rows={4}
              required
              value={form.proposedTopic}
              onChange={(e) => updateField("proposedTopic", e.target.value)}
            />
          </Field>

          <Field
            label="Short biography"
            helper="Suggested length: 100–150 words."
            required
          >
            <textarea
              className="sn-input sn-textarea"
              rows={5}
              required
              value={form.biography}
              onChange={(e) => updateField("biography", e.target.value)}
            />
          </Field>

          <Field label="Relevant experience / credentials">
            <textarea
              className="sn-input sn-textarea"
              rows={4}
              value={form.experience}
              onChange={(e) => updateField("experience", e.target.value)}
            />
          </Field>

          <Field label="Profile or headshot link">
            <input
              className="sn-input"
              type="url"
              placeholder="https://…"
              value={form.profileLink}
              onChange={(e) => updateField("profileLink", e.target.value)}
            />
          </Field>
        </div>

        {/* 04 Confirmation */}
        <div className="sn-section-head" style={{ marginTop: 34 }}>
          <span className="sn-step">04</span>
          <h3>Confirmation</h3>
        </div>

        <div className="sn-consent">
          <label className="sn-check">
            <input
              type="checkbox"
              required
              checked={form.consent}
              onChange={(e) => updateField("consent", e.target.checked)}
            />
            <span className="sn-box">
              <Check size={12} strokeWidth={3} />
            </span>
            <span className="sn-check-text">
              I confirm that the nominee may be contacted regarding this
              submission, or that I am submitting my own details.{" "}
              <span className="sn-req">*</span>
            </span>
          </label>
        </div>

        {errorMessage && (
          <p role="alert" className="sn-error">
            {errorMessage}
          </p>
        )}

        <button type="submit" className="sn-btn" disabled={isSubmitting}>
          {isSubmitting ? "Submitting…" : "Submit Speaker Nomination"}
          {!isSubmitting && <ArrowRight size={18} />}
        </button>

        <p className="sn-fineprint">
          Submission does not guarantee a speaking opportunity. Our content
          team will review the submission and contact the nominee or nominator
          where there is a suitable opportunity.
        </p>
      </form>
    </div>
  );
}

/* ---------- Field wrapper ---------- */

function Field({
  label,
  helper,
  required = false,
  full = false,
  children,
}: {
  label: string;
  helper?: string;
  required?: boolean;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`sn-field${full ? " sn-full" : ""}`}>
      <span className="sn-label">
        {label}
        {required && <span className="sn-req"> *</span>}
      </span>
      {children}
      {helper && <span className="sn-helper">{helper}</span>}
    </label>
  );
}

/* ---------- Select ---------- */

function SelectBox({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="sn-select-wrap">
      <select
        className="sn-input sn-select"
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="" disabled>
          Select an option
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <svg
        className="sn-chevron"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6 9l6 6 6-6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/* ---------- Styles (scoped, no Tailwind needed) ---------- */

const css = `
.sn {
  --gold: #D9B574;
  --ivory: #F7F4ED;
  --muted: #C1C8D2;
  --dim: #8E98A8;
  --line: rgba(255,255,255,.12);
  --panel: rgba(255,255,255,.03);
  color: var(--ivory);
  font-family: "Manrope", system-ui, sans-serif;
  box-sizing: border-box;
}
.sn *, .sn *::before, .sn *::after { box-sizing: border-box; }

/* Intro */
.sn-intro { margin-bottom: 32px; }
.sn-eyebrow {
  margin: 0;
  color: var(--gold);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .16em;
  text-transform: uppercase;
}
.sn-headline {
  margin: 14px 0 0;
  font-family: "Instrument Serif", Georgia, serif;
  font-weight: 400;
  font-size: clamp(34px, 7vw, 46px);
  line-height: 1.02;
  letter-spacing: -.025em;
}
.sn-headline em { font-style: italic; color: var(--gold); }
.sn-lead { margin: 16px 0 0; color: var(--muted); font-size: 14px; line-height: 1.75; }
.sn-meta {
  margin-top: 20px;
  padding-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 32px;
  border-top: 1px solid var(--line);
}
.sn-meta > div { display: flex; flex-direction: column; gap: 4px; }
.sn-meta-label {
  color: var(--dim);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .14em;
  text-transform: uppercase;
}
.sn-meta-value { font-size: 14px; font-weight: 600; }
.sn-note {
  margin: 20px 0 0;
  padding-left: 16px;
  color: var(--dim);
  font-size: 13px;
  line-height: 1.7;
  border-left: 2px solid rgba(217,181,116,.5);
}
.sn-req { color: var(--gold); }

/* Section heads */
.sn-section-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 12px;
  margin-bottom: 18px;
  border-bottom: 1px solid rgba(217,181,116,.25);
}
.sn-section-head h3 {
  margin: 0;
  font-family: "Instrument Serif", Georgia, serif;
  font-weight: 400;
  font-size: 24px;
  letter-spacing: -.01em;
}
.sn-step { color: var(--gold); font-size: 11px; font-weight: 700; letter-spacing: .1em; }

/* Grid + inputs */
.sn-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 14px;
}
.sn-stack { display: flex; flex-direction: column; gap: 20px; }
.sn-full { grid-column: 1 / -1; }
.sn-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.sn-label {
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .1em;
  text-transform: uppercase;
}
.sn-helper { color: var(--dim); font-size: 12px; line-height: 1.6; }
.sn-input {
  width: 100%;
  min-height: 48px;
  padding: 0 14px;
  color: var(--ivory);
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 0;
  font: inherit;
  font-size: 14px;
  outline: none;
  transition: border-color .18s ease, background .18s ease, box-shadow .18s ease;
}
.sn-input::placeholder { color: rgba(193,200,210,.38); }
.sn-input:hover { border-color: rgba(217,181,116,.4); }
.sn-input:focus {
  border-color: var(--gold);
  background: rgba(217,181,116,.05);
  box-shadow: 0 0 0 3px rgba(217,181,116,.14);
}
.sn-textarea {
  min-height: 110px;
  padding: 12px 14px;
  line-height: 1.7;
  resize: vertical;
}
.sn-select-wrap { position: relative; }
.sn-select {
  appearance: none;
  -webkit-appearance: none;
  padding-right: 40px;
  cursor: pointer;
}
.sn-select:invalid { color: rgba(193,200,210,.5); }
.sn-select option { background: #0b1828; color: var(--ivory); }
.sn-chevron {
  position: absolute;
  right: 12px;
  top: 50%;
  width: 18px;
  height: 18px;
  transform: translateY(-50%);
  color: var(--gold);
  pointer-events: none;
}

/* Consent */
.sn-consent {
  padding: 18px;
  border: 1px solid var(--line);
  background: var(--panel);
}
.sn-check {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  cursor: pointer;
}
.sn-check input {
  position: absolute;
  opacity: 0;
  width: 20px;
  height: 20px;
  margin: 0;
  cursor: pointer;
}
.sn-box {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: transparent;
  border: 1px solid rgba(255,255,255,.3);
  transition: all .16s ease;
}
.sn-check input:checked + .sn-box { color: #101722; background: var(--gold); border-color: var(--gold); }
.sn-check input:focus-visible + .sn-box { box-shadow: 0 0 0 3px rgba(217,181,116,.35); }
.sn-check-text { color: var(--muted); font-size: 12.5px; line-height: 1.7; }

/* Error */
.sn-error {
  margin: 20px 0 0;
  padding: 14px 16px;
  color: #ff9a9a;
  background: rgba(255,90,90,.08);
  border: 1px solid rgba(255,90,90,.35);
  font-size: 13px;
  line-height: 1.6;
}

/* Buttons */
.sn-btn {
  width: 100%;
  min-height: 54px;
  margin-top: 26px;
  padding: 0 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  color: #101722;
  background: var(--gold);
  border: 1px solid var(--gold);
  font: inherit;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: .12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background .18s ease, transform .18s ease, opacity .18s ease;
}
.sn-btn:hover:not(:disabled) { background: var(--ivory); transform: translateY(-2px); }
.sn-btn:focus-visible { outline: 2px solid var(--ivory); outline-offset: 3px; }
.sn-btn:disabled { opacity: .5; cursor: not-allowed; }
.sn-btn-ghost {
  width: auto;
  margin-top: 28px;
  color: var(--ivory);
  background: transparent;
  border-color: rgba(217,181,116,.5);
}
.sn-btn-ghost:hover:not(:disabled) { background: rgba(217,181,116,.12); }

.sn-fineprint {
  margin: 16px 0 0;
  text-align: center;
  color: var(--dim);
  font-size: 11.5px;
  line-height: 1.7;
}

/* Success */
.sn-success { padding: 12px 0; text-align: center; display: flex; flex-direction: column; align-items: center; }
.sn-success-icon {
  width: 72px;
  height: 72px;
  margin-bottom: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gold);
  border: 1px solid rgba(217,181,116,.5);
  border-radius: 50%;
  background: rgba(217,181,116,.08);
}
.sn-success-title {
  margin: 14px 0 0;
  font-family: "Instrument Serif", Georgia, serif;
  font-weight: 400;
  font-size: clamp(30px, 6vw, 40px);
  line-height: 1.08;
  letter-spacing: -.02em;
}
.sn-success-title em { color: var(--gold); }
.sn-success-text { max-width: 440px; margin: 18px 0 0; color: var(--muted); font-size: 14px; line-height: 1.8; }
.sn-success-note { margin: 14px 0 0; color: var(--dim); font-size: 12px; }

/* Mobile */
@media (max-width: 540px) {
  .sn-grid { grid-template-columns: minmax(0, 1fr); }
  .sn-consent { padding: 14px; }
  .sn-section-head h3 { font-size: 22px; }
  .sn-input { font-size: 16px; } /* prevents iOS zoom on focus */
}

@media (prefers-reduced-motion: reduce) {
  .sn *, .sn *::before, .sn *::after { transition: none !important; }
}
`;