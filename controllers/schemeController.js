const db =
    require("../config/db");


const getAllSchemes = (req, res) => {

    const sql = `
        SELECT
            id,
            scheme_name,
            description,
            eligibility,
            benefits,
            official_link,
            created_at
        FROM government_schemes
        ORDER BY id DESC
    `;


    db.query(
        sql,
        (err, result) => {

            if (err) {

                console.log(
                    "SCHEME DATABASE ERROR:",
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

                schemes: result

            });

        }
    );

};


module.exports = {

    getAllSchemes

};