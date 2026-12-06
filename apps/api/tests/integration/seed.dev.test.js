import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import app from "../../app.js";
import { Comment } from "../../src/modules/comments/model/Comment.js";
import { College } from "../../src/modules/colleges/model/College.js";
import { Event } from "../../src/modules/events/model/Event.js";
import { Feedback } from "../../src/modules/feedback/model/Feedback.js";
import { Notification } from "../../src/modules/notifications/model/Notification.js";
import { Registration } from "../../src/modules/registrations/model/Registration.js";
import { User } from "../../src/modules/auth/model/User.js";

const apiDir = fileURLToPath(new URL("../../", import.meta.url));
const seedScript = resolve(apiDir, "seed.js");
const manifestCollectionName = "_campuseventhub_dev_seed_manifest";
let mongoServer;
let mongoUri;

const runSeed = ({
  uri,
  nodeEnv = "development",
  allowedHost = "",
  allowedDatabase = "",
  demoSeedAllowed = false,
}) => {
  const result = spawnSync(process.execPath, [seedScript], {
    cwd: apiDir,
    encoding: "utf8",
    timeout: 60000,
    env: {
      ...process.env,
      DEV_SEED_ALLOWED_ATLAS_DATABASE: allowedDatabase,
      DEV_SEED_ALLOWED_ATLAS_HOST: allowedHost,
      DEMO_SEED_ALLOWED: demoSeedAllowed ? "true" : "false",
      JWT_SECRET: "dev-seed-integration-test-secret",
      MONGO_URI: uri,
      NODE_ENV: nodeEnv,
    },
  });
  if (result.error) {
    throw result.error;
  }
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
};

const countDocuments = async () => {
  const [colleges, users, events, registrations, feedback, comments, notifications, manifest] = await Promise.all([
    College.countDocuments(),
    User.countDocuments(),
    Event.countDocuments(),
    Registration.countDocuments(),
    Feedback.countDocuments(),
    Comment.countDocuments(),
    Notification.countDocuments(),
    mongoose.connection.collection(manifestCollectionName).countDocuments(),
  ]);
  return { colleges, users, events, registrations, feedback, comments, notifications, manifest };
};

beforeAll(async () => {
  process.env.JWT_SECRET = "dev-seed-integration-test-secret";
  process.env.FRONTEND_URL = "http://localhost:5173";
  mongoServer = await MongoMemoryServer.create();
  mongoUri = mongoServer.getUri("campuseventhub_dev_seed_test");
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe("development seed", () => {
  test("refuses an Atlas URI that does not match the explicit dev allowlist", () => {
    const result = runSeed({
      uri: "mongodb+srv://seed-user:seed-password@production-cluster.mongodb.net/campuseventhub-prod",
      allowedHost: "development-cluster.mongodb.net",
      allowedDatabase: "campuseventhub-dev",
    });

    expect(result.status).not.toBe(0);
    expect(result.output).toContain("Dev seed refused");
    expect(result.output).not.toContain("seed-password");
  });

  test("upserts stable demo data and active accounts can log in", async () => {
    const firstRun = runSeed({ uri: mongoUri });
    expect(firstRun.status).toBe(0);
    const firstPasswordMatch = firstRun.output.match(/Local-only password: ([A-Za-z0-9_-]+)/);
    expect(firstPasswordMatch).not.toBeNull();
    const firstPassword = firstPasswordMatch[1];
    expect(firstPassword).toHaveLength(43);

    await mongoose.connect(mongoUri);
    const firstCounts = await countDocuments();
    expect(firstCounts).toEqual({
      colleges: 3,
      users: 15,
      events: 12,
      registrations: 10,
      feedback: 2,
      comments: 3,
      notifications: 9,
      manifest: 1,
    });
    expect(await Event.countDocuments({ status: "approved" })).toBe(8);
    expect(await Event.countDocuments({ status: "pending_approval" })).toBe(2);
    expect(await Event.countDocuments({ status: "paused" })).toBe(1);
    expect(await Event.countDocuments({ status: "cancelled" })).toBe(1);
    expect(await User.countDocuments({ role: "student", isApproved: true, isVerified: true, isActive: true })).toBe(8);
    expect(await User.countDocuments({ role: "student", isApproved: false, isVerified: true })).toBe(1);
    expect(await User.countDocuments({ role: "student", isApproved: false, isVerified: false })).toBe(1);
    expect(await Registration.countDocuments({ status: "attended" })).toBe(2);
    expect(await Registration.countDocuments({ status: "no_show" })).toBe(1);

    const fullEvent = await Event.findOne({ title: "Campus Innovation Challenge" });
    expect(fullEvent.currentParticipants).toBe(fullEvent.maxParticipants);
    expect(await Registration.countDocuments({ event: fullEvent._id, status: "waitlisted" })).toBe(2);
    const rootComment = await Comment.findOne({ parentCommentId: null });
    expect(await Comment.countDocuments({ parentCommentId: rootComment._id })).toBe(2);
    await mongoose.disconnect();

    const secondRun = runSeed({ uri: mongoUri });
    expect(secondRun.status).toBe(0);
    const secondPasswordMatch = secondRun.output.match(/Local-only password: ([A-Za-z0-9_-]+)/);
    expect(secondPasswordMatch).not.toBeNull();
    const secondPassword = secondPasswordMatch[1];
    expect(secondPassword).not.toBe(firstPassword);
    await mongoose.connect(mongoUri);
    const secondCounts = await countDocuments();
    expect(secondCounts).toEqual(firstCounts);

    const activeAccounts = [
      { email: "dev.superadmin@campuseventhub.example.com", role: "admin" },
      { email: "dev.admin.nvc@campuseventhub.example.com", role: "college_admin" },
      { email: "dev.admin.lsi@campuseventhub.example.com", role: "college_admin" },
      { email: "dev.admin.cac@campuseventhub.example.com", role: "college_admin" },
      ...Array.from({ length: 8 }, (_, index) => ({
        email: `dev.student.${String(index + 1).padStart(2, "0")}@campuseventhub.example.com`,
        role: "student",
      })),
    ];

    for (const account of activeAccounts) {
      const response = await request(app)
        .post("/api/auth/login")
        .send({ email: account.email, password: secondPassword });
      expect(response.status).toBe(200);
      expect(response.body.data.user.role).toBe(account.role);
      expect(response.headers["set-cookie"]).toBeDefined();
    }

    const pendingAdmin = await request(app)
      .post("/api/auth/login")
      .send({ email: "dev.pending.admin@campuseventhub.example.com", password: secondPassword });
    expect(pendingAdmin.status).toBe(401);
    expect(pendingAdmin.body.code).toBe("PENDING_APPROVAL");

    const unverifiedStudent = await request(app)
      .post("/api/auth/login")
      .send({ email: "dev.student.10@campuseventhub.example.com", password: secondPassword });
    expect(unverifiedStudent.status).toBe(401);
    expect(unverifiedStudent.body.code).toBe("EMAIL_NOT_VERIFIED");

    await mongoose.disconnect();
    const demoRun = runSeed({ uri: mongoUri, demoSeedAllowed: true });
    expect(demoRun.status).toBe(0);
    expect(demoRun.output).toContain("Demo account credentials are not displayed.");
    expect(demoRun.output).not.toContain("Local-only password:");
    expect(demoRun.output).not.toContain("Active local demo logins:");
  }, 120000);
});
