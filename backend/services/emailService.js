import dotenv from 'dotenv';

dotenv.config();

const BREVO_API_KEY = process.env.SMTP_PASS;
const SENDER_EMAIL = process.env.SMTP_USER;
const SENDER_NAME = 'FitWave Security';

/**
 * Send 4-Digit OTP Verification Email via Brevo API
 */
export const sendOtpEmail = async (toEmail, otp, name = 'Athlete') => {
  console.log(`\n======================================================`);
  console.log(`⚡ [FITWAVE SECURITY] 4-Digit OTP for: ${toEmail}`);
  console.log(`🔑 4-Digit Code: ${otp}`);
  console.log(`📤 Verified Sender: ${SENDER_EMAIL}`);
  console.log(`⏳ Valid for: 5 Minutes`);
  console.log(`======================================================\n`);

  const htmlContent = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>FitWave 4-Digit Verification Code</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #050811; color: #f8fafc; margin: 0; padding: 20px; }
      .container { max-width: 500px; margin: 0 auto; background: #0e1526; border: 1px solid rgba(0, 229, 255, 0.25); border-radius: 20px; padding: 36px 28px; box-shadow: 0 10px 40px rgba(0,0,0,0.6); }
      .logo { text-align: center; margin-bottom: 24px; }
      .logo-title { font-size: 28px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; }
      .logo-accent { color: #00e5ff; }
      .otp-box { background: rgba(0, 229, 255, 0.1); border: 2px dashed #00e5ff; border-radius: 16px; padding: 20px; text-align: center; margin: 24px 0; }
      .otp-code { font-size: 44px; font-weight: 900; letter-spacing: 12px; color: #00e5ff; font-family: 'Courier New', Courier, monospace; }
      .footer { text-align: center; font-size: 12px; color: #64748b; margin-top: 28px; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 16px; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="logo">
        <div class="logo-title">Fit<span class="logo-accent">Wave</span></div>
        <div style="font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px;">AI Biometric OS</div>
      </div>
      <h2 style="font-size: 20px; font-weight: 700; color: #f8fafc; margin-bottom: 8px;">Your 4-Digit Verification Code</h2>
      <p style="font-size: 14px; color: #94a3b8; line-height: 1.6; margin: 0 0 16px 0;">
        Hello <strong>${name}</strong>,<br>
        Use the 4-digit code below to verify your email and complete your FitWave registration:
      </p>
      <div class="otp-box">
        <div class="otp-code">${otp}</div>
        <div style="font-size: 12px; color: #94a3b8; margin-top: 8px;">Valid for 5 minutes</div>
      </div>
      <p style="font-size: 13px; color: #64748b; line-height: 1.5;">
        If you did not request this verification code, please ignore this email.
      </p>
      <div class="footer">
        &copy; 2026 FitWave Inc. All rights reserved. Delivered via Brevo.
      </div>
    </div>
  </body>
  </html>`;

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'api-key': BREVO_API_KEY
      },
      body: JSON.stringify({
        sender: { name: SENDER_NAME, email: SENDER_EMAIL },
        to: [{ email: toEmail, name: name }],
        subject: `🔐 ${otp} is your FitWave 4-Digit verification code`,
        htmlContent: htmlContent
      })
    });

    const data = await res.json();
    if (res.ok || res.status === 201) {
      console.log(`✅ Brevo API: OTP email sent to ${toEmail}. MessageId:`, data.messageId);
      return { success: true, messageId: data.messageId };
    } else {
      console.warn('⚠️ Brevo API returned error status:', res.status, data);
      return { success: false, error: data.message || 'Brevo API error' };
    }
  } catch (err) {
    console.error('Brevo API request failed:', err);
    return { success: false, error: err.message };
  }
};

export default { sendOtpEmail };
