// controllers/holding.controller.js
const Holding = require("../models/HoldingsModels");

// Dummy market price fetcher (replace with API)
async function getMarketPrice(symbol) {
  return 100 + Math.floor(Math.random() * 50);
}

module.exports.getHoldings = async (req, res) => {
  try {
    let holdings = await Holding.find({ userId: req.user._id });

    holdings = await Promise.all(
      holdings.map(async (h) => {
        const currentPrice = await getMarketPrice(h.name);

        const investment = h.qty * h.avg;
        const currentValue = h.qty * currentPrice;
        const pnl = currentValue - investment;

        h.price = currentPrice;
        h.net = pnl.toFixed(2);
        h.day = ((pnl / investment) * 100).toFixed(2) + "%";

        return h;
      })
    );

    res.status(200).json(holdings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
