import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const allowedRoles = ["Admin", "Receptionist"];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const createToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET must be defined in environment variables");
  }

  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      email: user.email,
    },
    secret,
    {
      expiresIn: "7d",
    },
  );
};

export const signup = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, role } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedRole = allowedRoles.includes(role) ? role : "";

    // Validate the payload before hashing or writing to MongoDB.
    if (!name || !email || !password || !confirmPassword || !role) {
      return res.status(400).json({ error: "Please fill out all required fields." });
    }

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    if (!normalizedRole) {
      return res.status(400).json({ error: "Please choose Admin or Receptionist." });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match." });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters." });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ error: "Email is already registered." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: normalizedRole,
    });

    const token = createToken(user);

    res.status(201).json({
      message: "User registered successfully.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);

    if (error.code === 11000) {
      return res.status(409).json({ error: "Email is already registered." });
    }

    res.status(500).json({ error: "Unable to register user. Please try again later." });
  }
};

export const getCurrentUser = (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt,
    },
  });
};
