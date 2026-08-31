import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = "https://job-portal-backend-pc0c.onrender.com";

const emptyProfile = {
  fullName: "",
  email: "",
  phone: "",
  education: "",
  skills: "",
  experience: "",
  about: "",
  company: "",
  companyDescription: "",
  companyWebsite: "",
};

const emptyJob = {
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

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [savedJobs, setSavedJobs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("saved_jobs")) || [];
    } catch {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("jobportal_user")) || null;
    } catch {
      return null;
    }
  });

  const [profile, setProfile] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("jobportal_profile")) || {
          ...emptyProfile,
        }
      );
    } catch {
      return { ...emptyProfile };
    }
  });

  const [showLogin, setShowLogin] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showCompanyProfile, setShowCompanyProfile] = useState(false);
  const [showMyApplications, setShowMyApplications] = useState(false);
  const [showRecruiterDashboard, setShowRecruiterDashboard] =
    useState(false);
  const [showPostJob, setShowPostJob] = useState(false);
  const [showSavedJobs, setShowSavedJobs] = useState(false);

  const [editingProfile, setEditingProfile] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  const [loginData, setLoginData] = useState({
    email: "",
    role: "seeker",
  });

  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  const [applicationForm, setApplicationForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });

  const [jobForm, setJobForm] = useState({ ...emptyJob });

  const [toast, setToast] = useState("");

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(""), 2500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message) => setToast(message);

  const loadJobs = async () => {
    setLoadingJobs(true);

    try {
      const response = await fetch(`${API}/jobs`);

      if (!response.ok) {
        throw new Error("Failed to load jobs");
      }

      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error(error);
      showToast("Could not load jobs.");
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
      setApplications(data);
    } catch (error) {
      console.error(error);
      showToast("Could not load applications.");
    } finally {
      setLoadingApplications(false);
    }
  };

  const sortedJobs = useMemo(() => {
    const result = jobs.filter((job) =>
      `${job.title} ${job.company} ${job.location} ${job.category}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );

    if (sortBy === "title") {
      return [...result].sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    if (sortBy === "company") {
      return [...result].sort((a, b) =>
        a.company.localeCompare(b.company)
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
          currentUser.email.toLowerCase()
      )
    : [];

  const recruiterCompany =
    profile.company || currentUser?.company || "";

  const recruiterJobs = recruiterCompany
    ? jobs.filter(
        (job) =>
          job.company?.toLowerCase() === recruiterCompany.toLowerCase()
      )
    : [];

  const toggleSavedJob = (jobId) => {
    const numericId = Number(jobId);

    const updated = savedJobs.includes(numericId)
      ? savedJobs.filter((id) => id !== numericId)
      : [...savedJobs, numericId];

    setSavedJobs(updated);
    localStorage.setItem("saved_jobs", JSON.stringify(updated));

    showToast(
      savedJobs.includes(numericId)
        ? "Removed from saved jobs"
        : "Job saved"
    );
  };

  const handleLogin = (e) => {
    e.preventDefault();

    if (!loginData.email.trim()) {
      showToast("Enter your email.");
      return;
    }

    const user = {
      email: loginData.email.trim(),
      role: loginData.role,
    };

    localStorage.setItem("jobportal_user", JSON.stringify(user));
    setCurrentUser(user);
    setShowLogin(false);

    if (user.role === "recruiter") {
      loadApplications();
      setShowRecruiterDashboard(true);
    }

    showToast("Signed in successfully");
  };

  const logout = () => {
    localStorage.removeItem("jobportal_user");
    setCurrentUser(null);

    setShowProfile(false);
    setShowCompanyProfile(false);
    setShowMyApplications(false);
    setShowRecruiterDashboard(false);
    setShowSavedJobs(false);

    showToast("Signed out");
  };

  const saveProfile = (e) => {
    e.preventDefault();

    const updatedProfile = {
      ...profile,
      email: currentUser?.email || profile.email,
    };

    localStorage.setItem(
      "jobportal_profile",
      JSON.stringify(updatedProfile)
    );

    setProfile(updatedProfile);
    setEditingProfile(false);
    showToast("Profile saved successfully");
  };

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const openProfile = () => {
    setShowProfile(true);
    setShowCompanyProfile(false);
    setShowMyApplications(false);
    setShowRecruiterDashboard(false);
    setShowSavedJobs(false);
    setEditingProfile(false);
  };

  const openCompanyProfile = () => {
    setShowCompanyProfile(true);
    setShowProfile(false);
    setShowMyApplications(false);
    setShowRecruiterDashboard(false);
    setShowSavedJobs(false);
    setEditingProfile(false);
  };

  const openApplications = () => {
    loadApplications();
    setShowMyApplications(true);
    setShowProfile(false);
    setShowCompanyProfile(false);
    setShowRecruiterDashboard(false);
    setShowSavedJobs(false);
  };

  const openRecruiterDashboard = () => {
    loadApplications();
    setShowRecruiterDashboard(true);
    setShowProfile(false);
    setShowCompanyProfile(false);
    setShowMyApplications(false);
    setShowSavedJobs(false);
  };

  const openSavedJobs = () => {
    setShowSavedJobs(true);
    setShowProfile(false);
    setShowCompanyProfile(false);
    setShowMyApplications(false);
    setShowRecruiterDashboard(false);
  };

  const goHome = () => {
    setShowProfile(false);
    setShowCompanyProfile(false);
    setShowMyApplications(false);
    setShowRecruiterDashboard(false);
    setShowSavedJobs(false);
    setShowPostJob(false);
    setEditingJob(null);
  };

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

  const startApplication = () => {
    if (!currentUser) {
      setShowLogin(true);
      return;
    }

    if (currentUser.role === "recruiter") {
      showToast("Recruiters cannot apply for jobs.");
      return;
    }

    if (!profile.fullName || !profile.education || !profile.skills) {
      showToast("Complete your profile before applying.");
      openProfile();
      setEditingProfile(true);
      return;
    }

    setApplicationForm({
      fullName: profile.fullName,
      email: currentUser.email,
      phone: profile.phone,
      message: "",
    });

    setShowApplicationForm(true);
  };

  const handleApplicationChange = (e) => {
    setApplicationForm({
      ...applicationForm,
      [e.target.name]: e.target.value,
    });
  };

  const submitApplication = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/applications`, {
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
      });

      if (!response.ok) {
        throw new Error("Application failed");
      }

      setApplicationSubmitted(true);
      await loadApplications();
    } catch (error) {
      console.error(error);
      showToast("Application could not be submitted.");
    }
  };

  const handleJobChange = (e) => {
    setJobForm({
      ...jobForm,
      [e.target.name]: e.target.value,
    });
  };

  const openPostJob = () => {
    setEditingJob(null);
    setJobForm({
      ...emptyJob,
      company: profile.company || "",
    });
    setShowPostJob(true);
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
    setShowPostJob(true);
  };

  const saveJob = async (e) => {
    e.preventDefault();

    const isEditing = Boolean(editingJob);

    try {
      const response = await fetch(
        isEditing
          ? `${API}/jobs/${editingJob.id}`
          : `${API}/jobs`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(jobForm),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to save job");
      }

      const savedJob = await response.json();

      setJobs((prev) =>
        isEditing
          ? prev.map((job) =>
              job.id === editingJob.id ? savedJob : job
            )
          : [...prev, savedJob]
      );

      setShowPostJob(false);
      setEditingJob(null);
      setJobForm({ ...emptyJob });

      showToast(
        isEditing
          ? "Job updated successfully"
          : "Job posted successfully"
      );
    } catch (error) {
      console.error(error);
      showToast("Could not save job.");
    }
  };

  const deleteJob = async (jobId) => {
    const confirmed = window.confirm(
      "Delete this job? This cannot be undone."
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/jobs/${jobId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete job");
      }

      setJobs((prev) => prev.filter((job) => job.id !== jobId));
      setSavedJobs((prev) => {
        const updated = prev.filter((id) => id !== Number(jobId));
        localStorage.setItem(
          "saved_jobs",
          JSON.stringify(updated)
        );
        return updated;
      });

      showToast("Job deleted successfully");
    } catch (error) {
      console.error(error);
      showToast("Could not delete job.");
    }
  };

  const shareJob = async (job) => {
    const url = `${window.location.origin}/?job=${job.id}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: job.title,
          text: `${job.title} at ${job.company}`,
          url,
        });
        return;
      }

      await navigator.clipboard.writeText(url);
      showToast("Job link copied");
    } catch (error) {
      console.error(error);
      showToast("Could not share job.");
    }
  };

  const copyJobLink = async (job) => {
    const url = `${window.location.origin}/?job=${job.id}`;

    try {
      await navigator.clipboard.writeText(url);
      showToast("Job link copied");
    } catch {
      showToast("Could not copy link.");
    }
  };

  const renderSkeletons = () => (
    <div className="jobs-container">
      {Array.from({ length: 6 }).map((_, index) => (
        <div className="job-card skeleton-card" key={index}>
          <div className="skeleton skeleton-logo" />
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line short" />
          <div className="skeleton skeleton-description" />
          <div className="skeleton skeleton-button" />
        </div>
      ))}
    </div>
  );

  return (
    <div className="app">
      <header className="navbar">
        <div className="nav-content">
          <button className="logo" onClick={goHome}>
            Job<span>Portal</span>
          </button>

          <nav>
            <button className="nav-link-button" onClick={goHome}>
              Jobs
            </button>

            {currentUser?.role === "seeker" && (
              <>
                <button
                  className="nav-link-button"
                  onClick={openProfile}
                >
                  My Profile
                </button>

                <button
                  className="nav-link-button"
                  onClick={openApplications}
                >
                  My Applications
                </button>

                <button
                  className="nav-link-button"
                  onClick={openSavedJobs}
                >
                  Saved Jobs
                </button>
              </>
            )}

            {currentUser?.role === "recruiter" && (
              <>
                <button
                  className="nav-link-button"
                  onClick={openCompanyProfile}
                >
                  Company Profile
                </button>

                <button
                  className="nav-link-button"
                  onClick={openRecruiterDashboard}
                >
                  Recruiter Dashboard
                </button>
              </>
            )}

            <a href="#about">About</a>
          </nav>

          {currentUser ? (
            <div className="user-area">
              <span className="user-badge">
                {currentUser.role === "recruiter"
                  ? "Recruiter"
                  : "Job Seeker"}
              </span>

              <button className="login-btn" onClick={logout}>
                Sign Out
              </button>
            </div>
          ) : (
            <button
              className="login-btn"
              onClick={() => setShowLogin(true)}
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {showProfile && currentUser?.role === "seeker" ? (
        <main className="dashboard-page">
          <div className="dashboard-header">
            <div>
              <div className="eyebrow">JOB SEEKER</div>
              <h1>My Profile</h1>
              <p>Build your professional profile.</p>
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
                  setEditingProfile((value) => !value)
                }
              >
                {editingProfile ? "Cancel Edit" : "Edit Profile"}
              </button>
            </div>
          </div>

          <div className="profile-card">
            {!editingProfile ? (
              <div className="profile-view">
                <div className="profile-avatar">
                  {profile.fullName
                    ? profile.fullName.charAt(0).toUpperCase()
                    : "U"}
                </div>

                <h2>
                  {profile.fullName || "Your Name"}
                </h2>

                <p className="profile-email">
                  {currentUser.email}
                </p>

                <div className="profile-details">
                  <div>
                    <span>Phone</span>
                    <strong>{profile.phone || "Not added"}</strong>
                  </div>

                  <div>
                    <span>Education</span>
                    <strong>
                      {profile.education || "Not added"}
                    </strong>
                  </div>

                  <div>
                    <span>Experience</span>
                    <strong>
                      {profile.experience || "Fresher"}
                    </strong>
                  </div>

                  <div>
                    <span>Skills</span>
                    <strong>
                      {profile.skills || "Not added"}
                    </strong>
                  </div>
                </div>

                <div className="profile-about">
                  <h3>About Me</h3>
                  <p>
                    {profile.about ||
                      "Add a short professional summary to your profile."}
                  </p>
                </div>
              </div>
            ) : (
              <form
                className="application-form"
                onSubmit={saveProfile}
              >
                <div className="form-title">
                  <h2>Edit Profile</h2>
                  <p>
                    Complete your profile to improve your job
                    applications.
                  </p>
                </div>

                <div className="profile-grid">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      name="fullName"
                      value={profile.fullName}
                      onChange={handleProfileChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email</label>
                    <input
                      value={currentUser.email}
                      disabled
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      name="phone"
                      value={profile.phone}
                      onChange={handleProfileChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>Education</label>
                    <input
                      name="education"
                      value={profile.education}
                      onChange={handleProfileChange}
                      placeholder="BE Computer Science"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Skills</label>
                  <textarea
                    name="skills"
                    value={profile.skills}
                    onChange={handleProfileChange}
                    placeholder="Java, Spring Boot, React, MySQL..."
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Experience</label>
                  <input
                    name="experience"
                    value={profile.experience}
                    onChange={handleProfileChange}
                    placeholder="Fresher / 1 year..."
                  />
                </div>

                <div className="form-group">
                  <label>About Me</label>
                  <textarea
                    name="about"
                    value={profile.about}
                    onChange={handleProfileChange}
                    placeholder="Tell recruiters about yourself..."
                  />
                </div>

                <button className="submit-btn" type="submit">
                  Save Profile
                </button>
              </form>
            )}
          </div>
        </main>
      ) : showCompanyProfile &&
        currentUser?.role === "recruiter" ? (
        <main className="dashboard-page">
          <div className="dashboard-header">
            <div>
              <div className="eyebrow">RECRUITER</div>
              <h1>Company Profile</h1>
              <p>Manage your company information.</p>
            </div>

            <button className="secondary-btn" onClick={goHome}>
              Browse Jobs
            </button>
          </div>

          <div className="profile-card">
            <form className="application-form" onSubmit={saveProfile}>
              <div className="company-profile-header">
                <div className="company-profile-icon">
                  {(profile.company || "C").charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2>
                    {profile.company || "Your Company"}
                  </h2>
                  <p>Recruiter company profile</p>
                </div>
              </div>

              <div className="form-group">
                <label>Company Name</label>
                <input
                  name="company"
                  value={profile.company}
                  onChange={handleProfileChange}
                  placeholder="Company name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Company Website</label>
                <input
                  name="companyWebsite"
                  value={profile.companyWebsite}
                  onChange={handleProfileChange}
                  placeholder="https://company.com"
                />
              </div>

              <div className="form-group">
                <label>Company Description</label>
                <textarea
                  name="companyDescription"
                  value={profile.companyDescription}
                  onChange={handleProfileChange}
                  placeholder="Tell candidates about your company..."
                />
              </div>

              <button className="submit-btn" type="submit">
                Save Company Profile
              </button>
            </form>
          </div>
        </main>
      ) : showSavedJobs &&
        currentUser?.role === "seeker" ? (
        <main className="dashboard-page">
          <div className="dashboard-header">
            <div>
              <div className="eyebrow">JOB SEEKER</div>
              <h1>Saved Jobs</h1>
              <p>Your bookmarked opportunities.</p>
            </div>

            <button className="secondary-btn" onClick={goHome}>
              Browse Jobs
            </button>
          </div>

          {savedJobObjects.length === 0 ? (
            <div className="empty-dashboard">
              <h3>No saved jobs</h3>
              <p>Bookmark jobs you want to come back to.</p>
            </div>
          ) : (
            <div className="jobs-container">
              {savedJobObjects.map((job) => (
                <article className="job-card" key={job.id}>
                  <div className="card-header">
                    <div className="company-logo">
                      {job.company?.charAt(0)}
                    </div>

                    <span className="category-badge">
                      {job.category}
                    </span>
                  </div>

                  <h3>{job.title}</h3>
                  <p className="company-name">{job.company}</p>

                  <div className="job-info">
                    <div>
                      <span>Location</span>
                      <strong>{job.location}</strong>
                    </div>
                    <div>
                      <span>Salary</span>
                      <strong>{job.salary}</strong>
                    </div>
                    <div>
                      <span>Experience</span>
                      <strong>{job.experience}</strong>
                    </div>
                  </div>

                  <div className="card-actions">
                    <button
                      className="apply-btn"
                      onClick={() => openJob(job)}
                    >
                      View Details →
                    </button>

                    <button
                      className="icon-btn saved"
                      onClick={() => toggleSavedJob(job.id)}
                      title="Remove saved job"
                    >
                      ★
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      ) : showMyApplications &&
        currentUser?.role === "seeker" ? (
        <main className="dashboard-page">
          <div className="dashboard-header">
            <div>
              <div className="eyebrow">JOB SEEKER</div>
              <h1>My Applications</h1>
              <p>Track the jobs you have applied for.</p>
            </div>

            <button className="secondary-btn" onClick={goHome}>
              Browse Jobs
            </button>
          </div>

          {loadingApplications ? (
            <div className="loading-panel">
              Loading applications...
            </div>
          ) : myApplications.length === 0 ? (
            <div className="empty-dashboard">
              <h3>No applications yet</h3>
              <p>Your submitted applications will appear here.</p>
            </div>
          ) : (
            <div className="application-list">
              {myApplications.map((application) => (
                <div
                  className="application-card"
                  key={application.id}
                >
                  <div>
                    <span className="status-badge">
                      Applied
                    </span>
                    <h3>
                      {getJobTitle(jobs, application.jobId)}
                    </h3>
                    <p>{application.fullName}</p>
                  </div>

                  <div className="application-meta">
                    <span>{application.email}</span>
                    <span>{application.phone}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      ) : showRecruiterDashboard &&
        currentUser?.role === "recruiter" ? (
        <main className="dashboard-page">
          <div className="dashboard-header">
            <div>
              <div className="eyebrow">RECRUITER</div>
              <h1>Recruiter Dashboard</h1>
              <p>Manage your jobs and review candidates.</p>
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
                onClick={openPostJob}
              >
                + Post a Job
              </button>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <span>All Jobs</span>
              <strong>{jobs.length}</strong>
            </div>

            <div className="stat-card">
              <span>My Jobs</span>
              <strong>{recruiterJobs.length}</strong>
            </div>

            <div className="stat-card">
              <span>Applications</span>
              <strong>{applications.length}</strong>
            </div>

            <div className="stat-card">
              <span>Saved Jobs</span>
              <strong>{savedJobs.length}</strong>
            </div>
          </div>

          <section className="dashboard-section">
            <div className="dashboard-section-title">
              <div>
                <h2>My Jobs</h2>
                <p className="section-subtitle">
                  {recruiterCompany
                    ? `Jobs posted by ${recruiterCompany}`
                    : "Set your company profile to manage your jobs."}
                </p>
              </div>

              <button
                className="secondary-btn"
                onClick={loadJobs}
              >
                Refresh
              </button>
            </div>

            {!recruiterCompany ? (
              <div className="empty-dashboard">
                <h3>Set up your company first</h3>
                <p>
                  Add your company name in Company Profile before
                  posting jobs.
                </p>

                <button
                  className="primary-btn dashboard-empty-btn"
                  onClick={openCompanyProfile}
                >
                  Company Profile
                </button>
              </div>
            ) : recruiterJobs.length === 0 ? (
              <div className="empty-dashboard">
                <h3>No jobs posted yet</h3>
                <p>Create your first job opening.</p>

                <button
                  className="primary-btn dashboard-empty-btn"
                  onClick={openPostJob}
                >
                  + Post a Job
                </button>
              </div>
            ) : (
              <div className="recruiter-job-list">
                {recruiterJobs.map((job) => (
                  <div className="recruiter-job-row" key={job.id}>
                    <div className="recruiter-job-info">
                      <div className="company-logo">
                        {job.company?.charAt(0)}
                      </div>

                      <div>
                        <h3>{job.title}</h3>
                        <p>
                          {job.location} · {job.experience}
                        </p>
                      </div>
                    </div>

                    <div className="recruiter-job-actions">
                      <button
                        className="secondary-btn"
                        onClick={() => openEditJob(job)}
                      >
                        Edit
                      </button>

                      <button
                        className="danger-btn"
                        onClick={() => deleteJob(job.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="dashboard-section recruiter-applications">
            <div className="dashboard-section-title">
              <div>
                <h2>Applications</h2>
                <p className="section-subtitle">
                  Candidates who applied to your portal.
                </p>
              </div>

              <button
                className="secondary-btn"
                onClick={loadApplications}
              >
                Refresh
              </button>
            </div>

            {loadingApplications ? (
              <div className="loading-panel">
                Loading applications...
              </div>
            ) : applications.length === 0 ? (
              <div className="empty-dashboard">
                <h3>No applications yet</h3>
                <p>Candidate applications will appear here.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="applications-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Job</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {applications.map((application) => (
                      <tr key={application.id}>
                        <td>{application.fullName}</td>
                        <td>{application.email}</td>
                        <td>{application.phone}</td>
                        <td>
                          {getJobTitle(jobs, application.jobId)}
                        </td>
                        <td>
                          <span className="status-badge">
                            Applied
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      ) : (
        <>
          <section className="hero-section">
            <div className="hero-content">
              <div className="eyebrow">CAREER OPPORTUNITIES</div>

              <h1>Find your next opportunity.</h1>

              <p>
                Explore jobs from leading companies and take the
                next step in your career.
              </p>

              <div className="search-box">
                <input
                  type="text"
                  placeholder="Job title, company, category or location"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <button>Search Jobs</button>
              </div>
            </div>
          </section>

          <main id="jobs">
            <div className="section-heading">
              <div>
                <div className="eyebrow">AVAILABLE POSITIONS</div>
                <h2>Latest Job Openings</h2>
              </div>

              <div className="job-toolbar">
                <div className="results">
                  {loadingJobs
                    ? "Loading jobs..."
                    : `${sortedJobs.length} jobs available`}
                </div>

                <select
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="title">Sort: Job Title</option>
                  <option value="company">Sort: Company</option>
                </select>
              </div>
            </div>

            {loadingJobs ? (
              renderSkeletons()
            ) : sortedJobs.length === 0 ? (
              <div className="no-jobs">
                <h3>No jobs found</h3>
                <p>Try a different search term.</p>
              </div>
            ) : (
              <div className="jobs-container">
                {sortedJobs.map((job) => (
                  <article className="job-card" key={job.id}>
                    <div className="card-header">
                      <div className="company-logo">
                        {job.company?.charAt(0)}
                      </div>

                      <div className="card-badges">
                        <span className="category-badge">
                          {job.category}
                        </span>

                        <button
                          className={
                            savedJobs.includes(Number(job.id))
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
                        <strong>{job.location}</strong>
                      </div>

                      <div>
                        <span>Salary</span>
                        <strong>{job.salary}</strong>
                      </div>

                      <div>
                        <span>Experience</span>
                        <strong>{job.experience}</strong>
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
                        View Details <span>→</span>
                      </button>

                      <button
                        className="icon-btn"
                        onClick={() => shareJob(job)}
                        title="Share job"
                      >
                        ↗
                      </button>

                      <button
                        className="icon-btn"
                        onClick={() => copyJobLink(job)}
                        title="Copy job link"
                      >
                        🔗
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </main>
        </>
      )}

      {/* JOB DETAILS */}
      {selectedJob && (
        <div className="modal-overlay" onClick={closeJob}>
          <div
            className="job-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close-btn" onClick={closeJob}>
              ×
            </button>

            {!showApplicationForm && !applicationSubmitted && (
              <>
                <div className="modal-header">
                  <div className="company-logo large">
                    {selectedJob.company?.charAt(0)}
                  </div>

                  <div>
                    <span className="category-badge">
                      {selectedJob.category}
                    </span>

                    <h2>{selectedJob.title}</h2>
                    <p>{selectedJob.company}</p>
                  </div>
                </div>

                <div className="modal-info">
                  <div>
                    <span>Location</span>
                    <strong>{selectedJob.location}</strong>
                  </div>

                  <div>
                    <span>Salary</span>
                    <strong>{selectedJob.salary}</strong>
                  </div>

                  <div>
                    <span>Experience</span>
                    <strong>{selectedJob.experience}</strong>
                  </div>
                </div>

                <div className="modal-description">
                  <h3>Job Description</h3>
                  <p>{selectedJob.description}</p>
                </div>

                <div className="modal-actions">
                  <button
                    className={
                      savedJobs.includes(Number(selectedJob.id))
                        ? "secondary-btn saved-main"
                        : "secondary-btn"
                    }
                    onClick={() =>
                      toggleSavedJob(selectedJob.id)
                    }
                  >
                    {savedJobs.includes(Number(selectedJob.id))
                      ? "★ Saved"
                      : "☆ Save Job"}
                  </button>

                  <button
                    className="secondary-btn"
                    onClick={() => copyJobLink(selectedJob)}
                  >
                    Copy Link
                  </button>

                  <button
                    className="modal-apply-btn"
                    onClick={startApplication}
                  >
                    Apply Now
                  </button>
                </div>
              </>
            )}

            {showApplicationForm && !applicationSubmitted && (
              <form
                className="application-form"
                onSubmit={submitApplication}
              >
                <div className="form-title">
                  <h2>
                    Apply for {selectedJob.title}
                  </h2>
                  <p>{selectedJob.company}</p>
                </div>

                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    name="fullName"
                    value={applicationForm.fullName}
                    onChange={handleApplicationChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={applicationForm.email}
                    onChange={handleApplicationChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone</label>
                  <input
                    name="phone"
                    value={applicationForm.phone}
                    onChange={handleApplicationChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Why should we hire you?</label>
                  <textarea
                    name="message"
                    value={applicationForm.message}
                    onChange={handleApplicationChange}
                    required
                  />
                </div>

                <div className="form-buttons">
                  <button
                    type="button"
                    className="back-btn"
                    onClick={() =>
                      setShowApplicationForm(false)
                    }
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    className="submit-btn"
                  >
                    Submit Application
                  </button>
                </div>
              </form>
            )}

            {applicationSubmitted && (
              <div className="success-message">
                <div className="success-icon">✓</div>
                <h2>Application Submitted</h2>

                <p>
                  Your application for{" "}
                  <strong>{selectedJob.title}</strong> was submitted
                  successfully.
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
      )}

      {/* LOGIN */}
      {showLogin && (
        <div
          className="modal-overlay"
          onClick={() => setShowLogin(false)}
        >
          <div
            className="login-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-btn"
              onClick={() => setShowLogin(false)}
            >
              ×
            </button>

            <div className="form-title">
              <div className="eyebrow">JOB PORTAL</div>
              <h2>Sign In</h2>
              <p>Select how you want to use JobPortal.</p>
            </div>

            <form
              className="application-form"
              onSubmit={handleLogin}
            >
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={loginData.email}
                  onChange={(e) =>
                    setLoginData({
                      ...loginData,
                      email: e.target.value,
                    })
                  }
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="role-options">
                <label className="role-option">
                  <input
                    type="radio"
                    name="role"
                    value="seeker"
                    checked={loginData.role === "seeker"}
                    onChange={(e) =>
                      setLoginData({
                        ...loginData,
                        role: e.target.value,
                      })
                    }
                  />
                  <span>Job Seeker</span>
                  <small>
                    Browse, save and apply for jobs
                  </small>
                </label>

                <label className="role-option">
                  <input
                    type="radio"
                    name="role"
                    value="recruiter"
                    checked={loginData.role === "recruiter"}
                    onChange={(e) =>
                      setLoginData({
                        ...loginData,
                        role: e.target.value,
                      })
                    }
                  />
                  <span>Recruiter</span>
                  <small>
                    Post and manage job openings
                  </small>
                </label>
              </div>

              <button
                className="submit-btn"
                type="submit"
              >
                Continue
              </button>
            </form>
          </div>
        </div>
      )}

      {/* POST / EDIT JOB */}
      {showPostJob && (
        <div className="modal-overlay">
          <div className="job-modal">
            <button
              className="close-btn"
              onClick={() => {
                setShowPostJob(false);
                setEditingJob(null);
              }}
            >
              ×
            </button>

            <form className="application-form" onSubmit={saveJob}>
              <div className="form-title">
                <h2>
                  {editingJob ? "Edit Job" : "Post a Job"}
                </h2>
                <p>
                  {editingJob
                    ? "Update the job opening."
                    : "Create a new job opening."}
                </p>
              </div>

              {[
                ["title", "Job Title", "Java Developer"],
                ["company", "Company", "ABC Technologies"],
                ["location", "Location", "Bangalore"],
                ["salary", "Salary", "₹6 LPA"],
                ["experience", "Experience", "0-2 Years"],
                [
                  "category",
                  "Category",
                  "Software Development",
                ],
              ].map(([name, label, placeholder]) => (
                <div className="form-group" key={name}>
                  <label>{label}</label>
                  <input
                    name={name}
                    value={jobForm[name]}
                    onChange={handleJobChange}
                    placeholder={placeholder}
                    required
                  />
                </div>
              ))}

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={jobForm.description}
                  onChange={handleJobChange}
                  placeholder="Describe the role..."
                  required
                />
              </div>

              <button
                className="submit-btn"
                type="submit"
              >
                {editingJob ? "Save Changes" : "Publish Job"}
              </button>
            </form>
          </div>
        </div>
      )}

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

        <p>© 2026 JobPortal</p>
      </footer>
    </div>
  );
}

function getJobTitle(jobs, jobId) {
  const job = jobs.find(
    (item) => Number(item.id) === Number(jobId)
  );
  return job ? job.title : "Job";
}

export default App;