console.log("Received Orders JS Loaded");

const ordersContainer =
    document.getElementById("ordersContainer");

const statusFilter =
    document.getElementById("orderStatusFilter");

const token =
    localStorage.getItem("token");

let allReceivedOrders = [];
if (!token) {

    alert("Please login first.");

    window.location.href =
        "../login.html";

}

function getStatusDetails(status) {

    if (status === "Accepted") {

        return {
            icon: "🔵",
            className: "status-accepted"
        };

    }

    if (status === "Rejected") {

        return {
            icon: "🔴",
            className: "status-rejected"
        };

    }

    if (status === "Completed") {

        return {
            icon: "🟢",
            className: "status-completed"
        };

    }

    return {
        icon: "🟡",
        className: "status-pending"
    };

}


// ==========================================
// LOAD RECEIVED ORDERS
// ==========================================

async function loadReceivedOrders() {

    try {

        const response = await fetch(
            "/api/orders/received",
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
            "Received Orders:",
            data
        );


        if (
            !response.ok ||
            !data.success
        ) {

            ordersContainer.innerHTML = `

                <p>

                    ${data.message ||
                    "Unable to load orders"}

                </p>

            `;

            return;

        }


        allReceivedOrders =
            data.orders || [];


        if (
            allReceivedOrders.length === 0
        ) {

            ordersContainer.innerHTML = `

                <h3>
                    No Orders Received Yet
                </h3>

            `;

            return;

        }


        displayOrders(
            allReceivedOrders
        );

    }


    catch (error) {

        console.log(
            "Received Orders Error:",
            error
        );


        ordersContainer.innerHTML = `

            <p>
                Server Connection Failed
            </p>

        `;

    }

}

function displayOrders(orders) {

    ordersContainer.innerHTML = "";


    if (orders.length === 0) {

        ordersContainer.innerHTML = `

            <h3>
                No orders found for this status.
            </h3>

        `;

        return;

    }


    orders.forEach((order) => {


        const status =
            getStatusDetails(
                order.status
            );


        let actionButtons = "";

        if (
            order.status === "Pending"
        ) {

            actionButtons = `

                <div class="mt-5">

                    <button
                        onclick="
                            updateOrderStatus(
                                ${order.id},
                                'Accepted'
                            )
                        "
                        class="
                            bg-green-600
                            text-white
                            px-4
                            py-2
                            rounded-lg
                            mr-2
                            hover:bg-green-700
                        ">

                        ✅ Accept

                    </button>


                    <button
                        onclick="
                            updateOrderStatus(
                                ${order.id},
                                'Rejected'
                            )
                        "
                        class="
                            bg-red-600
                            text-white
                            px-4
                            py-2
                            rounded-lg
                            hover:bg-red-700
                        ">

                        ❌ Reject

                    </button>

                </div>

            `;

        }

        if (
            order.status === "Accepted"
        ) {

            actionButtons = `

                <button
                    onclick="
                        updateOrderStatus(
                            ${order.id},
                            'Completed'
                        )
                    "
                    class="
                        bg-blue-600
                        text-white
                        px-4
                        py-2
                        rounded-lg
                        mt-5
                        hover:bg-blue-700
                    ">

                    📦 Mark Completed

                </button>

            `;

        }


        ordersContainer.innerHTML += `

            <div
                class="
                    bg-white
                    shadow-lg
                    rounded-xl
                    p-6
                    mb-5
                ">


                <!-- HEADER -->

                <div
                    class="
                        flex
                        justify-between
                        items-start
                        mb-5
                    ">

                    <h3
                        class="
                            text-2xl
                            font-bold
                            text-green-700
                        ">

                        🌾 ${order.crop_name}

                    </h3>


                    <span
                        class="
                            px-3
                            py-1
                            rounded-full
                            font-bold
                            text-sm
                            ${status.className}
                        ">

                        ${status.icon}
                        ${order.status}

                    </span>

                </div>


                <!-- CROP TYPE -->

                <p class="mb-3">

                    <b>Crop Type:</b>

                    ${order.crop_type || "N/A"}

                </p>


                <!-- BUYER -->

                <p class="mb-3">

                    <b>Buyer ID:</b>

                    ${order.buyer_id}

                </p>


                <!-- QUANTITY -->

                <p class="mb-3">

                    <b>Quantity:</b>

                    ${order.quantity} Kg

                </p>


                <!-- TOTAL PRICE -->

                <div
                    class="
                        bg-green-50
                        rounded-lg
                        p-4
                        mt-4
                    ">

                    <p class="font-semibold">

                        Total Order Amount

                    </p>


                    <p
                        class="
                            text-2xl
                            font-bold
                            text-green-700
                        ">

                        ₹${Number(
                            order.total_price || 0
                        ).toLocaleString("en-IN")}

                    </p>

                </div>


                <!-- ORDER DATE -->

                <p
                    class="
                        text-gray-500
                        text-sm
                        mt-4
                    ">

                    <b>Order Date:</b>

                    ${order.order_date}

                </p>


                <!-- ACTION BUTTONS -->

                ${actionButtons}

            </div>

        `;

    });

}

function filterOrders() {

    const selectedStatus =
        statusFilter.value;


    if (
        selectedStatus === "All"
    ) {

        displayOrders(
            allReceivedOrders
        );

        return;

    }


    const filteredOrders =
        allReceivedOrders.filter(
            (order) =>
                order.status ===
                selectedStatus
        );


    displayOrders(
        filteredOrders
    );

}


async function updateOrderStatus(
    orderId,
    status
) {

    const confirmAction =
        confirm(
            `Are you sure you want to ${status} this order?`
        );


    if (!confirmAction) {

        return;

    }


    try {

        const response =
            await fetch(
                `/api/orders/${orderId}/status`,
                {

                    method: "PUT",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`

                    },

                    body: JSON.stringify({

                        status: status

                    })

                }
            );


        const data =
            await response.json();


        console.log(
            "Status Response:",
            data
        );


        alert(
            data.message ||
            "Status Updated"
        );


        if (data.success) {

            await loadReceivedOrders();

        }

    }


    catch (error) {

        console.log(
            "Update Status Error:",
            error
        );


        alert(
            "Server Connection Failed"
        );

    }

}


if (statusFilter) {

    statusFilter.addEventListener(
        "change",
        filterOrders
    );

}

loadReceivedOrders();