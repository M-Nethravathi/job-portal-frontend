import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = "https://job-portal-backend-pc0c.onrender.com";

const EMPTY_PROFILE = {
  fullName: "",
  email: "",
  phone: "",
  education: "",
  skills: "",
  experience: "",
  about: "",
  company: "",
  companyWebsite: "",
  companyDescription: "",
};

const EMPTY_JOB = {
  title: "",
  company: "",
  location: "",
  salary: "",
  experience: "",
  category: "",
  description: "",
};

function App() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingApplications, setLoadingApplications] = useState(false);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("jp_user")) || null;
    } catch {
      return null;
    }
  });

  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("jp_users")) || [];
    } catch {
      return [];
    }
  });

  const [profile, setProfile] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("jp_profile")
      );

      return {
        ...EMPTY_PROFILE,
        ...(saved || {}),
      };
    } catch {
      return { ...EMPTY_PROFILE };
    }
  });

  const [savedJobs, setSavedJobs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("jp_saved_jobs")) || [];
    } catch {
      return [];
    }
  });

  const [withdrawnApplications, setWithdrawnApplications] = useState(
    () => {
      try {
        return (
          JSON.parse(
            localStorage.getItem("jp_withdrawn_applications")
          ) || []
        );
      } catch {
        return [];
      }
    }
  );

  const [authPage, setAuthPage] = useState(
    currentUser ? "portal" : "login"
  );

  const [showRoleSelection, setShowRoleSelection] = useState(
    Boolean(currentUser && !currentUser.role)
  );

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [page, setPage] = useState("home");

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [selectedJob, setSelectedJob] = useState(null);

  const [showApplicationForm, setShowApplicationForm] =
    useState(false);

  const [applicationSubmitted, setApplicationSubmitted] =
    useState(false);

  const [applicationForm, setApplicationForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });

  const [jobForm, setJobForm] = useState({
    ...EMPTY_JOB,
  });

  const [editingJob, setEditingJob] = useState(null);

  const [showJobForm, setShowJobForm] = useState(false);

  const [profileEditing, setProfileEditing] = useState(false);

  const [search, setSearch] = useState("");

  const [sortBy, setSortBy] = useState("newest");

  const [toast, setToast] = useState("");

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = setTimeout(() => {
      setToast("");
    }, 2500);

    return () => clearTimeout(timer);
  }, [toast]);

  const notify = (message) => {
    setToast(message);
  };

  const loadJobs = async () => {
    setLoadingJobs(true);

    try {
      const response = await fetch(`${API}/jobs`);

      if (!response.ok) {
        throw new Error("Failed to load jobs");
      }

      const data = await response.json();

      setJobs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      notify("Could not load jobs");
    } finally {
      setLoadingJobs(false);
    }
  };

  const loadApplications = async () => {
    setLoadingApplications(true);

    try {
      const response = await fetch(`${API}/applications`);

      if (!response.ok) {
        throw new Error("Failed to load applications");
      }

      const data = await response.json();

      setApplications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      notify("Could not load applications");
    } finally {
      setLoadingApplications(false);
    }
  };

  const filteredJobs = useMemo(() => {
    const result = jobs.filter((job) => {
      const searchable = `
        ${job.title || ""}
        ${job.company || ""}
        ${job.location || ""}
        ${job.category || ""}
        ${job.experience || ""}
      `;

      return searchable
        .toLowerCase()
        .includes(search.toLowerCase());
    });

    if (sortBy === "title") {
      return [...result].sort((a, b) =>
        (a.title || "").localeCompare(b.title || "")
      );
    }

    if (sortBy === "company") {
      return [...result].sort((a, b) =>
        (a.company || "").localeCompare(b.company || "")
      );
    }

    return result;
  }, [jobs, search, sortBy]);

  const savedJobObjects = jobs.filter((job) =>
    savedJobs.includes(Number(job.id))
  );

  const myApplications = currentUser
    ? applications.filter(
        (application) =>
          application.email?.toLowerCase() ===
          currentUser.email?.toLowerCase()
      )
    : [];

  const recruiterCompany = (
    profile.company || ""
  ).trim();

  const recruiterJobs = recruiterCompany
    ? jobs.filter(
        (job) =>
          (job.company || "").toLowerCase() ===
          recruiterCompany.toLowerCase()
      )
    : [];

  const getJobTitle = (jobId) => {
    const job = jobs.find(
      (item) => Number(item.id) === Number(jobId)
    );

    return job?.title || "Job";
  };

  const isWithdrawn = (applicationId) =>
    withdrawnApplications.includes(applicationId);

  /* =========================
     AUTHENTICATION
  ========================= */

  const handleRegister = (event) => {
    event.preventDefault();

    const fullName = registerForm.fullName.trim();
    const email = registerForm.email.trim().toLowerCase();
    const password = registerForm.password;
    const confirmPassword =
      registerForm.confirmPassword;

    if (!fullName || !email || !password) {
      notify("Complete all fields");
      return;
    }

    if (password.length < 6) {
      notify("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      notify("Passwords do not match");
      return;
    }

    const exists = registeredUsers.some(
      (user) => user.email === email
    );

    if (exists) {
      notify("Account already exists. Please sign in.");
      setAuthPage("login");
      return;
    }

    const newUser = {
      fullName,
      email,
      password,
    };

    const updatedUsers = [
      ...registeredUsers,
      newUser,
    ];

    setRegisteredUsers(updatedUsers);

    localStorage.setItem(
      "jp_users",
      JSON.stringify(updatedUsers)
    );

    setLoginForm({
      email,
      password: "",
    });

    setRegisterForm({
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    });

    setAuthPage("login");

    notify(
      "Account created. Please sign in."
    );
  };

  const handleLogin = (event) => {
    event.preventDefault();

    const email = loginForm.email.trim().toLowerCase();

    const user = registeredUsers.find(
      (item) =>
        item.email === email &&
        item.password === loginForm.password
    );

    if (!user) {
      notify(
        "Account not found or password is incorrect."
      );
      return;
    }

    const loggedUser = {
      fullName: user.fullName,
      email: user.email,
      role: null,
    };

    localStorage.setItem(
      "jp_user",
      JSON.stringify(loggedUser)
    );

    setCurrentUser(loggedUser);
    setShowRoleSelection(true);

    setProfile((current) => ({
      ...current,
      fullName:
        current.fullName || user.fullName,
      email: user.email,
    }));

    localStorage.setItem(
      "jp_profile",
      JSON.stringify({
        ...profile,
        fullName:
          profile.fullName || user.fullName,
        email: user.email,
      })
    );

    setAuthPage("portal");

    notify("Signed in successfully");
  };

  const selectRole = (role) => {
    const updatedUser = {
      ...currentUser,
      role,
    };

    localStorage.setItem(
      "jp_user",
      JSON.stringify(updatedUser)
    );

    setCurrentUser(updatedUser);
    setShowRoleSelection(false);

    if (role === "recruiter") {
      setPage("recruiter");
      loadApplications();
    } else {
      setPage("home");
    }

    notify(
      role === "recruiter"
        ? "Recruiter mode selected"
        : "Job Seeker mode selected"
    );
  };

  const logout = () => {
    localStorage.removeItem("jp_user");

    setCurrentUser(null);
    setShowRoleSelection(false);
    setSidebarOpen(false);
    setPage("home");
    setAuthPage("login");

    notify("Signed out");
  };

  /* =========================
     NAVIGATION
  ========================= */

  const goHome = () => {
    setPage("home");
    setSidebarOpen(false);
    setSelectedJob(null);
    setShowApplicationForm(false);
    setApplicationSubmitted(false);
    setShowJobForm(false);
    setEditingJob(null);
  };

  const openProfile = () => {
    setPage("profile");
    setSidebarOpen(false);
    setProfileEditing(false);
  };

  const openApplications = async () => {
    setPage("applications");
    setSidebarOpen(false);
    await loadApplications();
  };

  const openSavedJobs = () => {
    setPage("saved");
    setSidebarOpen(false);
  };

  const openCompanyProfile = () => {
    setPage("company");
    setSidebarOpen(false);
  };

  const openRecruiterDashboard = async () => {
    setPage("recruiter");
    setSidebarOpen(false);
    await loadApplications();
  };

  /* =========================
     SAVED JOBS
  ========================= */

  const toggleSavedJob = (jobId) => {
    const id = Number(jobId);

    const alreadySaved = savedJobs.includes(id);

    const updated = alreadySaved
      ? savedJobs.filter((item) => item !== id)
      : [...savedJobs, id];

    setSavedJobs(updated);

    localStorage.setItem(
      "jp_saved_jobs",
      JSON.stringify(updated)
    );

    notify(
      alreadySaved
        ? "Removed from saved jobs"
        : "Job saved"
    );
  };

  /* =========================
     PROFILE
  ========================= */

  const handleProfileChange = (event) => {
    setProfile({
      ...profile,
      [event.target.name]: event.target.value,
    });
  };

  const saveProfile = (event) => {
    event.preventDefault();

    const updatedProfile = {
      ...profile,
      email: currentUser?.email || profile.email || "",
    };

    setProfile(updatedProfile);

    localStorage.setItem(
      "jp_profile",
      JSON.stringify(updatedProfile)
    );

    setProfileEditing(false);

    notify("Profile saved");
  };

  /* =========================
     JOB VIEW
  ========================= */

  const openJob = (job) => {
    setSelectedJob(job);
    setShowApplicationForm(false);
    setApplicationSubmitted(false);
  };

  const closeJob = () => {
    setSelectedJob(null);
    setShowApplicationForm(false);
    setApplicationSubmitted(false);
  };

  /* =========================
     APPLICATION
  ========================= */

  const startApplication = () => {
    if (!currentUser) {
      setAuthPage("login");
      return;
    }

    if (currentUser.role !== "seeker") {
      notify(
        "Recruiters cannot apply for jobs"
      );
      return;
    }

    if (
      !profile.fullName ||
      !profile.education ||
      !profile.skills
    ) {
      notify(
        "Complete your profile before applying"
      );

      setPage("profile");
      setProfileEditing(true);
      closeJob();

      return;
    }

    setApplicationForm({
      fullName: profile.fullName,
      email: currentUser.email,
      phone: profile.phone || "",
      message: "",
    });

    setShowApplicationForm(true);
  };

  const submitApplication = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(
        `${API}/applications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            jobId: selectedJob.id,
            fullName: applicationForm.fullName,
            email: applicationForm.email,
            phone: applicationForm.phone,
            message: applicationForm.message,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to submit application"
        );
      }

      setApplicationSubmitted(true);

      await loadApplications();
    } catch (error) {
      console.error(error);
      notify(
        "Application could not be submitted"
      );
    }
  };

  const withdrawApplication = (applicationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application?"
    );

    if (!confirmed) {
      return;
    }

    const updated = [
      ...withdrawnApplications,
      applicationId,
    ];

    setWithdrawnApplications(updated);

    localStorage.setItem(
      "jp_withdrawn_applications",
      JSON.stringify(updated)
    );

    notify("Application withdrawn");
  };

  /* =========================
     RECRUITER JOBS
  ========================= */

  const handleJobChange = (event) => {
    setJobForm({
      ...jobForm,
      [event.target.name]:
        event.target.value,
    });
  };

  const openPostJob = () => {
    setEditingJob(null);

    setJobForm({
      ...EMPTY_JOB,
      company: profile.company || "",
    });

    setShowJobForm(true);
  };

  const openEditJob = (job) => {
    setEditingJob(job);

    setJobForm({
      title: job.title || "",
      company: job.company || "",
      location: job.location || "",
      salary: job.salary || "",
      experience: job.experience || "",
      category: job.category || "",
      description: job.description || "",
    });

    setShowJobForm(true);
  };

  const saveJob = async (event) => {
    event.preventDefault();

    const editing = Boolean(editingJob);

    try {
      const response = await fetch(
        editing
          ? `${API}/jobs/${editingJob.id}`
          : `${API}/jobs`,
        {
          method: editing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(jobForm),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to save job"
        );
      }

      const savedJob = await response.json();

      if (editing) {
        setJobs((previous) =>
          previous.map((job) =>
            job.id === editingJob.id
              ? savedJob
              : job
          )
        );
      } else {
        setJobs((previous) => [
          ...previous,
          savedJob,
        ]);
      }

      setShowJobForm(false);
      setEditingJob(null);
      setJobForm({
        ...EMPTY_JOB,
      });

      notify(
        editing
          ? "Job updated successfully"
          : "Job posted successfully"
      );
    } catch (error) {
      console.error(error);

      notify(
        "Could not save job. Check the backend."
      );
    }
  };

  const deleteJob = async (jobId) => {
    const confirmed = window.confirm(
      "Delete this job?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/jobs/${jobId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to delete job"
        );
      }

      setJobs((previous) =>
        previous.filter(
          (job) => job.id !== jobId
        )
      );

      notify("Job deleted");
    } catch (error) {
      console.error(error);
      notify("Could not delete job");
    }
  };

  /* =========================
     SHARE
  ========================= */

  const copyJobLink = async (job) => {
    const link = `${window.location.origin}/?job=${job.id}`;

    try {
      await navigator.clipboard.writeText(link);
      notify("Job link copied");
    } catch (error) {
      console.error(error);
      notify("Could not copy link");
    }
  };

  const shareJob = async (job) => {
    const link = `${window.location.origin}/?job=${job.id}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: job.title,
          text: `${job.title} at ${job.company}`,
          url: link,
        });

        return;
      }

      await navigator.clipboard.writeText(link);
      notify("Job link copied");
    } catch (error) {
      console.error(error);
    }
  };

  /* =========================
     JOB CARD
  ========================= */

  const renderJobCards = (list) => (
    <div className="jobs-container">
      {list.map((job) => (
        <article
          className="job-card"
          key={job.id}
        >
          <div className="card-header">
            <div className="company-logo">
              {(job.company || "C")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="card-badges">
              <span className="category-badge">
                {job.category ||
                  "General"}
              </span>

              <button
                className={
                  savedJobs.includes(
                    Number(job.id)
                  )
                    ? "icon-btn saved"
                    : "icon-btn"
                }
                onClick={() =>
                  toggleSavedJob(job.id)
                }
                title="Save job"
              >
                ★
              </button>
            </div>
          </div>

          <h3>{job.title}</h3>

          <p className="company-name">
            {job.company}
          </p>

          <div className="job-info">
            <div>
              <span>Location</span>
              <strong>
                {job.location}
              </strong>
            </div>

            <div>
              <span>Salary</span>
              <strong>
                {job.salary}
              </strong>
            </div>

            <div>
              <span>Experience</span>
              <strong>
                {job.experience}
              </strong>
            </div>
          </div>

          <p className="description">
            {job.description}
          </p>

          <div className="card-actions">
            <button
              className="apply-btn"
              onClick={() => openJob(job)}
            >
              View Details
              <span>→</span>
            </button>

            <button
              className="icon-btn"
              onClick={() => shareJob(job)}
              title="Share"
            >
              ↗
            </button>

            <button
              className="icon-btn"
              onClick={() =>
                copyJobLink(job)
              }
              title="Copy link"
            >
              🔗
            </button>
          </div>
        </article>
      ))}
    </div>
  );

  /* =========================
     HOME
  ========================= */

  const renderHome = () => (
    <>
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-copy">
            <span className="hero-badge">
              SMARTER CAREER SEARCH
            </span>

            <h1>
              Find work that
              <span>moves you forward.</span>
            </h1>

            <p>
              Discover meaningful opportunities,
              connect with companies and take the
              next step in your career.
            </p>
          </div>

          <div className="search-box">
            <span className="search-icon">
              ⌕
            </span>

            <input
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="Search jobs, companies or locations"
            />

            <button>
              Search Jobs
            </button>
          </div>

          <div className="hero-highlights">
            <span>
              ✓ Curated opportunities
            </span>

            <span>
              ✓ Easy applications
            </span>

            <span>
              ✓ Recruiter tools
            </span>
          </div>
        </div>
      </section>

      <main id="jobs">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              OPPORTUNITIES
            </div>

            <h2>
              Latest Job Openings
            </h2>
          </div>

          <div className="job-toolbar">
            <span className="results">
              {loadingJobs
                ? "Loading..."
                : `${filteredJobs.length} opportunities`}
            </span>

            <select
              className="sort-select"
              value={sortBy}
              onChange={(event) =>
                setSortBy(
                  event.target.value
                )
              }
            >
              <option value="newest">
                Newest
              </option>

              <option value="title">
                Job Title
              </option>

              <option value="company">
                Company
              </option>
            </select>
          </div>
        </div>

        {loadingJobs ? (
          <div className="jobs-container">
            {Array.from({ length: 6 }).map(
              (_, index) => (
                <div
                  className="job-card skeleton-card"
                  key={index}
                >
                  <div className="skeleton skeleton-logo" />
                  <div className="skeleton skeleton-title" />
                  <div className="skeleton skeleton-line" />
                  <div className="skeleton skeleton-line short" />
                  <div className="skeleton skeleton-description" />
                  <div className="skeleton skeleton-button" />
                </div>
              )
            )}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="empty-dashboard">
            <h3>
              No jobs found
            </h3>

            <p>
              Try another search term.
            </p>
          </div>
        ) : (
          renderJobCards(filteredJobs)
        )}
      </main>
    </>
  );

  /* =========================
     PROFILE
  ========================= */

  const renderProfile = () => (
    <main className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <div className="eyebrow">
            JOB SEEKER
          </div>

          <h1>My Profile</h1>

          <p>
            Build your professional identity.
          </p>
        </div>

        <div className="dashboard-actions">
          <button
            className="secondary-btn"
            onClick={goHome}
          >
            Browse Jobs
          </button>

          <button
            className="primary-btn"
            onClick={() =>
              setProfileEditing(
                (value) => !value
              )
            }
          >
            {profileEditing
              ? "Cancel"
              : "Edit Profile"}
          </button>
        </div>
      </div>

      <div className="profile-card">
        {!profileEditing ? (
          <div className="profile-view">
            <div className="profile-top">
              <div className="profile-avatar">
                {profile.fullName
                  ? profile.fullName
                      .charAt(0)
                      .toUpperCase()
                  : "U"}
              </div>

              <div>
                <h2>
                  {profile.fullName ||
                    "Complete your profile"}
                </h2>

                <p>
                  {currentUser?.email}
                </p>
              </div>
            </div>

            <div className="profile-details">
              <div>
                <span>Phone</span>

                <strong>
                  {profile.phone ||
                    "Not added"}
                </strong>
              </div>

              <div>
                <span>Education</span>

                <strong>
                  {profile.education ||
                    "Not added"}
                </strong>
              </div>

              <div>
                <span>Experience</span>

                <strong>
                  {profile.experience ||
                    "Fresher"}
                </strong>
              </div>

              <div>
                <span>Skills</span>

                <strong>
                  {profile.skills ||
                    "Not added"}
                </strong>
              </div>
            </div>

            <div className="profile-about">
              <h3>
                About Me
              </h3>

              <p>
                {profile.about ||
                  "Add a professional summary about yourself."}
              </p>
            </div>
          </div>
        ) : (
          <form
            className="application-form"
            onSubmit={saveProfile}
          >
            <div className="form-title">
              <div className="eyebrow">
                PROFILE
              </div>

              <h2>
                Edit Your Profile
              </h2>

              <p>
                Keep your information updated.
              </p>
            </div>

            <div className="profile-grid">
              <div className="form-group">
                <label>
                  Full Name
                </label>

                <input
                  name="fullName"
                  value={
                    profile.fullName
                  }
                  onChange={
                    handleProfileChange
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  Email
                </label>

                <input
                  value={
                    currentUser?.email ||
                    ""
                  }
                  disabled
                />
              </div>

              <div className="form-group">
                <label>
                  Phone
                </label>

                <input
                  name="phone"
                  value={
                    profile.phone
                  }
                  onChange={
                    handleProfileChange
                  }
                />
              </div>

              <div className="form-group">
                <label>
                  Education
                </label>

                <input
                  name="education"
                  value={
                    profile.education
                  }
                  onChange={
                    handleProfileChange
                  }
                  placeholder="BE Computer Science"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                Skills
              </label>

              <textarea
                name="skills"
                value={
                  profile.skills
                }
                onChange={
                  handleProfileChange
                }
                placeholder="Java, Spring Boot, React, MySQL..."
                required
              />
            </div>

            <div className="form-group">
              <label>
                Experience
              </label>

              <input
                name="experience"
                value={
                  profile.experience
                }
                onChange={
                  handleProfileChange
                }
                placeholder="Fresher / 1 year / 2 years"
              />
            </div>

            <div className="form-group">
              <label>
                About Me
              </label>

              <textarea
                name="about"
                value={
                  profile.about
                }
                onChange={
                  handleProfileChange
                }
                placeholder="Tell employers about yourself..."
              />
            </div>

            <button
              className="submit-btn"
              type="submit"
            >
              Save Profile
            </button>
          </form>
        )}
      </div>
    </main>
  );

  /* =========================
     SAVED JOBS
  ========================= */

  const renderSavedJobs = () => (
    <main className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <div className="eyebrow">
            JOB SEEKER
          </div>

          <h1>
            Saved Jobs
          </h1>

          <p>
            Opportunities you've bookmarked.
          </p>
        </div>

        <button
          className="secondary-btn"
          onClick={goHome}
        >
          Browse Jobs
        </button>
      </div>

      {savedJobObjects.length === 0 ? (
        <div className="empty-dashboard">
          <div className="empty-icon">
            ★
          </div>

          <h3>
            No saved jobs
          </h3>

          <p>
            Click the star on a job to save it here.
          </p>
        </div>
      ) : (
        renderJobCards(savedJobObjects)
      )}
    </main>
  );

  /* =========================
     APPLICATIONS
  ========================= */

  const renderApplications = () => (
    <main className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <div className="eyebrow">
            JOB SEEKER
          </div>

          <h1>
            My Applications
          </h1>

          <p>
            Track the opportunities you've applied to.
          </p>
        </div>

        <button
          className="secondary-btn"
          onClick={goHome}
        >
          Browse Jobs
        </button>
      </div>

      {loadingApplications ? (
        <div className="loading-panel">
          Loading applications...
        </div>
      ) : myApplications.length === 0 ? (
        <div className="empty-dashboard">
          <div className="empty-icon">
            ▤
          </div>

          <h3>
            No applications yet
          </h3>

          <p>
            Your submitted applications will appear here.
          </p>
        </div>
      ) : (
        <div className="application-list">
          {myApplications.map(
            (application) => {
              const withdrawn =
                isWithdrawn(
                  application.id
                );

              return (
                <div
                  className="application-card"
                  key={application.id}
                >
                  <div>
                    <span
                      className={
                        withdrawn
                          ? "status-badge withdrawn"
                          : "status-badge"
                      }
                    >
                      {withdrawn
                        ? "Withdrawn"
                        : "Applied"}
                    </span>

                    <h3>
                      {getJobTitle(
                        application.jobId
                      )}
                    </h3>

                    <p>
                      {application.fullName}
                    </p>
                  </div>

                  <div className="application-meta">
                    <span>
                      {application.email}
                    </span>

                    <span>
                      {application.phone}
                    </span>

                    {!withdrawn && (
                      <button
                        className="withdraw-btn"
                        onClick={() =>
                          withdrawApplication(
                            application.id
                          )
                        }
                      >
                        Withdraw Application
                      </button>
                    )}
                  </div>
                </div>
              );
            }
          )}
        </div>
      )}
    </main>
  );

  /* =========================
     COMPANY PROFILE
  ========================= */

  const renderCompanyProfile = () => (
    <main className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <div className="eyebrow">
            RECRUITER
          </div>

          <h1>
            Company Profile
          </h1>

          <p>
            Build your company's presence.
          </p>
        </div>

        <button
          className="secondary-btn"
          onClick={goHome}
        >
          Browse Jobs
        </button>
      </div>

      <div className="profile-card company-profile-card">
        <form
          className="application-form"
          onSubmit={saveProfile}
        >
          <div className="company-profile-header">
            <div className="company-profile-icon">
              {(profile.company ||
                "C")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <h2>
                {profile.company ||
                  "Your Company"}
              </h2>

              <p>
                Company information for candidates.
              </p>
            </div>
          </div>

          <div className="form-group">
            <label>
              Company Name
            </label>

            <input
              name="company"
              value={
                profile.company || ""
              }
              onChange={
                handleProfileChange
              }
              placeholder="Company name"
              required
            />
          </div>

          <div className="form-group">
            <label>
              Company Website
            </label>

            <input
              name="companyWebsite"
              value={
                profile.companyWebsite ||
                ""
              }
              onChange={
                handleProfileChange
              }
              placeholder="https://company.com"
            />
          </div>

          <div className="form-group">
            <label>
              About Company
            </label>

            <textarea
              name="companyDescription"
              value={
                profile.companyDescription ||
                ""
              }
              onChange={
                handleProfileChange
              }
              placeholder="Describe your company..."
            />
          </div>

          <button
            className="submit-btn"
            type="submit"
          >
            Save Company Profile
          </button>
        </form>
      </div>
    </main>
  );

  /* =========================
     RECRUITER
  ========================= */

  const renderRecruiter = () => (
    <main className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <div className="eyebrow">
            RECRUITER
          </div>

          <h1>
            Recruiter Dashboard
          </h1>

          <p>
            Manage openings and review candidates.
          </p>
        </div>

        <div className="dashboard-actions">
          <button
            className="secondary-btn"
            onClick={
              openCompanyProfile
            }
          >
            Company Profile
          </button>

          <button
            className="primary-btn"
            onClick={openPostJob}
          >
            + Post a Job
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span>
            All Jobs
          </span>

          <strong>
            {jobs.length}
          </strong>

          <small>
            Total opportunities
          </small>
        </div>

        <div className="stat-card">
          <span>
            My Jobs
          </span>

          <strong>
            {recruiterJobs.length}
          </strong>

          <small>
            Company openings
          </small>
        </div>

        <div className="stat-card">
          <span>
            Applications
          </span>

          <strong>
            {applications.length}
          </strong>

          <small>
            Candidate applications
          </small>
        </div>

        <div className="stat-card">
          <span>
            Platform
          </span>

          <strong>
            Live
          </strong>

          <small>
            Public job portal
          </small>
        </div>
      </div>

      <section className="dashboard-section">
        <div className="dashboard-section-title">
          <div>
            <h2>
              My Jobs
            </h2>

            <p className="section-subtitle">
              {recruiterCompany
                ? `Openings from ${recruiterCompany}`
                : "Set your company profile first."}
            </p>
          </div>

          <button
            className="secondary-btn"
            onClick={
              loadJobs
            }
          >
            Refresh
          </button>
        </div>

        {!recruiterCompany ? (
          <div className="empty-dashboard">
            <div className="empty-icon">
              ▣
            </div>

            <h3>
              Create your company profile
            </h3>

            <p>
              Add your company name before managing jobs.
            </p>

            <button
              className="primary-btn dashboard-empty-btn"
              onClick={
                openCompanyProfile
              }
            >
              Company Profile
            </button>
          </div>
        ) : recruiterJobs.length === 0 ? (
          <div className="empty-dashboard">
            <div className="empty-icon">
              +
            </div>

            <h3>
              No jobs posted
            </h3>

            <p>
              Create your first opening.
            </p>

            <button
              className="primary-btn dashboard-empty-btn"
              onClick={
                openPostJob
              }
            >
              + Post a Job
            </button>
          </div>
        ) : (
          <div className="recruiter-job-list">
            {recruiterJobs.map(
              (job) => (
                <div
                  className="recruiter-job-row"
                  key={job.id}
                >
                  <div className="recruiter-job-info">
                    <div className="company-logo">
                      {(
                        job.company ||
                        "C"
                      ).charAt(0)}
                    </div>

                    <div>
                      <h3>
                        {job.title}
                      </h3>

                      <p>
                        {job.location} ·{" "}
                        {job.experience}
                      </p>
                    </div>
                  </div>

                  <div className="recruiter-job-actions">
                    <button
                      className="secondary-btn"
                      onClick={() =>
                        openEditJob(
                          job
                        )
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="danger-btn"
                      onClick={() =>
                        deleteJob(
                          job.id
                        )
                      }
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-title">
          <div>
            <h2>
              Candidate Applications
            </h2>

            <p className="section-subtitle">
              Applications received through the portal.
            </p>
          </div>

          <button
            className="secondary-btn"
            onClick={
              loadApplications
            }
          >
            Refresh
          </button>
        </div>

        {loadingApplications ? (
          <div className="loading-panel">
            Loading applications...
          </div>
        ) : applications.length === 0 ? (
          <div className="empty-dashboard compact">
            <h3>
              No applications yet
            </h3>

            <p>
              Candidate applications will appear here.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="applications-table">
              <thead>
                <tr>
                  <th>
                    Candidate
                  </th>

                  <th>
                    Email
                  </th>

                  <th>
                    Phone
                  </th>

                  <th>
                    Job
                  </th>

                  <th>
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {applications.map(
                  (application) => (
                    <tr
                      key={
                        application.id
                      }
                    >
                      <td>
                        {
                          application.fullName
                        }
                      </td>

                      <td>
                        {
                          application.email
                        }
                      </td>

                      <td>
                        {
                          application.phone
                        }
                      </td>

                      <td>
                        {getJobTitle(
                          application.jobId
                        )}
                      </td>

                      <td>
                        <span className="status-badge">
                          Applied
                        </span>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );

  /* =========================
     MAIN PORTAL
  ========================= */

  const renderPortal = () => (
    <>
      <header className="navbar">
        <div className="nav-content">
          <button
            className="menu-button"
            onClick={() =>
              setSidebarOpen(true)
            }
            aria-label="Open navigation"
          >
            ☰
          </button>

          <button
            className="logo"
            onClick={goHome}
          >
            Job<span>Portal</span>
          </button>

          <div className="navbar-spacer" />

          <span className="user-badge">
            {currentUser?.role ===
            "recruiter"
              ? "Recruiter"
              : "Job Seeker"}
          </span>

          <button
            className="login-btn"
            onClick={logout}
          >
            Sign Out
          </button>
        </div>
      </header>

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() =>
            setSidebarOpen(false)
          }
        >
          <aside
            className="sidebar"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="sidebar-header">
              <button
                className="logo"
                onClick={goHome}
              >
                Job<span>Portal</span>
              </button>

              <button
                className="sidebar-close"
                onClick={() =>
                  setSidebarOpen(false)
                }
              >
                ×
              </button>
            </div>

            <div className="sidebar-user">
              <div className="sidebar-avatar">
                {currentUser?.email
                  ?.charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <strong>
                  {currentUser?.role ===
                  "recruiter"
                    ? "Recruiter"
                    : "Job Seeker"}
                </strong>

                <span>
                  {currentUser?.email}
                </span>
              </div>
            </div>

            <div className="sidebar-menu">
              <div className="sidebar-label">
                NAVIGATION
              </div>

              <button
                className={
                  page === "home"
                    ? "active"
                    : ""
                }
                onClick={goHome}
              >
                <span>⌂</span>
                <span>
                  Browse Jobs
                </span>
              </button>

              {currentUser?.role ===
                "seeker" && (
                <>
                  <div className="sidebar-label">
                    MY WORKSPACE
                  </div>

                  <button
                    className={
                      page === "profile"
                        ? "active"
                        : ""
                    }
                    onClick={
                      openProfile
                    }
                  >
                    <span>
                      ◉
                    </span>

                    <span>
                      My Profile
                    </span>
                  </button>

                  <button
                    className={
                      page ===
                      "applications"
                        ? "active"
                        : ""
                    }
                    onClick={
                      openApplications
                    }
                  >
                    <span>
                      ▤
                    </span>

                    <span>
                      My Applications
                    </span>

                    <b>
                      {myApplications.length}
                    </b>
                  </button>

                  <button
                    className={
                      page === "saved"
                        ? "active"
                        : ""
                    }
                    onClick={
                      openSavedJobs
                    }
                  >
                    <span>
                      ★
                    </span>

                    <span>
                      Saved Jobs
                    </span>

                    <b>
                      {savedJobs.length}
                    </b>
                  </button>
                </>
              )}

              {currentUser?.role ===
                "recruiter" && (
                <>
                  <div className="sidebar-label">
                    RECRUITER
                  </div>

                  <button
                    className={
                      page === "company"
                        ? "active"
                        : ""
                    }
                    onClick={
                      openCompanyProfile
                    }
                  >
                    <span>
                      ▣
                    </span>

                    <span>
                      Company Profile
                    </span>
                  </button>

                  <button
                    className={
                      page ===
                      "recruiter"
                        ? "active"
                        : ""
                    }
                    onClick={
                      openRecruiterDashboard
                    }
                  >
                    <span>
                      ▥
                    </span>

                    <span>
                      Recruiter Dashboard
                    </span>
                  </button>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {page === "home" &&
        renderHome()}

      {page === "profile" &&
        renderProfile()}

      {page === "applications" &&
        renderApplications()}

      {page === "saved" &&
        renderSavedJobs()}

      {page === "company" &&
        renderCompanyProfile()}

      {page === "recruiter" &&
        renderRecruiter()}

      {renderJobModal()}

      {renderJobFormModal()}

      {toast && (
        <div className="toast">
          {toast}
        </div>
      )}

      <footer id="about">
        <div>
          <div className="footer-logo">
            Job<span>Portal</span>
          </div>

          <p>
            Connecting talent with opportunity.
          </p>
        </div>

        <div className="footer-right">
          <span>
            Full-stack Job Platform
          </span>

          <span>
            © 2026 JobPortal
          </span>
        </div>
      </footer>
    </>
  );

  /* =========================
     JOB MODAL
  ========================= */

  function renderJobModal() {
    if (!selectedJob) {
      return null;
    }

    return (
      <div
        className="modal-overlay"
        onClick={closeJob}
      >
        <div
          className="job-modal"
          onClick={(event) =>
            event.stopPropagation()
          }
        >
          <button
            className="close-btn"
            onClick={closeJob}
          >
            ×
          </button>

          {!showApplicationForm &&
            !applicationSubmitted && (
              <>
                <div className="modal-header">
                  <div className="company-logo large">
                    {(
                      selectedJob.company ||
                      "C"
                    ).charAt(0)}
                  </div>

                  <div>
                    <span className="category-badge">
                      {selectedJob.category}
                    </span>

                    <h2>
                      {selectedJob.title}
                    </h2>

                    <p>
                      {selectedJob.company}
                    </p>
                  </div>
                </div>

                <div className="modal-info">
                  <div>
                    <span>
                      Location
                    </span>

                    <strong>
                      {selectedJob.location}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Salary
                    </span>

                    <strong>
                      {selectedJob.salary}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Experience
                    </span>

                    <strong>
                      {selectedJob.experience}
                    </strong>
                  </div>
                </div>

                <div className="modal-description">
                  <h3>
                    Job Description
                  </h3>

                  <p>
                    {selectedJob.description}
                  </p>
                </div>

                <div className="modal-actions">
                  <button
                    className="secondary-btn"
                    onClick={() =>
                      toggleSavedJob(
                        selectedJob.id
                      )
                    }
                  >
                    {savedJobs.includes(
                      Number(
                        selectedJob.id
                      )
                    )
                      ? "★ Saved"
                      : "☆ Save Job"}
                  </button>

                  <button
                    className="secondary-btn"
                    onClick={() =>
                      copyJobLink(
                        selectedJob
                      )
                    }
                  >
                    Copy Link
                  </button>

                  <button
                    className="modal-apply-btn"
                    onClick={
                      startApplication
                    }
                  >
                    Apply Now
                  </button>
                </div>
              </>
            )}

          {showApplicationForm &&
            !applicationSubmitted && (
              <form
                className="application-form"
                onSubmit={
                  submitApplication
                }
              >
                <div className="form-title">
                  <div className="eyebrow">
                    APPLICATION
                  </div>

                  <h2>
                    Apply for{" "}
                    {selectedJob.title}
                  </h2>

                  <p>
                    {selectedJob.company}
                  </p>
                </div>

                <div className="form-group">
                  <label>
                    Full Name
                  </label>

                  <input
                    name="fullName"
                    value={
                      applicationForm.fullName
                    }
                    onChange={(event) =>
                      setApplicationForm({
                        ...applicationForm,
                        fullName:
                          event.target
                            .value,
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={
                      applicationForm.email
                    }
                    onChange={(event) =>
                      setApplicationForm({
                        ...applicationForm,
                        email:
                          event.target
                            .value,
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Phone
                  </label>

                  <input
                    name="phone"
                    value={
                      applicationForm.phone
                    }
                    onChange={(event) =>
                      setApplicationForm({
                        ...applicationForm,
                        phone:
                          event.target
                            .value,
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Why should we hire you?
                  </label>

                  <textarea
                    name="message"
                    value={
                      applicationForm.message
                    }
                    onChange={(event) =>
                      setApplicationForm({
                        ...applicationForm,
                        message:
                          event.target
                            .value,
                      })
                    }
                    required
                  />
                </div>

                <div className="form-buttons">
                  <button
                    type="button"
                    className="back-btn"
                    onClick={() =>
                      setShowApplicationForm(
                        false
                      )
                    }
                  >
                    Back
                  </button>

                  <button
                    className="submit-btn"
                    type="submit"
                  >
                    Submit Application
                  </button>
                </div>
              </form>
            )}

          {applicationSubmitted && (
            <div className="success-message">
              <div className="success-icon">
                ✓
              </div>

              <h2>
                Application Submitted
              </h2>

              <p>
                Your application for{" "}
                <strong>
                  {selectedJob.title}
                </strong>{" "}
                has been submitted successfully.
              </p>

              <button
                className="modal-apply-btn"
                onClick={() => {
                  closeJob();
                  openApplications();
                }}
              >
                View My Applications
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* =========================
     JOB FORM MODAL
  ========================= */

  function renderJobFormModal() {
    if (!showJobForm) {
      return null;
    }

    return (
      <div className="modal-overlay">
        <div className="job-modal">
          <button
            className="close-btn"
            onClick={() => {
              setShowJobForm(false);
              setEditingJob(null);
            }}
          >
            ×
          </button>

          <form
            className="application-form"
            onSubmit={saveJob}
          >
            <div className="form-title">
              <div className="eyebrow">
                RECRUITER
              </div>

              <h2>
                {editingJob
                  ? "Edit Job"
                  : "Post a Job"}
              </h2>

              <p>
                {editingJob
                  ? "Update this opportunity."
                  : "Create a new job opening."}
              </p>
            </div>

            <div className="profile-grid">
              <div className="form-group">
                <label>
                  Job Title
                </label>

                <input
                  name="title"
                  value={jobForm.title}
                  onChange={
                    handleJobChange
                  }
                  placeholder="Java Developer"
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  Company
                </label>

                <input
                  name="company"
                  value={jobForm.company}
                  onChange={
                    handleJobChange
                  }
                  placeholder="ABC Technologies"
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  Location
                </label>

                <input
                  name="location"
                  value={
                    jobForm.location
                  }
                  onChange={
                    handleJobChange
                  }
                  placeholder="Bangalore"
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  Salary
                </label>

                <input
                  name="salary"
                  value={
                    jobForm.salary
                  }
                  onChange={
                    handleJobChange
                  }
                  placeholder="₹6 LPA"
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  Experience
                </label>

                <input
                  name="experience"
                  value={
                    jobForm.experience
                  }
                  onChange={
                    handleJobChange
                  }
                  placeholder="0-2 Years"
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  Category
                </label>

                <input
                  name="category"
                  value={
                    jobForm.category
                  }
                  onChange={
                    handleJobChange
                  }
                  placeholder="Software Development"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                Description
              </label>

              <textarea
                name="description"
                value={
                  jobForm.description
                }
                onChange={
                  handleJobChange
                }
                placeholder="Describe the role..."
                required
              />
            </div>

            <button
              className="submit-btn"
              type="submit"
            >
              {editingJob
                ? "Save Changes"
                : "Publish Job"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  /* =========================
     AUTH SCREENS
  ========================= */

  if (!currentUser) {
    return (
      <div className="auth-app">
        <div className="auth-brand">
          Job<span>Portal</span>
        </div>

        <div className="auth-layout">
          <div className="auth-intro">
            <span className="hero-badge">
              CAREER PLATFORM
            </span>

            <h1>
              Your next opportunity
              starts here.
            </h1>

            <p>
              Discover jobs, build your profile
              and connect with companies.
            </p>

            <div className="auth-points">
              <span>
                ✓ Discover opportunities
              </span>

              <span>
                ✓ Build your professional profile
              </span>

              <span>
                ✓ Apply with confidence
              </span>
            </div>
          </div>

          <div className="auth-card">
            {authPage === "login" ? (
              <form
                className="auth-form"
                onSubmit={handleLogin}
              >
                <div className="auth-card-heading">
                  <div className="eyebrow">
                    WELCOME BACK
                  </div>

                  <h2>
                    Sign in to JobPortal
                  </h2>

                  <p>
                    Access your job portal account.
                  </p>
                </div>

                <div className="form-group">
                  <label>
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={
                      loginForm.email
                    }
                    onChange={(event) =>
                      setLoginForm({
                        ...loginForm,
                        email:
                          event.target
                            .value,
                      })
                    }
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Password
                  </label>

                  <input
                    type="password"
                    value={
                      loginForm.password
                    }
                    onChange={(event) =>
                      setLoginForm({
                        ...loginForm,
                        password:
                          event.target
                            .value,
                      })
                    }
                    placeholder="Enter your password"
                    required
                  />
                </div>

                <button
                  className="auth-submit"
                  type="submit"
                >
                  Sign In
                </button>

                <p className="auth-switch">
                  Don't have an account?
                  <button
                    type="button"
                    onClick={() =>
                      setAuthPage(
                        "register"
                      )
                    }
                  >
                    Create account
                  </button>
                </p>
              </form>
            ) : (
              <form
                className="auth-form"
                onSubmit={handleRegister}
              >
                <div className="auth-card-heading">
                  <div className="eyebrow">
                    GET STARTED
                  </div>

                  <h2>
                    Create your account
                  </h2>

                  <p>
                    Join JobPortal and start
                    exploring opportunities.
                  </p>
                </div>

                <div className="form-group">
                  <label>
                    Full Name
                  </label>

                  <input
                    value={
                      registerForm.fullName
                    }
                    onChange={(event) =>
                      setRegisterForm({
                        ...registerForm,
                        fullName:
                          event.target
                            .value,
                      })
                    }
                    placeholder="Your full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={
                      registerForm.email
                    }
                    onChange={(event) =>
                      setRegisterForm({
                        ...registerForm,
                        email:
                          event.target
                            .value,
                      })
                    }
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Password
                  </label>

                  <input
                    type="password"
                    value={
                      registerForm.password
                    }
                    onChange={(event) =>
                      setRegisterForm({
                        ...registerForm,
                        password:
                          event.target
                            .value,
                      })
                    }
                    placeholder="At least 6 characters"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Confirm Password
                  </label>

                  <input
                    type="password"
                    value={
                      registerForm.confirmPassword
                    }
                    onChange={(event) =>
                      setRegisterForm({
                        ...registerForm,
                        confirmPassword:
                          event.target
                            .value,
                      })
                    }
                    placeholder="Repeat your password"
                    required
                  />
                </div>

                <button
                  className="auth-submit"
                  type="submit"
                >
                  Create Account
                </button>

                <p className="auth-switch">
                  Already registered?
                  <button
                    type="button"
                    onClick={() =>
                      setAuthPage(
                        "login"
                      )
                    }
                  >
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>

        {toast && (
          <div className="toast">
            {toast}
          </div>
        )}
      </div>
    );
  }

  if (showRoleSelection) {
    return (
      <div className="role-app">
        <div className="role-brand">
          Job<span>Portal</span>
        </div>

        <div className="role-wrapper">
          <div className="role-intro">
            <div className="eyebrow">
              ACCOUNT READY
            </div>

            <h1>
              How will you use JobPortal?
            </h1>

            <p>
              Choose your workspace to continue.
            </p>
          </div>

          <div className="role-selection-grid">
            <button
              className="role-selection-card"
              onClick={() =>
                selectRole("seeker")
              }
            >
              <div className="role-selection-icon">
                👤
              </div>

              <h2>
                Job Seeker
              </h2>

              <p>
                Search jobs, build your
                profile, save opportunities
                and apply.
              </p>

              <span>
                Continue as Job Seeker →
              </span>
            </button>

            <button
              className="role-selection-card"
              onClick={() =>
                selectRole("recruiter")
              }
            >
              <div className="role-selection-icon">
                🏢
              </div>

              <h2>
                Recruiter
              </h2>

              <p>
                Publish job openings, manage
                jobs and review applications.
              </p>

              <span>
                Continue as Recruiter →
              </span>
            </button>
          </div>
        </div>

        {toast && (
          <div className="toast">
            {toast}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="app">
      {renderPortal()}
    </div>
  );
}

export default App;