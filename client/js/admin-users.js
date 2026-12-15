console.log("Admin Users JS Loaded");

const token =
    localStorage.getItem("token");

const usersContainer =
    document.getElementById("usersContainer");

const noUsers =
    document.getElementById("noUsers");


if (!token) {

    window.location.href =
        "../login.html";

}


async function loadUsers() {

    try {

        const response =
            await fetch(
                "/api/admin/users",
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
            "Users:",
            data
        );


        if (!response.ok || !data.success) {

            usersContainer.innerHTML = `
                <p class="text-red-600">
                    ${data.message || "Unable to load users"}
                </p>
            `;

            return;

        }


        if (
            !data.users ||
            data.users.length === 0
        ) {

            noUsers.classList.remove("hidden");

            return;

        }


        noUsers.classList.add("hidden");

        usersContainer.innerHTML = "";


        data.users.forEach(user => {

            usersContainer.innerHTML += `

                <div class="bg-white shadow-lg rounded-xl p-6">

                    <h3 class="text-xl font-bold text-green-700 mb-3">

                        👤 ${user.name}

                    </h3>

                    <p class="mb-2">

                        <strong>Email:</strong>
                        ${user.email}

                    </p>

                    <p class="mb-2">

                        <strong>Role:</strong>
                        ${user.role}

                    </p>

                    <p class="text-gray-500">

                        User ID:
                        ${user.id}

                    </p>

                </div>

            `;

        });

    }

    catch (error) {

        console.log(error);

        usersContainer.innerHTML = `

            <p class="text-red-600">
                Server Connection Failed
            </p>

        `;

    }

}


loadUsers();