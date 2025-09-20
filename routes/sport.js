const express = require('express');
const router = express.Router();
const Sport = require('../models/Sport');

// Create a new sport (Admin only)
router.post('/create', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "Sport name is required" });

    const existing = await Sport.findOne({ name });
    if (existing) return res.status(400).json({ message: "Sport already exists" });

    const newSport = new Sport({ name });
    await newSport.save();

    res.status(201).json({ message: "Sport created successfully", sport: newSport });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all sports
router.get('/', async (req, res) => {
  try {
    const sports = await Sport.find();
    res.json(sports);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
