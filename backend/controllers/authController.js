const { ethers } = require("ethers");

let nonces = {};

exports.getNonce = (req, res) => {
  const { address } = req.body;

  const normalized = address.toLowerCase();

  const nonce = Math.floor(Math.random() * 1000000).toString();

  nonces[normalized] = nonce;

  console.log("Stored nonce:", nonce, "for", normalized);

  res.json({ nonce });
};

exports.verifySignature = (req, res) => {
  const { address, signature } = req.body;

  const normalized = address.toLowerCase();

  const storedNonce = nonces[normalized];

  console.log("Verifying...");
  console.log("Address:", normalized);
  console.log("Stored nonce:", storedNonce);
  console.log("Signature:", signature);

  if (!storedNonce) {
    return res.status(400).json({ error: "Nonce not found" });
  }

  try {
    const recovered = ethers.utils.verifyMessage(storedNonce, signature);

    console.log("Recovered:", recovered);

    if (recovered.toLowerCase() === normalized) {
      delete nonces[normalized]; // prevent replay
      return res.json({ success: true });
    }

    return res.status(401).json({ success: false });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};