const express = require("express");

const router = express.Router();

const farmerRightsController =
    require("../controllers/farmerRightsController");


router.get(
    "/",
    farmerRightsController.getAllFarmerRights
);


module.exports = router;