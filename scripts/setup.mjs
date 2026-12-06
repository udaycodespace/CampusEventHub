import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import dotenv from "dotenv";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const envPath = resolve(rootDir, ".env");
const examplePath = resolve(rootDir, ".env.example");

const updateValue = (contents, name, value) => {
  const expression = new RegExp(`^${name}=.*$`, "m");
  if (!expression.test(contents)) {
    throw new Error(`Missing ${name} entry in .env.example`);
  }
  return contents.replace(expression, `${name}=${value}`);
};

const askForMemoryFallback = async (env) => {
  if (env.MONGO_URI) {
    return false;
  }

  if (env.NODE_ENV === "production") {
    console.error("In-memory MongoDB is disabled in production.");
    return false;
  }

  console.log("In-memory MongoDB is temporary. All data is lost when this process stops or restarts.");
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    console.log("No interactive terminal is available; defaulting to no in-memory fallback.");
    return false;
  }

  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await terminal.question("Use in-memory MongoDB for this development session? [y/N] ");
    return /^(y|yes)$/i.test(answer.trim());
  } finally {
    terminal.close();
  }
};

export async function prepareEnvironment({ promptForMemoryFallback = false } = {}) {
  let createdEnvFile = false;
  if (!existsSync(envPath)) {
    copyFileSync(examplePath, envPath);
    createdEnvFile = true;
  }

  let contents = readFileSync(envPath, "utf8");
  let values = dotenv.parse(contents);
  if (!values.JWT_SECRET) {
    contents = updateValue(contents, "JWT_SECRET", randomBytes(32).toString("hex"));
    writeFileSync(envPath, contents, "utf8");
    values = dotenv.parse(contents);
  }

  for (const [name, value] of Object.entries(values)) {
    if (process.env[name] === undefined || process.env[name] === "") {
      process.env[name] = value;
    }
  }

  if (createdEnvFile) {
    console.log("Created repository root .env from .env.example and generated JWT_SECRET.");
  }

  if (!process.env.MONGO_URI) {
    console.log("Set MONGO_URI in the root .env for persistent MongoDB data.");
  }
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    console.log("Cloudinary is optional; configure all three Cloudinary values to use remote image storage.");
  }
  if (
    !process.env.EMAIL_HOST ||
    !process.env.EMAIL_USER ||
    !process.env.EMAIL_PASS ||
    !process.env.EMAIL_FROM
  ) {
    console.log("SMTP is optional; configure the EMAIL_* values to enable outgoing email.");
  }
  if (!process.env.SEED_ADMIN_PASSWORD) {
    console.log("Set SEED_ADMIN_PASSWORD if the initial superadmin should be seeded automatically.");
  }

  const useMemoryFallback = promptForMemoryFallback
    ? await askForMemoryFallback(process.env)
    : false;

  return { env: { ...process.env }, useMemoryFallback };
}
