import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const DEV_FALLBACK_EMAIL = "jeswaa1810@gmail.com";

interface ProWelcomeEmailParams {
  toEmail: string;
  name?: string;
  defaultPassword?: string | null;
  dashboardUrl?: string;
}

export async function sendProWelcomeEmail({
  toEmail,
  name,
  defaultPassword,
  dashboardUrl = "http://localhost:3000/dashboard",
}: ProWelcomeEmailParams) {
  const displayName = name || toEmail.split("@")[0];
  const settingsUrl = `${dashboardUrl.replace(/\/dashboard.*$/, "")}/dashboard/settings`;

  // Always log credentials directly to the developer console for instant local access
  console.log("\n=======================================================");
  console.log("📨 [SHORTLIST PRO CREDENTIALS GENERATED]");
  console.log(`👤 Customer: ${displayName}`);
  console.log(`📧 Target Email: ${toEmail}`);
  if (defaultPassword) {
    console.log(`🔑 Default Password: ${defaultPassword}`);
  } else {
    console.log(`🔑 Password: Existing Custom Password`);
  }
  console.log(`🌐 Dashboard: ${dashboardUrl}`);
  console.log("=======================================================\n");

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to ShortList Pro</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F7F6F2; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #14213D;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F7F6F2; padding: 32px 16px;">
    <tr>
      <td align="center">
        <!-- Main Card -->
        <table width="100%" max-width="600" cellpadding="0" cellspacing="0" style="max-width: 580px; background-color: #ffffff; border-radius: 24px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.04);">
          
          <!-- Top Header Banner -->
          <tr>
            <td style="background-color: #14213D; padding: 32px 28px; text-align: center;">
              <table align="center" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <div style="background-color: #B7F34A; color: #14213D; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; padding: 4px 12px; border-radius: 100px; display: inline-block; margin-bottom: 12px;">
                      Pro Subscription Active
                    </div>
                    <h1 style="color: #ffffff; font-size: 24px; font-weight: 800; margin: 0; letter-spacing: -0.5px;">
                      Welcome to ShortList Pro, ${displayName}! ⚡
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding: 32px 28px;">
              <p style="font-size: 15px; line-height: 24px; color: #475569; margin: 0 0 20px 0;">
                Thank you for upgrading to <strong>ShortList Pro</strong>. Your workspace has been upgraded and your monthly high-volume AI quotas are now active.
              </p>

              <!-- Credentials Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 16px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748B; letter-spacing: 0.8px; margin: 0 0 12px 0;">
                      Your Account Credentials & Login Details
                    </p>
                    <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 13px;">
                      <tr>
                        <td style="padding: 5px 0; color: #64748B; width: 130px;">Email Address:</td>
                        <td style="padding: 5px 0; color: #14213D; font-weight: 600;">${toEmail}</td>
                      </tr>
                      ${
                        defaultPassword
                          ? `
                      <tr>
                        <td style="padding: 5px 0; color: #64748B;">Default Password:</td>
                        <td style="padding: 5px 0; color: #14213D; font-weight: 700;">
                          <span style="background-color: #E2E8F0; color: #0F172A; padding: 3px 8px; border-radius: 6px; font-family: monospace; font-size: 13px;">${defaultPassword}</span>
                        </td>
                      </tr>
                      `
                          : `
                      <tr>
                        <td style="padding: 5px 0; color: #64748B;">Password:</td>
                        <td style="padding: 5px 0; color: #14213D; font-weight: 600;">Existing Account Password (Active)</td>
                      </tr>
                      `
                      }
                      <tr>
                        <td style="padding: 5px 0; color: #64748B;">Plan Tier:</td>
                        <td style="padding: 5px 0; color: #14213D; font-weight: 600;">ShortList Pro ($9.99 / month)</td>
                      </tr>
                      <tr>
                        <td style="padding: 5px 0; color: #64748B;">Account Status:</td>
                        <td style="padding: 5px 0; color: #16A34A; font-weight: 700;">● Active & Verified</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Pro Perks Checklist -->
              <p style="font-size: 13px; font-weight: 700; color: #14213D; margin: 0 0 12px 0;">
                What is included in your Pro access:
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 13px; color: #334155; margin-bottom: 28px;">
                <tr>
                  <td style="padding: 6px 0;">✅ <strong>500 AI Resume Scans / month</strong> against target job postings</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0;">✅ <strong>500 Tailored Cover Letters / month</strong></td>
                </tr>
                <tr>
                  <td style="padding: 6px 0;">✅ <strong>All 6 Anti-AI & Humanized Tones</strong> (Natural, Metric-Heavy, etc.)</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0;">✅ <strong>Application Velocity Telemetry & Interview Radar</strong></td>
                </tr>
                <tr>
                  <td style="padding: 6px 0;">✅ <strong>1-Click Polite Follow-Up Email Generator</strong></td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td align="center">
                    <a href="${dashboardUrl}" style="background-color: #B7F34A; color: #14213D; font-size: 14px; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 12px; display: inline-block; box-shadow: 0 2px 8px rgba(183,243,74,0.35);">
                      Open Pro Dashboard →
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Security Notice -->
              <div style="background-color: #FFFBEB; border: 1px solid #FEF3C7; border-radius: 12px; padding: 14px 16px; font-size: 12px; color: #92400E; line-height: 18px;">
                💡 <strong>Security Tip:</strong> You can log in using your email and default password on any device. You can update to a custom password anytime in your <a href="${settingsUrl}" style="color: #92400E; font-weight: 700; text-decoration: underline;">Settings → Security</a> tab.
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F8FAFC; border-top: 1px solid #E2E8F0; padding: 20px 28px; text-align: center; font-size: 11px; color: #94A3B8;">
              <p style="margin: 0 0 6px 0;">© ${new Date().getFullYear()} ShortList AI. All rights reserved.</p>
              <p style="margin: 0;">You received this email because you subscribed to ShortList Pro.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  if (!resend) {
    console.warn("⚠️ [Resend Email]: RESEND_API_KEY is not configured in .env.local. Email dispatch skipped.");
    return { success: false, error: "RESEND_API_KEY is not configured" };
  }

  // Try direct send first
  try {
    const result = await resend.emails.send({
      from: "ShortList AI <onboarding@resend.dev>",
      to: [toEmail],
      subject: "🎉 Welcome to ShortList Pro — Your Account Credentials & Access",
      html: htmlContent,
    });

    if (result.error) {
      throw result.error;
    }

    console.log("✅ [Resend Email Sent Successfully]", { toEmail, id: result.data?.id });
    return { success: true, result };
  } catch (error: any) {
    // If Resend sandbox restricts recipient in local development, forward to verified dev email!
    const isSandboxRestriction =
      error?.statusCode === 403 ||
      error?.message?.includes("testing emails to your own email address") ||
      error?.name === "validation_error";

    if (isSandboxRestriction && toEmail !== DEV_FALLBACK_EMAIL) {
      console.warn(
        `⚠️ [Resend Sandbox Mode]: Forwarding dev credentials email for '${toEmail}' to verified account '${DEV_FALLBACK_EMAIL}'...`
      );

      try {
        const devResult = await resend.emails.send({
          from: "ShortList AI <onboarding@resend.dev>",
          to: [DEV_FALLBACK_EMAIL],
          subject: `[Dev Testing for: ${toEmail}] 🎉 Welcome to ShortList Pro — Credentials`,
          html: htmlContent,
        });

        console.log("✅ [Resend Dev Email Delivered to Owner Inbox]", {
          devEmail: DEV_FALLBACK_EMAIL,
          intendedFor: toEmail,
          id: devResult.data?.id,
        });
        return { success: true, forwardedTo: DEV_FALLBACK_EMAIL, devResult };
      } catch (devError) {
        console.error("❌ [Resend Dev Forward Error]", devError);
        return { success: false, error: devError };
      }
    }

    console.error("❌ [Resend Email Error]", error);
    return { success: false, error };
  }
}
