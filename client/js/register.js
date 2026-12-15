console.log("Register JS Loaded");

const registerForm = document.getElementById("registerForm");

if (!registerForm) {
    console.error("Register form not found!");
} else {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("name")?.value.trim();
        const email = document.getElementById("email")?.value.trim();
        const password = document.getElementById("password")?.value;
        const role = document.getElementById("role")?.value;

        if (!name || !email || !password || !role) {
            alert("Please fill all required fields.");
            return;
        }

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password, role })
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
                alert(data.message || `Registration failed (HTTP ${response.status}).`);
                return;
            }

            alert(data.message || "Registration successful.");
            window.location.href = "/login.html";
        } catch (error) {
            console.error("Registration error:", error);
            alert(error.message || "Unable to connect to the server.");
        }
    });
}