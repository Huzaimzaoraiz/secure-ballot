const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const Roll = require("../models/roll.js");

const SECRET = process.env.JWT_SECRET || "supersecretadminjwtkey";

function emailOf(value) {
  return String(value || "").trim().toLowerCase();
}

async function list(req, res) {
  try {
    const filter = req.admin ? {} : { approved: true };
    const electors = await Roll.find(filter).select("-passwordHash").sort({ createdAt: -1 });
    res.json({ electors });
  } catch (error) {
    console.error("roll list:", error);
    res.status(500).json({ message: "Could not load electors" });
  }
}

async function register(req, res) {
  const displayName = String(req.body.displayName || "").trim();
  const email = emailOf(req.body.email);
  const password = String(req.body.password || "");

  if (!displayName || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required" });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const elector = await Roll.create({ displayName, email, passwordHash, approved: false });
    res.status(201).json({
      elector: {
        displayName: elector.displayName,
        email: elector.email,
        approved: elector.approved,
      },
      message: "Registration sent for admin approval",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This email is already registered" });
    }

    console.error("register:", error);
    res.status(500).json({ message: "Could not register" });
  }
}

async function login(req, res) {
  const email = emailOf(req.body.email);
  const password = String(req.body.password || "");

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const elector = await Roll.findOne({ email });

    if (!elector) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const ok = await bcrypt.compare(password, elector.passwordHash);

    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (!elector.approved) {
      return res.status(403).json({ message: "Your registration is waiting for admin approval" });
    }

    const token = jwt.sign({ id: elector._id, email: elector.email, role: "voter" }, SECRET, { expiresIn: "6h" });

    res.json({
      token,
      elector: {
        displayName: elector.displayName,
        email: elector.email,
        publicKey: elector.publicKey,
        approved: elector.approved,
      },
    });
  } catch (error) {
    console.error("user login:", error);
    res.status(500).json({ message: "Could not login" });
  }
}

async function bindKey(req, res) {
  const email = emailOf(req.user?.email || req.body.email);
  const publicKey = String(req.body.publicKey || "").trim();

  if (!email || !publicKey) {
    return res.status(400).json({ message: "Email and public key are required" });
  }

  try {
    const elector = await Roll.findOne({ email });

    if (!elector) {
      return res.status(404).json({ message: "This email is not on the election roll" });
    }

    if (!elector.approved) {
      return res.status(403).json({ message: "Registration is not approved" });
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

async function approve(req, res) {
  try {
    const elector = await Roll.findById(req.params.id);

    if (!elector) {
      return res.status(404).json({ message: "Voter not found" });
    }

    elector.approved = req.body.approved === false ? false : true;
    await elector.save();

    res.json({ elector });
  } catch (error) {
    console.error("approve voter:", error);
    res.status(500).json({ message: "Could not approve voter" });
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
      { $match: { approved: true, publicKey: { $nin: [null, publicKey] } } },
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

module.exports = { approve, bindKey, list, login, register, ring };
