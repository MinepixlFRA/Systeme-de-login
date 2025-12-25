const express = require("express");
const expressLayout = require("express-ejs-layouts");
const mysql = require("mysql2");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
dotenv.config({ path: './.env'});
const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static("public"));
app.use(expressLayout);
app.set("view engine", "ejs");

const pool = mysql.createPool({
    host: process.env.HOST,
    user: process.env.USER,
    password: process.env.PASSWORD,
    database: process.env.DATABASE
}).promise();

async function testDBConnection() {
    try {
        const connection = await pool.getConnection();
        console.log("✅ Connexion a la base de donnees reussie.");
        connection.release();
    } catch (err) {
        console.error("ca marche pas la db");
        console.error(err.message);
        process.exit(1);
    }
}

app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

app.use("/upload", require("./routes/upload"));
app.use("/auth", require("./routes/auth"));
app.use('/', require('./routes/pages'));

app.listen(port, async () => {
    console.log(`Le serveur se lance sur le port %d`, port);
    await testDBConnection();
})