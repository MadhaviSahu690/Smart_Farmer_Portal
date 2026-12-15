const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));

if (!token || !user) {
    window.location.href = "../login.html";
}

const cropList = document.getElementById("cropList");
const pageTitle = document.getElementById("pageTitle");
const searchInput = document.getElementById("search");

let allCrops = [];

const params = new URLSearchParams(window.location.search);
const view = params.get("view");

async function loadCrops() {
    try {
        let url;

        if (view === "others") {
            url = "/api/crops/others";
            pageTitle.innerText = "Other Farmers' Crops";
        } else {
            url = "/api/crops/my";
            pageTitle.innerText = "My Crops";
        }

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        console.log("User:", user);
        console.log("Crop Response:", data);

        if (!response.ok) {
            throw new Error(data.message || "Failed to load crops");
        }

        allCrops = data.crops || [];

        displayCrops(allCrops);

    } catch (error) {
        console.error("Crop Error:", error);

        cropList.innerHTML = `
            <div class="empty-message">
                ${error.message}
            </div>
        `;
    }
}

function displayCrops(crops) {
    cropList.innerHTML = "";

    if (crops.length === 0) {
        cropList.innerHTML = `
            <div class="empty-message">
                No crops found.
            </div>
        `;
        return;
    }

    crops.forEach(crop => {
        const card = document.createElement("div");

        card.className = "crop-card";

        const imageHtml = crop.image
            ? `
                <img
                    src="/uploads/${crop.image}"
                    alt="${crop.crop_name}">
            `
            : "";

        card.innerHTML = `
            ${imageHtml}

            <h2>${crop.crop_name}</h2>

            <p>Type: ${crop.crop_type}</p>

            <p>Quantity: ${crop.quantity}</p>

            <p>Season: ${crop.season || "Not specified"}</p>

            <p>Farmer: ${crop.farmer_name || "Unknown"}</p>

            <p class="crop-price">
                ₹${crop.price}
            </p>

            <div class="crop-buttons"></div>
        `;

        cropList.appendChild(card);

        const buttons =
            card.querySelector(".crop-buttons");

        if (view === "others") {
            const buyButton =
                document.createElement("button");

            buyButton.className = "buy-btn";
            buyButton.innerText = "Buy Now";

            buyButton.addEventListener("click", () => {
                window.location.href =
                    `buy-crop.html?id=${crop.id}`;
            });

            buttons.appendChild(buyButton);

        } else {
            const editButton =
                document.createElement("button");

            editButton.className = "edit-btn";
            editButton.innerText = "Edit";

            editButton.addEventListener("click", () => {
                window.location.href =
                    `edit-crop.html?id=${crop.id}`;
            });

            const deleteButton =
                document.createElement("button");

            deleteButton.className = "delete-btn";
            deleteButton.innerText = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteCrop(crop.id);
            });

            buttons.appendChild(editButton);
            buttons.appendChild(deleteButton);
        }
    });
}

async function deleteCrop(cropId) {
    const confirmed =
        confirm("Are you sure you want to delete this crop?");

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `/api/crops/${cropId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Delete failed");
            return;
        }

        alert("Crop deleted successfully");

        loadCrops();

    } catch (error) {
        console.error(error);
        alert("Server connection failed");
    }
}

searchInput.addEventListener("input", () => {
    const searchText =
        searchInput.value.toLowerCase().trim();

    const filtered =
        allCrops.filter(crop =>
            crop.crop_name
                .toLowerCase()
                .includes(searchText)
        );

    displayCrops(filtered);
});

loadCrops();