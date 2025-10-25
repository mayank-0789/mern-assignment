const express = require("express");
const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const verifyToken = require("../middlewares/authMiddleware");
const sendEmailNotification = require("../utils/emailSender");

const router = express.Router();

// Utility function to generate random OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000); // 6-digit OTP
};

// Utility function to create JWT token
const createAuthToken = (userId) => {
  return jwt.sign({ userId }, process.env.secret_key_jwt, {
    expiresIn: "24h",
  });
};

// User registration endpoint
router.post("/register", async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered. Please use a different email.",
      });
    }

    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'user'
    });

    await newUser.save();

    res.status(201).json({
      success: true,
      message: "Registration successful! Please login to continue.",
    });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({
      success: false,
      message: "Registration failed. Please try again later.",
    });
  }
});

// User login endpoint
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found. Please register first.",
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password. Please try again.",
      });
    }

    // Generate authentication token
    const authToken = createAuthToken(user._id);

    res.status(200).json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token: authToken,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Login failed. Please try again later.",
    });
  }
});

// Get current authenticated user
router.get("/get-current-user", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.body.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: 'User authenticated successfully!',
      data: user
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user details.",
    });
  }
});

// Forgot password - Send OTP to email
router.patch("/forgetpassword", async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email input
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please provide your email address."
      });
    }

    // Find user by email
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found with this email address."
      });
    }

    // Generate OTP and set expiry
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = Date.now() + 15 * 60 * 1000; // 15 minutes validity

    await user.save();

    // Send OTP via email
    await sendEmailNotification("otp.html", user.email, {
      name: user.name,
      otp: otp
    });

    res.status(200).json({
      success: true,
      message: "OTP sent to your email. Please check your inbox.",
    });
  } catch (err) {
    console.error("Forget password error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to process request. Please try again later."
    });
  }
});


// Reset password using OTP
router.patch("/resetpassword", async (req, res) => {
  try {
    const { otp, password } = req.body;

    // Validate input fields
    if (!password || !otp) {
      return res.status(400).json({
        success: false,
        message: "Please provide both OTP and new password."
      });
    }

    // Find user with the provided OTP
    const user = await User.findOne({ otp });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Invalid OTP. Please try again."
      });
    }

    // Check if OTP has expired
    if (Date.now() > user.otpExpiry) {
      return res.status(401).json({
        success: false,
        message: "OTP has expired. Please request a new one."
      });
    }

    // Hash the new password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    user.password = hashedPassword;

    // Clear OTP fields
    user.otp = undefined;
    user.otpExpiry = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password reset successful! You can now login with your new password."
    });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to reset password. Please try again."
    });
  }
});

module.exports = router;
