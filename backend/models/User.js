
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // Basic account details
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true
    },

    role: {
      type: String,
      enum: ["student", "recruiter", "admin"],
      default: "student",
      required: true
    },

    // Student details
    college: {
      type: String,
      trim: true,
      default: ""
    },

    universityName: {
      type: String,
      trim: true,
      default: ""
    },

    branch: {
      type: String,
      trim: true,
      default: ""
    },

    academicStatus: {
      type: String,
      enum: ["Pursuing", "Graduated", "On Leave"],
      default: "Pursuing"
    },

    currentYearOfStudy: {
      type: String,
      trim: true,
      default: ""
    },

    currentSemester: {
      type: Number,
      min: 1,
      max: 20,
      default: null
    },

    admissionYear: {
      type: Number,
      min: 1900,
      max: 2100,
      default: null
    },

    expectedGraduationYear: {
      type: Number,
      min: 1900,
      max: 2100,
      default: null
    },

    graduationYear: {
      type: Number,
      default: null
    },

    actualGraduationYear: {
      type: Number,
      min: 1900,
      max: 2100,
      default: null
    },

    phone: {
      type: String,
      trim: true,
      default: ""
    },

    cgpa: {
      type: Number,
      min: 0,
      max: 10,
      default: null
    },

    marks10: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },

    marks11: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },

    marks12: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },

    graduationPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },

    skills: {
      type: [String],
      default: []
    },

    projects: {
      type: [String],
      default: []
    },

    resume: {
      filename: { type: String, default: "" },
      originalName: { type: String, default: "" },
      path: { type: String, default: "" },
      mimetype: { type: String, default: "" },
      size: { type: Number, default: null }
    },

    certifications: {
      type: [String],
      default: []
    },

    // Notice period (optional)
    currentlyServingNoticePeriod: {
      type: Boolean,
      default: false
    },

    noticePeriodMonths: {
      type: Number,
      min: 0,
      default: null
    },

    // Recruiter / company details
    companyName: {
      type: String,
      trim: true,
      default: ""
    },

    companyWebsite: {
      type: String,
      trim: true,
      default: ""
    },

    companyLocation: {
      type: String,
      trim: true,
      default: ""
    },

    companyDescription: {
      type: String,
      trim: true,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("User", userSchema);
