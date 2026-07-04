const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { ObjectId } = require("mongodb");
const { connectToDatabase } = require("../db");

const router = express.Router();

function createToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email
    },
    process.env.JWT_SECRET || "giftlink_secret",
    {
      expiresIn: "1d"
    }
  );
}

function removePassword(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Missing token"
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "giftlink_secret");
    next();
  } catch (error) {
    return res.status(403).json({
      message: "Invalid token"
    });
  }
}

router.post("/register", async (req, res) => {
  try {
    const db = await connectToDatabase();
    const { name, email, password, location } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    const existingUser = await db.collection("users").findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      location: location || "",
      createdAt: new Date()
    };

    const result = await db.collection("users").insertOne(newUser);

    const user = {
      ...newUser,
      _id: result.insertedId
    };

    const token = createToken(user);

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: removePassword(user)
    });
  } catch (error) {
    res.status(500).json({
      message: "Registration failed",
      error: error.message
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const db = await connectToDatabase();
    const { email, password } = req.body;

    const user = await db.collection("users").findOne({
      email: email.toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    const token = createToken(user);

    res.json({
      message: "Login successful",
      token,
      user: removePassword(user)
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed",
      error: error.message
    });
  }
});

router.put("/users/:id", authenticate, async (req, res) => {
  try {
    const db = await connectToDatabase();
    const { id } = req.params;
    const { name, location } = req.body;

    if (req.user.id !== id) {
      return res.status(403).json({
        message: "You can only update your own profile"
      });
    }

    const updates = {};
    if (name) updates.name = name;
    if (location) updates.location = location;

    await db.collection("users").updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );

    const updatedUser = await db.collection("users").findOne({
      _id: new ObjectId(id)
    });

    res.json({
      message: "User updated successfully",
      user: removePassword(updatedUser)
    });
  } catch (error) {
    res.status(500).json({
      message: "Update failed",
      error: error.message
    });
  }
});

module.exports = router;
