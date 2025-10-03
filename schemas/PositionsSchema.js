const mongoose = require('mongoose');
const {Schema} = require("mongoose");
const PositionSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    product: String,
    name: String,
    qty: Number,
    avg: Number,
    price: Number,
    net: String,
    day: String,
    isLoss: Boolean,
})

module.exports=mongoose.model("Position", PositionSchema);