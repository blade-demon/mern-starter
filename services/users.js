const User = require("../models/User");

const PROVIDER_FIELDS = {
	github: "githubId",
	google: "googleId"
};

async function findOrCreateOAuthUser({ provider, profileId, name }) {
	const field = PROVIDER_FIELDS[provider];
	if (!field || !profileId) {
		const error = new Error("Unknown login provider");
		error.status = 400;
		throw error;
	}

	const existing = await User.findOne({ [field]: profileId });
	if (existing) {
		return existing;
	}

	return User.create({ [field]: profileId, name });
}

module.exports = { findOrCreateOAuthUser };
