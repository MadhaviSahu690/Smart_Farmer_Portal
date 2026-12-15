const db = require("../config/db");


const getAllFarmerRights = (req, res) => {

    const sql = `
        SELECT
            id,
            title,
            description,
            category,
            importance,
            official_link,
            created_at
        FROM farmer_rights
        ORDER BY id DESC
    `;


    db.query(sql, (err, result) => {

        if (err) {

            console.log(
                "FARMER RIGHTS ERROR:",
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

            rights: result

        });

    });

};


module.exports = {
    getAllFarmerRights
};