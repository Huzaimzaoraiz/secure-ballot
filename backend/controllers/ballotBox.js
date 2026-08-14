const Ballot = require("../models/ballot.js");
const Contest = require("../models/contest.js");
const lrs = require("../services/lrs.js");

async function cast(req, res) {
  try {
    const { message, ring, signature } = req.body;

    if (!message || !ring || !signature) {
      return res.status(400).json({ valid: false, error: "Ballot payload is incomplete" });
    }

    const body = typeof message === "string" ? message : JSON.stringify(message);
    const choices = JSON.parse(body);
    const contests = await Contest.find({ active: true });

    if (!contests.length) {
      return res.status(409).json({ valid: false, error: "No ballot has been configured" });
    }

    if (Object.keys(choices).length !== contests.length) {
      return res.status(400).json({ valid: false, error: "Ballot choices are invalid" });
    }

    for (const contest of contests) {
      const picked = choices[contest.title];

      if (!picked || !contest.candidates.includes(picked)) {
        return res.status(400).json({ valid: false, error: "Ballot choices are invalid" });
      }
    }

    if (!lrs.check(body, ring, signature)) {
      return res.status(400).json({ valid: false, error: "Ballot proof is invalid" });
    }

    const linkTag = signature.y0;
    const seen = await Ballot.findOne({ linkTag });

    if (seen) {
      return res.status(403).json({ valid: false, error: "This signing key has already cast a ballot" });
    }

    await Ballot.create({
      linkTag,
      choices,
      submittedAt: new Date(),
    });

    res.json({ valid: true, message: "Ballot accepted" });
  } catch (error) {
    console.error("cast ballot:", error);
    res.status(500).json({ valid: false, error: "Could not process ballot" });
  }
}

module.exports = { cast };
