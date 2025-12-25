const express = require("express");
const auth = require("../middleware/auth");
const router = express.Router();

router.use(auth.getUser);

router.get("", (req, res) => {
    res.render("home.ejs");
});

router.get("/register", auth.requireGuest, (req, res) => {
    res.render("register.ejs", {
        message_denied: null,
        message_succes: null
    });
});

router.get("/login", auth.requireGuest, (req, res) => {
    res.render("login", {
        message_denied: null,
        message_succes: null
    });
});

router.get("/profil", auth.requireLogin, auth.getUser, async (req, res) => {
    res.render("profil", {
        message_denied: null,
        message_succes: null
    });
});

module.exports = router;