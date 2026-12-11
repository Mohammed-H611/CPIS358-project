var USERS_KEY = "sct_users";
var SESSION_KEY = "sct_session";
var VEHICLES_KEY = "sct_vehicles";
var RECORDS_KEY = "sct_records";

var VEHICLE_FIELDS = ["car_brand", "car_year", "plate_number"];
var RECORD_FIELDS = ["service_date", "odometer", "cost"];

var SERVICE_PICTURES = {
    "Oil Change": "tip-oil.svg",
    "Tires": "tip-tires.svg",
    "Brakes": "tip-brakes.svg",
    "Battery": "tip-battery.svg",
    "Periodic Inspection": "tip-inspection.svg",
    "Other": "logo.svg"
};

var SERVICE_HINTS = {
    "Oil Change": "Oil Change is usually needed every 5000 km.",
    "Tires": "Tires are usually checked monthly and changed around every 40000 km.",
    "Brakes": "Brakes are usually checked around every 30000 km.",
    "Battery": "Battery is usually checked before summer and around every 60000 km.",
    "Periodic Inspection": "Periodic Inspection is usually done around every 10000 km.",
    "Other": "Add details such as workshop name or replaced parts in the notes."
};

function readList(key) {
    var data = localStorage.getItem(key);
    if (data === null || data === "") {
        return [];
    }
    return JSON.parse(data);
}

function writeList(key, list) {
    localStorage.setItem(key, JSON.stringify(list));
}

function getSession() {
    var data = localStorage.getItem(SESSION_KEY);
    if (data === null || data === "") {
        return null;
    }
    return JSON.parse(data);
}

function safeText(text) {
    if (text === null || text === undefined) {
        return "";
    }
    return String(text);
}

function todayText() {
    var now = new Date();
    var month = now.getMonth() + 1;
    var day = now.getDate();
    if (month < 10) {
        month = "0" + month;
    }
    if (day < 10) {
        day = "0" + day;
    }
    return now.getFullYear() + "-" + month + "-" + day;
}

function totalCost(records) {
    var sum = 0;
    for (var i = 0; i < records.length; i++) {
        sum = sum + Number(records[i].cost);
    }
    return sum;
}

function updateMenu() {
    var session = getSession();
    var menuLogin = document.getElementById("menu-login");
    var menuSignup = document.getElementById("menu-signup");
    var menuUser = document.getElementById("menu-user");
    var menuLogout = document.getElementById("menu-logout");
    var userName = document.getElementById("user-name");

    if (session !== null) {
        if (menuLogin !== null) menuLogin.style.display = "none";
        if (menuSignup !== null) menuSignup.style.display = "none";
        if (menuUser !== null) menuUser.style.display = "inline-block";
        if (menuLogout !== null) menuLogout.style.display = "inline-block";
        if (userName !== null) userName.innerHTML = session.name;
    } else {
        if (menuLogin !== null) menuLogin.style.display = "inline-block";
        if (menuSignup !== null) menuSignup.style.display = "inline-block";
        if (menuUser !== null) menuUser.style.display = "none";
        if (menuLogout !== null) menuLogout.style.display = "none";
    }
}

function logOut() {
    localStorage.removeItem(SESSION_KEY);
    window.location = "login.html";
}

function clearFieldError(fieldId) {
    var err = document.getElementById(fieldId + "-error");
    if (err !== null) {
        err.innerHTML = "";
    }
}

function clearErrors(fields, msgId) {
    for (var i = 0; i < fields.length; i++) {
        clearFieldError(fields[i]);
    }
    if (msgId !== null && msgId !== undefined) {
        var msg = document.getElementById(msgId);
        if (msg !== null) {
            msg.innerHTML = "";
            msg.style.backgroundColor = "";
        }
    }
}

function checkDomain(email) {
    var allowedDomains = [".com", ".sa", ".org", ".net"];
    for (var i = 0; i < allowedDomains.length; i++) {
        if (email.indexOf(allowedDomains[i]) !== -1) {
            return true;
        }
    }
    return false;
}

function validateLogin() {
    var email = document.getElementById("email").value;
    var password = document.getElementById("password").value;
    var msg = document.getElementById("login-msg");
    var loginImg = document.getElementById("login-img");

    if (email === "" || password === "") {
        if (msg !== null) {
            msg.innerHTML = "Please fill in all required fields.";
            msg.style.color = "red";
            msg.style.backgroundColor = "#fdecea";
        }
        if (loginImg !== null) {
            loginImg.src = "login-error.svg";
            loginImg.style.border = "3px solid red";
        }
        alert("Please fill in all fields.");
        return false;
    }

    if (!checkDomain(email)) {
        if (msg !== null) {
            msg.innerHTML = "Please enter a valid email domain.";
            msg.style.color = "red";
            msg.style.backgroundColor = "#fdecea";
        }
        if (loginImg !== null) {
            loginImg.src = "login-error.svg";
            loginImg.style.border = "3px solid orange";
        }
        return false;
    }

    var users = readList(USERS_KEY);
    var userName = email;
    for (var i = 0; i < users.length; i++) {
        if (users[i].email === email) {
            userName = users[i].name;
            break;
        }
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify({
        name: userName,
        email: email
    }));

    if (msg !== null) {
        msg.innerHTML = "Logged in successfully!";
        msg.style.color = "green";
        msg.style.backgroundColor = "#eef4fb";
    }
    if (loginImg !== null) {
        loginImg.src = "login-ok.svg";
        loginImg.style.border = "3px solid green";
    }

    alert("Logged in successfully!");
    window.location = "tracker.html";
    return false;
}

function signUp() {
    clearErrors(["full_name", "email", "password", "confirm_password"], "signup-msg");

    var fullName = document.getElementById("full_name").value;
    var email = document.getElementById("email").value;
    var password = document.getElementById("password").value;
    var confirmPassword = document.getElementById("confirm_password").value;
    var msg = document.getElementById("signup-msg");
    var isValid = true;

    if (fullName === "") {
        document.getElementById("full_name-error").innerHTML = "Please enter your full name.";
        isValid = false;
    }

    if (email === "" || !checkDomain(email)) {
        document.getElementById("email-error").innerHTML = "Please enter a valid email.";
        isValid = false;
    }

    var hasNumber = false;
    for (var i = 0; i < password.length; i++) {
        if (password[i] >= "0" && password[i] <= "9") {
            hasNumber = true;
            break;
        }
    }

    if (password.length < 8 || !hasNumber) {
        document.getElementById("password-error").innerHTML = "Password must be at least 8 characters and contain a number.";
        isValid = false;
    }

    if (confirmPassword === "" || password !== confirmPassword) {
        document.getElementById("confirm_password-error").innerHTML = "Passwords do not match.";
        isValid = false;
    }

    if (!isValid) {
        if (msg !== null) {
            msg.innerHTML = "Please correct the errors above.";
            msg.style.color = "red";
            msg.style.backgroundColor = "#fdecea";
        }
        return false;
    }

    var users = readList(USERS_KEY);
    users.push({
        name: fullName,
        email: email,
        password: password
    });
    writeList(USERS_KEY, users);

    localStorage.setItem(SESSION_KEY, JSON.stringify({
        name: fullName,
        email: email
    }));

    alert("Account created successfully!");
    window.location = "tracker.html";
    return false;
}

function togglePasswords() {
    var type = "password";
    if (document.getElementById("show-password").checked) {
        type = "text";
    }
    document.getElementById("password").type = type;
    var confirmBox = document.getElementById("confirm_password");
    if (confirmBox !== null) {
        confirmBox.type = type;
    }
}

function saveVehicle() {
    clearErrors(VEHICLE_FIELDS, "vehicle-msg");

    var brand = document.getElementById("car_brand").value;
    var year = document.getElementById("car_year").value;
    var color = document.getElementById("car_color").value;
    var plate = document.getElementById("plate_number").value;
    var msg = document.getElementById("vehicle-msg");
    var isValid = true;

    if (brand === "") {
        document.getElementById("car_brand-error").innerHTML = "Please enter the car brand.";
        isValid = false;
    }

    if (year === "" || Number(year) < 1990) {
        document.getElementById("car_year-error").innerHTML = "Please enter a valid year.";
        isValid = false;
    }

    if (plate === "") {
        document.getElementById("plate_number-error").innerHTML = "Please enter the plate number.";
        isValid = false;
    }

    if (!isValid) {
        msg.innerHTML = "Please fill in all vehicle fields.";
        msg.style.color = "red";
        msg.style.backgroundColor = "#fdecea";
        return false;
    }

    var vehicles = readList(VEHICLES_KEY);
    vehicles.push({
        brand: brand,
        year: year,
        color: color,
        plate: plate
    });
    writeList(VEHICLES_KEY, vehicles);

    document.getElementById("vehicle-form").reset();
    showVehicles();

    msg.innerHTML = "Vehicle saved successfully!";
    msg.style.color = "green";
    msg.style.backgroundColor = "#eef4fb";
    return false;
}

function deleteVehicle(index) {
    var vehicles = readList(VEHICLES_KEY);
    vehicles.splice(index, 1);
    writeList(VEHICLES_KEY, vehicles);
    showVehicles();
}

function showVehicles() {
    var vehicles = readList(VEHICLES_KEY);
    var table = document.getElementById("vehicle-table");
    var tbody = document.getElementById("vehicle-rows");
    var select = document.getElementById("vehicle");

    if (select !== null) {
        select.innerHTML = '<option value="">Not specified</option>';
        for (var i = 0; i < vehicles.length; i++) {
            var carLabel = vehicles[i].brand + " (" + vehicles[i].plate + ")";
            select.innerHTML += '<option value="' + carLabel + '">' + carLabel + '</option>';
        }
    }

    if (table === null || tbody === null) {
        return;
    }

    if (vehicles.length === 0) {
        table.style.display = "none";
        tbody.innerHTML = "";
        return;
    }

    table.style.display = "table";
    var rowsHtml = "";
    for (var j = 0; j < vehicles.length; j++) {
        rowsHtml += "<tr>";
        rowsHtml += "<td>" + vehicles[j].brand + "</td>";
        rowsHtml += "<td>" + vehicles[j].year + "</td>";
        rowsHtml += '<td><span class="swatch" style="background-color: ' + vehicles[j].color + ';"></span></td>';
        rowsHtml += "<td>" + vehicles[j].plate + "</td>";
        rowsHtml += '<td><button type="button" class="delete-btn" onclick="deleteVehicle(' + j + ')">Delete</button></td>';
        rowsHtml += "</tr>";
    }
    tbody.innerHTML = rowsHtml;
}

function showServicePicture() {
    var select = document.getElementById("service_type");
    var img = document.getElementById("service-picture");
    var hint = document.getElementById("service-hint");

    if (select === null) {
        return;
    }

    var selectedService = select.value;
    if (img !== null) {
        img.src = SERVICE_PICTURES[selectedService];
        img.alt = selectedService;
    }
    if (hint !== null) {
        hint.innerHTML = SERVICE_HINTS[selectedService];
    }
}

function saveRecord() {
    clearErrors(RECORD_FIELDS, "record-msg");

    var vehicle = document.getElementById("vehicle").value;
    var service = document.getElementById("service_type").value;
    var date = document.getElementById("service_date").value;
    var odometer = document.getElementById("odometer").value;
    var cost = document.getElementById("cost").value;
    var msg = document.getElementById("record-msg");
    var isValid = true;

    if (date === "") {
        document.getElementById("service_date-error").innerHTML = "Please choose a service date.";
        isValid = false;
    }

    if (odometer === "" || Number(odometer) < 0) {
        document.getElementById("odometer-error").innerHTML = "Please enter a valid odometer reading.";
        isValid = false;
    }

    if (cost === "" || Number(cost) < 0) {
        document.getElementById("cost-error").innerHTML = "Please enter a valid cost.";
        isValid = false;
    }

    if (!isValid) {
        msg.innerHTML = "Please fill in all required record fields.";
        msg.style.color = "red";
        msg.style.backgroundColor = "#fdecea";
        return false;
    }

    if (vehicle === "") {
        vehicle = "Not specified";
    }

    var records = readList(RECORDS_KEY);
    records.push({
        date: date,
        service: service,
        vehicle: vehicle,
        odometer: Number(odometer),
        cost: Number(cost)
    });
    writeList(RECORDS_KEY, records);

    document.getElementById("record-form").reset();
    showServicePicture();
    showExpenses();

    msg.innerHTML = "Maintenance record saved!";
    msg.style.color = "green";
    msg.style.backgroundColor = "#eef4fb";
    return false;
}

function deleteRecord(index) {
    var records = readList(RECORDS_KEY);
    records.splice(index, 1);
    writeList(RECORDS_KEY, records);
    showExpenses();
}

function showExpenses() {
    var records = readList(RECORDS_KEY);
    var tbody = document.getElementById("expense-rows");
    var totalEl = document.getElementById("expense-total");
    var captionEl = document.getElementById("expense-caption");
    var noteEl = document.getElementById("expense-note");
    var reminderList = document.getElementById("reminder-list");

    if (tbody !== null) {
        if (records.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">No maintenance records saved yet.</td></tr>';
            if (captionEl !== null) captionEl.innerHTML = "Maintenance Expenses (0 records)";
            if (noteEl !== null) noteEl.innerHTML = "Saved records will appear here.";
        } else {
            var rowsHtml = "";
            for (var i = 0; i < records.length; i++) {
                rowsHtml += "<tr>";
                rowsHtml += "<td>" + records[i].date + "</td>";
                rowsHtml += "<td>" + records[i].service + "</td>";
                rowsHtml += "<td>" + records[i].vehicle + "</td>";
                rowsHtml += "<td>" + records[i].odometer + "</td>";
                rowsHtml += "<td>" + records[i].cost + "</td>";
                rowsHtml += '<td><button type="button" class="delete-btn" onclick="deleteRecord(' + i + ')">Delete</button></td>';
                rowsHtml += "</tr>";
            }
            tbody.innerHTML = rowsHtml;
            if (captionEl !== null) captionEl.innerHTML = "Maintenance Expenses (" + records.length + " records)";
            if (noteEl !== null) noteEl.innerHTML = "Showing your saved maintenance records.";
        }
    }

    if (totalEl !== null) {
        totalEl.innerHTML = totalCost(records);
    }

    if (reminderList !== null) {
        var maxOdo = 0;
        for (var j = 0; j < records.length; j++) {
            if (Number(records[j].odometer) > maxOdo) {
                maxOdo = Number(records[j].odometer);
            }
        }
        reminderList.innerHTML =
            "<li><strong>Oil Change:</strong> Next due at " + (maxOdo + 5000) + " km</li>" +
            "<li><strong>Periodic Inspection:</strong> Next due at " + (maxOdo + 10000) + " km</li>" +
            "<li><strong>Brakes:</strong> Next due at " + (maxOdo + 30000) + " km</li>" +
            "<li><strong>Tires:</strong> Next due at " + (maxOdo + 40000) + " km</li>" +
            "<li><strong>Battery:</strong> Next due at " + (maxOdo + 60000) + " km</li>";
    }
}

updateMenu();
showServicePicture();
