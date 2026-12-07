
// ==========================================
// LERYNOVA - SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL =
    "https://rpbzpsxaozsqqfwjmlps.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_rmdyaLpt_gTVUffLXFbkyw_5VB341ZR";

const ACCOUNT_AUTH_URL =
    `${SUPABASE_URL}/functions/v1/account-auth`;


// ==========================================
// DOM ELEMENTS
// ==========================================

const signupForm = document.getElementById("signupForm");
const signinForm = document.getElementById("signinForm");

const showSignup = document.getElementById("showSignup");
const showSignin = document.getElementById("showSignin");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const signinPhoneInput = document.getElementById("signinPhone");
const signinPasswordInput = document.getElementById("signinPassword");

const submitButton = document.getElementById("submitButton");
const buttonText = document.getElementById("buttonText");
const message = document.getElementById("message");

const signinButton = document.getElementById("signinButton");
const signinButtonText = document.getElementById("signinButtonText");
const signinMessage = document.getElementById("signinMessage");


// ==========================================
// API REQUEST
// ==========================================

async function accountAuth(payload) {

    const response = await fetch(ACCOUNT_AUTH_URL, {
        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "apikey": SUPABASE_PUBLISHABLE_KEY
        },

        body: JSON.stringify(payload)
    });

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Unable to communicate with the authentication service.");
    }

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || "Something went wrong. Please try again."
        );
    }

    return result;
}


// ==========================================
// MESSAGE DISPLAY
// ==========================================

function showMessage(element, text, type = "error") {

    if (!element) return;

    element.textContent = text;
    element.className = `message ${type}`;
    element.style.display = "block";
}


function clearMessage(element) {

    if (!element) return;

    element.textContent = "";
    element.style.display = "none";
}


// ==========================================
// FORM SWITCHING
// ==========================================

function displaySignup() {

    signupForm.hidden = false;
    signinForm.hidden = true;

    formTitle.textContent = "Create Account";
    formSubtitle.textContent = "Register to get started.";

    showSignup?.classList.add("active");
    showSignin?.classList.remove("active");

    showSignup?.setAttribute("aria-pressed", "true");
    showSignin?.setAttribute("aria-pressed", "false");

    clearMessage(message);
    clearMessage(signinMessage);
}


function displaySignin() {

    signupForm.hidden = true;
    signinForm.hidden = false;

    formTitle.textContent = "Welcome Back";
    formSubtitle.textContent = "Sign in to continue.";

    showSignin?.classList.add("active");
    showSignup?.classList.remove("active");

    showSignin?.setAttribute("aria-pressed", "true");
    showSignup?.setAttribute("aria-pressed", "false");

    clearMessage(message);
    clearMessage(signinMessage);
}


showSignup?.addEventListener("click", displaySignup);
showSignin?.addEventListener("click", displaySignin);


// ==========================================
// PASSWORD VISIBILITY
// ==========================================

function togglePasswordVisibility(buttonId, inputId) {

    const button = document.getElementById(buttonId);
    const input = document.getElementById(inputId);

    if (!button || !input) return;

    button.addEventListener("click", () => {

        const isPassword = input.type === "password";

        input.type = isPassword ? "text" : "password";

        button.textContent = isPassword ? "Hide" : "Show";

        button.setAttribute(
            "aria-label",
            isPassword ? "Hide password" : "Show password"
        );

        button.setAttribute(
            "aria-pressed",
            String(isPassword)
        );

    });
}


togglePasswordVisibility("togglePassword", "password");

togglePasswordVisibility(
    "toggleConfirmPassword",
    "confirmPassword"
);

togglePasswordVisibility(
    "toggleSigninPassword",
    "signinPassword"
);


// ==========================================
// EMAIL VALIDATION
// ==========================================

function isValidEmail(email) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

}


// ==========================================
// REGISTRATION
// ==========================================

signupForm?.addEventListener("submit", async (event) => {

    event.preventDefault();

    clearMessage(message);

    const fullName = fullNameInput.value.trim();

    const email = emailInput.value.trim().toLowerCase();

    const phone = phoneInput.value.trim();

    const password = passwordInput.value;

    const confirmPassword = confirmPasswordInput.value;


    // Check required fields.
    if (
        !fullName ||
        !email ||
        !phone ||
        !password ||
        !confirmPassword
    ) {

        showMessage(
            message,
            "Please complete all fields."
        );

        return;
    }


    // Validate full name.
    if (fullName.length < 2 || fullName.length > 100) {

        showMessage(
            message,
            "Please enter a valid full name."
        );

        return;
    }


    // Validate email.
    if (!isValidEmail(email)) {

        showMessage(
            message,
            "Please enter a valid email address."
        );

        return;
    }


    // Validate password.
    if (password.length < 8) {

        showMessage(
            message,
            "Your password must contain at least 8 characters."
        );

        return;
    }


    if (password.length > 128) {

        showMessage(
            message,
            "Your password is too long."
        );

        return;
    }


    // Confirm password.
    if (password !== confirmPassword) {

        showMessage(
            message,
            "Your passwords do not match."
        );

        return;
    }


    // Disable registration button.
    submitButton.disabled = true;

    buttonText.textContent = "Creating Account...";


    try {

        // Send registration details to Supabase.
        const result = await accountAuth({

            action: "register",

            full_name: fullName,

            email: email,

            phone: phone,

            password: password

        });


        showMessage(
            message,
            result.message,
            "success"
        );


        // Reset registration form.
        signupForm.reset();


        // Switch to sign-in after successful registration.
        setTimeout(() => {

            displaySignin();

            signinPhoneInput.value = phone;

            showMessage(
                signinMessage,
                "Your account was created. Please sign in.",
                "success"
            );

        }, 1200);


    } catch (error) {

        console.error("Registration error:", error);

        showMessage(
            message,
            error.message
        );

    } finally {

        submitButton.disabled = false;

        buttonText.textContent = "Create Account";

    }

});


// ==========================================
// LOGIN
// ==========================================

signinForm?.addEventListener("submit", async (event) => {

    event.preventDefault();

    clearMessage(signinMessage);

    const phone = signinPhoneInput.value.trim();

    const password = signinPasswordInput.value;


    // Validate fields.
    if (!phone || !password) {

        showMessage(
            signinMessage,
            "Enter your phone number and password."
        );

        return;
    }


    // Disable login button.
    signinButton.disabled = true;

    signinButtonText.textContent = "Signing In...";


    try {

        const result = await accountAuth({

            action: "login",

            phone: phone,

            password: password

        });


        // Store custom session for this browser tab.
        sessionStorage.setItem(
            "lerynova_session",
            result.token
        );


        sessionStorage.setItem(
            "loggedInUser",
            JSON.stringify(result.user)
        );


        showMessage(
            signinMessage,
            "Login successful. Redirecting...",
            "success"
        );


        // Redirect to dashboard.
        window.location.href = "dashboard.html";


    } catch (error) {

        console.error("Login error:", error);

        showMessage(
            signinMessage,
            error.message
        );

    } finally {

        signinButton.disabled = false;

        signinButtonText.textContent = "Sign In";

    }

});


// ==========================================
// INITIAL PAGE SETUP
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    if (signupForm && signinForm) {

        displaySignup();

    }

    console.log(
        "Lerynova account authentication initialized."
    );

});
