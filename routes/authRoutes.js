const express = require("express");
const passport = require("passport");
const config = require("../config/env");

const oauthRouter = express.Router();
const sessionRouter = express.Router();

function requireOAuth(label, isConfigured) {
	return (req, res, next) => {
		if (!isConfigured()) {
			return res.status(503).send({ error: `${label} login is not configured` });
		}
		next();
	};
}

const requireGithub = requireOAuth(
	"GitHub",
	() => Boolean(config.githubClientID && config.githubClientSecret)
);
const requireGoogle = requireOAuth(
	"Google",
	() => Boolean(config.googleClientID && config.googleClientSecret)
);

oauthRouter.get(
	"/github",
	requireGithub,
	passport.authenticate("github", { scope: ["read:user"] })
);

oauthRouter.get(
	"/github/callback",
	requireGithub,
	passport.authenticate("github", { failureRedirect: "/" }),
	(req, res) => res.redirect("/surveys")
);

oauthRouter.get(
	"/google",
	requireGoogle,
	passport.authenticate("google", { scope: ["profile", "email"] })
);

oauthRouter.get(
	"/google/callback",
	requireGoogle,
	passport.authenticate("google", { failureRedirect: "/" }),
	(req, res) => res.redirect("/surveys")
);

sessionRouter.get("/logout", (req, res, next) => {
	req.logout(error => {
		if (error) {
			return next(error);
		}
		res.redirect("/");
	});
});

sessionRouter.get("/current_user", (req, res) => {
	res.send(req.user);
});

module.exports = { oauthRouter, sessionRouter };
