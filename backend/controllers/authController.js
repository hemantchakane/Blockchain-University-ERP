const { ethers } = require("ethers");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const pool = require("../db");

let nonces = {};

// Hardhat test accounts
const ROLE_MAP = {
  "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266": "admin",
  "0x70997970c51812dc3a010c7d01b50e0d17dc79c8": "faculty",
  "0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc": "student"
};

// ================= NONCE =================
exports.getNonce = async (req, res) => {
  try {
    const { address } = req.body;

    if (!address) {
      return res.status(400).json({
        error: "Wallet address required"
      });
    }

    const normalized = address.toLowerCase();

    const nonce = crypto.randomBytes(16).toString("hex");

    nonces[normalized] = nonce;

    res.json({ nonce });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= VERIFY =================
exports.verifySignature = async (req, res) => {
  try {
    const { address, signature } = req.body;

    if (!address || !signature) {
      return res.status(400).json({
        error: "Address and signature required"
      });
    }

    const normalized = address.toLowerCase();

    const storedNonce = nonces[normalized];

    if (!storedNonce) {
      return res.status(400).json({
        error: "Nonce expired or not found"
      });
    }

    const recovered = ethers.utils.verifyMessage(
      storedNonce,
      signature
    );

    if (recovered.toLowerCase() !== normalized) {
      return res.status(401).json({
        success: false,
        error: "Invalid signature"
      });
    }

    delete nonces[normalized];

    // detect role
    const detectedRole =
      ROLE_MAP[normalized] || "student";

    // check existing user
    let user = await pool.query(
      "SELECT * FROM users WHERE wallet_address=$1",
      [normalized]
    );

    if (user.rows.length === 0) {
      user = await pool.query(
        `INSERT INTO users(wallet_address, role)
         VALUES($1,$2)
         RETURNING *`,
        [normalized, detectedRole]
      );
    }

    const currentUser = user.rows[0];

    const token = jwt.sign(
      {
        id: currentUser.id,
        wallet: currentUser.wallet_address,
        role: currentUser.role
      },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      token,
      user: currentUser
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};