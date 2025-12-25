const mysql = require("mysql2");
const dotenv = require("dotenv");
dotenv.config({ path: './.env'});
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const pool = mysql.createPool({
    host: process.env.HOST,
    user: process.env.USER,
    password: process.env.PASSWORD,
    database: process.env.DATABASE
}).promise();

exports.register = async (req, res) => {
    console.log(req.body);

    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.pswd;
    const confirmpassword = req.body.pswdconfirm;

    try {
        const result = await pool.query("select email from users where email = ?", [email]);

        if (result[0].length > 0) {
            return res.render("register", {
                message_denied: "that email is already taken",
                message_succes: null
            });
        } else if( password !== confirmpassword ) {
            console.log("hit au dessus")
            return res.render("register", {
                message_denied: "Password don't match",
                message_succes: null
            });
        }
    } catch (e) {
        console.log("error : " + e);
    }

    let hashedpassword = await bcrypt.hash(password, 8);

    try {
        const insert = await pool.query('insert into users set ?', {name: name, email: email, password: hashedpassword});
        return res.render("register", {
            message_denied: null,
            message_succes: "User registered"
        });
    } catch (e) {
        console.log(e);
    }
    
}

exports.login = async (req, res) => {
    const email = req.body.email;
    const password = req.body.pswd;

    try {
        const result = await pool.query('select * from users where email = ?', [email]);

        if (result[0].length === 0) {
            return res.render("login", {
                message_denied: "email existe pas",
                message_succes: null
            });
        }

        const user = result[0][0];

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch) {
            return res.render("login", {
                message_denied: "mauvais mdp",
                message_succes: null
            });
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES }
        );

        res.cookie("jwt", token, {
            httpOnly: true,
            secure: false,
            maxAge: 24 * 60 * 60 * 1000
        });

        res.redirect("/");
    } catch (e) {
        console.log(e);
        res.status(500).send("Server Error");
    }
}

exports.logout = (req, res) => {
    res.clearCookie("jwt");
    res.redirect("/");
}