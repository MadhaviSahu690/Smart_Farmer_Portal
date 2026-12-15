const user = JSON.parse(localStorage.getItem("user") || "null");

if (!user) {
    window.location.href = "../login.html";
} else {
    document.getElementById("userName").innerText = user.name || "";
    document.getElementById("userEmail").innerText = user.email || "";
    document.getElementById("userRole").innerText = user.role || "";
}

// Load Total Crops
async function loadCropCount() {

    const token = localStorage.getItem("token");

    try {

        const response = await fetch(
            "/api/crops/my-count",
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        console.log("Crop Count:", data);

        if (data.success) {

            document.getElementById("totalCrops").innerText =
                data.totalCrops;

        }

    } catch (error) {

        console.log(error);

        document.getElementById("totalCrops").innerText = "0";

    }

}
// Load Pending Orders
async function loadPendingOrders() {

    const token =
        localStorage.getItem("token");

    try {

        const response = await fetch(
            "/api/orders/pending-count",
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
            "Pending Orders:",
            data
        );

        if (data.success) {

            document.getElementById(
                "pendingOrders"
            ).innerText =
                data.pendingOrders;

        }

    }

    catch (error) {

        console.log(error);

    }

}
// Load Total Sales
async function loadTotalSales() {

    const token =
        localStorage.getItem("token");

    try {

        const response = await fetch(
            "/api/orders/sales",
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
            "Total Sales:",
            data
        );

        if (data.success) {

            document.getElementById(
                "totalSales"
            ).innerText =
                "₹" + Number(
                    data.totalSales
                ).toLocaleString("en-IN");

        }

    } catch (error) {

        console.log(error);

    }

}

// Logout

function logout() {

    localStorage.clear();

    window.location.href = "../login.html";

}
if (user) {
    loadCropCount();
    loadPendingOrders();
    loadTotalSales();
}