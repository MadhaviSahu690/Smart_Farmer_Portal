console.log("Add Crop JS Loaded");

const token = localStorage.getItem("token");

const form = document.getElementById("addCropForm");

if (!token) {
    window.location.href = "../login.html";
}

form.addEventListener("submit", async function (e) {

    e.preventDefault();

    const formData = new FormData();

    formData.append(
        "crop_name",
        document.getElementById("crop_name").value
    );

    formData.append(
        "crop_type",
        document.getElementById("crop_type").value
    );

    formData.append(
        "quantity",
        document.getElementById("quantity").value
    );

    formData.append(
        "price",
        document.getElementById("price").value
    );

    formData.append(
        "season",
        document.getElementById("season").value
    );

    formData.append(
        "description",
        document.getElementById("description").value
    );

    const image = document.getElementById("image").files[0];

    if (image) {
        formData.append("image", image);
    }

    try {

        const response = await fetch(
            "/api/crops/add",
            {
                method: "POST",

                headers: {
                    "Authorization": `Bearer ${token}`
                },

                body: formData
            }
        );

        const data = await response.json();

        console.log("Add Crop Response:", data);

        if (!response.ok) {

            alert(
                data.message ||
                "Failed to add crop"
            );

            return;
        }

        alert(
            data.message ||
            "Crop Added Successfully"
        );

        form.reset();

        window.location.href =
            "crop-list.html";

    } catch (error) {

        console.error(
            "ADD CROP ERROR:",
            error
        );

        alert(
            "Server Connection Failed"
        );
    }

});