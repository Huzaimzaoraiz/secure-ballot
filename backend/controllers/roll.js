const Roll = require("../models/roll.js");

function emailOf(value) {
  return String(value || "").trim().toLowerCase();
}

async function list(req, res) {
  try {
    const electors = await Roll.find({}).sort({ createdAt: -1 });
    res.json({ electors });
  } catch (error) {
    console.error("roll list:", error);
    res.status(500).json({ message: "Could not load electors" });
  }
}

async function add(req, res) {
  const displayName = String(req.body.displayName || "").trim();
  const email = emailOf(req.body.email);

  if (!displayName || !email) {
    return res.status(400).json({ message: "Name and email are required" });
  }

  try {
    const elector = await Roll.create({ displayName, email });
    res.status(201).json({ elector });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This elector is already registered" });
    }

    console.error("roll add:", error);
    res.status(500).json({ message: "Could not register elector" });
  }
}

async function claim(req, res) {
  const email = emailOf(req.body.email);

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    const elector = await Roll.findOne({ email });

    if (!elector) {
      return res.status(404).json({ message: "This email is not on the election roll" });
    }

    res.json({
      elector: {
        displayName: elector.displayName,
        email: elector.email,
        publicKey: elector.publicKey,
      },
    });
  } catch (error) {
    console.error("roll claim:", error);
    res.status(500).json({ message: "Could not claim elector record" });
  }
}

async function bindKey(req, res) {
  const email = emailOf(req.body.email);
  const publicKey = String(req.body.publicKey || "").trim();

  if (!email || !publicKey) {
    return res.status(400).json({ message: "Email and public key are required" });
  }

  try {
    const elector = await Roll.findOne({ email });

    if (!elector) {
      return res.status(404).json({ message: "This email is not on the election roll" });
    }

    if (elector.publicKey) {
      return res.status(409).json({ message: "A voting key is already bound to this elector" });
    }

    elector.publicKey = publicKey;
    await elector.save();

    res.json({ elector });
  } catch (error) {
    console.error("key bind:", error);
    res.status(500).json({ message: "Could not bind public key" });
  }
}

async function ring(req, res) {
  const publicKey = String(req.body.publicKey || "").trim();
  const size = 7;

  if (!publicKey) {
    return res.status(400).json({ message: "Public key is required" });
  }

  try {
    const otherKeys = await Roll.aggregate([
      { $match: { publicKey: { $nin: [null, publicKey] } } },
      { $sample: { size: size - 1 } },
      { $project: { publicKey: 1, _id: 0 } },
    ]);

    const keys = [...otherKeys.map((item) => item.publicKey), publicKey].sort(() => Math.random() - 0.5);

    if (keys.length < 2) {
      return res.status(409).json({ message: "Not enough registered public keys to build a ring" });
    }

    res.json({ ring: keys });
  } catch (error) {
    console.error("ring:", error);
    res.status(500).json({ message: "Could not build anonymity set" });
  }
}

module.exports = { add, bindKey, claim, list, ring };
