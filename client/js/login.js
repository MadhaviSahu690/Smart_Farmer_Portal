console.log("Login JS Loaded");

const loginForm = document.getElementById("loginForm");

if (!loginForm) {
    console.error("Login form not found!");
} else {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email")?.value.trim();
        const password = document.getElementById("password")?.value;

        if (!email || !password) {
            alert("Please enter email and password.");
            return;
        }

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const rawResponse = await response.text();
            let data;

            try {
                data = JSON.parse(rawResponse);
            } catch {
                throw new Error(
                    `Server returned an invalid response (HTTP ${response.status}). Check the backend terminal.`
                );
            }

            if (!response.ok || data.success === false) {
                alert(data.message || `Login failed (HTTP ${response.status}).`);
                return;
            }

            if (!data.token || !data.user) {
                console.error("Unexpected login response:", data);
                alert("Login response is missing the user or token.");
                return;
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            const role = String(data.user.role || "").toLowerCase();

            alert(data.message || "Login successful.");

            if (role === "admin") {
                window.location.href = "/pages/admin-dashboard.html";
            } else if (role === "farmer" || role === "user") {
                window.location.href = "/pages/farmer-dashboard.html";
            } else if (role === "consumer") {
                window.location.href = "/pages/consumer-dashboard.html";
            } else {
                alert(`Unknown user role: ${role || "not set"}`);
            }
        } catch (error) {
            console.error("Login error:", error);
            alert(error.message || "Unable to connect to the server.");
        }
    });
}

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

if (passwordInput && togglePassword) {
    togglePassword.addEventListener("click", () => {
        const showPassword = passwordInput.type === "password";
        passwordInput.type = showPassword ? "text" : "password";
        togglePassword.textContent = showPassword ? "🙈" : "👁️";
    });
}
