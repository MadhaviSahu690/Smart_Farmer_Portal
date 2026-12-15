console.log("Orders JS Loaded");

const ordersContainer =
    document.getElementById("ordersContainer");

const noOrders =
    document.getElementById("noOrders");

const token =
    localStorage.getItem("token");
if (!token) {

    alert("Please login first.");

    window.location.href =
        "../login.html";

}

function getStatusDetails(status) {

    if (status === "Accepted") {

        return {
            icon: "🔵",
            className:
                "bg-blue-100 text-blue-700"
        };

    }

    if (status === "Rejected") {

        return {
            icon: "🔴",
            className:
                "bg-red-100 text-red-700"
        };

    }

    if (status === "Completed") {

        return {
            icon: "🟢",
            className:
                "bg-green-100 text-green-700"
        };

    }

    return {
        icon: "🟡",
        className:
            "bg-yellow-100 text-yellow-700"
    };

}
let allOrders = [];

async function loadMyOrders() {

    try {

        const response = await fetch(
            "/api/orders/my-orders",
            {
                method: "GET",

                headers: {
                    "Authorization":
                        `Bearer ${token}`
                }
            }
        );

function filterOrders() {

    const filter =
        document.getElementById(
            "statusFilter"
        ).value;

    const filteredOrders =
        filter === "All"
            ? allOrders
            : allOrders.filter(
                order =>
                    order.status === filter
            );

    displayOrders(filteredOrders);

}
        const data =
            await response.json();


        console.log(
            "My Orders:",
            data
        );

        if (
            !response.ok ||
            !data.success
        ) {

            ordersContainer.innerHTML = `

                <div class="bg-white shadow-lg rounded-xl p-6">

                    <p class="text-red-600 font-semibold">

                        ${data.message ||
                        "Unable to load orders"}

                    </p>

                </div>

            `;

            return;

        }
        allOrders = data.orders;

        if (
            !data.orders ||
            data.orders.length === 0
        ) {

            ordersContainer.innerHTML = "";

            noOrders.classList.remove(
                "hidden"
            );

            return;

        }


        noOrders.classList.add(
            "hidden"
        );


        ordersContainer.innerHTML = "";

        data.orders.forEach((order) => {


            const status =
                getStatusDetails(
                    order.status
                );


            ordersContainer.innerHTML += `

                <div
                    class="
                        bg-white
                        shadow-lg
                        rounded-xl
                        p-6
                        border
                        hover:shadow-xl
                        transition
                    ">


                    <!-- Crop Name -->

                    <div class="flex justify-between items-start mb-5">

                        <h3
                            class="
                                text-2xl
                                font-bold
                                text-green-700
                            ">

                            🌾 ${order.crop_name}

                        </h3>


                        <!-- Status -->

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


                    <!-- Crop Type -->

                    <p class="mb-3">

                        <strong>
                            Crop Type:
                        </strong>

                        ${order.crop_type || "N/A"}

                    </p>


                    <!-- Quantity -->

                    <p class="mb-3">

                        <strong>
                            Quantity:
                        </strong>

                        ${order.quantity} Kg

                    </p>


                    <!-- Price -->

                    <p class="mb-3">

                        <strong>
                            Price:
                        </strong>

                        ₹${Number(
                            order.price || 0
                        ).toLocaleString("en-IN")}

                        /Kg

                    </p>


                    <!-- Total -->

                    <div
                        class="
                            bg-green-50
                            rounded-lg
                            p-4
                            mt-4
                        ">

                        <p
                            class="
                                text-gray-700
                                font-semibold
                            ">

                            Total Amount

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


                    <!-- Order ID -->

                    <p
                        class="
                            text-gray-500
                            mt-5
                            text-sm
                        ">

                        <strong>
                            Order ID:
                        </strong>

                        #${order.id}

                    </p>


                    <!-- Order Date -->

                    <p
                        class="
                            text-gray-500
                            text-sm
                        ">

                        <strong>
                            Order Date:
                        </strong>

                        ${order.order_date}

                    </p>


                </div>

            `;

        });

    }


    catch (error) {

        console.log(
            "Orders Error:",
            error
        );


        ordersContainer.innerHTML = `

            <div
                class="
                    bg-white
                    shadow-lg
                    rounded-xl
                    p-6
                ">

                <p
                    class="
                        text-red-600
                        font-semibold
                    ">

                    Server Connection Failed

                </p>

            </div>

        `;

    }

}

loadMyOrders();