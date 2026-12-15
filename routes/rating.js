const express = require("express");

const router = express.Router();

const ratingController = require("../controllers/ratingController");
const verifyToken = require("../middleware/authMiddleware");

router.post(
    "/add",
    verifyToken,
    ratingController.addRating
);

router.get(
    "/order/:orderId",
    verifyToken,
    ratingController.getOrderRating
);

router.get(
    "/farmer/:farmerId",
    ratingController.getFarmerRating
);

router.get(
    "/my-rating",
    verifyToken,
    ratingController.getMyFarmerRating
);

router.get(
    "/farmer/:farmerId/reviews",
    ratingController.getFarmerReviews
);

module.exports = router;