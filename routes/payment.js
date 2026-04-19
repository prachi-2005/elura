const express = require("express");
const router = express.Router();

// ─── Process Payment ─────────────────────────────────────
// POST /api/payment
router.post("/", (req, res) => {
  const { amount } = req.body;

  if (!amount || typeof amount !== "number") {
    return res.status(400).json({
      status: "failed",
      success: false,
      message: "Invalid amount provided",
    });
  }

  if (amount > 0) {
    return res.json({
      status: "success",
      success: true,
      message: "Payment completed successfully",
      amount,
      transactionId: "TXN-" + Date.now(),
    });
  } else {
    return res.status(400).json({
      status: "failed",
      success: false,
      message: "Payment failed. Amount must be greater than 0.",
    });
  }
});

module.exports = router;
