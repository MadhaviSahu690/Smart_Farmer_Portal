const express = require("express");

const router = express.Router();


// GET Advanced Farming information
router.get("/", (req, res) => {

    res.json({
        success: true,

        data: [
            {
                title: "Modern Irrigation",
                description:
                    "Use drip irrigation and sprinkler systems to save water and improve crop growth.",
                icon: "💧"
            },

            {
                title: "Organic Farming",
                description:
                    "Use compost, vermicompost and natural fertilizers to improve soil health.",
                icon: "🌱"
            },

            {
                title: "Crop Rotation",
                description:
                    "Rotate different crops in the same field to maintain soil fertility and reduce pests.",
                icon: "🔄"
            },

            {
                title: "Smart Farming",
                description:
                    "Use modern technology, sensors and data to improve agricultural productivity.",
                icon: "🚜"
            },

            {
                title: "Soil Testing",
                description:
                    "Test soil regularly to understand nutrient levels and select suitable fertilizers.",
                icon: "🧪"
            },

            {
                title: "Natural Pest Control",
                description:
                    "Use biological and natural pest-control methods to reduce harmful chemicals.",
                icon: "🐞"
            }
        ]
    });

});


module.exports = router;