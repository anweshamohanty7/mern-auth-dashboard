import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { createOtp, hashOtp, otpMatches } from "../utils/otp.js";
import { sendOtpEmail } from "../utils/email.js";

const OTP_LIFETIME_MS = 10 * 60 * 1000;

function setAuthCookie(res, userId) {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie("authToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    isVerified: user.isVerified,
    createdAt: user.createdAt
  };
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "");
}

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !validEmail(email) || !password || password.length < 8) {
      return res.status(400).json({
        message: "Enter a name, valid email and password with at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail }).select(
      "+verificationOtpHash +verificationOtpExpires"
    );

    if (user?.isVerified) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const otp = createOtp();
    if (!user) {
      user = new User({ name: name.trim(), email: normalizedEmail, password });
    } else {
      user.name = name.trim();
      user.password = password;
    }
    user.verificationOtpHash = hashOtp(otp);
    user.verificationOtpExpires = new Date(Date.now() + OTP_LIFETIME_MS);
    await user.save();
    await sendOtpEmail(user.email, otp, "verify your email");

    res.status(201).json({ message: "Account created. Check your email for the verification code.", email: user.email });
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(500).json({ message: "Could not create your account. Please try again." });
  }
}

export async function verifyEmail(req, res) {
  const { email, otp } = req.body;
  const user = await User.findOne({ email: email?.trim().toLowerCase() })
    .select("+verificationOtpHash +verificationOtpExpires");
  if (!user) return res.status(404).json({ message: "Account not found." });
  if (user.isVerified) return res.json({ message: "Email is already verified." });

  const valid = otpMatches(otp, user.verificationOtpHash) &&
    user.verificationOtpExpires > new Date();
  if (!valid) return res.status(400).json({ message: "Invalid or expired code." });

  user.isVerified = true;
  user.verificationOtpHash = undefined;
  user.verificationOtpExpires = undefined;
  await user.save();
  res.json({ message: "Email verified. You can now log in." });
}

export async function resendVerification(req, res) {
  const email = req.body.email?.trim().toLowerCase();
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "Account not found." });
  if (user.isVerified) return res.status(400).json({ message: "Email is already verified." });

  const otp = createOtp();
  user.verificationOtpHash = hashOtp(otp);
  user.verificationOtpExpires = new Date(Date.now() + OTP_LIFETIME_MS);
  await user.save();
  await sendOtpEmail(user.email, otp, "verify your email");
  res.json({ message: "A new verification code has been sent." });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.trim().toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password || ""))) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }
  if (!user.isVerified) {
    return res.status(403).json({ message: "Please verify your email before logging in." });
  }

  setAuthCookie(res, user._id.toString());
  res.json({ message: "Welcome back!", user: publicUser(user) });
}

export async function logout(req, res) {
  res.clearCookie("authToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax"
  });
  res.json({ message: "You have been logged out." });
}

export async function getMe(req, res) {
  res.json({ user: publicUser(req.user) });
}

export async function forgotPassword(req, res) {
  const email = req.body.email?.trim().toLowerCase();
  const user = await User.findOne({ email });
  // Same response avoids revealing whether an email is registered.
  if (!user) return res.json({ message: "If that account exists, a reset code has been sent." });

  const otp = createOtp();
  user.resetOtpHash = hashOtp(otp);
  user.resetOtpExpires = new Date(Date.now() + OTP_LIFETIME_MS);
  await user.save();
  await sendOtpEmail(user.email, otp, "reset your password");
  res.json({ message: "If that account exists, a reset code has been sent." });
}

export async function resetPassword(req, res) {
  const { email, otp, newPassword } = req.body;
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ message: "New password must be at least 8 characters." });
  }

  const user = await User.findOne({ email: email?.trim().toLowerCase() })
    .select("+resetOtpHash +resetOtpExpires");
  const valid = user && otpMatches(otp, user.resetOtpHash) &&
    user.resetOtpExpires > new Date();
  if (!valid) return res.status(400).json({ message: "Invalid or expired reset code." });

  user.password = newPassword;
  user.resetOtpHash = undefined;
  user.resetOtpExpires = undefined;
  await user.save();
  res.json({ message: "Password updated successfully. Please log in." });
}
