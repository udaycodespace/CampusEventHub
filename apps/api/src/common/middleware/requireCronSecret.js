import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value) => createHash("sha256").update(value).digest();

const requireCronSecret = (req, res, next) => {
  const expected = process.env.CRON_SECRET || "";
  const received = req.get("x-cron-secret") || "";
  const matches = timingSafeEqual(digest(received), digest(expected));

  if (!expected || !matches) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  return next();
};

export default requireCronSecret;
