const db = require("../config/db");

const addReview = (req, res) => {
    const buyer_id = req.user.id;

    const {
        order_id,
        rating,
        review
    } = req.body;

    if (!order_id || !rating) {
        return res.status(400).json({
            success: false,
            message: "Order ID and rating are required"
        });
    }

    if (Number(rating) < 1 || Number(rating) > 5) {
        return res.status(400).json({
            success: false,
            message: "Rating must be between 1 and 5"
        });
    }

    const orderSql = `
        SELECT
            id,
            crop_id,
            product_id,
            buyer_id,
            seller_id,
            status
        FROM orders
        WHERE id = ? AND buyer_id = ?
    `;

    db.query(
        orderSql,
        [order_id, buyer_id],
        (err, orders) => {
            if (err) {
                console.log("ORDER CHECK ERROR:", err);

                return res.status(500).json({
                    success: false,
                    message: "Database Error"
                });
            }

            if (orders.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found"
                });
            }

            const order = orders[0];

            if (Number(order.buyer_id) === Number(order.seller_id)) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot review your own crop"
                });
            }

            if (
                String(order.status).toLowerCase() !==
                "completed"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "You can review only completed orders"
                });
            }

            const checkReviewSql = `
                SELECT id
                FROM reviews
                WHERE order_id = ?
            `;

            db.query(
                checkReviewSql,
                [order_id],
                (err, existingReviews) => {
                    if (err) {
                        console.log(
                            "REVIEW CHECK ERROR:",
                            err
                        );

                        return res.status(500).json({
                            success: false,
                            message: "Database Error"
                        });
                    }

                    if (existingReviews.length > 0) {
                        return res.status(400).json({
                            success: false,
                            message: "You have already reviewed this order"
                        });
                    }

                    const insertSql = `
                        INSERT INTO reviews
                        (
                            order_id,
                            crop_id,
                            product_id,
                            buyer_id,
                            seller_id,
                            rating,
                            review
                        )
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    `;

                    db.query(
                        insertSql,
                        [
                            order.id,
                            order.crop_id,
                            order.product_id,
                            order.buyer_id,
                            order.seller_id,
                            Number(rating),
                            review || ""
                        ],
                        (err, result) => {
                            if (err) {
                                console.log(
                                    "REVIEW INSERT ERROR:",
                                    err
                                );

                                return res.status(500).json({
                                    success: false,
                                    message: "Failed to add review",
                                    error: err.message
                                });
                            }

                            res.status(201).json({
                                success: true,
                                message: "Review Added Successfully",
                                reviewId: result.insertId
                            });
                        }
                    );
                }
            );
        }
    );
};

const getFarmerReviews = (req, res) => {
    const seller_id = req.user.id;

    const sql = `
        SELECT
            r.id,
            r.order_id,
            r.rating,
            r.review,
            r.created_at,
            COALESCE(c.crop_name, p.name) AS crop_name,
            u.name AS buyer_name
        FROM reviews r
        LEFT JOIN crops c
            ON r.crop_id = c.id
        LEFT JOIN homemade_products p
            ON r.product_id = p.id
        JOIN users u
            ON r.buyer_id = u.id
        WHERE r.seller_id = ?
        ORDER BY r.created_at DESC
    `;

    db.query(
        sql,
        [seller_id],
        (err, result) => {
            if (err) {
                console.log("FARMER REVIEW ERROR:", err);

                return res.status(500).json({
                    success: false,
                    message: "Database Error"
                });
            }

            res.json({
                success: true,
                reviews: result
            });
        }
    );
};

const getCropReviews = (req, res) => {
    const crop_id = req.params.cropId;

    const sql = `
        SELECT
            r.id,
            r.rating,
            r.review,
            r.created_at,
            u.name AS buyer_name
        FROM reviews r
        JOIN users u
            ON r.buyer_id = u.id
        WHERE r.crop_id = ?
        ORDER BY r.created_at DESC
    `;

    db.query(
        sql,
        [crop_id],
        (err, result) => {
            if (err) {
                console.log("CROP REVIEW ERROR:", err);

                return res.status(500).json({
                    success: false,
                    message: "Database Error"
                });
            }

            res.json({
                success: true,
                reviews: result
            });
        }
    );
};

const getOrderReview = (req, res) => {
    const orderId = req.params.orderId;
    const buyerId = req.user.id;

    db.query(
        "SELECT id, order_id, rating, review, created_at FROM reviews WHERE order_id = ? AND buyer_id = ?",
        [orderId, buyerId],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database Error"
                });
            }

            res.json({
                success: true,
                rated: result.length > 0,
                review: result.length > 0 ? result[0] : null
            });
        }
    );
};

module.exports = {
    addReview,
    getFarmerReviews,
    getCropReviews,
    getOrderReview
};