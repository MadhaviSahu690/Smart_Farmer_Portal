console.log("Market JS Loaded");

const marketContainer =
    document.getElementById("marketContainer");

async function loadMarket() {

    try {

        const response = await fetch(
            "/api/crops/"
        );

        const data = await response.json();

        console.log("Market Data:", data);

        if (!response.ok) {

            marketContainer.innerHTML =
                "<p>Unable to load crops.</p>";

            return;
        }

        displayCrops(data.crops);

    } catch (error) {

        console.error("Market Error:", error);

        marketContainer.innerHTML =
            "<p>Server Connection Failed.</p>";
    }
}


function displayCrops(crops) {

    marketContainer.innerHTML = "";

    if (!crops || crops.length === 0) {

        marketContainer.innerHTML =
            "<p>No crops available.</p>";

        return;
    }

    crops.forEach(crop => {

        const card =
            document.createElement("div");

        card.className =
            "bg-white shadow-lg rounded-xl p-6 mb-5";

        card.innerHTML = `

            <h3 class="text-2xl font-bold text-green-700">
                🌾 ${crop.crop_name}
            </h3>

            <p>
                <strong>Crop Type:</strong>
                ${crop.crop_type}
            </p>

            <p>
                <strong>Quantity:</strong>
                ${crop.quantity} Kg
            </p>

            <p>
                <strong>Price:</strong>
                ₹${crop.price}
            </p>

            <p>
                <strong>Season:</strong>
                ${crop.season}
            </p>

            <p>
                <strong>Description:</strong>
                ${crop.description || "N/A"}
            </p>

            <button
                onclick="buyCrop(${crop.id})"
                class="bg-green-600 text-white px-4 py-2 rounded mt-4">

                Buy Crop

            </button>

        `;

        marketContainer.appendChild(card);

    });

}


function buyCrop(cropId) {

    const token =
        localStorage.getItem("token");

    if (!token) {

        alert("Please login first.");

        window.location.href =
            "../login.html";

        return;
    }

    window.location.href =
        `buy-crop.html?id=${encodeURIComponent(cropId)}`;
}


loadMarket();