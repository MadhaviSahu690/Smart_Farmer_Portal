console.log("Advanced Farming JS Loaded");


const farmingContainer =
    document.getElementById(
        "farmingContainer"
    );


const searchInput =
    document.getElementById(
        "searchInput"
    );


const noResults =
    document.getElementById(
        "noResults"
    );


let farmingTechniques = [];



async function loadFarmingTechniques() {

    try {

        const response =
            await fetch(
                "/api/advanced-farming"
            );


        const data =
            await response.json();


        console.log(
            "Advanced Farming Response:",
            data
        );


        if (
            !response.ok ||
            !data.success
        ) {

            farmingContainer.innerHTML = `

                <p class="text-red-600">

                    ${
                        data.message ||
                        "Unable to load farming techniques"
                    }

                </p>

            `;

            return;

        }


        farmingTechniques =
            data.techniques || [];


        displayTechniques(
            farmingTechniques
        );

    }

    catch (error) {

        console.log(
            "Advanced Farming Error:",
            error
        );


        farmingContainer.innerHTML = `

            <p class="text-red-600">

                Server Connection Failed

            </p>

        `;

    }

}



function displayTechniques(
    techniques
) {

    farmingContainer.innerHTML = "";


    if (
        !techniques ||
        techniques.length === 0
    ) {

        noResults.classList.remove(
            "hidden"
        );

        return;

    }


    noResults.classList.add(
        "hidden"
    );


    techniques.forEach(
        technique => {

            farmingContainer.innerHTML += `

                <div
                    class="bg-white shadow-lg rounded-xl p-6 hover:shadow-2xl transition">


                    <h2
                        class="text-2xl font-bold text-green-700">

                        🚜
                        ${technique.technique_name}

                    </h2>


                    <div class="mt-4">

                        <p class="font-semibold">

                            Description

                        </p>

                        <p class="text-gray-600 mt-1">

                            ${
                                technique.description ||
                                "N/A"
                            }

                        </p>

                    </div>


                    <div class="mt-4">

                        <p class="font-semibold">

                            Suitable Crops

                        </p>

                        <p class="text-gray-600 mt-1">

                            ${
                                technique.suitable_crops ||
                                "N/A"
                            }

                        </p>

                    </div>


                    <div class="mt-4">

                        <p class="font-semibold">

                            Benefits

                        </p>

                        <p class="text-gray-600 mt-1">

                            ${
                                technique.benefits ||
                                "N/A"
                            }

                        </p>

                    </div>


                    <div class="mt-4">

                        <p class="font-semibold">

                            How to Implement

                        </p>

                        <p class="text-gray-600 mt-1">

                            ${
                                technique.implementation ||
                                "N/A"
                            }

                        </p>

                    </div>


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
            farmingTechniques.filter(
                technique => {

                    return (

                        (
                            technique.technique_name ||
                            ""
                        )
                        .toLowerCase()
                        .includes(search)

                        ||

                        (
                            technique.suitable_crops ||
                            ""
                        )
                        .toLowerCase()
                        .includes(search)

                        ||

                        (
                            technique.description ||
                            ""
                        )
                        .toLowerCase()
                        .includes(search)

                    );

                }
            );


        displayTechniques(
            filtered
        );

    }
);



loadFarmingTechniques();