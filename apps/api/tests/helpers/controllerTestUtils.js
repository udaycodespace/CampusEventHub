import { jest } from "@jest/globals";

export const flushAsync = () => new Promise((resolve) => setImmediate(resolve));

export function makeReqRes(body = {}, params = {}, userId = "user1", userRole = "college_admin") {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const next = jest.fn();
  const req = { body, params, userId, userRole, user: { _id: userId, college: "college1" }, ip: "127.0.0.1" };
  return { req, res, next };
}
