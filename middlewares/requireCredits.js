module.exports = (req, res, next) => {
	if (!req.user) {
		return res.status(401).send({ error: "You must log in!" });
	}

	if ((req.user.credits || 0) < 1) {
		return res.status(403).send({ error: "Not enough credits" });
	}

	next();
};
