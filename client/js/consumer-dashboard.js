console.log("Consumer Dashboard JS Loaded");

// ==========================================
// GET LOGIN USER AND TOKEN
// ==========================================

const token = localStorage.getItem("token");
const userData = localStorage.getItem("user");

// User login nahi hai
const user = userData ? JSON.parse(userData) : null;

if (!token || !user) {
    window.location.href = "../login.html";
}

// ==========================================
// SHOW USER PROFILE
// ==========================================

const userNameElement = document.getElementById("userName");
const userEmailElement = document.getElementById("userEmail");
const userRoleElement = document.getElementById("userRole");

if (user && userNameElement) {
    userNameElement.innerText = user.name || "Consumer";
}

if (user && userEmailElement) {
    userEmailElement.innerText = user.email || "";
}

if (user && userRoleElement) {
    userRoleElement.innerText = user.role || "consumer";
}


// ==========================================
// LOAD MY ORDERS
// ==========================================

async function loadMyOrders() {

    try {

        console.log("Fetching consumer orders...");

        const response = await fetch(
            "/api/orders/my-orders",
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        console.log("Orders API Status:", response.status);

        const data = await response.json();

        console.log("Orders API Response:", data);


        // ==========================================
        // API ERROR
        // ==========================================

        if (!response.ok) {

            console.log(
                "Orders API Error:",
                data.message
            );

            showOrderStats([], 0, 0, 0);

            return;
        }


        // ==========================================
        // SUCCESS
        // ==========================================

        if (data.success) {

            const orders = data.orders || [];

            console.log(
                "Consumer Orders:",
                orders
            );


            // ==========================================
            // TOTAL ORDERS
            // ==========================================

            const totalOrders = orders.length;


            // ==========================================
            // PENDING ORDERS
            // ==========================================

            const pendingOrders = orders.filter(
                function (order) {

                    return String(order.status)
                        .toLowerCase() === "pending";

                }
            ).length;


            // ==========================================
            // COMPLETED ORDERS
            // ==========================================

            const completedOrders = orders.filter(
                function (order) {

                    return String(order.status)
                        .toLowerCase() === "completed";

                }
            ).length;


            // ==========================================
            // TOTAL SPENT
            // ==========================================

            const totalSpent = orders.reduce(
                function (total, order) {

                    return total +
                        Number(order.total_price || 0);

                },
                0
            );


            console.log(
                "Total Orders:",
                totalOrders
            );

            console.log(
                "Pending Orders:",
                pendingOrders
            );

            console.log(
                "Completed Orders:",
                completedOrders
            );

            console.log(
                "Total Spent:",
                totalSpent
            );


            // ==========================================
            // SHOW DATA
            // ==========================================

            showOrderStats(
                orders,
                pendingOrders,
                completedOrders,
                totalSpent
            );

        }

        else {

            console.log(
                "API Success False:",
                data.message
            );

            showOrderStats([], 0, 0, 0);

        }

    }

    catch (error) {

        console.log(
            "Load Orders Error:",
            error
        );

        showOrderStats([], 0, 0, 0);

    }

}


// ==========================================
// SHOW ORDER STATISTICS
// ==========================================

function showOrderStats(
    orders,
    pendingOrders,
    completedOrders,
    totalSpent
) {


    // ==========================================
    // MY ORDERS
    // ==========================================

    const myOrdersElement =
        document.getElementById("myOrders");

    if (myOrdersElement) {

        myOrdersElement.innerText =
            orders.length;

    }


    // ==========================================
    // PENDING ORDERS
    // ==========================================

    const pendingOrdersElement =
        document.getElementById("pendingOrders");

    if (pendingOrdersElement) {

        pendingOrdersElement.innerText =
            pendingOrders;

    }


    // ==========================================
    // COMPLETED ORDERS
    // ==========================================

    const completedOrdersElement =
        document.getElementById("completedOrders");

    if (completedOrdersElement) {

        completedOrdersElement.innerText =
            completedOrders;

    }


    // ==========================================
    // TOTAL SPENT
    // ==========================================

    const totalSpentElement =
        document.getElementById("totalSpent");

    if (totalSpentElement) {

        totalSpentElement.innerText =
            "₹" +
            Number(totalSpent)
                .toLocaleString("en-IN");

    }

}


// ==========================================
// LOGOUT
// ==========================================

function logout() {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    window.location.href =
        "../login.html";

}


// ==========================================
// START DASHBOARD
// ==========================================

if (token && user) {
    loadMyOrders();
}