import { useState } from "react";
import axios from "axios";

function App() {
  const [jobs, setJobs] = useState([]);
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [resume, setResume] = useState(null);
  const [emailPreview, setEmailPreview] = useState("");

  const fetchJobs = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/fetch-jobs");
      setJobs(res.data.jobs);
    } catch (err) {
      console.log(err);
      alert("Backend not running or API error");
    }
  };

  const uploadResume = async () => {
    if (!resume) {
      alert("Please select resume first");
      return;
    }

    const formData = new FormData();
    formData.append("resume", resume);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/upload-resume",
        formData
      );

      alert(res.data.message);
    } catch (err) {
      console.log(err);
      alert("Resume upload failed");
    }
  };

  const applyJob = async (jobId) => {
    if (!candidateName || !candidateEmail) {
      alert("Please enter candidate name and email first");
      return;
    }

    try {
      const res = await axios.post(`http://localhost:5000/api/apply/${jobId}`, {
        candidateName,
        candidateEmail,
        resumeName: resume ? resume.name : "No resume selected",
      });

      alert(res.data.message);

      setJobs((prevJobs) =>
        prevJobs.map((job) =>
          job.id === jobId ? { ...job, status: "Applied" } : job
        )
      );
    } catch (err) {
      console.log(err);
      alert("Apply job failed");
    }
  };

  const sendEmailDemo = async (job) => {
    if (!candidateName) {
      alert("Please enter candidate name first");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/api/send-email", {
        recruiterEmail: job.recruiterEmail,
        candidateName,
        jobTitle: job.title,
      });

      setEmailPreview(res.data.emailBody);
      alert(res.data.message);
    } catch (err) {
      console.log(err);
      alert("Email demo failed");
    }
  };

  return (
    <div style={{ padding: "25px", textAlign: "center" }}>
      <h1>API 4 - Job Application Automation</h1>

      <p>
        Candidate Registration | Resume Upload | Job Fetching | Auto Apply |
        Email Demo
      </p>

      <hr />

      <h2>Candidate Details</h2>

      <input
        type="text"
        placeholder="Candidate Name"
        value={candidateName}
        onChange={(e) => setCandidateName(e.target.value)}
        style={{ padding: "8px", width: "250px" }}
      />

      <br />
      <br />

      <input
        type="email"
        placeholder="Candidate Email"
        value={candidateEmail}
        onChange={(e) => setCandidateEmail(e.target.value)}
        style={{ padding: "8px", width: "250px" }}
      />

      <br />
      <br />

      <input type="file" onChange={(e) => setResume(e.target.files[0])} />

      <br />
      <br />

      <button onClick={uploadResume}>Upload Resume</button>

      <br />
      <br />

      <button onClick={fetchJobs}>Fetch Jobs</button>

      <br />
      <br />

      <h3>Total Jobs: {jobs.length}</h3>
      <h3>
        Applied Jobs: {jobs.filter((job) => job.status === "Applied").length}
      </h3>

      <hr />

      {jobs.map((job) => (
        <div
          key={job.id}
          style={{
            border: "1px solid black",
            padding: "20px",
            marginBottom: "15px",
          }}
        >
          <h3>{job.title}</h3>
          <p>Portal: {job.portal}</p>
          <p>Company: {job.company}</p>
          <p>Location: {job.location}</p>
          <p>Recruiter Email: {job.recruiterEmail}</p>
          <p>Status: {job.status}</p>

          <button onClick={() => applyJob(job.id)}>Apply Job</button>

          &nbsp;&nbsp;

          <button onClick={() => sendEmailDemo(job)}>Send Email Demo</button>
        </div>
      ))}

      {emailPreview && (
        <div
          style={{
            border: "1px solid green",
            padding: "20px",
            marginTop: "20px",
            textAlign: "left",
            whiteSpace: "pre-wrap",
          }}
        >
          <h3>Email Preview</h3>
          {emailPreview}
        </div>
      )}
    </div>
  );
}

export default App;