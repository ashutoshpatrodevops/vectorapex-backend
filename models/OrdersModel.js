// models/OrderModel.js
const mongoose = require("mongoose");
const { OrderSchema } = require("../schemas/OrdersSchema");

const OrderModel = mongoose.model("Order", OrderSchema); // no "new"
module.exports = OrderModel;
