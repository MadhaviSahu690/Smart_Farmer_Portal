const express = require("express");
const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:orderId", verifyToken, (req, res) => {
    const sql = `
        SELECT
            o.id AS orderId,
            COALESCE(o.item_name, c.crop_name, p.name) AS cropName,
            o.quantity,
            o.payment_status AS paymentStatus,
            COALESCE(
                (SELECT status FROM order_tracking
                 WHERE order_id = o.id ORDER BY created_at DESC LIMIT 1),
                o.status
            ) AS shippingStatus,
            o.buyer_id,
            o.seller_id
        FROM orders o
        LEFT JOIN crops c ON o.crop_id = c.id
        LEFT JOIN homemade_products p ON o.product_id = p.id
        WHERE o.id = ?
    `;

    db.query(sql, [req.params.orderId], (err, orders) => {
        if (err) {
            console.error("GET SHIPPING STATUS ERROR:", err);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch shipping status"
            });
        }

        if (!orders.length) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const order = orders[0];
        if (Number(order.buyer_id) !== Number(req.user.id) &&
            Number(order.seller_id) !== Number(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view this order"
            });
        }

        delete order.buyer_id;
        delete order.seller_id;
        res.json({ success: true, order });
    });
});

router.patch("/:orderId/status", verifyToken, (req, res) => {
    const allowedStatuses = [
        "Order Confirmed",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "Cancelled"
    ];
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid shipping status"
        });
    }

    db.query(
        "SELECT id FROM orders WHERE id = ? AND seller_id = ?",
        [req.params.orderId, req.user.id],
        (lookupError, orders) => {
            if (lookupError) {
                console.error("CHECK SHIPPING OWNER ERROR:", lookupError);
                return res.status(500).json({
                    success: false,
                    message: "Failed to verify order"
                });
            }

            if (!orders.length) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found"
                });
            }

            db.query(
                "INSERT INTO order_tracking (order_id, status) VALUES (?, ?)",
                [req.params.orderId, status],
                (insertError, result) => {
                    if (insertError) {
                        console.error("SAVE SHIPPING STATUS ERROR:", insertError);
                        return res.status(500).json({
                            success: false,
                            message: "Failed to update shipping status"
                        });
                    }

                    res.json({
                        success: true,
                        message: "Shipping status updated",
                        trackingId: result.insertId
                    });
                }
            );
        }
    );
});

module.exports = router;
