const db = require("../config/db");


const getAllOrganicFertilizers = (req, res) => {

    const sql = `
        SELECT
            id,
            fertilizer_name,
            suitable_crops,
            nutrients,
            benefits,
            preparation_method,
            application_method,
            usage_quantity,
            created_at
        FROM organic_fertilizers
        ORDER BY id DESC
    `;


    db.query(sql, (err, result) => {

        if (err) {

            console.log(
                "ORGANIC FERTILIZER ERROR:",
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

            fertilizers: result

        });

    });

};


module.exports = {

    getAllOrganicFertilizers

};