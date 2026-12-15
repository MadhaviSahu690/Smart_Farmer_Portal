console.log("Government Schemes JS Loaded");


const schemesContainer = document.getElementById("schemesContainer");
const noSchemes = document.getElementById("noSchemes");

function showError(message) {
    if (noSchemes) {
        noSchemes.classList.add("hidden");
    }

    if (schemesContainer) {
        schemesContainer.textContent = "";
        const errorMessage = document.createElement("p");
        errorMessage.className = "text-red-600";
        errorMessage.textContent = message;
        schemesContainer.appendChild(errorMessage);
    }
}

function addSchemeField(card, label, value) {
    const section = document.createElement("div");
    section.className = "mt-4";

    const heading = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = `${label}:`;
    heading.appendChild(strong);

    const content = document.createElement("p");
    content.className = "text-gray-600 mt-1";
    content.textContent = value || "Not available";

    section.append(heading, content);
    card.appendChild(section);
}

function renderSchemes(schemes) {
    schemesContainer.replaceChildren();

    if (schemes.length === 0) {
        noSchemes?.classList.remove("hidden");
        return;
    }

    noSchemes?.classList.add("hidden");

    schemes.forEach((scheme) => {
        const card = document.createElement("article");
        card.className = "bg-white shadow-lg rounded-xl p-6";

        const title = document.createElement("h3");
        title.className = "text-2xl font-bold text-green-700";
        title.textContent = `🏛️ ${scheme.scheme_name || "Untitled scheme"}`;
        card.appendChild(title);

        addSchemeField(card, "Description", scheme.description);
        addSchemeField(card, "Eligibility", scheme.eligibility);
        addSchemeField(card, "Benefits", scheme.benefits);

        if (scheme.official_link) {
            try {
                const url = new URL(scheme.official_link);
                if (url.protocol === "https:" || url.protocol === "http:") {
                    const link = document.createElement("a");
                    link.href = url.href;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    link.className =
                        "inline-block mt-5 bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700";
                    link.textContent = "Official Website";
                    card.appendChild(link);
                }
            } catch {
                console.warn("Skipping invalid scheme URL:", scheme.official_link);
            }
        }

        schemesContainer.appendChild(card);
    });
}

async function loadSchemes() {
    if (!schemesContainer) {
        console.error("Government schemes container was not found.");
        return;
    }

    try {
        const response = await fetch("/api/schemes");
        const data = await response.json().catch(() => null);

        if (!response.ok || !data?.success) {
            throw new Error(
                data?.message || `Unable to load schemes (HTTP ${response.status}).`
            );
        }

        if (!Array.isArray(data.schemes)) {
            throw new Error("The schemes response has an invalid format.");
        }

        renderSchemes(data.schemes);
    } catch (error) {
        console.error("Government Schemes Error:", error);
        showError(error.message || "Unable to connect to the server.");
    }
}

loadSchemes();