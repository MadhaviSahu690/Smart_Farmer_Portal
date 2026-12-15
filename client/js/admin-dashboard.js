console.log("Admin Dashboard JS Loaded");

const token =
    localStorage.getItem("token");

const user =
    JSON.parse(
        localStorage.getItem("user")
    );


if (!token || !user) {
    window.location.href =
        "../login.html";
} else if (user.role !== "admin") {

    alert("Access Denied");

    window.location.href =
        "../index.html";

} else {
    document.getElementById("adminName").textContent = user.name || "";
    document.getElementById("adminEmail").textContent = user.email || "";
    document.getElementById("adminRole").textContent = user.role || "";
}


async function loadStats() {

    try {

        const response =
            await fetch(
                "/api/admin/stats",
                {
                    method: "GET",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );


        const data =
            await response.json();


        console.log(
            "Admin Stats:",
            data
        );


        if (!response.ok || !data.success) {

            alert(
                data.message ||
                "Unable to load dashboard statistics"
            );

            return;

        }


        document.getElementById(
            "totalUsers"
        ).textContent =
            data.totalUsers;


        document.getElementById(
            "totalCrops"
        ).textContent =
            data.totalCrops;


        document.getElementById(
            "totalOrders"
        ).textContent =
            data.totalOrders;

    }

    catch (error) {

        console.log(
            "Dashboard Error:",
            error
        );

        alert(
            "Server Connection Failed"
        );

    }

}


function logout() {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    window.location.href =
        "../login.html";

}


if (token && user && user.role === "admin") {
    loadStats();
}