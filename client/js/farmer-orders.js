console.log("Farmer Orders JS Loaded");

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));

const ordersContainer = document.getElementById("ordersContainer");
const noOrders = document.getElementById("noOrders");

if (!token || !user) {
    window.location.href = "../login.html";
}

async function loadFarmerOrders() {
    try {
        const response = await fetch(
            "/api/orders/received",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        console.log("Received Orders:", data);

        if (!response.ok) {
            alert(data.message || "Unable to load orders");
            return;
        }

        displayOrders(data.orders);
    } catch (error) {
        console.log(error);
        alert("Server Connection Failed");
    }
}

function displayOrders(orders) {
    ordersContainer.innerHTML = "";

    if (!orders || orders.length === 0) {
        noOrders.classList.remove("hidden");
        return;
    }

    noOrders.classList.add("hidden");

    orders.forEach(order => {
        const card = document.createElement("div");

        card.className =
            "bg-white shadow-lg rounded-xl p-6 mb-5";

        card.innerHTML = `
            <h3 class="text-2xl font-bold text-green-700 mb-4">
                🌾 ${order.crop_name}
            </h3>

            <p class="mb-2">
                <strong>Crop Type:</strong>
                ${order.crop_type || "N/A"}
            </p>

            <p class="mb-2">
                <strong>Buyer ID:</strong>
                ${order.buyer_id}
            </p>

            <p class="mb-2">
                <strong>Quantity:</strong>
                ${order.quantity} Kg
            </p>

            <p class="mb-2">
                <strong>Total Price:</strong>
                ₹${order.total_price}
            </p>

            <p class="mb-4">
                <strong>Status:</strong>
                <span class="font-semibold">
                    ${order.status || "Pending"}
                </span>
            </p>

            <div class="flex gap-3 flex-wrap">
                <button
                    onclick="updateStatus(${order.id}, 'Accepted')"
                    class="bg-green-600 text-white px-4 py-2 rounded-lg">
                    Accept
                </button>

                <button
                    onclick="updateStatus(${order.id}, 'Rejected')"
                    class="bg-red-600 text-white px-4 py-2 rounded-lg">
                    Reject
                </button>

                <button
                    onclick="updateStatus(${order.id}, 'Completed')"
                    class="bg-blue-600 text-white px-4 py-2 rounded-lg">
                    Complete
                </button>
            </div>
        `;

        ordersContainer.appendChild(card);
    });
}

async function updateStatus(orderId, status) {
    try {
        const response = await fetch(
            `/api/orders/${orderId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    status: status
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to update order");
            return;
        }

        alert(data.message);

        loadFarmerOrders();
    } catch (error) {
        console.log(error);
        alert("Server Connection Failed");
    }
}
async function updateShippingStatus() {

    const orderId =
        document.getElementById("orderId").value;

    const status =
        document.getElementById("shippingStatus").value;

    try {

        const response = await fetch(
            `/api/shipping/${orderId}/status`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    status: status
                })
            }
        );

        const data = await response.json();

        if (data.success) {

            alert(
                "Shipping status updated successfully"
            );

        } else {

            alert(data.message);

        }

    } catch (error) {

        console.error(error);

        alert(
            "Unable to update shipping status"
        );
    }
}
loadFarmerOrders();