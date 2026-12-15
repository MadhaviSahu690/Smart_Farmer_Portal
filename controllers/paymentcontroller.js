const db = require("../config/db");
const crypto = require("crypto");

/**
 * Initialize Payment Gateway
 * Supports: UPI, Credit Card, Razorpay Integration
 */

const initiatePayment = (req, res) => {
    const {
        order_id,
        amount,
        method
    } = req.body;

    const user_id = req.user.id;

    // Validation
    if (!order_id || !amount || !method) {
        return res.status(400).json({
            success: false,
            message: "Missing required fields"
        });
    }

    if (!['upi', 'card', 'netbanking'].includes(method)) {
        return res.status(400).json({
            success: false,
            message: "Invalid payment method"
        });
    }

    // Verify order exists and belongs to user
    const orderSql = `
        SELECT id, buyer_id, total_price, payment_status FROM orders WHERE id = ?
    `;

    db.query(orderSql, [order_id], (err, orders) => {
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

        // Check amount matches
        if (Number(amount) !== Number(order.total_price)) {
            return res.status(400).json({
                success: false,
                message: "Amount mismatch with order total"
            });
        }

        // Check user is buyer
        if (Number(order.buyer_id) !== Number(user_id)) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to pay for this order"
            });
        }

        // Generate payment reference
        const paymentRef = `PAY_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Create payment record
        const paymentSql = `
            INSERT INTO payments
            (order_id, user_id, amount, method, status, reference)
            VALUES (?, ?, ?, ?, 'pending', ?)
        `;

        db.query(
            paymentSql,
            [order_id, user_id, amount, method, paymentRef],
            (err, paymentResult) => {
                if (err) {
                    console.log("PAYMENT INSERT ERROR:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Failed to initiate payment"
                    });
                }

                // Return payment gateway URL or instructions
                const paymentData = {
                    success: true,
                    paymentId: paymentResult.insertId,
                    reference: paymentRef,
                    amount: amount,
                    method: method,
                    orderId: order_id
                };

                // Add method-specific instructions
                if (method === 'upi') {
                    paymentData.upiId = "smartfarmer@okhdfcbank";
                    paymentData.message = "Send payment to this UPI ID";
                    paymentData.instruction = "Enter UPI ID and authorize payment";
                }

                if (method === 'card') {
                    paymentData.cardForm = true;
                    paymentData.message = "Enter card details securely";
                }

                if (method === 'netbanking') {
                    paymentData.banks = [
                        'SBI', 'HDFC', 'ICICI', 'AXIS', 'KOTAK', 'Yes Bank', 'BOB'
                    ];
                    paymentData.message = "Select your bank";
                }

                res.json(paymentData);
            }
        );
    });
};

/**
 * Verify Payment (Webhook or manual verification)
 */
const verifyPayment = (req, res) => {
    const {
        paymentId,
        reference,
        transactionId,
        status
    } = req.body;

    if (!paymentId || !status) {
        return res.status(400).json({
            success: false,
            message: "Missing required fields"
        });
    }

    // Fetch payment record
    const paymentSql = `
        SELECT * FROM payments WHERE id = ? AND reference = ?
    `;

    db.query(paymentSql, [paymentId, reference], (err, payments) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        if (payments.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Payment record not found"
            });
        }

        const payment = payments[0];

        // Verify status
        if (!['success', 'failed', 'pending'].includes(status.toLowerCase())) {
            return res.status(400).json({
                success: false,
                message: "Invalid status"
            });
        }

        // Update payment record
        const updateSql = `
            UPDATE payments
            SET status = ?, 
                reference = ?,
                updated_at = NOW()
            WHERE id = ?
        `;

        db.query(
            updateSql,
            [status.toLowerCase(), transactionId || reference, paymentId],
            (err, updateResult) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: "Failed to update payment"
                    });
                }

                if (status.toLowerCase() === 'success') {
                    // Update order payment status
                    const orderUpdateSql = `
                        UPDATE orders
                        SET payment_status = 'completed',
                            payment_method = ?,
                            payment_ref = ?,
                            status = 'Confirmed'
                        WHERE id = ?
                    `;

                    db.query(
                        orderUpdateSql,
                        [payment.method, transactionId || reference, payment.order_id],
                        (err, orderResult) => {
                            if (err) {
                                console.log("ORDER UPDATE ERROR:", err);
                            }

                            // Create initial tracking record
                            const trackingSql = `
                                INSERT INTO order_tracking
                                (order_id, status, location, note)
                                VALUES (?, 'Confirmed', 'Payment received', 'Payment verified')
                            `;

                            db.query(trackingSql, [payment.order_id], (err) => {
                                if (err) console.log("TRACKING ERROR:", err);
                            });

                            res.json({
                                success: true,
                                message: "Payment verified successfully",
                                orderId: payment.order_id,
                                paymentId: paymentId
                            });
                        }
                    );
                } else if (status.toLowerCase() === 'failed') {
                    // Update order payment status to failed
                    const orderUpdateSql = `
                        UPDATE orders
                        SET payment_status = 'failed'
                        WHERE id = ?
                    `;

                    db.query(orderUpdateSql, [payment.order_id], (err) => {
                        res.json({
                            success: false,
                            message: "Payment failed",
                            orderId: payment.order_id,
                            paymentId: paymentId
                        });
                    });
                } else {
                    res.json({
                        success: true,
                        message: "Payment status updated",
                        status: status
                    });
                }
            }
        );
    });
};

/**
 * Get Payment Status
 */
const getPaymentStatus = (req, res) => {
    const { orderId } = req.params;
    const user_id = req.user.id;

    const sql = `
        SELECT p.*, o.buyer_id FROM payments p
        JOIN orders o ON p.order_id = o.id
        WHERE p.order_id = ? AND o.buyer_id = ?
        ORDER BY p.created_at DESC
        LIMIT 1
    `;

    db.query(sql, [orderId, user_id], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        res.json({
            success: true,
            payment: result[0]
        });
    });
};

/**
 * Get Payment History
 */
const getPaymentHistory = (req, res) => {
    const user_id = req.user.id;

    const sql = `
        SELECT 
            p.*,
            o.item_name,
            o.quantity,
            o.status as order_status
        FROM payments p
        JOIN orders o ON p.order_id = o.id
        WHERE p.user_id = ?
        ORDER BY p.created_at DESC
        LIMIT 50
    `;

    db.query(sql, [user_id], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        res.json({
            success: true,
            payments: result
        });
    });
};

/**
 * Cancel Payment
 */
const cancelPayment = (req, res) => {
    const { paymentId } = req.params;
    const user_id = req.user.id;

    // Verify ownership
    const paymentSql = `
        SELECT * FROM payments WHERE id = ? AND user_id = ?
    `;

    db.query(paymentSql, [paymentId, user_id], (err, payments) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        if (payments.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        const payment = payments[0];

        // Only pending payments can be cancelled
        if (payment.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel ${payment.status} payment`
            });
        }

        // Update payment status
        const updateSql = `
            UPDATE payments SET status = 'cancelled' WHERE id = ?
        `;

        db.query(updateSql, [paymentId], (err) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Failed to cancel payment"
                });
            }

            res.json({
                success: true,
                message: "Payment cancelled successfully"
            });
        });
    });
};

/**
 * Get Payment Methods and Processing Details
 */
const getPaymentMethods = (req, res) => {
    const methods = {
        upi: {
            name: "UPI (Unified Payments Interface)",
            icon: "📱",
            processingTime: "Instant",
            charges: "Free",
            description: "Send money directly using UPI ID"
        },
        card: {
            name: "Credit/Debit Card",
            icon: "💳",
            processingTime: "2-5 minutes",
            charges: "1.5% + GST",
            description: "Visa, MasterCard, RuPay supported"
        },
        netbanking: {
            name: "Net Banking",
            icon: "🏦",
            processingTime: "5-10 minutes",
            charges: "Free to ₹10 per transaction",
            description: "Direct bank transfer"
        },
        wallet: {
            name: "Digital Wallet",
            icon: "👛",
            processingTime: "Instant",
            charges: "Free",
            description: "Google Pay, PhonePe, Paytm"
        }
    };

    res.json({
        success: true,
        methods: methods
    });
};

module.exports = {
    initiatePayment,
    verifyPayment,
    getPaymentStatus,
    getPaymentHistory,
    cancelPayment,
    getPaymentMethods
};