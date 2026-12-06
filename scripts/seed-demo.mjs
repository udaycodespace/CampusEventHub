import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const apiRequire = createRequire(resolve(rootDir, "apps/api/package.json"));
const mongoose = apiRequire("mongoose");

const run = async () => {
  const uri = process.env.DEMO_MONGO_URI || "";
  const allowedHost = (process.env.DEMO_DB_HOST || "").trim().toLowerCase();

  if (process.env.DEMO_SEED_ALLOWED !== "true") {
    throw new Error("Demo seed refused: DEMO_SEED_ALLOWED must equal true.");
  }
  if (!uri || !allowedHost) {
    throw new Error("Demo seed refused: DEMO_MONGO_URI and DEMO_DB_HOST are required.");
  }

  let parsedUri;
  let databaseName;
  try {
    parsedUri = new URL(uri);
    databaseName = decodeURIComponent(parsedUri.pathname.replace(/^\/+/, "").split("/")[0] || "");
  } catch {
    throw new Error("Demo seed refused: DEMO_MONGO_URI is not a valid MongoDB URI.");
  }

  const host = parsedUri.hostname.toLowerCase();
  if (
    parsedUri.protocol !== "mongodb+srv:" ||
    !host.endsWith(".mongodb.net") ||
    host !== allowedHost ||
    !databaseName
  ) {
    throw new Error("Demo seed refused: the URI must target the exact allowlisted Atlas demo host and database.");
  }

  try {
    await mongoose.connect(uri);
    await mongoose.connection.dropDatabase();
  } catch (error) {
    throw new Error(`Demo database reset failed (${error.name}).`);
  } finally {
    await mongoose.disconnect();
  }

  const seedPath = resolve(rootDir, "apps/api/seed.js");
  const result = spawnSync(process.execPath, [seedPath], {
    cwd: rootDir,
    env: {
      ...process.env,
      MONGO_URI: uri,
      NODE_ENV: "development",
      DEV_SEED_ALLOWED_ATLAS_HOST: host,
      DEV_SEED_ALLOWED_ATLAS_DATABASE: databaseName,
    },
    stdio: "inherit",
  });

  if (result.error) {
    throw new Error(`Demo seed process failed to start (${result.error.name}).`);
  }
  if (result.status !== 0) {
    throw new Error(`Demo seed process exited with status ${result.status ?? "unknown"}.`);
  }
};

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
