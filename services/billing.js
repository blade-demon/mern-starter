const Stripe = require("stripe");
const config = require("../config/env");
const httpError = require("../lib/httpError");

const CREDIT_PACK = {
	amount: 500,
	credits: 5,
	currency: "usd",
	description: "$5 for 5 credits"
};

let client;

function getStripe() {
	if (!config.stripeSecretKey) {
		throw httpError(503, "Billing is not configured");
	}
	if (!client) {
		client = new Stripe(config.stripeSecretKey);
	}
	return client;
}

async function purchaseCredits(user, source) {
	if (!source) {
		throw httpError(400, "Missing payment token");
	}

	await getStripe().charges.create({
		amount: CREDIT_PACK.amount,
		currency: CREDIT_PACK.currency,
		description: CREDIT_PACK.description,
		source
	});

	user.credits = (user.credits || 0) + CREDIT_PACK.credits;
	return user.save();
}

module.exports = { purchaseCredits, CREDIT_PACK };
