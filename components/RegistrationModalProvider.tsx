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
import { X } from "lucide-react";

import PartnershipEnquiry from "./PartnershipEnquiry";
import DelegateRegistration from "./DelegateRegistration";
import SpeakerNomination from "./SpeakerNomination";

type RegistrationType = "sponsor" | "delegate" | "speaker";

interface RegistrationContextType {
  openRegistration: (type: RegistrationType) => void;
  closeRegistration: () => void;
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

export default function RegistrationModalProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [activeForm, setActiveForm] = useState<RegistrationType | null>(null);

  const openRegistration = useCallback(
    (type: RegistrationType) => setActiveForm(type),
    []
  );
  const closeRegistration = useCallback(() => setActiveForm(null), []);

  const value = useMemo(
    () => ({ openRegistration, closeRegistration }),
    [openRegistration, closeRegistration]
  );

  useEffect(() => {
    if (!activeForm) return;

    const html = document.documentElement;
    const prevBody = document.body.style.overflow;
    const prevHtml = html.style.overflow;

    document.body.style.overflow = "hidden";
    html.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveForm(null);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevBody;
      html.style.overflow = prevHtml;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeForm]);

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
                  {formTitles[activeForm]}
                </h2>

                <button
                  type="button"
                  onClick={closeRegistration}
                  aria-label="Close registration form"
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