const express = require("express");
const config = require("../config/env");
const requireLogin = require("../middlewares/requireLogin");
const asyncHandler = require("../middlewares/asyncHandler");
const {
	createCheckoutSession,
	confirmCheckoutSession
} = require("../services/billing");

const router = express.Router();

router.use(requireLogin);

function resolveAppOrigin(req) {
	if (config.appUrl) {
		return config.appUrl;
	}
	if (config.isProduction) {
		return `${req.protocol}://${req.get("host")}`;
	}
	return "http://localhost:3000";
}

router.post(
	"/",
	asyncHandler(async (req, res) => {
		const session = await createCheckoutSession(req.user, resolveAppOrigin(req));
		res.send({ url: session.url });
	})
);

router.post(
	"/confirm",
	asyncHandler(async (req, res) => {
		const user = await confirmCheckoutSession(
			req.user,
			req.body && req.body.sessionId
		);
		res.send(user);
	})
);

module.exports = router;
