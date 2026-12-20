const mongoose = require("mongoose");
const {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
} = require("../constants/applicationConstants");

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [100, "Company name cannot exceed 100 characters"],
    },
    jobRole: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
      maxlength: [100, "Job role cannot exceed 100 characters"],
    },
    employmentType: {
      type: String,
      required: [true, "Employment type is required"],
      enum: {
        values: EMPLOYMENT_TYPES,
        message: "{VALUE} is not a valid employment type",
      },
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, "Location cannot exceed 100 characters"],
    },
    salary: {
      type: Number,
      min: [0, "Salary cannot be negative"],
    },
    currency: {
      type: String,
      uppercase: true,
      trim: true,
      default: "INR",
      match: [/^[A-Z]{3}$/, "Currency must be a three-letter code"],
    },
    applicationDate: {
      type: Date,
      required: [true, "Application date is required"],
      default: Date.now,
    },
    status: {
      type: String,
      required: [true, "Application status is required"],
      enum: {
        values: APPLICATION_STATUSES,
        message: "{VALUE} is not a valid application status",
      },
      default: "Applied",
    },
    applicationLink: {
      type: String,
      trim: true,
      validate: {
        validator(value) {
          if (!value) return true;
          try {
            const url = new URL(value);
            return url.protocol === "http:" || url.protocol === "https:";
          } catch {
            return false;
          }
        },
        message: "Application link must be a valid HTTP or HTTPS URL",
      },
    },
    assessmentDeadline: {
      type: Date,
      validate: {
        validator(value) {
          return !value || !this.applicationDate || value >= this.applicationDate;
        },
        message: "Assessment deadline cannot be before the application date",
      },
    },
    interviewDate: {
      type: Date,
      validate: {
        validator(value) {
          return !value || !this.applicationDate || value >= this.applicationDate;
        },
        message: "Interview date cannot be before the application date",
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, "Notes cannot exceed 2000 characters"],
    },
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, applicationDate: -1 });
applicationSchema.index({ user: 1, status: 1 });

module.exports =
  mongoose.models.Application ||
  mongoose.model("Application", applicationSchema);
