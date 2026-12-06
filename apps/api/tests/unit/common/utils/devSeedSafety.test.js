import { assertSafeDevSeedTarget } from "../../../../src/common/utils/devSeedSafety.js";

describe("assertSafeDevSeedTarget", () => {
  test("allows local MongoDB and in-memory MongoDB URIs", () => {
    expect(
      assertSafeDevSeedTarget({
        nodeEnv: "development",
        mongoUri: "mongodb://127.0.0.1:27017/campuseventhub-dev",
      })
    ).toEqual({ kind: "local", databaseName: "campuseventhub-dev" });
    expect(
      assertSafeDevSeedTarget({
        nodeEnv: "test",
        mongoUri: "mongodb://localhost:49321/campuseventhub-test?directConnection=true",
      })
    ).toEqual({ kind: "local", databaseName: "campuseventhub-test" });
  });

  test("allows Atlas only when both the exact host and database match", () => {
    expect(
      assertSafeDevSeedTarget({
        nodeEnv: "development",
        mongoUri: "mongodb+srv://user:password@cluster0.dev.mongodb.net/campuseventhub-dev",
        allowedAtlasHost: "cluster0.dev.mongodb.net",
        allowedAtlasDatabase: "campuseventhub-dev",
      })
    ).toEqual({ kind: "allowlisted Atlas dev", databaseName: "campuseventhub-dev" });

    expect(() =>
      assertSafeDevSeedTarget({
        nodeEnv: "development",
        mongoUri: "mongodb+srv://user:password@cluster0.prod.mongodb.net/campuseventhub-dev",
        allowedAtlasHost: "cluster0.dev.mongodb.net",
        allowedAtlasDatabase: "campuseventhub-dev",
      })
    ).toThrow("Dev seed refused");

    expect(() =>
      assertSafeDevSeedTarget({
        nodeEnv: "development",
        mongoUri: "mongodb+srv://user:password@cluster0.dev.mongodb.net/campuseventhub-prod",
        allowedAtlasHost: "cluster0.dev.mongodb.net",
        allowedAtlasDatabase: "campuseventhub-dev",
      })
    ).toThrow("Dev seed refused");
  });

  test("refuses production, missing database names, and malformed MongoDB URIs", () => {
    expect(() =>
      assertSafeDevSeedTarget({
        nodeEnv: "production",
        mongoUri: "mongodb://localhost/campuseventhub-dev",
      })
    ).toThrow("cannot run in production");

    expect(() =>
      assertSafeDevSeedTarget({
        nodeEnv: "development",
        mongoUri: "mongodb://localhost:27017",
      })
    ).toThrow("must include a MongoDB database name");

    expect(() =>
      assertSafeDevSeedTarget({
        nodeEnv: "development",
        mongoUri: "not-a-mongodb-uri",
      })
    ).toThrow("not a valid MongoDB URI");
  });
});
