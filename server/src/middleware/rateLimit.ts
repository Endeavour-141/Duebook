import { rateLimit } from "express-rate-limit";

// after 10 wrong passwords for one email, wait 15 minutes
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => String(req.body?.email ?? "").trim().toLowerCase(),
  message: { error: "Too many attempts. Try again in 15 minutes." },
});

// no more than 20 sign up attempts an hour from one address
export const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  message: { error: "Too many sign ups. Try again later." },
  validate: { xForwardedForHeader: false },
});
