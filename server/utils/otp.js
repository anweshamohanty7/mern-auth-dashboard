import crypto from "crypto";

export function createOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

export function hashOtp(otp) {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

export function otpMatches(input, storedHash) {
  if (!input || !storedHash) return false;
  const inputHash = Buffer.from(hashOtp(input), "hex");
  const savedHash = Buffer.from(storedHash, "hex");
  return inputHash.length === savedHash.length &&
    crypto.timingSafeEqual(inputHash, savedHash);
}
