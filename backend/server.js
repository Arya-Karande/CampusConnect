const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

require("dotenv").config();

const User = require("./models/User");
const Job = require("./models/Job");
const Application = require("./models/Application");
const { connectDB } = require("./db");

const PREDEFINED_JOB_ROLES = [
  "Software Developer Intern",
  "AI Intern",
  "AI/ML Intern",
  "Artificial Intelligence Intern",
  "Machine Learning Intern",
  "Data Analyst Intern",
  "Data Science Intern",
  "Python Developer Intern",
  "Java Developer Intern",
  "Full Stack Developer Intern",
  "Frontend Developer Intern",
  "Backend Developer Intern",
  "Web Developer Intern",
  "App Developer Intern",
  "Cloud Computing Intern",
  "Cloud Engineer Intern",
  "DevOps Intern",
  "Cybersecurity Intern",
  "Ethical Hacking Intern",
  "Software Testing Intern",
  "QA Engineer Intern",
  "UI/UX Designer Intern",
  "UI/UX Design Intern",
  "Graphic Design Intern",
  "Digital Marketing Intern",
  "Business Development Intern",
  "Human Resources Intern",
  "HR Intern",
  "Finance Intern",
  "Content Writing Intern",
  "Product Management Intern",
  "Robotics Intern",
  "Electronics Intern",
  "Mechanical Engineering Intern"
];

const PREDEFINED_JOB_LOCATIONS = [
  "Pune",
  "Mumbai",
  "Hyderabad",
  "Chennai",
  "Bangalore",
  "Delhi",
  "Noida",
  "Gurgaon",
  "Ahmedabad",
  "Kolkata",
  "Jaipur",
  "Indore",
  "Nagpur"
];

const PREDEFINED_JOB_TYPES = ["Internship", "Full-time", "Part-time", "Contract"];
const PREDEFINED_WORK_MODES = ["On-site", "Remote", "Hybrid"];

const mergeFilterOptions = (predefined, databaseValues) => {
  const seen = new Set();
  const options = [];
  const addOption = (value) => {
    const option = String(value || "").trim();
    const key = option.toLocaleLowerCase();
    if (option && !seen.has(key)) {
      seen.add(key);
      options.push(option);
    }
  };

  predefined.forEach(addOption);
  [...databaseValues]
    .sort((left, right) => String(left).localeCompare(String(right)))
    .forEach(addOption);

  return options;
};

const cleanJobFilter = (value) => {
  const filter = String(value || "").trim();
  return /^all(?:\s|$)/i.test(filter) ? "" : filter;
};

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const app = express();

// --------------------------------------------------
// 1. MIDDLEWARE AND UPLOAD CONFIGURATION
// --------------------------------------------------

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const resumeDirectory = path.join(
  __dirname,
  "uploads",
  "resumes"
);

fs.mkdirSync(resumeDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, resumeDirectory);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      `${Date.now()}-${crypto.randomUUID()}.pdf`;

    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024
  },

  fileFilter: (req, file, cb) => {
    const isPDF =
      file.mimetype === "application/pdf" &&
      path.extname(file.originalname).toLowerCase() === ".pdf";

    if (!isPDF) {
      return cb(new Error("Only PDF resumes are allowed."));
    }

    cb(null, true);
  }
});

const deleteUploadedFile = (file) => {
  if (file && file.path) {
    fs.unlink(file.path, (error) => {
      if (error) {
        console.error("Resume cleanup error:", error.message);
      }
    });
  }
};

// --------------------------------------------------
// 2. BASIC ROUTES
// --------------------------------------------------

app.get("/", (req, res) => {
  res.send("CampusConnect Backend is Running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "CampusConnect API is working!",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected"
  });
});

app.use("/api", (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: "The database is currently unavailable. Please retry when the connection is restored."
    });
  }

  next();
});

// --------------------------------------------------
// 3. HELPER FUNCTIONS
// --------------------------------------------------

const createToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from .env");
  }

  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d"
    }
  );
};

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  college: user.college,
  universityName: user.universityName,
  branch: user.branch,
  academicStatus: user.academicStatus,
  currentYearOfStudy: user.currentYearOfStudy,
  currentSemester: user.currentSemester,
  admissionYear: user.admissionYear,
  expectedGraduationYear: user.expectedGraduationYear || user.graduationYear,
  graduationYear: user.graduationYear,
  actualGraduationYear: user.actualGraduationYear,
  cgpa: user.cgpa,
  marks10: user.marks10,
  marks12: user.marks12,
  graduationPercentage: user.graduationPercentage,
  skills: user.skills,
  projects: user.projects,
  certifications: user.certifications,
  resume: user.resume,
  companyName: user.companyName,
  designation: user.designation,
  department: user.department,
  companyWebsite: user.companyWebsite,
  companyLocation: user.companyLocation,
  companyDescription: user.companyDescription
});

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

const asyncHandler = (handler) => {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
};

const allowedStatuses = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Interview Completed",
  "Selected",
  "Offered",
  "Joined",
  "Rejected"
];

// Seats are considered committed once a candidate is Selected,
// Offered or Joined.
const committedStatuses = [
  "Selected",
  "Offered",
  "Joined"
];

const classifyApplicationStatus = (status) => {
  if (status === "Rejected") return "rejected";
  if (committedStatuses.includes(status)) return "selected";
  if (
    ["Under Review", "Shortlisted", "Interview Scheduled", "Interview Completed"].includes(status)
  ) {
    return "underProcess";
  }
  return "pending";
};

// --------------------------------------------------
// 4. AUTHENTICATION AND ROLE MIDDLEWARE
// --------------------------------------------------

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication token is required."
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token."
    });
  }
};

const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource."
      });
    }

    next();
  };
};

// --------------------------------------------------
// 5. STUDENT AND RECRUITER REGISTRATION
// --------------------------------------------------

app.post(
  "/api/auth/register",
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const {
      name,
      email,
      password,
      role,
      college,
      branch,
      graduationYear,
      companyName,
      companyWebsite,
      companyLocation,
      companyDescription
    } = body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required."
      });
    }

    const selectedRole = role || "student";

    if (!["student", "recruiter"].includes(selectedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account type."
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    let studentYear = null;

    if (selectedRole === "student") {
      if (typeof branch !== "string" || !branch.trim() || !graduationYear) {
        return res.status(400).json({
          success: false,
          message: "Branch and graduation year are required."
        });
      }

      studentYear = Number(graduationYear);

      if (
        !Number.isInteger(studentYear) ||
        studentYear < 2000 ||
        studentYear > 2100
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid graduation year."
        });
      }
    }

    if (
      selectedRole === "recruiter" &&
      (typeof companyName !== "string" || !companyName.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Company name is required for recruiters."
      });
    }

    const existingUser = await User.findOne({
      email: cleanEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new User({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: selectedRole,

      college:
        selectedRole === "student"
          ? (typeof college === "string" ? college.trim() : "")
          : "",

      branch:
        selectedRole === "student"
          ? branch.trim()
          : "",

      graduationYear: studentYear,

      companyName:
        selectedRole === "recruiter"
          ? companyName.trim()
          : "",

      companyWebsite:
        selectedRole === "recruiter"
          ? (typeof companyWebsite === "string" ? companyWebsite.trim() : "")
          : "",

      companyLocation:
        selectedRole === "recruiter"
          ? (typeof companyLocation === "string" ? companyLocation.trim() : "")
          : "",

      companyDescription:
        selectedRole === "recruiter"
          ? (typeof companyDescription === "string" ? companyDescription.trim() : "")
          : ""
    });

    await newUser.save();

    const token = createToken(newUser);

    return res.status(201).json({
      success: true,

          message: "Account created successfully!",
      token,
      user: safeUser(newUser)
    });
  })
);

// --------------------------------------------------
// 6. STUDENT AND RECRUITER LOGIN
// --------------------------------------------------

app.post(
  "/api/auth/login",
  asyncHandler(async (req, res) => {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email and password."
      });
    }

    if (
      role &&
      !["student", "recruiter"].includes(role)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid account type."
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: cleanEmail
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `This account is registered as a ${user.role}.`
      });
    }

    const token = createToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: safeUser(user)
    });
  })
);

// --------------------------------------------------
// 7. GET LOGGED-IN USER
// --------------------------------------------------

app.get(
  "/api/auth/me",
  authenticateToken,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found."
      });
    }

    return res.status(200).json({
      success: true,
      user: safeUser(user)
    });
  })
);

// --------------------------------------------------
// 7A. STUDENT ACADEMIC PROFILE
// --------------------------------------------------

app.get(
  "/api/student/profile",
  authenticateToken,
  allowRoles("student"),
  asyncHandler(async (req, res) => {
    const student = await User.findOne({
      _id: req.user.id,
      role: "student"
    }).select("-password");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student account not found."
      });
    }

    return res.status(200).json({
      success: true,
      profile: safeUser(student)
    });
  })
);

app.put(
  "/api/student/profile",
  authenticateToken,
  allowRoles("student"),
  upload.single("resume"),
  asyncHandler(async (req, res) => {
    try {
      const student = await User.findOne({
        _id: req.user.id,
        role: "student"
      });

      if (!student) {
        deleteUploadedFile(req.file);
        return res.status(404).json({
          success: false,
          message: "Student account not found."
        });
      }

      const textValue = (field) => String(req.body[field] || "").trim();
      const numberValue = (field) => {
        const value = req.body[field];
        return value === undefined || value === "" ? null : Number(value);
      };
      const listValue = (field) => {
        const value = req.body[field];
        if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
        return String(value || "")
          .split(/[\n,]/)
          .map((item) => item.trim())
          .filter(Boolean);
      };

      const name = textValue("name");
      const email = textValue("email").toLowerCase();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!name || !emailRegex.test(email) || !textValue("phone") ||
          !textValue("college") || !textValue("branch")) {
        deleteUploadedFile(req.file);
        return res.status(400).json({
          success: false,
          message: "Name, valid email, phone, college and branch are required."
        });
      }

      if (!["Pursuing", "Graduated", "On Leave"].includes(req.body.academicStatus)) {
        deleteUploadedFile(req.file);
        return res.status(400).json({
          success: false,
          message: "Please select a valid academic status."
        });
      }

      const emailOwner = await User.findOne({
        email,
        _id: { $ne: student._id }
      });
      if (emailOwner) {
        deleteUploadedFile(req.file);
        return res.status(409).json({
          success: false,
          message: "That email address is already in use."
        });
      }

      const numericFields = {
        currentSemester: [1, 20],
        admissionYear: [1900, 2100],
        expectedGraduationYear: [1900, 2100],
        actualGraduationYear: [1900, 2100],
        cgpa: [0, 10],
        marks10: [0, 100],
        marks12: [0, 100],
        graduationPercentage: [0, 100]
      };
      const values = {};
      for (const [field, [minimum, maximum]] of Object.entries(numericFields)) {
        const value = numberValue(field);
        if (value !== null && (!Number.isFinite(value) || value < minimum || value > maximum)) {
          deleteUploadedFile(req.file);
          return res.status(400).json({
            success: false,
            message: `${field} must be between ${minimum} and ${maximum}.`
          });
        }
        values[field] = value;
      }

      Object.assign(student, {
        name,
        email,
        phone: textValue("phone"),
        college: textValue("college"),
        universityName: textValue("universityName"),
        branch: textValue("branch"),
        academicStatus: req.body.academicStatus,
        currentYearOfStudy: textValue("currentYearOfStudy"),
        currentSemester: values.currentSemester,
        admissionYear: values.admissionYear,
        expectedGraduationYear: values.expectedGraduationYear,
        graduationYear: values.expectedGraduationYear,
        actualGraduationYear: values.actualGraduationYear,
        cgpa: values.cgpa,
        marks10: values.marks10,
        marks12: values.marks12,
        graduationPercentage: values.graduationPercentage,
        skills: listValue("skills"),
        projects: listValue("projects"),
        certifications: listValue("certifications")
      });

      if (req.file) {
        student.resume = {
          filename: req.file.filename,
          originalName: req.file.originalname,
          path: path.relative(__dirname, req.file.path),
          mimetype: req.file.mimetype,
          size: req.file.size
        };
      }

      await student.save();

      return res.status(200).json({
        success: true,
        message: "Academic profile updated successfully.",
        profile: safeUser(student)
      });
    } catch (error) {
      deleteUploadedFile(req.file);
      throw error;
    }
  })
);

// --------------------------------------------------
// 8. RECRUITER PROFILE
// --------------------------------------------------

app.get(
  "/api/recruiter/profile",
  authenticateToken,
  allowRoles("recruiter"),
  asyncHandler(async (req, res) => {
    const recruiter = await User.findById(req.user.id)
      .select("-password");

    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: "Recruiter not found."
      });
    }

    return res.status(200).json({
      success: true,
      recruiter: safeUser(recruiter)
    });
  })
);

app.put(
  "/api/recruiter/profile",
  authenticateToken,
  allowRoles("recruiter"),
  asyncHandler(async (req, res) => {
    const {
      name,
      email,
      phone,
      designation,
      department,
      companyName,
      companyWebsite,
      companyLocation,
      companyDescription
    } = req.body;

    if (typeof companyName !== "string" || !companyName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name is required."
      });
    }

    const updates = {
      companyName: companyName.trim(),
      companyWebsite: typeof companyWebsite === "string" ? companyWebsite.trim() : "",
      companyLocation: typeof companyLocation === "string" ? companyLocation.trim() : "",
      companyDescription: typeof companyDescription === "string" ? companyDescription.trim() : ""
    };

    for (const [field, value] of Object.entries({
      name,
      email,
      phone,
      designation,
      department
    })) {
      if (value !== undefined) {
        if (typeof value !== "string") {
          return res.status(400).json({
            success: false,
            message: `${field} must be text.`
          });
        }
        updates[field] = value.trim();
      }
    }

    if (updates.name !== undefined && !updates.name) {
      return res.status(400).json({
        success: false,
        message: "Name is required."
      });
    }

    if (updates.email !== undefined) {
      updates.email = updates.email.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address."
        });
      }

      const existingUser = await User.findOne({
        email: updates.email,
        _id: { $ne: req.user.id }
      }).select("_id");

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists."
        });
      }
    }

    const recruiter = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: "Recruiter not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Recruiter profile updated successfully.",
      recruiter: safeUser(recruiter)
    });
  })
);

// --------------------------------------------------
// 9. RECRUITER JOB MANAGEMENT
// --------------------------------------------------

// Create a new job
app.post(
  "/api/jobs",
  authenticateToken,
  allowRoles("recruiter"),
  asyncHandler(async (req, res) => {
    const {
      title,
      role,
      companyName,
      description,
      jobType,
      workMode,
      workingHours,
      location,
      requiredSkills,
      minimumCGPA,
      eligibleBranches,
      eligibleGraduationYears,
      totalSeats,
      openings,
      applicationDeadline,
      packageDetails,
      stipend,
      salary,
      submissionKey,
      recruitmentRounds
    } = req.body;

    if (
      !title ||
      !description ||
      !jobType ||
      !(totalSeats ?? openings) ||
      !applicationDeadline
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide the required job details."
      });
    }

    const seats = Number(totalSeats ?? openings);

    if (!Number.isInteger(seats) || seats < 1) {
      return res.status(400).json({
        success: false,
        message: "Total seats must be a positive whole number."
      });
    }

    const deadline = new Date(applicationDeadline);

    if (Number.isNaN(deadline.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid application deadline."
      });
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(applicationDeadline))) {
      deadline.setUTCHours(23, 59, 59, 999);
    }

    const recruiter = await User.findById(req.user.id);
    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: "Recruiter account not found."
      });
    }
    const cleanCompanyName = String(companyName || recruiter.companyName || "").trim();
    if (!cleanCompanyName) {
      return res.status(400).json({
        success: false,
        message: "Please provide a company name."
      });
    }

    const cleanTitle = String(title).trim();
    const cleanRole = String(role || title).trim();
    const cleanLocation = String(location || "").trim();
    const cleanDescription = String(description).trim();
    const cleanJobType = String(jobType || "").trim();
    const cleanWorkMode = String(workMode || "On-site").trim();
    const cleanWorkingHours = String(workingHours || "").trim();
    const cleanSkills = Array.isArray(requiredSkills) ? requiredSkills : [];
    const cleanBranches = Array.isArray(eligibleBranches) ? eligibleBranches : [];
    const cleanGraduationYears = Array.isArray(eligibleGraduationYears)
      ? eligibleGraduationYears.map(Number)
      : [];
    const cleanPackageDetails = String(packageDetails || "").trim();
    const cleanStipend = String(stipend || "").trim();
    const cleanSalary = String(salary || "").trim();
    const cleanSubmissionKey = String(submissionKey || "").trim();
    const minimumCgpa = minimumCGPA === "" || minimumCGPA == null
      ? null
      : Number(minimumCGPA);
    if (
      !cleanTitle ||
      !cleanRole ||
      !cleanDescription ||
      !["Internship", "Full-time", "Part-time", "Contract"].includes(cleanJobType) ||
      !["On-site", "Remote", "Hybrid"].includes(cleanWorkMode)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid title, role, description, job type and work mode."
      });
    }
    if (
      minimumCgpa !== null &&
      (!Number.isFinite(minimumCgpa) || minimumCgpa < 0 || minimumCgpa > 10)
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum CGPA must be between 0 and 10."
      });
    }
    if (cleanSubmissionKey) {
      const existingSubmission = await Job.findOne({
        recruiter: req.user.id,
        submissionKey: cleanSubmissionKey
      });
      if (existingSubmission) {
        return res.status(200).json({
          success: true,
          message: "Position already posted.",
          job: existingSubmission
        });
      }
    }
    const deadlineStart = new Date(deadline);
    deadlineStart.setUTCHours(0, 0, 0, 0);
    const deadlineEnd = new Date(deadlineStart);
    deadlineEnd.setUTCHours(23, 59, 59, 999);

    const duplicate = await Job.findOne({
      recruiter: req.user.id,
      companyName: cleanCompanyName,
      title: cleanTitle,
      location: cleanLocation,
      jobType: cleanJobType,
      workMode: cleanWorkMode,
      workingHours: cleanWorkingHours
        ? cleanWorkingHours
        : { $in: ["", null] },
      description: cleanDescription,
      totalSeats: seats,
      applicationDeadline: { $gte: deadlineStart, $lte: deadlineEnd },
      requiredSkills: cleanSkills,
      minimumCGPA: minimumCgpa,
      eligibleBranches: cleanBranches,
      eligibleGraduationYears: cleanGraduationYears,
      packageDetails: cleanPackageDetails,
      status: "Open",
      $and: [
        { $or: [{ role: cleanRole }, { role: { $in: ["", null] } }] },
        { $or: [{ stipend: cleanStipend }, { stipend: { $in: ["", null] } }] },
        { $or: [{ salary: cleanSalary }, { salary: { $in: ["", null] } }] }
      ]
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "An identical open position already exists for your account."
      });
    }

    let job;
    try {
      job = await Job.create({
        recruiter: req.user.id,
        submissionKey: cleanSubmissionKey || undefined,
        companyName: cleanCompanyName,
        title: cleanTitle,
        role: cleanRole,
        description: cleanDescription,
        jobType: cleanJobType,
        workMode: cleanWorkMode,
        workingHours: cleanWorkingHours,
        location: cleanLocation,
        requiredSkills: cleanSkills,
        minimumCGPA: minimumCgpa,
        eligibleBranches: cleanBranches,
        eligibleGraduationYears: cleanGraduationYears,
        totalSeats: seats,
        applicationDeadline: deadline,
        packageDetails: cleanPackageDetails,
        stipend: cleanStipend,
        salary: cleanSalary,
        recruitmentRounds: Array.isArray(recruitmentRounds)
          ? recruitmentRounds
          : [],
        status: "Open"
      });
    } catch (error) {
      if (error?.code === 11000 && cleanSubmissionKey) {
        const existingSubmission = await Job.findOne({
          recruiter: req.user.id,
          submissionKey: cleanSubmissionKey
        });
        if (existingSubmission) {
          return res.status(200).json({
            success: true,
            message: "Position already posted.",
            job: existingSubmission
          });
        }
      }
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Job posted successfully.",
      job
    });
  })
);

// Return filters derived from active MongoDB job records.
app.get(
  "/api/jobs/filters",
  asyncHandler(async (req, res) => {
    const [available] = await Job.aggregate([
      {
        $match: {
          status: "Open",
          applicationDeadline: { $gte: new Date() }
        }
      },
      {
        $project: {
          role: {
            $cond: [
              { $eq: [{ $ifNull: ["$role", ""] }, ""] },
              "$title",
              "$role"
            ]
          },
          location: { $ifNull: ["$location", ""] },
          jobType: 1,
          workMode: { $ifNull: ["$workMode", ""] }
        }
      },
      {
        $facet: {
          roles: [
            { $match: { role: { $type: "string", $ne: "" } } },
            { $group: { _id: "$role" } },
            { $sort: { _id: 1 } }
          ],
          locations: [
            { $match: { location: { $type: "string", $ne: "" } } },
            { $group: { _id: "$location" } },
            { $sort: { _id: 1 } }
          ],
          jobTypes: [
            { $match: { jobType: { $type: "string", $ne: "" } } },
            { $group: { _id: "$jobType" } },
            { $sort: { _id: 1 } }
          ],
          workModes: [
            { $match: { workMode: { $type: "string", $ne: "" } } },
            { $group: { _id: "$workMode" } },
            { $sort: { _id: 1 } }
          ]
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      roles: mergeFilterOptions(
        PREDEFINED_JOB_ROLES,
        (available?.roles || []).map((item) => item._id)
      ),
      locations: mergeFilterOptions(
        PREDEFINED_JOB_LOCATIONS,
        (available?.locations || []).map((item) => item._id)
      ),
      jobTypes: mergeFilterOptions(
        PREDEFINED_JOB_TYPES,
        (available?.jobTypes || []).map((item) => item._id)
      ),
      workModes: mergeFilterOptions(
        PREDEFINED_WORK_MODES,
        (available?.workModes || []).map((item) => item._id)
      )
    });
  })
);

// View all open jobs
app.get(
  "/api/jobs",
  asyncHandler(async (req, res) => {
    const filters = {
      status: "Open",
      applicationDeadline: { $gte: new Date() }
    };
    const andFilters = [];
    const roleFilter = cleanJobFilter(req.query.role);
    const locationFilter = cleanJobFilter(req.query.location);
    const jobTypeFilter = cleanJobFilter(req.query.jobType);
    const workModeFilter = cleanJobFilter(req.query.workMode);
    if (roleFilter) {
      const roleRegex = {
        $regex: `^${escapeRegex(roleFilter)}$`,
        $options: "i"
      };
      andFilters.push({
        $or: [
          { role: roleRegex },
          { role: { $in: ["", null] }, title: roleRegex }
        ]
      });
    }
    if (locationFilter) {
      filters.location = {
        $regex: `^${escapeRegex(locationFilter)}$`,
        $options: "i"
      };
    }
    if (jobTypeFilter) {
      filters.jobType = {
        $regex: `^${escapeRegex(jobTypeFilter)}$`,
        $options: "i"
      };
    }
    if (workModeFilter) {
      filters.workMode = {
        $regex: `^${escapeRegex(workModeFilter)}$`,
        $options: "i"
      };
    }
    const searchTerm = req.query.search || req.query.q;
    if (searchTerm) {
      const searchRegex = {
        $regex: escapeRegex(searchTerm),
        $options: "i"
      };
      andFilters.push({
        $or: [
          { title: searchRegex },
          { role: searchRegex },
          { companyName: searchRegex },
          { location: searchRegex },
          { workMode: searchRegex },
          { workingHours: searchRegex },
          { description: searchRegex },
          { requiredSkills: searchRegex }
        ]
      });
    }
    if (andFilters.length) filters.$and = andFilters;

    const jobs = await Job.find(filters)
      .populate("recruiter", "name companyName companyWebsite companyLocation")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs
    });
  })
);

// View jobs belonging to logged-in recruiter
app.get(
  "/api/jobs/mine",
  authenticateToken,
  allowRoles("recruiter"),
  asyncHandler(async (req, res) => {
    const jobs = await Job.find({
      recruiter: req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs
    });
  })
);

// View one job
app.get(
  "/api/jobs/:id",
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID."
      });
    }

    const job = await Job.findById(req.params.id)
      .populate("recruiter", "name companyName companyWebsite companyLocation");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found."
      });
    }

    return res.status(200).json({
      success: true,
      job
    });
  })
);

// Edit a job
app.put(
  "/api/jobs/:id",
  authenticateToken,
  allowRoles("recruiter"),
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID."
      });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      recruiter: req.user.id
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job."
      });
    }

    const editableFields = [
      "title",
      "role",
      "companyName",
      "description",
      "jobType",
      "workMode",
      "workingHours",
      "location",
      "requiredSkills",
      "minimumCGPA",
      "eligibleBranches",
      "eligibleGraduationYears",
      "totalSeats",
      "applicationDeadline",
      "packageDetails",
      "stipend",
      "salary",
      "recruitmentRounds"
    ];

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === "applicationDeadline") {
          const deadline = new Date(req.body[field]);
          if (/^\d{4}-\d{2}-\d{2}$/.test(String(req.body[field]))) {
            deadline.setUTCHours(23, 59, 59, 999);
          }
          job[field] = deadline;
        } else {
          job[field] = req.body[field];
        }
      }
    });

    if (
      req.body.companyName !== undefined &&
      !String(job.companyName || "").trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Company name cannot be empty."
      });
    }

    if (
      req.body.jobType !== undefined &&
      !["Internship", "Full-time", "Part-time", "Contract"].includes(job.jobType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid job type."
      });
    }

    if (
      req.body.workMode !== undefined &&
      !["On-site", "Remote", "Hybrid"].includes(job.workMode)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid work mode."
      });
    }

    if (req.body.openings !== undefined) {
      job.totalSeats = Number(req.body.openings);
    }

    if (
      job.applicationDeadline &&
      Number.isNaN(new Date(job.applicationDeadline).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid application deadline."
      });
    }

    if (!Number.isInteger(job.totalSeats) || job.totalSeats < 1) {
      return res.status(400).json({
        success: false,
        message: "Number of openings must be a positive whole number."
      });
    }

    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job updated successfully.",
      job
    });
  })
);

// Close or reopen a job
app.patch(
  "/api/jobs/:id/status",
  authenticateToken,
  allowRoles("recruiter"),
  asyncHandler(async (req, res) => {
    const { status } = req.body;

    if (!["Open", "Closed", "Draft"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job status."
      });
    }

    const job = await Job.findOneAndUpdate(
      {
        _id: req.params.id,
        recruiter: req.user.id
      },
      { status },
      {
        new: true,
        runValidators: true
      }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job."
      });
    }

    return res.status(200).json({
      success: true,
      message: `Job status changed to ${status}.`,
      job
    });
  })
);

// --------------------------------------------------
// 10. STUDENT APPLICATIONS AND RESUME UPLOADS
// --------------------------------------------------

app.post(
  "/api/applications",
  authenticateToken,
  allowRoles("student"),
  upload.single("resume"),
  asyncHandler(async (req, res) => {
    try {
      const {
        jobId,
        phone,
        college,
        universityName,
        branch,
        graduationYear,
        academicStatus,
        currentYearOfStudy,
        currentSemester,
        admissionYear,
        expectedGraduationYear,
        actualGraduationYear,
        marks10,
        marks12,
        graduationPercentage,
        skills,
        certifications,
        currentlyServingNoticePeriod,
        noticePeriodMonths
      } = req.body;

      // Accept both common Postman spellings for CGPA and project.
      const cgpaInput = req.body.cgpa ?? req.body.CGPA;
      const projectsInput = req.body.projects ?? req.body.project;

      if (!jobId || !validId(jobId)) {
        deleteUploadedFile(req.file);

        return res.status(400).json({
          success: false,
          message: "Please provide a valid job ID."
        });
      }

      const job = await Job.findById(jobId);

      if (!job || job.status !== "Open") {
        deleteUploadedFile(req.file);

        return res.status(404).json({
          success: false,
          message: "This job is not available."
        });
      }

      if (new Date(job.applicationDeadline) < new Date()) {
        deleteUploadedFile(req.file);

        return res.status(400).json({
          success: false,
          message: "The application deadline has passed."
        });
      }

      const student = await User.findById(req.user.id);

      if (!student) {
        deleteUploadedFile(req.file);
        return res.status(404).json({
          success: false,
          message: "Student account not found. Please log in again."
        });
      }

      const resume = req.file
        ? {
            filename: req.file.filename,
            originalName: req.file.originalname,
            path: path.relative(__dirname, req.file.path),
            mimetype: req.file.mimetype,
            size: req.file.size
          }
        : student.resume;

      if (!resume || !resume.path) {
        return res.status(400).json({
          success: false,
          message: "Please upload a PDF resume or add one to your academic profile."
        });
      }

      const existingApplication = await Application.findOne({
        job: jobId,
        student: req.user.id
      });

      if (existingApplication) {
        deleteUploadedFile(req.file);

        return res.status(409).json({
          success: false,
          message: "Application already submitted for this internship."
        });
      }

      const parseList = (value) => {
        if (Array.isArray(value)) return value;

        if (!value) return [];

        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return value
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);
        }
      };
      const firstNumber = (...candidates) => {
        const value = candidates.find(
          (candidate) =>
            candidate !== undefined &&
            candidate !== null &&
            String(candidate).trim() !== ""
        );
        return value === undefined ? Number.NaN : Number(value);
      };

      // Use submitted form values first, then the saved student profile.
      // Numeric values are normalized before Mongoose validation.
      const finalFullName = String(req.body.fullName || student.name || "").trim();
      const finalEmail = String(req.body.email || student.email || "").trim().toLowerCase();
      const finalPhone = String(phone || student.phone || "").trim();
      const finalCollege = String(college || student.college || "").trim();
      const finalBranch = String(branch || student.branch || "").trim();

      const finalGraduationYear = firstNumber(
        graduationYear,
        expectedGraduationYear,
        student.expectedGraduationYear,
        actualGraduationYear,
        student.actualGraduationYear,
        student.graduationYear
      );
      const finalCgpa = firstNumber(cgpaInput, student.cgpa);
      const finalMarks10 = firstNumber(marks10, student.marks10);
      const finalMarks12 = firstNumber(marks12, student.marks12);

      const requiredValuesMissing =
        !finalFullName ||
        !finalEmail ||
        !finalPhone ||
        !finalCollege ||
        !finalBranch ||
        !Number.isInteger(finalGraduationYear) ||
        finalGraduationYear < 1900 ||
        finalGraduationYear > 2100 ||
        !Number.isFinite(finalCgpa) ||
        !Number.isFinite(finalMarks10) ||
        !Number.isFinite(finalMarks12);

      if (requiredValuesMissing) {
        deleteUploadedFile(req.file);
        return res.status(400).json({
          success: false,
          message:
            "Please provide fullName, email, phone, college, branch, graduationYear, cgpa, marks10 and marks12. Use cgpa or CGPA for the CGPA field."
        });
      }

      if (
        finalCgpa < 0 || finalCgpa > 10 ||
        finalMarks10 < 0 || finalMarks10 > 100 ||
        finalMarks12 < 0 || finalMarks12 > 100
      ) {
        deleteUploadedFile(req.file);
        return res.status(400).json({
          success: false,
          message: "CGPA must be between 0 and 10; marks10 and marks12 must be between 0 and 100."
        });
      }

      const parsedNoticeMonths =
        noticePeriodMonths === "" || noticePeriodMonths == null
          ? (student.noticePeriodMonths ?? null)
          : Number(noticePeriodMonths);

      if (
        parsedNoticeMonths !== null &&
        (!Number.isFinite(parsedNoticeMonths) || parsedNoticeMonths < 0)
      ) {
        deleteUploadedFile(req.file);
        return res.status(400).json({
          success: false,
          message: "noticePeriodMonths must be zero or a positive number."
        });
      }

      const application = await Application.create({
        job: jobId,
        student: req.user.id,

        fullName: finalFullName,
        email: finalEmail,
        phone: finalPhone,
        college: finalCollege,
        universityName: String(universityName || student.universityName || "").trim(),
        branch: finalBranch,
        academicStatus: academicStatus || student.academicStatus || "Pursuing",
        currentYearOfStudy: String(
          currentYearOfStudy || student.currentYearOfStudy || ""
        ).trim(),
        currentSemester: currentSemester === "" || currentSemester == null
          ? student.currentSemester
          : Number(currentSemester),
        admissionYear: admissionYear === "" || admissionYear == null
          ? student.admissionYear
          : Number(admissionYear),
        expectedGraduationYear: finalGraduationYear,
        actualGraduationYear: actualGraduationYear === "" || actualGraduationYear == null
          ? student.actualGraduationYear
          : Number(actualGraduationYear),
        graduationYear: finalGraduationYear,
        cgpa: finalCgpa,
        marks10: finalMarks10,
        marks12: finalMarks12,
        graduationPercentage: graduationPercentage === "" || graduationPercentage == null
          ? student.graduationPercentage
          : Number(graduationPercentage),

        skills: parseList(skills || student.skills),
        projects: parseList(projectsInput || student.projects),
        certifications: parseList(
          certifications || student.certifications
        ),

        currentlyServingNoticePeriod:
          currentlyServingNoticePeriod === undefined
            ? Boolean(student.currentlyServingNoticePeriod)
            : String(currentlyServingNoticePeriod).toLowerCase() === "true",

        noticePeriodMonths: parsedNoticeMonths,

        resume,

        status: "Applied",

        statusHistory: [
          {
            status: "Applied",
            changedAt: new Date(),
            note: "Application submitted"
          }
        ]
      });

      return res.status(201).json({
        success: true,
        message: "Application submitted successfully!",
        application
      });
    } catch (error) {
      deleteUploadedFile(req.file);
      if (error && error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "Application already submitted for this internship."
        });
      }
      throw error;
    }
  })
);

// Student views their own applications
app.get(
  "/api/applications/mine",
  authenticateToken,
  allowRoles("student"),
  asyncHandler(async (req, res) => {
    const applications = await Application.find({
      student: req.user.id
    })
      .populate("job")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  })
);

// --------------------------------------------------
// 11. RECRUITER APPLICATION MANAGEMENT
// --------------------------------------------------

// View applications for a recruiter's job
app.get(
  "/api/jobs/:jobId/applications",
  authenticateToken,
  allowRoles("recruiter"),
  asyncHandler(async (req, res) => {
    const { jobId } = req.params;

    if (!validId(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID."
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      recruiter: req.user.id
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job."
      });
    }

    const applications = await Application.find({
      job: jobId
    })
      .populate("student", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  })
);

// Update application status
app.patch(
  "/api/applications/:id/status",
  authenticateToken,
  allowRoles("recruiter"),
  asyncHandler(async (req, res) => {
    const { status, recruiterNotes, interviewDate } = req.body;

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID."
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status."
      });
    }

    const application = await Application.findById(
      req.params.id
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found."
      });
    }

    const job = await Job.findOne({
      _id: application.job,
      recruiter: req.user.id
    });

    if (!job) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this application."
      });
    }

    application.status = status;

    if (recruiterNotes !== undefined) {
      application.recruiterNotes = recruiterNotes;
    }

    if (interviewDate !== undefined) {
      application.interviewDate = interviewDate || null;
    }

    if (Array.isArray(application.statusHistory)) {
      application.statusHistory.push({
        status,
        changedAt: new Date(),
        note: recruiterNotes || ""
      });
    }

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      application
    });
  })
);
// --------------------------------------------------
// 12. SECURE RESUME ACCESS
// --------------------------------------------------

app.get(
  "/api/applications/:id/resume",
  authenticateToken,
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID."
      });
    }

    const application = await Application.findById(
      req.params.id
    );

    if (!application || !application.resume?.path) {
      return res.status(404).json({
        success: false,
        message: "Resume not found."
      });
    }

    const isStudent =
      req.user.role === "student" &&
      application.student.toString() === req.user.id;

    let isRecruiter = false;

    if (req.user.role === "recruiter") {
      const job = await Job.findOne({
        _id: application.job,
        recruiter: req.user.id
      });

      isRecruiter = Boolean(job);
    }

    if (!isStudent && !isRecruiter) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this resume."
      });
    }

    const resumePath = path.resolve(
      __dirname,
      application.resume.path
    );

    if (!resumePath.startsWith(resumeDirectory + path.sep)) {
      return res.status(403).json({
        success: false,
        message: "Invalid resume location."
      });
    }

    if (!fs.existsSync(resumePath)) {
      return res.status(404).json({
        success: false,
        message: "Resume file is missing from storage."
      });
    }

    res.download(
      resumePath,
      application.resume.originalName || "resume.pdf"
    );
  })
);

// --------------------------------------------------
// 13. RECRUITER DASHBOARD STATISTICS
// --------------------------------------------------

app.get(
  "/api/recruiter/dashboard",
  authenticateToken,
  allowRoles("recruiter"),
  asyncHandler(async (req, res) => {
    const jobs = await Job.find({
      recruiter: req.user.id
    }).sort({ createdAt: -1 });

    const jobIds = jobs.map((job) => job._id);

    const applications = await Application.find({
      job: { $in: jobIds }
    });

    const countStatus = (status) =>
      applications.filter((application) =>
        Array.isArray(status)
          ? status.includes(application.status)
          : application.status === status
      ).length;

    const candidatesServingNotice = applications.filter(
      (application) =>
        application.currentlyServingNoticePeriod === true
    ).length;

    const applicationCategories = applications.reduce(
      (counts, application) => {
        const category = classifyApplicationStatus(application.status || "Applied");
        counts[category] += 1;
        return counts;
      },
      { pending: 0, underProcess: 0, rejected: 0, selected: 0 }
    );

    const activeJobs = jobs.filter(
      (job) =>
        job.status === "Open" &&
        job.applicationDeadline &&
        new Date(job.applicationDeadline) >= new Date()
    );
    const totalPositionsAvailable = activeJobs.reduce(
      (total, job) => total + (Number(job.totalSeats) || 0),
      0
    );

    const applicationsByJob = new Map(
      jobIds.map((jobId) => [jobId.toString(), []])
    );
    for (const application of applications) {
      const jobApplications = applicationsByJob.get(application.job.toString());
      if (jobApplications) jobApplications.push(application);
    }

    const jobStatistics = jobs.map((job) => {
      const jobApplications = applicationsByJob.get(job._id.toString()) || [];
      const totalSeats = Number(job.totalSeats) || 0;
      const committed = jobApplications.filter(
        (application) => classifyApplicationStatus(application.status || "Applied") === "selected"
      ).length;

      return {
        jobId: job._id,
        title: job.title,
        companyName: job.companyName,
        location: job.location,
        jobType: job.jobType,
        workMode: job.workMode,
        workingHours: job.workingHours,
        status: job.status,
        totalSeats,
        totalApplications: jobApplications.length,
        pendingApplications: jobApplications.filter(
          (application) =>
            classifyApplicationStatus(application.status || "Applied") === "pending"
        ).length,
        underProcessApplications: jobApplications.filter(
          (application) =>
            classifyApplicationStatus(application.status || "Applied") === "underProcess"
        ).length,
        shortlisted: jobApplications.filter(
          (application) => application.status === "Shortlisted"
        ).length,
        rejected: jobApplications.filter(
          (application) => classifyApplicationStatus(application.status || "Applied") === "rejected"
        ).length,
        selectedApplications: committed,
        seatsCommitted: committed,
        remainingSeats: Math.max(
          0,
          totalSeats - committed
        )
      };
    });

    return res.status(200).json({
      success: true,

      statistics: {
        totalJobs: jobs.length,
        openJobs: jobs.filter(
          (job) => job.status === "Open"
        ).length,
        totalActiveJobs: activeJobs.length,
        totalPositionsAvailable,
        totalApplications: applications.length,
        pendingApplications: applicationCategories.pending,
        underProcessApplications: applicationCategories.underProcess,
        rejectedApplications: applicationCategories.rejected,
        selectedApplications: applicationCategories.selected,
        shortlisted: countStatus("Shortlisted"),
        rejected: countStatus("Rejected"),
        interviewsCompleted: countStatus(
          "Interview Completed"
        ),
        interviewsScheduled: countStatus(
          "Interview Scheduled"
        ),
        selected: countStatus("Selected"),
        offered: countStatus("Offered"),
        joined: countStatus("Joined"),
        candidatesServingNotice
      },

      jobStatistics
    });
  })
);

// --------------------------------------------------
// 14. ERROR HANDLING
// --------------------------------------------------

app.use((error, req, res, next) => {
  console.error("API Error:", error);

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "Resume must not exceed 5 MB."
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  if (error.message === "Only PDF resumes are allowed.") {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  if (error.code === 11000) {
    const duplicateFields = Object.keys(error.keyPattern || {});
    if (duplicateFields.includes("student") && duplicateFields.includes("job")) {
      return res.status(409).json({
        success: false,
        message: "Application already submitted for this internship."
      });
    }
    if (duplicateFields.includes("submissionKey")) {
      return res.status(409).json({
        success: false,
        message: "An identical position submission already exists."
      });
    }
    if (duplicateFields.includes("email")) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }
    return res.status(409).json({
      success: false,
      message: "A record with these details already exists."
    });
  }

  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: "The database connection was lost. Please retry after the backend reconnects."
    });
  }

  return res.status(500).json({
    success: false,
    message: "Something went wrong on the server."
  });
});

// --------------------------------------------------
// 15. SERVER CONFIGURATION
// --------------------------------------------------

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from your .env file");
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(
        `CampusConnect Server running on port ${PORT}`
      );

      console.log(`API URL: http://localhost:${PORT}`);
      console.log("Recruiter and student APIs are ready.");
    });
  } catch (error) {
    console.error(
      "Server startup error:",
      error.message
    );

    process.exit(1);
  }
};

startServer();