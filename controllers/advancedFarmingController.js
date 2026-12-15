const db = require("../config/db");

const getAllAdvancedFarming = (req, res) => {

    const sql = `
        SELECT
            id,
            technique_name,
            description,
            suitable_crops,
            benefits,
            implementation,
            created_at
        FROM advanced_farming
        ORDER BY id DESC
    `;

    db.query(sql, (err, result) => {

        if (err) {

            console.log(
                "ADVANCED FARMING ERROR:",
                err
            );

            return res.status(500).json({
                success: false,
                message: "Database Error",
                error: err.message
            });
        }

        res.json({
            success: true,
            techniques: result
        });

    });

};

module.exports = {
    getAllAdvancedFarming
};