
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
// import { appendSponsorshipLead } from "@/lib/google-sheets";

export const runtime = "nodejs";

const EVENT_NAME = "Token Economy Summit & Expo 2027";
const EVENT_DATE = "24–25 February 2027";
const EVENT_LOCATION = "Mumbai, India";
const EVENT_WEBSITE = "https://www.tokeneconomysummit.com/";

const ALLOWED_INTERESTS = [
  "Exhibition Booth",
  "Thought Leadership / Speaking Opportunities",
  "Branding & Logo Visibility",
  "One-to-One Business Meetings",
  "Hosted Roundtables",
  "Product Demonstrations",
  "Workshops & Masterclasses",
  "Strategic Partnerships",
];

const ALLOWED_LEVELS = [
  "Title Partner",
  "Platinum Partner",
  "Gold Partner",
  "Silver Partner",
  "Exhibitor Partner",
];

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

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid form submission." },
        { status: 400 }
      );
    }

    // Extract form fields
    const fullName = cleanString(body.fullName);
    const companyName = cleanString(body.companyName);
    const title = cleanString(body.title);
    const phone = cleanString(body.phone);
    const businessEmail = cleanString(body.businessEmail);
    const companyWebsite = cleanString(body.companyWebsite);
    const sponsorInterest = cleanStringArray(body.sponsorInterest);
    const sponsorLevel = cleanStringArray(body.sponsorLevel);
    const sponsorObjectives = cleanString(body.sponsorObjectives);

    // Validate required fields
    if (
      !fullName ||
      !companyName ||
      !title ||
      !phone ||
      !businessEmail
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please complete all required fields.",
        },
        { status: 400 }
      );
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(businessEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid business email address.",
        },
        { status: 400 }
      );
    }

    // Validate phone
    if (phone.length < 7 || phone.length > 25) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid phone number.",
        },
        { status: 400 }
      );
    }

    // Validate field lengths
    const fields = [
      fullName,
      companyName,
      title,
      phone,
      businessEmail,
      companyWebsite,
      sponsorObjectives,
      ...sponsorInterest,
      ...sponsorLevel,
    ];

    if (fields.some((value) => value.length > 5000)) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more fields are too long.",
        },
        { status: 400 }
      );
    }

    // Validate sponsorship interests
    if (
      sponsorInterest.length === 0 ||
      sponsorInterest.some(
        (item) => !ALLOWED_INTERESTS.includes(item)
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select valid partnership opportunities.",
        },
        { status: 400 }
      );
    }

    // Validate sponsorship level
    if (
      sponsorLevel.length !== 1 ||
      sponsorLevel.some(
        (item) => !ALLOWED_LEVELS.includes(item)
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid partnership level.",
        },
        { status: 400 }
      );
    }

    // Validate company website when provided
    if (companyWebsite) {
      try {
        const websiteUrl = new URL(companyWebsite);

        if (
          websiteUrl.protocol !== "https:" &&
          websiteUrl.protocol !== "http:"
        ) {
          throw new Error("Invalid website protocol");
        }
      } catch {
        return NextResponse.json(
          {
            success: false,
            message: "Please enter a valid company website URL.",
          },
          { status: 400 }
        );
      }
    }

    // SMTP configuration
    const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpFrom = process.env.SMTP_FROM || smtpUser;

    const teamEmail =
      process.env.TEAM_EMAIL ||
      "info@globalbusinesssummits.com";

    if (!smtpUser || !smtpPass || !smtpFrom) {
      console.error(
        "Token Economy sponsorship enquiry: SMTP configuration is missing."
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

    const interestsText = sponsorInterest.join(", ");
    const levelsText = sponsorLevel.join(", ");
    const objectivesText = sponsorObjectives || "Not provided";
    const websiteText = companyWebsite || "Not provided";

    const interestsHtml = sponsorInterest
      .map((item) => `<li>${safe(item)}</li>`)
      .join("");

    const levelsHtml = sponsorLevel
      .map((item) => `<li>${safe(item)}</li>`)
      .join("");

    // Save enquiry to Google Sheets
    try {
    //   const sheetResult = await appendSponsorshipLead({
    //     submittedAt,
    //     fullName,
    //     organisation: companyName,
    //     jobTitle: title,
    //     email: businessEmail,
    //     phoneNumber: phone,
    //     companyWebsite,
    //     sponsorInterest,
    //     sponsorLevel,
    //     sponsorObjectives,
    //   });

      console.log(
        // "Token Economy sponsorship lead saved:",
        // sheetResult
      );
    } catch (sheetError) {
      console.error(
        "Token Economy Google Sheets error:",
        sheetError
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to save your partnership enquiry. Please try again.",
        },
        { status: 503 }
      );
    }

    // Send notification email to partnerships team
    const teamEmailResult = await transporter.sendMail({
      from: `"Token Economy Summit & Expo 2027" <${smtpFrom}>`,
      to: teamEmail,
      replyTo: businessEmail,
      subject: `New Partnership Enquiry — ${fullName}`,

      text: `
NEW PARTNERSHIP ENQUIRY
${EVENT_NAME}

CONTACT DETAILS

Full Name: ${fullName}
Company Name: ${companyName}
Job Title: ${title}
Phone: ${phone}
Business Email: ${businessEmail}
Company Website: ${websiteText}

PARTNERSHIP INTEREST

${interestsText}

PREFERRED PARTNERSHIP LEVEL

${levelsText}

PARTNERSHIP OBJECTIVES

${objectivesText}

SUBMITTED AT
${submittedAt}

EVENT DETAILS
${EVENT_NAME}
Date: ${EVENT_DATE}
Location: ${EVENT_LOCATION}
Website: ${EVENT_WEBSITE}
      `.trim(),

      html: `
        <div style="font-family:Arial,sans-serif;color:#222;max-width:700px;margin:auto;line-height:1.6">

          <div style="background:#101B35;padding:26px;color:#fff">
            <p style="margin:0 0 8px;color:#8DAAFF;font-size:12px;letter-spacing:2px">
              TOKEN ECONOMY SUMMIT & EXPO 2027
            </p>

            <h2 style="margin:0;color:#fff">
              New Partnership Enquiry
            </h2>

            <p style="margin:8px 0 0;color:#dbe6f5">
              A new partnership enquiry has been submitted through the website.
            </p>
          </div>

          <div style="padding:24px">

            <h3 style="color:#101B35">Contact Details</h3>

            <table cellpadding="9" cellspacing="0" style="border-collapse:collapse;width:100%">
              <tr>
                <td style="border-bottom:1px solid #eee"><b>Full Name</b></td>
                <td style="border-bottom:1px solid #eee">${safe(fullName)}</td>
              </tr>

              <tr>
                <td style="border-bottom:1px solid #eee"><b>Company</b></td>
                <td style="border-bottom:1px solid #eee">${safe(companyName)}</td>
              </tr>

              <tr>
                <td style="border-bottom:1px solid #eee"><b>Job Title</b></td>
                <td style="border-bottom:1px solid #eee">${safe(title)}</td>
              </tr>

              <tr>
                <td style="border-bottom:1px solid #eee"><b>Phone</b></td>
                <td style="border-bottom:1px solid #eee">${safe(phone)}</td>
              </tr>

              <tr>
                <td style="border-bottom:1px solid #eee"><b>Business Email</b></td>
                <td style="border-bottom:1px solid #eee">${safe(businessEmail)}</td>
              </tr>

              <tr>
                <td style="border-bottom:1px solid #eee"><b>Company Website</b></td>
                <td style="border-bottom:1px solid #eee">${safe(websiteText)}</td>
              </tr>
            </table>

            <h3 style="color:#101B35;margin-top:28px">
              Partnership Interests
            </h3>

            <ul>${interestsHtml}</ul>

            <h3 style="color:#101B35;margin-top:28px">
              Preferred Partnership Level
            </h3>

            <ul>${levelsHtml}</ul>

            <h3 style="color:#101B35;margin-top:28px">
              Partnership Objectives
            </h3>

            <div style="background:#f5f7fb;padding:16px;border-radius:8px;white-space:pre-wrap">${safe(objectivesText)}</div>

            <p style="margin-top:24px">
              <b>Submitted At:</b> ${safe(submittedAt)}
            </p>

            <hr style="border:none;border-top:1px solid #eee;margin:24px 0" />

            <p style="color:#666;font-size:13px">
              <b>${EVENT_NAME}</b><br/>
              ${EVENT_DATE} · ${EVENT_LOCATION}<br/>
              <a href="${EVENT_WEBSITE}" style="color:#3E6BFF">
                ${EVENT_WEBSITE}
              </a>
            </p>

          </div>
        </div>
      `,
    });

    console.log(
      "Partnership team notification sent:",
      teamEmailResult.messageId
    );

    // Send acknowledgement email to sponsor
    const sponsorEmailResult = await transporter.sendMail({
      from: `"Token Economy Summit & Expo 2027" <${smtpFrom}>`,
      to: businessEmail,
      subject: "We received your partnership enquiry",

      text: `
Dear ${fullName},

Thank you for your interest in partnering with ${EVENT_NAME}.

We have successfully received your partnership enquiry.

Our partnerships team will review your submission and contact you to discuss suitable partnership opportunities.

EVENT DETAILS

${EVENT_NAME}
Date: ${EVENT_DATE}
Location: ${EVENT_LOCATION}

Website: ${EVENT_WEBSITE}

Thank you for your interest.

We look forward to connecting with you.

Regards,
Partnerships Team
${EVENT_NAME}
      `.trim(),

      html: `
        <div style="font-family:Arial,sans-serif;color:#222;max-width:600px;margin:auto;line-height:1.7">

          <div style="background:#101B35;padding:26px;color:#fff">
            <p style="margin:0 0 8px;color:#8DAAFF;font-size:12px;letter-spacing:2px">
              TOKEN ECONOMY SUMMIT & EXPO 2027
            </p>

            <h2 style="margin:0;color:#fff">
              Thank You, ${safe(fullName)}!
            </h2>
          </div>

          <div style="padding:24px">

            <p>
              We have successfully received your partnership enquiry for
              <b>${EVENT_NAME}</b>.
            </p>

            <p>
              Our partnerships team will review your submission and contact you
              to discuss suitable partnership opportunities.
            </p>

            <div style="background:#f5f7fb;padding:18px;border-radius:8px;margin:24px 0">
              <b>Event:</b> ${EVENT_NAME}<br/>
              <b>Date:</b> ${EVENT_DATE}<br/>
              <b>Location:</b> ${EVENT_LOCATION}<br/>
              <b>Website:</b>
              <a href="${EVENT_WEBSITE}" style="color:#3E6BFF">
                tokeneconomysummit.com
              </a>
            </div>

            <p>
              Thank you for your interest. We look forward to connecting with you.
            </p>

            <p>
              Regards,<br/>
              <b>Partnerships Team</b><br/>
              ${EVENT_NAME}
            </p>

          </div>
        </div>
      `,
    });

    console.log(
      "Sponsor acknowledgement sent:",
      sponsorEmailResult.messageId
    );

    return NextResponse.json({
      success: true,
      message:
        "Your Token Economy partnership enquiry has been submitted successfully.",
    });

  } catch (error) {
    console.error(
      "Token Economy partnership enquiry error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Your enquiry could not be fully processed. Please contact our team if you have already submitted it.",
      },
      { status: 500 }
    );
  }
}
