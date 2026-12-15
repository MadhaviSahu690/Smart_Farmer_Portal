const db = require("../config/db");

const addRating = (req, res) => {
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
            buyer_id,
            seller_id,
            crop_id,
            status
        FROM orders
        WHERE id = ?
    `;

    db.query(
        orderSql,
        [order_id],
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
                    message: "Order Not Found"
                });
            }

            const order = orders[0];

            if (
                Number(order.buyer_id) !==
                Number(buyer_id)
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to rate this order"
                });
            }

            if (
                String(order.status).toLowerCase() !==
                "completed"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "You can rate only completed orders"
                });
            }

            if (
                Number(order.buyer_id) ===
                Number(order.seller_id)
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot rate your own crop"
                });
            }

            const checkRatingSql = `
                SELECT id
                FROM ratings
                WHERE order_id = ?
            `;

            db.query(
                checkRatingSql,
                [order_id],
                (err, existingRating) => {
                    if (err) {
                        console.log(
                            "RATING CHECK ERROR:",
                            err
                        );

                        return res.status(500).json({
                            success: false,
                            message: "Database Error"
                        });
                    }

                    if (existingRating.length > 0) {
                        return res.status(400).json({
                            success: false,
                            message: "You have already rated this order"
                        });
                    }

                    const insertSql = `
                        INSERT INTO ratings
                        (
                            order_id,
                            buyer_id,
                            farmer_id,
                            rating,
                            review
                        )
                        VALUES (?, ?, ?, ?, ?)
                    `;

                    db.query(
                        insertSql,
                        [
                            order_id,
                            buyer_id,
                            order.seller_id,
                            rating,
                            review || ""
                        ],
                        (err, result) => {
                            if (err) {
                                console.log(
                                    "RATING INSERT ERROR:",
                                    err
                                );

                                return res.status(500).json({
                                    success: false,
                                    message: "Failed to submit rating",
                                    error: err.message
                                });
                            }

                            res.status(201).json({
                                success: true,
                                message: "Rating Submitted Successfully",
                                ratingId: result.insertId
                            });
                        }
                    );
                }
            );
        }
    );
};

const getOrderRating = (req, res) => {
    const { orderId } = req.params;
    const buyer_id = req.user.id;

    const sql = `
        SELECT
            id,
            order_id,
            rating,
            review,
            created_at
        FROM ratings
        WHERE order_id = ?
        AND buyer_id = ?
    `;

    db.query(
        sql,
        [orderId, buyer_id],
        (err, result) => {
            if (err) {
                console.log(
                    "GET ORDER RATING ERROR:",
                    err
                );

                return res.status(500).json({
                    success: false,
                    message: "Database Error"
                });
            }

            res.json({
                success: true,
                rated: result.length > 0,
                rating: result.length > 0
                    ? result[0]
                    : null
            });
        }
    );
};

const getFarmerRating = (req, res) => {
    const farmer_id = req.params.farmerId;

    const sql = `
        SELECT
            ROUND(AVG(rating), 1) AS average_rating,
            COUNT(*) AS total_reviews
        FROM ratings
        WHERE farmer_id = ?
    `;

    db.query(
        sql,
        [farmer_id],
        (err, result) => {
            if (err) {
                console.log(
                    "FARMER RATING ERROR:",
                    err
                );

                return res.status(500).json({
                    success: false,
                    message: "Database Error"
                });
            }

            const average =
                result[0].average_rating || 0;

            const total =
                result[0].total_reviews || 0;

            res.json({
                success: true,
                average_rating: Number(average),
                total_reviews: Number(total)
            });
        }
    );
};

const getMyFarmerRating = (req, res) => {
    const farmer_id = req.user.id;

    const sql = `
        SELECT
            ROUND(AVG(rating), 1) AS average_rating,
            COUNT(*) AS total_reviews
        FROM ratings
        WHERE farmer_id = ?
    `;

    db.query(
        sql,
        [farmer_id],
        (err, result) => {
            if (err) {
                console.log(
                    "MY FARMER RATING ERROR:",
                    err
                );

                return res.status(500).json({
                    success: false,
                    message: "Database Error"
                });
            }

            const average =
                result[0].average_rating || 0;

            const total =
                result[0].total_reviews || 0;

            res.json({
                success: true,
                average_rating: Number(average),
                total_reviews: Number(total)
            });
        }
    );
};

const getFarmerReviews = (req, res) => {
    const farmer_id = req.params.farmerId;

    const sql = `
        SELECT
            r.id,
            r.rating,
            r.review,
            r.created_at,
            u.name AS buyer_name
        FROM ratings r
        JOIN users u
            ON r.buyer_id = u.id
        WHERE r.farmer_id = ?
        ORDER BY r.id DESC
    `;

    db.query(
        sql,
        [farmer_id],
        (err, result) => {
            if (err) {
                console.log(
                    "REVIEWS ERROR:",
                    err
                );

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

module.exports = {
    addRating,
    getOrderRating,
    getFarmerRating,
    getMyFarmerRating,
    getFarmerReviews
};