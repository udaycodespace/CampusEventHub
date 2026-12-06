import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import { flushAsync, makeReqRes } from "../../../../helpers/controllerTestUtils.js";
import { approveEvent, createEvent } from "../../../../../src/modules/events/controller/event.controller.js";
import { Event } from "../../../../../src/modules/events/model/Event.js";
import { User } from "../../../../../src/modules/auth/model/User.js";

describe("Event lifecycle pipeline", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    process.env.NODE_ENV = "test";
  });

  test("approveEvent sets status to approved and isApproved true", async () => {
    const event = {
      _id: "event1",
      status: "pending_approval",
      isApproved: false,
      isVisible: false,
      hasPendingUpdate: false,
      title: "Test Event",
      college: { name: "Test College" },
      createdBy: { _id: "adminUser1", email: "admin@test.edu", firstName: "Admin" },
      toObject: jest.fn().mockReturnValue({}),
      save: jest.fn().mockResolvedValue(undefined),
    };

    jest.spyOn(Event, "findById").mockReturnValue({
      populate: () => Promise.resolve(event),
    });


    jest.spyOn(User, "find").mockResolvedValue([]);

    const { req, res, next } = makeReqRes({}, { id: "event1" }, "superadmin1", "admin");

    await approveEvent(req, res, next);

    expect(event.status).toBe("approved");
    expect(event.isApproved).toBe(true);
    expect(event.save).toHaveBeenCalledTimes(1);
    expect(next).not.toHaveBeenCalled();
  });

  test("approveEvent returns 404 for nonexistent event", async () => {
    jest.spyOn(Event, "findById").mockReturnValue({
      populate: () => Promise.resolve(null),
    });

    const { req, res, next } = makeReqRes({}, { id: "nonexistent" }, "superadmin1", "admin");
    await approveEvent(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(404);
  });

  test("createEvent for unapproved college_admin creates pending_approval event", async () => {
    const now = Date.now();
    const startDate = new Date(now + 48 * 60 * 60 * 1000).toISOString();
    const endDate = new Date(now + 72 * 60 * 60 * 1000).toISOString();

    jest.spyOn(Event, "findOne").mockResolvedValue(null);

    const createdEvent = {
      _id: "event-created-1",
      title: "New Campus Event",
      isApproved: false,
      status: "pending_approval",
      populate: jest.fn().mockResolvedValue(undefined),
    };
    const createSpy = jest.spyOn(Event, "create").mockResolvedValue(createdEvent);

    jest.spyOn(User, "find").mockReturnValue({
      select: () => Promise.resolve([]),
    });

    const { req, res, next } = makeReqRes(
      {
        title: "New Campus Event",
        description: "desc",
        category: "technical",
        location: "Main Hall",
        startDate,
        endDate,
      },
      {},
      "college-admin-1",
      "college_admin"
    );
    req.user = {
      _id: "college-admin-1",
      college: { _id: "college1", name: "College One" },
      isApproved: false,
      firstName: "CA",
    };

    createEvent(req, res, next);
    await flushAsync();

    expect(next).not.toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalledTimes(1);
    const payload = createSpy.mock.calls[0][0];
    expect(payload.status).toBe("pending_approval");
    expect(payload.isApproved).toBe(false);
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
