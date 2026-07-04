const express = require("express");
const { connectToDatabase } = require("../db");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const db = await connectToDatabase();
    const gifts = await db.collection("gifts").find({}).toArray();

    res.json({
      count: gifts.length,
      gifts
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching gifts",
      error: error.message
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const db = await connectToDatabase();

    const gift = await db.collection("gifts").findOne({
      id: req.params.id
    });

    if (!gift) {
      return res.status(404).json({
        message: "Gift not found"
      });
    }

    res.json(gift);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching gift",
      error: error.message
    });
  }
});

module.exports = router;
