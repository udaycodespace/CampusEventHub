import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import { Comment } from "./src/modules/comments/model/Comment.js";
import { College } from "./src/modules/colleges/model/College.js";
import { Event } from "./src/modules/events/model/Event.js";
import { Feedback } from "./src/modules/feedback/model/Feedback.js";
import { Notification } from "./src/modules/notifications/model/Notification.js";
import { Registration } from "./src/modules/registrations/model/Registration.js";
import { assertSafeDevSeedTarget } from "./src/common/utils/devSeedSafety.js";
import { User } from "./src/modules/auth/model/User.js";

const rootEnvPath = fileURLToPath(new URL("../../.env", import.meta.url));
dotenv.config({ path: rootEnvPath });

const devPassword = randomBytes(32).toString("base64url");
const manifestId = "campuseventhub-dev-seed-v1";
const manifestCollectionName = "_campuseventhub_dev_seed_manifest";
const objectId = () => new mongoose.Types.ObjectId();

const createManifestIds = () => ({
  colleges: Array.from({ length: 3 }, objectId),
  users: {
    superadmin: objectId(),
    collegeAdmins: Array.from({ length: 3 }, objectId),
    pendingCollegeAdmin: objectId(),
    students: Array.from({ length: 10 }, objectId),
  },
  events: Array.from({ length: 12 }, objectId),
  registrations: Array.from({ length: 10 }, objectId),
  feedback: Array.from({ length: 2 }, objectId),
  comments: Array.from({ length: 3 }, objectId),
  notifications: Array.from({ length: 9 }, objectId),
});

const hasExpectedManifest = (manifest) =>
  manifest?.marker === manifestId &&
  manifest.version === 1 &&
  manifest.ids?.colleges?.length === 3 &&
  manifest.ids?.users?.collegeAdmins?.length === 3 &&
  manifest.ids?.users?.students?.length === 10 &&
  manifest.ids?.events?.length === 12 &&
  manifest.ids?.registrations?.length === 10 &&
  manifest.ids?.feedback?.length === 2 &&
  manifest.ids?.comments?.length === 3 &&
  manifest.ids?.notifications?.length === 9;

const getManifestIds = async () => {
  const collection = mongoose.connection.collection(manifestCollectionName);
  const existing = await collection.findOne({ _id: manifestId });
  if (existing) {
    if (!hasExpectedManifest(existing)) {
      throw new Error("Dev seed refused: its manifest is invalid or belongs to another seed.");
    }
    return existing.ids;
  }

  const manifest = {
    _id: manifestId,
    marker: manifestId,
    version: 1,
    ids: createManifestIds(),
    createdAt: new Date(),
  };

  try {
    await collection.insertOne(manifest);
    return manifest.ids;
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }
    const concurrentManifest = await collection.findOne({ _id: manifestId });
    if (!hasExpectedManifest(concurrentManifest)) {
      throw error;
    }
    return concurrentManifest.ids;
  }
};

const replaceSeedDocuments = async (Model, documents) => {
  await Model.bulkWrite(
    documents.map((replacement) => ({
      replaceOne: {
        filter: { _id: replacement._id },
        replacement,
        upsert: true,
      },
    })),
    { ordered: true }
  );
};

const runSeed = async () => {
  const target = assertSafeDevSeedTarget({
    nodeEnv: process.env.NODE_ENV,
    mongoUri: process.env.MONGO_URI,
    allowedAtlasHost: process.env.DEV_SEED_ALLOWED_ATLAS_HOST,
    allowedAtlasDatabase: process.env.DEV_SEED_ALLOWED_ATLAS_DATABASE,
  });

  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  const ids = await getManifestIds();
  const now = new Date();
  const daysFromNow = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  const passwordHash = await bcrypt.hash(devPassword, 12);

  const collegeSpecs = [
    { name: "North Valley College", code: "NVC", email: "contact.nvc@campuseventhub.example.com", type: "engineering" },
    { name: "Lakeside Institute", code: "LSI", email: "contact.lsi@campuseventhub.example.com", type: "science" },
    { name: "Central Arts College", code: "CAC", email: "contact.cac@campuseventhub.example.com", type: "arts" },
  ];
  const colleges = collegeSpecs.map((college, index) => ({
    _id: ids.colleges[index],
    ...college,
    isActive: true,
    isVerified: true,
    maxEventsPerMonth: 10,
    createdAt: now,
    updatedAt: now,
  }));

  const createUser = (userId, fields) => ({
    _id: userId,
    ...fields,
    password: passwordHash,
    registeredEvents: [],
    createdAt: now,
    updatedAt: now,
  });
  const superadmin = createUser(ids.users.superadmin, {
    username: "dev-superadmin",
    email: "dev.superadmin@campuseventhub.example.com",
    role: "admin",
    firstName: "Dev",
    lastName: "Superadmin",
    isVerified: true,
    isApproved: true,
    isActive: true,
    accountStatus: "active",
  });
  const collegeAdmins = collegeSpecs.map((college, index) =>
    createUser(ids.users.collegeAdmins[index], {
      username: `dev-admin-${college.code.toLowerCase()}`,
      email: `dev.admin.${college.code.toLowerCase()}@campuseventhub.example.com`,
      role: "college_admin",
      college: ids.colleges[index],
      firstName: "Dev",
      lastName: `${college.code} Admin`,
      isVerified: true,
      isApproved: true,
      isActive: true,
      accountStatus: "active",
    })
  );
  const pendingCollegeAdmin = createUser(ids.users.pendingCollegeAdmin, {
    username: "dev-pending-college-admin",
    email: "dev.pending.admin@campuseventhub.example.com",
    role: "college_admin",
    pendingCollegeName: "Pending Dev College",
    firstName: "Pending",
    lastName: "Admin",
    isVerified: true,
    isApproved: false,
    isActive: false,
    accountStatus: "pending_approval",
  });
  const students = ids.users.students.map((userId, index) => {
    const isActiveDemoUser = index < 8;
    const isVerified = index !== 9;
    return createUser(userId, {
      username: `dev-student-${String(index + 1).padStart(2, "0")}`,
      email: `dev.student.${String(index + 1).padStart(2, "0")}@campuseventhub.example.com`,
      role: "student",
      college: ids.colleges[index % ids.colleges.length],
      firstName: "Dev",
      lastName: `Student ${String(index + 1).padStart(2, "0")}`,
      isVerified,
      isApproved: isActiveDemoUser,
      isActive: isActiveDemoUser,
      accountStatus: isActiveDemoUser ? "active" : isVerified ? "pending_approval" : "pending_verification",
    });
  });
  const users = [superadmin, ...collegeAdmins, pendingCollegeAdmin, ...students];

  const eventSpecs = [
    { title: "Campus Innovation Challenge", college: 0, admin: 0, category: "hackathon", status: "approved", start: 7, end: 7.5, capacity: 3, participants: 3 },
    { title: "Engineering Research Showcase", college: 0, admin: 0, category: "technical", status: "approved", start: 10, end: 10.5 },
    { title: "Lakeside Science Expo", college: 1, admin: 1, category: "seminar", status: "approved", start: 12, end: 12.5 },
    { title: "Central Arts Festival", college: 2, admin: 2, category: "cultural", status: "approved", start: 14, end: 15 },
    { title: "Career Skills Workshop", college: 1, admin: 1, category: "workshop", status: "approved", start: 16, end: 16.5 },
    { title: "Campus Heritage Week", college: 2, admin: 2, category: "cultural", status: "approved", start: -8, end: -7, capacity: 30, participants: 3 },
    { title: "Pending Robotics Meetup", college: 0, admin: 0, category: "technical", status: "pending_approval", start: 18, end: 18.5 },
    { title: "Pending Student Research Forum", college: 1, admin: 1, category: "seminar", status: "pending_approval", start: 20, end: 20.5 },
    { title: "Paused Coding Night", college: 2, admin: 2, category: "technical", status: "paused", start: 22, end: 22.5 },
    { title: "Cancelled Sports Day", college: 0, admin: 0, category: "sports", status: "cancelled", start: 24, end: 25 },
    { title: "Sustainable Campus Fair", college: 1, admin: 1, category: "other", status: "approved", start: 26, end: 27, capacity: 50, participants: 1 },
    { title: "Alumni Networking Evening", college: 2, admin: 2, category: "seminar", status: "approved", start: 29, end: 29.5, capacity: 40, participants: 1 },
  ];
  const events = eventSpecs.map((spec, index) => {
    const startDate = daysFromNow(spec.start);
    const statusIsApproved = ["approved", "paused", "cancelled"].includes(spec.status);
    return {
      _id: ids.events[index],
      title: spec.title,
      description: `${spec.title} is seeded development data for local CampusEventHub testing.`,
      category: spec.category,
      location: `${collegeSpecs[spec.college].name} Main Hall`,
      startDate,
      endDate: daysFromNow(spec.end),
      registrationDeadline: daysFromNow(spec.start - 1),
      college: ids.colleges[spec.college],
      createdBy: ids.users.collegeAdmins[spec.admin],
      maxParticipants: spec.capacity ?? null,
      currentParticipants: spec.participants ?? 0,
      status: spec.status,
      isActive: spec.status !== "cancelled",
      isVisible: ["approved", "paused"].includes(spec.status),
      isApproved: statusIsApproved,
      isTeamEvent: false,
      minTeamSize: 1,
      maxTeamSize: 1,
      participationMode: "solo",
      audience: "all_colleges",
      hasPendingUpdate: false,
      pendingUpdate: null,
      lastApprovedData: null,
      rejectionReason: null,
      pauseReason: spec.status === "paused" ? "Paused for a development demo." : null,
      reminderSent24h: false,
      reminderSent1h: false,
      requirements: [],
      dosAndDonts: [],
      participationRequirements: [],
      createdAt: now,
      updatedAt: now,
    };
  });

  const registrationSpecs = [
    { event: 0, student: 0, status: "approved" },
    { event: 0, student: 1, status: "approved" },
    { event: 0, student: 2, status: "approved" },
    { event: 0, student: 3, status: "waitlisted", waitlistPosition: 1 },
    { event: 0, student: 4, status: "waitlisted", waitlistPosition: 2 },
    { event: 5, student: 5, status: "attended" },
    { event: 5, student: 6, status: "no_show" },
    { event: 5, student: 7, status: "attended" },
    { event: 10, student: 0, status: "approved" },
    { event: 11, student: 1, status: "approved" },
  ];
  const registrations = registrationSpecs.map((spec, index) => {
    const eventSpec = eventSpecs[spec.event];
    const isWaitlisted = spec.status === "waitlisted";
    const registrationDate = spec.event === 5 ? daysFromNow(-20) : daysFromNow(-2);
    return {
      _id: ids.registrations[index],
      event: ids.events[spec.event],
      user: ids.users.students[spec.student],
      college: ids.colleges[eventSpec.college],
      status: spec.status,
      waitlistPosition: spec.waitlistPosition ?? null,
      confirmationDeadline: null,
      registrationDate,
      approvalDate: isWaitlisted ? null : registrationDate,
      rejectionReason: null,
      noShowReason: spec.status === "no_show" ? "Unable to attend." : null,
      customRequirements: {},
      notes: null,
      approvedBy: isWaitlisted ? null : ids.users.collegeAdmins[eventSpec.admin],
      rejectedBy: null,
      rejectedAt: null,
      createdAt: registrationDate,
      updatedAt: now,
    };
  });
  const usersById = new Map(users.map((user) => [String(user._id), user]));
  for (const registration of registrations) {
    if (["approved", "attended", "no_show"].includes(registration.status)) {
      usersById.get(String(registration.user)).registeredEvents.push(registration.event);
    }
  }

  const feedback = [
    {
      _id: ids.feedback[0],
      eventId: ids.events[5],
      userId: ids.users.students[5],
      registrationId: ids.registrations[5],
      rating: 5,
      comment: "The heritage exhibits were clear and engaging.",
      createdAt: daysFromNow(-6),
      updatedAt: daysFromNow(-6),
    },
    {
      _id: ids.feedback[1],
      eventId: ids.events[5],
      userId: ids.users.students[7],
      registrationId: ids.registrations[7],
      rating: 4,
      comment: "A useful event with well organized activities.",
      createdAt: daysFromNow(-6),
      updatedAt: daysFromNow(-6),
    },
  ];
  const comments = [
    {
      _id: ids.comments[0],
      eventId: ids.events[0],
      userId: ids.users.students[0],
      message: "Which session should first-time participants attend?",
      parentCommentId: null,
      likedBy: [ids.users.students[1]],
      likesCount: 1,
      isPinned: false,
      pinnedBy: null,
      pinnedAt: null,
      isOfficialReply: false,
      officialResponder: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: ids.comments[1],
      eventId: ids.events[0],
      userId: ids.users.students[1],
      message: "The opening workshop is a good starting point.",
      parentCommentId: ids.comments[0],
      likedBy: [],
      likesCount: 0,
      isPinned: false,
      pinnedBy: null,
      pinnedAt: null,
      isOfficialReply: false,
      officialResponder: null,
      createdAt: new Date(now.getTime() + 1000),
      updatedAt: now,
    },
    {
      _id: ids.comments[2],
      eventId: ids.events[0],
      userId: ids.users.collegeAdmins[0],
      message: "We will post the final session schedule before the event.",
      parentCommentId: ids.comments[0],
      likedBy: [],
      likesCount: 0,
      isPinned: false,
      pinnedBy: null,
      pinnedAt: null,
      isOfficialReply: true,
      officialResponder: ids.users.collegeAdmins[0],
      createdAt: new Date(now.getTime() + 2000),
      updatedAt: now,
    },
  ];
  const notificationSpecs = [
    { recipient: ids.users.superadmin, sender: ids.users.collegeAdmins[0], type: "USER_SIGNUP", title: "New development account", message: "A seeded account is ready for review." },
    { recipient: ids.users.superadmin, sender: ids.users.collegeAdmins[1], type: "EVENT_CREATE", title: "Event awaiting review", message: "A development event is pending approval." },
    { recipient: ids.users.collegeAdmins[0], sender: ids.users.students[0], type: "REGISTRATION_STATUS", title: "New registration", message: "A student registered for a development event." },
    { recipient: ids.users.collegeAdmins[1], sender: ids.users.students[1], type: "EVENT_REMINDER", title: "Event reminder", message: "A development event is coming up." },
    { recipient: ids.users.collegeAdmins[2], sender: ids.users.superadmin, type: "COLLEGE_CREATE", title: "College profile ready", message: "Your development college profile is ready." },
    { recipient: ids.users.pendingCollegeAdmin, sender: ids.users.superadmin, type: "ADMIN_ANNOUNCEMENT", title: "Application pending", message: "This account is a pending development example." },
    { recipient: ids.users.students[0], sender: ids.users.collegeAdmins[0], type: "STUDENT_APPROVE", title: "Account approved", message: "Your development student account is active." },
    { recipient: ids.users.students[3], sender: ids.users.collegeAdmins[0], type: "REGISTRATION_STATUS", title: "Waitlist position", message: "You are on the development event waitlist." },
    { recipient: ids.users.students[8], sender: ids.users.superadmin, type: "STUDENT_APPROVE", title: "Approval required", message: "This pending student is a development example." },
  ];
  const notifications = notificationSpecs.map((spec, index) => ({
    _id: ids.notifications[index],
    ...spec,
    isRead: index % 2 === 0,
    createdAt: now,
    updatedAt: now,
  }));

  await replaceSeedDocuments(College, colleges);
  await replaceSeedDocuments(User, users);
  await replaceSeedDocuments(Event, events);
  await replaceSeedDocuments(Registration, registrations);
  await replaceSeedDocuments(Feedback, feedback);
  await replaceSeedDocuments(Comment, comments);
  await replaceSeedDocuments(Notification, notifications);

  const collectionCounts = await Promise.all([
    ["colleges", College],
    ["users", User],
    ["events", Event],
    ["registrations", Registration],
    ["feedback", Feedback],
    ["comments", Comment],
    ["notifications", Notification],
  ].map(async ([name, Model]) => [name, await Model.countDocuments()]));

  console.log(`Seeded ${target.kind} database "${target.databaseName}" without deleting existing records.`);
  for (const [name, count] of collectionCounts) {
    console.log(`${name}: ${count} documents`);
  }
  if (process.env.DEMO_SEED_ALLOWED === "true") {
    console.log("Demo account credentials are not displayed.");
  } else {
    console.log(`Local-only password: ${devPassword}`);
    console.log("Active local demo logins:");
    console.log(`Superadmin: ${superadmin.email}`);
    for (const admin of collegeAdmins) {
      console.log(`College admin: ${admin.email}`);
    }
    console.log(`Student: ${students[0].email}`);
    console.log(`Pending college admin: ${pendingCollegeAdmin.email}`);
    console.log(`Pending student: ${students[8].email}`);
    console.log(`Unverified student: ${students[9].email}`);
  }
};

try {
  await runSeed();
} catch (error) {
  console.error(`Dev seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
