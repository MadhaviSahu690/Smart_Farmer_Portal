const db = require("../config/db");

const getAllProducts = (req, res) => {
    const sql = `
        SELECT p.*, u.name AS farmer_name
        FROM homemade_products p
        LEFT JOIN users u ON p.user_id = u.id
        ORDER BY p.id DESC
    `;

    db.query(sql, (err, products) => {
        if (err) {
            console.error("HOMEMADE PRODUCTS ERROR:", err);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch homemade products"
            });
        }

        res.json({ success: true, products });
    });
};

const getMyProducts = (req, res) => {
    const sql = `
        SELECT p.*, u.name AS farmer_name
        FROM homemade_products p
        LEFT JOIN users u ON p.user_id = u.id
        WHERE p.user_id = ?
        ORDER BY p.id DESC
    `;

    db.query(sql, [req.user.id], (err, products) => {
        if (err) {
            console.error("MY HOMEMADE PRODUCTS ERROR:", err);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch your products"
            });
        }

        res.json({ success: true, products });
    });
};

const getProductById = (req, res) => {
    const sql = `
        SELECT p.*, u.name AS farmer_name
        FROM homemade_products p
        LEFT JOIN users u ON p.user_id = u.id
        WHERE p.id = ?
    `;

    db.query(sql, [req.params.id], (err, products) => {
        if (err) {
            console.error("HOMEMADE PRODUCT ERROR:", err);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch product"
            });
        }

        if (!products.length) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({ success: true, product: products[0] });
    });
};

const addProduct = (req, res) => {
    const { name, category, description, price, stock, unit } = req.body;
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!name || !Number.isFinite(parsedPrice) || parsedPrice <= 0 ||
        !Number.isFinite(parsedStock) || parsedStock < 0) {
        return res.status(400).json({
            success: false,
            message: "Name, a positive price, and a non-negative stock are required"
        });
    }

    const sql = `
        INSERT INTO homemade_products
        (name, category, description, price, stock, unit, image, user_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            name.trim(),
            category || null,
            description || null,
            parsedPrice,
            parsedStock,
            unit || null,
            req.file ? req.file.filename : null,
            req.user.id
        ],
        (err, result) => {
            if (err) {
                console.error("ADD HOMEMADE PRODUCT ERROR:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to add product"
                });
            }

            res.status(201).json({
                success: true,
                message: "Product added successfully",
                productId: result.insertId
            });
        }
    );
};

const updateProduct = (req, res) => {
    const { name, category, description, price, stock, unit } = req.body;
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!name || !Number.isFinite(parsedPrice) || parsedPrice <= 0 ||
        !Number.isFinite(parsedStock) || parsedStock < 0) {
        return res.status(400).json({
            success: false,
            message: "Name, a positive price, and a non-negative stock are required"
        });
    }

    const sql = `
        UPDATE homemade_products
        SET name = ?, category = ?, description = ?, price = ?, stock = ?, unit = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [
            name.trim(),
            category || null,
            description || null,
            parsedPrice,
            parsedStock,
            unit || null,
            req.params.id,
            req.user.id
        ],
        (err, result) => {
            if (err) {
                console.error("UPDATE HOMEMADE PRODUCT ERROR:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to update product"
                });
            }

            if (!result.affectedRows) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found"
                });
            }

            res.json({ success: true, message: "Product updated successfully" });
        }
    );
};

const deleteProduct = (req, res) => {
    db.query(
        "DELETE FROM homemade_products WHERE id = ? AND user_id = ?",
        [req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                console.error("DELETE HOMEMADE PRODUCT ERROR:", err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to delete product"
                });
            }

            if (!result.affectedRows) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found"
                });
            }

            res.json({ success: true, message: "Product deleted successfully" });
        }
    );
};

const searchProducts = (req, res) => {
    const query = `%${String(req.query.q || "").trim()}%`;
    const sql = `
        SELECT p.*, u.name AS farmer_name
        FROM homemade_products p
        LEFT JOIN users u ON p.user_id = u.id
        WHERE p.name LIKE ? OR p.category LIKE ?
        ORDER BY p.id DESC
    `;

    db.query(sql, [query, query], (err, products) => {
        if (err) {
            console.error("SEARCH HOMEMADE PRODUCTS ERROR:", err);
            return res.status(500).json({
                success: false,
                message: "Failed to search products"
            });
        }

        res.json({ success: true, products });
    });
};

const getByCategory = (req, res) => {
    const sql = `
        SELECT p.*, u.name AS farmer_name
        FROM homemade_products p
        LEFT JOIN users u ON p.user_id = u.id
        WHERE p.category = ?
        ORDER BY p.id DESC
    `;

    db.query(sql, [req.params.category], (err, products) => {
        if (err) {
            console.error("HOMEMADE PRODUCTS CATEGORY ERROR:", err);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch products"
            });
        }

        res.json({ success: true, products });
    });
};

module.exports = {
    getAllProducts,
    getMyProducts,
    getProductById,
    addProduct,
    updateProduct,
    deleteProduct,
    searchProducts,
    getByCategory
};
