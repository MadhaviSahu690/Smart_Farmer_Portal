console.log("Admin Crops JS Loaded");

const token =
    localStorage.getItem("token");

const cropsContainer =
    document.getElementById("cropsContainer");

const noCrops =
    document.getElementById("noCrops");


if (!token) {

    window.location.href =
        "../login.html";

}


async function loadCrops() {

    try {

        const response =
            await fetch(
                "/api/crops/",
                {
                    method: "GET"
                }
            );


        const data =
            await response.json();


        console.log(
            "Admin Crops:",
            data
        );


        if (!response.ok || !data.success) {

            cropsContainer.innerHTML = `

                <p class="text-red-600">

                    ${data.message || "Unable to load crops"}

                </p>

            `;

            return;

        }


        if (
            !data.crops ||
            data.crops.length === 0
        ) {

            noCrops.classList.remove("hidden");

            return;

        }


        noCrops.classList.add("hidden");

        cropsContainer.innerHTML = "";


        data.crops.forEach(crop => {

            cropsContainer.innerHTML += `

                <div class="bg-white shadow-lg rounded-xl p-6">

                    <h3 class="text-2xl font-bold text-green-700 mb-4">

                        🌾 ${crop.crop_name}

                    </h3>


                    <p class="mb-2">

                        <strong>Type:</strong>

                        ${crop.crop_type || "N/A"}

                    </p>


                    <p class="mb-2">

                        <strong>Quantity:</strong>

                        ${crop.quantity || 0} Kg

                    </p>


                    <p class="mb-2">

                        <strong>Price:</strong>

                        ₹${crop.price || 0}

                    </p>


                    <p class="mb-2">

                        <strong>Season:</strong>

                        ${crop.season || "N/A"}

                    </p>


                    <p class="mb-2">

                        <strong>Farmer ID:</strong>

                        ${crop.user_id || "N/A"}

                    </p>


                    <p class="text-gray-600 mt-3">

                        ${crop.description || "No description"}

                    </p>


                    <p class="text-gray-500 mt-4">

                        Crop ID: ${crop.id}

                    </p>

                </div>

            `;

        });

    }

    catch (error) {

        console.log(
            "Admin Crops Error:",
            error
        );

        cropsContainer.innerHTML = `

            <p class="text-red-600">

                Server Connection Failed

            </p>

        `;

    }

}


loadCrops();