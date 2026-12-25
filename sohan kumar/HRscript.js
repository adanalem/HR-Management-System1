
if (document.getElementById("quick-actions")) {
    var quickButtons = document.querySelectorAll("#quick-actions button");

    quickButtons[0].onclick = function () {
        window.location.href = "add-employee.html";
    };

    quickButtons[1].onclick = function () {
        window.location.href = "employees.html";
    };
}

if (document.getElementById("employee-table")) {
    var searchInput = document.getElementById("search");
    var searchButton = document.querySelector("#search-section button");
    var departmentSelect = document.querySelector("#department-filter select");
    var employeeTable = document.getElementById("employee-table");

    function displayEmployees() {
        var searchValue = searchInput.value.toLowerCase();
        var departmentValue = departmentSelect.value.toLowerCase();
        var rows = employeeTable.getElementsByTagName("tr");

        for (var i = 1; i < rows.length; i++) {
            var employeeID = rows[i].cells[0].innerText.toLowerCase();
            var employeeName = rows[i].cells[1].innerText.toLowerCase();
            var department = rows[i].cells[2].innerText.toLowerCase();

            var searchMatch = employeeID.includes(searchValue) || employeeName.includes(searchValue);
            var departmentMatch = departmentValue === "all" || department === departmentValue;

            if (searchMatch && departmentMatch) {
                rows[i].style.display = "";
            } else {
                rows[i].style.display = "none";
            }
        }
    }

    searchButton.onclick = displayEmployees;
    searchInput.onkeyup = displayEmployees;
    departmentSelect.onchange = displayEmployees;

    var savedEmployees = JSON.parse(localStorage.getItem("employees")) || [];

    for (var i = 0; i < savedEmployees.length; i++) {
        var employee = savedEmployees[i];
        var newRow = employeeTable.insertRow();

        newRow.insertCell(0).innerText = employee.id;
        newRow.insertCell(1).innerText = employee.name;
        newRow.insertCell(2).innerText = employee.department;
        newRow.insertCell(3).innerText = employee.position;
        newRow.insertCell(4).innerText = employee.email;
        newRow.insertCell(5).innerText = "Active";

        var actionCell = newRow.insertCell(6);
        var profileButton = document.createElement("button");
        profileButton.innerText = "View Profile";

        profileButton.onclick = function () {
            window.location.href = "profile.html";
        };

        actionCell.appendChild(profileButton);
    }
}
if (document.getElementById("employee-form")) {
    var employeeForm = document.querySelector("#employee-form form");

    employeeForm.onsubmit = function (event) {
        event.preventDefault();

        var inputs = employeeForm.querySelectorAll("input");
        var textArea = employeeForm.querySelector("textarea");
        var selects = employeeForm.querySelectorAll("select");
        var gender = employeeForm.querySelector('input[name="gender"]:checked');

        var employeeID = inputs[0].value.trim();
        var firstName = inputs[1].value.trim();
        var lastName = inputs[2].value.trim();
        var phone = inputs[7].value.trim();
        var email = inputs[8].value.trim();
        var position = inputs[9].value.trim();
        var department = selects[0].value;
        var employmentType = selects[1].value;

        if (employeeID === "" || firstName === "" || lastName === "" || email === "" || !gender || position === "") {
            alert("Please fill in all required employee details.");
            return;
        }

        if (department === "Select Department" || employmentType === "Select Employment Type") {
            alert("Please select department and employment type.");
            return;
        }

        var employee = {
            id: employeeID,
            name: firstName + " " + lastName,
            department: department,
            position: position,
            email: email,
            phone: phone,
            gender: gender.value,
            address: textArea.value
        };

        var employees = JSON.parse(localStorage.getItem("employees")) || [];
        employees.push(employee);

        localStorage.setItem("employees", JSON.stringify(employees));

        alert("Employee added successfully!");
        employeeForm.reset();
    };
}

if (document.querySelector("#employee-form button[type='reset']")) {
    var resetButton = document.querySelector("#employee-form button[type='reset']");

    resetButton.onclick = function () {
        alert("Form has been reset.");
    };
}
var profileButtons = document.querySelectorAll("#employee-table button");

for (var i = 0; i < profileButtons.length; i++) {
    profileButtons[i].onclick = function () {
        window.location.href = "profile.html";
    };
}


// Highlight the page currently open in the shared navigation bar.
var navigationLinks = document.querySelectorAll("#navvv .nav-links a");
var currentPage = window.location.pathname.split("/").pop();

for (var j = 0; j < navigationLinks.length; j++) {
    if (navigationLinks[j].getAttribute("href") === currentPage) {
        navigationLinks[j].classList.add("active");
    }
}
