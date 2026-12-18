const Stripe = require("stripe");
const config = require("../config/env");
const User = require("../models/User");
const httpError = require("../lib/httpError");

const CREDIT_PACK = {
	amount: 500,
	credits: 5,
	currency: "usd",
	name: "Emaily Credits",
	description: "$5 for 5 credits"
};

let cachedClient;

function getStripe() {
	if (!config.stripeSecretKey) {
		throw httpError(503, "Billing is not configured");
	}
	if (!cachedClient) {
		cachedClient = new Stripe(config.stripeSecretKey);
	}
	return cachedClient;
}

function normalizeBaseUrl(baseUrl) {
	const parsed = new URL(baseUrl);
	if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
		throw httpError(400, "Invalid application origin");
	}
	return parsed.origin;
}

async function createCheckoutSession(user, baseUrl, stripeClient = getStripe()) {
	const origin = normalizeBaseUrl(baseUrl);
	const userId = String(user.id || user._id);

	const session = await stripeClient.checkout.sessions.create({
		mode: "payment",
		client_reference_id: userId,
		line_items: [
			{
				quantity: 1,
				price_data: {
					currency: CREDIT_PACK.currency,
					unit_amount: CREDIT_PACK.amount,
					product_data: {
						name: CREDIT_PACK.name,
						description: CREDIT_PACK.description
					}
				}
			}
		],
		success_url: `${origin}/surveys?session_id={CHECKOUT_SESSION_ID}`,
		cancel_url: `${origin}/surveys`
	});

	if (!session || !session.url) {
		throw httpError(502, "Failed to create Stripe Checkout session");
	}

	return { id: session.id, url: session.url };
}

async function confirmCheckoutSession(user, sessionId, stripeClient = getStripe()) {
	const trimmedId = typeof sessionId === "string" ? sessionId.trim() : "";
	if (!trimmedId) {
		throw httpError(400, "Missing checkout session id");
	}

	const session = await stripeClient.checkout.sessions.retrieve(trimmedId);
	const userId = String(user.id || user._id);

	if (session.client_reference_id !== userId) {
		throw httpError(403, "Checkout session does not belong to current user");
	}

	if (session.payment_status !== "paid") {
		throw httpError(400, "Checkout session is not paid");
	}

	const updatedUser = await User.findOneAndUpdate(
		{
			_id: user._id || user.id,
			processedStripeSessions: { $ne: session.id }
		},
		{
			$inc: { credits: CREDIT_PACK.credits },
			$addToSet: { processedStripeSessions: session.id }
		},
		{ new: true }
	);

	if (updatedUser) {
		return updatedUser;
	}

	return User.findById(user._id || user.id);
}

module.exports = {
	createCheckoutSession,
	confirmCheckoutSession
};
