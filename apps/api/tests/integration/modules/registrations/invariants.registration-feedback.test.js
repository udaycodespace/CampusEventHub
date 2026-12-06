import { loginAgent } from "../../../helpers/setup.js";
import { College } from "../../../../src/modules/colleges/model/College.js";
import { User } from "../../../../src/modules/auth/model/User.js";
import { Event } from "../../../../src/modules/events/model/Event.js";

const createFixture = async () => {
  const college = await College.create({
    name: `Invariant College ${Date.now()}`,
    code: `INV${Math.floor(Math.random() * 9000 + 1000)}`,
    email: `invariant-${Date.now()}@test.edu`,
    isActive: true,
    isVerified: true,
  });

  const admin = await User.create({
    username: `invadmin${Date.now()}`,
    email: `inv.admin.${Date.now()}@test.edu`,
    password: "pass123",
    role: "college_admin",
    college: college._id,
    firstName: "Invariant",
    lastName: "Admin",
    isVerified: true,
    isApproved: true,
    isActive: true,
    accountStatus: "active",
  });

  const studentA = await User.create({
    username: `invstudenta${Date.now()}`,
    email: `inv.a.${Date.now()}@test.edu`,
    password: "pass123",
    role: "student",
    college: college._id,
    firstName: "Student",
    lastName: "A",
    isVerified: true,
    isApproved: true,
    isActive: true,
    accountStatus: "active",
  });

  const studentB = await User.create({
    username: `invstudentb${Date.now()}`,
    email: `inv.b.${Date.now()}@test.edu`,
    password: "pass123",
    role: "student",
    college: college._id,
    firstName: "Student",
    lastName: "B",
    isVerified: true,
    isApproved: true,
    isActive: true,
    accountStatus: "active",
  });

  await User.updateMany(
    { _id: { $in: [admin._id, studentA._id, studentB._id] } },
    { $set: { isVerified: true, isApproved: true, isActive: true, accountStatus: "active" } }
  );

  const now = Date.now();
  const event = await Event.create({
    title: `Invariant Event ${Date.now()}`,
    description: "Invariant chain test event",
    category: "technical",
    location: "Invariant Hall",
    startDate: new Date(now + 48 * 60 * 60 * 1000),
    endDate: new Date(now + 72 * 60 * 60 * 1000),
    college: college._id,
    createdBy: admin._id,
    status: "approved",
    isApproved: true,
    isVisible: true,
    isActive: true,
    maxParticipants: 1,
    currentParticipants: 0,
  });

  return { event, studentA, studentB, admin };
};

describe("Core invariant chain", () => {
  test("waitlist promotion -> attendance -> feedback eligibility -> one feedback", async () => {
    const { event, studentA, studentB, admin } = await createFixture();

    const studentAApi = await loginAgent(studentA.email, "pass123");
    const studentBApi = await loginAgent(studentB.email, "pass123");
    const adminApi = await loginAgent(admin.email, "pass123");

    const regA = await studentAApi.post(`/api/registrations/register/${event._id}`).send({});
    expect(regA.status).toBe(201);
    expect(regA.body?.data?.registration?.status).toBe("approved");

    const regB = await studentBApi.post(`/api/registrations/register/${event._id}`).send({});
    expect(regB.status).toBe(201);
    expect(regB.body?.data?.registration?.status).toBe("waitlisted");

    const myRegsA = await studentAApi.get("/api/registrations/my");
    const regARecord = (myRegsA.body?.data?.registrations || []).find((r) => String(r.event?._id) === String(event._id));
    expect(regARecord).toBeDefined();

    const cancelA = await studentAApi.delete(`/api/registrations/${regARecord._id}`);
    expect(cancelA.status).toBe(200);

    const myRegsB = await studentBApi.get("/api/registrations/my");
    const regBRecord = (myRegsB.body?.data?.registrations || []).find((r) => String(r.event?._id) === String(event._id));
    expect(regBRecord).toBeDefined();
    expect(regBRecord.status).toBe("approved");

    const attendance = await adminApi
      .patch(`/api/registrations/${regBRecord._id}/attendance`)
      .send({ status: "attended" });
    expect(attendance.status).toBe(200);
    expect(attendance.body?.data?.registration?.status).toBe("attended");

    await Event.updateOne({ _id: event._id }, { $set: { endDate: new Date(Date.now() - 1000) } });

    const feedback1 = await studentBApi.post("/api/feedback").send({
      eventId: String(event._id),
      rating: 5,
      comment: "Great event",
    });
    expect(feedback1.status).toBe(201);

    const feedback2 = await studentBApi.post("/api/feedback").send({
      eventId: String(event._id),
      rating: 4,
      comment: "Second feedback should fail",
    });
    expect(feedback2.status).toBe(400);
  });
});
