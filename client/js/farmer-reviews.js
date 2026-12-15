console.log("Farmer Reviews JS Loaded");

const token =
    localStorage.getItem("token");

const reviewsContainer =
    document.getElementById("farmerReviews");


async function loadFarmerReviews() {

    try {

        const response =
            await fetch(
                "/api/reviews/farmer",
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
            "Farmer Reviews:",
            data
        );


        if (!response.ok) {

            console.log(
                data.message
            );

            return;
        }


        displayReviews(data.reviews);


    } catch (error) {

        console.log(error);

    }

}


function displayReviews(reviews) {

    reviewsContainer.innerHTML = "";


    if (!reviews ||
        reviews.length === 0) {

        reviewsContainer.innerHTML = `

            <div class="bg-white p-5 rounded-xl shadow">

                <p class="text-gray-500">
                    No reviews yet.
                </p>

            </div>

        `;

        return;

    }


    reviews.forEach(review => {

        const card =
            document.createElement("div");


        card.className =
            "bg-white p-5 rounded-xl shadow";


        const stars =
            "⭐".repeat(
                Number(review.rating)
            );


        card.innerHTML = `

            <h3 class="font-bold text-lg">

                ${review.buyer_name}

            </h3>


            <p class="text-yellow-500 text-xl">

                ${stars}

            </p>


            <p class="font-semibold mt-2">

                Crop:
                ${review.crop_name}

            </p>


            <p class="text-gray-700 mt-2">

                ${review.review || "No written review"}

            </p>


            <p class="text-gray-400 text-sm mt-3">

                ${new Date(
                    review.created_at
                ).toLocaleDateString()}

            </p>

        `;


        reviewsContainer.appendChild(card);

    });

}


if (reviewsContainer) {

    loadFarmerReviews();

}