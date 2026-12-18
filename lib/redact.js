function redact(input, secret) {
	const text =
		input && typeof input === "object" && "message" in input && !("stack" in input)
			? String(input.message)
			: String(input);
	const withoutCreds = text.replace(/\/\/[^@\s/]+@/g, "//");
	return secret ? withoutCreds.split(secret).join("[redacted]") : withoutCreds;
}

module.exports = redact;
