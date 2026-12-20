const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const User = require("../models/User");
const Application = require("../models/Application");
const {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
} = require("../constants/applicationConstants");

async function run() {
  let user;
  let application;

  if (!process.env.MONGO_URI) {
    console.error("Database check failed: MONGO_URI is not configured.");
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log("MongoDB connection: passed");

    const invalidUser = new User({
      name: "A",
      email: "invalid-email",
      password: "12",
    });
    const invalidUserError = await invalidUser.validate().catch((error) => error);
    if (!invalidUserError || invalidUserError.name !== "ValidationError") {
      throw new Error("User validation check failed");
    }
    console.log("User validation: passed");

    const invalidApplication = new Application({
      companyName: "Acme",
      employmentType: "Freelance",
      status: "Unknown",
    });
    const invalidApplicationError = await invalidApplication.validate().catch((error) => error);
    if (
      !invalidApplicationError ||
      invalidApplicationError.name !== "ValidationError"
    ) {
      throw new Error("Application validation check failed");
    }
    console.log("Application validation: passed");

    const uniqueEmail = `careertrack-check-${Date.now()}@example.com`;
    user = await User.create({
      name: "CareerTrack Check",
      email: uniqueEmail,
      password: "Temporary123!",
    });

    application = await Application.create({
      user: user._id,
      companyName: "CareerTrack Test Company",
      jobRole: "Software Developer Intern",
      employmentType: EMPLOYMENT_TYPES[0],
      location: "Remote - Bengaluru",
      salary: 30000,
      currency: "INR",
      applicationDate: new Date(),
      status: APPLICATION_STATUSES[0],
      applicationLink: "https://example.com/careertrack-check",
      notes: "Temporary database verification record",
    });

    const populatedApplication = await Application.findById(application._id)
      .populate("user", "name email")
      .lean();

    if (populatedApplication?.user?.email !== uniqueEmail) {
      throw new Error("User/Application relationship check failed");
    }

    console.log("User/Application relationship: passed");

    await Application.deleteOne({ _id: application._id });
    await User.deleteOne({ _id: user._id });
    application = null;
    user = null;

    console.log("Temporary record cleanup: passed");
  } catch (error) {
    const safeMessage =
      error?.code === 8000
        ? "MongoDB authentication failed"
        : error?.name === "MongooseServerSelectionError"
          ? "MongoDB server selection failed"
          : "Database check failed";

    console.error(`${safeMessage}.`);
    process.exitCode = 1;
  } finally {
    if (application?._id) {
      await Application.deleteMany({ _id: application._id }).catch(() => {});
    }
    if (user?._id) {
      await User.deleteMany({ _id: user._id }).catch(() => {});
    }

    await mongoose.disconnect().catch(() => {});
  }
}

run();
