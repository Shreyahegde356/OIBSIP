
/* ==========================================
   NEXA SECURE — AUTHENTICATION SYSTEM
========================================== */

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const showRegister = document.getElementById("showRegister");
const showLogin = document.getElementById("showLogin");

const formLabel = document.getElementById("formLabel");
const formTitle = document.getElementById("formTitle");
const formDescription = document.getElementById("formDescription");

const loginMessage = document.getElementById("loginMessage");
const registerMessage = document.getElementById("registerMessage");

const STORAGE_KEY = "nexaSecureAccounts";
const SESSION_KEY = "nexaSecureUser";


// ------------------------------------------
// SWITCH BETWEEN LOGIN AND REGISTRATION
// ------------------------------------------

function showLoginForm() {

    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");

    loginTab.classList.add("active");
    registerTab.classList.remove("active");

    formLabel.textContent = "WELCOME BACK";
    formTitle.textContent = "Sign in to your space.";
    formDescription.textContent =
        "Enter your details to continue where you left off.";

    clearMessages();
}


function showRegistrationForm() {

    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");

    registerTab.classList.add("active");
    loginTab.classList.remove("active");

    formLabel.textContent = "GET STARTED";
    formTitle.textContent = "Create your own space.";
    formDescription.textContent =
        "Join Nexa Secure and create your personal account.";

    clearMessages();
}


loginTab.addEventListener("click", showLoginForm);
registerTab.addEventListener("click", showRegistrationForm);

showRegister.addEventListener("click", showRegistrationForm);
showLogin.addEventListener("click", showLoginForm);


// ------------------------------------------
// MESSAGE HANDLING
// ------------------------------------------

function displayMessage(element, message, type) {

    element.textContent = message;

    element.className = "form-message " + type;

}


function clearMessages() {

    loginMessage.textContent = "";
    registerMessage.textContent = "";

    loginMessage.className = "form-message";
    registerMessage.className = "form-message";

}


// ------------------------------------------
// PASSWORD VISIBILITY
// ------------------------------------------

document.querySelectorAll(".toggle-password").forEach((button) => {

    button.addEventListener("click", () => {

        const input = document.getElementById(
            button.dataset.target
        );

        if (!input) return;

        const isHidden = input.type === "password";

        input.type = isHidden ? "text" : "password";

        button.textContent = isHidden ? "Hide" : "Show";

        button.setAttribute(
            "aria-label",
            isHidden ? "Hide password" : "Show password"
        );

    });

});


// ------------------------------------------
// GET REGISTERED ACCOUNTS
// ------------------------------------------

function getAccounts() {

    try {

        const savedAccounts = localStorage.getItem(STORAGE_KEY);

        if (!savedAccounts) {
            return [];
        }

        const accounts = JSON.parse(savedAccounts);

        return Array.isArray(accounts) ? accounts : [];

    } catch (error) {

        throw new Error("Unable to access saved account data.");

    }

}


// ------------------------------------------
// PASSWORD HASHING
// PBKDF2 WITH SHA-256
// ------------------------------------------

async function hashPassword(password, salt) {

    if (!window.crypto || !window.crypto.subtle) {

        throw new Error(
            "Secure password hashing is unavailable. Open this project using localhost or HTTPS."
        );

    }

    const encoder = new TextEncoder();

    const passwordData = encoder.encode(password);

    const saltData = salt || window.crypto.getRandomValues(
        new Uint8Array(16)
    );

    const keyMaterial = await window.crypto.subtle.importKey(
        "raw",
        passwordData,
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    const derivedBits = await window.crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: saltData,
            iterations: 310000,
            hash: "SHA-256"
        },
        keyMaterial,
        256
    );

    const hashArray = Array.from(new Uint8Array(derivedBits));

    const saltArray = Array.from(saltData);

    return {
        hash: hashArray.map(byte =>
            byte.toString(16).padStart(2, "0")
        ).join(""),

        salt: saltArray.map(byte =>
            byte.toString(16).padStart(2, "0")
        ).join("")
    };

}


// ------------------------------------------
// CONVERT STORED SALT BACK TO BYTES
// ------------------------------------------

function saltToBytes(saltString) {

    if (
        typeof saltString !== "string" ||
        !/^[0-9a-f]{32}$/i.test(saltString)
    ) {

        throw new Error("Invalid account data.");

    }

    const bytes = new Uint8Array(16);

    for (let i = 0; i < 16; i++) {

        bytes[i] = parseInt(
            saltString.slice(i * 2, i * 2 + 2),
            16
        );

    }

    return bytes;

}


// ------------------------------------------
// REGISTER NEW ACCOUNT
// ------------------------------------------

registerForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    clearMessages();

    const name = document
        .getElementById("registerName")
        .value.trim();

    const email = document
        .getElementById("registerEmail")
        .value.trim()
        .toLowerCase();

    const password = document
        .getElementById("registerPassword")
        .value;

    const confirmPassword = document
        .getElementById("confirmPassword")
        .value;

    const submitButton = registerForm.querySelector(
        'button[type="submit"]'
    );

    if (name.length < 2) {

        displayMessage(
            registerMessage,
            "Please enter a valid name.",
            "error"
        );

        return;

    }

    if (password.length < 8) {

        displayMessage(
            registerMessage,
            "Your password must contain at least 8 characters.",
            "error"
        );

        return;

    }

    if (password !== confirmPassword) {

        displayMessage(
            registerMessage,
            "Your passwords do not match.",
            "error"
        );

        return;

    }

    submitButton.disabled = true;
    submitButton.textContent = "Creating Account...";

    try {

        const accounts = getAccounts();

        const existingAccount = accounts.find(
            account => account.email === email
        );

        if (existingAccount) {

            displayMessage(
                registerMessage,
                "An account with this email already exists.",
                "error"
            );

            return;

        }

        const passwordData = await hashPassword(password);

        const newAccount = {
            name: name,
            email: email,
            passwordHash: passwordData.hash,
            salt: passwordData.salt,
            createdAt: new Date().toISOString()
        };

        accounts.push(newAccount);

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(accounts)
        );

        registerForm.reset();

        displayMessage(
            registerMessage,
            "Account created successfully! You can now sign in.",
            "success"
        );

    } catch (error) {

        displayMessage(
            registerMessage,
            error.message || "Unable to create your account.",
            "error"
        );

    } finally {

        submitButton.disabled = false;
        submitButton.innerHTML = 'Create My Account <span>→</span>';

    }

});


// ------------------------------------------
// LOGIN EXISTING USER
// ------------------------------------------

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    clearMessages();

    const email = document
        .getElementById("loginEmail")
        .value.trim()
        .toLowerCase();

    const password = document
        .getElementById("loginPassword")
        .value;

    const submitButton = loginForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Checking...";

    try {

        const accounts = getAccounts();

        const account = accounts.find(
            user => user.email === email
        );

        if (!account) {

            displayMessage(
                loginMessage,
                "Invalid email or password.",
                "error"
            );

            return;

        }

        const passwordData = await hashPassword(
            password,
            saltToBytes(account.salt)
        );

        if (passwordData.hash !== account.passwordHash) {

            displayMessage(
                loginMessage,
                "Invalid email or password.",
                "error"
            );

            return;

        }

        // Store only the signed-in user's display information.
        // Never store the password in the session.

        sessionStorage.setItem(
            SESSION_KEY,
            JSON.stringify({
                name: account.name,
                email: account.email
            })
        );

        window.location.href = "dashboard.html";

    } catch (error) {

        displayMessage(
            loginMessage,
            error.message || "Unable to sign in. Please try again.",
            "error"
        );

    } finally {

        submitButton.disabled = false;
        submitButton.innerHTML = 'Sign In <span>→</span>';

    }

});
