"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { X, Check } from "lucide-react";

import PartnershipEnquiry from "./PartnershipEnquiry";
import DelegateRegistration from "./DelegateRegistration";
import SpeakerNomination from "./SpeakerNomination";

type RegistrationType = "sponsor" | "delegate" | "speaker";
type ActiveView = RegistrationType | "thankyou" | null;

interface RegistrationContextType {
  openRegistration: (type: RegistrationType) => void;
  closeRegistration: () => void;
  /** Call this from any form after a successful submission. */
  completeRegistration: () => void;
}

const RegistrationContext = createContext<RegistrationContextType | null>(null);

export function useRegistrationModal() {
  const context = useContext(RegistrationContext);
  if (!context) {
    throw new Error(
      "useRegistrationModal must be used inside RegistrationModalProvider"
    );
  }
  return context;
}

const GOLD = "#D6B779";

const formTitles: Record<RegistrationType, string> = {
  sponsor: "Partnership Enquiry",
  delegate: "Delegate Registration",
  speaker: "Speaker Nomination",
};

const THANKYOU_HASH = "#thankyou";

const HASH_BY_TYPE: Record<RegistrationType, string> = {
  sponsor: "#register-sponsor",
  delegate: "#register-delegate",
  speaker: "#register-speaker",
};

function typeFromHash(hash: string): RegistrationType | null {
  const entry = (
    Object.entries(HASH_BY_TYPE) as [RegistrationType, string][]
  ).find(([, h]) => h === hash);
  return entry ? entry[0] : null;
}

function isModalHash(hash: string) {
  return hash === THANKYOU_HASH || typeFromHash(hash) !== null;
}

export default function RegistrationModalProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [activeForm, setActiveForm] = useState<ActiveView>(null);

  // Open a form: push a history entry so the URL changes and Back closes it.
  const openRegistration = useCallback((type: RegistrationType) => {
    if (window.location.hash !== HASH_BY_TYPE[type]) {
      window.history.pushState({ __modal: true }, "", HASH_BY_TYPE[type]);
    }
    setActiveForm(type);
  }, []);

  // Successful submit: swap the form for the shared thank-you screen.
  // replaceState keeps the history length the same, so Back still closes the modal.
  const completeRegistration = useCallback(() => {
    window.history.replaceState(window.history.state, "", THANKYOU_HASH);
    setActiveForm("thankyou");
  }, []);

  const closeRegistration = useCallback(() => {
    if (isModalHash(window.location.hash)) {
      if (window.history.state && window.history.state.__modal) {
        window.history.back(); // popstate listener below closes the modal
        return;
      }
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
    setActiveForm(null);
  }, []);

  // Sync state from the URL: initial load, Back/Forward, manual hash edits.
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;

      if (hash === THANKYOU_HASH) {
        // Only valid right after a real submission. A direct visit shows nothing.
        setActiveForm((prev) => {
          if (prev === "thankyou") return prev;
          window.history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search
          );
          return null;
        });
        return;
      }

      setActiveForm(typeFromHash(hash));
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);

    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
    };
  }, []);

  const value = useMemo(
    () => ({ openRegistration, closeRegistration, completeRegistration }),
    [openRegistration, closeRegistration, completeRegistration]
  );

  useEffect(() => {
    if (!activeForm) return;

    const html = document.documentElement;
    const prevBody = document.body.style.overflow;
    const prevHtml = html.style.overflow;

    document.body.style.overflow = "hidden";
    html.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRegistration();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevBody;
      html.style.overflow = prevHtml;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeForm, closeRegistration]);

  const isThankYou = activeForm === "thankyou";

  const modal =
    activeForm !== null
      ? createPortal(
          <div
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeRegistration();
            }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 99999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
              background: "rgba(0,0,0,.8)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="registration-modal-title"
              style={{
                position: "relative",
                width: "100%",
                maxWidth: 576,
                maxHeight: "90vh",
                overflowY: "auto",
                border: `1px solid ${GOLD}4D`,
                background: "#07111f",
                color: "#fff",
                boxShadow: "0 25px 50px -12px rgba(0,0,0,.6)",
              }}
            >
              <div
                style={{
                  position: "sticky",
                  top: 0,
                  zIndex: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "16px 24px",
                  borderBottom: "1px solid rgba(255,255,255,.1)",
                  background: "#07111f",
                }}
              >
                <h2
                  id="registration-modal-title"
                  style={{ margin: 0, fontSize: 18, fontWeight: 600 }}
                >
                  {isThankYou ? "Thank you" : formTitles[activeForm]}
                </h2>

                <button
                  type="button"
                  onClick={closeRegistration}
                  aria-label="Close"
                  style={{
                    width: 40,
                    height: 40,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid rgba(255,255,255,.15)",
                    background: "transparent",
                    color: "#fff",
                    cursor: "pointer",
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <div style={{ padding: "28px 24px 32px" }}>
                {activeForm === "sponsor" && <PartnershipEnquiry />}
                {activeForm === "delegate" && <DelegateRegistration />}
                {activeForm === "speaker" && <SpeakerNomination />}
                {isThankYou && <ThankYou onClose={closeRegistration} />}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <RegistrationContext.Provider value={value}>
      {children}
      {modal}
    </RegistrationContext.Provider>
  );
}

/* ---------- Shared thank-you screen ---------- */

function ThankYou({ onClose }: { onClose: () => void }) {
  return (
    <div
      style={{
        padding: "12px 0",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        fontFamily: '"Manrope", system-ui, sans-serif',
      }}
    >
      <div
        style={{
          width: 72,
          height: 72,
          marginBottom: 22,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#D9B574",
          border: "1px solid rgba(217,181,116,.5)",
          borderRadius: "50%",
          background: "rgba(217,181,116,.08)",
        }}
      >
        <Check size={32} strokeWidth={2} />
      </div>

      <p
        style={{
          margin: 0,
          color: "#D9B574",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: ".16em",
          textTransform: "uppercase",
        }}
      >
        Submission received
      </p>

      <h3
        style={{
          margin: "14px 0 0",
          fontFamily: '"Instrument Serif", Georgia, serif',
          fontWeight: 400,
          fontSize: "clamp(30px, 6vw, 40px)",
          lineHeight: 1.08,
          letterSpacing: "-.02em",
          color: "#F7F4ED",
        }}
      >
        Thank you for joining the{" "}
        <em style={{ color: "#D9B574" }}>conversation.</em>
      </h3>

      <p
        style={{
          maxWidth: 420,
          margin: "18px 0 0",
          color: "#C1C8D2",
          fontSize: 14,
          lineHeight: 1.8,
        }}
      >
        We have received your details for The Token Economy Summit &amp; Expo
        2027. Our team will contact you shortly with the next steps.
      </p>

      <button
        type="button"
        onClick={onClose}
        style={{
          minHeight: 54,
          marginTop: 30,
          padding: "0 28px",
          color: "#F7F4ED",
          background: "transparent",
          border: "1px solid rgba(217,181,116,.5)",
          fontFamily: "inherit",
          fontSize: 12,
          fontWeight: 800,
          letterSpacing: ".12em",
          textTransform: "uppercase",
          cursor: "pointer",
        }}
      >
        Close
      </button>
    </div>
  );
}