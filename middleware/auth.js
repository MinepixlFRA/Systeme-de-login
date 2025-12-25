const jwt = require('jsonwebtoken');
const mysql = require("mysql2");

const pool = mysql.createPool({
    host: process.env.HOST,
    user: process.env.USER,
    password: process.env.PASSWORD,
    database: process.env.DATABASE
}).promise();

exports.requireLogin = (req, res, next) => {
    const token = req.cookies.jwt;

    if (!token) {
        return res.redirect("/login");
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.id;
        // console.log(decoded);
        // console.log(req.userId);
        next();
    } catch (e) {
        return res.redirect("/login");
    }
};

exports.requireGuest = (req, res, next) => {
    const token = req.cookies.jwt;

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            return res.redirect("/profil");
        } catch {}
    }
    next();
}

// Permet de sotcker les données reltive aux utilisateurs connectés dans res.locals.user
exports.getUser = async (req, res, next) => {
    res.locals.user = null

    const token = req.cookies.jwt;
    if (!token) return next();

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const result = await pool.query(`select id, name, email from users where id = ?`, [decoded.id]);

        if (result[0].length > 0) {
            res.locals.user = result[0][0];
        }
    } catch {}

    next();
}