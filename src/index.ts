import dns from "node:dns";
import { setGlobalDispatcher, Agent } from "undici";
import { logger } from "./infrastructure/logger.ts";
import { redactWebhookCredentials } from "./infrastructure/redact.ts";
import { truncateLogText } from "./infrastructure/log-text.ts";
import { loadConfig } from "./infrastructure/config.ts";

dns.setDefaultResultOrder("ipv4first");

const agent = new Agent({
	connect: {
		keepAlive: true,
		keepAliveInitialDelay: 10_000,
		family: 4,
		autoSelectFamily: false,
	},
	keepAliveMaxTimeout: 30_000,
	connectTimeout: 15_000,
});
setGlobalDispatcher(agent);
import { TelegramClient } from "./infrastructure/telegram-client.ts";
import { Poller } from "./infrastructure/poller.ts";
import { HandlerRegistry } from "./infrastructure/handler-registry.ts";
import { ApiServer } from "./infrastructure/api-server.ts";
import { QueueService } from "./domain/services/queue.ts";
import { SendMessageUseCase } from "./application/send-message.ts";
import { SendPhotoUseCase } from "./application/send-photo.ts";
import { SendVideoUseCase } from "./application/send-video.ts";
import { SendMediaGroupUseCase } from "./application/send-media-group.ts";
import { EditReplyMarkupUseCase } from "./application/edit-reply-markup.ts";
import { HandleUpdateUseCase } from "./application/handle-update.ts";
import { RegisterHandlerUseCase } from "./application/register-handler.ts";
import { isAllowedChat } from "./infrastructure/allowed-chat.ts";

async function main() {
	const cfg = loadConfig();

	if (!cfg.tgToken) {
		logger.error(
			"TG_BOT_TOKEN not configured. Create .env with TG_BOT_TOKEN=...",
		);
		process.exit(1);
	}

	if (cfg.allowedChats.length === 0) {
		logger.warn(
			"TG_ALLOWED_CHATS vacío: no se aceptará ningún update (gateway en modo cerrado)",
		);
	}

	const telegram = new TelegramClient(cfg.tgToken, {
		timeouts: cfg.apiTimeouts,
		circuitBreakerThreshold: cfg.circuitBreakerThreshold,
		circuitBreakerCooldownMs: cfg.circuitBreakerCooldownMs,
		circuitBreakerHalfOpenMs: cfg.circuitBreakerHalfOpenMs,
	});
	const handlerRegistry = new HandlerRegistry();
	const queue = new QueueService(cfg.minIntervalMs);

	const sendMessage = new SendMessageUseCase(telegram, queue);
	const sendPhoto = new SendPhotoUseCase(telegram, queue);
	const sendVideo = new SendVideoUseCase(telegram, queue);
	const sendMediaGroup = new SendMediaGroupUseCase(telegram, queue);
	const editReplyMarkup = new EditReplyMarkupUseCase(telegram, queue);
	const registerHandler = new RegisterHandlerUseCase(handlerRegistry);
	const handleUpdate = new HandleUpdateUseCase(handlerRegistry, {
		forwardTimeoutMs: cfg.forwardTimeoutMs,
		forwardRetries: cfg.forwardRetries,
	});

	const api = new ApiServer(
		cfg.port,
		sendMessage,
		sendPhoto,
		sendVideo,
		sendMediaGroup,
		editReplyMarkup,
		registerHandler,
		telegram,
		{
			info: () => telegram.breakerInfo(),
			probe: () => telegram.probeHealth(),
		},
	);
	api.start();

	if (cfg.circuitWatchdogMs > 0) {
		let lastState = telegram.breakerInfo().state;
		const watchdog = setInterval(() => {
			if (telegram.breakerInfo().state === "closed") return;
			void telegram.probeHealth().then((result) => {
				if (result.state !== lastState) {
					lastState = result.state;
					logger.info("tg circuit watchdog", {
						state: result.state,
						ok: result.ok,
						error: result.error,
					});
				} else if (!result.ok) {
					logger.debug("tg circuit watchdog probe", {
						state: result.state,
						error: result.error,
					});
				}
			});
		}, cfg.circuitWatchdogMs);
		watchdog.unref();
	}

	const defaultHandlers = parseDefaultHandlers();
	for (const { command, webhook } of defaultHandlers) {
		handlerRegistry.register(command, webhook);
		logger.info("default handler registered", {
			command,
			webhook: redactWebhookCredentials(webhook),
		});
	}

	const botId = await telegram.getMe();
	if (botId) {
		logger.info("bot identified", { botId });
	}

	const poller = new Poller(
		{ token: cfg.tgToken, timeout: cfg.pollTimeout },
		async (update) => {
			if (botId && update.message?.from?.id === botId) {
				return;
			}

			const chatId = update.message?.chat.id ?? update.callback_query?.message?.chat.id;
			if (!isAllowedChat(chatId, cfg.allowedChats)) {
				logger.debug("update from non-allowed chat", { chatId });
				return;
			}

			const cb = update.callback_query;
			if (cb) {
				telegram.answerCallbackQuery(cb.id).catch(() => {});
			}

			const handled = await handleUpdate.execute(update);
			if (!handled) {
				const txt = update.message?.text ?? "(no text)";
				logger.debug("unhandled update", {
					chat: update.message?.chat.id,
					text: truncateLogText(txt),
				});
			}
		},
	);

	await poller.start();
}

function parseDefaultHandlers(): Array<{ command: string; webhook: string }> {
	const raw = process.env.TG_DEFAULT_HANDLERS ?? "";
	if (!raw) return [];
	return raw.split(",").map((pair) => {
		const [command, webhook] = pair.split("=");
		return { command: command!, webhook: webhook! };
	});
}

main().catch((err) => {
	logger.error("fatal error", { error: String(err) });
	process.exit(1);
});
