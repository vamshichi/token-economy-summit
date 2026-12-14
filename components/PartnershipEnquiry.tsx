"use client";

import { useState, type FormEvent } from "react";
import { Check, ArrowRight } from "lucide-react";
import { useRegistrationModal } from "./RegistrationModalProvider";

const sponsorInterests = [
  "Exhibition Booth",
  "Thought Leadership / Speaking Opportunities",
  "Branding & Logo Visibility",
  "One-to-One Business Meetings",
  "Hosted Roundtables",
  "Product Demonstrations",
  "Workshops & Masterclasses",
  "Strategic Partnerships",
];

const sponsorLevels = [
  "Title Partner",
  "Platinum Partner",
  "Gold Partner",
  "Silver Partner",
  "Exhibitor Partner",
];

const initialForm = {
  fullName: "",
  companyName: "",
  title: "",
  phone: "",
  businessEmail: "",
  companyWebsite: "",
  sponsorInterest: [] as string[],
  sponsorLevel: [] as string[],
  sponsorObjectives: "",
};

export default function PartnershipEnquiry() {
  const { closeRegistration } = useRegistrationModal();

  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const updateField = (
    field: keyof typeof initialForm,
    value: string | string[]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleInterest = (option: string) => {
    setForm((prev) => ({
      ...prev,
      sponsorInterest: prev.sponsorInterest.includes(option)
        ? prev.sponsorInterest.filter((item) => item !== option)
        : [...prev.sponsorInterest, option],
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (form.sponsorInterest.length === 0) {
      setErrorMessage("Please select at least one partnership opportunity.");
      return;
    }

    if (form.sponsorLevel.length === 0) {
      setErrorMessage("Please select your preferred partnership level.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/partnership-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to submit your enquiry.");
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
      <div className="pe">
        <style>{css}</style>
        <div className="pe-success">
          <div className="pe-success-icon">
            <Check size={32} strokeWidth={2} />
          </div>

          <p className="pe-eyebrow">Enquiry received</p>

          <h3 className="pe-success-title">
            Let’s build the future of <em>value together.</em>
          </h3>

          <p className="pe-success-text">
            Thank you for your interest in partnering with The Token Economy
            Summit &amp; Expo 2027. Our partnerships team will contact you
            shortly to discuss the opportunities.
          </p>

          <button
            type="button"
            className="pe-btn pe-btn-ghost"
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
    <div className="pe">
      <style>{css}</style>

      <form onSubmit={handleSubmit}>
        {/* Intro */}
        <div className="pe-intro">
          <p className="pe-eyebrow">Partner with us · Mumbai 2027</p>
          <p className="pe-lead">
            Tell us about your organisation and goals. Fields marked{" "}
            <span className="pe-req">*</span> are mandatory.
          </p>
        </div>

        {/* 01 Details */}
        <div className="pe-section-head">
          <span className="pe-step">01</span>
          <h3>Your details</h3>
        </div>

        <div className="pe-grid">
          <Field label="Full name" required>
            <input
              className="pe-input"
              type="text"
              required
              autoComplete="name"
              placeholder="Jane Doe"
              value={form.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
            />
          </Field>

          <Field label="Company name" required>
            <input
              className="pe-input"
              type="text"
              required
              autoComplete="organization"
              placeholder="Acme Bank"
              value={form.companyName}
              onChange={(e) => updateField("companyName", e.target.value)}
            />
          </Field>

          <Field label="Job title" required>
            <input
              className="pe-input"
              type="text"
              required
              autoComplete="organization-title"
              placeholder="Head of Partnerships"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
            />
          </Field>

          <Field label="Phone number" required>
            <input
              className="pe-input"
              type="tel"
              required
              autoComplete="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
            />
          </Field>

          <Field label="Business email" required>
            <input
              className="pe-input"
              type="email"
              required
              autoComplete="email"
              placeholder="name@company.com"
              value={form.businessEmail}
              onChange={(e) => updateField("businessEmail", e.target.value)}
            />
          </Field>

          <Field label="Company website">
            <input
              className="pe-input"
              type="url"
              autoComplete="url"
              placeholder="https://company.com"
              value={form.companyWebsite}
              onChange={(e) => updateField("companyWebsite", e.target.value)}
            />
          </Field>
        </div>

        {/* 02 Opportunities */}
        <div className="pe-section-head" style={{ marginTop: 34 }}>
          <span className="pe-step">02</span>
          <h3>Partnership opportunities</h3>
          <span className="pe-count">
            {form.sponsorInterest.length} selected
          </span>
        </div>

        <p className="pe-hint">
          What would your organisation like to explore? Select all that apply.
        </p>

        <div
          className="pe-chips"
          role="group"
          aria-label="Partnership opportunities"
        >
          {sponsorInterests.map((option) => (
            <label key={option} className="pe-chip">
              <input
                type="checkbox"
                checked={form.sponsorInterest.includes(option)}
                onChange={() => toggleInterest(option)}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>

        {/* 03 Level */}
        <div className="pe-section-head" style={{ marginTop: 34 }}>
          <span className="pe-step">03</span>
          <h3>Preferred level</h3>
        </div>

        <p className="pe-hint">
          Select the partnership category you are interested in.
        </p>

        <div
          className="pe-levels"
          role="radiogroup"
          aria-label="Preferred partnership level"
        >
          {sponsorLevels.map((level) => (
            <label key={level} className="pe-level">
              <input
                type="radio"
                name="sponsorLevel"
                required
                checked={form.sponsorLevel[0] === level}
                onChange={() => updateField("sponsorLevel", [level])}
              />
              <span className="pe-level-body">
                <span className="pe-dot" />
                {level}
              </span>
            </label>
          ))}
        </div>

        {/* 04 Objectives */}
        <div className="pe-section-head" style={{ marginTop: 34 }}>
          <span className="pe-step">04</span>
          <h3>Your objectives</h3>
        </div>

        <p className="pe-hint">
          Tell us what you want to achieve through your participation.
        </p>

        <textarea
          className="pe-input pe-textarea"
          rows={4}
          value={form.sponsorObjectives}
          onChange={(e) => updateField("sponsorObjectives", e.target.value)}
          placeholder="Your organisation, partnership goals, target audience or any specific requirements…"
        />

        {errorMessage && (
          <p role="alert" className="pe-error">
            {errorMessage}
          </p>
        )}

        <button type="submit" className="pe-btn" disabled={isSubmitting}>
          {isSubmitting ? "Submitting…" : "Submit Partnership Enquiry"}
          {!isSubmitting && <ArrowRight size={18} />}
        </button>

        <p className="pe-fineprint">
          Our partnerships team will get in touch to discuss suitable
          opportunities.
        </p>
      </form>
    </div>
  );
}

/* ---------- Field wrapper ---------- */

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="pe-field">
      <span className="pe-label">
        {label}
        {required && <span className="pe-req"> *</span>}
      </span>
      {children}
    </label>
  );
}

/* ---------- Styles (scoped, no Tailwind needed) ---------- */

const css = `
.pe {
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
.pe *, .pe *::before, .pe *::after { box-sizing: border-box; }

.pe-intro { margin-bottom: 28px; }
.pe-eyebrow {
  margin: 0;
  color: var(--gold);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .16em;
  text-transform: uppercase;
}
.pe-lead { margin: 10px 0 0; color: var(--muted); font-size: 14px; line-height: 1.7; }
.pe-req { color: var(--gold); }

/* Section heads */
.pe-section-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 12px;
  margin-bottom: 18px;
  border-bottom: 1px solid rgba(217,181,116,.25);
}
.pe-section-head h3 {
  margin: 0;
  font-family: "Instrument Serif", Georgia, serif;
  font-weight: 400;
  font-size: 24px;
  letter-spacing: -.01em;
}
.pe-step { color: var(--gold); font-size: 11px; font-weight: 700; letter-spacing: .1em; }
.pe-count {
  margin-left: auto;
  color: var(--dim);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.pe-hint { margin: -4px 0 16px; color: var(--dim); font-size: 12.5px; line-height: 1.7; }

/* Grid + inputs */
.pe-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 14px;
}
.pe-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.pe-label {
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .1em;
  text-transform: uppercase;
}
.pe-input {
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
.pe-input::placeholder { color: rgba(193,200,210,.38); }
.pe-input:hover { border-color: rgba(217,181,116,.4); }
.pe-input:focus {
  border-color: var(--gold);
  background: rgba(217,181,116,.05);
  box-shadow: 0 0 0 3px rgba(217,181,116,.14);
}
.pe-textarea {
  min-height: 120px;
  padding: 12px 14px;
  line-height: 1.7;
  resize: vertical;
}

/* Chips */
.pe-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.pe-chip { position: relative; cursor: pointer; }
.pe-chip input {
  position: absolute;
  opacity: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
}
.pe-chip span {
  display: inline-flex;
  align-items: center;
  min-height: 38px;
  padding: 0 14px;
  color: var(--muted);
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  transition: all .16s ease;
  user-select: none;
}
.pe-chip:hover span { border-color: rgba(217,181,116,.5); color: var(--ivory); }
.pe-chip input:checked + span { color: #101722; background: var(--gold); border-color: var(--gold); }
.pe-chip input:focus-visible + span { box-shadow: 0 0 0 3px rgba(217,181,116,.35); }

/* Level tiles (radio) */
.pe-levels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.pe-level { position: relative; cursor: pointer; }
.pe-level input {
  position: absolute;
  opacity: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
}
.pe-level-body {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 52px;
  padding: 0 16px;
  color: var(--muted);
  background: var(--panel);
  border: 1px solid var(--line);
  font-size: 13.5px;
  font-weight: 600;
  transition: all .16s ease;
}
.pe-dot {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  border: 1px solid rgba(255,255,255,.3);
  border-radius: 50%;
  transition: all .16s ease;
}
.pe-level:hover .pe-level-body { border-color: rgba(217,181,116,.5); color: var(--ivory); }
.pe-level input:checked + .pe-level-body {
  color: var(--ivory);
  border-color: var(--gold);
  background: rgba(217,181,116,.08);
}
.pe-level input:checked + .pe-level-body .pe-dot {
  border-color: var(--gold);
  background: radial-gradient(circle, var(--gold) 0 45%, transparent 50%);
}
.pe-level input:focus-visible + .pe-level-body { box-shadow: 0 0 0 3px rgba(217,181,116,.35); }

/* Error */
.pe-error {
  margin: 22px 0 0;
  padding: 14px 16px;
  color: #ff9a9a;
  background: rgba(255,90,90,.08);
  border: 1px solid rgba(255,90,90,.35);
  font-size: 13px;
  line-height: 1.6;
}

/* Buttons */
.pe-btn {
  width: 100%;
  min-height: 54px;
  margin-top: 28px;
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
.pe-btn:hover:not(:disabled) { background: var(--ivory); transform: translateY(-2px); }
.pe-btn:focus-visible { outline: 2px solid var(--ivory); outline-offset: 3px; }
.pe-btn:disabled { opacity: .5; cursor: not-allowed; }
.pe-btn-ghost {
  width: auto;
  margin-top: 30px;
  color: var(--ivory);
  background: transparent;
  border-color: rgba(217,181,116,.5);
}
.pe-btn-ghost:hover:not(:disabled) { background: rgba(217,181,116,.12); }

.pe-fineprint {
  margin: 16px 0 0;
  text-align: center;
  color: var(--dim);
  font-size: 11.5px;
  line-height: 1.7;
}

/* Success */
.pe-success { padding: 12px 0; text-align: center; display: flex; flex-direction: column; align-items: center; }
.pe-success-icon {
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
.pe-success-title {
  margin: 14px 0 0;
  font-family: "Instrument Serif", Georgia, serif;
  font-weight: 400;
  font-size: clamp(30px, 6vw, 40px);
  line-height: 1.08;
  letter-spacing: -.02em;
}
.pe-success-title em { color: var(--gold); }
.pe-success-text {
  max-width: 420px;
  margin: 18px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.8;
}

/* Mobile */
@media (max-width: 540px) {
  .pe-grid, .pe-levels { grid-template-columns: minmax(0, 1fr); }
  .pe-section-head h3 { font-size: 22px; }
}

@media (prefers-reduced-motion: reduce) {
  .pe *, .pe *::before, .pe *::after { transition: none !important; }
}
`;