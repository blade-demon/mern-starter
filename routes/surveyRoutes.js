const express = require("express");
const requireLogin = require("../middlewares/requireLogin");
const requireCredits = require("../middlewares/requireCredits");
const asyncHandler = require("../middlewares/asyncHandler");
const { createSurvey, listSurveys } = require("../services/surveys");

const router = express.Router();

router.use(requireLogin);

router.get(
	"/",
	asyncHandler(async (req, res) => {
		const surveys = await listSurveys(req.user);
		res.send(surveys);
	})
);

router.post(
	"/",
	requireCredits,
	asyncHandler(async (req, res) => {
		const survey = await createSurvey(req.user, req.body || {});
		res.status(201).send(survey);
	})
);

module.exports = router;
