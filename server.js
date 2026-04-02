// ===============================
//  ELYS1UM Node.js Server (Final Build)
// ===============================

import express from "express";
import bcrypt from "bcrypt";
import admin from "firebase-admin";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";
import { dirname } from "path";

// ✅ Import Firebase credentials
import serviceAccount from "./elys1um-firebase-adminsdk-1ku4s-a6419e266f.json" with { type: "json" };

// ===============================
//  Basic Setup
// ===============================
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// ===============================
//  Initialize Firebase
// ===============================
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// ===============================
//  Middleware
// ===============================
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, "public"))); // Serve static files (HTML, CSS, JS, images)

// ===============================
//  Static Page Routes (optional for clean URLs)
// ===============================
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.get("/signup", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "signup.html"));
});

app.get("/cart", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "cart.html"));
});

app.get("/shop", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "shop.html"));
});

// ===============================
//  🔐 SIGNUP ROUTE
// ===============================
app.post("/signup", async (req, res) => {
  const { name, email, password, number, tac, notification } = req.body;

  try {
    // Basic validation
    if (!name || !email || !password || !number) {
      return res.json({ alert: "Please fill all fields!" });
    }

    if (!tac) {
      return res.json({ alert: "You must agree to our Terms & Conditions." });
    }

    const userRef = db.collection("users").doc(email);
    const existingUser = await userRef.get();

    if (existingUser.exists) {
      return res.json({ alert: "Email already exists!" });
    }

    // Encrypt password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user to Firestore
    const userData = {
      name,
      email,
      password: hashedPassword,
      number,
      notification: notification || false,
      date: new Date().toISOString(),
    };

    await userRef.set(userData);
    console.log(`✅ New user signed up: ${email}`);

    // Response
    return res.json({
      name: userData.name,
      email: userData.email,
    });
  } catch (error) {
    console.error("❌ Signup Error:", error);
    return res.json({ alert: "Signup failed. Please try again later." });
  }
});

// ===============================
//  🔑 LOGIN ROUTE
// ===============================
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.json({ alert: "Please fill all fields!" });
    }

    const userRef = db.collection("users").doc(email);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.json({ alert: "Email not registered!" });
    }

    const user = userDoc.data();
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.json({ alert: "Incorrect password!" });
    }

    console.log(`✅ User logged in: ${email}`);
    return res.json({
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    console.error("❌ Login Error:", error);
    return res.json({ alert: "Login failed. Please try again later." });
  }
});

// ===============================
//  🛒 OPTIONAL CART FETCH
// ===============================
app.get("/cart-data", async (req, res) => {
  try {
    const snapshot = await db.collection("cart").get();
    const cartItems = snapshot.docs.map((doc) => doc.data());
    res.json(cartItems);
  } catch (err) {
    console.error("Cart fetch error:", err);
    res.status(500).json({ error: "Unable to load cart." });
  }
});

// ===============================
//  ⚙️ START SERVER
// ===============================
app.listen(PORT, () => {
  console.log(`🚀 ELYS1UM server running at http://localhost:${PORT}`);
});
