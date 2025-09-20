// backend/routes/auth.js

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// ====================
// SIGNUP ROUTE
// ====================
router.post('/signup', async (req, res) => {
    try {
        const { name, email, phone, gender, country, state, password, userType } = req.body;

        // Validate required fields
        if (!name || !email || !password || !userType) {
            return res.status(400).json({ message: "Please fill all required fields" });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = new User({
            name,
            email,
            phone,
            gender,
            country,
            state,
            password: hashedPassword,
            userType // "admin" or "player"
        });

        await newUser.save();
        res.status(201).json({ message: "User created successfully" });
    } catch (err) {
        console.error("Signup error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// ====================
// SIGNIN ROUTE
// ====================
router.post('/signin', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({ message: "Please provide email and password" });
        }

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "Invalid email or password" });

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid email or password" });

        // Return user data
        res.status(200).json({ message: "Login successful", user });
    } catch (err) {
        console.error("Signin error:", err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
