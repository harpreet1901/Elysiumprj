// public/js/form.js
// Robust shared handler for signup & login pages

// Helper: safe DOM query
const $ = (sel) => document.querySelector(sel);

// Loader (may not exist on every page)
const loaderEl = $(".loader");

// Show alert helper (works if .alert-box exists)
function showAlert(msg, isSuccess = false) {
  const box = $(".alert-box");
  const msgEl = $(".alert-msg");
  if (!box || !msgEl) {
    // fallback
    alert(msg);
    return;
  }
  msgEl.textContent = msg;
  box.style.background = isSuccess ? "#28a745" : "";
  box.classList.add("show");
  setTimeout(() => box.classList.remove("show"), 3000);
}

// Send data to server and handle response
async function sendData(path, data) {
  try {
    if (loaderEl) loaderEl.style.display = "block";
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (loaderEl) loaderEl.style.display = "none";

    if (json.alert) {
      showAlert(json.alert, false);
      return json;
    }

    // success
    sessionStorage.setItem("user", JSON.stringify(json));
    showAlert("Success — redirecting...", true);
    setTimeout(() => (window.location.href = "index.html"), 1200);
    return json;
  } catch (err) {
    if (loaderEl) loaderEl.style.display = "none";
    console.error("sendData error:", err);
    showAlert("Unable to connect to server. Try again later.");
    throw err;
  }
}

// Redirect if session exists (simple)
window.addEventListener("load", () => {
  try {
    const user = JSON.parse(sessionStorage.getItem("user") || "null");
    if (user && user.email) {
      // If user already logged in, go to index
      // (optional: you can remove redirect or make conditional)
      // location.replace("index.html");
    }
  } catch (e) {
    // ignore parse errors
  }
});

// Wiring: find the correct submit button on the page.
// Login page uses id="login-btn" in some files, signup uses class="submit-btn".
const submitBtn =
  $(".submit-btn") || document.getElementById("login-btn") || null;

// Prepare inputs (may be null on pages where they don't exist)
const nameInput = $("#name");
const emailInput = $("#email");
const passwordInput = $("#password");
const numberInput = $("#number");
const tacInput = $("#terms-and-cond");
const notificationInput = $("#notification");

// If no submit button on page, silently do nothing
if (submitBtn) {
  submitBtn.addEventListener("click", async (e) => {
    // Determine if this is signup (name input exists) or login
    const isSignup = !!nameInput;

    if (isSignup) {
      // Basic validations
      const name = nameInput.value.trim();
      const email = (emailInput && emailInput.value.trim()) || "";
      const password = (passwordInput && passwordInput.value) || "";
      const number = (numberInput && numberInput.value.trim()) || "";
      const tac = tacInput ? tacInput.checked : false;
      const notification = notificationInput ? notificationInput.checked : false;

      if (name.length < 3) return showAlert("Name must be at least 3 characters");
      if (!email) return showAlert("Please enter your email");
      if (password.length < 8) return showAlert("Password must be at least 8 characters");
      if (!number) return showAlert("Please enter your phone number");
      if (!Number(number) || number.length < 10) return showAlert("Invalid phone number");
      if (!tac) return showAlert("You must agree to our terms and conditions");

      // send
      await sendData("/signup", {
        name,
        email,
        password,
        number,
        tac,
        notification,
        seller: false,
      });
    } else {
      // Login
      const email = (emailInput && emailInput.value.trim()) || "";
      const password = (passwordInput && passwordInput.value) || "";
      if (!email || !password) return showAlert("Please fill out all fields");
      await sendData("/login", { email, password });
    }
  });
}
