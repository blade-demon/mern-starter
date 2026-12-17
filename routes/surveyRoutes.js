const express = require("express");
const requireLogin = require("../middlewares/requireLogin");
const requireCredits = require("../middlewares/requireCredits");
const asyncHandler = require("../middlewares/asyncHandler");
const { createSurvey } = require("../services/surveys");

const router = express.Router();

router.post(
	"/",
	requireLogin,
	requireCredits,
	asyncHandler(async (req, res) => {
		const survey = await createSurvey(req.user, req.body || {});
		res.status(201).send(survey);
	})
);

module.exports = router;
