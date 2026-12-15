const db = require("../config/db");


const getDashboardStats = (req, res) => {

    const usersSql =
        "SELECT COUNT(*) AS totalUsers FROM users";

    const cropsSql =
        "SELECT COUNT(*) AS totalCrops FROM crops";

    const ordersSql =
        "SELECT COUNT(*) AS totalOrders FROM orders";


    db.query(usersSql, (err, usersResult) => {

        if (err) {

            console.log("USERS COUNT ERROR:", err);

            return res.status(500).json({
                success: false,
                message: "Database Error"
            });

        }


        db.query(cropsSql, (err, cropsResult) => {

            if (err) {

                console.log("CROPS COUNT ERROR:", err);

                return res.status(500).json({
                    success: false,
                    message: "Database Error"
                });

            }


            db.query(ordersSql, (err, ordersResult) => {

                if (err) {

                    console.log(
                        "ORDERS COUNT ERROR:",
                        err
                    );

                    return res.status(500).json({
                        success: false,
                        message: "Database Error"
                    });

                }


                res.json({

                    success: true,

                    totalUsers:
                        usersResult[0].totalUsers,

                    totalCrops:
                        cropsResult[0].totalCrops,

                    totalOrders:
                        ordersResult[0].totalOrders

                });

            });

        });

    });

};



const getAllUsers = (req, res) => {

    const sql = `
        SELECT
            id,
            name,
            email,
            role
        FROM users
        ORDER BY id DESC
    `;


    db.query(
        sql,
        (err, result) => {

            if (err) {

                console.log(
                    "ADMIN USERS ERROR:",
                    err
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Database Error",

                    error:
                        err.message

                });

            }


            res.json({

                success: true,

                users: result

            });

        }
    );

};



const getAllOrders = (req, res) => {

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

            buyer.name AS buyer_name,
            buyer.email AS buyer_email,

            seller.name AS seller_name

        FROM orders o

        LEFT JOIN crops c
            ON o.crop_id = c.id

        LEFT JOIN homemade_products p
            ON o.product_id = p.id

        LEFT JOIN users buyer
            ON o.buyer_id = buyer.id

        LEFT JOIN users seller
            ON o.seller_id = seller.id

        ORDER BY o.id DESC
    `;


    db.query(
        sql,
        (err, result) => {

            if (err) {

                console.log(
                    "ADMIN ORDERS ERROR:",
                    err
                );

                return res.status(500).json({

                    success: false,

                    message:
                        "Database Error",

                    error:
                        err.message

                });

            }


            res.json({

                success: true,

                orders: result

            });

        }
    );

};



module.exports = {

    getDashboardStats,

    getAllUsers,

    getAllOrders

};