const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const { execFileSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");

const ROOT_DIR = path.resolve(__dirname, "..");

const { Duplex } = require("node:stream");

function request(app, { method = "GET", path: reqPath = "/", headers = {}, body } = {}) {
	return new Promise((resolve, reject) => {
		const payload = body !== undefined ? Buffer.from(JSON.stringify(body)) : null;
		const socket = new Duplex({
			read() {},
			write(_chunk, _enc, cb) {
				cb();
			}
		});
		socket.remoteAddress = "127.0.0.1";

		const req = new http.IncomingMessage(socket);
		req.method = method;
		req.url = reqPath;
		const rawHeaders = {
			host: "localhost:5000",
			...(payload
				? {
						"content-type": "application/json",
						"content-length": String(payload.length)
					}
				: {})
		};
		for (const [k, v] of Object.entries(headers)) {
			rawHeaders[k.toLowerCase()] = v;
		}
		req.headers = rawHeaders;

		const res = new http.ServerResponse(req);
		res.assignSocket(socket);

		const chunks = [];
		const origWrite = res.write.bind(res);
		const origEnd = res.end.bind(res);
		res.write = (chunk, encoding, cb) => {
			if (chunk) {
				chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
			}
			return origWrite(chunk, encoding, cb);
		};
		res.end = (chunk, encoding, cb) => {
			if (chunk) {
				chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
			}
			const result = origEnd(chunk, encoding, cb);
			const raw = Buffer.concat(chunks).toString("utf8");
			let json = null;
			try {
				json = raw ? JSON.parse(raw) : null;
			} catch {
				json = null;
			}
			const outHeaders = {};
			for (const [k, v] of Object.entries(res.getHeaders())) {
				outHeaders[k.toLowerCase()] = v;
			}
			resolve({
				status: res.statusCode,
				headers: outHeaders,
				text: raw,
				json
			});
			return result;
		};

		try {
			app(req, res);
			if (payload) {
				req.push(payload);
			}
			req.push(null);
		} catch (err) {
			reject(err);
		}
	});
}

function loadFreshApp(envOverrides = {}) {
	const saved = { ...process.env };
	const tmpEnv = path.join(os.tmpdir(), `mern-test-${process.pid}-${Date.now()}.env`);
	fs.writeFileSync(tmpEnv, "");

	const keysToClear = [
		"PORT",
		"NODE_ENV",
		"MONGO_URI",
		"COOKIE_KEY",
		"GITHUB_CLIENT_ID",
		"GITHUB_CLIENT_SECRET",
		"GOOGLE_CLIENT_ID",
		"GOOGLE_CLIENT_SECRET",
		"STRIPE_SECRET_KEY",
		"APP_URL"
	];
	for (const key of keysToClear) {
		delete process.env[key];
	}
	Object.assign(
		process.env,
		{
			ENV_FILE_PATH: tmpEnv,
			MONGO_URI: "mongodb://127.0.0.1:27017/mern-starter-test",
			COOKIE_KEY: "test-cookie-secret-key"
		},
		envOverrides
	);

	for (const cacheKey of Object.keys(require.cache)) {
		if (
			cacheKey.startsWith(ROOT_DIR) &&
			!cacheKey.includes(`${path.sep}node_modules${path.sep}`) &&
			!cacheKey.includes(`${path.sep}models${path.sep}`)
		) {
			delete require.cache[cacheKey];
		}
	}

	const passport = require("passport");
	delete passport._strategies.github;
	delete passport._strategies.google;

	try {
		const config = require("../config/env");
		const createApp = require("../app");
		return { app: createApp(), config };
	} finally {
		fs.rmSync(tmpEnv, { force: true });
		for (const key of Object.keys(process.env)) {
			if (!(key in saved)) {
				delete process.env[key];
			}
		}
		Object.assign(process.env, saved);
	}
}

test("config/env loads cleanly with .env.example defaults (empty OAuth and Stripe keys)", () => {
	const exampleEnv = path.join(ROOT_DIR, ".env.example");
	const output = execFileSync(
		process.execPath,
		[
			"-e",
			`
			process.env.ENV_FILE_PATH = ${JSON.stringify(exampleEnv)};
			const config = require("./config/env");
			console.log(JSON.stringify({
				port: config.port,
				githubClientID: config.githubClientID,
				googleClientID: config.googleClientID
			}));
			`
		],
		{
			cwd: ROOT_DIR,
			env: { PATH: process.env.PATH },
			encoding: "utf8"
		}
	);
	const parsed = JSON.parse(output.trim());
	assert.equal(parsed.port, 5000);
	assert.equal(parsed.githubClientID, "");
	assert.equal(parsed.googleClientID, "");
});

test("vite.config.js reads PORT from root .env and sets changeOrigin: true on proxies", async () => {
	const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "mern-vite-env-"));
	try {
		fs.writeFileSync(path.join(tmpRoot, ".env"), "PORT=5055\n");
		const viteModuleUrl = pathToFileURL(path.join(ROOT_DIR, "client", "vite.config.js")).href;
		const output = execFileSync(
			process.execPath,
			[
				"--input-type=module",
				"-e",
				`
				process.env.VITE_ROOT_ENV_DIR = ${JSON.stringify(tmpRoot)};
				delete process.env.PORT;
				const mod = await import(${JSON.stringify(viteModuleUrl)});
				const resolved = typeof mod.default === "function"
					? mod.default({ mode: "development", command: "serve" })
					: mod.default;
				console.log(JSON.stringify(resolved.server.proxy));
				`
			],
			{
				cwd: path.join(ROOT_DIR, "client"),
				env: { PATH: process.env.PATH },
				encoding: "utf8"
			}
		);
		const proxy = JSON.parse(output.trim());
		assert.deepEqual(proxy["/api"], {
			target: "http://localhost:5055",
			changeOrigin: true
		});
		assert.deepEqual(proxy["/auth"], {
			target: "http://localhost:5055",
			changeOrigin: true
		});
	} finally {
		fs.rmSync(tmpRoot, { recursive: true, force: true });
	}
});

test("unauthenticated requests return empty user without Set-Cookie, and 401 on GET/POST /api/surveys and /api/stripe", async () => {
	const { app } = loadFreshApp();
	const currentUser = await request(app, { path: "/api/current_user" });
	assert.equal(currentUser.status, 200);
	assert.equal(currentUser.text, "");
	assert.equal(currentUser.headers["set-cookie"], undefined);

	for (const method of ["GET", "POST"]) {
		const surveys = await request(app, { method, path: "/api/surveys" });
		assert.equal(surveys.status, 401, `${method} /api/surveys should return 401`);

		const stripe = await request(app, { method, path: "/api/stripe" });
		assert.equal(stripe.status, 401, `${method} /api/stripe should return 401`);
	}

	const stripeConfirm = await request(app, {
		method: "POST",
		path: "/api/stripe/confirm",
		body: { sessionId: "cs_test_123" }
	});
	assert.equal(stripeConfirm.status, 401);

	const missing = await request(app, { path: "/api/missing" });
	assert.equal(missing.status, 404);
	assert.deepEqual(missing.json, { error: "Not found" });
});

test("OAuth endpoints return 503 when unconfigured and 302 redirect to provider when configured", async () => {
	const unconfigured = loadFreshApp();
	const gh1 = await request(unconfigured.app, { path: "/auth/github" });
	assert.equal(gh1.status, 503);
	const gg1 = await request(unconfigured.app, { path: "/auth/google" });
	assert.equal(gg1.status, 503);

	const configured = loadFreshApp({
		GITHUB_CLIENT_ID: "gh-id",
		GITHUB_CLIENT_SECRET: "gh-secret",
		GOOGLE_CLIENT_ID: "gg-id",
		GOOGLE_CLIENT_SECRET: "gg-secret"
	});
	const gh2 = await request(configured.app, { path: "/auth/github" });
	assert.equal(gh2.status, 302);
	assert.match(gh2.headers.location || "", /github\.com\/login\/oauth\/authorize/);

	const gg2 = await request(configured.app, { path: "/auth/google" });
	assert.equal(gg2.status, 302);
	assert.match(gg2.headers.location || "", /accounts\.google\.com/);
});

test("cookie-session regenerate clears existing session keys and keeps helpers non-enumerable", async () => {
	const { app } = loadFreshApp();
	app.post("/__test_session", (req, res) => {
		req.session.preAuthState = "attacker-controlled";
		req.session.regenerate(err => {
			if (err) {
				return res.status(500).json({ error: err.message });
			}
			req.session.passport = { user: "user-123" };
			res.json({
				keys: Object.keys(req.session),
				preAuthState: req.session.preAuthState || null
			});
		});
	});

	const res = await request(app, { method: "POST", path: "/__test_session" });
	assert.equal(res.status, 200);
	assert.deepEqual(res.json.keys, ["passport"]);
	assert.equal(res.json.preAuthState, null);
});

test("Stripe Checkout Session creation and idempotent confirmation credit user once", async () => {
	loadFreshApp({ STRIPE_SECRET_KEY: "sk_test_mock" });
	const {
		createCheckoutSession,
		confirmCheckoutSession
	} = require("../services/billing");
	const User = require("../models/User");

	const createdParams = [];
	const mockStripe = {
		checkout: {
			sessions: {
				async create(params) {
					createdParams.push(params);
					return {
						id: "cs_test_123",
						url: "https://checkout.stripe.com/c/pay/cs_test_123"
					};
				},
				async retrieve(sessionId) {
					return {
						id: sessionId,
						payment_status: "paid",
						client_reference_id: "507f1f77bcf86cd799439011"
					};
				}
			}
		}
	};

	const user = {
		_id: "507f1f77bcf86cd799439011",
		id: "507f1f77bcf86cd799439011",
		credits: 0
	};

	const session = await createCheckoutSession(
		user,
		"http://localhost:3000",
		mockStripe
	);
	assert.equal(session.url, "https://checkout.stripe.com/c/pay/cs_test_123");
	assert.equal(createdParams.length, 1);
	assert.equal(createdParams[0].client_reference_id, user.id);
	assert.equal(
		createdParams[0].success_url,
		"http://localhost:3000/surveys?session_id={CHECKOUT_SESSION_ID}"
	);

	const creditedSessions = new Set();
	let storedCredits = 0;
	const origFindOneAndUpdate = User.findOneAndUpdate;
	const origFindById = User.findById;
	User.findOneAndUpdate = async (filter, update) => {
		const sessionId = filter.processedStripeSessions.$ne;
		if (creditedSessions.has(sessionId)) {
			return null;
		}
		creditedSessions.add(sessionId);
		storedCredits += update.$inc.credits;
		return { id: user.id, credits: storedCredits };
	};
	User.findById = async () => ({ id: user.id, credits: storedCredits });

	try {
		const first = await confirmCheckoutSession(user, "cs_test_123", mockStripe);
		assert.equal(first.credits, 5);

		const second = await confirmCheckoutSession(user, "cs_test_123", mockStripe);
		assert.equal(second.credits, 5);

		await assert.rejects(
			() =>
				confirmCheckoutSession(
					{ _id: "507f1f77bcf86cd799439099", id: "507f1f77bcf86cd799439099" },
					"cs_test_123",
					mockStripe
				),
			err => err.status === 403
		);
	} finally {
		User.findOneAndUpdate = origFindOneAndUpdate;
		User.findById = origFindById;
	}
});

test("shared lib/redact masks both URL credentials and configured secret URI", () => {
	const redact = require("../lib/redact");
	const msg = redact(
		"Failed connecting to mongodb://admin:s3cr3t@cluster.local:27017/db and custom://token-uri",
		"custom://token-uri"
	);
	assert.ok(!msg.includes("s3cr3t"));
	assert.ok(!msg.includes("custom://token-uri"));
});

test("createSurvey deducts 1 credit and rejects non-string array recipients without speculative branch", async () => {
	const Survey = require("../models/Survey");
	const { createSurvey } = require("../services/surveys");

	const origCreate = Survey.create;
	let createdDoc = null;
	Survey.create = async doc => {
		createdDoc = doc;
		return { id: "survey-1", ...doc };
	};

	try {
		let saved = false;
		const user = {
			id: "user-1",
			credits: 2,
			async save() {
				saved = true;
				return this;
			}
		};

		const survey = await createSurvey(user, {
			title: "Launch Feedback",
			subject: "Quick question",
			body: "Did you like it?",
			recipients: "alice@example.com, bob@example.com"
		});
		assert.equal(survey.id, "survey-1");
		assert.equal(createdDoc.recipients.length, 2);
		assert.equal(user.credits, 1);
		assert.equal(saved, true);

		await assert.rejects(
			() =>
				createSurvey(
					{ id: "user-2", credits: 0, async save() {} },
					{
						title: "T",
						subject: "S",
						body: "B",
						recipients: "alice@example.com"
					}
				),
			err => err.status === 403
		);
		await assert.rejects(
			() =>
				createSurvey(
					{ id: "user-3", credits: 2, async save() {} },
					{
						title: "T",
						subject: "S",
						body: "B",
						recipients: ["alice@example.com"]
					}
				),
			err => err.status === 400
		);
	} finally {
		Survey.create = origCreate;
	}
});

test("production mode serves built client index.html on SPA fallback routes", async () => {
	const builtIndex = path.join(ROOT_DIR, "client", "build", "index.html");
	if (!fs.existsSync(builtIndex)) {
		execFileSync("npm", ["run", "build", "--prefix", "client"], { cwd: ROOT_DIR });
	}
	const { app } = loadFreshApp({ NODE_ENV: "production" });
	const res = await request(app, { path: "/surveys/new" });
	assert.equal(res.status, 200);
	assert.match(res.text, /<div id="root"><\/div>/);
});
