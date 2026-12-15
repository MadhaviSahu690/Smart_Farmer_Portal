console.log("Review JS Loaded");

const token = localStorage.getItem("token");

async function submitReview(orderId) {
    const ratingInput =
        document.getElementById(`rating-${orderId}`);

    const reviewInput =
        document.getElementById(`review-${orderId}`);

    if (!ratingInput || !reviewInput) {
        alert("Rating form not found");
        return;
    }

    const rating = ratingInput.value;
    const review = reviewInput.value.trim();

    if (!rating) {
        alert("Please select rating");
        return;
    }

    if (Number(rating) < 1 || Number(rating) > 5) {
        alert("Rating must be between 1 and 5");
        return;
    }

    if (!token) {
        alert("Please login first");
        window.location.href = "../login.html";
        return;
    }

    try {
        const response = await fetch(
            "/api/rating/add",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    order_id: orderId,
                    rating: Number(rating),
                    review: review
                })
            }
        );

        const data = await response.json();

        console.log("Rating Response:", data);

        if (!response.ok) {
            alert(data.message || "Failed to submit rating");
            return;
        }

        alert(data.message);

        if (data.success) {
            location.reload();
        }

    } catch (error) {
        console.log("Rating Error:", error);
        alert("Server Connection Failed");
    }
}