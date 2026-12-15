
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, "client")));
app.use("/client", express.static(path.join(__dirname, "client")));

// Serve public assets
app.use("/public", express.static(path.join(__dirname, "public")));

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const authRoutes = require("./routes/auth");


const cropRoutes = require("./routes/crops");

const orderRoutes = require("./routes/order");
const schemesRoutes = require("./routes/schemes");
const adminRoutes = require("./routes/admin");
const advancedFarmingRoutes = require("./routes/advanced-farming");
const farmerRightsRoutes = require("./routes/farmer-rights");
const organicFertilizerRoutes = require("./routes/organic-fertilizer");
const ratingRoutes = require("./routes/rating");
const reviewRoutes = require("./routes/review");

// These files must exist in your routes folder.
const paymentRoutes = require("./routes/payment");
const shippingRoutes = require("./routes/shipping");
const extendedRoutes = require("./routes/newroutes");

app.use("/api/auth", authRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/schemes", schemesRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/advanced-farming", advancedFarmingRoutes);
app.use("/api/farmer-rights", farmerRightsRoutes);
app.use("/api/organic-fertilizer", organicFertilizerRoutes);
app.use("/api/rating", ratingRoutes);
app.use("/api/review", reviewRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/shipping", shippingRoutes);
app.use("/api", extendedRoutes);

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "client", "index.html"));
});

app.get("/login.html", (req, res) => {
    const filePath = path.join(__dirname, "client", "login.html");

    if (!fs.existsSync(filePath)) {
        return res.status(404).send("Login page not found: client/login.html");
    }

    res.sendFile(filePath);
});

app.get("/register.html", (req, res) => {
    const filePath = path.join(__dirname, "client", "register.html");

    if (!fs.existsSync(filePath)) {
        return res.status(404).send("Register page not found: client/register.html");
    }

    res.sendFile(filePath);
});

const pages = [
    "dashboard.html",
    "consumer-dashboard.html",
    "admin-dashboard.html",
    "market.html"
];

pages.forEach((page) => {
    app.get(`/client/pages/${page}`, (req, res) => {
        const filePath = path.join(__dirname, "client", "pages", page);

        if (!fs.existsSync(filePath)) {
            return res.status(404).send(`Page not found: ${page}`);
        }

        res.sendFile(filePath);
    });
});

app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

app.use((err, req, res, next) => {
    console.error("Server error:", err);

    res.status(500).json({
        success: false,
        message: "Internal Server Error"
    });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log("Server running at http://localhost:" + PORT);
    });
}

module.exports = app;