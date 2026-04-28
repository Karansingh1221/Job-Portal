using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace IdentityService.Services;

public class EmailService(IConfiguration config, ILogger<EmailService> logger) : IEmailService
{
    // ── Public methods ────────────────────────────────────────────────────────

    public async Task SendVerificationEmailAsync(string toEmail, string verificationToken)
    {
        var body = BuildLayout(
            preheader: $"Your verification code is {verificationToken}",
            heroIcon: "✉️",
            heroColor: "#2563eb",
            title: "Verify Your Email Address",
            content: $"""
                <p style="margin:0 0 20px;color:#475569;font-size:15px;line-height:1.7;">
                  Thanks for signing up! Please use the 6-digit code below to verify your email address.
                  This code expires in <strong>24 hours</strong>.
                </p>

                <!-- OTP Box -->
                <div style="background:#f0f9ff;border:2px dashed #93c5fd;border-radius:14px;padding:28px 20px;text-align:center;margin:0 0 24px;">
                  <p style="margin:0 0 8px;font-size:13px;color:#64748b;text-transform:uppercase;letter-spacing:1.5px;font-weight:600;">Your Verification Code</p>
                  <p style="margin:0;font-size:42px;font-weight:900;letter-spacing:12px;color:#1d4ed8;font-family:'Courier New',monospace;">{verificationToken}</p>
                </div>

                <p style="margin:0 0 8px;color:#94a3b8;font-size:13px;text-align:center;">
                  Didn't request this? You can safely ignore this email.
                </p>
            """,
            footerNote: "This code expires in 24 hours."
        );

        await SendEmailAsync(toEmail, "🔐 Verify your email — JobPortal", body);
    }

    public async Task SendPasswordResetEmailAsync(string toEmail, string resetToken)
    {
        var body = BuildLayout(
            preheader: $"Your password reset code is {resetToken}",
            heroIcon: "🔑",
            heroColor: "#7c3aed",
            title: "Reset Your Password",
            content: $"""
                <p style="margin:0 0 20px;color:#475569;font-size:15px;line-height:1.7;">
                  We received a request to reset your password. Use the code below to proceed.
                  This code expires in <strong>1 hour</strong>.
                </p>

                <!-- OTP Box -->
                <div style="background:#faf5ff;border:2px dashed #c4b5fd;border-radius:14px;padding:28px 20px;text-align:center;margin:0 0 24px;">
                  <p style="margin:0 0 8px;font-size:13px;color:#64748b;text-transform:uppercase;letter-spacing:1.5px;font-weight:600;">Password Reset Code</p>
                  <p style="margin:0;font-size:42px;font-weight:900;letter-spacing:12px;color:#7c3aed;font-family:'Courier New',monospace;">{resetToken}</p>
                </div>

                <div style="background:#fef2f2;border-left:4px solid #ef4444;border-radius:0 8px 8px 0;padding:14px 16px;margin:0 0 20px;">
                  <p style="margin:0;font-size:13px;color:#dc2626;font-weight:600;">
                    ⚠️ If you didn't request a password reset, please secure your account immediately.
                  </p>
                </div>
            """,
            footerNote: "This code expires in 1 hour. Never share it with anyone."
        );

        await SendEmailAsync(toEmail, "🔑 Password reset code — JobPortal", body);
    }

    public async Task SendWelcomeEmailAsync(string toEmail)
    {
        var body = BuildLayout(
            preheader: "Welcome to JobPortal — your career journey starts here!",
            heroIcon: "🎉",
            heroColor: "#059669",
            title: "Welcome to JobPortal!",
            content: $"""
                <p style="margin:0 0 20px;color:#475569;font-size:15px;line-height:1.7;">
                  You've successfully joined <strong>JobPortal Enterprise</strong> — a platform trusted by
                  50,000+ professionals and 500+ companies. We're excited to have you on board!
                </p>

                <!-- Feature highlights -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
                  {FeatureRow("🔍", "Discover Jobs", "Browse thousands of curated job listings tailored to your skills.")}
                  {FeatureRow("📄", "Build Your Resume", "Create a professional resume with our easy-to-use builder.")}
                  {FeatureRow("📬", "Track Applications", "Monitor every application in real-time from your dashboard.")}
                  {FeatureRow("⭐", "Get Shortlisted", "Stand out to top recruiters and land your dream role.")}
                </table>

                <div style="text-align:center;margin:0 0 8px;">
                  <a href="http://localhost:4200/jobs"
                     style="display:inline-block;background:linear-gradient(135deg,#059669,#10b981);color:#fff;
                            text-decoration:none;padding:14px 36px;border-radius:10px;font-weight:700;
                            font-size:15px;letter-spacing:0.3px;">
                    Browse Jobs Now →
                  </a>
                </div>
            """,
            footerNote: "You're receiving this because you just created a JobPortal account."
        );

        await SendEmailAsync(toEmail, "🎉 Welcome to JobPortal!", body);
    }

    public async Task SendLoginNotificationEmailAsync(string toEmail, string ipAddress)
    {
        var now = DateTime.UtcNow.ToString("dddd, MMMM d yyyy 'at' HH:mm 'UTC'");
        var body = BuildLayout(
            preheader: "A new login was detected on your JobPortal account.",
            heroIcon: "🔔",
            heroColor: "#d97706",
            title: "New Login Detected",
            content: $"""
                <p style="margin:0 0 20px;color:#475569;font-size:15px;line-height:1.7;">
                  We noticed a new sign-in to your JobPortal account. Here are the details:
                </p>

                <!-- Login details table -->
                <table width="100%" cellpadding="0" cellspacing="0"
                       style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;margin:0 0 24px;overflow:hidden;">
                  <tr>
                    <td style="padding:14px 18px;border-bottom:1px solid #fde68a;">
                      <span style="font-size:13px;color:#92400e;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;">Time</span><br>
                      <span style="font-size:15px;color:#1c1917;font-weight:500;">{now}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:14px 18px;">
                      <span style="font-size:13px;color:#92400e;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;">IP Address</span><br>
                      <span style="font-size:15px;color:#1c1917;font-weight:500;font-family:'Courier New',monospace;">{ipAddress}</span>
                    </td>
                  </tr>
                </table>

                <div style="background:#fef2f2;border-left:4px solid #ef4444;border-radius:0 8px 8px 0;padding:14px 16px;margin:0 0 20px;">
                  <p style="margin:0;font-size:13px;color:#dc2626;font-weight:600;">
                    ⚠️ If this wasn't you, please reset your password immediately to secure your account.
                  </p>
                </div>
            """,
            footerNote: "You're receiving this security alert because login notifications are enabled."
        );

        await SendEmailAsync(toEmail, "🔔 New login detected — JobPortal", body);
    }

    // ── Layout builder ────────────────────────────────────────────────────────

    private static string BuildLayout(
        string preheader,
        string heroIcon,
        string heroColor,
        string title,
        string content,
        string footerNote)
    {
        return $"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width,initial-scale=1.0">
          <meta http-equiv="X-UA-Compatible" content="IE=edge">
          <title>{title}</title>
        </head>
        <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Inter',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">

          <!-- Preheader (hidden preview text) -->
          <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;color:#f1f5f9;">
            {preheader}
            &nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
          </div>

          <!-- Outer wrapper -->
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 16px;">
            <tr>
              <td align="center">

                <!-- Card -->
                <table width="100%" cellpadding="0" cellspacing="0"
                       style="max-width:580px;background:#ffffff;border-radius:20px;
                              box-shadow:0 4px 24px rgba(0,0,0,0.08);overflow:hidden;">

                  <!-- Header bar -->
                  <tr>
                    <td style="background:linear-gradient(135deg,#0f172a 0%,#1e3a5f 100%);padding:28px 36px;">
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td>
                            <table cellpadding="0" cellspacing="0">
                              <tr>
                                <td style="background:linear-gradient(135deg,#2563eb,#06b6d4);
                                           border-radius:10px;width:36px;height:36px;text-align:center;
                                           vertical-align:middle;padding:0;">
                                  <span style="font-size:18px;line-height:36px;">💼</span>
                                </td>
                                <td style="padding-left:10px;">
                                  <span style="color:#ffffff;font-size:16px;font-weight:800;letter-spacing:-0.3px;">
                                    JobPortal Enterprise
                                  </span>
                                </td>
                              </tr>
                            </table>
                          </td>
                          <td align="right">
                            <span style="color:rgba(255,255,255,0.4);font-size:12px;">
                              {DateTime.UtcNow:MMM d, yyyy}
                            </span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Hero section -->
                  <tr>
                    <td style="background:linear-gradient(180deg,#f8fafc 0%,#ffffff 100%);
                               padding:36px 36px 28px;text-align:center;border-bottom:1px solid #f1f5f9;">
                      <div style="display:inline-block;width:72px;height:72px;border-radius:20px;
                                  background:{heroColor}18;text-align:center;line-height:72px;
                                  font-size:36px;margin-bottom:16px;">
                        {heroIcon}
                      </div>
                      <h1 style="margin:0;font-size:24px;font-weight:800;color:#0f172a;
                                 letter-spacing:-0.5px;line-height:1.2;">
                        {title}
                      </h1>
                    </td>
                  </tr>

                  <!-- Body content -->
                  <tr>
                    <td style="padding:32px 36px;">
                      {content}
                    </td>
                  </tr>

                  <!-- Divider -->
                  <tr>
                    <td style="padding:0 36px;">
                      <hr style="border:none;border-top:1px solid #f1f5f9;margin:0;">
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="padding:24px 36px;background:#f8fafc;border-radius:0 0 20px 20px;">
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td>
                            <p style="margin:0 0 6px;font-size:12px;color:#94a3b8;line-height:1.6;">
                              {footerNote}
                            </p>
                            <p style="margin:0;font-size:12px;color:#cbd5e1;">
                              © {DateTime.UtcNow.Year} JobPortal Enterprise. All rights reserved.
                            </p>
                          </td>
                          <td align="right" style="vertical-align:bottom;">
                            <span style="font-size:11px;color:#cbd5e1;">
                              Sent with ❤️
                            </span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                </table>
                <!-- /Card -->

              </td>
            </tr>
          </table>

        </body>
        </html>
        """;
    }

    private static string FeatureRow(string icon, string title, string desc) => $"""
        <tr>
          <td style="padding:10px 0;vertical-align:top;">
            <table cellpadding="0" cellspacing="0">
              <tr>
                <td style="width:44px;height:44px;background:#f0fdf4;border-radius:10px;
                           text-align:center;vertical-align:middle;font-size:20px;flex-shrink:0;">
                  {icon}
                </td>
                <td style="padding-left:14px;vertical-align:middle;">
                  <p style="margin:0 0 2px;font-size:14px;font-weight:700;color:#0f172a;">{title}</p>
                  <p style="margin:0;font-size:13px;color:#64748b;line-height:1.5;">{desc}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        """;

    // ── SMTP sender ───────────────────────────────────────────────────────────

    private async Task SendEmailAsync(string toEmail, string subject, string htmlContent)
    {
        try
        {
            var fromEmail = config["Smtp:Username"] ?? "noreply@jobportal.local";
            var fromName  = config["Smtp:FromName"] ?? "JobPortal";
            var host      = config["Smtp:Host"]     ?? "smtp.gmail.com";
            var port      = config.GetValue<int>("Smtp:Port", 587);
            var password  = config["Smtp:Password"] ?? "";

            if (string.IsNullOrEmpty(password) || password == "your-app-password")
            {
                logger.LogWarning("Email sending bypassed — configure Smtp:Password in appsettings.json.");
                return;
            }

            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(fromName, fromEmail));
            message.To.Add(new MailboxAddress("", toEmail));
            message.Subject = subject;
            message.Body = new BodyBuilder { HtmlBody = htmlContent }.ToMessageBody();

            using var client = new SmtpClient();
            await client.ConnectAsync(host, port, SecureSocketOptions.Auto);
            await client.AuthenticateAsync(fromEmail, password);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);

            logger.LogInformation("Email sent → {Email} | {Subject}", toEmail, subject);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to send email to {Email}", toEmail);
        }
    }
}
