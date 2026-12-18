const config = require("../config/env");
const redact = require("../lib/redact");

module.exports = (err, req, res, next) => {
	if (res.headersSent) {
		return next(err);
	}

	const status = err.status || err.statusCode || 500;
	if (status >= 500) {
		console.error(redact(err && err.stack ? err.stack : err, config.mongoURI));
	}

	res.status(status).json({
		error: status >= 500 ? "Internal server error" : err.message
	});
};
