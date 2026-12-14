"use client";

import { useState, type FormEvent } from "react";
import { Check, ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { useRegistrationModal } from "./RegistrationModalProvider";

const hearAboutOptions = [
  "LinkedIn",
  "Social Media",
  "Email Invitation",
  "Colleague / Peer",
  "Event Website",
  "Industry Association",
  "Other",
];

const solutionsOptions = [
  "Digital Payments",
  "Real-World Asset Tokenization",
  "Programmable Money",
  "CBDCs & Tokenized Deposits",
  "Stablecoins",
  "Cross-Border Payments",
  "Institutional Digital Assets",
  "Digital Asset Custody",
  "Blockchain Infrastructure",
  "Cybersecurity & Compliance",
  "AI & Financial Risk Intelligence",
  "Financial Infrastructure",
];

const initialForm = {
  fullName: "",
  organisation: "",
  jobTitle: "",
  email: "",
  phoneNumber: "",
  heardFrom: "",
  referralCode: "",
  solutionsInterested: [] as string[],
  agreeTerms: false,
  marketingConsent: false,
};

export default function DelegateRegistration() {
  const { closeRegistration } = useRegistrationModal();

  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const updateField = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleSolution = (solution: string) => {
    setForm((prev) => ({
      ...prev,
      solutionsInterested: prev.solutionsInterested.includes(solution)
        ? prev.solutionsInterested.filter((item) => item !== solution)
        : [...prev.solutionsInterested, solution],
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!form.agreeTerms) {
      setErrorMessage("Please accept the Terms and Conditions.");
      return;
    }

    if (form.solutionsInterested.length === 0) {
      setErrorMessage("Please select at least one area of interest.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/delegate-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Registration failed. Please try again."
        );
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
      <div className="dr">
        <style>{css}</style>
        <div className="dr-success">
          <div className="dr-success-icon">
            <Check size={32} strokeWidth={2} />
          </div>

          <p className="dr-eyebrow">Registration received</p>

          <h3 className="dr-success-title">
            Thank you for <em>registering.</em>
          </h3>

          <p className="dr-success-text">
            Your registration for The Token Economy Summit &amp; Expo 2027 has
            been received. Our team will contact you with further details.
          </p>

          <div className="dr-success-meta">
            <span>
              <CalendarDays size={16} /> 24–25 February 2027
            </span>
            <span>
              <MapPin size={16} /> Mumbai, India
            </span>
          </div>

          <button
            type="button"
            className="dr-btn dr-btn-ghost"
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
    <div className="dr">
      <style>{css}</style>

      <form onSubmit={handleSubmit} noValidate={false}>
        {/* Intro */}
        <div className="dr-intro">
          <p className="dr-eyebrow">24–25 Feb 2027 · Mumbai</p>
          <p className="dr-lead">
            Secure your place at the summit. Fields marked{" "}
            <span className="dr-req">*</span> are mandatory.
          </p>
        </div>

        {/* Section: Details */}
        <div className="dr-section-head">
          <span className="dr-step">01</span>
          <h3>Your details</h3>
        </div>

        <div className="dr-grid">
          <Field label="Full name" required>
            <input
              className="dr-input"
              type="text"
              required
              autoComplete="name"
              placeholder="Jane Doe"
              value={form.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
            />
          </Field>

          <Field label="Company / Organisation" required>
            <input
              className="dr-input"
              type="text"
              required
              autoComplete="organization"
              placeholder="Acme Bank"
              value={form.organisation}
              onChange={(e) => updateField("organisation", e.target.value)}
            />
          </Field>

          <Field label="Job title / Designation" required>
            <input
              className="dr-input"
              type="text"
              required
              autoComplete="organization-title"
              placeholder="Head of Payments"
              value={form.jobTitle}
              onChange={(e) => updateField("jobTitle", e.target.value)}
            />
          </Field>

          <Field label="Official business email" required>
            <input
              className="dr-input"
              type="email"
              required
              autoComplete="email"
              placeholder="name@company.com"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
            />
          </Field>

          <Field label="Phone number" required>
            <input
              className="dr-input"
              type="tel"
              required
              autoComplete="tel"
              placeholder="+91 98765 43210"
              value={form.phoneNumber}
              onChange={(e) => updateField("phoneNumber", e.target.value)}
            />
          </Field>

          <Field label="Where did you hear about us?" required>
            <div className="dr-select-wrap">
              <select
                className="dr-input dr-select"
                required
                value={form.heardFrom}
                onChange={(e) => updateField("heardFrom", e.target.value)}
              >
                <option value="" disabled>
                  Select an option
                </option>
                {hearAboutOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <svg
                className="dr-chevron"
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
          </Field>

          <Field label="Referral code (optional)" full>
            <input
              className="dr-input"
              type="text"
              placeholder="Enter code if you have one"
              value={form.referralCode}
              onChange={(e) => updateField("referralCode", e.target.value)}
            />
          </Field>
        </div>

        {/* Section: Interests */}
        <div className="dr-section-head" style={{ marginTop: 34 }}>
          <span className="dr-step">02</span>
          <h3>Areas of interest</h3>
          <span className="dr-count">
            {form.solutionsInterested.length} selected
          </span>
        </div>

        <p className="dr-hint">
          Select all the topics relevant to your business and professional
          interests.
        </p>

        <div className="dr-chips" role="group" aria-label="Areas of interest">
          {solutionsOptions.map((solution) => (
            <label key={solution} className="dr-chip">
              <input
                type="checkbox"
                checked={form.solutionsInterested.includes(solution)}
                onChange={() => toggleSolution(solution)}
              />
              <span>{solution}</span>
            </label>
          ))}
        </div>

        {/* Consent */}
        <div className="dr-consent">
          <label className="dr-check">
            <input
              type="checkbox"
              required
              checked={form.agreeTerms}
              onChange={(e) => updateField("agreeTerms", e.target.checked)}
            />
            <span className="dr-box">
              <Check size={12} strokeWidth={3} />
            </span>
            <span className="dr-check-text">
              I have read and agree to the{" "}
              <a href="#terms" onClick={(e) => e.stopPropagation()}>
                Terms and Conditions
              </a>
              . <span className="dr-req">*</span>
            </span>
          </label>

          <label className="dr-check">
            <input
              type="checkbox"
              checked={form.marketingConsent}
              onChange={(e) => updateField("marketingConsent", e.target.checked)}
            />
            <span className="dr-box">
              <Check size={12} strokeWidth={3} />
            </span>
            <span className="dr-check-text">
              I agree to receive event updates, newsletters and promotional
              communications, and consent to my information being shared with
              selected event partners where applicable.
            </span>
          </label>
        </div>

        {errorMessage && (
          <p role="alert" className="dr-error">
            {errorMessage}
          </p>
        )}

        <button type="submit" className="dr-btn" disabled={isSubmitting}>
          {isSubmitting ? "Submitting…" : "Register as Delegate"}
          {!isSubmitting && <ArrowRight size={18} />}
        </button>

        <p className="dr-fineprint">
          Your information will be used for delegate registration and
          event-related communication.
        </p>

        <div className="dr-site">
          <a
            href="https://www.tokeneconomysummit.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            www.tokeneconomysummit.com
          </a>
        </div>
      </form>
    </div>
  );
}

/* ---------- Field wrapper ---------- */

function Field({
  label,
  required = false,
  full = false,
  children,
}: {
  label: string;
  required?: boolean;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`dr-field${full ? " dr-full" : ""}`}>
      <span className="dr-label">
        {label}
        {required && <span className="dr-req"> *</span>}
      </span>
      {children}
    </label>
  );
}

/* ---------- Styles (scoped, no Tailwind needed) ---------- */

const css = `
.dr {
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
.dr *, .dr *::before, .dr *::after { box-sizing: border-box; }

.dr-intro { margin-bottom: 28px; }
.dr-eyebrow {
  margin: 0;
  color: var(--gold);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .16em;
  text-transform: uppercase;
}
.dr-lead {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
}
.dr-req { color: var(--gold); }

/* Section heads */
.dr-section-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 12px;
  margin-bottom: 18px;
  border-bottom: 1px solid rgba(217,181,116,.25);
}
.dr-section-head h3 {
  margin: 0;
  font-family: "Instrument Serif", Georgia, serif;
  font-weight: 400;
  font-size: 24px;
  letter-spacing: -.01em;
}
.dr-step {
  color: var(--gold);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .1em;
}
.dr-count {
  margin-left: auto;
  color: var(--dim);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.dr-hint {
  margin: -4px 0 16px;
  color: var(--dim);
  font-size: 12.5px;
  line-height: 1.7;
}

/* Grid + inputs */
.dr-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 14px;
}
.dr-full { grid-column: 1 / -1; }
.dr-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.dr-label {
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .1em;
  text-transform: uppercase;
}
.dr-input {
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
.dr-input::placeholder { color: rgba(193,200,210,.38); }
.dr-input:hover { border-color: rgba(217,181,116,.4); }
.dr-input:focus {
  border-color: var(--gold);
  background: rgba(217,181,116,.05);
  box-shadow: 0 0 0 3px rgba(217,181,116,.14);
}
.dr-select-wrap { position: relative; }
.dr-select {
  appearance: none;
  -webkit-appearance: none;
  padding-right: 40px;
  cursor: pointer;
}
.dr-select:invalid { color: rgba(193,200,210,.5); }
.dr-select option { background: #0b1828; color: var(--ivory); }
.dr-chevron {
  position: absolute;
  right: 12px;
  top: 50%;
  width: 18px;
  height: 18px;
  transform: translateY(-50%);
  color: var(--gold);
  pointer-events: none;
}

/* Chips */
.dr-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.dr-chip { position: relative; cursor: pointer; }
.dr-chip input {
  position: absolute;
  opacity: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
}
.dr-chip span {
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
.dr-chip:hover span { border-color: rgba(217,181,116,.5); color: var(--ivory); }
.dr-chip input:checked + span {
  color: #101722;
  background: var(--gold);
  border-color: var(--gold);
}
.dr-chip input:focus-visible + span { box-shadow: 0 0 0 3px rgba(217,181,116,.35); }

/* Consent */
.dr-consent {
  margin-top: 30px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  border: 1px solid var(--line);
  background: var(--panel);
}
.dr-check {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  cursor: pointer;
}
.dr-check input {
  position: absolute;
  opacity: 0;
  width: 20px;
  height: 20px;
  margin: 0;
  cursor: pointer;
}
.dr-box {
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
.dr-check input:checked + .dr-box {
  color: #101722;
  background: var(--gold);
  border-color: var(--gold);
}
.dr-check input:focus-visible + .dr-box { box-shadow: 0 0 0 3px rgba(217,181,116,.35); }
.dr-check-text { color: var(--muted); font-size: 12.5px; line-height: 1.7; }
.dr-check-text a { color: var(--gold); text-decoration: underline; text-underline-offset: 3px; }

/* Error */
.dr-error {
  margin: 20px 0 0;
  padding: 14px 16px;
  color: #ff9a9a;
  background: rgba(255,90,90,.08);
  border: 1px solid rgba(255,90,90,.35);
  font-size: 13px;
  line-height: 1.6;
}

/* Buttons */
.dr-btn {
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
.dr-btn:hover:not(:disabled) { background: var(--ivory); transform: translateY(-2px); }
.dr-btn:focus-visible { outline: 2px solid var(--ivory); outline-offset: 3px; }
.dr-btn:disabled { opacity: .5; cursor: not-allowed; }
.dr-btn-ghost {
  width: auto;
  margin-top: 30px;
  color: var(--ivory);
  background: transparent;
  border-color: rgba(217,181,116,.5);
}
.dr-btn-ghost:hover:not(:disabled) { background: rgba(217,181,116,.12); }

.dr-fineprint {
  margin: 16px 0 0;
  text-align: center;
  color: var(--dim);
  font-size: 11.5px;
  line-height: 1.7;
}
.dr-site { margin-top: 18px; text-align: center; }
.dr-site a {
  color: var(--dim);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .14em;
  text-transform: uppercase;
  text-decoration: none;
  transition: color .18s ease;
}
.dr-site a:hover { color: var(--gold); }

/* Success */
.dr-success { padding: 12px 0; text-align: center; display: flex; flex-direction: column; align-items: center; }
.dr-success-icon {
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
.dr-success-title {
  margin: 14px 0 0;
  font-family: "Instrument Serif", Georgia, serif;
  font-weight: 400;
  font-size: clamp(32px, 6vw, 42px);
  line-height: 1.05;
  letter-spacing: -.02em;
}
.dr-success-title em { color: var(--gold); }
.dr-success-text {
  max-width: 420px;
  margin: 18px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.8;
}
.dr-success-meta {
  margin-top: 24px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px 24px;
  color: var(--ivory);
  font-size: 13px;
  font-weight: 600;
}
.dr-success-meta span { display: inline-flex; align-items: center; gap: 8px; }
.dr-success-meta svg { color: var(--gold); }

/* Mobile */
@media (max-width: 540px) {
  .dr-grid { grid-template-columns: minmax(0, 1fr); }
  .dr-consent { padding: 14px; }
  .dr-section-head h3 { font-size: 22px; }
}

@media (prefers-reduced-motion: reduce) {
  .dr *, .dr *::before, .dr *::after { transition: none !important; }
}
`;