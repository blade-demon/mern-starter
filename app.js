const express = require("express");
const path = require("path");
const cookieSession = require("cookie-session");
const passport = require("passport");
const config = require("./config/env");
const { oauthRouter, sessionRouter } = require("./routes/authRoutes");
const billingRoutes = require("./routes/billingRoutes");
const surveyRoutes = require("./routes/surveyRoutes");
const errorHandler = require("./middlewares/errorHandler");

require("./services/passport");

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function attachSessionCallbacks(session) {
	if (!session) {
		return;
	}
	if (!session.regenerate) {
		Object.defineProperty(session, "regenerate", {
			configurable: true,
			value(callback) {
				for (const key of Object.keys(session)) {
					delete session[key];
				}
				callback();
			}
		});
	}
	if (!session.save) {
		Object.defineProperty(session, "save", {
			configurable: true,
			value(callback) {
				callback();
			}
		});
	}
}

function createApp() {
	const app = express();

	app.use(express.json());
	app.use(
		cookieSession({
			maxAge: THIRTY_DAYS_MS,
			keys: [config.cookieKey]
		})
	);
	app.use((req, res, next) => {
		attachSessionCallbacks(req.session);
		next();
	});
	app.use(passport.initialize());
	app.use(passport.session());

	app.use("/auth", oauthRouter);
	app.use("/api", sessionRouter);
	app.use("/api/stripe", billingRoutes);
	app.use("/api/surveys", surveyRoutes);
	app.use("/api", (req, res) => {
		res.status(404).json({ error: "Not found" });
	});

	if (config.isProduction) {
		app.use(express.static("client/build"));
		app.get("/{*splat}", (req, res) => {
			res.sendFile(path.resolve(__dirname, "client", "build", "index.html"));
		});
	}

	app.use(errorHandler);
	return app;
}

module.exports = createApp;
