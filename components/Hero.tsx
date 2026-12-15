
"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useRegistrationModal } from "./RegistrationModalProvider";

const EVENT_START = new Date(
  "2027-02-24T09:00:00+05:30"
).getTime();

const GOLD = "#D9B574";
const IVORY = "#F7F4ED";
const MUTED = "#C1C8D2";
const BG = "#050D18";

function useScreenWidth() {
  const [width, setWidth] = useState(1440);

  useEffect(() => {
    const updateWidth = () => setWidth(window.innerWidth);

    updateWidth();
    window.addEventListener("resize", updateWidth);

    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  return width;
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      style={{ width: 18, height: 18, flexShrink: 0 }}
      aria-hidden="true"
    >
      <path
        d="M5 12h14M13 5l7 7-7 7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      style={{ width: 20, height: 20, flexShrink: 0 }}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="5"
        width="18"
        height="16"
        rx="2"
        stroke={GOLD}
        strokeWidth="1.6"
      />
      <path
        d="M16 3v4M8 3v4M3 10h18"
        stroke={GOLD}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      style={{ width: 20, height: 20, flexShrink: 0 }}
      aria-hidden="true"
    >
      <path
        d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
        stroke={GOLD}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle
        cx="12"
        cy="10"
        r="2.5"
        stroke={GOLD}
        strokeWidth="1.6"
      />
    </svg>
  );
}

function Globe() {
  return (
    <svg
      viewBox="0 0 800 800"
      fill="none"
      aria-hidden="true"
      style={{
        position: "absolute",
        zIndex: 0,
        right: -120,
        top: "50%",
        transform: "translateY(-50%)",
        width: "min(65vw, 860px)",
        height: "auto",
        maxWidth: "none",
        opacity: 0.85,
        pointerEvents: "none",
      }}
    >
      <defs>
        <radialGradient id="th-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1E64A0" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#1E64A0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="400" cy="400" r="330" fill="url(#th-glow)" />

      <g stroke={GOLD} strokeWidth="1">
        <circle cx="400" cy="400" r="330" strokeOpacity="0.55" />
        <ellipse cx="400" cy="400" rx="247" ry="330" strokeOpacity="0.22" />
        <ellipse cx="400" cy="400" rx="165" ry="330" strokeOpacity="0.22" />
        <ellipse cx="400" cy="400" rx="82" ry="330" strokeOpacity="0.22" />
        <line x1="400" y1="70" x2="400" y2="730" strokeOpacity="0.22" />
        <ellipse cx="400" cy="400" rx="330" ry="82" strokeOpacity="0.22" />
        <ellipse cx="400" cy="400" rx="330" ry="165" strokeOpacity="0.16" />
        <line x1="70" y1="400" x2="730" y2="400" strokeOpacity="0.22" />
      </g>

      <g
        style={{
          transformOrigin: "400px 400px",
          animation: "thSpin 90s linear infinite",
        }}
      >
        <ellipse
          cx="400"
          cy="400"
          rx="385"
          ry="120"
          transform="rotate(-24 400 400)"
          stroke={GOLD}
          strokeOpacity="0.5"
          strokeWidth="1.2"
        />

        <circle
          cx="760"
          cy="262"
          r="5"
          fill={GOLD}
          style={{ animation: "thPulse 2.4s ease-in-out infinite" }}
        />

        <circle cx="52" cy="535" r="3.5" fill={IVORY} />
        <circle cx="560" cy="318" r="2.5" fill={GOLD} fillOpacity="0.8" />
      </g>

      <g fill={GOLD}>
        <circle cx="296" cy="238" r="3.5" />
        <circle cx="508" cy="206" r="3" />
        <circle cx="560" cy="520" r="4" />
        <circle cx="250" cy="498" r="3" />
        <circle cx="452" cy="336" r="3" />
      </g>

      <g stroke={GOLD} strokeOpacity="0.45" strokeWidth="1">
        <path d="M296 238 L452 336 L508 206" />
        <path d="M452 336 L560 520 L250 498 L296 238" />
      </g>
    </svg>
  );
}

function HeroCountdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());

    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(id);
  }, []);

  let seconds =
    now === null
      ? 0
      : Math.max(0, Math.floor((EVENT_START - now) / 1000));

  const days = Math.floor(seconds / 86400);
  seconds -= days * 86400;

  const hours = Math.floor(seconds / 3600);
  seconds -= hours * 3600;

  const minutes = Math.floor(seconds / 60);
  seconds -= minutes * 60;

  const pad = (n: number) => String(n).padStart(2, "0");

  const units = [
    { value: pad(days), label: "Days" },
    { value: pad(hours), label: "Hours" },
    { value: pad(minutes), label: "Mins" },
    { value: pad(seconds), label: "Secs" },
  ];

  return (
    <div
      role="timer"
      aria-label="Countdown to the summit"
      style={{
        marginTop: 22,
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: 8,
      }}
    >
      {units.map((unit) => (
        <div
          key={unit.label}
          style={{
            minWidth: 0,
            padding: "14px 3px 12px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 7,
            border: "1px solid rgba(217,181,116,.2)",
            background: "rgba(0,0,0,.2)",
          }}
        >
          <span
            style={{
              fontFamily: '"Instrument Serif", Georgia, serif',
              fontSize: "clamp(25px, 3.2vw, 44px)",
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {unit.value}
          </span>

          <span
            style={{
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: ".1em",
              textTransform: "uppercase",
              color: "#AEB6C2",
            }}
          >
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Hero() {
  const reduced = useReducedMotion() ?? false;
  const { openRegistration } = useRegistrationModal();

  const width = useScreenWidth();

  const isMobile = width <= 480;
  const isTablet = width <= 760;
  const isSmallLaptop = width <= 1060;
  const isSmallPhone = width <= 360;

  const [delegateHover, setDelegateHover] = useState(false);
  const [sponsorHover, setSponsorHover] = useState(false);

  const fade = (delay: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 18 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduced ? 0 : 0.8,
      delay: reduced ? 0 : delay,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  });

  const headingSize = isSmallPhone
    ? 48
    : isMobile
      ? "clamp(52px, 14vw, 68px)"
      : isTablet
        ? "clamp(64px, 11vw, 92px)"
        : isSmallLaptop
          ? "clamp(58px, 7.5vw, 88px)"
          : "clamp(56px, 8.5vw, 124px)";

  return (
    <section
      id="top"
      style={{
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
        width: "100%",
        minHeight: isTablet
          ? "auto"
          : "calc(100svh - var(--header-height, 100px))",
        display: "flex",
        flexDirection: "column",
        background: BG,
        color: IVORY,
        fontFamily: '"Manrope", system-ui, sans-serif',
        boxSizing: "border-box",
      }}
    >
      <style>{`
        @keyframes thSpin {
          to { transform: rotate(360deg); }
        }

        @keyframes thPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .35; }
        }

        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
          }
        }
      `}</style>

      {/* Background */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -4,
          background: `
            radial-gradient(ellipse 60% 70% at 78% 46%, rgba(30,100,160,.30), transparent 70%),
            radial-gradient(ellipse 40% 50% at 92% 8%, rgba(217,181,116,.16), transparent 70%),
            linear-gradient(180deg, #07121F 0%, #050D18 100%)
          `,
        }}
      />

      {/* Grid */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -3,
          opacity: 0.5,
          backgroundImage: `
            linear-gradient(rgba(217,181,116,.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(217,181,116,.07) 1px, transparent 1px)
          `,
          backgroundSize: isMobile ? "48px 48px" : "72px 72px",
          maskImage:
            "radial-gradient(ellipse 70% 80% at 75% 45%, #000, transparent 75%)",
        }}
      />

      <Globe />

      {/* Shade */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: -1,
          pointerEvents: "none",
          background: isTablet
            ? "linear-gradient(90deg, rgba(5,13,24,.95), rgba(5,13,24,.65))"
            : "linear-gradient(90deg, rgba(5,13,24,.96) 0%, rgba(5,13,24,.82) 42%, rgba(5,13,24,.08) 100%)",
        }}
      />

      {/* Main */}
      <div
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 1360,
          margin: "0 auto",
          padding: isSmallPhone
            ? "105px 16px 30px"
            : isMobile
              ? "110px 20px 34px"
              : isTablet
                ? "110px 28px 42px"
                : isSmallLaptop
                  ? "110px 28px 42px"
                  : "calc(var(--header-height, 90px) + 24px) clamp(20px, 4.5vw, 64px) 42px",
          display: "grid",
          gridTemplateColumns:
            isSmallLaptop
              ? "minmax(0, 1fr)"
              : "minmax(0, 1.4fr) minmax(280px, .8fr)",
          alignItems: "center",
          gap: isMobile ? 34 : isSmallLaptop ? 42 : "clamp(36px, 5vw, 76px)",
        }}
      >
        {/* Copy */}
        <div
          style={{
            minWidth: 0,
            width: "100%",
            maxWidth: 760,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
          }}
        >
          <motion.h1
            {...fade(0.15)}
            style={{
              margin: isMobile ? "12px 0 0" : "28px 0 0",
              paddingTop: 0,
              fontFamily: '"Instrument Serif", Georgia, serif',
              fontWeight: 400,
              fontSize: headingSize,
              lineHeight: isMobile ? 0.98 : 0.94,
              letterSpacing: "-.035em",
              color: IVORY,
              overflowWrap: "break-word",
            }}
          >
            Value,
            <br />
            <em style={{ fontStyle: "italic", color: GOLD }}>
              Reimagined.
            </em>
          </motion.h1>

          <motion.p
            {...fade(0.25)}
            style={{
              margin: isMobile ? "22px 0 0" : "30px 0 0",
              maxWidth: 580,
              fontSize: isMobile ? 14 : "clamp(14px, 1.2vw, 17px)",
              lineHeight: 1.8,
              color: MUTED,
              textWrap: "pretty",
            }}
          >
            The next evolution of financial infrastructure is here. Discover
            how digital payments, tokenized assets and programmable finance are
            redefining the movement of value. Join the institutions, innovators
            and decision-makers building what comes next.
          </motion.p>

          {/* Event details */}
          <motion.div
            {...fade(0.35)}
            style={{
              marginTop: isMobile ? 24 : 30,
              display: "flex",
              flexDirection: isMobile ? "column" : "row",
              flexWrap: "wrap",
              alignItems: isMobile ? "flex-start" : "center",
              gap: isMobile ? 14 : "14px 24px",
              fontSize: isMobile ? 13 : "clamp(13px, 1vw, 15px)",
              fontWeight: 600,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <CalendarIcon />
              <span>24–25 February 2027</span>
            </div>

            {!isMobile && (
              <span
                aria-hidden="true"
                style={{
                  width: 1,
                  height: 20,
                  background: "rgba(217,181,116,.4)",
                }}
              />
            )}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <LocationIcon />
              <span>Mumbai, India</span>
            </div>
          </motion.div>

          {/* Buttons */}
          <motion.div
            {...fade(0.45)}
            style={{
              width: isMobile ? "100%" : "auto",
              marginTop: isMobile ? 28 : 36,
              display: "flex",
              flexDirection: isMobile ? "column" : "row",
              flexWrap: "wrap",
              alignItems: isMobile ? "stretch" : "center",
              gap: isMobile ? 12 : "16px 28px",
            }}
          >
            <button
              type="button"
              onClick={() => openRegistration("delegate")}
              onMouseEnter={() => setDelegateHover(true)}
              onMouseLeave={() => setDelegateHover(false)}
              style={{
                minHeight: 54,
                width: isMobile ? "100%" : "auto",
                padding: isMobile ? "0 16px" : "0 24px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                background: delegateHover ? IVORY : GOLD,
                color: "#101722",
                border: "none",
                fontFamily: "inherit",
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: ".1em",
                textTransform: "uppercase",
                cursor: "pointer",
                transition: "background .18s ease, transform .18s ease",
                transform: delegateHover ? "translateY(-2px)" : "none",
              }}
            >
              Register as a Delegate
              <ArrowIcon />
            </button>

            <button
              type="button"
              onClick={() => openRegistration("sponsor")}
              onMouseEnter={() => setSponsorHover(true)}
              onMouseLeave={() => setSponsorHover(false)}
              style={{
                minHeight: 44,
                width: isMobile ? "100%" : "auto",
                padding: isMobile ? "8px" : 0,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: isMobile ? "center" : "flex-start",
                gap: sponsorHover ? 16 : 10,
                background: "transparent",
                color: sponsorHover ? GOLD : IVORY,
                border: "none",
                fontFamily: "inherit",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: ".1em",
                textTransform: "uppercase",
                cursor: "pointer",
                transition: "color .18s ease, gap .18s ease",
              }}
            >
              Explore Sponsorship
              <ArrowIcon />
            </button>
          </motion.div>
        </div>

        {/* Countdown panel */}
        <motion.aside
          {...fade(0.3)}
          style={{
            width: "100%",
            minWidth: 0,
            maxWidth: isSmallLaptop ? 560 : 420,
            justifySelf: isSmallLaptop ? "start" : "end",
            padding: isSmallPhone
              ? "18px 12px"
              : isMobile
                ? "22px 16px"
                : isSmallLaptop
                  ? 22
                  : "clamp(20px, 2.5vw, 32px)",
            border: "1px solid rgba(217,181,116,.3)",
            background:
              "linear-gradient(150deg, rgba(16,31,47,.88), rgba(5,13,24,.82))",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            boxShadow:
              "0 30px 90px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.06)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              color: GOLD,
              fontSize: isMobile ? 10 : 11,
              fontWeight: 700,
              letterSpacing: ".14em",
              textTransform: "uppercase",
            }}
          >
            <span>Countdown to the summit</span>

            <span
              aria-hidden="true"
              style={{
                width: 7,
                height: 7,
                flexShrink: 0,
                borderRadius: "50%",
                background: GOLD,
                boxShadow: "0 0 12px rgba(217,181,116,.7)",
                animation: "thPulse 2.4s ease-in-out infinite",
              }}
            />
          </div>

          <HeroCountdown />

          <div
            aria-hidden="true"
            style={{
              marginTop: 26,
              height: 1,
              background: `linear-gradient(90deg, ${GOLD}, rgba(217,181,116,.05))`,
            }}
          />

          <ul
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
            }}
          >
            {[
              "Digital payments",
              "Tokenized assets",
              "Programmable finance",
            ].map((topic, index) => (
              <li
                key={topic}
                style={{
                  padding: "15px 0",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  borderBottom: "1px solid rgba(255,255,255,.09)",
                  fontSize: isMobile ? 13 : 14,
                  fontWeight: 500,
                }}
              >
                <span
                  style={{
                    color: GOLD,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: ".08em",
                  }}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                {topic}
              </li>
            ))}
          </ul>

          {/* <a
            href="#programme"
            style={{
              marginTop: 20,
              minHeight: 44,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              color: IVORY,
              textDecoration: "none",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: ".1em",
              textTransform: "uppercase",
            }}
          >
            Discover the summit
            <ArrowIcon />
          </a> */}
        </motion.aside>
      </div>

      {/* Bottom bar */}
      <div
        style={{
          width: "100%",
          maxWidth: 1360,
          margin: "0 auto",
          padding: isMobile
            ? "0 20px 22px"
            : "0 clamp(20px, 4.5vw, 64px) 28px",
        }}
      >
        <div
          style={{
            paddingTop: 20,
            display: "flex",
            flexWrap: "wrap",
            flexDirection: isMobile ? "column" : "row",
            alignItems: isMobile ? "flex-start" : "center",
            justifyContent: "space-between",
            gap: 14,
            borderTop: "1px solid rgba(217,181,116,.25)",
            fontSize: isMobile ? 9 : 11,
            fontWeight: 700,
            letterSpacing: ".13em",
            textTransform: "uppercase",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: isMobile ? "10px 12px" : "10px 18px",
              color: "#E6E3DC",
            }}
          >
            {["Payments", "Tokenization", "Digital assets", "Future of finance"].map(
              (category, index) => (
                <span
                  key={category}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: isMobile ? 10 : 18,
                  }}
                >
                  {category}
                  {index !== 3 && (
                    <i
                      aria-hidden="true"
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: "50%",
                        background: GOLD,
                      }}
                    />
                  )}
                </span>
              )
            )}
          </div>

          <div
            style={{
              color: "#AEB6C2",
              fontSize: isMobile ? 9 : 11,
              lineHeight: 1.6,
            }}
          >
            Where the future of value takes shape
          </div>
        </div>
      </div>
    </section>
  );
}
