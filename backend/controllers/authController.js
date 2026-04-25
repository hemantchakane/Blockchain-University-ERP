const pool = require("../db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

exports.login = async (req, res) => {
  try {
    let { email, password } = req.body;

    email = email.trim().toLowerCase();
    password = password.trim();

    const result = await pool.query(
      `
      SELECT id,email,password,role,wallet_address
      FROM users
      WHERE LOWER(email)=$1
      `,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: "User not registered"
      });
    }

    const user = result.rows[0];

    let valid = false;

    // If password is bcrypt hash
    if (user.password.startsWith("$2")) {
      valid = await bcrypt.compare(
        password,
        user.password
      );
    } else {
      // plain text fallback
      valid = password === user.password;
    }

    if (!valid) {
      return res.status(401).json({
        success: false,
        error: "Invalid password"
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        wallet: user.wallet_address
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        wallet_address: user.wallet_address
      }
    });

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      error: "Server error"
    });
  }
};