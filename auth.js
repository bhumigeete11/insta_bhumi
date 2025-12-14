const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// ------------------------
// Test Route (GET)
// ------------------------
router.get("/test", (req, res) => {
  res.send("Auth routes working");
});

// ------------------------
// Signup Route (POST)
// ------------------------
router.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 1. Validate request
    if (!username || !email || !password) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: "Email already exists" });
    }

    // 3. Hash password
    const hashed = await bcrypt.hash(password, 10);

    // 4. Create user in MongoDB
    const user = await User.create({
      username,
      email,
      password: hashed,
    });

    // 5. Return success response
    // Optionally, you can generate JWT here to log in immediately
    res.status(201).json({
      msg: "Signup successful",
      userId: user._id,
    });

  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ msg: "Server error" });
  }
});

// ------------------------
// Login Route (POST)
// ------------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User not found" });

    // 2. Compare password
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ msg: "Wrong password" });

    // 3. Generate JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d", // token expires in 7 days
    });

    // 4. Send token back
    res.json({ token });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
