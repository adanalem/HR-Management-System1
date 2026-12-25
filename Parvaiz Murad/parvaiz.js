// HR Connect - Parvaiz's four pages
// Applicant and interview data is saved in this browser.

const sampleJobs = [
  { title: "Web Developer", department: "IT", type: "Full-time", description: "Help maintain and improve the university website." },
  { title: "HR Assistant", department: "Human Resources", type: "Part-time", description: "Support the HR team with employee records and office tasks." },
  { title: "Computer Lab Assistant", department: "IT", type: "Full-time", description: "Assist students and maintain computer lab systems." },
  { title: "Accounts Assistant", department: "Finance", type: "Internship", description: "Help the finance department with basic record keeping." }
];

function readData(key) {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : [];
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function showMessage(id, message) {
  const element = document.getElementById(id);
  if (element) element.textContent = message;
}

function loadJobs() {
  const list = document.getElementById("vacancyList");
  if (!list) return;

  list.innerHTML = "";
  sampleJobs.forEach(job => {
    const card = document.createElement("article");
    card.className = "vacancy-card";
    card.innerHTML = `
      <h2>${job.title}</h2>
      <p>${job.description}</p>
      <div class="vacancy-meta">
        <span>${job.department}</span>
        <span>${job.type}</span>
      </div>
      <a class="button" href="job-application.html">Apply Now</a>
    `;
    list.appendChild(card);
  });
}

function setupApplicationForm() {
  const form = document.getElementById("applicationForm");
  if (!form) return;

  form.addEventListener("submit", function(event) {
    event.preventDefault();

    const applicants = readData("hrApplicants");
    const applicant = {
      name: document.getElementById("applicantName").value.trim(),
      email: document.getElementById("applicantEmail").value.trim(),
      phone: document.getElementById("applicantPhone").value.trim(),
      position: document.getElementById("applicantPosition").value,
      education: document.getElementById("applicantEducation").value.trim(),
      status: "New"
    };

    applicants.push(applicant);
    saveData("hrApplicants", applicants);
    form.reset();
    showMessage("applicationMessage", "Application submitted successfully.");
  });
}

function loadApplicants(searchText = "") {
  const table = document.getElementById("applicantRows");
  if (!table) return;

  const applicants = readData("hrApplicants");
  table.innerHTML = "";

  applicants.forEach((person, index) => {
    if (!person.name.toLowerCase().includes(searchText.toLowerCase())) return;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${person.name}</td>
      <td>${person.email}</td>
      <td>${person.phone}</td>
      <td>${person.position}</td>
      <td><span class="status pending">${person.status}</span></td>
      <td><button class="delete-button" type="button" data-delete-applicant="${index}">Delete</button></td>
    `;
    table.appendChild(row);
  });

  if (table.innerHTML === "") {
    table.innerHTML = '<tr><td colspan="6">No applicants found.</td></tr>';
  }
}

function setupApplicantRecords() {
  const table = document.getElementById("applicantRows");
  const search = document.getElementById("applicantSearch");
  if (!table) return;

  loadApplicants();

  search.addEventListener("input", function() {
    loadApplicants(search.value);
  });

  table.addEventListener("click", function(event) {
    const button = event.target.closest("[data-delete-applicant]");
    if (!button) return;

    const applicants = readData("hrApplicants");
    const index = Number(button.dataset.deleteApplicant);
    applicants.splice(index, 1);
    saveData("hrApplicants", applicants);
    loadApplicants(search.value);
  });
}

function loadInterviews() {
  const list = document.getElementById("interviewList");
  if (!list) return;

  const interviews = readData("hrInterviews");
  list.innerHTML = "";

  interviews.forEach((interview, index) => {
    const card = document.createElement("article");
    card.className = "interview-card";
    card.innerHTML = `
      <h3>${interview.name}</h3>
      <p><strong>Position:</strong> ${interview.position}</p>
      <p><strong>Date:</strong> ${interview.date} &nbsp; <strong>Time:</strong> ${interview.time}</p>
      <p><strong>Status:</strong> ${interview.status}</p>
      <div class="action-row">
        <button class="button" type="button" data-complete-interview="${index}">Mark Completed</button>
        <button class="delete-button" type="button" data-delete-interview="${index}">Delete</button>
      </div>
    `;
    list.appendChild(card);
  });

  if (interviews.length === 0) {
    list.innerHTML = '<p class="note">No interviews scheduled yet.</p>';
  }
}

function setupInterviewSchedule() {
  const form = document.getElementById("interviewForm");
  const list = document.getElementById("interviewList");
  if (!form || !list) return;

  loadInterviews();

  form.addEventListener("submit", function(event) {
    event.preventDefault();

    const interviews = readData("hrInterviews");
    interviews.push({
      name: document.getElementById("interviewName").value.trim(),
      position: document.getElementById("interviewPosition").value.trim(),
      date: document.getElementById("interviewDate").value,
      time: document.getElementById("interviewTime").value,
      status: "Scheduled"
    });

    saveData("hrInterviews", interviews);
    form.reset();
    showMessage("interviewMessage", "Interview scheduled successfully.");
    loadInterviews();
  });

  list.addEventListener("click", function(event) {
    const completeButton = event.target.closest("[data-complete-interview]");
    const deleteButton = event.target.closest("[data-delete-interview]");
    const interviews = readData("hrInterviews");

    if (completeButton) {
      const index = Number(completeButton.dataset.completeInterview);
      interviews[index].status = "Completed";
      saveData("hrInterviews", interviews);
      loadInterviews();
    }

    if (deleteButton) {
      const index = Number(deleteButton.dataset.deleteInterview);
      interviews.splice(index, 1);
      saveData("hrInterviews", interviews);
      loadInterviews();
    }
  });
}

document.addEventListener("DOMContentLoaded", function() {
  loadJobs();
  setupApplicationForm();
  setupApplicantRecords();
  setupInterviewSchedule();
});
