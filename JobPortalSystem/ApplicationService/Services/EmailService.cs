using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace ApplicationService.Services;

public class EmailService(IConfiguration config, ILogger<EmailService> logger) : IEmailService
{
    // ── Public methods ────────────────────────────────────────────────────────

    public Task SendApplicationSubmittedAsync(string toEmail, Guid jobId, Guid applicationId) =>
        SendEmailAsync(toEmail,
            "✅ Application Submitted — JobPortal",
            BuildLayout(
                preheader: "Your application has been submitted successfully!",
                heroIcon: "📨",
                heroColor: "#2563eb",
                title: "Application Submitted!",
                content: $"""
                    <p style="margin:0 0 20px;color:#475569;font-size:15px;line-height:1.7;">
                      Great news! Your application has been <strong>submitted successfully</strong>.
                      Our team will notify you as soon as a recruiter reviews it.
                    </p>

                    {InfoCard(new[] {
                        ("📋 Application ID", applicationId.ToString()),
                        ("💼 Job ID",          jobId.ToString()),
                        ("📅 Submitted",       DateTime.UtcNow.ToString("dddd, MMMM d yyyy 'at' HH:mm 'UTC'")),
                        ("📊 Status",          "Submitted")
                    }, "#eff6ff", "#bfdbfe", "#1e40af")}

                    <div style="background:#f0fdf4;border-left:4px solid #22c55e;border-radius:0 8px 8px 0;
                                padding:14px 16px;margin:24px 0 0;">
                      <p style="margin:0;font-size:13px;color:#15803d;font-weight:600;">
                        💡 Tip: Keep your profile updated to improve your chances of getting shortlisted!
                      </p>
                    </div>
                """,
                footerNote: "You're receiving this because you applied for a job on JobPortal."
            ));

    public Task SendApplicationStatusChangedAsync(string toEmail, Guid jobId, Guid applicationId, string newStatus) =>
        SendEmailAsync(toEmail,
            $"{StatusEmoji(newStatus)} Application {newStatus} — JobPortal",
            BuildLayout(
                preheader: $"Your application status has been updated to {newStatus}.",
                heroIcon: StatusEmoji(newStatus),
                heroColor: StatusColor(newStatus),
                title: $"Application {newStatus}",
                content: $"""
                    <p style="margin:0 0 20px;color:#475569;font-size:15px;line-height:1.7;">
                      {StatusIntro(newStatus)}
                    </p>

                    <!-- Status badge -->
                    <div style="text-align:center;margin:0 0 24px;">
                      <span style="display:inline-block;background:{StatusColor(newStatus)}18;
                                   color:{StatusColor(newStatus)};border:2px solid {StatusColor(newStatus)}40;
                                   padding:8px 28px;border-radius:100px;font-size:15px;font-weight:800;
                                   letter-spacing:0.5px;">
                        {StatusEmoji(newStatus)} {newStatus}
                      </span>
                    </div>

                    {InfoCard(new[] {
                        ("📋 Application ID", applicationId.ToString()),
                        ("💼 Job ID",          jobId.ToString()),
                        ("📅 Updated",         DateTime.UtcNow.ToString("dddd, MMMM d yyyy 'at' HH:mm 'UTC'"))
                    }, StatusBg(newStatus), StatusBorder(newStatus), StatusColor(newStatus))}

                    {StatusActionBlock(newStatus)}
                """,
                footerNote: "You're receiving this because you have an active application on JobPortal."
            ));

    public Task SendApplicationWithdrawnAsync(string toEmail, Guid jobId, Guid applicationId) =>
        SendEmailAsync(toEmail,
            "↩️ Application Withdrawn — JobPortal",
            BuildLayout(
                preheader: "Your application has been withdrawn.",
                heroIcon: "↩️",
                heroColor: "#64748b",
                title: "Application Withdrawn",
                content: $"""
                    <p style="margin:0 0 20px;color:#475569;font-size:15px;line-height:1.7;">
                      Your application has been <strong>withdrawn successfully</strong>.
                      You can always apply again in the future if you change your mind.
                    </p>

                    {InfoCard(new[] {
                        ("📋 Application ID", applicationId.ToString()),
                        ("💼 Job ID",          jobId.ToString()),
                        ("📅 Withdrawn",       DateTime.UtcNow.ToString("dddd, MMMM d yyyy 'at' HH:mm 'UTC'"))
                    }, "#f8fafc", "#e2e8f0", "#64748b")}

                    <div style="text-align:center;margin:24px 0 0;">
                      <a href="http://localhost:4200/jobs"
                         style="display:inline-block;background:linear-gradient(135deg,#6366f1,#a855f7);
                                color:#fff;text-decoration:none;padding:13px 32px;border-radius:10px;
                                font-weight:700;font-size:14px;">
                        Browse More Jobs →
                      </a>
                    </div>
                """,
                footerNote: "You're receiving this because you withdrew an application on JobPortal."
            ));

    // ── Helpers ───────────────────────────────────────────────────────────────

    private static string StatusEmoji(string status) => status switch
    {
        "Reviewed"    => "👀",
        "Shortlisted" => "⭐",
        "Rejected"    => "❌",
        "Withdrawn"   => "↩️",
        _             => "🔄"
    };

    private static string StatusColor(string status) => status switch
    {
        "Reviewed"    => "#d97706",
        "Shortlisted" => "#059669",
        "Rejected"    => "#dc2626",
        _             => "#6366f1"
    };

    private static string StatusBg(string status) => status switch
    {
        "Reviewed"    => "#fffbeb",
        "Shortlisted" => "#f0fdf4",
        "Rejected"    => "#fef2f2",
        _             => "#f5f3ff"
    };

    private static string StatusBorder(string status) => status switch
    {
        "Reviewed"    => "#fde68a",
        "Shortlisted" => "#bbf7d0",
        "Rejected"    => "#fecaca",
        _             => "#ddd6fe"
    };

    private static string StatusIntro(string status) => status switch
    {
        "Reviewed"    => "A recruiter has <strong>reviewed your application</strong>. You're one step closer — hang tight!",
        "Shortlisted" => "🎉 Congratulations! You've been <strong>shortlisted</strong> for this position. The recruiter is impressed with your profile!",
        "Rejected"    => "We're sorry to inform you that your application was <strong>not selected</strong> at this time. Don't be discouraged — keep applying!",
        _             => $"Your application status has been updated to <strong>{status}</strong>."
    };

    private static string StatusActionBlock(string status) => status switch
    {
        "Shortlisted" => $"""
            <div style="background:linear-gradient(135deg,#f0fdf4,#dcfce7);border:1px solid #bbf7d0;
                        border-radius:12px;padding:20px;margin:24px 0 0;text-align:center;">
              <p style="margin:0 0 12px;font-size:14px;color:#15803d;font-weight:700;">
                🚀 You're shortlisted! Prepare for the next step.
              </p>
              <a href="http://localhost:4200/seeker/dashboard"
                 style="display:inline-block;background:linear-gradient(135deg,#059669,#10b981);
                        color:#fff;text-decoration:none;padding:12px 28px;border-radius:9px;
                        font-weight:700;font-size:14px;">
                View Dashboard →
              </a>
            </div>
            """,
        "Rejected" => $"""
            <div style="text-align:center;margin:24px 0 0;">
              <a href="http://localhost:4200/jobs"
                 style="display:inline-block;background:linear-gradient(135deg,#6366f1,#a855f7);
                        color:#fff;text-decoration:none;padding:13px 32px;border-radius:10px;
                        font-weight:700;font-size:14px;">
                Explore More Jobs →
              </a>
            </div>
            """,
        _ => string.Empty
    };

    /// <summary>Renders a styled info card with key-value rows.</summary>
    private static string InfoCard(
        (string Label, string Value)[] rows,
        string bgColor, string borderColor, string labelColor)
    {
        var rowsHtml = string.Join("\n", rows.Select((r, i) => $"""
            <tr>
              <td style="padding:12px 18px;{(i < rows.Length - 1 ? $"border-bottom:1px solid {borderColor};" : "")}">
                <span style="font-size:12px;color:{labelColor};font-weight:700;
                             text-transform:uppercase;letter-spacing:0.8px;">{r.Label}</span><br>
                <span style="font-size:14px;color:#1e293b;font-weight:500;
                             font-family:'Courier New',monospace;word-break:break-all;">{r.Value}</span>
              </td>
            </tr>
            """));

        return $"""
            <table width="100%" cellpadding="0" cellspacing="0"
                   style="background:{bgColor};border:1px solid {borderColor};
                          border-radius:12px;overflow:hidden;margin:0 0 4px;">
              {rowsHtml}
            </table>
            """;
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

          <!-- Preheader -->
          <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;color:#f1f5f9;">
            {preheader}
            &nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
          </div>

          <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 16px;">
            <tr>
              <td align="center">

                <!-- Card -->
                <table width="100%" cellpadding="0" cellspacing="0"
                       style="max-width:580px;background:#ffffff;border-radius:20px;
                              box-shadow:0 4px 24px rgba(0,0,0,0.08);overflow:hidden;">

                  <!-- Header -->
                  <tr>
                    <td style="background:linear-gradient(135deg,#0f172a 0%,#1e3a5f 100%);padding:28px 36px;">
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td>
                            <table cellpadding="0" cellspacing="0">
                              <tr>
                                <td style="background:linear-gradient(135deg,#2563eb,#06b6d4);
                                           border-radius:10px;width:36px;height:36px;
                                           text-align:center;vertical-align:middle;">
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

                  <!-- Hero -->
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

                  <!-- Body -->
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
                            <span style="font-size:11px;color:#cbd5e1;">Sent with ❤️</span>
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

    // ── SMTP sender ───────────────────────────────────────────────────────────

    private async Task SendEmailAsync(string toEmail, string subject, string htmlContent)
    {
        try
        {
            var host     = config["Smtp:Host"]     ?? "smtp.gmail.com";
            var port     = config.GetValue<int>("Smtp:Port", 587);
            var username = config["Smtp:Username"] ?? string.Empty;
            var password = config["Smtp:Password"] ?? string.Empty;
            var fromName = config["Smtp:FromName"] ?? "JobPortal";

            if (string.IsNullOrEmpty(password) || password == "your-app-password")
            {
                logger.LogWarning("Email sending bypassed — Smtp:Password not configured.");
                return;
            }

            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(fromName, username));
            message.To.Add(new MailboxAddress(string.Empty, toEmail));
            message.Subject = subject;
            message.Body = new BodyBuilder { HtmlBody = htmlContent }.ToMessageBody();

            using var client = new SmtpClient();
            await client.ConnectAsync(host, port, SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(username, password);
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
