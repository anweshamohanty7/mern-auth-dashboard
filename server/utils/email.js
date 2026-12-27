import nodemailer from "nodemailer";

export async function sendOtpEmail(email, otp, purpose = "verify your email") {
  const configured = process.env.SMTP_HOST && process.env.SMTP_USER &&
    process.env.SMTP_PASS;

  if (!configured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email service is not configured.");
    }
    console.log(`[DEV ONLY] OTP for ${email} to ${purpose}: ${otp}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: email,
    subject: "Your account security code",
    text: `Your code to ${purpose} is ${otp}. It expires in 10 minutes.`
  });
}
