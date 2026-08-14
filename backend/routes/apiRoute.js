const express = require("express");
const admin = require("../controllers/admin.js");
const box = require("../controllers/ballotBox.js");
const contest = require("../controllers/contest.js");
const roll = require("../controllers/roll.js");
const contestRules = require("../middlewares/contestRules.js");
const loginRules = require("../middlewares/loginRules.js");
const requireAdmin = require("../middlewares/requireAdmin.js");
const requireUser = require("../middlewares/requireUser.js");
const userRules = require("../middlewares/userRules.js");

const apiRouter = express.Router();

apiRouter.get("/health", (req, res) => {
  res.json({ ok: true });
});

apiRouter.post("/auth/admin/login", loginRules, admin.login);
apiRouter.post("/auth/voters/login", userRules.login, roll.login);

apiRouter.get("/election", admin.status);
apiRouter.patch("/election", requireAdmin, admin.updateElection);

apiRouter.get("/voters", roll.list);
apiRouter.post("/voters", userRules.register, roll.register);
apiRouter.get("/admin/voters", requireAdmin, roll.list);
apiRouter.patch("/voters/:id/approval", requireAdmin, roll.approve);
apiRouter.put("/voters/me/key", requireUser, userRules.key, roll.bindKey);

apiRouter.post("/rings", roll.ring);

apiRouter.get("/contests", contest.list);
apiRouter.post("/contests", requireAdmin, contestRules, contest.add);
apiRouter.delete("/contests/:id", requireAdmin, contest.remove);

apiRouter.get("/ballots/schema", contest.list);
apiRouter.post("/ballots", box.cast);

apiRouter.get("/results", requireAdmin, admin.results);

module.exports = apiRouter;
