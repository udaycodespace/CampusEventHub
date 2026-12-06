import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import { flushAsync, makeReqRes } from "../../../../helpers/controllerTestUtils.js";
import { promoteNextWaitlistedRegistration, markAttendance, registerForEvent } from "../../../../../src/modules/registrations/controller/registration.controller.js";
import { Registration } from "../../../../../src/modules/registrations/model/Registration.js";
import { Event } from "../../../../../src/modules/events/model/Event.js";
import { User } from "../../../../../src/modules/auth/model/User.js";

describe("Registration pipeline", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    process.env.NODE_ENV = "test";
  });

  test("waitlist promotion moves next waitlisted registration to approved and increments participants", async () => {
    const saveMock = jest.fn().mockResolvedValue(undefined);
    const promoted = {
      _id: "reg2",
      status: "waitlisted",
      waitlistPosition: 1,
      confirmationDeadline: new Date(),
      approvalDate: null,
      user: { _id: "u2", firstName: "Student", email: "student@test.edu" },
      event: { title: "Pipeline Event" },
      save: saveMock,
    };

    jest.spyOn(Registration, "findOne").mockReturnValue({
      sort: () => ({
        populate: () => ({
          populate: () => Promise.resolve(promoted),
        }),
      }),
    });

    jest.spyOn(Registration, "find").mockReturnValue({
      sort: () => Promise.resolve([{ waitlistPosition: 1, save: jest.fn().mockResolvedValue(undefined) }]),
    });

    const eventUpdateSpy = jest.spyOn(Event, "findByIdAndUpdate").mockResolvedValue({ _id: "event1" });

    const result = await promoteNextWaitlistedRegistration("event1");

    expect(result).toBe(promoted);
    expect(promoted.status).toBe("approved");
    expect(promoted.waitlistPosition).toBeNull();
    expect(promoted.confirmationDeadline).toBeNull();
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(eventUpdateSpy).toHaveBeenCalledWith("event1", { $inc: { currentParticipants: 1 } });
  });

  test("waitlist promotion returns null when no waitlisted registrations exist", async () => {
    jest.spyOn(Registration, "findOne").mockReturnValue({
      sort: () => ({
        populate: () => ({
          populate: () => Promise.resolve(null),
        }),
      }),
    });

    const result = await promoteNextWaitlistedRegistration("event1");
    expect(result).toBeNull();
  });

  test("registerForEvent creates approved registration when capacity is available", async () => {
    const now = Date.now();
    const event = {
      _id: "event-open-1",
      title: "Open Event",
      college: "college1",
      audience: "all_colleges",
      status: "approved",
      isActive: true,
      registrationDeadline: new Date(now + 24 * 60 * 60 * 1000),
      maxParticipants: 10,
      currentParticipants: 2,
      startDate: new Date(now + 48 * 60 * 60 * 1000),
    };

    jest.spyOn(Event, "findById").mockReturnValue({
      select: () => Promise.resolve(event),
    });
    jest.spyOn(Registration, "findOne").mockResolvedValue(null);
    jest.spyOn(Event, "findOneAndUpdate").mockResolvedValue({ _id: "event-open-1" });

    const registrationDoc = {
      _id: "reg-approved-1",
      status: "approved",
      event: { _id: "event-open-1", title: "Open Event", startDate: event.startDate },
      user: { firstName: "Stu", email: "stu@test.edu" },
      populate: jest.fn().mockResolvedValue(undefined),
    };
    const createSpy = jest.spyOn(Registration, "create").mockResolvedValue(registrationDoc);
    const userUpdateSpy = jest.spyOn(User, "findByIdAndUpdate").mockResolvedValue({ _id: "student1" });

    const { req, res, next } = makeReqRes({}, { eventId: "event-open-1" }, "student1", "student");
    req.user = {
      _id: "student1",
      college: "college1",
      firstName: "Stu",
      email: "stu@test.edu",
    };

    registerForEvent(req, res, next);
    await flushAsync();

    expect(next).not.toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(createSpy.mock.calls[0][0]).toEqual(expect.objectContaining({ status: "approved" }));
    expect(userUpdateSpy).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  test("registerForEvent creates waitlisted registration when event is full", async () => {
    const now = Date.now();
    const event = {
      _id: "event-full-1",
      title: "Full Event",
      college: "college1",
      audience: "all_colleges",
      status: "approved",
      isActive: true,
      registrationDeadline: new Date(now + 24 * 60 * 60 * 1000),
      maxParticipants: 2,
      currentParticipants: 2,
      startDate: new Date(now + 48 * 60 * 60 * 1000),
    };

    jest.spyOn(Event, "findById").mockReturnValue({
      select: () => Promise.resolve(event),
    });
    jest.spyOn(Registration, "findOne").mockResolvedValue(null);
    jest.spyOn(Registration, "countDocuments").mockResolvedValue(0);

    const waitlistedDoc = {
      _id: "reg-wait-1",
      status: "waitlisted",
      waitlistPosition: 1,
      event: { _id: "event-full-1", title: "Full Event" },
      user: { firstName: "Stu", email: "stu@test.edu" },
      createdAt: new Date(),
      populate: jest.fn().mockResolvedValue(undefined),
    };
    const createSpy = jest.spyOn(Registration, "create").mockResolvedValue(waitlistedDoc);

    const { req, res, next } = makeReqRes({}, { eventId: "event-full-1" }, "student1", "student");
    req.user = {
      _id: "student1",
      college: "college1",
      firstName: "Stu",
      email: "stu@test.edu",
    };

    registerForEvent(req, res, next);
    await flushAsync();

    expect(next).not.toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(createSpy.mock.calls[0][0]).toEqual(expect.objectContaining({ status: "waitlisted" }));
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

describe("Attendance marking pipeline", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    process.env.NODE_ENV = "test";
  });

  test("markAttendance changes approved registration to attended", async () => {
    const saveMock = jest.fn().mockResolvedValue(undefined);
    const reg = {
      _id: "reg1",
      status: "approved",
      event: { createdBy: "admin1", title: "Event" },
      save: saveMock,
    };

    jest.spyOn(Registration, "findById").mockReturnValue({
      populate: () => Promise.resolve(reg),
    });

    const { req, res, next } = makeReqRes({ status: "attended" }, { id: "reg1" }, "admin1", "college_admin");
    await markAttendance(req, res, next);

    expect(reg.status).toBe("attended");
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(next).not.toHaveBeenCalled();
  });

  test("markAttendance rejects invalid status values", async () => {
    const { req, res, next } = makeReqRes({ status: "checked_in" }, { id: "reg1" }, "admin1", "college_admin");
    await markAttendance(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(400);
  });

  test("markAttendance rejects if registration is in a non-approvable state (waitlisted)", async () => {
    const reg = {
      _id: "reg1",
      status: "waitlisted",
      event: { createdBy: "admin1", title: "Event" },
      save: jest.fn(),
    };

    jest.spyOn(Registration, "findById").mockReturnValue({
      populate: () => Promise.resolve(reg),
    });

    const { req, res, next } = makeReqRes({ status: "attended" }, { id: "reg1" }, "admin1", "college_admin");
    await markAttendance(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(400);
  });

  test("markAttendance enforces admin-only write for other admins' registrations", async () => {
    const reg = {
      _id: "reg1",
      status: "approved",
      event: { createdBy: "other_admin", title: "Event" },
      save: jest.fn(),
    };

    jest.spyOn(Registration, "findById").mockReturnValue({
      populate: () => Promise.resolve(reg),
    });

    const { req, res, next } = makeReqRes({ status: "attended" }, { id: "reg1" }, "admin1", "college_admin");
    await markAttendance(req, res, next);


    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(403);
  });
});

describe("Registration invariants", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    process.env.NODE_ENV = "test";
  });

  test("waitlist promotion moves next waitlisted registration to approved", async () => {
    const saveMock = jest.fn().mockResolvedValue(undefined);

    const promoted = {
      _id: "reg2",
      status: "waitlisted",
      waitlistPosition: 1,
      confirmationDeadline: new Date(),
      approvalDate: null,
      user: { _id: "u2", firstName: "Student", email: "student@test.edu" },
      event: { title: "Invariant Event" },
      save: saveMock,
    };

    jest.spyOn(Registration, "findOne").mockReturnValue({
      sort: () => ({
        populate: () => ({
          populate: () => Promise.resolve(promoted),
        }),
      }),
    });

    const waitlistedRows = [
      { waitlistPosition: 1, save: jest.fn().mockResolvedValue(undefined) },
    ];

    jest.spyOn(Registration, "find").mockReturnValue({
      sort: () => Promise.resolve(waitlistedRows),
    });

    const eventUpdateSpy = jest.spyOn(Event, "findByIdAndUpdate").mockResolvedValue({ _id: "event1" });

    const result = await promoteNextWaitlistedRegistration("event1");

    expect(result).toBe(promoted);
    expect(promoted.status).toBe("approved");
    expect(promoted.waitlistPosition).toBeNull();
    expect(promoted.confirmationDeadline).toBeNull();
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(eventUpdateSpy).toHaveBeenCalledWith("event1", { $inc: { currentParticipants: 1 } });
  });
});
