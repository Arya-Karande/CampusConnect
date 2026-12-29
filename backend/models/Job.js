
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    submissionKey: {
      type: String,
      select: false
    },

    companyName: {
      type: String,
      required: true,
      trim: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    role: {
      type: String,
      trim: true,
      default: ""
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    jobType: {
      type: String,
      enum: ["Internship", "Full-time", "Part-time", "Contract"],
      default: "Full-time"
    },

    workMode: {
      type: String,
      enum: ["", "On-site", "Remote", "Hybrid"],
      default: ""
    },

    workingHours: {
      type: String,
      trim: true,
      default: ""
    },

    isDemo: {
      type: Boolean,
      default: false
    },

    location: {
      type: String,
      trim: true,
      default: ""
    },

    requiredSkills: {
      type: [String],
      default: []
    },

    minimumCGPA: {
      type: Number,
      min: 0,
      max: 10,
      default: 0
    },

    eligibleBranches: {
      type: [String],
      default: []
    },

    eligibleGraduationYears: {
      type: [Number],
      default: []
    },

    totalSeats: {
      type: Number,
      required: true,
      min: 1
    },

    applicationDeadline: {
      type: Date,
      default: null
    },

    packageDetails: {
      type: String,
      trim: true,
      default: ""
    },

    stipend: {
      type: String,
      trim: true,
      default: ""
    },

    salary: {
      type: String,
      trim: true,
      default: ""
    },

    recruitmentRounds: {
      type: [String],
      default: []
    },

    status: {
      type: String,
      enum: ["Open", "Closed", "Draft"],
      default: "Open"
    }
  },
  {
    timestamps: true
  }
);

jobSchema.index(
  { submissionKey: 1 },
  { unique: true, sparse: true }
);

module.exports = mongoose.model("Job", jobSchema);
