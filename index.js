const mongoose = require("mongoose");
const config = require("./config/env");
const createApp = require("./app");

function redact(error) {
	const message = error && error.message ? error.message : String(error);
	return config.mongoURI ? message.split(config.mongoURI).join("[mongo]") : message;
}

async function start() {
	try {
		await mongoose.connect(config.mongoURI);
	} catch (error) {
		console.error(`Failed to connect to MongoDB: ${redact(error)}`);
		process.exit(1);
	}

	const server = createApp().listen(config.port, () => {
		console.log(`Server is running on port ${config.port}.`);
	});

	server.on("error", error => {
		console.error(`Failed to start the server: ${error.message}`);
		process.exit(1);
	});
}

start();
