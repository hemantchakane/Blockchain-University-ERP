require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const studentRoutes = require("./routes/student");

const pool = require("./db");

const app = express();

// middleware
app.use(cors());
app.use(express.json());

// routes
app.use("/auth", authRoutes);
app.use("/student", studentRoutes);

// health check
app.get("/", (req, res) => {
  res.send("University ERP Backend Running");
});

// error handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    error: "Internal server error"
  });
});

const PORT = process.env.PORT || 5000;

// IMPORTANT: expose backend to LAN/mobile
app.listen(PORT, "0.0.0.0", async () => {
  console.log(`Server running on port ${PORT}`);

  try {
    await pool.query("SELECT NOW()");
    console.log("Connected to PostgreSQL");
  } catch (err) {
    console.log("Database connection failed");
    console.log(err.message);
  }
});