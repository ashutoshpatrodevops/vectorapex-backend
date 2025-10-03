const express = require('express');
const router = express.Router();
const holdingController = require("../controllers/HoldingsController");

function isAuthenticated(req, res, next) {
    if (req.isAuthenticated()) return next();
    res.status(401).json({ message: "Not authenticated" });
}

// GET all holdings for a user
router.get('/', isAuthenticated, holdingController.getHoldings);

module.exports = router;
