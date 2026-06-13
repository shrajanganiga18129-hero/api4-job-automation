const express = require("express");
const cors = require("cors");
const multer = require("multer");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

let jobs = [];
let uploadedResume = "";

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

app.get("/", (req, res) => {
  res.send("API 4 Job Application Automation Backend Running");
});

app.get("/api/fetch-jobs", (req, res) => {
  jobs = [
    {
      id: 1,
      portal: "Indeed",
      title: ".NET Developer",
      company: "ABC Technologies",
      location: "USA",
      recruiterEmail: "hr@abctech.com",
      status: "Not Applied",
    },
    {
      id: 2,
      portal: "TechFetch",
      title: "Java Developer",
      company: "Tech Solutions Inc",
      location: "USA",
      recruiterEmail: "recruiter@techsolutions.com",
      status: "Not Applied",
    },
    {
      id: 3,
      portal: "Infosys",
      title: "Full Stack Developer",
      company: "Infosys",
      location: "USA",
      recruiterEmail: "careers@infosys.com",
      status: "Not Applied",
    },
    {
      id: 4,
      portal: "Capgemini",
      title: "Software Engineer",
      company: "Capgemini",
      location: "USA",
      recruiterEmail: "jobs@capgemini.com",
      status: "Not Applied",
    },
  ];

  res.json({ message: "Jobs fetched successfully", jobs });
});

app.get("/api/jobs", (req, res) => {
  res.json(jobs);
});

app.post("/api/upload-resume", upload.single("resume"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No resume uploaded" });
  }

  uploadedResume = req.file.filename;

  res.json({
    message: "Resume uploaded successfully",
    file: uploadedResume,
  });
});

app.post("/api/apply/:id", (req, res) => {
  const jobId = Number(req.params.id);
  const { candidateName, candidateEmail, resumeName } = req.body;

  const job = jobs.find((j) => j.id === jobId);

  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  job.status = "Applied";
  job.candidateName = candidateName;
  job.candidateEmail = candidateEmail;
  job.resumeName = uploadedResume || resumeName || "No resume selected";
  job.appliedAt = new Date().toLocaleString();

  res.json({
    message: "Application submitted successfully",
    job,
  });
});

app.post("/api/send-email", (req, res) => {
  const { recruiterEmail, candidateName, jobTitle } = req.body;

  const emailBody = `
Dear Recruiter,

I hope you are doing well.

My name is ${candidateName}. I am interested in applying for the ${jobTitle} position.

Please find my resume attached for your reference.

Thank you for your time and consideration.

Regards,
${candidateName}
`;

  res.json({
    message: "Email demo completed successfully",
    to: recruiterEmail,
    emailBody,
  });
});

app.listen(process.env.PORT || 5000, () => {
  console.log("Server running on port 5000");
});