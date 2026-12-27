import nodemailer from "nodemailer";

export async function sendOtpEmail(email, otp, purpose = "verify your email") {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.EMAIL_FROM || process.env.SMTP_USER;
  const senderName = process.env.EMAIL_FROM_NAME || "Northstar Workspace";

  if (!apiKey || !senderEmail) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email service is not configured.");
    }
    console.log(`[DEV ONLY] OTP for ${email} to ${purpose}: ${otp}`);
    return;
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email }],
      subject: "Your account security code",
      textContent: `Your code to ${purpose} is ${otp}. It expires in 10 minutes.`
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Brevo API error (${response.status}): ${errorBody}`);
  }
}
