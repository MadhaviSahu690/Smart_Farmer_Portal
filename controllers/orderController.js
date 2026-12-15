const db = require("../config/db");

const placeOrder = (req, res) => {
    const {
        crop_id,
        product_id,
        item_id,
        item_type,
        quantity,
        ship_name,
        ship_phone,
        ship_address,
        ship_city,
        ship_state,
        ship_pincode
    } = req.body;
    const buyer_id = req.user.id;
    const productOrder = item_type === "product" || Boolean(product_id);
    const itemId = productOrder
        ? (product_id || item_id)
        : (crop_id || item_id);

    if (!itemId || !Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
        return res.status(400).json({
            success: false,
            message: "Item ID and a positive quantity are required"
        });
    }

    const itemSql = productOrder
        ? "SELECT id, name AS item_name, price, stock AS quantity, user_id FROM homemade_products WHERE id = ?"
        : "SELECT id, crop_name AS item_name, price, quantity, user_id FROM crops WHERE id = ?";

    db.query(itemSql, [itemId], (err, items) => {
        if (err) {
            console.error("ORDER ITEM LOOKUP ERROR:", err);
            return res.status(500).json({
                success: false,
                message: "Database Error"
            });
        }

        if (items.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        const item = items[0];
        const orderQuantity = Number(quantity);

        if (orderQuantity > Number(item.quantity)) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity is not available"
            });
        }

        if (Number(item.user_id) === Number(buyer_id)) {
            return res.status(400).json({
                success: false,
                message: "You cannot order your own listing"
            });
        }

        const total_price = Number(item.price) * orderQuantity;

        const sql = `
            INSERT INTO orders
            (crop_id, product_id, item_name, buyer_id, seller_id, quantity,
             total_price, status, ship_name, ship_phone, ship_address,
             ship_city, ship_state, ship_pincode)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        db.query(
            sql,
            [
                productOrder ? null : itemId,
                productOrder ? itemId : null,
                item.item_name,
                buyer_id,
                item.user_id,
                orderQuantity,
                total_price,
                "Pending",
                ship_name || null,
                ship_phone || null,
                ship_address || null,
                ship_city || null,
                ship_state || null,
                ship_pincode || null
            ],
            (err, result) => {
                if (err) {
                    console.error("ORDER INSERT ERROR:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Failed to place order",
                        error: err.message
                    });
                }

                res.status(201).json({
                    success: true,
                    message: "Order Placed Successfully",
                    orderId: result.insertId
                });
            }
        );
    });
};

const getMyOrders = (req, res) => {
    const buyer_id = req.user.id;

    const sql = `
        SELECT
            o.id,
            o.crop_id,
            o.buyer_id,
            o.seller_id,
            o.quantity,
            o.total_price,
            o.status,
            o.order_date,
            COALESCE(c.crop_name, p.name, o.item_name) AS crop_name,
            COALESCE(c.crop_type, p.category) AS crop_type,
            COALESCE(c.price, p.price) AS price,
            u.name AS seller_name
        FROM orders o
        LEFT JOIN crops c ON o.crop_id = c.id
        LEFT JOIN homemade_products p ON o.product_id = p.id
        JOIN users u ON o.seller_id = u.id
        WHERE o.buyer_id = ?
        ORDER BY o.id DESC
    `;

    db.query(sql, [buyer_id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Database Error",
                error: err.message
            });
        }

        res.json({
            success: true,
            orders: result
        });
    });
};
const getReceivedOrders = (req, res) => {

    const seller_id = req.user.id;

    const sql = `
        SELECT
            o.id,
            o.crop_id,
            o.buyer_id,
            o.seller_id,
            o.quantity,
            o.total_price,
            o.status,
            o.order_date,
            COALESCE(c.crop_name, p.name, o.item_name) AS crop_name,
            COALESCE(c.crop_type, p.category) AS crop_type,
            COALESCE(c.price, p.price) AS price,
            u.name AS buyer_name,
            u.email AS buyer_email,
            u.phone AS buyer_phone,
            u.state AS buyer_state,
            u.district AS buyer_district
        FROM orders o
        LEFT JOIN crops c ON o.crop_id = c.id
        LEFT JOIN homemade_products p ON o.product_id = p.id
        JOIN users u ON o.buyer_id = u.id
        WHERE o.seller_id = ?
        ORDER BY o.id DESC
    `;

    db.query(sql, [seller_id], (err, result) => {

        if (err) {
            console.log("RECEIVED ORDERS ERROR:", err);

            return res.status(500).json({
                success: false,
                message: "Database Error",
                error: err.message
            });
        }

        res.json({
            success: true,
            orders: result
        });

    });

};

const updateOrderStatus = (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const seller_id = req.user.id;

    const allowedStatuses = [
        "Pending",
        "Accepted",
        "Rejected",
        "Completed"
    ];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid order status"
        });
    }

    const sql = `
        UPDATE orders
        SET status = ?
        WHERE id = ? AND seller_id = ?
    `;

    db.query(
        sql,
        [status, id, seller_id],
        (err, result) => {
            if (err) {
                console.log(err);
                return res.status(500).json({
                    success: false,
                    message: "Database Error",
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Order Not Found"
                });
            }

            res.json({
                success: true,
                message: "Order Status Updated Successfully"
            });
        }
    );
};

const getPendingOrderCount = (req, res) => {
    const seller_id = req.user.id;

    db.query(
        "SELECT COUNT(*) AS count FROM orders WHERE seller_id = ? AND status = 'Pending'",
        [seller_id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Failed to count pending orders"
                });
            }

            res.json({
                success: true,
                pendingOrders: result[0].count,
                count: result[0].count
            });
        }
    );
};

const getSales = (req, res) => {
    const seller_id = req.user.id;

    db.query(
        "SELECT COALESCE(SUM(total_price), 0) AS totalSales FROM orders WHERE seller_id = ? AND status = 'Completed'",
        [seller_id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Failed to calculate sales"
                });
            }

            res.json({
                success: true,
                totalSales: result[0].totalSales
            });
        }
    );
};

module.exports = {
    placeOrder,
    getMyOrders,
    getReceivedOrders,
    updateOrderStatus,
    getPendingOrderCount,
    getSales
};
