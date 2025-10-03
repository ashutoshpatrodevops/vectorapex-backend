const Order = require("../models/OrdersModel");
const Holding = require("../models/HoldingsModels")
module.exports.createOrder = async (req, res) => {
  try {
    const { name, qty, price, mode } = req.body;

    // 1. Save the order
    const newOrder = new Order({
      userId: req.user._id,
      name,
      qty,
      price,
      mode
    });
    await newOrder.save();

    // 2. Update Holdings
    let holding = await Holding.findOne({ userId: req.user._id, name });

    if (mode === "BUY") {
      if (holding) {
        // Recalculate avg buy price
        const totalShares = holding.qty + qty;
        const totalCost = holding.avg * holding.qty + price * qty;

        holding.qty = totalShares;
        holding.avg = totalCost / totalShares;
      } else {
        // New holding
        holding = new Holding({
          userId: req.user._id,
          name,
          qty,
          avg: price,
          price,     // last traded price
          net: "0",  // initialize
          day: "0"   // initialize
        });
      }
      await holding.save();
    }

    else if (mode === "SELL") {
      if (!holding || holding.qty < qty) {
        return res.status(400).json({ message: "Not enough holdings to sell" });
      }

      holding.qty -= qty;
      if (holding.qty === 0) {
        await Holding.deleteOne({ _id: holding._id });
      } else {
        await holding.save();
      }
    }

    res.status(201).json({ message: "Order executed successfully", order: newOrder });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports.getOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user._id });
        res.status(200).json(orders);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

// READ - Get single order by ID
module.exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
        if (!order) return res.status(404).json({ message: "Order not found" });
        res.status(200).json(order);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

// UPDATE
module.exports.updateOrder = async (req, res) => {
    try {
        const updatedOrder = await Order.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            req.body,
            { new: true }
        );
        if (!updatedOrder) return res.status(404).json({ message: "Order not found" });
        res.status(200).json({ message: "Order updated successfully", order: updatedOrder });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

// DELETE
module.exports.deleteOrder = async (req, res) => {
    try {
        const deletedOrder = await Order.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!deletedOrder) return res.status(404).json({ message: "Order not found" });
        res.status(200).json({ message: "Order deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};