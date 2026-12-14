
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
// import { appendDelegateLead } from "@/lib/google-sheets";

export const runtime = "nodejs";

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

const allowedHearAboutOptions = [
  "LinkedIn",
  "Social Media",
  "Email Invitation",
  "Colleague / Peer",
  "Event Website",
  "Industry Association",
  "Other",
];

const allowedSolutionsOptions = [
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

// Common personal email providers.
const blockedEmailDomains = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.in",
  "ymail.com",
  "outlook.com",
  "hotmail.com",
  "hotmail.co.in",
  "live.com",
  "live.in",
  "icloud.com",
  "me.com",
  "mac.com",
  "aol.com",
  "protonmail.com",
  "proton.me",
  "gmx.com",
  "mail.com",
  "yandex.com",
  "rediffmail.com",
  "rediff.com",
]);

const EVENT_NAME = "The Token Economy Summit & Expo 2027";
const EVENT_DATE = "24–25 February 2027";
const EVENT_LOCATION = "Mumbai, India";
const EVENT_WEBSITE = "https://www.tokeneconomysummit.com/";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid registration submission.",
        },
        { status: 400 }
      );
    }

    // Extract form fields.
    const fullName = cleanString(body.fullName);
    const organisation = cleanString(body.organisation);
    const jobTitle = cleanString(body.jobTitle);
    const email = cleanString(body.email).toLowerCase();
    const phoneNumber = cleanString(body.phoneNumber);
    const heardFrom = cleanString(body.heardFrom);
    const referralCode = cleanString(body.referralCode);

    const agreeTerms = body.agreeTerms;
    const marketingConsent = body.marketingConsent;

    // Validate areas of interest.
    if (
      body.solutionsInterested !== undefined &&
      !Array.isArray(body.solutionsInterested)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid areas of interest selection.",
        },
        { status: 400 }
      );
    }

    const rawSolutions = Array.isArray(body.solutionsInterested)
      ? body.solutionsInterested
      : [];

    if (
      rawSolutions.some(
        (solution: unknown) => typeof solution !== "string"
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid area of interest selected.",
        },
        { status: 400 }
      );
    }

    const solutionsInterested: string[] = [
      ...new Set(rawSolutions as string[]),
    ];

    if (
      solutionsInterested.some(
        (solution) => !allowedSolutionsOptions.includes(solution)
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid area of interest selected.",
        },
        { status: 400 }
      );
    }

    // Required fields.
    if (
      !fullName ||
      !organisation ||
      !jobTitle ||
      !email ||
      !phoneNumber ||
      !heardFrom
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please complete all required fields.",
        },
        { status: 400 }
      );
    }

    // Require at least one area of interest.
    if (solutionsInterested.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select at least one area of interest.",
        },
        { status: 400 }
      );
    }

    // Terms validation.
    if (agreeTerms !== true) {
      return NextResponse.json(
        {
          success: false,
          message: "Please accept the Terms and Conditions.",
        },
        { status: 400 }
      );
    }

    if (typeof marketingConsent !== "boolean") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid marketing consent value.",
        },
        { status: 400 }
      );
    }

    // Length validation.
    if (
      fullName.length > 150 ||
      organisation.length > 200 ||
      jobTitle.length > 150 ||
      email.length > 254 ||
      phoneNumber.length > 30 ||
      heardFrom.length > 100 ||
      referralCode.length > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more fields are too long.",
        },
        { status: 400 }
      );
    }

    // Email validation.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    // Business email validation.
    const emailDomain = email.split("@")[1]?.toLowerCase();

    if (!emailDomain || blockedEmailDomains.has(emailDomain)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please use your official company or business email address. Personal email addresses such as Gmail, Yahoo and Outlook are not accepted.",
        },
        { status: 400 }
      );
    }

    // Phone validation.
    const phoneDigits = phoneNumber.replace(/\D/g, "");

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid phone number.",
        },
        { status: 400 }
      );
    }

    // Referral source validation.
    if (!allowedHearAboutOptions.includes(heardFrom)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid referral source.",
        },
        { status: 400 }
      );
    }

    // SMTP configuration.
    const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    const fromEmail = process.env.SMTP_FROM || smtpUser;
    const teamEmail =
      process.env.TEAM_EMAIL || "info@globalbusinesssummits.com";

    if (!smtpUser || !smtpPass || !fromEmail || !teamEmail) {
      console.error(
        "Token Economy registration: SMTP configuration is incomplete."
      );

      return NextResponse.json(
        {
          success: false,
          message: "Email service is not configured.",
        },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure:
        process.env.SMTP_SECURE === "true" || smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const safe = (value: string) => escapeHtml(value);

    const submittedAt = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const solutionsText = solutionsInterested.join(", ");

    const solutionsHtml = solutionsInterested
      .map((solution) => `<li>${safe(solution)}</li>`)
      .join("");

    const marketingConsentText = marketingConsent ? "Yes" : "No";

    // ==========================================
    // SAVE DELEGATE REGISTRATION TO GOOGLE SHEETS
    // ==========================================

    // try {
    //   await appendDelegateLead({
    //     submittedAt,
    //     fullName,
    //     organisation,
    //     jobTitle,
    //     email,
    //     phoneNumber,
    //     heardFrom,
    //     referralCode,
    //     solutionsInterested,
    //     agreeTerms,
    //     marketingConsent,
    //   });
    // } catch (error) {
    //   console.error("Google Sheets save failed:", error);

    //   return NextResponse.json(
    //     {
    //       success: false,
    //       message: "Unable to save registration. Please try again.",
    //     },
    //     { status: 503 }
    //   );
    // }

    // ==========================================
    // INTERNAL TEAM NOTIFICATION EMAIL
    // ==========================================

    await transporter.sendMail({
      from: `"Token Economy Summit & Expo 2027" <${fromEmail}>`,
      to: teamEmail,
      replyTo: email,
      subject: `New Delegate Registration — ${fullName}`,

      text: `
NEW DELEGATE REGISTRATION

EVENT
${EVENT_NAME}

PERSONAL DETAILS
Full Name: ${fullName}
Company / Organisation: ${organisation}
Job Title: ${jobTitle}
Email: ${email}
Phone Number: ${phoneNumber}

REGISTRATION DETAILS
Where did you hear about us?: ${heardFrom}
Referral Code: ${referralCode || "Not provided"}

AREAS OF INTEREST
${solutionsText}

CONSENT DETAILS
Terms and Conditions: Accepted
Marketing Consent: ${marketingConsentText}

EVENT DETAILS
Date: ${EVENT_DATE}
Location: ${EVENT_LOCATION}
Website: ${EVENT_WEBSITE}

Submitted At: ${submittedAt}
      `.trim(),

      html: `
        <div style="font-family:Arial,sans-serif;color:#263247;max-width:700px;margin:auto;line-height:1.7;border:1px solid #e8edf5;">

          <div style="background:#101A35;padding:28px 32px;color:#fff;">
            <p style="margin:0 0 10px;color:#80A5FF;font-size:11px;letter-spacing:3px;text-transform:uppercase;">
              ${EVENT_NAME}
            </p>

            <h2 style="margin:0;color:#ffffff;font-size:23px;">
              New Delegate Registration
            </h2>

            <p style="margin:8px 0 0;color:#dbe6f5;font-size:13px;">
              A new delegate registration has been submitted.
            </p>
          </div>

          <div style="padding:28px 32px;">

            <h3 style="color:#172C54;">Personal Details</h3>

            <table cellpadding="10" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
              <tr>
                <td><strong>Full Name</strong></td>
                <td>${safe(fullName)}</td>
              </tr>
              <tr>
                <td><strong>Organisation</strong></td>
                <td>${safe(organisation)}</td>
              </tr>
              <tr>
                <td><strong>Job Title</strong></td>
                <td>${safe(jobTitle)}</td>
              </tr>
              <tr>
                <td><strong>Email</strong></td>
                <td>${safe(email)}</td>
              </tr>
              <tr>
                <td><strong>Phone</strong></td>
                <td>${safe(phoneNumber)}</td>
              </tr>
            </table>

            <h3 style="color:#172C54;margin-top:28px;">
              Registration Details
            </h3>

            <table cellpadding="10" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
              <tr>
                <td><strong>Referral Source</strong></td>
                <td>${safe(heardFrom)}</td>
              </tr>
              <tr>
                <td><strong>Referral Code</strong></td>
                <td>${safe(referralCode || "Not provided")}</td>
              </tr>
            </table>

            <h3 style="color:#172C54;margin-top:28px;">
              Areas of Interest
            </h3>

            <ul style="padding-left:20px;font-size:14px;">
              ${solutionsHtml}
            </ul>

            <h3 style="color:#172C54;margin-top:28px;">
              Consent Details
            </h3>

            <p style="font-size:14px;">
              Terms and Conditions: Accepted
            </p>

            <p style="font-size:14px;">
              Marketing Consent: ${marketingConsentText}
            </p>

            <p style="font-size:14px;">
              <strong>Submitted At:</strong> ${safe(submittedAt)}
            </p>

            <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />

            <p style="color:#667085;font-size:13px;">
              ${safe(EVENT_NAME)}<br/>
              ${EVENT_DATE} · ${EVENT_LOCATION}<br/>
              <a href="${EVENT_WEBSITE}" style="color:#3E6BFF;">
                ${EVENT_WEBSITE}
              </a>
            </p>

          </div>
        </div>
      `,
    });

    // ==========================================
    // DELEGATE THANK-YOU EMAIL
    // ==========================================

    await transporter.sendMail({
      from: `"Global Business Summits Group" <${fromEmail}>`,
      to: email,
      subject: `Thank You for Registering | ${EVENT_NAME}`,

      text: `
Dear ${fullName},

Greetings from Global Business Summits Group!

Thank you for registering your interest in ${EVENT_NAME}.

The summit brings together institutions, financial leaders, technology innovators and decision-makers exploring the next evolution of financial infrastructure.

Join us for conversations and insights around:

- Digital Payments
- Real-World Asset Tokenization
- Programmable Money
- Stablecoins
- Cross-Border Payments
- Institutional Digital Assets
- Blockchain Infrastructure
- Financial Innovation

EVENT DETAILS

Event: ${EVENT_NAME}
Date: ${EVENT_DATE}
Location: ${EVENT_LOCATION}

Website: ${EVENT_WEBSITE}

Your registration request has been received successfully.

Our team will contact you with further details and registration confirmation.

We look forward to welcoming you to the summit.

Warm regards,
Team Global Business Summits Group

${EVENT_WEBSITE}
      `.trim(),

      html: `
        <div style="font-family:Arial,sans-serif;color:#263247;max-width:650px;margin:auto;line-height:1.8;border:1px solid #e8edf5;">

          <div style="background:#101A35;padding:30px 32px;">

            <p style="margin:0 0 12px;color:#80A5FF;font-size:11px;letter-spacing:3px;text-transform:uppercase;">
              Global Business Summits Group
            </p>

            <h2 style="margin:0;color:#ffffff;font-size:23px;line-height:1.4;">
              The Token Economy Summit & Expo 2027
            </h2>

            <p style="margin:10px 0 0;color:#D6E1F5;font-size:13px;">
              VALUE, REIMAGINED.
            </p>

          </div>

          <div style="padding:32px;">

            <p>Dear ${safe(fullName)},</p>

            <p>
              Greetings from Global Business Summits Group!
            </p>

            <p>
              Thank you for registering your interest in
              <strong>The Token Economy Summit & Expo 2027.</strong>
            </p>

            <p>
              The summit brings together institutions, financial
              leaders, technology innovators and decision-makers
              exploring the next evolution of financial infrastructure.
            </p>

            <div style="background:#F4F7FC;border-left:3px solid #3E6BFF;padding:20px 22px;margin:25px 0;">

              <h3 style="margin:0 0 14px;color:#172C54;font-size:16px;">
                Event Details
              </h3>

              <p style="margin:6px 0;font-size:14px;">
                <strong>Event:</strong> ${EVENT_NAME}
              </p>

              <p style="margin:6px 0;font-size:14px;">
                <strong>Date:</strong> ${EVENT_DATE}
              </p>

              <p style="margin:6px 0;font-size:14px;">
                <strong>Location:</strong> ${EVENT_LOCATION}
              </p>

            </div>

            <h3 style="color:#172C54;font-size:16px;">
              What to Explore
            </h3>

            <ul style="padding-left:20px;color:#475467;font-size:14px;">
              <li>Digital Payments</li>
              <li>Real-World Asset Tokenization</li>
              <li>Programmable Money</li>
              <li>Stablecoins</li>
              <li>Cross-Border Payments</li>
              <li>Institutional Digital Assets</li>
              <li>Blockchain Infrastructure</li>
              <li>Financial Innovation</li>
            </ul>

            <p>
              Your registration request has been received successfully.
              Our team will contact you with further details and
              registration confirmation.
            </p>

            <p>
              We look forward to welcoming you to the summit.
            </p>

            <div style="margin:30px 0;text-align:center;">
              <a
                href="${EVENT_WEBSITE}"
                style="display:inline-block;background:#3E6BFF;color:#ffffff;text-decoration:none;padding:14px 26px;font-size:12px;font-weight:bold;letter-spacing:1px;"
              >
                VISIT EVENT WEBSITE
              </a>
            </div>

            <p style="margin-top:30px;">
              Warm regards,<br/>
              <strong>Team Global Business Summits Group</strong>
            </p>

          </div>

          <div style="background:#F4F7FC;padding:18px 32px;text-align:center;">

            <a
              href="${EVENT_WEBSITE}"
              style="color:#3E6BFF;font-size:12px;text-decoration:none;"
            >
              www.tokeneconomysummit.com
            </a>

            <p style="margin:8px 0 0;color:#98A2B3;font-size:11px;">
              © ${new Date().getFullYear()} Global Business Summits Group.
              All rights reserved.
            </p>

          </div>

        </div>
      `,
    });

    // ==========================================
    // SUCCESS RESPONSE
    // ==========================================

    return NextResponse.json(
      {
        success: true,
        message:
          "Your Token Economy Summit delegate registration has been submitted successfully.",
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Token Economy delegate registration error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to process your registration right now. Please try again later.",
      },
      { status: 500 }
    );
  }
}
