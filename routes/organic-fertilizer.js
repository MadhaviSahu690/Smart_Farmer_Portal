const express = require("express");

const router = express.Router();

const organicFertilizerController =
    require("../controllers/organicfertilizerController");


router.get(
    "/",
    organicFertilizerController.getAllOrganicFertilizers
);


module.exports = router;