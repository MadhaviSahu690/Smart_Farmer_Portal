const express = require("express");

const router = express.Router();

const cropController = require("../controllers/cropController");
const verifyToken = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");
const upload = require("../middleware/upload");

router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "Crop route working"
    });
});

router.get("/", cropController.getAllCrops);

router.get(
    "/my",
    verifyToken,
    checkRole("user"),
    cropController.getMyCrops
);

router.get(
    "/others",
    verifyToken,
    checkRole("user"),
    cropController.getOtherFarmerCrops
);

router.get(
    "/my-count",
    verifyToken,
    checkRole("user"),
    cropController.getMyCropCount
);

router.post(
    "/add",
    verifyToken,
    checkRole("user"),
    upload.single("image"),
    cropController.addCrop
);

router.delete(
    "/:id",
    verifyToken,
    checkRole("user"),
    cropController.deleteCrop
);

router.put(
    "/:id",
    verifyToken,
    checkRole("user"),
    cropController.updateCrop
);

router.get(
    "/:id",
    cropController.getCropById
);

module.exports = router;