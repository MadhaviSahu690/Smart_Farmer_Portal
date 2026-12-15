const db = require("../config/db");

const addCrop = (req, res) => {
    const {
        crop_name,
        crop_type,
        quantity,
        price,
        season,
        description
    } = req.body;

    const user_id = req.user.id;
    const image = req.file ? req.file.filename : null;

    if (!crop_name || !crop_type || !quantity || !price) {
        return res.status(400).json({
            success: false,
            message: "Crop name, crop type, quantity and price are required"
        });
    }

    const sql = `
        INSERT INTO crops
        (crop_name, crop_type, quantity, price, season, description, image, user_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            crop_name,
            crop_type,
            quantity,
            price,
            season || null,
            description || null,
            image,
            user_id
        ],
        (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to add crop"
                });
            }

            res.status(201).json({
                success: true,
                message: "Crop added successfully",
                crop_id: result.insertId
            });
        }
    );
};

const getAllCrops = (req, res) => {
    const sql = `
        SELECT
            crops.*,
            users.name AS farmer_name
        FROM crops
        LEFT JOIN users ON crops.user_id = users.id
        ORDER BY crops.id DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch crops"
            });
        }

        res.json({
            success: true,
            crops: results
        });
    });
};

const getMyCrops = (req, res) => {
    const userId = req.user.id;

    const sql = `
        SELECT
            crops.*,
            users.name AS farmer_name
        FROM crops
        LEFT JOIN users ON crops.user_id = users.id
        WHERE crops.user_id = ?
        ORDER BY crops.id DESC
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch my crops"
            });
        }

        res.json({
            success: true,
            crops: results
        });
    });
};

const getOtherFarmerCrops = (req, res) => {
    const userId = req.user.id;

    const sql = `
        SELECT
            crops.*,
            users.name AS farmer_name
        FROM crops
        LEFT JOIN users ON crops.user_id = users.id
        WHERE crops.user_id != ?
        ORDER BY crops.id DESC
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch other farmers crops"
            });
        }

        res.json({
            success: true,
            crops: results
        });
    });
};

const getCropById = (req, res) => {
    const cropId = req.params.id;

    const sql = `
        SELECT
            crops.*,
            users.name AS farmer_name
        FROM crops
        LEFT JOIN users ON crops.user_id = users.id
        WHERE crops.id = ?
    `;

    db.query(sql, [cropId], (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to fetch crop"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Crop not found"
            });
        }

        res.json({
            success: true,
            crop: results[0]
        });
    });
};

const deleteCrop = (req, res) => {
    const cropId = req.params.id;
    const userId = req.user.id;

    const sql = `
        DELETE FROM crops
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [cropId, userId], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to delete crop"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(403).json({
                success: false,
                message: "You can delete only your own crop"
            });
        }

        res.json({
            success: true,
            message: "Crop deleted successfully"
        });
    });
};

const updateCrop = (req, res) => {
    const cropId = req.params.id;
    const userId = req.user.id;

    const {
        crop_name,
        crop_type,
        quantity,
        price,
        season,
        description
    } = req.body;

    const sql = `
        UPDATE crops
        SET
            crop_name = ?,
            crop_type = ?,
            quantity = ?,
            price = ?,
            season = ?,
            description = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [
            crop_name,
            crop_type,
            quantity,
            price,
            season || null,
            description || null,
            cropId,
            userId
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Failed to update crop"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(403).json({
                    success: false,
                    message: "You can edit only your own crop"
                });
            }

            res.json({
                success: true,
                message: "Crop updated successfully"
            });
        }
    );
};

const getMyCropCount = (req, res) => {
    const userId = req.user.id;

    db.query(
        "SELECT COUNT(*) AS count FROM crops WHERE user_id = ?",
        [userId],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Failed to count crops"
                });
            }

            res.json({
                success: true,
                count: results[0].count,
                totalCrops: results[0].count
            });
        }
    );
};

module.exports = {
    addCrop,
    getAllCrops,
    getMyCrops,
    getOtherFarmerCrops,
    getCropById,
    deleteCrop,
    updateCrop,
    getMyCropCount
};
