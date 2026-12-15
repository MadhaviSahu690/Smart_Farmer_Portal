console.log("===== MY ORDERS JS LOADED =====");

const token = localStorage.getItem("token");
const userData = localStorage.getItem("user");

let user = null;

try {
    user = JSON.parse(userData);
} catch (error) {
    console.log("User JSON Error:", error);
}


// ===============================
// AUTH CHECK
// ===============================

if (!token || !user) {

    alert("Please login first");

    window.location.href = "../login.html";

}


// ===============================
// GET HTML ELEMENTS
// ===============================

const ordersContainer =
    document.getElementById("ordersContainer");

const noOrders =
    document.getElementById("noOrders");


// ===============================
// LOAD MY ORDERS
// ===============================

async function loadMyOrders() {

    try {

        console.log("Loading my orders...");

        const response = await fetch(
            "/api/orders/my-orders",
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );


        const data = await response.json();

        console.log("My Orders Response:", data);


        if (!response.ok) {

            alert(
                data.message ||
                "Unable to load orders"
            );

            return;
        }


        displayOrders(data.orders || []);

    }

    catch (error) {

        console.log(
            "MY ORDERS ERROR:",
            error
        );

        alert(
            "Server Connection Failed"
        );

    }

}


// ===============================
// DISPLAY ORDERS
// ===============================

async function displayOrders(orders) {

    if (!ordersContainer) {

        console.log(
            "ordersContainer not found"
        );

        return;
    }


    ordersContainer.innerHTML = "";


    if (!orders || orders.length === 0) {

        if (noOrders) {
            noOrders.classList.remove("hidden");
        }

        return;
    }


    if (noOrders) {
        noOrders.classList.add("hidden");
    }


    for (const order of orders) {

        const card =
            document.createElement("div");


        card.className =
            "bg-white shadow-lg rounded-xl p-6 mb-6";


        // ===============================
        // STATUS STYLE
        // ===============================

        let statusClass =
            "text-yellow-600";

        if (order.status === "Accepted") {

            statusClass =
                "text-green-600";

        }

        else if (order.status === "Rejected") {

            statusClass =
                "text-red-600";

        }

        else if (order.status === "Completed") {

            statusClass =
                "text-blue-600";

        }


        // ===============================
        // BASIC ORDER DETAILS
        // ===============================

        card.innerHTML = `

            <div class="flex justify-between items-start">

                <div>

                    <h2 class="text-2xl font-bold text-green-700 mb-3">

                        🌾 ${escapeHTML(
                            order.crop_name || "Crop"
                        )}

                    </h2>

                </div>

                <div>

                    <span class="${statusClass} font-bold">

                        ${escapeHTML(
                            order.status || "Pending"
                        )}

                    </span>

                </div>

            </div>


            <div class="border-t pt-4 mt-3">

                <p class="mb-2">

                    <strong>Crop Type:</strong>

                    ${escapeHTML(
                        order.crop_type || "N/A"
                    )}

                </p>


                <p class="mb-2">

                    <strong>Quantity:</strong>

                    ${escapeHTML(
                        String(order.quantity || 0)
                    )} Kg

                </p>


                <p class="mb-2">

                    <strong>Price:</strong>

                    ₹${escapeHTML(
                        String(order.price || 0)
                    )} / Kg

                </p>


                <p class="mb-2">

                    <strong>Total Price:</strong>

                    ₹${escapeHTML(
                        String(order.total_price || 0)
                    )}

                </p>


                <p class="mb-2">

                    <strong>Order ID:</strong>

                    ${escapeHTML(
                        String(order.id)
                    )}

                </p>


                <p class="text-gray-500">

                    <strong>Order Date:</strong>

                    ${order.order_date
                        ? new Date(
                            order.order_date
                          ).toLocaleString()
                        : "N/A"
                    }

                </p>

            </div>

        `;


        // ===============================
        // RATING SECTION
        // ===============================

        const ratingSection =
            document.createElement("div");


        ratingSection.className =
            "mt-6 border-t pt-5";


        // Only allow rating after order is completed

        if (
            order.status === "Completed"
        ) {

            ratingSection.innerHTML = `

                <h3 class="text-xl font-bold text-green-700 mb-3">

                    ⭐ Rate & Review Farmer

                </h3>

                <div id="ratingArea-${order.id}">

                    <p class="text-gray-500">

                        Checking review...

                    </p>

                </div>

            `;

            card.appendChild(
                ratingSection
            );


            // Check whether already reviewed

            await loadReviewStatus(
                order.id,
                order.crop_id
            );

        }

        else {

            ratingSection.innerHTML = `

                <div class="bg-gray-100 rounded-lg p-4">

                    <p class="text-gray-600">

                        ⭐ Rating & Review will be available
                        after the order is <strong>Completed</strong>.

                    </p>

                </div>

            `;

            card.appendChild(
                ratingSection
            );

        }


        ordersContainer.appendChild(card);

    }

}


// ===============================
// LOAD EXISTING REVIEW
// ===============================

async function loadReviewStatus(
    orderId,
    cropId
) {

    const area =
        document.getElementById(
            `ratingArea-${orderId}`
        );


    if (!area) {
        return;
    }


    try {

        const response = await fetch(
            `/api/reviews/order/${orderId}`,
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
            `Review for Order ${orderId}:`,
            data
        );


        // ===============================
        // ALREADY REVIEWED
        // ===============================

        if (
            response.ok &&
            data.review
        ) {

            const review =
                data.review;


            area.innerHTML = `

                <div class="bg-green-50
                            border border-green-200
                            rounded-lg
                            p-4">

                    <p class="font-bold text-green-700 mb-2">

                        You already reviewed this order

                    </p>


                    <p class="text-yellow-500 text-xl mb-2">

                        ${getStars(
                            Number(review.rating)
                        )}

                    </p>


                    <p class="text-gray-700">

                        "${escapeHTML(
                            review.review || ""
                        )}"

                    </p>

                </div>

            `;

            return;

        }


        // ===============================
        // SHOW REVIEW FORM
        // ===============================

        showReviewForm(
            area,
            orderId,
            cropId
        );

    }

    catch (error) {

        console.log(
            "Review status error:",
            error
        );


        // If review checking fails,
        // still show review form

        showReviewForm(
            area,
            orderId,
            cropId
        );

    }

}


// ===============================
// SHOW REVIEW FORM
// ===============================

function showReviewForm(
    area,
    orderId,
    cropId
) {

    area.innerHTML = `

        <div class="bg-green-50
                    border
                    border-green-200
                    rounded-lg
                    p-5">

            <label class="block font-semibold mb-2">

                Your Rating

            </label>


            <div
                id="stars-${orderId}"
                class="flex gap-2 text-3xl mb-4"
            >

                <button
                    type="button"
                    class="star-btn"
                    data-rating="1"
                >
                    ☆
                </button>

                <button
                    type="button"
                    class="star-btn"
                    data-rating="2"
                >
                    ☆
                </button>

                <button
                    type="button"
                    class="star-btn"
                    data-rating="3"
                >
                    ☆
                </button>

                <button
                    type="button"
                    class="star-btn"
                    data-rating="4"
                >
                    ☆
                </button>

                <button
                    type="button"
                    class="star-btn"
                    data-rating="5"
                >
                    ☆
                </button>

            </div>


            <input
                type="hidden"
                id="rating-${orderId}"
                value=""
            >


            <label class="block font-semibold mb-2">

                Your Review

            </label>


            <textarea
                id="review-${orderId}"
                rows="4"
                class="w-full border rounded-lg p-3 mb-4"
                placeholder="Write your experience with the farmer..."
            ></textarea>


            <button
                type="button"
                id="submitReview-${orderId}"
                class="bg-green-600
                       text-white
                       px-5
                       py-2
                       rounded-lg
                       hover:bg-green-700"
            >

                Submit Review

            </button>


            <p
                id="reviewMessage-${orderId}"
                class="mt-3 font-semibold"
            ></p>

        </div>

    `;


    // ===============================
    // STAR BUTTONS
    // ===============================

    const starButtons =
        area.querySelectorAll(
            ".star-btn"
        );


    starButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                function () {

                    const rating =
                        Number(
                            this.dataset.rating
                        );


                    document.getElementById(
                        `rating-${orderId}`
                    ).value = rating;


                    starButtons.forEach(
                        (star, index) => {

                            if (
                                index < rating
                            ) {

                                star.textContent =
                                    "★";

                            }

                            else {

                                star.textContent =
                                    "☆";

                            }

                        }
                    );

                }
            );

        }
    );


    // ===============================
    // SUBMIT REVIEW
    // ===============================

    const submitButton =
        document.getElementById(
            `submitReview-${orderId}`
        );


    submitButton.addEventListener(
        "click",
        async function () {

            await submitReview(
                orderId,
                cropId
            );

        }
    );

}


// ===============================
// SUBMIT REVIEW
// ===============================

async function submitReview(
    orderId,
    cropId
) {

    const ratingElement =
        document.getElementById(
            `rating-${orderId}`
        );


    const reviewElement =
        document.getElementById(
            `review-${orderId}`
        );


    const messageElement =
        document.getElementById(
            `reviewMessage-${orderId}`
        );


    const submitButton =
        document.getElementById(
            `submitReview-${orderId}`
        );


    if (!ratingElement) {
        return;
    }


    const rating =
        Number(
            ratingElement.value
        );


    const review =
        reviewElement.value.trim();


    // ===============================
    // VALIDATION
    // ===============================

    if (
        !rating ||
        rating < 1 ||
        rating > 5
    ) {

        messageElement.textContent =
            "Please select a rating.";

        messageElement.className =
            "mt-3 font-semibold text-red-600";

        return;

    }


    if (!review) {

        messageElement.textContent =
            "Please write a review.";

        messageElement.className =
            "mt-3 font-semibold text-red-600";

        return;

    }


    if (review.length < 5) {

        messageElement.textContent =
            "Review must contain at least 5 characters.";

        messageElement.className =
            "mt-3 font-semibold text-red-600";

        return;

    }


    // ===============================
    // DISABLE BUTTON
    // ===============================

    submitButton.disabled = true;

    submitButton.textContent =
        "Submitting...";


    try {

        const response =
            await fetch(
                "/api/reviews",
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`

                    },

                    body: JSON.stringify({

                        order_id: orderId,

                        crop_id: cropId,

                        rating: rating,

                        review: review

                    })

                }
            );


        const data =
            await response.json();


        console.log(
            "Submit Review Response:",
            data
        );


        if (!response.ok) {

            messageElement.textContent =
                data.message ||
                "Failed to submit review.";

            messageElement.className =
                "mt-3 font-semibold text-red-600";


            submitButton.disabled = false;

            submitButton.textContent =
                "Submit Review";

            return;

        }

        messageElement.textContent =
            data.message ||
            "Review submitted successfully!";

        messageElement.className =
            "mt-3 font-semibold text-green-600";


        alert(
            "⭐ Rating & Review submitted successfully!"
        );


        // Reload orders after successful review

        await loadMyOrders();

    }

    catch (error) {

        console.log(
            "Submit Review Error:",
            error
        );


        messageElement.textContent =
            "Server connection failed.";

        messageElement.className =
            "mt-3 font-semibold text-red-600";


        submitButton.disabled = false;

        submitButton.textContent =
            "Submit Review";

    }

}

function getStars(rating) {

    let stars = "";

    for (
        let i = 1;
        i <= 5;
        i++
    ) {

        if (i <= rating) {

            stars += "★";

        }

        else {

            stars += "☆";

        }

    }

    return stars;

}

function escapeHTML(value) {

    if (value === null ||
        value === undefined) {

        return "";

    }


    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}
async function loadOrderTracking(orderId) {

    try {

        const response = await fetch(
            `/api/shipping/${orderId}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!data.success) {
            document.getElementById(
                "orderTracking"
            ).innerHTML =
                "<p>Order not found</p>";

            return;
        }

        const order = data.order;

        document.getElementById(
            "orderTracking"
        ).innerHTML = `

            <div class="tracking-box">

                <h2>Order Tracking</h2>

                <p>
                    <strong>Order ID:</strong>
                    ${order.orderId}
                </p>

                <p>
                    <strong>Crop:</strong>
                    ${order.cropName}
                </p>

                <p>
                    <strong>Quantity:</strong>
                    ${order.quantity}
                </p>

                <p>
                    <strong>Payment:</strong>
                    ${order.paymentStatus}
                </p>

                <h3>
                    ${order.shippingStatus}
                </h3>

                <div class="status">

                    <span>✓ Confirmed</span>

                    <span>
                        ${order.shippingStatus === "Shipped" ||
                          order.shippingStatus === "Out for Delivery" ||
                          order.shippingStatus === "Delivered"
                          ? "✓"
                          : "○"}
                        Shipped
                    </span>

                    <span>
                        ${order.shippingStatus === "Out for Delivery" ||
                          order.shippingStatus === "Delivered"
                          ? "✓"
                          : "○"}
                        Out for Delivery
                    </span>

                    <span>
                        ${order.shippingStatus === "Delivered"
                          ? "✓"
                          : "○"}
                        Delivered
                    </span>

                </div>

            </div>
        `;

    } catch (error) {

        console.error(error);

    }
}

loadMyOrders();