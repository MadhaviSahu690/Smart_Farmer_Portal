const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const registerUser = (req, res) => {
    const { name, email, password, role, phone, state, district } = req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const normalizedName = typeof name === "string" ? name.trim() : "";
    const normalizedRole = role || "user";

    if (!normalizedName || !normalizedEmail || !password) {
        return res.status(400).json({
            success: false,
            message: "Name, Email and Password are required"
        });
    }

    if (!["user", "consumer"].includes(normalizedRole)) {
        return res.status(400).json({
            success: false,
            message: "Invalid registration role"
        });
    }

    db.query(
        "SELECT id FROM users WHERE email = ?",
        [normalizedEmail],
        (lookupError, users) => {
            if (lookupError) {
                console.error("CHECK USER DATABASE ERROR:", lookupError);
                return res.status(500).json({
                    success: false,
                    message: "Registration failed due to a database error."
                });
            }

            if (users.length) {
                return res.status(409).json({
                    success: false,
                    message: "User Already Exists"
                });
            }

            bcrypt.hash(password, 10)
                .then((hashedPassword) => {
                    const sql = `
                        INSERT INTO users
                        (name, email, password, role, phone, state, district)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    `;

                    db.query(
                        sql,
                        [
                            normalizedName,
                            normalizedEmail,
                            hashedPassword,
                            normalizedRole,
                            phone || null,
                            state || null,
                            district || null
                        ],
                        (insertError) => {
                            if (insertError) {
                                console.error("REGISTER USER DATABASE ERROR:", insertError);
                                return res.status(500).json({
                                    success: false,
                                    message: "Registration failed due to a database error."
                                });
                            }

                            res.status(201).json({
                                success: true,
                                message: "Registration Successful"
                            });
                        }
                    );
                })
                .catch((error) => {
                    console.error("PASSWORD HASH ERROR:", error);
                    res.status(500).json({
                        success: false,
                        message: "Registration failed."
                    });
                });
        }
    );
};

const loginUser = (req, res) => {
    const { email, password } = req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and Password are required"
        });
    }

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [normalizedEmail],
        (lookupError, users) => {
            if (lookupError) {
                console.error("LOGIN DATABASE ERROR:", lookupError);
                return res.status(500).json({
                    success: false,
                    message: "Login failed due to a database error."
                });
            }

            if (!users.length) {
                return res.status(404).json({
                    success: false,
                    message: "User Not Found"
                });
            }

            const user = users[0];
            bcrypt.compare(password, user.password)
                .then((isMatch) => {
                    if (!isMatch) {
                        return res.status(401).json({
                            success: false,
                            message: "Invalid email or password"
                        });
                    }

                    if (!process.env.JWT_SECRET) {
                        console.error("JWT_SECRET is not configured");
                        return res.status(500).json({
                            success: false,
                            message: "Authentication is not configured"
                        });
                    }

                    const token = jwt.sign(
                        { id: user.id, role: user.role },
                        process.env.JWT_SECRET,
                        { expiresIn: "1d" }
                    );

                    res.json({
                        success: true,
                        message: "Login Successful",
                        token,
                        user: {
                            id: user.id,
                            name: user.name,
                            email: user.email,
                            role: user.role
                        }
                    });
                })
                .catch((error) => {
                    console.error("PASSWORD COMPARE ERROR:", error);
                    res.status(500).json({
                        success: false,
                        message: "Login failed."
                    });
                });
        }
    );
};

module.exports = {
    registerUser,
    loginUser
};
