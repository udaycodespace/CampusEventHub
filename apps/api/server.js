import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

const rootEnvPath = fileURLToPath(new URL("../../.env", import.meta.url));
dotenv.config({ path: rootEnvPath });
const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "test") {
  const missingEnv = ["MONGO_URI", "JWT_SECRET"].filter((name) => !process.env[name]);
  if (process.env.NODE_ENV === "production") {
    missingEnv.push(
      ...["CRON_SECRET", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"]
        .filter((name) => !process.env[name])
    );
  }
  if (missingEnv.length > 0) {
    console.error(`Missing required environment variable(s): ${missingEnv.join(", ")}. Set them in the repository root .env file.`);
    process.exit(1);
  }
}

const { default: app } = await import("./app.js");

if (process.env.NODE_ENV !== "test") {
  const MONGO_URI = process.env.MONGO_URI;
  const [{ initJobs }, { seedSuperAdmin }] = await Promise.all([
    import("./src/modules/events/jobs/eventJobs.js"),
    import("./src/modules/auth/service/nodeSeed.js"),
  ]);

  if (MONGO_URI) {
    mongoose
      .connect(MONGO_URI)
      .then(async () => {
        console.log("MongoDB connected successfully");
        await seedSuperAdmin();
        initJobs();
        app.listen(PORT, () => {
          console.log(`Server running on port ${PORT}`);
        });
      })
      .catch((err) => {
        console.error("MongoDB connection error:", err.message);
        process.exit(1);
      });
  } else {
    console.error("error: MONGO_URI is not defined");
  }
}

export default app;

