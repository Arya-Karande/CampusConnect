require("dotenv").config();

const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const mongoose = require("mongoose");
const Job = require("../models/Job");
const User = require("../models/User");

const DEMO_RECRUITER = {
  name: "CampusConnect Demo Recruiter",
  email: "campusconnect-demo-recruiter@example.test",
  companyName: "CampusConnect Development Demo"
};

const SAMPLE_JOBS = [
  {
    title: "Software Developer Intern",
    role: "Software Developer Intern",
    location: "Pune",
    jobType: "Internship",
    workMode: "On-site",
    totalSeats: 5,
    skills: ["JavaScript", "React", "Node.js"]
  },
  {
    title: "Web Developer Intern",
    role: "Web Developer Intern",
    location: "Mumbai",
    jobType: "Internship",
    workMode: "Hybrid",
    totalSeats: 4,
    skills: ["HTML", "CSS", "JavaScript"]
  },
  {
    title: "AI Intern",
    role: "AI Intern",
    location: "Hyderabad",
    jobType: "Internship",
    workMode: "Remote",
    totalSeats: 3,
    skills: ["Python", "Machine Learning"]
  },
  {
    title: "AI/ML Intern",
    role: "AI/ML Intern",
    location: "Bangalore",
    jobType: "Internship",
    workMode: "Hybrid",
    totalSeats: 3,
    skills: ["Python", "TensorFlow"]
  },
  {
    title: "Data Analyst Intern",
    role: "Data Analyst Intern",
    location: "Chennai",
    jobType: "Internship",
    workMode: "On-site",
    totalSeats: 4,
    skills: ["SQL", "Excel", "Data visualization"]
  },
  {
    title: "Python Developer Intern",
    role: "Python Developer Intern",
    location: "Pune",
    jobType: "Internship",
    workMode: "Remote",
    totalSeats: 5,
    skills: ["Python", "Django", "REST APIs"]
  },
  {
    title: "Java Developer Intern",
    role: "Java Developer Intern",
    location: "Mumbai",
    jobType: "Internship",
    workMode: "On-site",
    totalSeats: 3,
    skills: ["Java", "Spring Boot", "SQL"]
  },
  {
    title: "Full Stack Developer Intern",
    role: "Full Stack Developer Intern",
    location: "Bangalore",
    jobType: "Internship",
    workMode: "Hybrid",
    totalSeats: 4,
    skills: ["React", "Node.js", "MongoDB"]
  },
  {
    title: "Software Developer",
    role: "Software Developer",
    location: "Hyderabad",
    jobType: "Full-time",
    workMode: "On-site",
    workingHours: "9 AM to 5 PM",
    totalSeats: 6,
    skills: ["Java", "Algorithms", "Git"]
  },
  {
    title: "Web Developer",
    role: "Web Developer",
    location: "Pune",
    jobType: "Full-time",
    workMode: "Hybrid",
    workingHours: "9 AM to 5 PM",
    totalSeats: 4,
    skills: ["JavaScript", "React", "CSS"]
  },
  {
    title: "Data Analyst",
    role: "Data Analyst",
    location: "Mumbai",
    jobType: "Full-time",
    workMode: "Remote",
    workingHours: "9 AM to 5 PM",
    totalSeats: 3,
    skills: ["SQL", "Python", "Power BI"]
  },
  {
    title: "Java Developer",
    role: "Java Developer",
    location: "Chennai",
    jobType: "Full-time",
    workMode: "On-site",
    workingHours: "9 AM to 5 PM",
    totalSeats: 5,
    skills: ["Java", "Spring", "PostgreSQL"]
  },
  {
    title: "Content Writing Assistant",
    role: "Content Writing Assistant",
    location: "Pune",
    jobType: "Part-time",
    workMode: "Remote",
    totalSeats: 3,
    skills: ["Writing", "Editing", "Research"]
  },
  {
    title: "Digital Marketing Assistant",
    role: "Digital Marketing Assistant",
    location: "Mumbai",
    jobType: "Part-time",
    workMode: "Hybrid",
    totalSeats: 4,
    skills: ["SEO", "Social media", "Analytics"]
  },
  {
    title: "Data Entry Assistant",
    role: "Data Entry Assistant",
    location: "Hyderabad",
    jobType: "Part-time",
    workMode: "On-site",
    totalSeats: 3,
    skills: ["Data entry", "Spreadsheets", "Accuracy"]
  },
  {
    title: "Frontend Developer",
    role: "Frontend Developer",
    location: "Bangalore",
    jobType: "Contract",
    workMode: "Remote",
    totalSeats: 3,
    skills: ["React", "TypeScript", "CSS"]
  },
  {
    title: "Backend Developer",
    role: "Backend Developer",
    location: "Chennai",
    jobType: "Contract",
    workMode: "Hybrid",
    totalSeats: 2,
    skills: ["Node.js", "Express", "MongoDB"]
  },
  {
    title: "UI/UX Designer",
    role: "UI/UX Designer",
    location: "Pune",
    jobType: "Contract",
    workMode: "Remote",
    totalSeats: 2,
    skills: ["Figma", "Prototyping", "User research"]
  }
];

async function getOrCreateDemoRecruiter() {
  const existing = await User.findOne({ email: DEMO_RECRUITER.email });
  if (existing) {
    if (
      existing.role !== "recruiter" ||
      existing.name !== DEMO_RECRUITER.name ||
      existing.companyName !== DEMO_RECRUITER.companyName
    ) {
      throw new Error(
        `Refusing to change the existing account at ${DEMO_RECRUITER.email}.`
      );
    }
    return existing;
  }

  const password = crypto.randomBytes(32).toString("hex");
  return User.create({
    ...DEMO_RECRUITER,
    password: await bcrypt.hash(password, 12),
    role: "recruiter"
  });
}

async function seedDevelopmentJobs() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error('Set NODE_ENV="development" before running the sample-job seed.');
  }
  if (process.env.SEED_SAMPLE_JOBS !== "true") {
    throw new Error('Set SEED_SAMPLE_JOBS="true" to confirm this development-only seed.');
  }
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  if (!/(?:^|[_-])(dev|development|test)(?:$|[_-])/i.test(mongoose.connection.name)) {
    throw new Error(`Refusing to seed database "${mongoose.connection.name}"; its name must identify a dev/test database.`);
  }

  const recruiter = await getOrCreateDemoRecruiter();
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 90);
  deadline.setHours(23, 59, 59, 999);

  let created = 0;
  let skipped = 0;
  for (const [index, sample] of SAMPLE_JOBS.entries()) {
    const submissionKey = `campusconnect-dev-sample-${String(index + 1).padStart(2, "0")}`;
    if (await Job.exists({ submissionKey })) {
      skipped += 1;
      continue;
    }

    const isInternship = sample.jobType === "Internship";
    const isPartTime = sample.jobType === "Part-time";
    await Job.create({
      title: sample.title,
      role: sample.role,
      location: sample.location,
      jobType: sample.jobType,
      workMode: sample.workMode,
      workingHours: sample.workingHours || "",
      totalSeats: sample.totalSeats,
      recruiter: recruiter._id,
      companyName: DEMO_RECRUITER.companyName,
      description: `DEMO DATA - Not a real vacancy. Sample ${sample.jobType.toLowerCase()} role for filter and application testing.`,
      requiredSkills: sample.skills,
      minimumCGPA: 0,
      eligibleBranches: [],
      eligibleGraduationYears: [],
      applicationDeadline: deadline,
      packageDetails: isInternship
        ? "Demo stipend for testing only"
        : isPartTime
          ? "Demo hourly compensation for testing only"
          : "Demo compensation for testing only",
      stipend: isInternship ? "Demo: ₹15,000 per month" : "",
      salary: isInternship ? "" : isPartTime ? "Demo: ₹500 per hour" : "Demo: ₹6 LPA",
      status: "Open",
      isDemo: true,
      submissionKey
    });
    created += 1;
  }

  console.log(
    `Development demo jobs: ${created} created, ${skipped} already present.`
  );
  console.log(`Demo recruiter account: ${DEMO_RECRUITER.email}`);
}

seedDevelopmentJobs()
  .catch((error) => {
    console.error(`Development job seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
