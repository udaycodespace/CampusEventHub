import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { prepareEnvironment } from "./setup.mjs";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const backendDir = resolve(rootDir, "apps/api");
const frontendDir = resolve(rootDir, "apps/web");
const backendRequire = createRequire(resolve(backendDir, "package.json"));
const frontendRequire = createRequire(resolve(frontendDir, "package.json"));
const nodemonCli = backendRequire.resolve("nodemon/bin/nodemon.js");
const viteEntry = frontendRequire.resolve("vite");
const vitePackagePath = resolve(dirname(viteEntry), "../../package.json");
const vitePackage = JSON.parse(readFileSync(vitePackagePath, "utf8"));
const viteCli = resolve(dirname(vitePackagePath), vitePackage.bin.vite);

const { env, useMemoryFallback } = await prepareEnvironment({
  promptForMemoryFallback: true,
});

if (!env.MONGO_URI && !useMemoryFallback) {
  console.error("API startup stopped. Set MONGO_URI in the repository root .env or opt in to the development-only fallback.");
  process.exit(1);
}

let memoryServer;
let childEnv = { ...env };
if (useMemoryFallback) {
  if (env.NODE_ENV === "production") {
    console.error("In-memory MongoDB is disabled in production.");
    process.exit(1);
  }
  const { MongoMemoryServer } = await import("mongodb-memory-server-core");
  memoryServer = await MongoMemoryServer.create();
  childEnv = { ...childEnv, MONGO_URI: memoryServer.getUri() };
  console.warn("Using in-memory MongoDB for this session. All data will be lost when the process stops or restarts.");
}

const children = [
  spawn(process.execPath, [nodemonCli, "server.js"], {
    cwd: backendDir,
    env: childEnv,
    stdio: "inherit",
  }),
  spawn(process.execPath, [viteCli], {
    cwd: frontendDir,
    env: childEnv,
    stdio: "inherit",
  }),
];

let stopping = false;
const stop = (code) => {
  if (stopping) {
    return;
  }
  stopping = true;
  const waiting = children.map(
    (child) =>
      new Promise((resolveExit) => {
        if (child.exitCode !== null) {
          resolveExit();
        } else {
          child.once("exit", resolveExit);
        }
      })
  );
  children.forEach((child) => {
    if (child.exitCode === null) {
      child.kill("SIGTERM");
    }
  });
  Promise.all(waiting).then(async () => {
    if (memoryServer) {
      await memoryServer.stop();
    }
    process.exitCode = code;
  });
};

children.forEach((child) => {
  child.on("error", (error) => {
    console.error(`Unable to start a development process: ${error.message}`);
    stop(1);
  });
  child.on("exit", (code) => {
    if (!stopping) {
      stop(code ?? 1);
    }
  });
});

process.on("SIGINT", () => stop(130));
process.on("SIGTERM", () => stop(143));
