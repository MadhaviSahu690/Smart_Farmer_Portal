console.log("Farmer Rights JS Loaded");


const rightsContainer =
    document.getElementById(
        "rightsContainer"
    );


const searchInput =
    document.getElementById(
        "searchInput"
    );


const noResults =
    document.getElementById(
        "noResults"
    );


let farmerRights = [];



async function loadFarmerRights() {

    try {

        const response =
            await fetch(
                "/api/farmer-rights"
            );


        const data =
            await response.json();


        console.log(
            "Farmer Rights Response:",
            data
        );


        if (
            !response.ok ||
            !data.success
        ) {

            rightsContainer.innerHTML = `

                <p class="text-red-600">

                    ${
                        data.message ||
                        "Unable to load farmer rights"
                    }

                </p>

            `;

            return;

        }


        farmerRights =
            data.rights || [];


        displayRights(
            farmerRights
        );

    }

    catch (error) {

        console.log(
            "Farmer Rights Error:",
            error
        );


        rightsContainer.innerHTML = `

            <p class="text-red-600">

                Server Connection Failed

            </p>

        `;

    }

}



function displayRights(
    rights
) {

    rightsContainer.innerHTML = "";


    if (
        !rights ||
        rights.length === 0
    ) {

        noResults.classList.remove(
            "hidden"
        );

        return;

    }


    noResults.classList.add(
        "hidden"
    );


    rights.forEach(
        right => {

            rightsContainer.innerHTML += `

                <div
                    class="bg-white shadow-lg rounded-xl p-6 hover:shadow-2xl transition">


                    <div
                        class="flex justify-between items-start gap-3">

                        <h2
                            class="text-2xl font-bold text-green-700">

                            ⚖️
                            ${right.title}

                        </h2>


                        <span
                            class="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">

                            ${right.category || "General"}

                        </span>

                    </div>



                    <div class="mt-4">

                        <p
                            class="font-semibold text-gray-800">

                            Information

                        </p>

                        <p
                            class="text-gray-600 mt-1">

                            ${
                                right.description ||
                                "N/A"
                            }

                        </p>

                    </div>



                    <div class="mt-4">

                        <p
                            class="font-semibold text-gray-800">

                            Why It Is Important

                        </p>

                        <p
                            class="text-gray-600 mt-1">

                            ${
                                right.importance ||
                                "N/A"
                            }

                        </p>

                    </div>



                    ${
                        right.official_link
                        ?

                        `

                        <a
                            href="${right.official_link}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-block mt-5 bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700">

                            Official Resource

                        </a>

                        `

                        :

                        ""

                    }


                </div>

            `;

        }
    );

}



searchInput.addEventListener(
    "input",
    function () {

        const search =
            searchInput.value
                .toLowerCase()
                .trim();


        const filtered =
            farmerRights.filter(
                right => {

                    return (

                        (
                            right.title ||
                            ""
                        )
                        .toLowerCase()
                        .includes(search)

                        ||

                        (
                            right.category ||
                            ""
                        )
                        .toLowerCase()
                        .includes(search)

                        ||

                        (
                            right.description ||
                            ""
                        )
                        .toLowerCase()
                        .includes(search)

                    );

                }
            );


        displayRights(
            filtered
        );

    }
);



loadFarmerRights();