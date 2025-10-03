// controllers/position.controller.js
const Position = require("../models/PositionsModels");

// Add a new position
module.exports.addPosition = async (req, res) => {
  try {
    const { product, name, qty, avg, price, net, day, isLoss } = req.body;

    const newPosition = new Position({
      userId: req.user._id, // assuming you're using authentication middleware
      product,
      name,
      qty,
      avg,
      price,
      net,
      day,
      isLoss,
    });

    await newPosition.save();
    res.status(201).json({ message: "Position added successfully", newPosition });
  } catch (error) {
    res.status(500).json({ message: "Error adding position", error: error.message });
  }
};

// Get all positions for a user
module.exports.getPositions = async (req, res) => {
  try {
    const positions = await Position.find({ userId: req.user._id });
    res.status(200).json(positions);
  } catch (error) {
    res.status(500).json({ message: "Error fetching positions", error: error.message });
  }
};

// Edit a position
module.exports.editPosition = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedPosition = await Position.findOneAndUpdate(
      { _id: id, userId: req.user._id }, // ensures only the owner can update
      req.body,
      { new: true }
    );

    if (!updatedPosition) {
      return res.status(404).json({ message: "Position not found" });
    }

    res.status(200).json({ message: "Position updated successfully", updatedPosition });
  } catch (error) {
    res.status(500).json({ message: "Error updating position", error: error.message });
  }
};

// Delete a position
module.exports.deletePosition = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedPosition = await Position.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });

    if (!deletedPosition) {
      return res.status(404).json({ message: "Position not found" });
    }

    res.status(200).json({ message: "Position deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting position", error: error.message });
  }
};


