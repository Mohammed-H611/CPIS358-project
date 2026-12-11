// External script shared by all pages of Smart Car Maintenance & Expense Tracker.
// This is a static website with no server, so all data stays in the browser (localStorage).
// localStorage saves text only, so JSON turns our lists into text and back.

var USERS_KEY = "sct_accounts";
var SESSION_KEY = "sct_session";
var VEHICLES_KEY = "sct_vehicles";
var RECORDS_KEY = "sct_records";

// Shown in the expense table until the user saves a first record of their own.
var SAMPLE_RECORDS = [
    { date: "2026-03-12", service: "Oil Change", vehicle: "", odometer: 80000, cost: 180 },
    { date: "2026-06-05", service: "Tires", vehicle: "", odometer: 84500, cost: 1200 },
    { date: "2026-09-20", service: "Brakes", vehicle: "", odometer: 88200, cost: 350 }
];

// How many kilometers each service usually lasts, used for the reminders.
var SERVICE_KM = {
    "Oil Change": 5000,
    "Tires": 40000,
    "Brakes": 30000,
    "Battery": 60000,
    "Periodic Inspection": 10000
};

// The picture shown for each service type.
var SERVICE_PICTURES = {
    "Oil Change": "tip-oil.svg",
    "Tires": "tip-tires.svg",
    "Brakes": "tip-brakes.svg",
    "Battery": "tip-battery.svg",
    "Periodic Inspection": "tip-inspection.svg",
    "Other": "tip-inspection.svg"
};

var EXPENSIVE_COST = 1000;

/* ---------- Helper functions ---------- */

function readList(key) {
    var list = JSON.parse(localStorage.getItem(key));
    if (list == null) {
        return [];
    }
    return list;
}

function saveList(key, list) {
    localStorage.setItem(key, JSON.stringify(list));
}

function getSession() {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
}

function saveSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));
}

function totalCost(records) {
    var sum = 0;
    for (var i = 0; i < records.length; i++) {
        sum = sum + records[i].cost;
    }
    return Math.round(sum * 100) / 100;
}

// Today's date as text, for example "2026-11-14", the same form a date input uses.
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

function showMessage(id, text, color, background) {
    var message = document.getElementById(id);
    message.innerHTML = text;
    message.style.color = color;
    message.style.backgroundColor = background;
}

function showError(id, text) {
    showMessage(id, text, "#a31515", "#fdecea");
}

function showDone(id, text) {
    showMessage(id, text, "#1e6b34", "#e6f4ea");
}

// Stops typed text such as <b> from being read as HTML when it is put in innerHTML.
function safeText(text) {
    var result = "";
    for (var i = 0; i < text.length; i++) {
        var letter = text.charAt(i);
        if (letter == "<") {
            result = result + "&lt;";
        } else if (letter == "&") {
            result = result + "&amp;";
        } else {
            result = result + letter;
        }
    }
    return result;
}

/* ---------- Form validation ---------- */

// Marks a field in red and writes the problem under it.
function setFieldError(fieldId, text) {
    var field = document.getElementById(fieldId);
    field.style.borderColor = "#a31515";
    field.style.backgroundColor = "#fdecea";
    document.getElementById(fieldId + "-error").innerHTML = text;
}

// Called by onfocus, so the red mark goes away when the user fixes the field.
function clearFieldError(fieldId) {
    var field = document.getElementById(fieldId);
    field.style.borderColor = "";
    field.style.backgroundColor = "";
    document.getElementById(fieldId + "-error").innerHTML = "";
}

function clearErrors(fieldIds, messageId) {
    for (var i = 0; i < fieldIds.length; i++) {
        clearFieldError(fieldIds[i]);
    }
    document.getElementById(messageId).innerHTML = "";
}

// True when the text is empty or only spaces.
function isBlank(text) {
    for (var i = 0; i < text.length; i++) {
        if (text.charAt(i) != " ") {
            return false;
        }
    }
    return true;
}

function hasDigit(text) {
    for (var i = 0; i < text.length; i++) {
        var letter = text.charAt(i);
        if (letter >= "0" && letter <= "9") {
            return true;
        }
    }
    return false;
}

// A simple email check: one "@" with text before it, then a "." with text after it.
function isEmail(text) {
    var at = -1;
    var dot = -1;
    var atCount = 0;
    for (var i = 0; i < text.length; i++) {
        var letter = text.charAt(i);
        if (letter == " ") {
            return false;
        }
        if (letter == "@") {
            at = i;
            atCount = atCount + 1;
        }
        if (letter == "." && at != -1) {
            dot = i;
        }
    }
    return atCount == 1 && at > 0 && dot > at + 1 && dot < text.length - 1;
}

// The email must end with one of the allowed domains, for example name@mail.com.
function hasAllowedDomain(email) {
    var validDomain = false;
    var allowedDomains = [".COM", ".SA", ".ORG", ".NET"];
    for (var i = 0; i < allowedDomains.length; i++) {
        if (email.indexOf(allowedDomains[i]) != -1) {
            validDomain = true;
            break;
        }
    }
    return validDomain;
}

// Plate numbers may only have English letters, digits and spaces.
function isPlate(text) {
    for (var i = 0; i < text.length; i++) {
        var letter = text.charAt(i);
        var isLetter = letter >= "A" && letter <= "Z";
        var isNumber = letter >= "0" && letter <= "9";
        if (!isLetter && !isNumber && letter != " ") {
            return false;
        }
    }
    return true;
}

/* ---------- Master page ---------- */

function setupUserMenu() {
    var session = getSession();
    if (session == null) {
        return;
    }
    document.getElementById("menu-login").style.display = "none";
    document.getElementById("menu-signup").style.display = "none";
    document.getElementById("menu-user").style.display = "inline-block";
    document.getElementById("menu-logout").style.display = "inline-block";
    document.getElementById("user-name").innerHTML = "Hi, " + safeText(session.name);
}

function logOut() {
    localStorage.removeItem(SESSION_KEY);
    window.location = "index.html";
}

/* ---------- Login and sign up ---------- */

var SIGNUP_FIELDS = ["full_name", "email", "password", "confirm_password"];
var LOGIN_FIELDS = ["email", "password"];

function togglePasswords() {
    var type = "password";
    if (document.getElementById("show-password").checked) {
        type = "text";
    }
    document.getElementById("password").type = type;
    var confirmBox = document.getElementById("confirm_password");
    if (confirmBox != null) {
        confirmBox.type = type;
    }
}

// Demo only: the password is saved as plain text in this browser, which is why
// the login and sign up pages tell the user not to use a real password.
// A real website would check passwords on a server.
function signUp() {
    var name = document.getElementById("full_name").value;
    var email = document.getElementById("email").value.toUpperCase();
    var password = document.getElementById("password").value;
    var confirmed = document.getElementById("confirm_password").value;
    var valid = true;

    clearErrors(SIGNUP_FIELDS, "signup-msg");
    if (isBlank(name)) {
        setFieldError("full_name", "Please enter your name.");
        valid = false;
    } else if (name.length < 3) {
        setFieldError("full_name", "The name must have at least 3 letters.");
        valid = false;
    } else if (hasDigit(name)) {
        setFieldError("full_name", "The name cannot have numbers.");
        valid = false;
    }
    if (!isEmail(email)) {
        setFieldError("email", "Please enter a correct email, for example name@mail.com.");
        valid = false;
    } else if (!hasAllowedDomain(email)) {
        setFieldError("email", "Please enter a valid email domain (.com, .sa, .org or .net).");
        valid = false;
    }
    if (password.length < 8) {
        setFieldError("password", "The password must have at least 8 characters.");
        valid = false;
    } else if (!hasDigit(password)) {
        setFieldError("password", "The password must have at least one number.");
        valid = false;
    }
    if (confirmed == "") {
        setFieldError("confirm_password", "Please type the password again.");
        valid = false;
    } else if (password != confirmed) {
        setFieldError("confirm_password", "The two passwords do not match.");
        valid = false;
    }
    if (!valid) {
        showError("signup-msg", "Please fix the fields marked in red.");
        return false;
    }

    var users = readList(USERS_KEY);
    for (var i = 0; i < users.length; i++) {
        if (users[i].email == email) {
            setFieldError("email", "This email already has an account.");
            showError("signup-msg", "This email already has an account. Please log in.");
            return false;
        }
    }
    var user = { name: name, email: email, password: password };
    users[users.length] = user;
    saveList(USERS_KEY, users);
    saveSession(user);
    window.alert("Account created successfully!");
    window.location = "tracker.html";
    return false;
}

// Changes the picture above the login form to show the result.
function showLoginPicture(src, text) {
    var picture = document.getElementById("login-img");
    picture.src = src;
    picture.alt = text;
}

function validateLogin() {
    var email = document.getElementById("email").value.toUpperCase();
    var password = document.getElementById("password").value;
    var valid = true;

    clearErrors(LOGIN_FIELDS, "login-msg");
    if (email == "" || password == "") {
        window.alert("Please fill in all fields.");
    }
    if (!isEmail(email)) {
        setFieldError("email", "Please enter a correct email, for example name@mail.com.");
        valid = false;
    } else if (!hasAllowedDomain(email)) {
        setFieldError("email", "Please enter a valid email domain (.com, .sa, .org or .net).");
        valid = false;
    }
    if (password == "") {
        setFieldError("password", "Please enter your password.");
        valid = false;
    }
    if (!valid) {
        showLoginPicture("login-error.svg", "Login failed");
        showError("login-msg", "Please fix the fields marked in red.");
        return false;
    }

    var users = readList(USERS_KEY);
    for (var i = 0; i < users.length; i++) {
        if (users[i].email == email && users[i].password == password) {
            var picture = document.getElementById("login-img");
            showLoginPicture("login-ok.svg", "Login successful");
            picture.style.border = "3px solid green";
            picture.style.boxShadow = "0 0 10px green";
            showDone("login-msg", "Logged in successfully!");
            saveSession(users[i]);
            window.alert("Logged in successfully!");
            window.location = "tracker.html";
            return false;
        }
    }
    showLoginPicture("login-error.svg", "Login failed");
    showError("login-msg", "Wrong email or password.");
    return false;
}

/* ---------- Tracker ---------- */

var VEHICLE_FIELDS = ["car_brand", "car_year", "plate_number"];
var RECORD_FIELDS = ["service_date", "odometer", "cost"];

function showVehicles() {
    var vehicles = readList(VEHICLES_KEY);
    var rows = "";
    var options = "<option value=\"\">Not specified</option>";

    for (var i = 0; i < vehicles.length; i++) {
        var brand = safeText(vehicles[i].brand);
        var plate = safeText(vehicles[i].plate);
        rows = rows + "<tr><td>" + brand + "</td><td>" + vehicles[i].year + "</td>" +
            "<td><span class=\"swatch\" style=\"background-color: " + vehicles[i].color + ";\"></span></td>" +
            "<td>" + plate + "</td>" +
            "<td><button type=\"button\" class=\"delete-btn\" onclick=\"deleteVehicle(" + i + ")\">Delete</button></td></tr>";
        options = options + "<option>" + brand + " (" + plate + ")</option>";
    }

    document.getElementById("vehicle-rows").innerHTML = rows;
    document.getElementById("vehicle").innerHTML = options;
    if (vehicles.length == 0) {
        document.getElementById("vehicle-table").style.display = "none";
    } else {
        document.getElementById("vehicle-table").style.display = "table";
    }
}

function showExpenses() {
    var saved = readList(RECORDS_KEY);
    var usingSamples = saved.length == 0;
    var records = saved;
    if (usingSamples) {
        records = SAMPLE_RECORDS;
    }

    var rows = "";
    var highest = 0;
    for (var i = 0; i < records.length; i++) {
        var vehicle = "-";
        if (records[i].vehicle != "") {
            vehicle = safeText(records[i].vehicle);
        }
        var action = "-";
        if (!usingSamples) {
            action = "<button type=\"button\" class=\"delete-btn\" onclick=\"deleteRecord(" + i + ")\">Delete</button>";
        }
        var rowStyle = "";
        if (records[i].cost >= EXPENSIVE_COST) {
            rowStyle = " style=\"color: #a31515; font-weight: bold;\"";
        }
        if (records[i].cost > records[highest].cost) {
            highest = i;
        }
        rows = rows + "<tr" + rowStyle + "><td>" + records[i].date + "</td><td>" + records[i].service + "</td>" +
            "<td>" + vehicle + "</td><td>" + records[i].odometer + "</td>" +
            "<td>" + records[i].cost + "</td><td>" + action + "</td></tr>";
    }

    document.getElementById("expense-rows").innerHTML = rows;
    document.getElementById("expense-total").innerHTML = totalCost(records);
    document.getElementById("expense-note").innerHTML = "Most expensive service: <strong>" + records[highest].service +
        "</strong> on " + records[highest].date + " (" + records[highest].cost + " SAR). Rows in red cost " +
        EXPENSIVE_COST + " SAR or more.";
    if (usingSamples) {
        document.getElementById("expense-caption").innerHTML = "Sample Maintenance Expenses (example data)";
    } else {
        document.getElementById("expense-caption").innerHTML = "Your Maintenance Expenses";
    }
    showReminders();
}

// Builds one reminder for the latest record of each service on each vehicle.
function showReminders() {
    var records = readList(RECORDS_KEY);
    var items = "";

    for (var i = 0; i < records.length; i++) {
        var km = SERVICE_KM[records[i].service];
        if (km == null) {
            continue;
        }
        // Skip this record if a newer one exists for the same service and vehicle.
        var isLatest = true;
        var currentKm = records[i].odometer;
        for (var j = 0; j < records.length; j++) {
            if (records[j].vehicle == records[i].vehicle) {
                if (records[j].odometer > currentKm) {
                    currentKm = records[j].odometer;
                }
                if (j != i && records[j].service == records[i].service && records[j].odometer > records[i].odometer) {
                    isLatest = false;
                }
            }
        }
        if (!isLatest) {
            continue;
        }

        var dueKm = records[i].odometer + km;
        var left = dueKm - currentKm;
        var status = "On time";
        var color = "#1e6b34";
        if (left <= 0) {
            status = "Overdue";
            color = "#a31515";
        } else if (left <= 1000) {
            status = "Due soon";
            color = "#b26a00";
        }
        var vehicle = "your car";
        if (records[i].vehicle != "") {
            vehicle = safeText(records[i].vehicle);
        }
        items = items + "<li style=\"border-left-color: " + color + ";\"><strong style=\"color: " + color + ";\">" +
            status + ":</strong> next " + records[i].service + " for " + vehicle + " at " + dueKm + " km" +
            " (last done at " + records[i].odometer + " km).</li>";
    }

    if (items == "") {
        items = "<li>Save a maintenance record to see when your next service is due.</li>";
    }
    document.getElementById("reminder-list").innerHTML = items;
}

// Called by onchange on the Service Type list: shows a matching picture and hint.
function showServicePicture() {
    var service = document.getElementById("service_type").value;
    var picture = document.getElementById("service-picture");
    picture.src = SERVICE_PICTURES[service];
    picture.alt = service;

    var hint = "Choose the service that was done.";
    if (SERVICE_KM[service] != null) {
        hint = service + " is usually needed every " + SERVICE_KM[service] + " km.";
    }
    document.getElementById("service-hint").innerHTML = hint;
}

// Makes a new list that has every item except the one at the given position.
function removeItem(list, position) {
    var kept = [];
    for (var i = 0; i < list.length; i++) {
        if (i != position) {
            kept[kept.length] = list[i];
        }
    }
    return kept;
}

function deleteVehicle(position) {
    saveList(VEHICLES_KEY, removeItem(readList(VEHICLES_KEY), position));
    showVehicles();
    showDone("vehicle-msg", "Vehicle deleted.");
}

function deleteRecord(position) {
    saveList(RECORDS_KEY, removeItem(readList(RECORDS_KEY), position));
    showExpenses();
    showDone("record-msg", "Record deleted.");
}

function saveVehicle() {
    var brand = document.getElementById("car_brand").value;
    var yearText = document.getElementById("car_year").value;
    var year = parseFloat(yearText);
    var plate = document.getElementById("plate_number").value.toUpperCase();
    var lastYear = new Date().getFullYear() + 1;
    var valid = true;

    clearErrors(VEHICLE_FIELDS, "vehicle-msg");
    if (isBlank(brand)) {
        setFieldError("car_brand", "Please enter the car brand.");
        valid = false;
    }
    if (yearText == "" || year != Math.round(year) || year < 1990 || year > lastYear) {
        setFieldError("car_year", "Enter a year from 1990 to " + lastYear + ".");
        valid = false;
    }
    if (isBlank(plate) || plate.length < 2) {
        setFieldError("plate_number", "The plate number must have at least 2 characters.");
        valid = false;
    } else if (!isPlate(plate)) {
        setFieldError("plate_number", "Use English letters and numbers only, for example ABC 1234.");
        valid = false;
    }
    if (!valid) {
        showError("vehicle-msg", "Please fix the fields marked in red.");
        return false;
    }

    var vehicles = readList(VEHICLES_KEY);
    for (var i = 0; i < vehicles.length; i++) {
        if (vehicles[i].plate == plate) {
            setFieldError("plate_number", "This plate number is already saved.");
            showError("vehicle-msg", "A vehicle with this plate number is already saved.");
            return false;
        }
    }
    vehicles[vehicles.length] = {
        brand: brand,
        year: year,
        color: document.getElementById("car_color").value,
        plate: plate
    };
    saveList(VEHICLES_KEY, vehicles);

    document.getElementById("car_brand").value = "";
    document.getElementById("plate_number").value = "";
    showVehicles();
    showDone("vehicle-msg", "Vehicle saved.");
    return false;
}

function saveRecord() {
    var date = document.getElementById("service_date").value;
    var odometerText = document.getElementById("odometer").value;
    var costText = document.getElementById("cost").value;
    var odometer = parseFloat(odometerText);
    var cost = parseFloat(costText);
    var valid = true;

    clearErrors(RECORD_FIELDS, "record-msg");
    if (date == "") {
        setFieldError("service_date", "Please choose the service date.");
        valid = false;
    } else if (date > todayText()) {
        setFieldError("service_date", "The service date cannot be in the future.");
        valid = false;
    }
    if (odometerText == "" || odometer < 0 || odometer > 2000000) {
        setFieldError("odometer", "Enter the odometer reading in km, from 0 to 2000000.");
        valid = false;
    }
    if (costText == "" || cost <= 0) {
        setFieldError("cost", "Enter a cost more than 0 SAR.");
        valid = false;
    }
    if (!valid) {
        showError("record-msg", "Please fix the fields marked in red.");
        return false;
    }

    var records = readList(RECORDS_KEY);
    records[records.length] = {
        date: date,
        service: document.getElementById("service_type").value,
        vehicle: document.getElementById("vehicle").value,
        odometer: odometer,
        cost: cost,
        location: document.getElementById("record-form").service_location.value,
        notes: document.getElementById("notes").value
    };
    saveList(RECORDS_KEY, records);

    document.getElementById("service_date").value = "";
    document.getElementById("odometer").value = "";
    document.getElementById("cost").value = "";
    document.getElementById("notes").value = "";
    showExpenses();
    showDone("record-msg", "Record saved. See the Expense Summary and Service Reminders below.");
    return false;
}

setupUserMenu();
