import { logger } from "./logger.ts";

export interface AppConfig {
	tgToken: string;
	allowedChats: number[];
	pollTimeout: number;
	minIntervalMs: number;
	port: number;
	forwardTimeoutMs: number;
	apiTimeouts: Record<string, number>;
	forwardRetries: number;
	circuitBreakerThreshold: number;
	circuitBreakerCooldownMs: number;
	circuitBreakerHalfOpenMs: number;
	circuitWatchdogMs: number;
}

const API_TIMEOUT_ENV: Record<string, string> = {
	sendMessage: "TG_TIMEOUT_SEND_MESSAGE_MS",
	sendPhoto: "TG_TIMEOUT_SEND_PHOTO_MS",
	sendVideo: "TG_TIMEOUT_SEND_VIDEO_MS",
	editMessageReplyMarkup: "TG_TIMEOUT_EDIT_REPLY_MARKUP_MS",
	deleteMessage: "TG_TIMEOUT_DELETE_MESSAGE_MS",
	answerCallbackQuery: "TG_TIMEOUT_ANSWER_CALLBACK_QUERY_MS",
	getMe: "TG_TIMEOUT_GET_ME_MS",
};

export function loadConfig(): AppConfig {
	const tgToken = process.env.TG_BOT_TOKEN ?? "";
	if (!tgToken) {
		logger.warn("TG_BOT_TOKEN not configured - bot will not start");
	}

	return {
		tgToken,
		allowedChats: parseList(process.env.TG_ALLOWED_CHATS),
		pollTimeout: Number(process.env.TG_POLL_TIMEOUT ?? 30),
		minIntervalMs: Number(process.env.TG_MIN_INTERVAL_MS ?? 1200),
		port: Number(process.env.PORT ?? 4000),
		forwardTimeoutMs: parsePositiveMs(
			process.env.TG_TIMEOUT_FORWARD_MS,
			10_000,
		),
		apiTimeouts: loadApiTimeouts(),
		forwardRetries: parsePositiveMs(
			process.env.TG_FORWARD_RETRIES,
			0,
		),
		circuitBreakerThreshold: parsePositiveMs(
			process.env.TG_CIRCUIT_BREAKER_THRESHOLD,
			5,
		),
		circuitBreakerCooldownMs: parsePositiveMs(
			process.env.TG_CIRCUIT_BREAKER_COOLDOWN_MS,
			30_000,
		),
		circuitBreakerHalfOpenMs: parsePositiveMs(
			process.env.TG_CIRCUIT_BREAKER_HALF_OPEN_MS,
			20_000,
		),
		circuitWatchdogMs: parseNonNegativeMs(
			process.env.TG_CIRCUIT_WATCHDOG_MS,
			30_000,
		),
	};
}

function loadApiTimeouts(): Record<string, number> {
	const out: Record<string, number> = {};
	for (const [method, envVar] of Object.entries(API_TIMEOUT_ENV)) {
		const v = process.env[envVar];
		if (v == null || v === "") continue;
		const n = Number(v);
		if (!Number.isFinite(n) || n <= 0) continue;
		out[method] = n;
	}
	return out;
}

function parsePositiveMs(raw: string | undefined, fallback: number): number {
	if (raw == null || raw === "") return fallback;
	const n = Number(raw);
	if (!Number.isFinite(n) || n <= 0) return fallback;
	return n;
}

function parseNonNegativeMs(raw: string | undefined, fallback: number): number {
	if (raw == null || raw === "") return fallback;
	const n = Number(raw);
	if (!Number.isFinite(n) || n < 0) return fallback;
	return n;
}

function parseList(raw?: string): number[] {
	if (!raw) return [];
	return raw
		.split(",")
		.map((s) => Number(s.trim()))
		.filter((n) => !isNaN(n));
}
