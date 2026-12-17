const Survey = require("../models/Survey");
const httpError = require("../lib/httpError");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseRecipients(recipients) {
	const raw = Array.isArray(recipients)
		? recipients
		: String(recipients || "").split(",");

	return raw.map(email => String(email).trim()).filter(Boolean);
}

async function createSurvey(user, input) {
	const title = input.title && String(input.title).trim();
	const subject = input.subject && String(input.subject).trim();
	const body = input.body && String(input.body).trim();
	const recipients = parseRecipients(input.recipients);

	if (!title || !subject || !body || recipients.length === 0) {
		throw httpError(400, "title, subject, body, and recipients are required");
	}

	const invalid = recipients.filter(email => !EMAIL_PATTERN.test(email));
	if (invalid.length > 0) {
		throw httpError(400, "recipients must be valid email addresses");
	}

	return Survey.create({
		title,
		subject,
		body,
		recipients: recipients.map(email => ({ email })),
		_user: user.id,
		dateSent: Date.now()
	});
}

module.exports = { createSurvey };
