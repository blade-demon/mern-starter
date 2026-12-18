const fs = require("fs");
const path = require("path");

function loadEnvFile(filePath) {
	if (!fs.existsSync(filePath)) {
		return;
	}

	const lines = fs.readFileSync(filePath, "utf8").split("\n");
	for (const line of lines) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith("#")) {
			continue;
		}

		const separator = trimmed.indexOf("=");
		if (separator === -1) {
			continue;
		}

		const key = trimmed.slice(0, separator).trim();
		let value = trimmed.slice(separator + 1).trim();
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		}

		if (process.env[key] === undefined) {
			process.env[key] = value;
		}
	}
}

loadEnvFile(process.env.ENV_FILE_PATH || path.join(__dirname, "..", ".env"));

function required(name) {
	const value = process.env[name];
	if (!value) {
		throw new Error(`Missing required environment variable: ${name}`);
	}
	return value;
}

function optional(name) {
	return process.env[name] || "";
}

module.exports = {
	port: Number(process.env.PORT) || 5000,
	isProduction: process.env.NODE_ENV === "production",
	appUrl: optional("APP_URL"),
	mongoURI: required("MONGO_URI"),
	cookieKey: required("COOKIE_KEY"),
	githubClientID: optional("GITHUB_CLIENT_ID"),
	githubClientSecret: optional("GITHUB_CLIENT_SECRET"),
	googleClientID: optional("GOOGLE_CLIENT_ID"),
	googleClientSecret: optional("GOOGLE_CLIENT_SECRET"),
	stripeSecretKey: optional("STRIPE_SECRET_KEY")
};
