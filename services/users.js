const User = require("../models/User");
const httpError = require("../lib/httpError");

const PROVIDER_FIELDS = {
	github: "githubId",
	google: "googleId"
};

async function findOrCreateOAuthUser({ provider, profileId, name }) {
	const field = PROVIDER_FIELDS[provider];
	if (!field || !profileId) {
		throw httpError(400, "Unknown login provider");
	}

	const existing = await User.findOne({ [field]: profileId });
	if (existing) {
		return existing;
	}

	return User.create({ [field]: profileId, name });
}

module.exports = { findOrCreateOAuthUser };
