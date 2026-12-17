const express = require("express");
const requireLogin = require("../middlewares/requireLogin");
const asyncHandler = require("../middlewares/asyncHandler");
const { purchaseCredits } = require("../services/billing");

const router = express.Router();

router.post(
	"/",
	requireLogin,
	asyncHandler(async (req, res) => {
		const user = await purchaseCredits(req.user, req.body && req.body.id);
		res.send(user);
	})
);

module.exports = router;
