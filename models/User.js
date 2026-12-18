const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema({
	githubId: String,
	googleId: String,
	name: String,
	credits: { type: Number, default: 0 },
	processedStripeSessions: { type: [String], default: [], select: false }
});

module.exports = mongoose.model("users", userSchema);
