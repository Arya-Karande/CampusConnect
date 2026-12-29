
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Search,
  MapPin,
  Clock3,
  BriefcaseBusiness,
  GraduationCap,
  Building2,
  Sparkles,
  Users,
  ShieldCheck,
  Menu,
  X,
  LogOut,
  UserCircle,
  LayoutDashboard
} from "lucide-react";

import "./App.css";

// Backend URL
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const JOB_ROLE_GROUPS = {
  "Technical roles": [
    "Software Developer Intern",
    "AI Intern",
    "AI/ML Intern",
    "Artificial Intelligence Intern",
    "Machine Learning Intern",
    "Data Analyst Intern",
    "Data Science Intern",
    "Python Developer Intern",
    "Java Developer Intern",
    "Web Developer Intern",
    "Full Stack Developer Intern",
    "Frontend Developer Intern",
    "Backend Developer Intern",
    "App Developer Intern",
    "Cloud Computing Intern",
    "Cloud Engineer Intern",
    "DevOps Intern",
    "Cybersecurity Intern",
    "Ethical Hacking Intern",
    "Software Testing Intern",
    "QA Engineer Intern",
    "UI/UX Design Intern",
    "UI/UX Designer Intern",
    "Graphic Design Intern",
    "Robotics Intern",
    "Electronics Intern",
    "Mechanical Engineering Intern",
    "Full Stack Developer",
    "Frontend Developer",
    "Backend Developer",
    "Java Developer",
    "Python Developer",
    "Data Analyst",
    "Data Scientist",
    "AI/ML Engineer",
    "Cloud Engineer",
    "DevOps Engineer",
    "Cybersecurity Analyst",
    "Software Tester / QA Engineer",
    "UI/UX Designer",
    "Mobile App Developer",
    "Product Management Intern"
  ],
  "Non-technical roles": [
    "Digital Marketing Intern",
    "HR Intern",
    "Human Resources Intern",
    "Business Development Intern",
    "Content Writer",
    "Graphic Designer",
    "Finance Intern",
    "Operations Intern",
    "Sales Intern",
    "Content Writing Intern"
  ]
};

const JOB_TYPES = ["Internship", "Full-time", "Part-time", "Contract"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];
const JOB_LOCATIONS = [
  "Pune",
  "Mumbai",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Delhi",
  "Noida",
  "Gurgaon",
  "Ahmedabad",
  "Kolkata",
  "Jaipur",
  "Indore",
  "Nagpur"
];

const filterTextMatches = (value, selected) =>
  String(value || "").trim().toLocaleLowerCase() ===
  String(selected || "").trim().toLocaleLowerCase();

function App() {
  const [mobileMenu, setMobileMenu] = useState(false);

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("register");
  const [initialRole, setInitialRole] = useState("student");

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("campusconnect_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const openAuth = (mode, role = "student") => {
    setAuthMode(mode);
    setInitialRole(role);
    setAuthOpen(true);
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    setAuthOpen(false);
  };

  const handleProfileUpdate = useCallback((user) => {
    setCurrentUser(user);
    localStorage.setItem("campusconnect_user", JSON.stringify(user));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("campusconnect_token");
    localStorage.removeItem("campusconnect_user");
    setCurrentUser(null);
    setAuthOpen(false);
  };

  // Show dashboard after successful login or registration
  if (currentUser) {
    return (
      <Dashboard
        user={currentUser}
        onLogout={handleLogout}
        onProfileUpdated={handleProfileUpdate}
      />
    );
  }

  return (
    <div className="app">

      {/* NAVIGATION */}
      <nav className="navbar">

        <a href="#home" className="brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>

          <span>
            Campus<span className="brand-highlight">Connect</span>
          </span>
        </a>

        <div className={`nav-links ${mobileMenu ? "show-menu" : ""}`}>
          <a href="#home" onClick={() => setMobileMenu(false)}>
            Home
          </a>

          <a href="#internships" onClick={() => setMobileMenu(false)}>
            Internships
          </a>

          <a href="#about" onClick={() => setMobileMenu(false)}>
            About
          </a>

          <a href="#recruiters" onClick={() => setMobileMenu(false)}>
            For Recruiters
          </a>
        </div>

        <div className="nav-actions">

          <button
            className="login-btn"
            onClick={() => openAuth("login", "student")}
          >
            Log in
          </button>

          <button
            className="signup-btn"
            onClick={() => openAuth("register", "student")}
          >
            Get Started <ArrowRight size={16} />
          </button>

        </div>

        <button
          className="menu-btn"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>

      </nav>

      {/* HERO SECTION */}
      <section className="hero" id="home">

        <div className="hero-content">

          <div className="hero-badge">
            <Sparkles size={15} />
            YOUR CAREER STARTS HERE
          </div>

          <h1>
            Connect Your Campus.
            <br />
            <span>Launch Your Career.</span>
          </h1>

          <p className="hero-description">
            Discover internships, connect with recruiters and explore
            opportunities that turn your college journey into a
            successful career.
          </p>

          <div className="hero-buttons">

            <a href="#internships" className="primary-btn">
              Explore Opportunities <ArrowRight size={18} />
            </a>

            <a href="#about" className="secondary-btn">
              Discover More
            </a>

          </div>

          <div className="hero-trust">
            <div className="trust-icon">
              <ShieldCheck size={20} />
            </div>

            <span>
              One platform. Endless career possibilities.
            </span>
          </div>

        </div>

        <div className="hero-visual">

          <div className="visual-card main-visual-card">

            <div className="visual-top">

              <div className="visual-logo">
                <GraduationCap size={30} />
              </div>

              <span className="live-tag">
                ● Opportunities
              </span>

            </div>

            <h3>Your next opportunity awaits.</h3>

            <p>Find the right internship for your skills.</p>

            <div className="visual-job">

              <div className="job-mini-icon purple">
                <BriefcaseBusiness />
              </div>

              <div>
                <strong>Software Developer</strong>
                <small>Technology · Internship</small>
              </div>

              <ArrowRight size={18} />

            </div>

            <div className="visual-job">

              <div className="job-mini-icon green">
                <Building2 />
              </div>

              <div>
                <strong>Frontend Developer</strong>
                <small>Web Development · Internship</small>
              </div>

              <ArrowRight size={18} />

            </div>

          </div>

          <div className="floating-card">

            <div className="floating-icon">
              <Users size={22} />
            </div>

            <div>
              <strong>Student focused</strong>
              <small>Built for your future</small>
            </div>

          </div>

        </div>

      </section>

      {/* STATS */}
      <section className="stats-section">

        <div className="stat">
          <strong>01</strong>
          <span>One connected platform</span>
        </div>

        <div className="stat">
          <strong>02</strong>
          <span>Core user roles</span>
        </div>

        <div className="stat">
          <strong>24/7</strong>
          <span>Explore opportunities</span>
        </div>

        <div className="stat">
          <strong>∞</strong>
          <span>Possibilities ahead</span>
        </div>

      </section>

      {/* INTERNSHIPS */}
      <JobBrowser onRequireLogin={() => openAuth("login", "student")} />

      {/* ABOUT */}
      <section className="about-section" id="about">

        <div className="about-content">

          <span className="eyebrow">
            WHY CAMPUSCONNECT?
          </span>

          <h2>
            Everything you need to take your next career step.
          </h2>

          <p>
            CampusConnect brings students and recruiters together
            through one simple and connected platform.
          </p>

        </div>

        <div className="feature-grid">

          <div className="feature-card">

            <div className="feature-icon purple">
              <GraduationCap size={26} />
            </div>

            <h3>For Students</h3>

            <p>
              Discover internships, track applications and
              build your career profile.
            </p>

          </div>

          <div className="feature-card">

            <div className="feature-icon green">
              <Users size={26} />
            </div>

            <h3>For Recruiters</h3>

            <p>
              Connect with talented students and discover
              potential candidates.
            </p>

          </div>

        </div>

      </section>

      {/* RECRUITER CTA */}
      <section className="recruiter-section" id="recruiters">

        <div>

          <span>FOR COMPANIES & RECRUITERS</span>

          <h2>Find your next generation of talent.</h2>

          <p>
            Connect with emerging talent through CampusConnect.
          </p>

        </div>

        <button
          className="recruiter-btn"
          onClick={() => openAuth("register", "recruiter")}
        >
          Explore Recruiter Portal <ArrowRight size={18} />
        </button>

      </section>

      {/* FOOTER */}
      <footer className="footer">

        <a href="#home" className="brand footer-brand">

          <div className="brand-icon">
            <GraduationCap size={23} />
          </div>

          <span>
            Campus<span className="brand-highlight">Connect</span>
          </span>

        </a>

        <p>
          Connecting students with opportunities.
          Building brighter futures.
        </p>

        <span className="copyright">
          © 2026 CampusConnect. Project prototype.
        </span>

      </footer>

      {/* AUTHENTICATION MODAL */}
      {authOpen && (

        <AuthModal
          mode={authMode}
          setMode={setAuthMode}
          initialRole={initialRole}
          onClose={() => setAuthOpen(false)}
          onSuccess={handleAuthSuccess}
        />

      )}

    </div>
  );
}

function JobBrowser({ user, onRequireLogin }) {
  const userId = user?.id;
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState({});
  const [availableRoles, setAvailableRoles] = useState([]);
  const [availableLocations, setAvailableLocations] = useState([]);
  const [availableJobTypes, setAvailableJobTypes] = useState([]);
  const [availableWorkModes, setAvailableWorkModes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [jobTypeFilter, setJobTypeFilter] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    let active = true;
    const loadJobs = async () => {
      try {
        const headers = userId
          ? { Authorization: `Bearer ${localStorage.getItem("campusconnect_token")}` }
          : undefined;
        const requests = [
          fetch(`${API_URL}/api/jobs`),
          fetch(`${API_URL}/api/jobs/filters`)
        ];
        if (userId) {
          requests.push(fetch(`${API_URL}/api/applications/mine`, { headers }));
        }
        const [jobsResponse, filtersResponse, applicationsResponse] =
          await Promise.all(requests);
        const [jobsData, filtersData, applicationsData] = await Promise.all([
          jobsResponse.json(),
          filtersResponse.json(),
          applicationsResponse ? applicationsResponse.json() : Promise.resolve(null)
        ]);
        if (!jobsResponse.ok || !Array.isArray(jobsData.jobs)) {
          throw new Error(jobsData.message || "Unable to load open jobs.");
        }
        if (!filtersResponse.ok || !filtersData.success) {
          throw new Error(filtersData.message || "Unable to load job filters.");
        }
        if (applicationsResponse && !applicationsResponse.ok) {
          throw new Error(
            applicationsData.message || "Unable to load your applications."
          );
        }

        const submitted = {};
        for (const application of applicationsData?.applications || []) {
          const jobId = application.job?._id || application.job;
          if (jobId) {
            submitted[String(jobId)] = {
              button: "Application Submitted",
              status: application.job?.jobType === "Internship"
                ? "Applied for Internship"
                : "Applied for Job"
            };
          }
        }
        if (active) {
          setJobs(jobsData.jobs);
          setAvailableRoles(filtersData.roles || []);
          setAvailableLocations(filtersData.locations || []);
          setAvailableJobTypes(filtersData.jobTypes || []);
          setAvailableWorkModes(filtersData.workModes || []);
          setApplications(submitted);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to connect to the jobs service.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadJobs();
    return () => { active = false; };
  }, [userId, reloadCount]);

  const retryLoadingJobs = () => {
    setLoading(true);
    setReloadCount((count) => count + 1);
  };

  const filteredJobs = jobs.filter((job) => {
    const jobRole = job.role || job.title;
    const searchable = [
      job.title,
      jobRole,
      job.companyName,
      job.location,
      job.description,
      job.jobType,
      job.workMode,
      job.workingHours,
      job.stipend,
      job.salary,
      ...(job.requiredSkills || [])
    ].join(" ").toLowerCase();

    return (
      searchable.includes(search.toLowerCase()) &&
      (!roleFilter || filterTextMatches(jobRole, roleFilter)) &&
      (!locationFilter || filterTextMatches(job.location, locationFilter)) &&
      (!jobTypeFilter || filterTextMatches(job.jobType, jobTypeFilter)) &&
      (!workModeFilter || filterTextMatches(job.workMode, workModeFilter))
    );
  });

  const clearFilters = () => {
    setSearch("");
    setRoleFilter("");
    setLocationFilter("");
    setJobTypeFilter("");
    setWorkModeFilter("");
  };

  const handleApply = (job) => {
    if (!user) {
      onRequireLogin();
      return;
    }
    if (!applications[job._id]) setSelectedJob(job);
  };

  return (
    <section className="internships-section" id="internships">
      <div className="section-heading">
        <div>
          <span className="eyebrow">FIND YOUR OPPORTUNITY</span>
          <h2>Explore Latest Internships and Jobs</h2>
          <p>Discover opportunities posted by CampusConnect recruiters.</p>
        </div>
        {!user && (
          <a href="#internships" className="view-all">
            View all <ArrowRight size={17} />
          </a>
        )}
      </div>

      <div className="job-filters">
        <label className="job-search">
          <Search size={20} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title, company, location or skill"
            aria-label="Search jobs"
          />
        </label>
        <select
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
          aria-label="Filter by role"
        >
          <option value="">All Roles</option>
          {availableRoles.map((role) => <option key={role}>{role}</option>)}
        </select>
        <select
          value={locationFilter}
          onChange={(event) => setLocationFilter(event.target.value)}
          aria-label="Filter by location"
        >
          <option value="">All Locations</option>
          {availableLocations.map((location) => <option key={location}>{location}</option>)}
        </select>
        <select
          value={jobTypeFilter}
          onChange={(event) => setJobTypeFilter(event.target.value)}
          aria-label="Filter by job type"
        >
          <option value="">All Job Types</option>
          {availableJobTypes.map((jobType) => <option key={jobType}>{jobType}</option>)}
        </select>
        <select
          value={workModeFilter}
          onChange={(event) => setWorkModeFilter(event.target.value)}
          aria-label="Filter by work mode"
        >
          <option value="">All Work Modes</option>
          {availableWorkModes.map((workMode) => <option key={workMode}>{workMode}</option>)}
        </select>
        <button
          type="button"
          className="text-button job-filter-reset"
          onClick={clearFilters}
          aria-label="Clear all job filters and search"
        >
          Clear filters
        </button>
      </div>

      {loading ? (
        <p className="job-status" role="status">Loading available positions...</p>
      ) : error ? (
        <div className="job-status error" role="alert">
          {error}
          <button type="button" className="text-button" onClick={retryLoadingJobs}>Retry</button>
        </div>
      ) : (
        <div className="internship-grid">
          {filteredJobs.length ? filteredJobs.map((job, index) => (
            <article className="internship-card" key={job._id}>
              <div className="card-top">
                <div className={`company-icon ${["purple", "blue", "green", "orange"][index % 4]}`}>
                  <BriefcaseBusiness size={24} />
                </div>
                <span className="job-category">{job.jobType}</span>
              </div>
              <p className="job-role">{job.role || job.title}</p>
              <h3>{job.title}</h3>
              <p className="company-name">{job.companyName}</p>
              {job.isDemo && (
                <p className="demo-job-notice" role="note">
                  Development demo - not a real vacancy
                </p>
              )}
              {job.workingHours && <p className="job-working-hours">Working hours: {job.workingHours}</p>}
              <p className="job-description">{job.description}</p>
              {job.requiredSkills?.length > 0 && (
                <p className="job-skills">{job.requiredSkills.join(" · ")}</p>
              )}
              <div className="job-details">
                <span><MapPin size={15} />{job.location || "Location not specified"}</span>
                <span><Building2 size={15} />{job.workMode || "Work mode not specified"}</span>
                <span><Users size={15} />{job.totalSeats ?? job.openings} opening{(job.totalSeats ?? job.openings) === 1 ? "" : "s"}</span>
                {job.applicationDeadline && (
                  <span>
                    <Clock3 size={15} />
                    Apply by {new Date(job.applicationDeadline).toLocaleDateString()}
                  </span>
                )}
              </div>
              <div className="card-bottom">
                <div>
                  <strong>{job.stipend || job.salary || job.packageDetails || "Compensation not specified"}</strong>
                  <small>{job.minimumCGPA ? `Minimum CGPA: ${job.minimumCGPA}` : "Eligibility in job details"}</small>
                </div>
                <button
                  type="button"
                  className="apply-btn"
                  onClick={() => handleApply(job)}
                  disabled={Boolean(applications[job._id])}
                >
                  {applications[job._id]?.button || (job.jobType === "Internship" ? "Apply for Internship" : "Apply for Job")}
                  {!applications[job._id] && <ArrowRight size={16} />}
                </button>
              </div>
              {applications[job._id]?.status && (
                <p className="application-status">{applications[job._id].status}</p>
              )}
            </article>
          )) : (
            <div className="empty-state">
              <Search size={30} />
              <h3>No jobs found</h3>
              <p>{jobs.length ? "Try changing your search or clearing the filters." : "Check back later for new opportunities."}</p>
            </div>
          )}
        </div>
      )}

      {selectedJob && user && (
        <ApplicationModal
          user={user}
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onSubmitted={(jobId) => {
            setApplications((previous) => ({
              ...previous,
              [jobId]: {
                button: "Application Submitted",
                status: selectedJob.jobType === "Internship" ? "Applied for Internship" : "Applied for Job"
              }
            }));
          }}
        />
      )}
    </section>
  );
}


// ======================================
// AUTHENTICATION COMPONENT
// ======================================

function AuthModal({
  mode,
  setMode,
  initialRole,
  onClose,
  onSuccess
}) {
  const [role, setRole] = useState(initialRole);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    college: "",
    branch: "",
    graduationYear: "",
    companyName: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const changeMode = (newMode) => {
    setMode(newMode);
    setError("");
    setSuccess("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
  };

  const handleRoleChange = (e) => {
    setRole(e.target.value);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (loading) return;

    if (mode === "register") {
      if (formData.password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }

      if (role === "student" && !formData.branch.trim()) {
        setError("Please enter your branch.");
        return;
      }

      if (
        role === "student" &&
        !formData.graduationYear
      ) {
        setError("Please enter your graduation year.");
        return;
      }

      if (
        role === "recruiter" &&
        !formData.companyName.trim()
      ) {
        setError("Please enter your company name.");
        return;
      }
    }

    const payload = {
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      role
    };

    if (mode === "register") {
      payload.name = formData.name.trim();

      if (role === "student") {
        payload.college = formData.college.trim();
        payload.branch = formData.branch.trim();
        payload.graduationYear = Number(
          formData.graduationYear
        );
      }

      if (role === "recruiter") {
        payload.companyName = formData.companyName.trim();
      }
    }

    try {
      setLoading(true);

      const endpoint =
        mode === "register"
          ? "/api/auth/register"
          : "/api/auth/login";

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Authentication failed. Please try again."
        );
      }

      if (!data.token || !data.user) {
        throw new Error(
          "The server response is missing the login token or user information."
        );
      }

      // Store the JWT and user information
      localStorage.setItem("campusconnect_token", data.token);

      localStorage.setItem(
        "campusconnect_user",
        JSON.stringify(data.user)
      );

      setSuccess(
        mode === "register"
          ? "Account created successfully!"
          : "Login successful!"
      );

      onSuccess(data.user);

    } catch (err) {
      console.error("Authentication error:", err);

      setError(
        err.message ||
        "Unable to connect to the server. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (

    <div
      className="auth-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
    >

      <div className="auth-box">

        <button
          className="auth-close"
          onClick={onClose}
          aria-label="Close authentication"
          disabled={loading}
        >
          <X size={22} />
        </button>

        <div className="auth-heading">

          <GraduationCap size={35} />

          <h2>CampusConnect</h2>

          <p>
            {mode === "register"
              ? "Create your account and launch your career."
              : "Welcome back! Continue your journey."}
          </p>

        </div>

        <div className="auth-tabs">

          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => changeMode("register")}
            disabled={loading}
          >
            Register
          </button>

          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => changeMode("login")}
            disabled={loading}
          >
            Login
          </button>

        </div>

        <form onSubmit={handleSubmit}>

          {/* ACCOUNT TYPE */}
          <label>Account type</label>

          <select
            value={role}
            onChange={handleRoleChange}
            disabled={loading}
          >
            <option value="student">Student</option>
            <option value="recruiter">Recruiter</option>
          </select>

          {/* REGISTRATION FIELDS */}
          {mode === "register" && (
            <>

              <label>Full name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={loading}
              />

              {/* STUDENT FIELDS */}
              {role === "student" && (
                <>

                  <label>College name</label>

                  <input
                    type="text"
                    name="college"
                    placeholder="Enter your college name"
                    value={formData.college}
                    onChange={handleChange}
                    disabled={loading}
                  />

                  <label>Branch</label>

                  <input
                    type="text"
                    name="branch"
                    placeholder="Computer Engineering"
                    value={formData.branch}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />

                  <label>Graduation year</label>

                  <input
                    type="number"
                    name="graduationYear"
                    placeholder="2028"
                    min="2000"
                    max="2100"
                    value={formData.graduationYear}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />

                </>
              )}

              {/* RECRUITER FIELDS */}
              {role === "recruiter" && (
                <>

                  <label>Company name</label>

                  <input
                    type="text"
                    name="companyName"
                    placeholder="Enter company name"
                    value={formData.companyName}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />

                </>
              )}

            </>
          )}

          {/* EMAIL */}
          <label>
            {role === "recruiter" && mode === "register"
              ? "Company email address"
              : "Email address"}
          </label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
            disabled={loading}
          />

          {/* PASSWORD */}
          <label>Password</label>

          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            minLength={8}
            autoComplete={
              mode === "register"
                ? "new-password"
                : "current-password"
            }
            required
            disabled={loading}
          />

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              style={{
                color: "#dc2626",
                background: "#fef2f2",
                padding: "10px",
                borderRadius: "8px",
                marginTop: "12px",
                fontSize: "14px"
              }}
            >
              {error}
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {success && (
            <div
              role="status"
              style={{
                color: "#15803d",
                background: "#f0fdf4",
                padding: "10px",
                borderRadius: "8px",
                marginTop: "12px",
                fontSize: "14px"
              }}
            >
              {success}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >

            {loading
              ? "Please wait..."
              : mode === "register"
                ? "Create Account"
                : "Login"}

            {!loading && <ArrowRight size={18} />}

          </button>

        </form>

        <p className="auth-footer">
          Connecting students with opportunities.
        </p>

      </div>

    </div>
  );
}


// ======================================
// DASHBOARD COMPONENT
// ======================================

function Dashboard({ user, onLogout, onProfileUpdated }) {
  const isStudent = user.role === "student";
  const [profile, setProfile] = useState(user);
  const [profileLoading, setProfileLoading] = useState(isStudent);
  const [profileError, setProfileError] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [recruiterProfileOpen, setRecruiterProfileOpen] = useState(false);
  const [recruiterDashboard, setRecruiterDashboard] = useState(null);
  const [recruiterDashboardLoading, setRecruiterDashboardLoading] = useState(!isStudent);
  const [recruiterDashboardError, setRecruiterDashboardError] = useState("");
  const [selectedRecruiterJob, setSelectedRecruiterJob] = useState(null);
  const [dashboardRefreshKey, setDashboardRefreshKey] = useState(0);
  const dashboardTitle = isStudent ? "Student Dashboard" : "Recruiter Dashboard";

  useEffect(() => {
    if (!isStudent) return;
    let active = true;

    const loadProfile = async () => {
      try {
        const token = localStorage.getItem("campusconnect_token");
        const response = await fetch(`${API_URL}/api/student/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load your academic profile.");
        }
        if (active) {
          setProfile(data.profile);
          onProfileUpdated(data.profile);
        }
      } catch (err) {
        if (active) setProfileError(err.message || "Unable to load your profile.");
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    loadProfile();
    return () => { active = false; };
  }, [isStudent, onProfileUpdated]);

  useEffect(() => {
    if (isStudent) return;
    let active = true;

    const loadRecruiterDashboard = async () => {
      setRecruiterDashboardLoading(true);
      setRecruiterDashboardError("");
      try {
        const headers = {
          Authorization: `Bearer ${localStorage.getItem("campusconnect_token")}`
        };
        const [profileResponse, dashboardResponse] = await Promise.all([
          fetch(`${API_URL}/api/recruiter/profile`, { headers }),
          fetch(`${API_URL}/api/recruiter/dashboard`, { headers })
        ]);
        const [profileData, dashboardData] = await Promise.all([
          profileResponse.json(),
          dashboardResponse.json()
        ]);
        if (!profileResponse.ok) {
          throw new Error(profileData.message || "Unable to load your recruiter profile.");
        }
        if (!dashboardResponse.ok) {
          throw new Error(dashboardData.message || "Unable to load recruitment statistics.");
        }
        if (active) {
          setProfile(profileData.recruiter);
          setRecruiterDashboard(dashboardData);
          onProfileUpdated(profileData.recruiter);
        }
      } catch (err) {
        if (active) setRecruiterDashboardError(err.message || "Unable to load recruiter dashboard.");
      } finally {
        if (active) setRecruiterDashboardLoading(false);
      }
    };

    loadRecruiterDashboard();
    return () => { active = false; };
  }, [isStudent, onProfileUpdated, dashboardRefreshKey]);

  const handleProfileSaved = (updatedProfile) => {
    setProfile(updatedProfile);
    onProfileUpdated(updatedProfile);
  };

  const refreshRecruiterDashboard = () => {
    setDashboardRefreshKey((version) => version + 1);
  };

  return (
    <div className="app">
      <nav className="navbar">
        <a href="#dashboard" className="brand">
          <div className="brand-icon"><GraduationCap size={25} /></div>
          <span>Campus<span className="brand-highlight">Connect</span></span>
        </a>
        <div className="nav-actions">
          <span className="welcome-user">
            <UserCircle size={18} style={{ verticalAlign: "middle" }} /> {profile.name || user.name}
          </span>
          <button className="login-btn" onClick={onLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      <main id="dashboard" className="dashboard-main">
        <div className="dashboard-heading">
          <LayoutDashboard size={30} />
          <h1>{dashboardTitle}</h1>
        </div>

        <div className="dashboard-welcome">
          <h2>Welcome, {profile.name || user.name}!</h2>
          <p>You have successfully logged in to CampusConnect.</p>
          <p>Account type: <strong>{user.role}</strong></p>
          <p>Email: <strong>{profile.email || user.email}</strong></p>
        </div>

        {isStudent ? (
          <>
            {profileError && <p className="application-message error" role="alert">{profileError}</p>}
            <div className="feature-grid dashboard-feature-grid">
              <button
                type="button"
                className="feature-card internship-feature-card"
                onClick={() => setProfileOpen(true)}
                aria-haspopup="dialog"
              >
                <div className="feature-icon purple"><GraduationCap size={26} /></div>
                <h3>Academic Profile</h3>
                {profileLoading ? (
                  <p role="status">Loading your profile...</p>
                ) : (
                  <>
                    <p>College: {profile.college || "Not added"}</p>
                    <p>Branch: {profile.branch || "Not added"}</p>
                    <p>Graduation year: {profile.expectedGraduationYear || profile.actualGraduationYear || profile.graduationYear || "Not added"}</p>
                  </>
                )}
                <span className="internship-feature-action">Edit Profile <ArrowRight size={16} /></span>
              </button>
              <a href="#dashboard-jobs" className="feature-card internship-feature-card">
                <div className="feature-icon green"><BriefcaseBusiness size={26} /></div>
                <h3>Explore Internships</h3>
                <p>Browse open positions and check your application status.</p>
                <span className="internship-feature-action">Browse and apply <ArrowRight size={16} /></span>
              </a>
            </div>
            <div id="dashboard-jobs">
              <JobBrowser user={profile} />
            </div>
          </>
        ) : (
          <>
            <div className="feature-grid dashboard-feature-grid">
              <div className="feature-card">
                <div className="feature-icon blue"><Building2 size={26} /></div>
                <h3>Company Profile</h3>
                <p>Company: {profile.companyName || "Not added"}</p>
                <p>Contact: {profile.name || user.name}{profile.designation ? ` · ${profile.designation}` : ""}</p>
                <p>Email: {profile.email || user.email}</p>
                <p>Phone: {profile.phone || "Not added"}</p>
                <p>Department: {profile.department || "Not added"}</p>
                <p>Location: {profile.companyLocation || "Not added"}</p>
                <button type="button" className="secondary-btn" onClick={() => setRecruiterProfileOpen(true)}>
                  Edit Profile
                </button>
              </div>
              <div className="feature-card">
                <div className="feature-icon green"><Users size={26} /></div>
                <h3>Recruitment Management</h3>
                <p>Manage applications across {recruiterDashboard?.statistics?.totalActiveJobs ?? "—"} active positions.</p>
                <p>{recruiterDashboard?.statistics?.totalApplications ?? "—"} total applications received.</p>
              </div>
            </div>
            <section className="recruiter-dashboard-panel">
              <div className="section-heading">
                <div><span className="eyebrow">RECRUITER OVERVIEW</span><h2>Recruitment Statistics</h2></div>
              </div>
              {recruiterDashboardError && (
                <p className="application-message error" role="alert">{recruiterDashboardError}</p>
              )}
              <div className="recruiter-stats-grid" aria-live="polite">
                {[
                  ["Active job postings", recruiterDashboard?.statistics?.totalActiveJobs],
                  ["Available positions", recruiterDashboard?.statistics?.totalPositionsAvailable],
                  ["Pending applications", recruiterDashboard?.statistics?.pendingApplications],
                  ["Under process", recruiterDashboard?.statistics?.underProcessApplications],
                  ["Rejected", recruiterDashboard?.statistics?.rejectedApplications],
                  ["Selected / accepted", recruiterDashboard?.statistics?.selectedApplications]
                ].map(([label, count]) => (
                  <div className="recruiter-stat-card" key={label}>
                    <span>{label}</span>
                    <strong>{recruiterDashboardLoading ? "…" : (count ?? "—")}</strong>
                  </div>
                ))}
              </div>
              {recruiterDashboardLoading && <p role="status">Loading recruitment statistics...</p>}
            </section>
            <RecruiterJobManager
              key={profile.companyName || ""}
              companyName={profile.companyName}
              jobStatistics={recruiterDashboard?.jobStatistics || []}
              onViewApplications={setSelectedRecruiterJob}
              onRefresh={refreshRecruiterDashboard}
            />
          </>
        )}
      </main>

      {profileOpen && isStudent && (
        <ProfileModal
          user={profile}
          onClose={() => setProfileOpen(false)}
          onSaved={handleProfileSaved}
        />
      )}
      {recruiterProfileOpen && !isStudent && (
        <RecruiterProfileModal
          user={profile}
          onClose={() => setRecruiterProfileOpen(false)}
          onSaved={(updatedProfile) => {
            handleProfileSaved(updatedProfile);
            setRecruiterProfileOpen(false);
          }}
        />
      )}
      {selectedRecruiterJob && !isStudent && (
        <RecruiterApplicationsModal
          key={selectedRecruiterJob.jobId}
          job={selectedRecruiterJob}
          onClose={() => setSelectedRecruiterJob(null)}
          onUpdated={refreshRecruiterDashboard}
        />
      )}
    </div>
  );
}

function ProfileModal({ user, onClose, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    college: user.college || "",
    universityName: user.universityName || "",
    branch: user.branch || "",
    academicStatus: user.academicStatus || "Pursuing",
    currentYearOfStudy: user.currentYearOfStudy || "",
    currentSemester: user.currentSemester ?? "",
    admissionYear: user.admissionYear ?? "",
    expectedGraduationYear: user.expectedGraduationYear || user.actualGraduationYear || user.graduationYear || "",
    actualGraduationYear: user.actualGraduationYear ?? "",
    cgpa: user.cgpa ?? "",
    marks10: user.marks10 ?? "",
    marks12: user.marks12 ?? "",
    graduationPercentage: user.graduationPercentage ?? "",
    skills: (user.skills || []).join(", "),
    projects: (user.projects || []).join("\n"),
    certifications: (user.certifications || []).join("\n")
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setError("");
    setSuccess("");
    try {
      setSaving(true);
      const response = await fetch(`${API_URL}/api/student/profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("campusconnect_token")}`
        },
        body: new FormData(event.currentTarget)
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.profile) {
        throw new Error(data.message || "Unable to save your academic profile.");
      }
      onSaved(data.profile);
      setSuccess("Academic profile updated successfully.");
    } catch (err) {
      console.error("Academic profile update error:", err);
      setError(err.message || "Unable to connect to the profile service.");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    ["name", "Full Name", "text", true],
    ["email", "Email Address", "email", true],
    ["phone", "Phone Number", "tel", true],
    ["college", "College Name", "text", true],
    ["universityName", "University Name", "text", false],
    ["branch", "Department / Branch", "text", true],
    ["currentYearOfStudy", "Current Year of Study", "text", false],
    ["currentSemester", "Current Semester", "number", false, 1, 20],
    ["admissionYear", "Admission Year", "number", false, 1900, 2100],
    ["expectedGraduationYear", "Graduation year", "number", false, 1900, 2100],
    ["actualGraduationYear", "Actual Graduation Year", "number", false, 1900, 2100],
    ["cgpa", "CGPA (out of 10)", "number", false, 0, 10, "0.01"],
    ["marks10", "10th Percentage", "number", false, 0, 100, "0.01"],
    ["marks12", "12th Percentage", "number", false, 0, 100, "0.01"],
    ["graduationPercentage", "Graduation Percentage", "number", false, 0, 100, "0.01"]
  ];

  return (
    <div className="auth-overlay" onClick={(event) => {
      if (event.target === event.currentTarget && !saving) onClose();
    }}>
      <div className="auth-box application-box" role="dialog" aria-modal="true" aria-labelledby="profile-heading">
        <button type="button" className="auth-close" onClick={onClose} aria-label="Close profile form" disabled={saving}>
          <X size={22} />
        </button>
        <div className="auth-heading">
          <GraduationCap size={32} />
          <h2 id="profile-heading">Academic Profile</h2>
          <p>Edit your information whenever it changes. Updates are saved to your student account.</p>
        </div>
        <form onSubmit={handleSubmit}>
          {fields.slice(0, 6).map(([name, label, type, required]) => (
            <label className="form-field" key={name}>
              <span>{label}</span>
              <input
                name={name}
                type={type}
                value={formData[name]}
                onChange={handleChange}
                required={required}
                disabled={saving}
              />
            </label>
          ))}
          <label className="form-field">
            <span>Current Academic Status</span>
            <select name="academicStatus" value={formData.academicStatus} onChange={handleChange} disabled={saving}>
              <option>Pursuing</option>
              <option>Graduated</option>
              <option>On Leave</option>
            </select>
          </label>
          {fields.slice(6).map(([name, label, type, required, min, max, step]) => (
            <label className="form-field" key={name}>
              <span>{label}</span>
              <input
                name={name}
                type={type}
                min={min}
                max={max}
                step={step}
                value={formData[name]}
                onChange={handleChange}
                required={required}
                disabled={saving}
              />
            </label>
          ))}
          {["skills", "projects", "certifications"].map((name) => (
            <label className="form-field" key={name}>
              <span>{name.charAt(0).toUpperCase() + name.slice(1)} (one per line or comma-separated)</span>
              <textarea name={name} value={formData[name]} onChange={handleChange} rows={3} disabled={saving} />
            </label>
          ))}
          <label className="form-field">
            <span>Resume (PDF, max 5 MB){user.resume?.originalName ? ` · Current: ${user.resume.originalName}` : ""}</span>
            <input name="resume" type="file" accept=".pdf,application/pdf" disabled={saving} />
          </label>
          {error && <p className="application-message error" role="alert">{error}</p>}
          {success && <p className="application-message success" role="status">{success}</p>}
          <div className="form-actions">
            <button type="button" className="secondary-btn" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="auth-submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function RecruiterProfileModal({ user, onClose, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    designation: user.designation || "",
    department: user.department || "",
    companyName: user.companyName || "",
    companyWebsite: user.companyWebsite || "",
    companyLocation: user.companyLocation || "",
    companyDescription: user.companyDescription || ""
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setError("");
    try {
      setSaving(true);
      const response = await fetch(`${API_URL}/api/recruiter/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("campusconnect_token")}`
        },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.recruiter) {
        throw new Error(data.message || "Unable to save your recruiter profile.");
      }
      onSaved(data.recruiter);
    } catch (err) {
      console.error("Recruiter profile update error:", err);
      setError(err.message || "Unable to connect to the profile service.");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    ["name", "Full name", "text", true],
    ["email", "Email", "email", true],
    ["phone", "Phone", "tel", false],
    ["designation", "Designation", "text", false],
    ["department", "Department", "text", false],
    ["companyName", "Company name", "text", true],
    ["companyWebsite", "Company website", "text", false],
    ["companyLocation", "Company location", "text", false]
  ];

  return (
    <div className="auth-overlay" onClick={(event) => {
      if (event.target === event.currentTarget && !saving) onClose();
    }}>
      <div className="auth-box application-box" role="dialog" aria-modal="true" aria-labelledby="recruiter-profile-heading">
        <button type="button" className="auth-close" onClick={onClose} aria-label="Close recruiter profile" disabled={saving}>
          <X size={22} />
        </button>
        <div className="auth-heading">
          <Building2 size={32} />
          <h2 id="recruiter-profile-heading">Recruiter Profile</h2>
          <p>Update your contact and company details.</p>
        </div>
        <form onSubmit={handleSubmit}>
          {fields.map(([name, label, type, required]) => (
            <label className="form-field" key={name}>
              <span>{label}</span>
              <input
                name={name}
                type={type}
                value={formData[name]}
                onChange={handleChange}
                required={required}
                disabled={saving}
              />
            </label>
          ))}
          <label className="form-field">
            <span>Company description</span>
            <textarea
              name="companyDescription"
              value={formData.companyDescription}
              onChange={handleChange}
              rows={4}
              disabled={saving}
            />
          </label>
          {error && <p className="application-message error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="button" className="secondary-btn" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="auth-submit" disabled={saving}>
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ApplicationModal({ user, job, onClose, onSubmitted }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    college: user.college || "",
    universityName: user.universityName || "",
    branch: user.branch || "",
    academicStatus: user.academicStatus || "Pursuing",
    currentYearOfStudy: user.currentYearOfStudy || "",
    currentSemester: user.currentSemester ?? "",
    admissionYear: user.admissionYear ?? "",
    expectedGraduationYear: user.expectedGraduationYear || user.actualGraduationYear || user.graduationYear || "",
    actualGraduationYear: user.actualGraduationYear ?? "",
    graduationYear: user.expectedGraduationYear || user.graduationYear || "",
    cgpa: user.cgpa ?? "",
    marks10: user.marks10 ?? "",
    marks12: user.marks12 ?? "",
    graduationPercentage: user.graduationPercentage ?? "",
    skills: (user.skills || []).join(", "),
    projects: (user.projects || []).join(", "),
    certifications: (user.certifications || []).join(", ")
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setError("");
    try {
      setSubmitting(true);
      const body = new FormData(event.currentTarget);
      body.set("jobId", job._id);
      body.set(
        "graduationYear",
        formData.expectedGraduationYear || formData.actualGraduationYear
      );
      const response = await fetch(`${API_URL}/api/applications`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("campusconnect_token")}`
        },
        body
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to submit your application.");
      }
      setSuccess(true);
      onSubmitted(job._id);
    } catch (err) {
      console.error("Application submission error:", err);
      setError(err.message || "Unable to connect to the applications service.");
    } finally {
      setSubmitting(false);
    }
  };

  const academicFields = [
    ["phone", "Phone", "tel", true],
    ["college", "College", "text", true],
    ["universityName", "University", "text", false],
    ["branch", "Department / Branch", "text", true],
    ["currentYearOfStudy", "Current year of study", "text", false],
    ["currentSemester", "Current semester", "number", false, 1, 20],
    ["admissionYear", "Admission year", "number", false, 1900, 2100],
    ["expectedGraduationYear", "Graduation year", "number", true, 1900, 2100],
    ["actualGraduationYear", "Actual graduation year", "number", false, 1900, 2100],
    ["cgpa", "CGPA (out of 10)", "number", true, 0, 10, "0.01"],
    ["marks10", "10th percentage", "number", true, 0, 100, "0.01"],
    ["marks12", "12th percentage", "number", true, 0, 100, "0.01"],
    ["graduationPercentage", "Graduation percentage", "number", false, 0, 100, "0.01"]
  ];

  return (
    <div className="auth-overlay" onClick={(event) => {
      if (event.target === event.currentTarget && !submitting) onClose();
    }}>
      <div className="auth-box application-box" role="dialog" aria-modal="true" aria-labelledby="application-heading">
        <button type="button" className="auth-close" onClick={onClose} aria-label="Close application form" disabled={submitting}>
          <X size={22} />
        </button>
        <div className="auth-heading">
          <BriefcaseBusiness size={32} />
          <h2 id="application-heading">Apply for {job.title}</h2>
          <p>{job.companyName}</p>
        </div>
        {success ? (
          <>
            <p className="application-message success" role="status">
              Your application has been submitted successfully!
            </p>
            <button type="button" className="auth-submit" onClick={onClose}>Close</button>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <label className="form-field"><span>Full Name</span>
              <input name="fullName" value={formData.fullName} onChange={handleChange} required disabled={submitting} />
            </label>
            <label className="form-field"><span>Email Address</span>
              <input name="email" type="email" value={formData.email} onChange={handleChange} required disabled={submitting} />
            </label>
            <label className="form-field"><span>Current Academic Status</span>
              <select name="academicStatus" value={formData.academicStatus} onChange={handleChange} disabled={submitting}>
                <option>Pursuing</option><option>Graduated</option><option>On Leave</option>
              </select>
            </label>
            {academicFields.map(([name, label, type, required, min, max, step]) => (
              <label className="form-field" key={name}>
                <span>{label}</span>
                <input
                  name={name}
                  type={type}
                  min={min}
                  max={max}
                  step={step}
                  value={formData[name]}
                  onChange={handleChange}
                  required={required}
                  disabled={submitting}
                />
              </label>
            ))}
            {["skills", "projects", "certifications"].map((name) => (
              <label className="form-field" key={name}>
                <span>{name.charAt(0).toUpperCase() + name.slice(1)}</span>
                <textarea name={name} value={formData[name]} onChange={handleChange} rows={2} disabled={submitting} />
              </label>
            ))}
            <label className="form-field">
              <span>Resume (PDF, max 5 MB){user.resume?.originalName ? ` · Current: ${user.resume.originalName}` : ""}</span>
              <input name="resume" type="file" accept=".pdf,application/pdf" required={!user.resume?.path} disabled={submitting} />
            </label>
            {error && <p className="application-message error" role="alert">{error}</p>}
            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Application"}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function RecruiterApplicationsModal({ job, onClose, onUpdated }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [savingApplicationId, setSavingApplicationId] = useState("");
  const statuses = [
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

  useEffect(() => {
    let active = true;
    const loadApplications = async () => {
      try {
        const response = await fetch(`${API_URL}/api/jobs/${job.jobId}/applications`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("campusconnect_token")}`
          }
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load applicants.");
        }
        if (active) setApplications(data.applications || []);
      } catch (err) {
        if (active) setError(err.message || "Unable to load applicants.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadApplications();
    return () => { active = false; };
  }, [job.jobId]);

  const updateApplicationStatus = async (application, status) => {
    setError("");
    setSuccess("");
    setSavingApplicationId(application._id);
    try {
      const response = await fetch(`${API_URL}/api/applications/${application._id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("campusconnect_token")}`
        },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update application status.");
      }
      setApplications((previous) => previous.map((item) => (
        item._id === application._id
          ? { ...item, status: data.application.status, statusHistory: data.application.statusHistory }
          : item
      )));
      setSuccess("Application status updated.");
      onUpdated();
    } catch (err) {
      console.error("Application status update error:", err);
      setError(err.message || "Unable to update application status.");
    } finally {
      setSavingApplicationId("");
    }
  };

  return (
    <div className="auth-overlay" onClick={(event) => {
      if (event.target === event.currentTarget && !savingApplicationId) onClose();
    }}>
      <div className="auth-box application-box recruiter-applications-box" role="dialog" aria-modal="true" aria-labelledby="recruiter-applications-heading">
        <button type="button" className="auth-close" onClick={onClose} aria-label="Close applicants" disabled={Boolean(savingApplicationId)}>
          <X size={22} />
        </button>
        <div className="auth-heading">
          <Users size={32} />
          <h2 id="recruiter-applications-heading">Applications</h2>
          <p>{job.title}{job.companyName ? ` · ${job.companyName}` : ""}</p>
        </div>
        {error && <p className="application-message error" role="alert">{error}</p>}
        {success && <p className="application-message success" role="status">{success}</p>}
        {loading ? (
          <p role="status">Loading applicants...</p>
        ) : applications.length === 0 ? (
          <p className="empty-state">No applicants have applied to this position yet.</p>
        ) : (
          <div className="recruiter-applicant-list">
            {applications.map((application) => (
              <article className="recruiter-applicant-card" key={application._id}>
                <div>
                  <h3>{application.student?.name || application.fullName}</h3>
                  <p>{application.email} · {application.phone}</p>
                  <p>{application.college}{application.branch ? ` · ${application.branch}` : ""}</p>
                  <p>Applied {new Date(application.createdAt).toLocaleDateString()}</p>
                </div>
                <label className="form-field">
                  <span>Application status</span>
                  <select
                    value={application.status || "Applied"}
                    onChange={(event) => updateApplicationStatus(application, event.target.value)}
                    disabled={savingApplicationId === application._id}
                  >
                    {statuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </label>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

async function fetchRecruiterJobs() {
  const response = await fetch(`${API_URL}/api/jobs/mine`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("campusconnect_token")}`
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Unable to load your job listings.");
  }
  return data.jobs || [];
}

function RecruiterJobManager({
  companyName = "",
  jobStatistics = [],
  onViewApplications,
  onRefresh
}) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [customLocation, setCustomLocation] = useState("");
  const [postingCompanyName, setPostingCompanyName] = useState(companyName);
  const [submissionKey, setSubmissionKey] = useState(() => crypto.randomUUID());

  const loadJobs = async () => {
    try {
      setJobs(await fetchRecruiterJobs());
    } catch (err) {
      setError(err.message || "Unable to connect to your job listings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchRecruiterJobs()
      .then((positions) => {
        if (active) setJobs(positions);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to connect to your job listings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setError("");
    setSuccess("");
    const formElement = event.currentTarget;
    const data = new FormData(formElement);
    const role = selectedRole === "Custom role" ? customRole.trim() : selectedRole;
    const location = selectedLocation === "Custom location"
      ? customLocation.trim()
      : selectedLocation;

    try {
      setSaving(true);
      const response = await fetch(`${API_URL}/api/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("campusconnect_token")}`
        },
        body: JSON.stringify({
          title: jobTitle.trim(),
          role,
          companyName: postingCompanyName.trim(),
          description: data.get("description"),
          jobType: data.get("jobType"),
          workMode: data.get("workMode"),
          workingHours: data.get("workingHours"),
          location,
          requiredSkills: String(data.get("requiredSkills") || "").split(/[,\n]/).map((item) => item.trim()).filter(Boolean),
          minimumCGPA: data.get("minimumCGPA") ? Number(data.get("minimumCGPA")) : null,
          eligibleBranches: String(data.get("eligibleBranches") || "").split(/[,\n]/).map((item) => item.trim()).filter(Boolean),
          eligibleGraduationYears: String(data.get("eligibleGraduationYears") || "").split(/[,\n]/).map(Number).filter(Number.isInteger),
          totalSeats: Number(data.get("totalSeats")),
          applicationDeadline: data.get("applicationDeadline"),
          packageDetails: data.get("packageDetails"),
          stipend: data.get("stipend"),
          salary: data.get("salary"),
          submissionKey
        })
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to create this position.");
      }
      formElement.reset();
      setSelectedRole("");
      setCustomRole("");
      setJobTitle("");
      setSelectedLocation("");
      setCustomLocation("");
      setPostingCompanyName(companyName);
      setSubmissionKey(crypto.randomUUID());
      setSuccess("Position posted successfully.");
      await loadJobs();
      onRefresh();
    } catch (err) {
      console.error("Job posting error:", err);
      setError(err.message || "Unable to connect to the jobs service.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="recruiter-jobs">
      <div className="section-heading">
        <div><span className="eyebrow">RECRUITER PORTAL</span><h2>Post a Position</h2></div>
      </div>
      <form className="job-post-form" onSubmit={handleSubmit}>
        <label className="form-field"><span>Company</span><input name="companyName" value={postingCompanyName} onChange={(event) => setPostingCompanyName(event.target.value)} required /></label>
        <label className="form-field"><span>Role</span>
          <select
            value={selectedRole}
            onChange={(event) => {
              setSelectedRole(event.target.value);
              setJobTitle(event.target.value === "Custom role" ? "" : event.target.value);
            }}
            required
          >
            <option value="">Select a role</option>
            {Object.entries(JOB_ROLE_GROUPS).map(([group, titles]) => (
              <optgroup label={group} key={group}>{titles.map((title) => <option key={title}>{title}</option>)}</optgroup>
            ))}
            <option>Custom role</option>
          </select>
        </label>
        {selectedRole === "Custom role" && (
          <label className="form-field"><span>Custom role name</span>
            <input value={customRole} onChange={(event) => setCustomRole(event.target.value)} required />
          </label>
        )}
        <label className="form-field"><span>Job title</span>
          <input value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} required />
        </label>
        <label className="form-field"><span>Job type</span>
          <select name="jobType" required>{JOB_TYPES.map((type) => <option key={type}>{type}</option>)}</select>
        </label>
        <label className="form-field"><span>Work mode</span>
          <select name="workMode" required>{WORK_MODES.map((mode) => <option key={mode}>{mode}</option>)}</select>
        </label>
        <label className="form-field"><span>Working hours (optional)</span><input name="workingHours" placeholder="e.g. 9 AM to 5 PM" /></label>
        <label className="form-field job-post-wide"><span>Job description</span><textarea name="description" rows={4} required /></label>
        <label className="form-field"><span>Required skills (comma-separated)</span><input name="requiredSkills" /></label>
        <label className="form-field"><span>Minimum CGPA</span><input name="minimumCGPA" type="number" min="0" max="10" step="0.01" /></label>
        <label className="form-field"><span>Eligible branches</span><input name="eligibleBranches" /></label>
        <label className="form-field"><span>Eligible graduation years</span><input name="eligibleGraduationYears" placeholder="2027, 2028" /></label>
        <label className="form-field"><span>Location</span>
          <select value={selectedLocation} onChange={(event) => setSelectedLocation(event.target.value)} required>
            <option value="">Select a location</option>
            {JOB_LOCATIONS.map((location) => <option key={location}>{location}</option>)}
            <option>Custom location</option>
          </select>
        </label>
        {selectedLocation === "Custom location" && (
          <label className="form-field"><span>Custom location</span>
            <input value={customLocation} onChange={(event) => setCustomLocation(event.target.value)} required />
          </label>
        )}
        <label className="form-field"><span>Stipend</span><input name="stipend" placeholder="e.g. ₹15,000 per month" /></label>
        <label className="form-field"><span>Salary</span><input name="salary" placeholder="e.g. ₹8 LPA" /></label>
        <label className="form-field"><span>Number of openings</span><input name="totalSeats" type="number" min="1" step="1" required /></label>
        <label className="form-field"><span>Application deadline</span><input name="applicationDeadline" type="date" min={new Date().toISOString().slice(0, 10)} required /></label>
        {error && <p className="application-message error" role="alert">{error}</p>}
        {success && <p className="application-message success" role="status">{success}</p>}
        <button type="submit" className="auth-submit" disabled={saving || !selectedRole || !selectedLocation}>
          {saving ? "Posting..." : "Post Position"}
        </button>
      </form>
      <h3 className="recruiter-list-heading">Your positions</h3>
      {loading ? <p role="status">Loading your positions...</p> : jobs.length === 0 ? (
        <p>You have not posted any positions yet.</p>
      ) : (
        <div className="recruiter-position-list">
          {jobs.map((job) => {
            const stats = jobStatistics.find((item) => String(item.jobId) === String(job._id));
            return (
              <article className="recruiter-position" key={job._id}>
                <div className="recruiter-position-content">
                  <strong>{job.title}</strong>
                  <p>{job.jobType} · {job.location} · {job.workMode || "Work mode not specified"} · {job.totalSeats} openings{job.workingHours ? ` · ${job.workingHours}` : ""}</p>
                  <p>
                    {stats
                      ? `${stats.totalApplications} applications · ${stats.shortlisted} shortlisted · ${stats.rejected} rejected · ${stats.selectedApplications} selected/accepted`
                      : "Application statistics unavailable"}
                  </p>
                </div>
                <div className="recruiter-position-actions">
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => onViewApplications({
                      jobId: job._id,
                      title: job.title,
                      companyName: job.companyName || companyName
                    })}
                  >
                    View Applications
                  </button>
                  <span className={`position-status ${job.status.toLowerCase()}`}>{job.status}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default App;
