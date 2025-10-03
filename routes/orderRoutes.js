const express = require('express');
const router = express.Router();
const orderController = require("../controllers/OrdersControllers");


function isAuthenticated(req, res, next) {
    if (req.isAuthenticated()) return next();
    res.status(401).json({ message: "Not authenticated" });
}

router.post('/', isAuthenticated, orderController.createOrder);
router.get('/', isAuthenticated, orderController.getOrders);
router.get('/:id', isAuthenticated, orderController.getOrderById);
router.put('/:id', isAuthenticated, orderController.updateOrder);
router.delete('/:id', isAuthenticated, orderController.deleteOrder);

module.exports = router;