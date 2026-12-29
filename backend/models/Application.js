const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Student details at the time of application
    fullName: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    college: {
      type: String,
      required: true,
      trim: true
    },

    universityName: {
      type: String,
      trim: true,
      default: ""
    },

    branch: {
      type: String,
      required: true,
      trim: true
    },

    academicStatus: {
      type: String,
      default: "Pursuing"
    },

    currentYearOfStudy: {
      type: String,
      trim: true,
      default: ""
    },

    currentSemester: {
      type: Number,
      default: null
    },

    admissionYear: {
      type: Number,
      default: null
    },

    expectedGraduationYear: {
      type: Number,
      default: null
    },

    actualGraduationYear: {
      type: Number,
      default: null
    },

    graduationYear: {
      type: Number,
      required: true
    },

    cgpa: {
      type: Number,
      required: true,
      min: 0,
      max: 10
    },

    marks10: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    marks12: {
      type: Number,
      required: true,
      min: 0,
      max: 100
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

    certifications: {
      type: [String],
      default: []
    },

    currentlyServingNoticePeriod: {
      type: Boolean,
      default: false
    },

    noticePeriodMonths: {
      type: Number,
      min: 0,
      default: null
    },

    // Uploaded resume details
    resume: {
      filename: {
        type: String,
        required: true
      },

      originalName: {
        type: String,
        required: true
      },

      path: {
        type: String,
        required: true
      },

      mimetype: {
        type: String,
        required: true
      },

      size: {
        type: Number,
        required: true
      }
    },

    // Recruitment progress
    status: {
      type: String,
      enum: [
        "Applied",
        "Under Review",
        "Shortlisted",
        "Interview Scheduled",
        "Interview Completed",
        "Selected",
        "Offered",
        "Joined",
        "Rejected"
      ],
      default: "Applied"
    },

    interviewDate: {
      type: Date,
      default: null
    },

    recruiterNotes: {
      type: String,
      default: ""
    },

    statusHistory: [
      {
        status: {
          type: String,
          required: true
        },

        changedAt: {
          type: Date,
          default: Date.now
        },

        note: {
          type: String,
          default: ""
        }
      }
    ]
  },
  {
    timestamps: true
  }
);

// A student can apply only once for the same job
applicationSchema.index(
  { job: 1, student: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "Application",
  applicationSchema
);