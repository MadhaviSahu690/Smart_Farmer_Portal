console.log("===== EDIT CROP JS LOADED =====");

// Get crop ID from URL
const params = new URLSearchParams(window.location.search);
const cropId = params.get("id");

console.log("Crop ID:", cropId);

// Get token
const token = localStorage.getItem("token");

console.log("Token exists:", !!token);

if (!cropId) {
    alert("Crop ID is missing");
    window.location.href = "crop-list.html";
}

if (!token) {
    alert("Please login first");
    window.location.href = "../login.html";
}

// Form elements
const form = document.getElementById("editCropForm");

const cropName = document.getElementById("crop_name");
const cropType = document.getElementById("crop_type");
const quantity = document.getElementById("quantity");
const price = document.getElementById("price");
const season = document.getElementById("season");
const description = document.getElementById("description");


// ========================================
// LOAD CROP DATA
// ========================================

async function loadCrop() {

    try {

        const response = await fetch(
            `/api/crops/${cropId}`
        );

        const data = await response.json();

        console.log("Load Crop Response:", data);

        if (!response.ok) {

            alert(
                data.message ||
                "Unable to load crop"
            );

            return;
        }

        cropName.value = data.crop.crop_name || "";
        cropType.value = data.crop.crop_type || "";
        quantity.value = data.crop.quantity || "";
        price.value = data.crop.price || "";
        season.value = data.crop.season || "";
        description.value = data.crop.description || "";

    }

    catch (error) {

        console.error("Load Crop Error:", error);

        alert("Server Connection Failed");

    }

}


// ========================================
// UPDATE CROP
// ========================================

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    console.log("Update button clicked");

    // Get latest token
    const token = localStorage.getItem("token");

    console.log("Token before update:", token);

    if (!token) {

        alert("Login session expired. Please login again.");

        window.location.href = "../login.html";

        return;
    }


    try {

        const response = await fetch(
            `/api/crops/${cropId}`,
            {

                method: "PUT",

                headers: {

                    "Content-Type": "application/json",

                    // VERY IMPORTANT
                    "Authorization": `Bearer ${token}`

                },

                body: JSON.stringify({

                    crop_name: cropName.value.trim(),

                    crop_type: cropType.value.trim(),

                    quantity: quantity.value,

                    price: price.value,

                    season: season.value.trim(),

                    description: description.value.trim()

                })

            }
        );


        const data = await response.json();

        console.log("Update Status:", response.status);

        console.log("Update Response:", data);


        if (!response.ok) {

            alert(
                data.message ||
                "Crop update failed"
            );

            return;
        }


        if (data.success) {

            alert(
                data.message ||
                "Crop Updated Successfully"
            );

            window.location.href =
                "crop-list.html";

        }

    }

    catch (error) {

        console.error("Update Crop Error:", error);

        alert("Server Connection Failed");

    }

});


// Load crop when page opens
loadCrop();