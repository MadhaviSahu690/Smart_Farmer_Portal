console.log("Buy Crop JS Loaded");

const params =
    new URLSearchParams(window.location.search);

const cropId =
    params.get("id");

const cropDetails =
    document.getElementById("cropDetails");

const buyForm =
    document.getElementById("buyForm");

const quantityInput =
    document.getElementById("quantity");

const message =
    document.getElementById("message");

const priceInfo =
    document.getElementById("priceInfo");

const token =
    localStorage.getItem("token");

const user =
    JSON.parse(
        localStorage.getItem("user")
    );
let cropPrice = 0;

let availableQuantity = 0;

if (!token || !user) {

    alert("Please login first.");

    window.location.href =
        "../login.html";

}

if (!cropId) {

    cropDetails.innerHTML = `

        <p class="text-red-600 font-bold">

            Crop ID is missing.

        </p>

    `;

    buyForm.style.display = "none";

}

async function loadCrop() {

    try {

        const response = await fetch(
            `/api/crops/${cropId}`
        );


        const data =
            await response.json();


        console.log(
            "Crop Response:",
            data
        );


        if (!response.ok || !data.success) {

            cropDetails.innerHTML = `

                <p class="text-red-600 font-bold">

                    Crop Not Found

                </p>

            `;

            buyForm.style.display = "none";

            return;

        }

        cropPrice =
            Number(data.crop.price);


        availableQuantity =
            Number(data.crop.quantity);

        cropDetails.innerHTML = `

            <h3 class="text-3xl font-bold text-green-700 mb-4">

                🌾 ${data.crop.crop_name}

            </h3>


            <p class="mb-2">

                <b>Crop Type:</b>

                ${data.crop.crop_type}

            </p>


            <p class="mb-2">

                <b>Price:</b>

                ₹${cropPrice} / Kg

            </p>


            <p class="mb-2">

                <b>Available Quantity:</b>

                ${availableQuantity} Kg

            </p>


            <p class="mb-2">

                <b>Season:</b>

                ${data.crop.season}

            </p>


            <p class="mb-2">

                <b>Description:</b>

                ${data.crop.description || "No description"}

            </p>

        `;

        priceInfo.innerText =
            `Price: ₹${cropPrice} per Kg`;


        // ==========================================
        // SET MAX QUANTITY
        // ==========================================

        quantityInput.max =
            availableQuantity;

    }


    catch (error) {

        console.log(error);


        cropDetails.innerHTML = `

            <p class="text-red-600">

                Unable to load crop details.

            </p>

        `;

    }

}

buyForm.addEventListener(
    "submit",
    async function (e) {

        e.preventDefault();

        if (!token || !user) {

            alert("Please login first.");

            window.location.href =
                "../login.html";

            return;

        }

        const quantity =
            Number(quantityInput.value);

        if (
            !Number.isFinite(quantity) ||
            quantity <= 0
        ) {

            alert(
                "Please enter a valid quantity."
            );

            return;

        }


        if (
            quantity >
            availableQuantity
        ) {

            alert(
                `Only ${availableQuantity} Kg is available.`
            );

            return;

        }

        const totalPrice =
            quantity * cropPrice;


        console.log(
            "Order Data:",
            {
                crop_id: Number(cropId),
                buyer_id: user.id,
                quantity: quantity,
                total_price: totalPrice
            }
        );


        try {

            const response =
                await fetch(
                    "/api/orders/place",
                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Authorization":
                                `Bearer ${token}`

                        },

                        body: JSON.stringify({

                            crop_id:
                                Number(cropId),
                            quantity:
                                quantity,

                            total_price:
                                totalPrice

                        })

                    }
                );


            const data =
                await response.json();


            console.log(
                "Order Response:",
                data
            );

            if (!response.ok) {

                alert(
                    data.message ||
                    "Order Failed"
                );

                return;

            }

            if (data.success) {

                message.innerText =
                    "Order Placed Successfully!";


                message.className =
                    "mt-5 font-semibold text-green-600";


                alert(
                    "Order Placed Successfully!"
                );


                // Redirect to My Orders

                window.location.href =
                    "orders.html";

            }

            else {

                alert(
                    data.message ||
                    "Order Failed"
                );

            }

        }


        catch (error) {

            console.log(error);

            alert(
                "Server Connection Failed"
            );

        }

    }
);
async function startPayment(amount) {
    try {
        const response = await fetch("/api/payment/create-order", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                amount: amount
            })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message);
            return;
        }

        const options = {
            key: "rzp_test_xxxxxxxxxxxx",
            amount: data.order.amount,
            currency: "INR",
            name: "Smart Farmer",
            description: "Crop Purchase",
            order_id: data.order.id,

            handler: async function (response) {

                const verifyResponse = await fetch(
                    "/api/payment/verify",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            razorpay_order_id:
                                response.razorpay_order_id,

                            razorpay_payment_id:
                                response.razorpay_payment_id,

                            razorpay_signature:
                                response.razorpay_signature
                        })
                    }
                );

                const verifyData =
                    await verifyResponse.json();

                if (verifyData.success) {

                    alert("Payment successful!");

                    localStorage.setItem(
                        "paymentStatus",
                        "Paid"
                    );

                    localStorage.setItem(
                        "paymentId",
                        verifyData.paymentId
                    );

                    window.location.href =
                        "my-orders.html";

                } else {
                    alert("Payment verification failed");
                }
            },

            prefill: {
                name: localStorage.getItem("userName") || "",
                email: localStorage.getItem("userEmail") || ""
            },

            theme: {
                color: "#2e7d32"
            }
        };

        const razorpay = new Razorpay(options);

        razorpay.on("payment.failed", function () {
            alert("Payment failed. Please try again.");
        });

        razorpay.open();

    } catch (error) {
        console.error(error);
        alert("Payment could not be started");
    }
}
document.getElementById("payButton")
    .addEventListener("click", function () {

        const amount = 500;

        startPayment(amount);
    });
loadCrop();