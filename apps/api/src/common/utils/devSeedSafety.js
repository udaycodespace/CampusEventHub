const localHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export const assertSafeDevSeedTarget = ({
  nodeEnv,
  mongoUri,
  allowedAtlasHost,
  allowedAtlasDatabase,
}) => {
  if (String(nodeEnv || "").trim().toLowerCase() === "production") {
    throw new Error("Dev seed refused: it cannot run in production.");
  }

  if (!mongoUri) {
    throw new Error("Dev seed refused: MONGO_URI is required.");
  }

  let parsedUri;
  let databaseName;
  try {
    parsedUri = new URL(mongoUri);
    databaseName = decodeURIComponent(parsedUri.pathname.replace(/^\/+/, "").split("/")[0] || "");
  } catch {
    throw new Error("Dev seed refused: MONGO_URI is not a valid MongoDB URI.");
  }

  if (!["mongodb:", "mongodb+srv:"].includes(parsedUri.protocol) || !databaseName) {
    throw new Error("Dev seed refused: MONGO_URI must include a MongoDB database name.");
  }

  const host = parsedUri.hostname.toLowerCase();
  if (parsedUri.protocol === "mongodb:" && localHosts.has(host)) {
    return { kind: "local", databaseName };
  }

  const expectedHost = String(allowedAtlasHost || "").trim().toLowerCase();
  const expectedDatabase = String(allowedAtlasDatabase || "").trim();
  if (
    parsedUri.protocol === "mongodb+srv:" &&
    host.endsWith(".mongodb.net") &&
    host === expectedHost &&
    databaseName === expectedDatabase
  ) {
    return { kind: "allowlisted Atlas dev", databaseName };
  }

  throw new Error(
    "Dev seed refused: use a local MongoDB URI or allowlist the exact Atlas dev hostname and database in the root .env."
  );
};
