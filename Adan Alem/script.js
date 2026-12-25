// HR Connect - basic JavaScript for the project pages.
// Data is saved in this browser using localStorage.

const defaultSalaries = [
  { name: "Ali Khan", department: "IT", amount: 80000, status: "Paid" },
  { name: "Sara Ahmed", department: "HR", amount: 65000, status: "Paid" },
  { name: "Usman Raza", department: "Finance", amount: 75000, status: "Pending" },
  { name: "Ayesha Noor", department: "Marketing", amount: 65000, status: "Paid" }
];

const defaultPerformance = [
  { name: "Ali Khan", score: 88 },
  { name: "Sara Ahmed", score: 95 },
  { name: "Usman Raza", score: 78 },
  { name: "Ayesha Noor", score: 83 }
];

const defaultAnnouncements = [
  { title: "Monthly Staff Meeting", message: "The monthly staff meeting will be held on Friday at 10:00 AM in the main meeting room.", date: "03 Dec 2026" },
  { title: "Office Timings Reminder", message: "Please remember to follow the official office timings. Contact HR if you have any questions.", date: "02 Dec 2026" }
];

function getData(key, defaultData) {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : defaultData;
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function formatRupees(amount) {
  return "Rs. " + Number(amount).toLocaleString("en-PK");
}

function showDate() {
  const dateElement = document.getElementById("todayDate");
  if (dateElement) {
    dateElement.textContent = new Date().toLocaleDateString("en-PK", {
      day: "numeric", month: "short", year: "numeric"
    });
  }
}

function localDateValue(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-PK", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function getAttendanceRecords() {
  const today = localDateValue();
  const employees = getData("hrSalaries", defaultSalaries);
  const sampleStatuses = ["Present", "Present", "Late", "Absent"];
  const sampleAttendance = employees.map((employee, index) => ({
    name: employee.name,
    department: employee.department,
    date: today,
    status: sampleStatuses[index % sampleStatuses.length]
  }));
  return getData("hrAttendance", sampleAttendance);
}

function appendCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value;
  row.appendChild(cell);
  return cell;
}

function appendStatusCell(row, value) {
  const cell = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = "status " + value.toLowerCase().replace(/\s+/g, "-");
  badge.textContent = value;
  cell.appendChild(badge);
  row.appendChild(cell);
}

function loadAttendanceDashboard(searchText = "", date = localDateValue()) {
  const rows = document.getElementById("attendanceDashboardRows");
  if (!rows) return;

  const records = getAttendanceRecords();
  const dailyRecords = records.filter(record => record.date === date);
  document.getElementById("attendanceMarkedCount").textContent = dailyRecords.length;
  document.getElementById("attendancePresentCount").textContent =
    dailyRecords.filter(record => record.status === "Present").length;
  document.getElementById("attendanceLateCount").textContent =
    dailyRecords.filter(record => record.status === "Late").length;
  document.getElementById("attendanceAbsentCount").textContent =
    dailyRecords.filter(record => record.status === "Absent").length;

  const filtered = dailyRecords.filter(record =>
    record.name.toLowerCase().includes(searchText.toLowerCase())
  );
  rows.innerHTML = "";
  filtered.forEach(record => {
    const row = document.createElement("tr");
    appendCell(row, record.name);
    appendCell(row, record.department);
    appendCell(row, formatDate(record.date));
    appendStatusCell(row, record.status);
    rows.appendChild(row);
  });

  if (filtered.length === 0) {
    rows.innerHTML = '<tr><td colspan="4">No attendance records for this date.</td></tr>';
  }
}

function populateEmployeeSelect(select) {
  select.innerHTML = '<option value="">Select an employee</option>';
  getData("hrSalaries", defaultSalaries).forEach(employee => {
    const option = document.createElement("option");
    option.value = employee.name;
    option.textContent = employee.name;
    select.appendChild(option);
  });
}

function loadAttendanceEntry(date) {
  const rows = document.getElementById("attendanceEntryRows");
  if (!rows) return;
  const records = getAttendanceRecords();
  const todaysRecords = records
    .map((record, index) => ({ ...record, originalIndex: index }))
    .filter(record => record.date === date);

  rows.innerHTML = "";
  todaysRecords.forEach(record => {
    const row = document.createElement("tr");
    appendCell(row, record.name);
    appendCell(row, record.department);
    appendCell(row, formatDate(record.date));
    appendStatusCell(row, record.status);
    const action = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.deleteAttendance = record.originalIndex;
    action.appendChild(deleteButton);
    row.appendChild(action);
    rows.appendChild(row);
  });

  if (todaysRecords.length === 0) {
    rows.innerHTML = '<tr><td colspan="5">No attendance records for this date.</td></tr>';
  }
}

function setupAttendanceDashboard() {
  const dateInput = document.getElementById("attendanceDate");
  const searchInput = document.getElementById("attendanceSearch");
  if (!dateInput) return;

  dateInput.value = localDateValue();
  loadAttendanceDashboard("", dateInput.value);
  dateInput.addEventListener("change", () => {
    loadAttendanceDashboard(searchInput.value, dateInput.value);
  });
  searchInput.addEventListener("input", () => {
    loadAttendanceDashboard(searchInput.value, dateInput.value);
  });
}

function setupMarkAttendancePage() {
  const form = document.getElementById("attendanceForm");
  if (!form) return;

  const employeeSelect = document.getElementById("attendanceEmployee");
  const dateInput = document.getElementById("attendanceEntryDate");
  const rows = document.getElementById("attendanceEntryRows");
  populateEmployeeSelect(employeeSelect);
  dateInput.value = localDateValue();
  loadAttendanceEntry(dateInput.value);

  dateInput.addEventListener("change", () => loadAttendanceEntry(dateInput.value));
  rows.addEventListener("click", event => {
    const button = event.target.closest("[data-delete-attendance]");
    if (!button) return;

    const records = getAttendanceRecords();
    records.splice(Number(button.dataset.deleteAttendance), 1);
    saveData("hrAttendance", records);
    loadAttendanceEntry(dateInput.value);
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const employeeName = employeeSelect.value;
    const employee = getData("hrSalaries", defaultSalaries)
      .find(item => item.name === employeeName);
    if (!employee) {
      document.getElementById("attendanceMessage").textContent =
        "Select an employee from the list before saving.";
      return;
    }

    const records = getAttendanceRecords();
    const existingRecord = records.find(record =>
      record.name === employeeName && record.date === dateInput.value
    );
    if (existingRecord) {
      existingRecord.status = document.getElementById("attendanceStatus").value;
      existingRecord.department = employee.department;
    } else {
      records.push({
        name: employee.name,
        department: employee.department,
        date: dateInput.value,
        status: document.getElementById("attendanceStatus").value
      });
    }
    saveData("hrAttendance", records);
    document.getElementById("attendanceMessage").textContent =
      existingRecord ? "Attendance updated successfully." : "Attendance saved successfully.";
    employeeSelect.value = "";
    loadAttendanceEntry(dateInput.value);
  });
}

function countLeaveDays(startDate, endDate) {
  const [startYear, startMonth, startDay] = startDate.split("-").map(Number);
  const [endYear, endMonth, endDay] = endDate.split("-").map(Number);
  const start = Date.UTC(startYear, startMonth - 1, startDay);
  const end = Date.UTC(endYear, endMonth - 1, endDay);
  return Math.floor((end - start) / 86400000) + 1;
}

function getLeaveApplications() {
  return getData("hrLeaveApplications", []);
}

function createLeaveSummary(item, includeEmployee = false) {
  const card = document.createElement("article");
  card.className = "leave-item";
  const heading = document.createElement("h3");
  heading.textContent = includeEmployee
    ? `${item.name} · ${item.type} leave`
    : `${item.type} leave`;
  const dates = document.createElement("p");
  dates.textContent = `${formatDate(item.startDate)} – ${formatDate(item.endDate)} · ${countLeaveDays(item.startDate, item.endDate)} day(s)`;
  const reason = document.createElement("p");
  reason.textContent = item.reason;
  const status = document.createElement("span");
  status.className = "status " + item.status.toLowerCase();
  status.textContent = item.status;
  card.append(heading, dates, reason, status);
  return card;
}

function loadMyLeaveApplications(name) {
  const list = document.getElementById("myLeaveApplications");
  if (!list) return;

  const applications = getLeaveApplications()
    .filter(item => item.name.toLowerCase() === name.toLowerCase())
    .slice(-3)
    .reverse();
  list.innerHTML = "";
  if (applications.length === 0) {
    list.textContent = "Your recent applications will appear here after you submit one.";
    return;
  }
  applications.forEach(item => list.appendChild(createLeaveSummary(item)));
}

function setupLeaveApplicationPage() {
  const form = document.getElementById("leaveApplicationForm");
  if (!form) return;

  const nameInput = document.getElementById("leaveEmployee");
  nameInput.addEventListener("input", () => loadMyLeaveApplications(nameInput.value.trim()));
  form.addEventListener("submit", event => {
    event.preventDefault();
    const startDate = document.getElementById("leaveStartDate").value;
    const endDate = document.getElementById("leaveEndDate").value;
    const message = document.getElementById("leaveApplicationMessage");
    if (endDate < startDate) {
      message.className = "form-message form-error";
      message.textContent = "End date must be the same as or later than the start date.";
      return;
    }

    const applications = getLeaveApplications();
    applications.push({
      name: nameInput.value.trim(),
      type: document.getElementById("leaveType").value,
      startDate,
      endDate,
      reason: document.getElementById("leaveReason").value.trim(),
      status: "Pending"
    });
    saveData("hrLeaveApplications", applications);
    message.className = "form-message";
    message.textContent = "Leave application submitted successfully.";
    loadMyLeaveApplications(nameInput.value.trim());
    form.reset();
  });
}

function loadLeaveRecords(searchText = "", statusFilter = "") {
  const rows = document.getElementById("leaveRecordRows");
  if (!rows) return;

  const applications = getLeaveApplications();
  document.getElementById("leaveTotalCount").textContent = applications.length;
  document.getElementById("leavePendingCount").textContent =
    applications.filter(item => item.status === "Pending").length;
  document.getElementById("leaveApprovedCount").textContent =
    applications.filter(item => item.status === "Approved").length;

  const filtered = applications
    .map((item, index) => ({ ...item, originalIndex: index }))
    .filter(item =>
      item.name.toLowerCase().includes(searchText.toLowerCase()) &&
      (!statusFilter || item.status === statusFilter)
    );
  rows.innerHTML = "";
  filtered.forEach(item => {
    const row = document.createElement("tr");
    appendCell(row, item.name);
    appendCell(row, item.type);
    appendCell(row, `${formatDate(item.startDate)} – ${formatDate(item.endDate)}`);
    appendCell(row, countLeaveDays(item.startDate, item.endDate));
    appendCell(row, item.reason);
    appendStatusCell(row, item.status);

    const action = document.createElement("td");
    if (item.status === "Pending") {
      ["Approved", "Rejected"].forEach(status => {
        const button = document.createElement("button");
        button.className = status === "Approved" ? "action-button" : "delete-button";
        button.type = "button";
        button.textContent = status === "Approved" ? "Approve" : "Reject";
        button.dataset.updateLeave = item.originalIndex;
        button.dataset.leaveStatus = status;
        action.appendChild(button);
      });
    }
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.deleteLeave = item.originalIndex;
    action.appendChild(deleteButton);
    row.appendChild(action);
    rows.appendChild(row);
  });

  if (filtered.length === 0) {
    rows.innerHTML = '<tr><td colspan="7">No leave applications found.</td></tr>';
  }
}

function setupLeaveRecordsPage() {
  const rows = document.getElementById("leaveRecordRows");
  if (!rows) return;

  const searchInput = document.getElementById("leaveSearch");
  const statusFilter = document.getElementById("leaveStatusFilter");
  const refresh = () => loadLeaveRecords(searchInput.value, statusFilter.value);
  refresh();
  searchInput.addEventListener("input", refresh);
  statusFilter.addEventListener("change", refresh);
  rows.addEventListener("click", event => {
    const updateButton = event.target.closest("[data-update-leave]");
    const deleteButton = event.target.closest("[data-delete-leave]");
    const applications = getLeaveApplications();
    if (updateButton) {
      applications[Number(updateButton.dataset.updateLeave)].status =
        updateButton.dataset.leaveStatus;
    } else if (deleteButton) {
      applications.splice(Number(deleteButton.dataset.deleteLeave), 1);
    } else {
      return;
    }
    saveData("hrLeaveApplications", applications);
    refresh();
  });
}

// Salary Dashboard
function loadDashboard() {
  const salaries = getData("hrSalaries", defaultSalaries);
  const total = salaries.reduce((sum, employee) => sum + Number(employee.amount), 0);
  const count = salaries.length;
  const countElement = document.getElementById("employeeCount");
  if (!countElement) return;

  countElement.textContent = count;
  document.getElementById("payrollTotal").textContent = formatRupees(total);
  document.getElementById("averageSalary").textContent =
    formatRupees(count ? Math.round(total / count) : 0);

  const rows = document.getElementById("dashboardSalaryRows");
  rows.innerHTML = "";
  salaries.slice(0, 5).forEach(employee => {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${employee.name}</td><td>${employee.department}</td>
      <td>${formatRupees(employee.amount)}</td>
      <td><span class="status ${employee.status === "Paid" ? "paid" : "pending"}">${employee.status}</span></td>`;
    rows.appendChild(row);
  });
}

// Salary Records
function loadSalaryRecords(searchText = "") {
  const salaries = getData("hrSalaries", defaultSalaries);
  const rows = document.getElementById("salaryRows");
  if (!rows) return;

  rows.innerHTML = "";
  const filtered = salaries
    .map((employee, index) => ({ ...employee, originalIndex: index }))
    .filter(employee => employee.name.toLowerCase().includes(searchText.toLowerCase()));

  filtered.forEach(employee => {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${employee.name}</td><td>${employee.department}</td>
      <td>${formatRupees(employee.amount)}</td>
      <td><span class="status ${employee.status === "Paid" ? "paid" : "pending"}">${employee.status}</span></td>
      <td><button class="delete-button" type="button" data-delete-salary="${employee.originalIndex}">Delete</button></td>`;
    rows.appendChild(row);
  });

  if (filtered.length === 0) {
    rows.innerHTML = '<tr><td colspan="5">No employee found.</td></tr>';
  }

  const total = salaries.reduce((sum, employee) => sum + Number(employee.amount), 0);
  document.getElementById("recordsTotal").textContent = formatRupees(total);
}

function setupSalaryPage() {
  const form = document.getElementById("salaryForm");
  const rows = document.getElementById("salaryRows");
  if (!form) return;

  loadSalaryRecords();
  document.getElementById("salarySearch").addEventListener("input", event => {
    loadSalaryRecords(event.target.value);
  });

  rows.addEventListener("click", event => {
    const button = event.target.closest("[data-delete-salary]");
    if (!button) return;

    const index = Number(button.dataset.deleteSalary);
    const salaries = getData("hrSalaries", defaultSalaries);
    salaries.splice(index, 1);
    saveData("hrSalaries", salaries);
    loadSalaryRecords(document.getElementById("salarySearch").value);
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const salaries = getData("hrSalaries", defaultSalaries);
    salaries.push({
      name: document.getElementById("salaryName").value.trim(),
      department: document.getElementById("salaryDepartment").value.trim(),
      amount: Number(document.getElementById("salaryAmount").value),
      status: document.getElementById("salaryStatus").value
    });
    saveData("hrSalaries", salaries);
    form.reset();
    document.getElementById("salaryMessage").textContent = "Salary record added successfully.";
    loadSalaryRecords();
  });
}

// Performance Page
function loadPerformance() {
  const list = document.getElementById("performanceList");
  if (!list) return;

  const people = getData("hrPerformance", defaultPerformance);
  list.innerHTML = "";
  people.forEach((person, index) => {
    const item = document.createElement("div");
    item.className = "performance-item";
    item.innerHTML = `<span>${person.name}</span>
      <div class="progress"><span style="width: ${person.score}%"></span></div>
      <strong>${person.score}%</strong>
      <button class="delete-button" type="button" data-delete-performance="${index}">Delete</button>`;
    list.appendChild(item);
  });

  const average = people.length
    ? Math.round(people.reduce((sum, person) => sum + Number(person.score), 0) / people.length)
    : 0;
  const top = people.length ? people.reduce((best, person) =>
    person.score > best.score ? person : best) : null;

  document.getElementById("reviewedCount").textContent = people.length;
  document.getElementById("averageScore").textContent = average + "%";
  document.getElementById("topPerformer").textContent = top ? top.name : "N/A";
}

function setupPerformancePage() {
  const form = document.getElementById("performanceForm");
  const list = document.getElementById("performanceList");
  if (!form) return;

  loadPerformance();

  list.addEventListener("click", event => {
    const button = event.target.closest("[data-delete-performance]");
    if (!button) return;

    const index = Number(button.dataset.deletePerformance);
    const people = getData("hrPerformance", defaultPerformance);
    people.splice(index, 1);
    saveData("hrPerformance", people);
    loadPerformance();
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const people = getData("hrPerformance", defaultPerformance);
    people.push({
      name: document.getElementById("performanceName").value.trim(),
      score: Number(document.getElementById("performanceScore").value)
    });
    saveData("hrPerformance", people);
    form.reset();
    document.getElementById("performanceMessage").textContent = "Performance review added.";
    loadPerformance();
  });
}

// Announcements Page
function loadAnnouncements() {
  const list = document.getElementById("announcementList");
  if (!list) return;

  const announcements = getData("hrAnnouncements", defaultAnnouncements);
  list.innerHTML = "";

  announcements.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "announcement";

    const heading = document.createElement("h3");
    heading.textContent = item.title;

    const message = document.createElement("p");
    message.textContent = item.message;

    const date = document.createElement("small");
    date.textContent = item.date;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.deleteAnnouncement = index;

    card.append(heading, message, date, deleteButton);
    list.appendChild(card);
  });
}

function setupAnnouncementsPage() {
  const form = document.getElementById("announcementForm");
  const list = document.getElementById("announcementList");
  if (!form) return;

  loadAnnouncements();

  list.addEventListener("click", event => {
    const button = event.target.closest("[data-delete-announcement]");
    if (!button) return;

    const index = Number(button.dataset.deleteAnnouncement);
    const announcements = getData("hrAnnouncements", defaultAnnouncements);
    announcements.splice(index, 1);
    saveData("hrAnnouncements", announcements);
    loadAnnouncements();
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const announcements = getData("hrAnnouncements", defaultAnnouncements);
    announcements.push({
      title: document.getElementById("announcementTitle").value.trim(),
      message: document.getElementById("announcementText").value.trim(),
      date: new Date().toLocaleDateString("en-PK", {
        day: "numeric", month: "short", year: "numeric"
      })
    });
    saveData("hrAnnouncements", announcements);
    form.reset();
    document.getElementById("announcementMessage").textContent = "Announcement published successfully.";
    loadAnnouncements();
  });
}

// Run the functions needed by the current page.
document.addEventListener("DOMContentLoaded", () => {
  showDate();
  loadDashboard();
  setupSalaryPage();
  setupPerformancePage();
  setupAnnouncementsPage();
  setupAttendanceDashboard();
  setupMarkAttendancePage();
  setupLeaveApplicationPage();
  setupLeaveRecordsPage();
});
