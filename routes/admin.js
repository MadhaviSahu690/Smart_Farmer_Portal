const express = require("express");

const router = express.Router();
const adminController = require("../controllers/adminController");
const verifyToken = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");

router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "Admin Route Working"
    });

    router.get(
        "/stats",
        verifyToken,
        checkRole("admin"),
        adminController.getDashboardStats
    );

    router.get(
        "/users",
        verifyToken,
        checkRole("admin"),
        adminController.getAllUsers
    );

    router.get(
        "/orders",
        verifyToken,
        checkRole("admin"),
        adminController.getAllOrders
    );
});

module.exports = router;