const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const GithubStrategy = require("passport-github2").Strategy;
const config = require("../config/env");
const User = require("../models/User");
const { findOrCreateOAuthUser } = require("./users");

passport.serializeUser((user, done) => {
	done(null, user.id);
});

passport.deserializeUser((id, done) => {
	User.findById(id)
		.then(user => done(null, user))
		.catch(done);
});

function oauthVerify(provider) {
	return async (accessToken, refreshToken, profile, done) => {
		try {
			const user = await findOrCreateOAuthUser({
				provider,
				profileId: profile.id,
				name: profile.displayName || profile.username || profile.id
			});
			done(null, user);
		} catch (error) {
			done(error);
		}
	};
}

if (config.githubClientID && config.githubClientSecret) {
	passport.use(
		new GithubStrategy(
			{
				clientID: config.githubClientID,
				clientSecret: config.githubClientSecret,
				callbackURL: "/auth/github/callback",
				proxy: true
			},
			oauthVerify("github")
		)
	);
}

if (config.googleClientID && config.googleClientSecret) {
	passport.use(
		new GoogleStrategy(
			{
				clientID: config.googleClientID,
				clientSecret: config.googleClientSecret,
				callbackURL: "/auth/google/callback",
				proxy: true
			},
			oauthVerify("google")
		)
	);
}
