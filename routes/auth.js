const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

router.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Auth Route Working"
    });
});

router.post("/register", registerUser);
router.post("/login", loginUser);

module.exports = router;