import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import app from "../../app.js";
import { Event } from "../../src/modules/events/model/Event.js";
import { Registration } from "../../src/modules/registrations/model/Registration.js";

let mongoServer;
const previousCronSecret = process.env.CRON_SECRET;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  process.env.CRON_SECRET = "test-cron-secret";
}, 60000);

afterEach(async () => {
  await Event.deleteMany({});
  await Registration.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  if (mongoServer) {
    await mongoServer.stop();
  }
  if (previousCronSecret === undefined) {
    delete process.env.CRON_SECRET;
  } else {
    process.env.CRON_SECRET = previousCronSecret;
  }
});

describe("health endpoint", () => {
  test("returns database readiness and reports disconnection as unavailable", async () => {
    const healthy = await request(app).get("/api/health");
    expect(healthy.status).toBe(200);
    expect(healthy.body).toEqual({
      status: "ok",
      uptime: expect.any(Number),
      db: "connected",
    });

    await mongoose.disconnect();
    const unavailable = await request(app).get("/api/health");
    expect(unavailable.status).toBe(503);
    expect(unavailable.body).toEqual({
      status: "unavailable",
      uptime: expect.any(Number),
      db: "disconnected",
    });
    await mongoose.connect(mongoServer.getUri());
  });
});

describe("internal scheduled job endpoints", () => {
  test.each([
    "/api/internal/jobs/waitlist-cleanup",
    "/api/internal/jobs/reminders",
    "/api/internal/jobs/no-show",
  ])("rejects missing secrets without CORS headers: %s", async (path) => {
    const response = await request(app)
      .post(path)
      .set("Origin", "https://untrusted.example");

    expect(response.status).toBe(401);
    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });

  test("runs reminders once and keeps the event reminder flag set on retries", async () => {
    const now = Date.now();
    const event = await Event.create({
      title: "Reminder idempotency test",
      description: "Test event",
      category: "technical",
      location: "Test Hall",
      startDate: new Date(now + 23 * 60 * 60 * 1000),
      endDate: new Date(now + 24 * 60 * 60 * 1000),
      college: new mongoose.Types.ObjectId(),
      createdBy: new mongoose.Types.ObjectId(),
      status: "approved",
    });

    const headers = { "x-cron-secret": process.env.CRON_SECRET };
    const first = await request(app).post("/api/internal/jobs/reminders").set(headers);
    const second = await request(app).post("/api/internal/jobs/reminders").set(headers);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    await expect(Event.findById(event._id).select("reminderSent24h")).resolves.toMatchObject({
      reminderSent24h: true,
    });
  });

  test("marks no-show registrations once across repeated calls", async () => {
    const now = Date.now();
    const event = await Event.create({
      title: "No-show idempotency test",
      description: "Test event",
      category: "technical",
      location: "Test Hall",
      startDate: new Date(now - 2 * 60 * 60 * 1000),
      endDate: new Date(now - 60 * 60 * 1000),
      college: new mongoose.Types.ObjectId(),
      createdBy: new mongoose.Types.ObjectId(),
      status: "approved",
    });
    const registration = await Registration.create({
      event: event._id,
      user: new mongoose.Types.ObjectId(),
      college: event.college,
      status: "approved",
    });

    const headers = { "x-cron-secret": process.env.CRON_SECRET };
    const first = await request(app).post("/api/internal/jobs/no-show").set(headers);
    const second = await request(app).post("/api/internal/jobs/no-show").set(headers);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    await expect(Registration.findById(registration._id).select("status")).resolves.toMatchObject({
      status: "no_show",
    });
    await expect(Event.findById(event._id).select("noShowProcessed")).resolves.toMatchObject({
      noShowProcessed: true,
    });
  });
});
