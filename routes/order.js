const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");
const verifyToken = require("../middleware/authMiddleware");

router.post(
    "/place",
    verifyToken,
    orderController.placeOrder
);

router.get(
    "/my-orders",
    verifyToken,
    orderController.getMyOrders
);

router.get(
    "/received",
    verifyToken,
    orderController.getReceivedOrders
);

router.get(
    "/pending-count",
    verifyToken,
    orderController.getPendingOrderCount
);

router.get(
    "/sales",
    verifyToken,
    orderController.getSales
);

router.put(
    "/:id/status",
    verifyToken,
    orderController.updateOrderStatus
);

module.exports = router;
