var SERVICE_KM = {
    "Oil Change": 5000,
    "Tires": 40000,
    "Brakes": 30000,
    "Battery": 60000,
    "Periodic Inspection": 10000
};

var SERVICE_PICTURES = {
    "Oil Change": "/images/tip-oil.svg",
    "Tires": "/images/tip-tires.svg",
    "Brakes": "/images/tip-brakes.svg",
    "Battery": "/images/tip-battery.svg",
    "Periodic Inspection": "/images/tip-inspection.svg",
    "Other": "/images/tip-inspection.svg"
};

var SIGNUP_FIELDS = ["full_name", "email", "password", "confirm_password"];
var LOGIN_FIELDS = ["email", "password"];
var VEHICLE_FIELDS = ["carBrand", "carYear", "plateNumber"];
var RECORD_FIELDS = ["serviceDate", "odometer", "cost"];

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

function setFieldError(fieldId, text) {
    var field = document.getElementById(fieldId);
    field.style.borderColor = "#a31515";
    field.style.backgroundColor = "#fdecea";
    document.getElementById(fieldId + "-error").innerHTML = text;
}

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

function markServerErrors(fieldIds, messageId) {
    var found = false;
    for (var i = 0; i < fieldIds.length; i++) {
        var text = document.getElementById(fieldIds[i] + "-error").innerHTML;
        if (text != "") {
            setFieldError(fieldIds[i], text);
            found = true;
        }
    }
    var message = document.getElementById(messageId).innerHTML;
    if (message != "") {
        showError(messageId, message);
    } else if (found) {
        showError(messageId, "Please fix the fields marked in red.");
    }
}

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

function hasAllowedDomain(email) {
    var validDomain = false;
    var allowedDomains = [".COM", ".SA", ".ORG", ".NET"];
    for (var i = 0; i < allowedDomains.length; i++) {
        var place = email.length - allowedDomains[i].length;
        if (place > 0 && email.indexOf(allowedDomains[i], place) == place) {
            validDomain = true;
            break;
        }
    }
    return validDomain;
}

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

function validateSignUp() {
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
    showDone("signup-msg", "Creating your account...");
    return true;
}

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
        showLoginPicture("/images/login-error.svg", "Login failed");
        showError("login-msg", "Please fix the fields marked in red.");
        return false;
    }

    var picture = document.getElementById("login-img");
    showLoginPicture("/images/login-ok.svg", "Checking your login");
    picture.style.border = "3px solid green";
    picture.style.boxShadow = "0 0 10px green";
    showDone("login-msg", "Checking your email and password...");
    return true;
}

function showServicePicture() {
    var service = document.getElementById("serviceType").value;
    var picture = document.getElementById("service-picture");
    picture.src = SERVICE_PICTURES[service];
    picture.alt = service;

    var hint = "Choose the service that was done.";
    if (SERVICE_KM[service] != null) {
        hint = service + " is usually needed every " + SERVICE_KM[service] + " km.";
    }
    document.getElementById("service-hint").innerHTML = hint;
}

function validateVehicle() {
    var brand = document.getElementById("carBrand").value;
    var yearText = document.getElementById("carYear").value;
    var year = parseFloat(yearText);
    var plate = document.getElementById("plateNumber").value.toUpperCase();
    var lastYear = new Date().getFullYear() + 1;
    var valid = true;

    clearErrors(VEHICLE_FIELDS, "vehicle-msg");
    if (isBlank(brand)) {
        setFieldError("carBrand", "Please enter the car brand.");
        valid = false;
    }
    if (yearText == "" || year != Math.round(year) || year < 1990 || year > lastYear) {
        setFieldError("carYear", "Enter a year from 1990 to " + lastYear + ".");
        valid = false;
    }
    if (isBlank(plate) || plate.length < 2) {
        setFieldError("plateNumber", "The plate number must have at least 2 characters.");
        valid = false;
    } else if (!isPlate(plate)) {
        setFieldError("plateNumber", "Use English letters and numbers only, for example ABC 1234.");
        valid = false;
    }
    if (!valid) {
        showError("vehicle-msg", "Please fix the fields marked in red.");
        return false;
    }
    document.getElementById("plateNumber").value = plate;
    return true;
}

function validateRecord() {
    var date = document.getElementById("serviceDate").value;
    var odometerText = document.getElementById("odometer").value;
    var costText = document.getElementById("cost").value;
    var odometer = parseFloat(odometerText);
    var cost = parseFloat(costText);
    var valid = true;

    clearErrors(RECORD_FIELDS, "record-msg");
    if (date == "") {
        setFieldError("serviceDate", "Please choose the service date.");
        valid = false;
    } else if (date > todayText()) {
        setFieldError("serviceDate", "The service date cannot be in the future.");
        valid = false;
    }
    if (odometerText == "" || odometer < 0 || odometer > 2000000 || odometer != Math.round(odometer)) {
        setFieldError("odometer", "Enter the odometer reading in km, from 0 to 2000000.");
        valid = false;
    }
    if (costText == "" || cost <= 0 || cost > 1000000) {
        setFieldError("cost", "Enter a cost more than 0 SAR.");
        valid = false;
    }
    if (!valid) {
        showError("record-msg", "Please fix the fields marked in red.");
        return false;
    }
    return true;
}
