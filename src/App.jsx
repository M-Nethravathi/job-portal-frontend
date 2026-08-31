import { useEffect, useState } from "react";
import "./App.css";

const API = "https://job-portal-backend-pc0c.onrender.com";

function App() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("jobportal_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("jobportal_profile");
    return saved
      ? JSON.parse(saved)
      : {
          fullName: "",
          email: "",
          phone: "",
          education: "",
          skills: "",
          experience: "",
          about: "",
        };
  });

  const [showLogin, setShowLogin] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showMyApplications, setShowMyApplications] = useState(false);
  const [showRecruiterDashboard, setShowRecruiterDashboard] = useState(false);
  const [showPostJob, setShowPostJob] = useState(false);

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

  const [jobForm, setJobForm] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    experience: "",
    category: "",
    description: "",
  });

  useEffect(() => {
    fetch(`${API}/jobs`)
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load jobs");
        return response.json();
      })
      .then((data) => setJobs(data))
      .catch((error) => console.error(error));
  }, []);

  const loadApplications = async () => {
    try {
      const response = await fetch(`${API}/applications`);

      if (!response.ok) {
        throw new Error("Failed to load applications");
      }

      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error(error);
      alert("Could not load applications.");
    }
  };

  const filteredJobs = jobs.filter((job) =>
    `${job.title} ${job.company} ${job.location} ${job.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleLogin = (e) => {
    e.preventDefault();

    if (!loginData.email.trim()) {
      alert("Enter your email.");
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
  };

  const logout = () => {
    localStorage.removeItem("jobportal_user");
    setCurrentUser(null);
    setShowMyApplications(false);
    setShowRecruiterDashboard(false);
    setShowProfile(false);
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
    setShowProfile(false);

    alert("Profile saved successfully.");
  };

  const handleApplicationChange = (e) => {
    setApplicationForm({
      ...applicationForm,
      [e.target.name]: e.target.value,
    });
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
      alert("Recruiters cannot apply for jobs.");
      return;
    }

    if (!profile.fullName || !profile.education || !profile.skills) {
      alert(
        "Please complete your profile with Name, Education and Skills before applying."
      );
      setShowProfile(true);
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
      alert("Application could not be submitted.");
    }
  };

  const handleJobChange = (e) => {
    setJobForm({
      ...jobForm,
      [e.target.name]: e.target.value,
    });
  };

  const postJob = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(jobForm),
      });

      if (!response.ok) {
        throw new Error("Failed to post job");
      }

      const newJob = await response.json();

      setJobs((prev) => [...prev, newJob]);

      setJobForm({
        title: "",
        company: "",
        location: "",
        salary: "",
        experience: "",
        category: "",
        description: "",
      });

      setShowPostJob(false);
      alert("Job posted successfully.");
    } catch (error) {
      console.error(error);
      alert("Could not post job.");
    }
  };

  const myApplications = currentUser
    ? applications.filter(
        (application) =>
          application.email?.toLowerCase() === currentUser.email.toLowerCase()
      )
    : [];

  const getJobTitle = (jobId) => {
    const job = jobs.find((item) => Number(item.id) === Number(jobId));
    return job ? job.title : "Job";
  };

  const goHome = () => {
    setShowProfile(false);
    setShowMyApplications(false);
    setShowRecruiterDashboard(false);
    setShowPostJob(false);
  };

  return (
    <div className="app">
      {/* NAVBAR */}
      <header className="navbar">
        <div className="nav-content">
          <div className="logo" onClick={goHome}>
            Job<span>Portal</span>
          </div>

          <nav>
            <button className="nav-link-button" onClick={goHome}>
              Jobs
            </button>

            <a href="#about">About</a>

            {currentUser?.role === "seeker" && (
              <>
                <button
                  className="nav-link-button"
                  onClick={() => {
                    setShowProfile(true);
                    setShowMyApplications(false);
                    setShowRecruiterDashboard(false);
                  }}
                >
                  My Profile
                </button>

                <button
                  className="nav-link-button"
                  onClick={() => {
                    loadApplications();
                    setShowMyApplications(true);
                    setShowProfile(false);
                    setShowRecruiterDashboard(false);
                  }}
                >
                  My Applications
                </button>
              </>
            )}

            {currentUser?.role === "recruiter" && (
              <button
                className="nav-link-button"
                onClick={() => {
                  loadApplications();
                  setShowRecruiterDashboard(true);
                  setShowProfile(false);
                  setShowMyApplications(false);
                }}
              >
                Recruiter Dashboard
              </button>
            )}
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

      {/* PROFILE */}
      {showProfile && currentUser?.role === "seeker" ? (
        <main className="dashboard-page">
          <div className="dashboard-header">
            <div>
              <div className="eyebrow">JOB SEEKER</div>
              <h1>My Profile</h1>
              <p>Complete your profile before applying for jobs.</p>
            </div>

            <button className="secondary-btn" onClick={goHome}>
              Browse Jobs
            </button>
          </div>

          <div className="profile-card">
            <form className="application-form" onSubmit={saveProfile}>
              <div className="form-title">
                <h2>Professional Profile</h2>
                <p>
                  Your profile details will be used while applying for jobs.
                </p>
              </div>

              <div className="profile-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    name="fullName"
                    value={profile.fullName}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        fullName: e.target.value,
                      })
                    }
                    placeholder="Your full name"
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
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        phone: e.target.value,
                      })
                    }
                    placeholder="Phone number"
                  />
                </div>

                <div className="form-group">
                  <label>Education</label>
                  <input
                    name="education"
                    value={profile.education}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        education: e.target.value,
                      })
                    }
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
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      skills: e.target.value,
                    })
                  }
                  placeholder="Java, Spring Boot, React, MySQL..."
                  required
                />
              </div>

              <div className="form-group">
                <label>Experience</label>
                <input
                  name="experience"
                  value={profile.experience}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      experience: e.target.value,
                    })
                  }
                  placeholder="Fresher / 1 year / 2 years..."
                />
              </div>

              <div className="form-group">
                <label>About Me</label>
                <textarea
                  name="about"
                  value={profile.about}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      about: e.target.value,
                    })
                  }
                  placeholder="Tell recruiters about yourself..."
                />
              </div>

              <button className="submit-btn" type="submit">
                Save Profile
              </button>
            </form>
          </div>
        </main>
      ) : showMyApplications && currentUser?.role === "seeker" ? (
        /* MY APPLICATIONS */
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

          {myApplications.length === 0 ? (
            <div className="empty-dashboard">
              <h3>No applications yet</h3>
              <p>Your applications will appear here.</p>
            </div>
          ) : (
            <div className="application-list">
              {myApplications.map((application) => (
                <div className="application-card" key={application.id}>
                  <div>
                    <span className="status-badge">Applied</span>

                    <h3>{getJobTitle(application.jobId)}</h3>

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
        /* RECRUITER */
        <main className="dashboard-page">
          <div className="dashboard-header">
            <div>
              <div className="eyebrow">RECRUITER</div>
              <h1>Recruiter Dashboard</h1>
              <p>Manage jobs and review candidates.</p>
            </div>

            <div className="dashboard-actions">
              <button className="secondary-btn" onClick={goHome}>
                Browse Jobs
              </button>

              <button
                className="primary-btn"
                onClick={() => setShowPostJob(true)}
              >
                + Post a Job
              </button>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <span>Total Jobs</span>
              <strong>{jobs.length}</strong>
            </div>

            <div className="stat-card">
              <span>Total Applications</span>
              <strong>{applications.length}</strong>
            </div>

            <div className="stat-card">
              <span>Role</span>
              <strong>Recruiter</strong>
            </div>
          </div>

          <section className="dashboard-section">
            <div className="dashboard-section-title">
              <h2>Applications</h2>

              <button
                className="secondary-btn"
                onClick={loadApplications}
              >
                Refresh
              </button>
            </div>

            {applications.length === 0 ? (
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
                        <td>{getJobTitle(application.jobId)}</td>
                        <td>
                          <span className="status-badge">Applied</span>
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
        /* HOME */
        <>
          <section className="hero-section">
            <div className="hero-content">
              <div className="eyebrow">CAREER OPPORTUNITIES</div>

              <h1>Find your next opportunity.</h1>

              <p>
                Explore jobs from leading companies and take the next step
                in your career.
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

              <div className="results">
                {filteredJobs.length} jobs available
              </div>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="no-jobs">
                <h3>No jobs found</h3>
                <p>Try a different search term.</p>
              </div>
            ) : (
              <div className="jobs-container">
                {filteredJobs.map((job) => (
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

                    <p className="description">
                      {job.description}
                    </p>

                    <button
                      className="apply-btn"
                      onClick={() => openJob(job)}
                    >
                      View Details <span>→</span>
                    </button>
                  </article>
                ))}
              </div>
            )}
          </main>
        </>
      )}

      {/* JOB MODAL */}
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

                <button
                  className="modal-apply-btn"
                  onClick={startApplication}
                >
                  Apply for this position
                </button>
              </>
            )}

            {showApplicationForm && !applicationSubmitted && (
              <form
                className="application-form"
                onSubmit={submitApplication}
              >
                <div className="form-title">
                  <h2>Apply for {selectedJob.title}</h2>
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
                    onClick={() => setShowApplicationForm(false)}
                  >
                    Back
                  </button>

                  <button type="submit" className="submit-btn">
                    Submit Application
                  </button>
                </div>
              </form>
            )}

            {applicationSubmitted && (
              <div className="success-message">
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
                    loadApplications();
                    setShowMyApplications(true);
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
              <p>Select your role to continue.</p>
            </div>

            <form className="application-form" onSubmit={handleLogin}>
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
                  <small>Browse jobs and apply</small>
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
                  <small>Post jobs and view applicants</small>
                </label>
              </div>

              <button className="submit-btn" type="submit">
                Continue
              </button>
            </form>
          </div>
        </div>
      )}

      {/* POST JOB */}
      {showPostJob && (
        <div className="modal-overlay">
          <div className="job-modal">
            <button
              className="close-btn"
              onClick={() => setShowPostJob(false)}
            >
              ×
            </button>

            <form className="application-form" onSubmit={postJob}>
              <div className="form-title">
                <h2>Post a Job</h2>
                <p>Create a new job opening.</p>
              </div>

              <div className="form-group">
                <label>Job Title</label>
                <input
                  name="title"
                  value={jobForm.title}
                  onChange={handleJobChange}
                  placeholder="Java Developer"
                  required
                />
              </div>

              <div className="form-group">
                <label>Company</label>
                <input
                  name="company"
                  value={jobForm.company}
                  onChange={handleJobChange}
                  placeholder="ABC Technologies"
                  required
                />
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  name="location"
                  value={jobForm.location}
                  onChange={handleJobChange}
                  placeholder="Bangalore"
                  required
                />
              </div>

              <div className="form-group">
                <label>Salary</label>
                <input
                  name="salary"
                  value={jobForm.salary}
                  onChange={handleJobChange}
                  placeholder="₹6 LPA"
                  required
                />
              </div>

              <div className="form-group">
                <label>Experience</label>
                <input
                  name="experience"
                  value={jobForm.experience}
                  onChange={handleJobChange}
                  placeholder="0-2 Years"
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <input
                  name="category"
                  value={jobForm.category}
                  onChange={handleJobChange}
                  placeholder="Software Development"
                  required
                />
              </div>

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

              <button className="submit-btn" type="submit">
                Publish Job
              </button>
            </form>
          </div>
        </div>
      )}

      <footer id="about">
        <div>
          <div className="footer-logo">
            Job<span>Portal</span>
          </div>
          <p>Connecting talent with opportunity.</p>
        </div>

        <p>© 2026 JobPortal</p>
      </footer>
    </div>
  );
}

export default App;