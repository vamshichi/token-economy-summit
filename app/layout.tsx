
import type { Metadata, Viewport } from "next";
import Script from "next/script";

import "@fontsource/cinzel/600.css";
import "@fontsource/cinzel/800.css";
import "@fontsource/montserrat/300.css";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";

import "./globals.css";

import RegistrationModalProvider from "@/components/RegistrationModalProvider";

export const metadata: Metadata = {
  title: "The Token Economy Summit & Expo 2027 — Value, Reimagined",
  description:
    "Payments. Tokenization. Digital Assets. The Future of Finance. Mumbai 24–25 Feb 2027 · Dubai 7–8 Apr 2027 · Singapore 24–25 Jun 2027.",
  openGraph: {
    title: "The Token Economy Summit & Expo 2027",
    description:
      "Value, Reimagined. One ecosystem. Three global destinations.",
    images: ["/logo.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Google Tag Manager */}
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-MSZSHPCK"
        />

        <Script id="google-tag-manager-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({
              'gtm.start': new Date().getTime(),
              event: 'gtm.js'
            });
          `}
        </Script>

        {/* Microsoft Clarity */}
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){
                (c[a].q=c[a].q||[]).push(arguments)
              };
              t=l.createElement(r);
              t.async=1;
              t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];
              y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "ztg4p1aq0q");
          `}
        </Script>
      </head>

      <body>
        {/* Google Tag Manager - NoScript fallback */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-MSZSHPCK"
            height="0"
            width="0"
            style={{
              display: "none",
              visibility: "hidden",
            }}
            title="Google Tag Manager"
          />
        </noscript>

        <RegistrationModalProvider>
          {children}
        </RegistrationModalProvider>
      </body>
    </html>
  );
}
