const Survey = require("../models/Survey");
const httpError = require("../lib/httpError");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SURVEY_COST = 1;

function parseRecipients(recipients) {
	if (typeof recipients !== "string") {
		return [];
	}

	return recipients
		.split(",")
		.map(email => email.trim())
		.filter(Boolean);
}

async function listSurveys(user) {
	return Survey.find({ _user: user.id }).select({ recipients: false });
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

	if ((user.credits || 0) < SURVEY_COST) {
		throw httpError(403, "Not enough credits");
	}

	const survey = await Survey.create({
		title,
		subject,
		body,
		recipients: recipients.map(email => ({ email })),
		_user: user.id,
		dateSent: Date.now()
	});

	user.credits -= SURVEY_COST;
	await user.save();
	return survey;
}

module.exports = { createSurvey, listSurveys };
