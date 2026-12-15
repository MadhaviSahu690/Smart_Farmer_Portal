const express = require("express");
const router = express.Router();

const homemadeController = require("../controllers/homemadeController");
const paymentController = require("../controllers/paymentcontroller");
const trackingController = require("../controllers/trackingcommunitycontroller");
const verifyToken = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");
const upload = require("../middleware/upload");

router.get("/homemade", homemadeController.getAllProducts);
router.get("/homemade/search", homemadeController.searchProducts);
router.get("/homemade/category/:category", homemadeController.getByCategory);
router.get("/homemade/my-products", verifyToken, homemadeController.getMyProducts);
router.post(
    "/homemade/add",
    verifyToken,
    checkRole("user", "farmer"),
    upload.single("image"),
    homemadeController.addProduct
);
router.get("/homemade/:id", homemadeController.getProductById);
router.put(
    "/homemade/:id",
    verifyToken,
    checkRole("user", "farmer"),
    homemadeController.updateProduct
);
router.delete(
    "/homemade/:id",
    verifyToken,
    checkRole("user", "farmer"),
    homemadeController.deleteProduct
);

router.post("/payments/initiate", verifyToken, paymentController.initiatePayment);
router.post("/payments/verify", verifyToken, paymentController.verifyPayment);
router.get(
    "/payments/history",
    verifyToken,
    paymentController.getPaymentHistory
);
router.get(
    "/payments/methods",
    paymentController.getPaymentMethods
);
router.get(
    "/payments/:orderId/status",
    verifyToken,
    paymentController.getPaymentStatus
);
router.post(
    "/payments/:paymentId/cancel",
    verifyToken,
    paymentController.cancelPayment
);

router.get(
    "/tracking/my-orders",
    verifyToken,
    trackingController.getMyOrdersTracking
);
router.get(
    "/tracking/:orderId",
    verifyToken,
    trackingController.getOrderTracking
);
router.post(
    "/tracking/:orderId/update",
    verifyToken,
    checkRole("user", "farmer"),
    trackingController.addTrackingUpdate
);

router.post(
    "/community/message",
    verifyToken,
    trackingController.sendMessage
);
router.get(
    "/community/room/:room/messages",
    verifyToken,
    trackingController.getRoomMessages
);
router.post(
    "/community/connect",
    verifyToken,
    trackingController.addConnection
);
router.get(
    "/community/connections",
    verifyToken,
    trackingController.getConnections
);
router.post(
    "/community/room",
    verifyToken,
    trackingController.createRoom
);
router.get(
    "/community/search-farmers",
    verifyToken,
    trackingController.searchFarmers
);

module.exports = router;
