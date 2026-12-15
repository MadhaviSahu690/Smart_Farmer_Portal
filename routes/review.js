const express = require("express");

const router = express.Router();

const reviewController = require("../controllers/reviewController");

const verifyToken = require("../middleware/authMiddleware");


// Consumer adds review
router.post(
    "/add",
    verifyToken,
    reviewController.addReview
);

router.post(
    "/",
    verifyToken,
    reviewController.addReview
);

router.get(
    "/order/:orderId",
    verifyToken,
    reviewController.getOrderReview
);


// Farmer gets his reviews
router.get(
    "/farmer",
    verifyToken,
    reviewController.getFarmerReviews
);


// Anyone can get reviews of a crop
router.get(
    "/crop/:cropId",
    reviewController.getCropReviews
);


module.exports = router;