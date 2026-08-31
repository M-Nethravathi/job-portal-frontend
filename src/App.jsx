import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });

  useEffect(() => {
    fetch("https://job-portal-backend-pc0c.onrender.com/jobs")
      .then((response) => response.json())
      .then((data) => setJobs(data))
      .catch((error) => console.error("Error fetching jobs:", error));
  }, []);

  const filteredJobs = jobs.filter((job) =>
    `${job.title} ${job.company} ${job.location} ${job.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const closeModal = () => {
    setSelectedJob(null);
    setShowApplicationForm(false);
    setApplicationSubmitted(false);

    setFormData({
      fullName: "",
      email: "",
      phone: "",
      message: "",
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleApplication = async (e) => {
    e.preventDefault();

    const application = {
      jobId: selectedJob.id,
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      message: formData.message,
    };

    try {
      const response = await fetch(
        "https://job-portal-backend-pc0c.onrender.com/applications",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(application),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to submit application");
      }

      setApplicationSubmitted(true);

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        message: "",
      });
    } catch (error) {
      console.error("Error submitting application:", error);
      alert("Application could not be submitted. Please try again.");
    }
  };

  return (
    <div className="app">
      <header className="navbar">
        <div className="nav-content">
          <div className="logo">
            Job<span>Portal</span>
          </div>

          <nav>
            <a href="#jobs">Jobs</a>
            <a href="#about">About</a>
          </nav>

          <button className="login-btn">Sign In</button>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-content">
          <div className="eyebrow">CAREER OPPORTUNITIES</div>

          <h1>Find your next opportunity.</h1>

          <p>
            Explore jobs from leading companies and take the next step in your
            career.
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
                    {job.company.charAt(0)}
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

                <p className="description">{job.description}</p>

                <button
                  className="apply-btn"
                  onClick={() => {
                    setSelectedJob(job);
                    setShowApplicationForm(false);
                    setApplicationSubmitted(false);
                  }}
                >
                  View Details <span>→</span>
                </button>
              </article>
            ))}
          </div>
        )}
      </main>

      {selectedJob && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="job-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close-btn" onClick={closeModal}>
              ×
            </button>

            {!showApplicationForm && !applicationSubmitted && (
              <>
                <div className="modal-header">
                  <div className="company-logo large">
                    {selectedJob.company.charAt(0)}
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
                  onClick={() => setShowApplicationForm(true)}
                >
                  Apply for this position
                </button>
              </>
            )}

            {showApplicationForm && !applicationSubmitted && (
              <form
                className="application-form"
                onSubmit={handleApplication}
              >
                <div className="form-title">
                  <h2>Apply for {selectedJob.title}</h2>
                  <p>{selectedJob.company}</p>
                </div>

                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Why should we hire you?</label>
                  <textarea
                    name="message"
                    placeholder="Tell us briefly about yourself..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                  ></textarea>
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
                  <strong>{selectedJob.title}</strong> has been submitted
                  successfully.
                </p>

                <button
                  className="modal-apply-btn"
                  onClick={closeModal}
                >
                  Back to Jobs
                </button>
              </div>
            )}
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