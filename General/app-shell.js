const appRoot = new URL("../", document.currentScript.src);

const navigationGroups = [
  {
    label: "Employees",
    links: [
      ["Employee hub", "Sohan Kumar/employees.html"],
      ["Employee directory", "Sohan Kumar/employees.html"],
      ["Add employee", "Sohan Kumar/add-employee.html"],
      ["Employee profile", "Sohan Kumar/profile.html"]
    ]
  },
  {
    label: "Workforce",
    links: [
      ["Attendance dashboard", "Ammar Ahmed Thakur/attendance-dashboard.html"],
      ["Mark attendance", "Ammar Ahmed Thakur/mark-attendance.html"],
      ["Apply for leave", "Ammar Ahmed Thakur/leave-application.html"],
      ["Leave records", "Ammar Ahmed Thakur/leave-records.html"]
    ]
  },
  {
    label: "Payroll & people",
    links: [
      ["Salary dashboard", "Adan Alem/salary-dashboard.html"],
      ["Salary records", "Adan Alem/salary-records.html"],
      ["Performance", "Adan Alem/performance.html"],
      ["Announcements", "Adan Alem/announcements.html"]
    ]
  },
  {
    label: "Recruitment",
    links: [
      ["Job vacancies", "Parvaiz Murad/job-vacancies.html"],
      ["Application form", "Parvaiz Murad/job-application.html"],
      ["Applicant records", "Parvaiz Murad/applicant-records.html"],
      ["Interview schedule", "Parvaiz Murad/interview-schedule.html"]
    ]
  }
];

function createLink(label, path) {
  const link = document.createElement("a");
  link.href = new URL(path, appRoot).href;
  link.textContent = label;
  if (new URL(link.href).pathname === window.location.pathname) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  }
  return link;
}

function createNavigation() {
  const header = document.createElement("header");
  header.className = "app-shell";

  const brand = createLink("", "index.html");
  brand.className = "brand";
  brand.setAttribute("aria-label", "HR Connect home");
  const brandAccent = document.createElement("span");
  brandAccent.textContent = "Connect";
  brand.replaceChildren(document.createTextNode("HR "), brandAccent);
  header.appendChild(brand);

  const navigation = document.createElement("nav");
  navigation.className = "app-nav";
  navigation.setAttribute("aria-label", "Main navigation");
  navigation.appendChild(createLink("Home", "index.html"));

  navigationGroups.forEach(group => {
    const details = document.createElement("details");
    details.className = "app-menu";
    const summary = document.createElement("summary");
    summary.textContent = group.label;
    details.appendChild(summary);

    const links = document.createElement("div");
    links.className = "app-menu-links";
    group.links.forEach(([label, path]) => {
      const link = createLink(label, path);
      if (link.classList.contains("active")) details.open = true;
      links.appendChild(link);
    });
    details.appendChild(links);
    navigation.appendChild(details);
  });

  header.appendChild(navigation);
  return header;
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("body > header, body > #navvv").forEach(element => element.remove());
  document.body.prepend(createNavigation());

  const dateElement = document.getElementById("todayDate");
  if (dateElement) {
    dateElement.textContent = new Date().toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }
});
