const express = require("express");
const upload = require("../middleware/upload");
const auth = require("../middleware/auth");
const router = express.Router();

router.post("/profilpicture", auth.requireLogin, upload.single("profilpicture"));

module.exports = router;