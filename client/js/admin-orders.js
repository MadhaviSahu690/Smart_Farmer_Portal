console.log("Admin Orders JS Loaded");

const token =
    localStorage.getItem("token");

const user =
    JSON.parse(
        localStorage.getItem("user")
    );

const ordersContainer =
    document.getElementById("ordersContainer");

const noOrders =
    document.getElementById("noOrders");


if (!token || !user) {

    window.location.href =
        "../login.html";

} else if (user.role !== "admin") {

    alert("Access Denied");

    window.location.href =
        "../index.html";

}


async function loadOrders() {

    try {

        const response =
            await fetch(
                "/api/admin/orders",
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
            "Admin Orders:",
            data
        );


        if (!response.ok || !data.success) {

            ordersContainer.innerHTML = `

                <p class="text-red-600">

                    ${data.message ||
                    "Unable to load orders"}

                </p>

            `;

            return;

        }


        if (
            !data.orders ||
            data.orders.length === 0
        ) {

            noOrders.classList.remove("hidden");

            ordersContainer.innerHTML = "";

            return;

        }


        noOrders.classList.add("hidden");

        ordersContainer.innerHTML = "";


        data.orders.forEach(order => {

            let statusClass =
                "text-yellow-600";


            if (
                order.status === "Accepted"
            ) {

                statusClass =
                    "text-green-600";

            }


            if (
                order.status === "Rejected"
            ) {

                statusClass =
                    "text-red-600";

            }


            if (
                order.status === "Completed"
            ) {

                statusClass =
                    "text-blue-600";

            }


            ordersContainer.innerHTML += `

                <div
                    class="bg-white shadow-lg rounded-xl p-6">

                    <h3
                        class="text-2xl font-bold text-green-700 mb-4">

                        🌾 ${order.crop_name || "N/A"}

                    </h3>


                    <p class="mb-2">

                        <strong>Crop Type:</strong>

                        ${order.crop_type || "N/A"}

                    </p>


                    <p class="mb-2">

                        <strong>Buyer:</strong>

                        ${order.buyer_name || "N/A"}

                    </p>


                    <p class="mb-2">

                        <strong>Buyer Email:</strong>

                        ${order.buyer_email || "N/A"}

                    </p>


                    <p class="mb-2">

                        <strong>Farmer:</strong>

                        ${order.seller_name || "N/A"}

                    </p>


                    <p class="mb-2">

                        <strong>Quantity:</strong>

                        ${order.quantity || 0} Kg

                    </p>


                    <p class="mb-2">

                        <strong>Total Price:</strong>

                        ₹${order.total_price || 0}

                    </p>


                    <p class="mb-2">

                        <strong>Status:</strong>

                        <span
                            class="${statusClass} font-bold">

                            ${order.status || "Pending"}

                        </span>

                    </p>


                    <p class="text-gray-500 mt-3">

                        <strong>Order ID:</strong>

                        ${order.id}

                    </p>


                    <p class="text-gray-500">

                        <strong>Order Date:</strong>

                        ${order.order_date || "N/A"}

                    </p>

                </div>

            `;

        });

    }

    catch (error) {

        console.log(
            "Admin Orders Error:",
            error
        );

        ordersContainer.innerHTML = `

            <p class="text-red-600">

                Server Connection Failed

            </p>

        `;

    }

}


if (token && user && user.role === "admin") {
    loadOrders();
}