
const db = require("../config/db");

/**
 * =====================
 * ORDER TRACKING
 * =====================
 */

/**
 * Add tracking update to order
 */
const addTrackingUpdate = (req, res) => {
    const { orderId } = req.params;
    const { status, location, note } = req.body;
    const seller_id = req.user.id;

    if (!status) {
        return res.status(400).json({
            success: false,
            message: "Status is required"
        });
    }

    // Verify seller owns this order
    const orderSql = `
        SELECT seller_id FROM orders WHERE id = ? AND seller_id = ?
    `;

    db.query(orderSql, [orderId, seller_id], (err, orders) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        if (orders.length === 0) {
            return res.status(403).json({
                success: false,
                message: "You don't have permission to track this order"
            });
        }

        // Insert tracking record
        const trackingSql = `
            INSERT INTO order_tracking
            (order_id, status, location, note)
            VALUES (?, ?, ?, ?)
        `;

        db.query(
            trackingSql,
            [orderId, status, location || null, note || null],
            (err, result) => {
                if (err) {
                    console.log("TRACKING INSERT ERROR:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Failed to add tracking update"
                    });
                }

                const orderUpdateSql = `
                    UPDATE orders SET status = ? WHERE id = ?
                `;

                db.query(orderUpdateSql, [status, orderId], (updateError) => {
                    if (updateError) {
                        console.error("ORDER UPDATE ERROR:", updateError);
                        return res.status(500).json({
                            success: false,
                            message: "Tracking was saved but order status could not be updated"
                        });
                    }

                    res.json({
                        success: true,
                        message: "Tracking updated successfully",
                        trackingId: result.insertId
                    });
                });
            }
        );
    });
};

/**
 * Get order tracking history
 */
const getOrderTracking = (req, res) => {
    const { orderId } = req.params;
    const user_id = req.user.id;

    // Verify user is buyer or seller
    const orderSql = `
        SELECT buyer_id, seller_id FROM orders WHERE id = ?
    `;

    db.query(orderSql, [orderId], (err, orders) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const order = orders[0];
        if (Number(order.buyer_id) !== Number(user_id) && Number(order.seller_id) !== Number(user_id)) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to view tracking"
            });
        }

        // Get tracking history
        const trackingSql = `
            SELECT * FROM order_tracking
            WHERE order_id = ?
            ORDER BY created_at ASC
        `;

        db.query(trackingSql, [orderId], (err, tracking) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Failed to fetch tracking"
                });
            }

            res.json({
                success: true,
                tracking: tracking,
                orderId: orderId
            });
        });
    });
};

/**
 * Get all tracking for a buyer
 */
const getMyOrdersTracking = (req, res) => {
    const buyer_id = req.user.id;

    const sql = `
        SELECT 
            o.id AS orderId,
            COALESCE(o.item_name, c.crop_name, p.name) AS itemName,
            o.quantity,
            o.status,
            o.order_date AS orderDate,
            (SELECT status FROM order_tracking
             WHERE order_id = o.id ORDER BY created_at DESC LIMIT 1) AS latestStatus,
            (SELECT location FROM order_tracking
             WHERE order_id = o.id ORDER BY created_at DESC LIMIT 1) AS latestLocation,
            (SELECT created_at FROM order_tracking
             WHERE order_id = o.id ORDER BY created_at DESC LIMIT 1) AS lastUpdate,
            u.name AS sellerName,
            u.state,
            u.district
        FROM orders o
        LEFT JOIN crops c ON o.crop_id = c.id
        LEFT JOIN homemade_products p ON o.product_id = p.id
        JOIN users u ON o.seller_id = u.id
        WHERE o.buyer_id = ?
        ORDER BY o.order_date DESC
        LIMIT 50
    `;

    db.query(sql, [buyer_id], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        res.json({
            success: true,
            orders: result
        });
    });
};

/**
 * =====================
 * COMMUNITY FEATURES
 * =====================
 */

/**
 * Send message in community
 */
const sendMessage = (req, res) => {
    const { room, message, messageType } = req.body;
    const sender_id = req.user.id;
    const sender_name = req.body.senderName;

    if (!room || !message) {
        return res.status(400).json({
            success: false,
            message: "Room and message are required"
        });
    }

    const sql = `
        INSERT INTO community_messages
        (room, sender_id, sender_name, message, message_type, is_read)
        VALUES (?, ?, ?, ?, ?, 0)
    `;

    db.query(
        sql,
        [room, sender_id, sender_name, message, messageType || 'text'],
        (err, result) => {
            if (err) {
                console.log("MESSAGE INSERT ERROR:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to send message"
                });
            }

            res.status(201).json({
                success: true,
                message: "Message sent successfully",
                messageId: result.insertId
            });
        }
    );
};

/**
 * Get messages from a room
 */
const getRoomMessages = (req, res) => {
    const { room } = req.params;
    const limit = req.query.limit || 50;
    const offset = req.query.offset || 0;

    const sql = `
        SELECT * FROM community_messages
        WHERE room = ?
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?
    `;

    db.query(sql, [room, parseInt(limit), parseInt(offset)], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        // Reverse to get chronological order
        result.reverse();

        res.json({
            success: true,
            messages: result,
            room: room,
            count: result.length
        });
    });
};

/**
 * Add farmer as connection (friend)
 */
const addConnection = (req, res) => {
    const { farmerId } = req.body;
    const user_id = req.user.id;

    if (!farmerId) {
        return res.status(400).json({
            success: false,
            message: "Farmer ID is required"
        });
    }

    if (Number(farmerId) === Number(user_id)) {
        return res.status(400).json({
            success: false,
            message: "Cannot add yourself as connection"
        });
    }

    // Check if already connected
    const checkSql = `
        SELECT id FROM farmer_connections
        WHERE (farmer1_id = ? AND farmer2_id = ?) OR (farmer1_id = ? AND farmer2_id = ?)
    `;

    db.query(checkSql, [user_id, farmerId, farmerId, user_id], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        if (result.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Already connected"
            });
        }

        // Add connection
        const addSql = `
            INSERT INTO farmer_connections
            (farmer1_id, farmer2_id, status)
            VALUES (?, ?, 'active')
        `;

        db.query(addSql, [user_id, farmerId], (err, addResult) => {
            if (err) {
                console.log("CONNECTION ADD ERROR:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to add connection"
                });
            }

            res.status(201).json({
                success: true,
                message: "Connection added successfully",
                connectionId: addResult.insertId
            });
        });
    });
};

/**
 * Get farmer connections/friends
 */
const getConnections = (req, res) => {
    const user_id = req.user.id;

    const sql = `
        SELECT 
            CASE 
                WHEN farmer1_id = ? THEN farmer2_id
                ELSE farmer1_id
            END as farmer_id,
            u.name,
            u.phone,
            u.state,
            u.district,
            u.village,
            fc.created_at
        FROM farmer_connections fc
        JOIN users u ON (
            CASE 
                WHEN fc.farmer1_id = ? THEN u.id = fc.farmer2_id
                ELSE u.id = fc.farmer1_id
            END
        )
        WHERE (fc.farmer1_id = ? OR fc.farmer2_id = ?)
        AND fc.status = 'active'
        ORDER BY fc.created_at DESC
    `;

    db.query(sql, [user_id, user_id, user_id, user_id], (err, result) => {
        if (err) {
            console.log("CONNECTIONS ERROR:", err);
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        res.json({
            success: true,
            connections: result,
            count: result.length
        });
    });
};

/**
 * Create community room (for group discussions)
 */
const createRoom = (req, res) => {
    const { roomName, roomType } = req.body;
    const user_id = req.user.id;

    if (!roomName) {
        return res.status(400).json({
            success: false,
            message: "Room name is required"
        });
    }

    // Generate room ID
    const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    res.json({
        success: true,
        message: "Room created successfully",
        roomId: roomId,
        roomName: roomName,
        roomType: roomType || 'public',
        createdBy: user_id
    });
};

/**
 * Search farmers in community
 */
const searchFarmers = (req, res) => {
    const { query, state, district } = req.query;
    const user_id = req.user.id;

    if (!query) {
        return res.status(400).json({
            success: false,
            message: "Search query is required"
        });
    }

    let sql = `
        SELECT 
            u.id,
            u.name,
            u.state,
            u.district,
            u.village,
            u.phone,
            COUNT(c.id) as crop_count
        FROM users u
        LEFT JOIN crops c ON u.id = c.user_id AND c.is_deleted = 0
        WHERE u.id != ? AND u.role = 'user'
        AND (u.name LIKE ? OR u.village LIKE ?)
    `;

    const params = [user_id, `%${query}%`, `%${query}%`];

    if (state) {
        sql += ` AND u.state = ?`;
        params.push(state);
    }

    if (district) {
        sql += ` AND u.district = ?`;
        params.push(district);
    }

    sql += ` GROUP BY u.id LIMIT 20`;

    db.query(sql, params, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Search error"
            });
        }

        res.json({
            success: true,
            farmers: result,
            count: result.length
        });
    });
};

module.exports = {
    addTrackingUpdate,
    getOrderTracking,
    getMyOrdersTracking,
    sendMessage,
    getRoomMessages,
    addConnection,
    getConnections,
    createRoom,
    searchFarmers
};