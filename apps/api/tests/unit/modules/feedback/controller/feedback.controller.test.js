import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import { flushAsync, makeReqRes } from "../../../../helpers/controllerTestUtils.js";
import { submitFeedback } from "../../../../../src/modules/feedback/controller/feedback.controller.js";
import { Feedback } from "../../../../../src/modules/feedback/model/Feedback.js";
import { Registration } from "../../../../../src/modules/registrations/model/Registration.js";
import { Event } from "../../../../../src/modules/events/model/Event.js";

describe("Feedback pipeline", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    process.env.NODE_ENV = "test";
  });

  test("feedback submission succeeds when student attended the event", async () => {
    jest.spyOn(Event, "findById").mockReturnValue({
      select: () => Promise.resolve({ _id: "event1", endDate: new Date(Date.now() - 1000) }),
    });

    jest.spyOn(Registration, "findOne").mockReturnValue({
      select: () => Promise.resolve({ _id: "reg1" }),
    });

    jest.spyOn(Feedback, "findOne").mockResolvedValue(null);

    const feedbackDoc = {
      _id: "fb1",
      rating: 5,
      comment: "Excellent",
      populate: jest.fn().mockResolvedValue(undefined),
    };
    jest.spyOn(Feedback, "create").mockResolvedValue(feedbackDoc);

    const { req, res, next } = makeReqRes(
      { eventId: "event1", rating: 5, comment: "Excellent" },
      {},
      "student1",
      "student"
    );

    await submitFeedback(req, res, next);
    await flushAsync();

    expect(next).not.toHaveBeenCalled();
    expect(Feedback.create).toHaveBeenCalledTimes(1);
  });

  test("feedback gate: rejected when no attended registration found", async () => {
    jest.spyOn(Event, "findById").mockReturnValue({
      select: () => Promise.resolve({ _id: "event1" }),
    });

    jest.spyOn(Registration, "findOne").mockReturnValue({
      select: () => Promise.resolve(null),
    });

    const createSpy = jest.spyOn(Feedback, "create").mockResolvedValue({});

    const { req, res, next } = makeReqRes(
      { eventId: "event1", rating: 5, comment: "Great" },
      {},
      "student1",
      "student"
    );

    submitFeedback(req, res, next);
    await flushAsync();

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(403);
    expect(createSpy).not.toHaveBeenCalled();
  });

  test("feedback uniqueness: second submission rejected with 400", async () => {
    jest.spyOn(Event, "findById").mockReturnValue({
      select: () => Promise.resolve({ _id: "event1" }),
    });

    jest.spyOn(Registration, "findOne").mockReturnValue({
      select: () => Promise.resolve({ _id: "reg1" }),
    });

    jest.spyOn(Feedback, "findOne").mockResolvedValue({ _id: "existing-fb" });
    const createSpy = jest.spyOn(Feedback, "create").mockResolvedValue({});

    const { req, res, next } = makeReqRes(
      { eventId: "event1", rating: 4, comment: "Good again" },
      {},
      "student1",
      "student"
    );

    submitFeedback(req, res, next);
    await flushAsync();

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(400);
    expect(createSpy).not.toHaveBeenCalled();
  });

  test("feedback rating validation rejects out-of-range values", async () => {
    jest.spyOn(Event, "findById").mockReturnValue({
      select: () => Promise.resolve({ _id: "event1" }),
    });

    const createSpy = jest.spyOn(Feedback, "create").mockResolvedValue({});

    const { req, res, next } = makeReqRes(
      { eventId: "event1", rating: 10, comment: "Too high" },
      {},
      "student1",
      "student"
    );

    submitFeedback(req, res, next);
    await flushAsync();

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(400);
    expect(createSpy).not.toHaveBeenCalled();
  });
});

describe("Feedback invariants", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    process.env.NODE_ENV = "test";
  });

  test("feedback eligibility requires attended registration", async () => {
    jest.spyOn(Event, "findById").mockReturnValue({
      select: () => Promise.resolve({ _id: "event1" }),
    });

    jest.spyOn(Registration, "findOne").mockReturnValue({
      select: () => Promise.resolve(null),
    });

    const createSpy = jest.spyOn(Feedback, "create").mockResolvedValue({});

    const req = {
      body: { eventId: "event1", rating: 5, comment: "Great" },
      userId: "student1",
    };

    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    submitFeedback(req, res, next);
    await flushAsync();

    expect(next).toHaveBeenCalledTimes(1);
    expect(createSpy).not.toHaveBeenCalled();
  });

  test("one feedback per student per event is enforced", async () => {
    jest.spyOn(Event, "findById").mockReturnValue({
      select: () => Promise.resolve({ _id: "event1" }),
    });

    jest.spyOn(Registration, "findOne").mockReturnValue({
      select: () => Promise.resolve({ _id: "reg1" }),
    });

    jest.spyOn(Feedback, "findOne").mockResolvedValue({ _id: "existing-feedback" });
    const createSpy = jest.spyOn(Feedback, "create").mockResolvedValue({});

    const req = {
      body: { eventId: "event1", rating: 4, comment: "Good" },
      userId: "student1",
    };

    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    submitFeedback(req, res, next);
    await flushAsync();

    expect(next).toHaveBeenCalledTimes(1);
    expect(createSpy).not.toHaveBeenCalled();
  });
});
